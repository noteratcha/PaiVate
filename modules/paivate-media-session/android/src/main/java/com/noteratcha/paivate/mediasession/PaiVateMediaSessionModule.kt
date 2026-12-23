package com.noteratcha.paivate.mediasession

import android.content.ComponentName
import android.content.Context
import android.content.pm.PackageManager
import android.os.Handler
import android.os.Looper
import androidx.media3.session.MediaController
import androidx.media3.session.SessionToken
import com.google.common.util.concurrent.ListenableFuture
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

class TrackRecord : Record {
  @Field val id: String = ""
  @Field val pageId: String = ""
  @Field val title: String = ""
  @Field val artist: String = ""
  @Field val artworkUrl: String = ""
  @Field val isPlaying: Boolean = false
  @Field val durationSec: Double = 0.0
  @Field val positionSec: Double = 0.0
  @Field val canNext: Boolean = false
  @Field val canPrevious: Boolean = false

  fun toTrack() = Track(
    id = id,
    pageId = pageId,
    title = title,
    artist = artist,
    artworkUrl = artworkUrl,
    isPlaying = isPlaying,
    durationMs = (durationSec * 1000).toLong(),
    positionMs = (positionSec * 1000).toLong(),
    canNext = canNext,
    canPrevious = canPrevious
  )
}

class RecentRecord : Record {
  @Field val id: String = ""
  @Field val title: String = ""
  @Field val artist: String = ""
}

/** JS side: src/services/mediaSessionBridge.ts */
class PaiVateMediaSessionModule : Module() {
  private val mainHandler = Handler(Looper.getMainLooper())
  private var controller: ListenableFuture<MediaController>? = null

  private val sendCommand: (String, String) -> Unit = { command, id ->
    sendEvent("onMediaCommand", mapOf("command" to command, "id" to id))
  }

  override fun definition() = ModuleDefinition {
    Name("PaiVateMediaSession")

    Events("onMediaCommand")

    /** False in store builds, where plugins/withAndroidAuto.js adds no service. */
    Constant("isEnabled") {
      appContext.reactContext?.let(::hasService) ?: false
    }

    OnCreate {
      mainHandler.post { MediaHub.sendCommand = sendCommand }
    }

    AsyncFunction("update") { track: TrackRecord?, recent: List<RecentRecord> ->
      if (track != null) connect()
      MediaHub.update(track?.toTrack(), recent.map { RecentTrack(it.id, it.title, it.artist) })
    }.runOnQueue(Queues.MAIN)

    AsyncFunction("runInPage") { nativeId: String, js: String ->
      PageRunner.run(appContext.currentActivity, nativeId, js)
    }.runOnQueue(Queues.MAIN)

    AsyncFunction("openAndPlay") { nativeId: String, url: String, playJs: String ->
      PageRunner.openAndPlay(appContext.currentActivity, nativeId, url, playJs)
    }.runOnQueue(Queues.MAIN)

    OnActivityEntersForeground { MediaHub.appInForeground = true }

    OnActivityEntersBackground { MediaHub.appInForeground = false }

    OnActivityDestroys { mainHandler.post { MediaHub.clear() } }

    OnDestroy {
      mainHandler.post {
        if (MediaHub.sendCommand === sendCommand) {
          MediaHub.sendCommand = null
          MediaHub.clear()
        }
        controller?.let(MediaController::releaseFuture)
        controller = null
      }
    }
  }

  /** Binding a controller starts the service; Media3 then runs it in the foreground. */
  private fun connect() {
    if (controller != null) return
    val context = appContext.reactContext?.applicationContext ?: return
    if (!hasService(context)) return
    val token = SessionToken(context, ComponentName(context, PaiVateMediaService::class.java))
    controller = MediaController.Builder(context, token)
      .setListener(object : MediaController.Listener {
        override fun onDisconnected(controller: MediaController) {
          this@PaiVateMediaSessionModule.controller = null
        }
      })
      .buildAsync()
  }

  private fun hasService(context: Context): Boolean = try {
    context.packageManager.getServiceInfo(
      ComponentName(context, PaiVateMediaService::class.java),
      0
    )
    true
  } catch (_: PackageManager.NameNotFoundException) {
    false
  }
}
