package id.gabink.kiraworld;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.core.content.FileProvider;
import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;

final class Updates {
    private static final String REPO = "gabink19/kira-world";
    private static final String LATEST = "https://api.github.com/repos/" + REPO + "/releases/latest";
    private static final String VERSION = "[0-9]{1,5}([.][0-9]{1,5}){2}";
    private static final long LIMIT = 128L * 1024 * 1024;
    private final Activity activity;
    private final WebView web;
    private final File apk;
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private final AtomicBoolean checking = new AtomicBoolean();
    private volatile boolean closed;
    private volatile String ready;
    private boolean awaitingPermission;

    Updates(Activity activity, WebView web) {
        this.activity = activity;
        this.web = web;
        apk = new File(activity.getCacheDir(), "updates/kira.apk");
    }

    private void js(String code) {
        activity.runOnUiThread(() -> {
            if (!closed) web.evaluateJavascript(code, null);
        });
    }

    private static HttpURLConnection open(String address) throws IOException {
        URL url = new URL(address);
        for (int i = 0; i < 5; i++) {
            String host = url.getHost();
            if (!"https".equals(url.getProtocol()) || !(host.equals("api.github.com")
                    || host.equals("github.com") || host.endsWith(".githubusercontent.com"))) {
                throw new IOException();
            }
            HttpURLConnection c = (HttpURLConnection) url.openConnection();
            c.setInstanceFollowRedirects(false);
            c.setConnectTimeout(8000);
            c.setReadTimeout(25000);
            c.setRequestProperty("User-Agent", "Kira-World-Android");
            c.setRequestProperty("Accept-Encoding", "identity");
            try {
                int status = c.getResponseCode();
                if (status == 200) return c;
                String location = c.getHeaderField("Location");
                if (status < 300 || status >= 400 || location == null) throw new IOException();
                url = new URL(url, location);
            } catch (IOException e) {
                c.disconnect();
                throw e;
            }
            c.disconnect();
        }
        throw new IOException();
    }

    private JSONObject release() throws Exception {
        HttpURLConnection c = open(LATEST);
        try (InputStream in = c.getInputStream()) {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buffer = new byte[8192];
            int n;
            while ((n = in.read(buffer)) != -1) {
                if (out.size() + n > 512 * 1024) throw new IOException();
                out.write(buffer, 0, n);
            }
            return new JSONObject(out.toString("UTF-8"));
        } finally {
            c.disconnect();
        }
    }

    private static boolean newer(String candidate, String installed) {
        if (candidate == null || !candidate.matches(VERSION) || !installed.matches(VERSION)) return false;
        String[] a = candidate.split("[.]"), b = installed.split("[.]");
        for (int i = 0; i < 3; i++) {
            int order = Integer.compare(Integer.parseInt(a[i]), Integer.parseInt(b[i]));
            if (order != 0) return order > 0;
        }
        return false;
    }

    @SuppressWarnings("deprecation")
    private static Signature[] signatures(PackageInfo info) {
        if (Build.VERSION.SDK_INT >= 28) return info.signingInfo.getApkContentsSigners();
        return info.signatures;
    }

    @SuppressWarnings("deprecation")
    private static long code(PackageInfo info) {
        return Build.VERSION.SDK_INT >= 28 ? info.getLongVersionCode() : info.versionCode;
    }

    @SuppressWarnings("deprecation")
    private String verified(File file) {
        if (!file.isFile()) return null;
        try {
            PackageManager pm = activity.getPackageManager();
            int flags = Build.VERSION.SDK_INT >= 28 ? PackageManager.GET_SIGNING_CERTIFICATES
                                                     : PackageManager.GET_SIGNATURES;
            String name = activity.getPackageName();
            PackageInfo installed = pm.getPackageInfo(name, flags);
            PackageInfo next = pm.getPackageArchiveInfo(file.getPath(), flags);
            if (next == null || !name.equals(next.packageName) || code(next) <= code(installed)
                    || !newer(next.versionName, installed.versionName)) return null;
            Signature[] current = signatures(installed);
            if (current == null || current.length == 0 || !Arrays.equals(current, signatures(next))) return null;
            return next.versionName;
        } catch (Exception e) {
            return null;
        }
    }

    private void download(String url, JSONObject asset, String version) throws Exception {
        long size = asset.getLong("size");
        String digest = asset.getString("digest");
        if (size <= 0 || size > LIMIT || !digest.matches("sha256:[0-9a-f]{64}")) throw new IOException();
        Files.createDirectories(apk.getParentFile().toPath());
        File part = File.createTempFile("kira-", ".apk", activity.getCacheDir());
        try {
            MessageDigest sha = MessageDigest.getInstance("SHA-256");
            HttpURLConnection c = open(url);
            try (InputStream in = c.getInputStream(); FileOutputStream out = new FileOutputStream(part)) {
                byte[] buffer = new byte[65536];
                long total = 0, last = -1;
                int n;
                while ((n = in.read(buffer)) != -1) {
                    total += n;
                    if (closed || total > size) throw new IOException();
                    sha.update(buffer, 0, n);
                    out.write(buffer, 0, n);
                    long percent = total * 100 / size;
                    if (percent != last) {
                        js("updateProgress(" + percent + ")");
                        last = percent;
                    }
                }
                if (total != size) throw new IOException();
            } finally {
                c.disconnect();
            }
            StringBuilder actual = new StringBuilder("sha256:");
            for (byte b : sha.digest()) actual.append(String.format("%02x", b & 255));
            if (!digest.contentEquals(actual) || !version.equals(verified(part))) throw new IOException();
            Files.move(part.toPath(), apk.toPath(), StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
        } finally {
            Files.deleteIfExists(part.toPath());
        }
    }

    private String checkRelease() throws Exception {
        String installed = activity.getPackageManager().getPackageInfo(activity.getPackageName(), 0).versionName;
        JSONObject rel = release();
        String tag = rel.getString("tag_name");
        if (rel.getBoolean("draft") || rel.getBoolean("prerelease") || !tag.matches("v" + VERSION)) throw new IOException();
        String next = tag.substring(1);
        if (!newer(next, installed)) return installed;
        if (next.equals(verified(apk))) return next;
        String name = "Kira-World-" + next + "-release.apk";
        JSONArray assets = rel.getJSONArray("assets");
        for (int i = 0; i < assets.length(); i++) {
            JSONObject asset = assets.getJSONObject(i);
            if (name.equals(asset.getString("name")) && "uploaded".equals(asset.getString("state"))) {
                download("https://github.com/" + REPO + "/releases/download/" + tag + "/" + name, asset, next);
                return next;
            }
        }
        throw new IOException();
    }

    @JavascriptInterface public void check(boolean manual) {
        if (closed || !checking.compareAndSet(false, true)) return;
        worker.execute(() -> {
            String result;
            try {
                result = checkRelease();
                ready = result.equals(verified(apk)) ? result : null;
                if (ready == null) Files.deleteIfExists(apk.toPath());
            } catch (Exception e) {
                ready = verified(apk);
                result = ready == null ? "" : ready;
            }
            checking.set(false);
            js("updateResult(" + JSONObject.quote(result) + "," + manual + ")");
        });
    }

    @JavascriptInterface public void install() {
        if (closed || ready == null) return;
        worker.execute(() -> {
            String version = ready;
            if (version == null || !version.equals(verified(apk))) {
                ready = null;
                js("installProblem(true)");
                return;
            }
            activity.runOnUiThread(() -> {
                if (closed || activity.isFinishing()) return;
                try {
                    if (!activity.getPackageManager().canRequestPackageInstalls()) {
                        awaitingPermission = true;
                        activity.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                                Uri.parse("package:" + activity.getPackageName())));
                        return;
                    }
                    Uri file = FileProvider.getUriForFile(activity, activity.getPackageName() + ".updates", apk);
                    activity.startActivity(new Intent(Intent.ACTION_VIEW)
                            .setDataAndType(file, "application/vnd.android.package-archive")
                            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
                } catch (RuntimeException e) {
                    awaitingPermission = false;
                    js("installProblem(false)");
                }
            });
        });
    }

    void resume() {
        if (!awaitingPermission) return;
        awaitingPermission = false;
        if (activity.getPackageManager().canRequestPackageInstalls()) install();
        else js("installProblem(false)");
    }

    void close() {
        closed = true;
        worker.shutdownNow();
    }
}
