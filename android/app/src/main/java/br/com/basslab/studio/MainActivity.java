package br.com.basslab.studio;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Insets;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import androidx.webkit.WebViewAssetLoader;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** Secure, offline Android container for the same first-party BassLab web assets. */
public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String START = "https://" + HOST + "/assets/index.html";
    private static final int EXPORT_REQUEST = 701;
    private static final int IMPORT_REQUEST = 702;
    private static final int MAX_EXPORT = 256 * 1024;
    private WebView webView;
    private byte[] pendingExport;
    private ValueCallback<Uri[]> pendingImport;

    @Override public void onCreate(Bundle savedState) {
        super.onCreate(savedState);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        getWindow().setStatusBarColor(Color.rgb(16, 20, 25));
        getWindow().setNavigationBarColor(Color.rgb(16, 20, 25));

        FrameLayout frame = new FrameLayout(this);
        frame.setBackgroundColor(Color.rgb(16, 20, 25));
        webView = new WebView(this);
        webView.setBackgroundColor(Color.rgb(16, 20, 25));
        frame.addView(webView, new FrameLayout.LayoutParams(-1, -1));
        setContentView(frame);
        if (Build.VERSION.SDK_INT >= 35) {
            frame.setOnApplyWindowInsetsListener((v, insets) -> {
                Insets safe = insets.getInsets(WindowInsets.Type.systemBars()
                        | WindowInsets.Type.displayCutout());
                Insets ime = insets.getInsets(WindowInsets.Type.ime());
                v.setPadding(safe.left, safe.top, safe.right, Math.max(safe.bottom, ime.bottom));
                return WindowInsets.CONSUMED;
            });
            frame.requestApplyInsets();
        }

        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true); // Only the user-selected audio URI is granted by the Android document picker.
        s.setAllowFileAccessFromFileURLs(false);
        s.setAllowUniversalAccessFromFileURLs(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setSupportMultipleWindows(false);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setDefaultTextEncodingName("UTF-8");
        // Assets are served by the local AssetLoader. The manifest requests no Internet permission.
        WebView.setWebContentsDebuggingEnabled(false);
        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();
        webView.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return loadLocal(loader, request.getUrl());
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, String url) {
                return loadLocal(loader, Uri.parse(url));
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                return !trusted(req.getUrl());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return !trusted(Uri.parse(url));
            }
        });
        webView.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view,
                    ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (!trusted(Uri.parse(view.getUrl()))) return false;
                if (pendingImport != null) pendingImport.onReceiveValue(null);
                pendingImport = callback;
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                intent.setType("audio/*");
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, false);
                try { startActivityForResult(intent, IMPORT_REQUEST); }
                catch (Exception ex) {
                    pendingImport = null;
                    callback.onReceiveValue(null);
                    Toast.makeText(MainActivity.this, "Não foi possível abrir o seletor de áudio.", Toast.LENGTH_LONG).show();
                }
                return true;
            }
        });
        webView.addJavascriptInterface(new BassLabBridge(), "BassLabAndroid");
        if (savedState != null) {
            pendingExport = savedState.getByteArray("pendingExport");
        }
        webView.loadUrl(START);
    }

    private static boolean trusted(Uri u) {
        return "https".equals(u.getScheme()) && HOST.equals(u.getHost())
                && (u.getPort() == -1 || u.getPort() == 443)
                && u.getPath() != null && u.getPath().startsWith("/assets/");
    }

    private static WebResourceResponse loadLocal(WebViewAssetLoader loader, Uri uri) {
        if (trusted(uri)) {
            WebResourceResponse found = loader.shouldInterceptRequest(uri);
            if (found != null) return found;
        }
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                java.util.Collections.emptyMap(),
                new ByteArrayInputStream("Not found".getBytes(StandardCharsets.UTF_8)));
    }

    public final class BassLabBridge {
        @JavascriptInterface public void copyText(String text) {
            if (text == null || text.length() > MAX_EXPORT) return;
            runOnUiThread(() -> {
                ClipboardManager clipboard = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                clipboard.setPrimaryClip(ClipData.newPlainText("BassLab TAB", text));
                Toast.makeText(MainActivity.this, "Tablatura copiada", Toast.LENGTH_SHORT).show();
            });
        }

        @JavascriptInterface public void saveFile(String encoded, String filename, String mime) {
            if (encoded == null || encoded.length() > MAX_EXPORT * 2 || filename == null) return;
            if (!filename.matches("[A-Za-z0-9_#.+-]{1,100}\\.(txt|mid)")) return;
            final String type = filename.endsWith(".mid") ? "audio/midi" : "text/plain";
            final byte[] bytes;
            try { bytes = Base64.decode(encoded, Base64.DEFAULT); }
            catch (IllegalArgumentException ex) { return; }
            if (bytes.length > MAX_EXPORT) return;
            runOnUiThread(() -> {
                if (pendingExport != null) return;
                pendingExport = bytes;
                Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType(type);
                intent.putExtra(Intent.EXTRA_TITLE, filename);
                try { startActivityForResult(intent, EXPORT_REQUEST); }
                catch (Exception ex) {
                    pendingExport = null;
                    Toast.makeText(MainActivity.this, "Não foi possível abrir o seletor de arquivos.", Toast.LENGTH_LONG).show();
                }
            });
        }
    }

    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == IMPORT_REQUEST) {
            ValueCallback<Uri[]> callback = pendingImport;
            pendingImport = null;
            if (callback != null) {
                Uri uri = resultCode == RESULT_OK && data != null ? data.getData() : null;
                callback.onReceiveValue(uri != null && "content".equals(uri.getScheme()) ? new Uri[]{uri} : null);
            }
            return;
        }
        if (requestCode != EXPORT_REQUEST) return;
        byte[] content = pendingExport;
        pendingExport = null;
        if (resultCode != RESULT_OK || data == null || data.getData() == null || content == null) return;
        try (OutputStream out = getContentResolver().openOutputStream(data.getData())) {
            if (out == null) throw new IOException("No output stream");
            out.write(content);
            Toast.makeText(this, "Arquivo salvo", Toast.LENGTH_SHORT).show();
        } catch (IOException | SecurityException ex) {
            Toast.makeText(this, "Não foi possível salvar o arquivo.", Toast.LENGTH_LONG).show();
        }
    }

    @Override protected void onSaveInstanceState(Bundle state) {
        if (pendingExport != null) state.putByteArray("pendingExport", pendingExport);
        super.onSaveInstanceState(state);
    }

    @Override public void onBackPressed() {
        if (webView == null) { super.onBackPressed(); return; }
        webView.evaluateJavascript(
            "(function(){var d=document.querySelector('dialog[open]');if(d){d.close();return true;}"
          + "var s=document.getElementById('studio');if(s&&s.hidden){"
          + "var b=document.querySelector('[data-page=studio]');if(b){b.click();return true;}}return false;})()",
            handled -> { if (!"true".equals(handled)) MainActivity.super.onBackPressed(); });
    }

    @Override protected void onPause() {
        if (webView != null) {
            webView.evaluateJavascript("window.BassSmart?.stop();document.getElementById('stop')?.click()", null);
            webView.onPause();
        }
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        if (webView != null) webView.onResume();
    }

    @Override protected void onDestroy() {
        if (pendingImport != null) { pendingImport.onReceiveValue(null); pendingImport = null; }
        if (webView != null) {
            webView.removeJavascriptInterface("BassLabAndroid");
            webView.stopLoading();
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
