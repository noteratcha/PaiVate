package com.noteratcha.paivate.splitlauncher

import android.content.Context
import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.os.Build
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class PaiVateSplitLauncherModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("PaiVateSplitLauncher")

    Function("findInstalledPackage") { candidates: List<String> ->
      val pm = context.packageManager
      for (pkg in candidates) {
        if (pkg.isNotBlank() && pm.getLaunchIntentForPackage(pkg) != null) {
          return@Function pkg
        }
      }
      return@Function null
    }

    Function("isInMultiWindow") {
      val activity = appContext.currentActivity ?: return@Function false
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
        return@Function activity.isInMultiWindowMode
      }
      return@Function false
    }

    // Opens a URI (e.g. a Google Maps route / google.navigation:) in the
    // adjacent Multi-Window pane, preferring `packageName` when it can handle
    // it. Used so "Open Google Maps app" keeps PaiVate on screen and the
    // native app gets the same destination with voice guidance.
    Function("launchAdjacentUri") { uri: String, packageName: String? ->
      val pm = context.packageManager
      val intent = Intent(Intent.ACTION_VIEW, Uri.parse(uri))
      if (!packageName.isNullOrBlank()) {
        intent.setPackage(packageName)
        if (intent.resolveActivity(pm) == null) {
          intent.setPackage(null)
        }
      }
      if (intent.resolveActivity(pm) == null) {
        return@Function "not_resolvable"
      }
      // MULTIPLE_TASK is required: without it Android reuses the app's
      // existing task (e.g. Maps opened earlier) and brings it FULL SCREEN
      // instead of placing it adjacent (verified on TCL 60R 5G, BUG-036).
      intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_MULTIPLE_TASK)
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
        intent.addFlags(Intent.FLAG_ACTIVITY_LAUNCH_ADJACENT)
      }
      try {
        val activity = appContext.currentActivity
        if (activity != null) activity.startActivity(intent) else context.startActivity(intent)
      } catch (e: ActivityNotFoundException) {
        return@Function "not_resolvable"
      }
      return@Function "launched"
    }

    Function("launchAdjacentApp") { packageName: String ->
      val pm = context.packageManager
      val launchIntent = pm.getLaunchIntentForPackage(packageName)
        ?: return@Function "not_installed"

      val activity = appContext.currentActivity
      val alreadyMultiWindow =
        Build.VERSION.SDK_INT >= Build.VERSION_CODES.N &&
          (activity?.isInMultiWindowMode == true)
      val smallestWidthDp = context.resources.configuration.smallestScreenWidthDp

      launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_MULTIPLE_TASK)
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
        launchIntent.addFlags(Intent.FLAG_ACTIVITY_LAUNCH_ADJACENT)
      }

      if (activity != null) {
        activity.startActivity(launchIntent)
      } else {
        context.startActivity(launchIntent)
      }

      return@Function when {
        alreadyMultiWindow -> "launched_adjacent_active"
        smallestWidthDp >= 600 && Build.VERSION.SDK_INT >= 32 -> "launched_adjacent_large"
        else -> "launched_adjacent_requested"
      }
    }
  }
}
