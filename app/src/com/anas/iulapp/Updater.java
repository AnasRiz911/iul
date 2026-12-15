package com.anas.iulapp;

import android.app.Activity;
import android.app.Dialog;
import android.app.PendingIntent;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.view.View;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Checks the project's GitHub releases for a newer build and installs it in place.
 * Android only accepts the update if it is signed with the same key as this app.
 */
final class Updater {
    static final String REPO = "AnasRiz911/iul";
    static final String MANIFEST = "https://github.com/" + REPO + "/releases/latest/download/version.json";
    static final String ACTION = "com.anas.iulapp.INSTALL_RESULT";

    interface Result { void done(JSONObject newer, String error); }

    static int installed(Activity a) {
        try { return a.getPackageManager().getPackageInfo(a.getPackageName(), 0).versionCode; } catch (Exception e) { return 0; }
    }
    static String installedName(Activity a) {
        try { return a.getPackageManager().getPackageInfo(a.getPackageName(), 0).versionName; } catch (Exception e) { return "?"; }
    }

    /** Looks for a newer release. newer is null when this build is already the latest. */
    static void check(final Activity a, final Result cb) {
        new Thread(new Runnable() {
            public void run() {
                JSONObject found = null; String err = null;
                try {
                    HttpURLConnection c = (HttpURLConnection) new URL(MANIFEST).openConnection();
                    c.setConnectTimeout(10000); c.setReadTimeout(15000);
                    c.setRequestProperty("Cache-Control", "no-cache");
                    if (c.getResponseCode() != 200) throw new IOException("HTTP " + c.getResponseCode());
                    ByteArrayOutputStream out = new ByteArrayOutputStream();
                    InputStream in = c.getInputStream();
                    byte[] b = new byte[4096];
                    for (int n; (n = in.read(b)) > 0; ) out.write(b, 0, n);
                    in.close();
                    JSONObject m = new JSONObject(out.toString("UTF-8"));
                    if (m.getInt("versionCode") > installed(a)) found = m;
                } catch (Exception e) { err = e.getMessage() == null ? "No connection" : e.getMessage(); }
                final JSONObject f = found; final String er = err;
                a.runOnUiThread(new Runnable() { public void run() { cb.done(f, er); } });
            }
        }).start();
    }

    static String notes(JSONObject m) {
        StringBuilder s = new StringBuilder();
        try {
            JSONArray n = m.optJSONArray("notes");
            if (n != null) for (int i = 0; i < n.length() && i < 6; i++) s.append("\u2022 ").append(n.getString(i)).append('\n');
        } catch (Exception e) { }
        return s.toString().trim();
    }

    /** Downloads the new APK, checks its fingerprint and hands it to Android's installer. */
    static void install(final Activity a, JSONObject m) {
        final String url, sha;
        try {
            JSONObject apk = m.getJSONObject("apk");
            url = apk.getString("url"); sha = apk.optString("sha256", "");
        } catch (Exception e) { Ui.dialog(a, "Update failed", "The update information is incomplete.", null, "OK", null, null, null); return; }
        if (!url.startsWith("https://github.com/" + REPO + "/")) { Ui.dialog(a, "Update blocked", "The download address is not from the project's GitHub page.", null, "OK", null, null, null); return; }
        if (!canInstall(a)) {
            Ui.dialog(a, "Allow installs", "Android needs your permission once so IUL Mobile can install its own updates. Turn on \u201cAllow from this source\u201d, then come back and update again.",
                null, "Open settings", new Runnable() { public void run() {
                    try { a.startActivity(new Intent("android.settings.MANAGE_UNKNOWN_APP_SOURCES", android.net.Uri.parse("package:" + a.getPackageName()))); } catch (Exception e) { }
                } }, "Cancel", null);
            return;
        }
        LinearLayout box = new LinearLayout(a);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(0, Ui.dp(a, 20), 0, 0);
        final ProgressBar bar = new ProgressBar(a, null, android.R.attr.progressBarStyleHorizontal);
        bar.setMax(100);
        bar.setProgressTintList(android.content.res.ColorStateList.valueOf(Ui.primary(a)));
        bar.setProgressBackgroundTintList(android.content.res.ColorStateList.valueOf(Ui.track(a)));
        final TextView label = Ui.text(a, "Starting download\u2026", 13, Ui.ink2(a), false);
        label.setPadding(0, Ui.dp(a, 8), 0, 0);
        box.addView(bar); box.addView(label);
        final Dialog d = Ui.dialog(a, "Updating IUL Mobile", null, box, null, null, null, null);
        d.setCancelable(false);
        new Thread(new Runnable() {
            public void run() {
                File f = new File(a.getCacheDir(), "update.apk");
                try {
                    HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
                    c.setConnectTimeout(15000); c.setReadTimeout(30000);
                    if (c.getResponseCode() != 200) throw new IOException("HTTP " + c.getResponseCode());
                    final long len = c.getContentLength();
                    MessageDigest md = MessageDigest.getInstance("SHA-256");
                    InputStream in = c.getInputStream();
                    OutputStream out = new FileOutputStream(f);
                    byte[] b = new byte[16384]; long got = 0; int last = -1;
                    for (int n; (n = in.read(b)) > 0; ) {
                        out.write(b, 0, n); md.update(b, 0, n); got += n;
                        final int pct = len > 0 ? (int) (got * 100 / len) : 0;
                        if (pct != last) { last = pct; final long g = got; a.runOnUiThread(new Runnable() { public void run() { bar.setProgress(pct); label.setText("Downloading\u2026 " + pct + "%  (" + (g >> 10) + " KB)"); } }); }
                    }
                    out.close(); in.close();
                    StringBuilder hex = new StringBuilder();
                    for (byte x : md.digest()) hex.append(String.format("%02x", x));
                    if (sha.length() > 0 && !sha.equalsIgnoreCase(hex.toString())) throw new IOException("The download is damaged. Please try again.");
                    a.runOnUiThread(new Runnable() { public void run() { label.setText("Handing over to Android\u2026"); } });
                    commit(a, f);
                    a.runOnUiThread(new Runnable() { public void run() { d.dismiss(); } });
                } catch (final Exception e) {
                    f.delete();
                    a.runOnUiThread(new Runnable() { public void run() {
                        d.dismiss();
                        Ui.dialog(a, "Update failed", e.getMessage() == null ? "Please check your connection and try again." : e.getMessage(), null, "OK", null, null, null);
                    } });
                }
            }
        }).start();
    }

    static boolean canInstall(Activity a) {
        try { return (Boolean) a.getPackageManager().getClass().getMethod("canRequestPackageInstalls").invoke(a.getPackageManager()); }
        catch (Exception e) { return true; }
    }

    static void commit(Activity a, File apk) throws IOException {
        PackageInstaller pi = a.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams sp = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        int id = pi.createSession(sp);
        PackageInstaller.Session s = pi.openSession(id);
        try {
            OutputStream os = s.openWrite("iul-mobile", 0, apk.length());
            InputStream in = new FileInputStream(apk);
            byte[] b = new byte[16384];
            for (int n; (n = in.read(b)) > 0; ) os.write(b, 0, n);
            in.close(); s.fsync(os); os.close();
            Intent i = new Intent(ACTION).setPackage(a.getPackageName());
            PendingIntent pe = PendingIntent.getBroadcast(a, id, i, PendingIntent.FLAG_UPDATE_CURRENT | (1 << 25));
            s.commit(pe.getIntentSender());
        } finally { s.close(); }
    }
}
