package com.noteratcha.paivate.mediasession

import android.app.PendingIntent
import android.content.Intent
import android.os.Build
import android.os.Looper
import androidx.annotation.OptIn
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.media3.common.util.UnstableApi
import androidx.media3.session.DefaultMediaNotificationProvider
import androidx.media3.session.LibraryResult
import androidx.media3.session.MediaLibraryService
import androidx.media3.session.MediaSession
import androidx.media3.session.SessionCommand
import androidx.media3.session.SessionError
import com.google.common.collect.ImmutableList
import com.google.common.util.concurrent.Futures
import com.google.common.util.concurrent.ListenableFuture

private const val ROOT_ID = "root"
private const val RECENT_ID = "recent"

/** Car surfaces and system parts that may see what is playing. */
private val ALLOWED_PACKAGES = setOf(
  "com.android.systemui",
  "com.android.bluetooth",
  "com.google.android.projection.gearhead", // Android Auto
  "com.google.android.carassistant",
  "com.google.android.googlequicksearchbox" // Google Assistant
)

/**
 * Android Auto / lock screen / Bluetooth controls for the page that is playing.
 * The car draws its own UI from this: one "Recently played" list and the now
 * playing screen. No web page or video is ever shown on the car display.
 */
@OptIn(UnstableApi::class)
class PaiVateMediaService : MediaLibraryService() {
  private lateinit var player: WebPagePlayer
  private lateinit var session: MediaLibrarySession

  override fun onCreate() {
    super.onCreate()
    setMediaNotificationProvider(
      DefaultMediaNotificationProvider.Builder(this)
        .setChannelName(R.string.paivate_media_channel)
        .build()
        .apply { setSmallIcon(R.drawable.paivate_media_icon) }
    )
    player = WebPagePlayer(Looper.getMainLooper())
    val builder = MediaLibrarySession.Builder(this, player, LibraryCallback())
    packageManager.getLaunchIntentForPackage(packageName)?.let { launch ->
      builder.setSessionActivity(
        PendingIntent.getActivity(
          this,
          0,
          launch,
          PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )
      )
    }
    session = builder.build()
    MediaHub.onTrackChanged = { player.refresh() }
    MediaHub.onRecentChanged = {
      session.notifyChildrenChanged(RECENT_ID, MediaHub.recent.size, null)
    }
  }

  override fun onGetSession(controllerInfo: MediaSession.ControllerInfo): MediaLibrarySession =
    session

  override fun onTaskRemoved(rootIntent: Intent?) {
    // Swiping the app away destroys its WebViews, so playback is over.
    MediaHub.clear()
    pauseAllPlayersAndStopSelf()
  }

  override fun onDestroy() {
    MediaHub.onTrackChanged = null
    MediaHub.onRecentChanged = null
    session.release()
    player.release()
    super.onDestroy()
  }

  private fun isAllowed(controller: MediaSession.ControllerInfo): Boolean =
    controller.isTrusted ||
      controller.packageName == packageName ||
      controller.packageName in ALLOWED_PACKAGES ||
      // Android 8.1 and older do not say who is asking.
      (Build.VERSION.SDK_INT < Build.VERSION_CODES.P &&
        controller.packageName == MediaSession.ControllerInfo.LEGACY_CONTROLLER_PACKAGE_NAME)

  private inner class LibraryCallback : MediaLibrarySession.Callback {
    override fun onConnect(
      session: MediaSession,
      controller: MediaSession.ControllerInfo
    ): MediaSession.ConnectionResult =
      // The service has to be exported for Android Auto; other apps must not
      // be able to read page titles from it.
      if (isAllowed(controller)) {
        // Explicit full commands: Media3's default gives Android Auto
        // read-only access, so its buttons would do nothing (BUG-044).
        MediaSession.ConnectionResult.AcceptedResultBuilder()
          .setAvailableSessionCommands(
            // No search command: otherwise the car shows a search button.
            MediaSession.ConnectionResult.DEFAULT_SESSION_AND_LIBRARY_COMMANDS.buildUpon()
              .remove(SessionCommand(SessionCommand.COMMAND_CODE_LIBRARY_SEARCH))
              .remove(SessionCommand(SessionCommand.COMMAND_CODE_LIBRARY_GET_SEARCH_RESULT))
              .build()
          )
          .setAvailablePlayerCommands(MediaSession.ConnectionResult.DEFAULT_PLAYER_COMMANDS)
          .build()
      } else {
        MediaSession.ConnectionResult.reject()
      }

    override fun onGetLibraryRoot(
      session: MediaLibrarySession,
      browser: MediaSession.ControllerInfo,
      params: LibraryParams?
    ): ListenableFuture<LibraryResult<MediaItem>> =
      // "Resume after reboot" root: nothing is stored, so there is none.
      if (params?.isRecent == true) {
        Futures.immediateFuture(LibraryResult.ofError(SessionError.ERROR_NOT_SUPPORTED))
      } else {
        Futures.immediateFuture(LibraryResult.ofItem(folder(ROOT_ID, "PaiVate"), params))
      }

    override fun onGetItem(
      session: MediaLibrarySession,
      browser: MediaSession.ControllerInfo,
      mediaId: String
    ): ListenableFuture<LibraryResult<MediaItem>> {
      val item = when (mediaId) {
        ROOT_ID -> folder(ROOT_ID, "PaiVate")
        RECENT_ID -> recentFolder()
        else -> MediaHub.recent.firstOrNull { it.id == mediaId }?.toMediaItem()
      }
      return Futures.immediateFuture(
        if (item != null) LibraryResult.ofItem(item, null)
        else LibraryResult.ofError(SessionError.ERROR_BAD_VALUE)
      )
    }

    override fun onGetChildren(
      session: MediaLibrarySession,
      browser: MediaSession.ControllerInfo,
      parentId: String,
      page: Int,
      pageSize: Int,
      params: LibraryParams?
    ): ListenableFuture<LibraryResult<ImmutableList<MediaItem>>> {
      val children = when (parentId) {
        ROOT_ID -> listOf(recentFolder())
        RECENT_ID -> MediaHub.recent.map { it.toMediaItem() }
        else -> return Futures.immediateFuture(
          LibraryResult.ofError(SessionError.ERROR_BAD_VALUE)
        )
      }
      val from = (page.toLong() * pageSize).coerceAtMost(children.size.toLong()).toInt()
      return Futures.immediateFuture(
        LibraryResult.ofItemList(
          ImmutableList.copyOf(children.drop(from).take(pageSize)),
          params
        )
      )
    }

    override fun onAddMediaItems(
      mediaSession: MediaSession,
      controller: MediaSession.ControllerInfo,
      mediaItems: List<MediaItem>
    ): ListenableFuture<List<MediaItem>> {
      val resolved = mediaItems.firstOrNull()?.let(::resolve)
      return if (resolved != null) Futures.immediateFuture(listOf(resolved))
      else Futures.immediateFailedFuture(UnsupportedOperationException("Unknown item"))
    }

    override fun onPlaybackResumption(
      mediaSession: MediaSession,
      controller: MediaSession.ControllerInfo,
      isForPlayback: Boolean
    ): ListenableFuture<MediaSession.MediaItemsWithStartPosition> {
      val last = MediaHub.recent.firstOrNull()
        ?: return Futures.immediateFailedFuture(UnsupportedOperationException("Nothing played"))
      return Futures.immediateFuture(
        MediaSession.MediaItemsWithStartPosition(listOf(last.toMediaItem()), 0, 0)
      )
    }
  }

  /** Item picked from the list, or voice: "play <something> on PaiVate". */
  private fun resolve(requested: MediaItem): MediaItem? {
    val recent = MediaHub.recent
    recent.firstOrNull { it.id == requested.mediaId }?.let { return it.toMediaItem() }
    val query = requested.requestMetadata.searchQuery?.trim() ?: return null
    if (query.isEmpty()) {
      if (MediaHub.current != null) {
        return MediaItem.Builder().setMediaId(MediaHub.CURRENT_ID).build()
      }
      return recent.firstOrNull()?.toMediaItem()
    }
    return recent.firstOrNull {
      it.title.contains(query, ignoreCase = true) || it.artist.contains(query, ignoreCase = true)
    }?.toMediaItem()
  }

  private fun recentFolder() = folder(RECENT_ID, getString(R.string.paivate_media_recent))

  private fun folder(id: String, title: String): MediaItem =
    MediaItem.Builder()
      .setMediaId(id)
      .setMediaMetadata(
        MediaMetadata.Builder()
          .setTitle(title)
          .setIsBrowsable(true)
          .setIsPlayable(false)
          .build()
      )
      .build()

  private fun RecentTrack.toMediaItem(): MediaItem =
    MediaItem.Builder()
      .setMediaId(id)
      .setMediaMetadata(
        MediaMetadata.Builder()
          .setTitle(title)
          .setArtist(artist.ifEmpty { null })
          .setIsBrowsable(false)
          .setIsPlayable(true)
          .build()
      )
      .build()
}
