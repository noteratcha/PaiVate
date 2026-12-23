package com.noteratcha.paivate.cast

import android.content.Context
import com.google.android.gms.cast.CastMediaControlIntent
import com.google.android.gms.cast.framework.CastOptions
import com.google.android.gms.cast.framework.OptionsProvider
import com.google.android.gms.cast.framework.SessionProvider
import com.google.android.gms.cast.framework.media.CastMediaOptions

/** Created by the Cast SDK (see AndroidManifest.xml). */
class CastOptionsProvider : OptionsProvider {
  override fun getCastOptions(context: Context): CastOptions = CastOptions.Builder()
    .setReceiverApplicationId(CastMediaControlIntent.DEFAULT_MEDIA_RECEIVER_APPLICATION_ID)
    .setStopReceiverApplicationWhenEndingSession(true)
    .setEnableReconnectionService(false)
    .setCastMediaOptions(
      // PaiVate has its own media session (modules/paivate-media-session) and
      // its own cast bar; a second session or notification would fight it.
      CastMediaOptions.Builder()
        .setMediaSessionEnabled(false)
        .setNotificationOptions(null)
        .build()
    )
    .build()

  override fun getAdditionalSessionProviders(context: Context): List<SessionProvider>? = null
}
