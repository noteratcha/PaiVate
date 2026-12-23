package com.noteratcha.paivate.mediasession

import android.app.Activity
import android.os.Handler
import android.os.Looper
import android.view.View
import android.view.ViewGroup
import android.webkit.WebView
import com.facebook.react.uimanager.util.ReactFindViewUtil

/**
 * Runs JS in a tab's WebView directly. React Native queues view commands
 * (`injectJavaScript`) while the activity is paused, which is exactly when
 * the car, lock screen or headset is used. Main thread only.
 */
object PageRunner {
  private const val POLL_MS = 1_000L
  private const val MAX_POLLS = 22
  private const val RESUME_JS =
    "window.__pvMediaCommand && window.__pvMediaCommand('play'); true;"

  private val handler = Handler(Looper.getMainLooper())
  private var generation = 0

  /** Stops a pending "open and play"; the page itself keeps loading. */
  fun cancel() {
    generation++
  }

  fun run(activity: Activity?, nativeId: String, js: String): Boolean {
    generation++ // A newer command replaces a pending "open and play".
    val webView = find(activity, nativeId) ?: return false
    webView.evaluateJavascript(js, null)
    return true
  }

  /**
   * Loads [url] and runs [playJs] every second until it returns true. If the
   * WebView already shows [url], continues its player instead of reloading.
   */
  fun openAndPlay(activity: Activity?, nativeId: String, url: String, playJs: String): Boolean {
    val run = ++generation
    val webView = find(activity, nativeId) ?: return false
    if (pageKey(webView.url) == pageKey(url)) {
      webView.evaluateJavascript(RESUME_JS, null)
      return true
    }
    // Marks the old document, so playJs only acts on the new one.
    webView.evaluateJavascript("window.__pvLeaving = true;") {
      if (run == generation) {
        webView.loadUrl(url)
        poll(webView, playJs, run, 0)
      }
    }
    return true
  }

  private fun poll(webView: WebView, playJs: String, run: Int, count: Int) {
    if (count >= MAX_POLLS) return
    handler.postDelayed({
      if (run == generation && webView.isAttachedToWindow) {
        webView.evaluateJavascript(playJs) { result ->
          if (run == generation && result != "true") poll(webView, playJs, run, count + 1)
        }
      }
    }, POLL_MS)
  }

  /** Same rule as toMediaPageKey in src/core/media/nowPlaying.ts. */
  private fun pageKey(url: String?): String? = url?.substringBefore('#')?.trimEnd('/')

  private fun find(activity: Activity?, nativeId: String): WebView? {
    val root = activity?.window?.decorView ?: return null
    return ReactFindViewUtil.findView(root, nativeId)?.let(::firstWebView)
  }

  private fun firstWebView(view: View): WebView? {
    if (view is WebView) return view
    if (view is ViewGroup) {
      for (i in 0 until view.childCount) {
        firstWebView(view.getChildAt(i))?.let { return it }
      }
    }
    return null
  }
}
