package com.noteratcha.paivate.mediasession

import android.os.Handler
import android.os.Looper
import android.os.SystemClock

/** What the playing web page reported (Normal tabs only; JS never sends Private ones). */
data class Track(
  val id: String,
  /** Id of the page in [MediaHub.recent]. */
  val pageId: String,
  val title: String,
  val artist: String,
  val artworkUrl: String,
  val isPlaying: Boolean,
  val durationMs: Long,
  val positionMs: Long,
  val canNext: Boolean,
  val canPrevious: Boolean,
  /** Waiting for a page to start playing (item picked in the car, page change). */
  val isLoading: Boolean = false,
  val reportedAtMs: Long = SystemClock.elapsedRealtime()
)

data class RecentTrack(val id: String, val title: String, val artist: String)

/**
 * Meeting point of the JS side (PaiVateMediaSessionModule) and the media
 * service, which Android Auto can start before React Native is running.
 * Main thread only. Memory only: nothing about what was played is stored.
 */
object MediaHub {
  const val CURRENT_ID = "current"

  /** A page picked in the car gets this long to load and start playing. */
  private const val PICK_TIMEOUT_MS = 25_000L

  /** Page changes in the background keep the session (and its foreground service) alive. */
  private const val PAGE_CHANGE_GRACE_MS = 15_000L

  private val handler = Handler(Looper.getMainLooper())
  private var reported: Track? = null
  private var pickPending = false
  private var pickedPageId = ""
  /** Picked, then paused before its page had started. */
  private var pausedPickId: String? = null
  private var pageIdBeforePick: String? = null

  var current: Track? = null
    private set
  var recent: List<RecentTrack> = emptyList()
    private set
  var appInForeground = false

  /** Set by the service. */
  var onTrackChanged: (() -> Unit)? = null
  var onRecentChanged: (() -> Unit)? = null

  /** Set by the Expo module; null while React Native is not running. */
  var sendCommand: ((command: String, id: String) -> Unit)? = null

  private val pickTimeout = Runnable {
    pickPending = false
    show(reported)
  }
  private val graceTimeout = Runnable { show(null) }

  fun update(track: Track?, recentTracks: List<RecentTrack>) {
    if (recentTracks != recent) {
      recent = recentTracks
      onRecentChanged?.invoke()
    }
    reported = track
    if (pickPending || pausedPickId != null) {
      if (track?.isPlaying != true) return
      // The page being left still reports until the new one replaces it.
      if (track.pageId == pageIdBeforePick && track.pageId != pickedPageId) return
      endPick()
    }
    val shown = current
    if (track == null && shown != null && (shown.isPlaying || shown.isLoading) && !appInForeground) {
      if (!shown.isLoading) {
        show(shown.copy(isLoading = true))
        handler.postDelayed(graceTimeout, PAGE_CHANGE_GRACE_MS)
      }
      return
    }
    show(track)
  }

  fun play() {
    val track = current ?: return
    if (track.isLoading) return
    pausedPickId?.let {
      playRecent(it)
      return
    }
    send("play")
    show(track.copy(isPlaying = true, positionMs = track.positionNow(), reportedAtMs = now()))
  }

  fun pause() {
    val track = current ?: return
    send("pause")
    if (pickPending) {
      // Keep the picked item on screen; play() starts it again.
      endPick()
      pausedPickId = track.id
      PageRunner.cancel()
      show(track.copy(isPlaying = false, isLoading = false))
      return
    }
    show(
      track.copy(
        isPlaying = false,
        isLoading = false,
        positionMs = track.positionNow(),
        reportedAtMs = now()
      )
    )
  }

  fun next() = send("next")

  fun previous() = send("previous")

  fun playRecent(id: String) {
    val item = recent.firstOrNull { it.id == id } ?: return
    if (sendCommand == null) return
    endPick()
    pickPending = true
    pickedPageId = item.id
    pageIdBeforePick = reported?.pageId
    handler.postDelayed(pickTimeout, PICK_TIMEOUT_MS)
    show(
      Track(
        id = item.id,
        pageId = item.id,
        title = item.title,
        artist = item.artist,
        artworkUrl = "",
        isPlaying = true,
        durationMs = 0,
        positionMs = 0,
        canNext = false,
        canPrevious = false,
        isLoading = true
      )
    )
    send("playRecent", id)
  }

  /** The WebViews are gone (app closed), so nothing can be playing. */
  fun clear() {
    endPick()
    reported = null
    recent = emptyList()
    show(null)
    onRecentChanged?.invoke()
  }

  private fun endPick() {
    pickPending = false
    pausedPickId = null
    handler.removeCallbacks(pickTimeout)
  }

  private fun show(track: Track?) {
    handler.removeCallbacks(graceTimeout)
    current = track
    onTrackChanged?.invoke()
  }

  private fun send(command: String, id: String = "") {
    sendCommand?.invoke(command, id)
  }

  private fun now() = SystemClock.elapsedRealtime()
}

fun Track.positionNow(): Long {
  val elapsed =
    if (isPlaying && !isLoading) SystemClock.elapsedRealtime() - reportedAtMs else 0L
  val position = positionMs + elapsed
  return if (durationMs > 0) position.coerceAtMost(durationMs) else position
}
