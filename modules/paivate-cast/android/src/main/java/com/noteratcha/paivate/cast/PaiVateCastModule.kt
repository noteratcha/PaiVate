package com.noteratcha.paivate.cast

import android.net.Uri
import android.os.Handler
import android.os.Looper
import androidx.appcompat.app.AppCompatActivity
import androidx.mediarouter.app.MediaRouteChooserDialog
import com.google.android.gms.cast.MediaInfo
import com.google.android.gms.cast.MediaLoadRequestData
import com.google.android.gms.cast.MediaMetadata
import com.google.android.gms.cast.MediaSeekOptions
import com.google.android.gms.cast.MediaStatus
import com.google.android.gms.cast.framework.CastContext
import com.google.android.gms.cast.framework.CastSession
import com.google.android.gms.cast.framework.CastState
import com.google.android.gms.cast.framework.SessionManagerListener
import com.google.android.gms.cast.framework.media.RemoteMediaClient
import com.google.android.gms.common.images.WebImage
import expo.modules.kotlin.Promise
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import java.util.concurrent.Executors

class CastMediaRecord : Record {
  @Field val url: String = ""
  @Field val contentType: String = ""
  @Field val title: String = ""
  @Field val artworkUrl: String = ""
  @Field val positionSec: Double = 0.0
  @Field val isLive: Boolean = false
}

/** JS side: src/services/castBridge.ts. Everything runs on the main thread. */
class PaiVateCastModule : Module() {
  private val handler = Handler(Looper.getMainLooper())
  private var castContext: CastContext? = null
  private var session: CastSession? = null
  private var client: RemoteMediaClient? = null
  private var pending: CastMediaRecord? = null
  private var dialog: MediaRouteChooserDialog? = null

  override fun definition() = ModuleDefinition {
    Name("PaiVateCast")

    Events("onCastState")

    /** Asks for a TV when none is connected, then plays [media] on it. */
    AsyncFunction("cast") { media: CastMediaRecord, promise: Promise ->
      withCastContext(promise) { context ->
        val current = context.sessionManager.currentCastSession
        if (current != null && current.isConnected) {
          attach(current)
          load(media)
        } else {
          pending = media
          showChooser(context)
        }
      }
    }.runOnQueue(Queues.MAIN)

    AsyncFunction("command") { command: String ->
      val remote = client
      when (command) {
        "play" -> remote?.play()
        "pause" -> remote?.pause()
        "back" -> remote?.let { seekBy(it, -SEEK_STEP_MS) }
        "forward" -> remote?.let { seekBy(it, SEEK_STEP_MS) }
        "stop" -> stop()
      }
      Unit
    }.runOnQueue(Queues.MAIN)

    OnDestroy { handler.post(::release) }
  }

  private fun withCastContext(promise: Promise, block: (CastContext) -> Unit) {
    val app = appContext.reactContext?.applicationContext
    val ready = castContext
    if (ready != null) {
      block(ready)
      promise.resolve(true)
      return
    }
    if (app == null) {
      promise.resolve(false)
      return
    }
    // Fails on devices without Google Play services.
    try {
      CastContext.getSharedInstance(app, Executors.newSingleThreadExecutor())
        .addOnCompleteListener { task ->
          handler.post {
            val context = if (task.isSuccessful) task.result else null
            if (context == null) {
              promise.resolve(false)
              return@post
            }
            if (castContext == null) {
              castContext = context
              context.sessionManager.addSessionManagerListener(
                sessionListener,
                CastSession::class.java
              )
            }
            block(context)
            promise.resolve(true)
          }
        }
    } catch (_: RuntimeException) {
      promise.resolve(false)
    }
  }

  private fun showChooser(context: CastContext) {
    val activity = appContext.currentActivity as? AppCompatActivity
    val selector = context.mergedSelector
    if (activity == null || activity.isFinishing || selector == null) {
      pending = null
      emitError("unavailable")
      return
    }
    dialog?.dismiss()
    dialog = MediaRouteChooserDialog(activity).apply {
      routeSelector = selector
      setOnDismissListener {
        dialog = null
        // Also called after a TV was picked; the session is then connecting.
        handler.postDelayed({
          if (dialog == null && context.castState != CastState.CONNECTING &&
            context.castState != CastState.CONNECTED
          ) {
            pending = null
          }
        }, PICK_GRACE_MS)
      }
      show()
    }
  }

  private fun load(media: CastMediaRecord) {
    val remote = client ?: return emitError("load_failed")
    val metadata = MediaMetadata(MediaMetadata.MEDIA_TYPE_MOVIE).apply {
      if (media.title.isNotEmpty()) putString(MediaMetadata.KEY_TITLE, media.title)
      if (media.artworkUrl.isNotEmpty()) addImage(WebImage(Uri.parse(media.artworkUrl)))
    }
    val info = MediaInfo.Builder(media.url)
      .setContentType(media.contentType)
      .setStreamType(if (media.isLive) MediaInfo.STREAM_TYPE_LIVE else MediaInfo.STREAM_TYPE_BUFFERED)
      .setMetadata(metadata)
      .build()
    val request = MediaLoadRequestData.Builder()
      .setMediaInfo(info)
      .setAutoplay(true)
      .apply { if (!media.isLive) setCurrentTime((media.positionSec * 1000).toLong()) }
      .build()
    remote.load(request).setResultCallback { result ->
      handler.post {
        if (result.status.isSuccess) {
          emit("connected")
        } else if (result.status.statusCode != STATUS_REPLACED) {
          emitError("load_failed")
        }
      }
    }
    emit("connected")
  }

  private fun seekBy(remote: RemoteMediaClient, deltaMs: Long) {
    if (remote.isLiveStream) return
    val end = remote.streamDuration
    var target = (remote.approximateStreamPosition + deltaMs).coerceAtLeast(0)
    if (end > 0) target = target.coerceAtMost(end)
    remote.seek(MediaSeekOptions.Builder().setPosition(target).build())
  }

  private fun stop() {
    pending = null
    dialog?.dismiss()
    castContext?.sessionManager?.endCurrentSession(true)
    detach()
    emit("idle")
  }

  private fun attach(next: CastSession) {
    if (session === next && client != null) return
    detach()
    session = next
    client = next.remoteMediaClient?.also { it.registerCallback(clientCallback) }
  }

  private fun detach() {
    client?.unregisterCallback(clientCallback)
    client = null
    session = null
  }

  private fun release() {
    dialog?.dismiss()
    detach()
    pending = null
    castContext?.sessionManager
      ?.removeSessionManagerListener(sessionListener, CastSession::class.java)
    castContext = null
  }

  private fun emit(state: String, reason: String = "") {
    sendEvent(
      "onCastState",
      mapOf(
        "state" to state,
        "reason" to reason,
        "deviceName" to (session?.castDevice?.friendlyName ?: ""),
        "isPlaying" to (client?.let { it.isPlaying || it.isBuffering } ?: false)
      )
    )
  }

  private fun emitError(reason: String) = emit("error", reason)

  private val clientCallback = object : RemoteMediaClient.Callback() {
    override fun onStatusUpdated() {
      val remote = client ?: return
      if (remote.playerState == MediaStatus.PLAYER_STATE_IDLE &&
        remote.idleReason == MediaStatus.IDLE_REASON_ERROR
      ) {
        emitError("load_failed")
      } else {
        emit("connected")
      }
    }
  }

  private val sessionListener = object : SessionManagerListener<CastSession> {
    override fun onSessionStarting(session: CastSession) = emit("connecting")

    override fun onSessionStarted(session: CastSession, sessionId: String) {
      attach(session)
      val media = pending
      pending = null
      if (media != null) load(media) else emit("connected")
    }

    override fun onSessionStartFailed(session: CastSession, error: Int) {
      pending = null
      detach()
      emitError("connect_failed")
    }

    override fun onSessionEnding(session: CastSession) = Unit

    override fun onSessionEnded(session: CastSession, error: Int) {
      detach()
      emit("idle")
    }

    override fun onSessionResuming(session: CastSession, sessionId: String) = Unit

    override fun onSessionResumed(session: CastSession, wasSuspended: Boolean) {
      attach(session)
      emit("connected")
    }

    override fun onSessionResumeFailed(session: CastSession, error: Int) {
      detach()
      emit("idle")
    }

    override fun onSessionSuspended(session: CastSession, reason: Int) = Unit
  }

  private companion object {
    const val SEEK_STEP_MS = 10_000L
    const val PICK_GRACE_MS = 1_500L

    /** RemoteMediaClient.STATUS_REPLACED: a newer load took over. */
    const val STATUS_REPLACED = 2103
  }
}
