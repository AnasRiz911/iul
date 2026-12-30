package com.anas.iulapp;

import android.content.Context;
import android.net.Uri;
import android.webkit.MimeTypeMap;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.*;

/**
 * Keeps the site's stylesheets, scripts, fonts and pictures on the phone, so pages open
 * instantly and keep their look when the connection is slow. Pages themselves are never
 * cached here, so grades, notices and anything personal always come fresh from the server.
 */
final class SiteCache {
    static final long MAX = 90L << 20, KEEP = 60L << 20, LIMIT = 4L << 20;
    static final long DAY = 86400000L;
    final File dir;

    SiteCache(Context c) {
        dir = new File(c.getCacheDir(), "site");
        dir.mkdirs();
        new Thread(new Runnable() { public void run() { trim(); } }).start();
    }

    static long ttl(String path) {
        if (path.endsWith(".css") || path.endsWith(".js") || path.endsWith(".woff") || path.endsWith(".woff2")
            || path.endsWith(".ttf") || path.endsWith(".otf") || path.endsWith(".eot")) return 14 * DAY;
        if (path.endsWith(".png") || path.endsWith(".jpg") || path.endsWith(".jpeg") || path.endsWith(".gif")
            || path.endsWith(".webp") || path.endsWith(".svg") || path.endsWith(".ico")) return path.contains("/upload") ? DAY / 4 : 3 * DAY;
        return 0;
    }

    WebResourceResponse get(WebResourceRequest q) {
        try {
            Uri u = q.getUrl();
            if (!"GET".equals(q.getMethod()) || !"https".equals(u.getScheme()) || q.isForMainFrame() || u.getHost() == null) return null;
            Map<String, String> rh = q.getRequestHeaders();
            if (rh.containsKey("Range")) return null;
            // Anything tied to a sign-in attempt (the captcha picture above all) must always come fresh from the server.
            if (u.toString().toLowerCase(Locale.ROOT).matches(".*(captcha|captch|securimage|security|verify|otp|token|csrf|nocache|random).*")) return null;
            long ttl = ttl(u.getPath() == null ? "" : u.getPath().toLowerCase(Locale.ROOT));
            if (ttl == 0) return null;
            String key = sha1(u.toString());
            File body = new File(dir, key + ".b"), meta = new File(dir, key + ".m");
            synchronized (key.intern()) {
                if (body.exists() && meta.exists() && System.currentTimeMillis() - meta.lastModified() < ttl) return fromDisk(body, meta);
                return fetch(u.toString(), rh, key, body, meta);
            }
        } catch (Exception e) { return null; }
    }

    private WebResourceResponse fromDisk(File body, File meta) throws IOException {
        BufferedReader r = new BufferedReader(new FileReader(meta));
        String mime = r.readLine(), enc = r.readLine(), acao = r.readLine();
        r.close();
        body.setLastModified(System.currentTimeMillis());
        return response(mime, enc, acao, new FileInputStream(body));
    }

    private WebResourceResponse fetch(String url, Map<String, String> rh, String key, File body, File meta) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        try {
            c.setConnectTimeout(8000);
            c.setReadTimeout(15000);
            c.setInstanceFollowRedirects(true);
            String[] pass = { "User-Agent", "Accept", "Accept-Language" };
            for (String h : pass) if (rh.get(h) != null) c.setRequestProperty(h, rh.get(h));
            String ck = android.webkit.CookieManager.getInstance().getCookie(url);
            if (ck != null && ck.length() > 0) c.setRequestProperty("Cookie", ck);
            if (c.getResponseCode() != 200 || c.getContentLength() > LIMIT) return null;
            File tmp = new File(dir, key + ".t");
            long total = 0;
            InputStream in = c.getInputStream();
            OutputStream out = new FileOutputStream(tmp);
            byte[] buf = new byte[8192];
            for (int n; (n = in.read(buf)) > 0; ) {
                total += n;
                if (total > LIMIT) { out.close(); in.close(); tmp.delete(); return null; }
                out.write(buf, 0, n);
            }
            out.close(); in.close();
            String ct = c.getContentType(), mime = null, enc = null;
            if (ct != null) {
                String[] part = ct.split(";");
                mime = part[0].trim();
                for (int i = 1; i < part.length; i++) if (part[i].trim().toLowerCase(Locale.ROOT).startsWith("charset=")) enc = part[i].trim().substring(8);
            }
            if (mime == null || mime.length() == 0) {
                String ext = MimeTypeMap.getFileExtensionFromUrl(url);
                mime = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
                if (mime == null) mime = "application/octet-stream";
            }
            if (enc == null && (mime.startsWith("text/") || mime.contains("javascript") || mime.contains("json") || mime.contains("svg"))) enc = "utf-8";
            String acao = c.getHeaderField("Access-Control-Allow-Origin");
            if (acao == null) acao = "*";
            PrintWriter w = new PrintWriter(new FileWriter(meta));
            w.println(mime); w.println(enc == null ? "" : enc); w.println(acao);
            w.close();
            body.delete();
            if (!tmp.renameTo(body)) return null;
            return response(mime, enc, acao, new FileInputStream(body));
        } finally { c.disconnect(); }
    }

    private static WebResourceResponse response(String mime, String enc, String acao, InputStream in) {
        Map<String, String> h = new HashMap<String, String>();
        h.put("Access-Control-Allow-Origin", acao == null || acao.length() == 0 ? "*" : acao);
        h.put("Cache-Control", "max-age=86400");
        return new WebResourceResponse(mime, enc == null || enc.length() == 0 ? null : enc, 200, "OK", h, in);
    }

    static String sha1(String s) throws Exception {
        byte[] d = MessageDigest.getInstance("SHA-1").digest(s.getBytes("UTF-8"));
        StringBuilder b = new StringBuilder();
        for (byte x : d) b.append(String.format("%02x", x));
        return b.toString();
    }

    long size() {
        long t = 0;
        File[] all = dir.listFiles();
        if (all != null) for (File f : all) t += f.length();
        return t;
    }

    void trim() {
        File[] all = dir.listFiles();
        if (all == null) return;
        long total = 0;
        for (File f : all) total += f.length();
        if (total <= MAX) return;
        Arrays.sort(all, new Comparator<File>() { public int compare(File a, File b) { return Long.compare(a.lastModified(), b.lastModified()); } });
        for (File f : all) { if (total <= KEEP) break; total -= f.length(); f.delete(); }
    }

    void clear() {
        File[] all = dir.listFiles();
        if (all != null) for (File f : all) f.delete();
    }
}
