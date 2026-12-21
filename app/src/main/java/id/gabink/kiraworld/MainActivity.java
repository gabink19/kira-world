package id.gabink.kiraworld;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.os.Bundle;
import android.os.Build;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.view.View;
import android.webkit.*;
import android.content.Intent;
import android.net.Uri;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.io.IOException;
import java.util.Collections;

public final class MainActivity extends Activity {
    private WebView game;
    private static final String ORIGIN = "https://kira.invalid/";

    @SuppressLint("SetJavaScriptEnabled")
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        Window window = getWindow();
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams attrs = window.getAttributes();
            attrs.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30
                ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
                : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            window.setAttributes(attrs);
        }
        if (Build.VERSION.SDK_INT >= 30) window.setDecorFitsSystemWindows(false);
        game = new WebView(this);
        game.setOverScrollMode(View.OVER_SCROLL_NEVER);
        game.setHorizontalScrollBarEnabled(false);
        game.setVerticalScrollBarEnabled(false);
        WebSettings settings = game.getSettings();
        settings.setAllowFileAccess(false);
        settings.setMediaPlaybackRequiresUserGesture(false);
        game.addJavascriptInterface(new Updates(), "KiraUpdates");
        settings.setAllowContentAccess(false);
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        game.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                String url = req.getUrl().toString();
                if (url.startsWith(ORIGIN)) {
                    String name = url.substring(ORIGIN.length());
                    if (name.matches("[a-z]+[.](html|css|js|png|svg)")) {
                        String type = name.endsWith(".js") ? "application/javascript" :
                            name.endsWith(".css") ? "text/css" :
                            name.endsWith(".svg") ? "image/svg+xml" :
                            name.endsWith(".png") ? "image/png" : "text/html";
                        try {
                            return new WebResourceResponse(type, name.endsWith(".png") ? null : "UTF-8",
                                    getAssets().open(name));
                        } catch (IOException ignored) { }
                    }
                }
                return new WebResourceResponse("text/plain","UTF-8",404,"Missing",Collections.emptyMap(),null);
            }
        });
        setContentView(game);
        immersive();
        game.loadUrl(ORIGIN + "index.html");
    }
    // Only the local APK can load inside the WebView. The LAN service returns
    // a version number only. Never accept an arbitrary download URL from it.
    private final class Updates {
        private volatile String offered;
        @JavascriptInterface public void check(boolean manual) {
            new Thread(() -> {
                String result = "";
                HttpURLConnection connection = null;
                try {
                    String installed = getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
                    connection = (HttpURLConnection) new URL("http://192.168.1.26:8105/kira/version").openConnection();
                    connection.setInstanceFollowRedirects(false);
                    connection.setConnectTimeout(3000);
                    connection.setReadTimeout(6500);
                    if (connection.getResponseCode() == 200 && connection.getContentLength() > 0 && connection.getContentLength() <= 17) {
                        try (BufferedReader reader = new BufferedReader(new InputStreamReader(connection.getInputStream(), "US-ASCII"))) {
                            String latest = reader.readLine();
                            if (latest != null && latest.matches("[0-9]{1,5}([.][0-9]{1,5}){2}")) {
                                String[] a = latest.split("[.]"), b = installed.split("[.]");
                                result = installed;
                                for (int i = 0; i < 3; i++) {
                                    int order = Integer.compare(Integer.parseInt(a[i]), Integer.parseInt(b[i]));
                                    if (order > 0) result = latest;
                                    if (order != 0) break;
                                }
                                offered = result.equals(installed) ? null : latest;
                            }
                        }
                    }
                } catch (Exception ignored) {
                    result = "";
                } finally {
                    if (connection != null) connection.disconnect();
                }
                final String response = result;
                runOnUiThread(() -> {
                    if (!isDestroyed()) game.evaluateJavascript("updateResult('" + response + "'," + manual + ")", null);
                });
            }, "kira-release").start();
        }
        @JavascriptInterface public void openDownload() {
            String tag = offered;
            if (tag == null) return;
            runOnUiThread(() -> {
                Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse("https://github.com/gabink19/kira-world/releases/tag/v" + tag));
                try { startActivity(intent); }
                catch (android.content.ActivityNotFoundException ignored) {
                    game.evaluateJavascript("say('Browser tidak tersedia')", null);
                }
            });
        }
    }
    @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) immersive();
    }
    private void immersive() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController controller = getWindow().getInsetsController();
            if (controller != null) {
                controller.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                controller.hide(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE |
                    View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION |
                    View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION |
                    View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        }
    }
    @Override public void onBackPressed() {
        game.evaluateJavascript("window.goBack && window.goBack()", handled -> {
            if (!"true".equals(handled)) finish();
        });
    }
    @Override protected void onPause() {
        game.evaluateJavascript("window.audioPause && audioPause(true)", null);
        game.onPause();
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        game.onResume();
        game.evaluateJavascript("window.audioPause && audioPause(false)", null);
        immersive();
    }
    @Override protected void onDestroy() {
        game.destroy();
        super.onDestroy();
    }
}
