package com.noteratcha.paivate.splitlauncher

import android.content.Context
import android.content.Intent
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
