package com.rznsoft.intel
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.ActivityInfo
import android.os.BatteryManager
import android.os.Build
import android.os.Bundle
import android.view.HapticFeedbackConstants
import android.view.View
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.view.WindowManager
import android.webkit.JavascriptInterface
import android.webkit.WebView
import org.json.JSONObject
class MainActivity : TauriActivity() {
    private var terminal: WebView? = null
    override fun onCreate(savedInstanceState: Bundle?) {
        setTheme(R.style.IntelAppTheme)
        super.onCreate(savedInstanceState)
        requestedOrientation = ActivityInfo.SCREEN_ORIENTATION_PORTRAIT
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        immersive()
    }
    override fun onWebViewCreate(webView: WebView) {
        super.onWebViewCreate(webView)
        terminal = webView
        webView.setBackgroundColor(android.graphics.Color.rgb(16, 21, 16))
        webView.settings.setSupportZoom(false)
        webView.settings.builtInZoomControls = false
        webView.settings.displayZoomControls = false
        webView.isLongClickable = false
        webView.addJavascriptInterface(NativeBridge(), "IntelNative")
    }
    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) immersive()
    }
    @Suppress("DEPRECATION")
    private fun immersive() {
        if (Build.VERSION.SDK_INT >= 30) {
            window.insetsController?.apply {
                hide(WindowInsets.Type.systemBars())
                systemBarsBehavior = WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            }
        } else {
            window.decorView.systemUiVisibility = View.SYSTEM_UI_FLAG_FULLSCREEN or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION or View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
        }
    }
    @Deprecated("Legacy back dispatch")
    override fun onBackPressed() {
        val wv = terminal ?: return
        wv.evaluateJavascript("window.androidBackCallback ? window.androidBackCallback() : false") { result -> if (result == "true") finish() }
    }
    inner class NativeBridge {
        @JavascriptInterface fun battery(): String {
            val i = registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
            val level = i?.getIntExtra(BatteryManager.EXTRA_LEVEL, -1) ?: -1
            val scale = i?.getIntExtra(BatteryManager.EXTRA_SCALE, -1) ?: -1
            val status = i?.getIntExtra(BatteryManager.EXTRA_STATUS, -1) ?: -1
            return JSONObject().put("level", if (scale > 0 && level >= 0) level * 100 / scale else -1).put("charging", status == BatteryManager.BATTERY_STATUS_CHARGING || status == BatteryManager.BATTERY_STATUS_FULL).toString()
        }
        @JavascriptInterface fun setBrightness(percent: Int) { runOnUiThread { val a = window.attributes; a.screenBrightness = percent.coerceIn(20,100)/100f; window.attributes = a } }
        @JavascriptInterface fun haptic() { runOnUiThread { terminal?.performHapticFeedback(HapticFeedbackConstants.LONG_PRESS) } }
    }
}
