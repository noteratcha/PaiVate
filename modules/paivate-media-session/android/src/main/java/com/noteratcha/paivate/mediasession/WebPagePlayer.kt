package com.noteratcha.paivate.mediasession

import android.net.Uri
import android.os.Looper
import androidx.annotation.OptIn
import androidx.media3.common.C
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.media3.common.Player
import androidx.media3.common.SimpleBasePlayer
import androidx.media3.common.util.UnstableApi
import com.google.common.util.concurrent.Futures
import com.google.common.util.concurrent.ListenableFuture

/**
 * Media3 view of the player inside a web page. It plays nothing itself: state
 * comes from [MediaHub] and every command goes back to the page.
 */
@OptIn(UnstableApi::class)
class WebPagePlayer(looper: Looper) : SimpleBasePlayer(looper) {

  fun refresh() = invalidateState()

  override fun getState(): State {
    val track = MediaHub.current
      ?: return State.Builder()
        .setAvailableCommands(commands(canNext = false, canPrevious = false))
        .setPlaybackState(Player.STATE_IDLE)
        .build()

    val metadata = MediaMetadata.Builder()
      .setTitle(track.title)
      .setArtist(track.artist.ifEmpty { null })
      .setArtworkUri(track.artworkUrl.ifEmpty { null }?.let(Uri::parse))
      .setIsPlayable(true)
      .setIsBrowsable(false)
      .build()
    val item = MediaItemData.Builder(track.id)
      .setMediaItem(
        MediaItem.Builder().setMediaId(track.id).setMediaMetadata(metadata).build()
      )
      .setDurationUs(if (track.durationMs > 0) track.durationMs * 1000 else C.TIME_UNSET)
      .build()

    val position = track.positionNow()
    val advancing = track.isPlaying && !track.isLoading
    return State.Builder()
      .setAvailableCommands(commands(track.canNext, track.canPrevious))
      .setPlaybackState(if (track.isLoading) Player.STATE_BUFFERING else Player.STATE_READY)
      .setPlayWhenReady(track.isPlaying, Player.PLAY_WHEN_READY_CHANGE_REASON_USER_REQUEST)
      .setPlaylist(listOf(item))
      .setCurrentMediaItemIndex(0)
      .setContentPositionMs(
        if (advancing) PositionSupplier.getExtrapolating(position, 1f)
        else PositionSupplier.getConstant(position)
      )
      .build()
  }

  override fun handleSetPlayWhenReady(playWhenReady: Boolean): ListenableFuture<*> {
    if (playWhenReady) MediaHub.play() else MediaHub.pause()
    return Futures.immediateVoidFuture()
  }

  override fun handleSeek(
    mediaItemIndex: Int,
    positionMs: Long,
    seekCommand: Int
  ): ListenableFuture<*> {
    when (seekCommand) {
      Player.COMMAND_SEEK_TO_NEXT, Player.COMMAND_SEEK_TO_NEXT_MEDIA_ITEM -> MediaHub.next()
      Player.COMMAND_SEEK_TO_PREVIOUS, Player.COMMAND_SEEK_TO_PREVIOUS_MEDIA_ITEM ->
        MediaHub.previous()
    }
    return Futures.immediateVoidFuture()
  }

  /** An item picked on the car screen (or by voice). */
  override fun handleSetMediaItems(
    mediaItems: List<MediaItem>,
    startIndex: Int,
    startPositionMs: Long
  ): ListenableFuture<*> {
    val id = mediaItems.firstOrNull()?.mediaId
    if (id != null && id != MediaHub.CURRENT_ID) MediaHub.playRecent(id)
    return Futures.immediateVoidFuture()
  }

  override fun handlePrepare(): ListenableFuture<*> = Futures.immediateVoidFuture()

  override fun handleStop(): ListenableFuture<*> {
    MediaHub.pause()
    return Futures.immediateVoidFuture()
  }

  override fun handleRelease(): ListenableFuture<*> = Futures.immediateVoidFuture()

  private fun commands(canNext: Boolean, canPrevious: Boolean): Player.Commands =
    Player.Commands.Builder()
      .addAll(
        Player.COMMAND_PLAY_PAUSE,
        Player.COMMAND_PREPARE,
        Player.COMMAND_STOP,
        Player.COMMAND_RELEASE,
        Player.COMMAND_SET_MEDIA_ITEM,
        Player.COMMAND_CHANGE_MEDIA_ITEMS,
        Player.COMMAND_GET_CURRENT_MEDIA_ITEM,
        Player.COMMAND_GET_METADATA,
        Player.COMMAND_GET_TIMELINE
      )
      .addIf(Player.COMMAND_SEEK_TO_NEXT, canNext)
      .addIf(Player.COMMAND_SEEK_TO_NEXT_MEDIA_ITEM, canNext)
      .addIf(Player.COMMAND_SEEK_TO_PREVIOUS, canPrevious)
      .addIf(Player.COMMAND_SEEK_TO_PREVIOUS_MEDIA_ITEM, canPrevious)
      .build()
}
