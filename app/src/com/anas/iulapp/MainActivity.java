package com.anas.iulapp;

import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.Rect;
import android.net.*;
import android.os.*;
import android.provider.Telephony;
import android.security.keystore.*;
import android.telephony.SmsMessage;
import android.text.InputType;
import android.util.Base64;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.security.KeyStore;
import java.util.regex.*;
import javax.crypto.*;
import javax.crypto.spec.GCMParameterSpec;
import org.json.*;

public class MainActivity extends Activity {
    static final String HOME = "https://iulonline.in/student-ad/";
    static final int PICK = 1, UNLOCK = 2, SMS = 3, SAVE = 4;
    byte[] pendingFile;
    static final String OFFLINE_BASE = "https://offline.iul.invalid/";
    WebView web; FrameLayout root; View video, veil, splash; int load; long launched;
    WebChromeClient.CustomViewCallback videoDone; ValueCallback<Uri[]> upload;
    SiteCache cache; String failedUrl; boolean cacheOnlyOnce;
    BroadcastReceiver smsReceiver, installReceiver; boolean waitingOtp; Runnable otpTimeout;
    JSONObject pendingUpdate; int barColor;
    volatile String curUrl = ""; final java.util.List<String> pdfSeen = new java.util.ArrayList<String>();
    LinearLayout col, bar; TextView barTitle, barUrl; String clipBase = ""; Runnable clipPoll; int otpTries;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        root = new FrameLayout(this);
        web = new WebView(this);
        col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        buildBar();
        col.addView(web, new LinearLayout.LayoutParams(-1, 0, 1f));
        root.addView(col, new FrameLayout.LayoutParams(-1, -1));
        veil = Splash.create(this, false);
        veil.setVisibility(View.GONE);
        root.addView(veil, new FrameLayout.LayoutParams(-1, -1));
        splash = Splash.create(this, true);
        root.addView(splash, new FrameLayout.LayoutParams(-1, -1));
        launched = SystemClock.uptimeMillis();
        setContentView(root);
        cache = new SiteCache(this);
        // Never leave the launch screen up if the network stalls.
        root.postDelayed(new Runnable() { public void run() { reveal(); } }, 12000);

        // Keep content clear of the camera cutout, and of the keyboard only if Android has not already resized us.
        root.setBackgroundColor(0xFF0D4A3A);
        getWindow().setStatusBarColor(0xFF0D4A3A);
        getWindow().getDecorView().setBackgroundColor(0xFF0D4A3A);
        try {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.getClass().getField("layoutInDisplayCutoutMode").setInt(lp, 1);
            getWindow().setAttributes(lp);
        } catch (Exception e) { }
        root.getViewTreeObserver().addOnGlobalLayoutListener(new ViewTreeObserver.OnGlobalLayoutListener() {
            public void onGlobalLayout() {
                int top = 0, left = 0, right = 0;
                try {
                    WindowInsets in = root.getRootWindowInsets();
                    Object cut = WindowInsets.class.getMethod("getDisplayCutout").invoke(in);
                    if (cut != null) {
                        top = (Integer) cut.getClass().getMethod("getSafeInsetTop").invoke(cut);
                        left = (Integer) cut.getClass().getMethod("getSafeInsetLeft").invoke(cut);
                        right = (Integer) cut.getClass().getMethod("getSafeInsetRight").invoke(cut);
                    }
                } catch (Exception e) { }
                Rect r = new Rect();
                root.getWindowVisibleDisplayFrame(r);
                int[] at = new int[2];
                root.getLocationOnScreen(at);
                top = Math.max(0, top - at[1]);
                int hidden = at[1] + root.getHeight() - r.bottom;
                int bottom = hidden > root.getRootView().getHeight() / 5 ? hidden : 0;
                if (root.getPaddingTop() != top || root.getPaddingBottom() != bottom || root.getPaddingLeft() != left || root.getPaddingRight() != right)
                    root.setPadding(left, top, right, bottom);
            }
        });

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        s.setTextZoom(100);
        applyZoom();
        s.setDisplayZoomControls(false);
        s.setAllowFileAccess(false);
        try { WebSettings.class.getMethod("setForceDark", int.class).invoke(s, 0); } catch (Exception e) { } // the site gets its own dark theme
        web.setBackgroundColor(Ui.surface(this));
        // lets the page hand a PDF it built itself to the app, which asks where to save it
        web.addJavascriptInterface(new Object() {
            @JavascriptInterface public void saveFile(String b64, String name, String mime) {
                if (!onSite(curUrl) || b64 == null || name == null) return;
                try { pendingFile = Base64.decode(b64, Base64.DEFAULT); } catch (Exception e) { return; }
                final String n = name.replaceAll("[\\\\/:*?\"<>|]", " "), t = mime == null ? "application/pdf" : mime;
                runOnUiThread(new Runnable() { public void run() {
                    Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(t).putExtra(Intent.EXTRA_TITLE, n);
                    try { startActivityForResult(i, SAVE); } catch (Exception e) { toast("No file manager found to save the file"); pendingFile = null; }
                } });
            }
        }, "IulBridge");
        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, true); // payment pages

        web.setWebViewClient(new WebViewClient() {
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) {
                Uri u = q.getUrl();
                String scheme = u.getScheme();
                if ("iulapp".equals(scheme)) { command(u, q.hasGesture(), v); return true; }
                if ("https".equals(scheme) && u.getPath() != null && u.getPath().toLowerCase().endsWith(".pdf")) {
                    read(u.toString(), v.getSettings().getUserAgentString(), u.getLastPathSegment());
                    return true;
                }
                if ("https".equals(scheme)) {
                    String h = u.getHost() == null ? "" : u.getHost();
                    if (h.equals("github.com") || h.endsWith(".github.com") || h.endsWith("githubusercontent.com") || h.equals("iul.ac.in") || h.endsWith(".iul.ac.in")) {
                        external(u); return true;
                    }
                    return false;
                }
                if ("http".equals(scheme)) { v.loadUrl(u.buildUpon().scheme("https").build().toString()); return true; }
                try {
                    Intent i = "intent".equals(scheme) ? Intent.parseUri(u.toString(), Intent.URI_INTENT_SCHEME) : new Intent(Intent.ACTION_VIEW, u);
                    i.addCategory(Intent.CATEGORY_BROWSABLE);
                    i.setComponent(null);
                    i.setSelector(null);
                    startActivity(i);
                } catch (Exception e) { toast("No app can open this link"); }
                return true;
            }
            @Override public void onPageStarted(WebView v, String url, android.graphics.Bitmap icon) {
                curUrl = url; synchronized (pdfSeen) { pdfSeen.clear(); }
                showBar(url);
                if (onSite(url)) {
                    failedUrl = null; cover();
                    // The page has no root element yet during some navigations (after a sign-in, for example), so check first.
                    v.evaluateJavascript("(function(){var d=document.documentElement;if(d)d.dataset.iuxTheme='" + (Ui.dark(MainActivity.this) ? "dark" : "light") + "'})()", null);
                } else reveal();
                int mode = cacheOnlyOnce ? WebSettings.LOAD_CACHE_ONLY : online() ? WebSettings.LOAD_DEFAULT : WebSettings.LOAD_CACHE_ELSE_NETWORK;
                cacheOnlyOnce = false;
                v.getSettings().setCacheMode(mode);
            }
            @Override public void onPageCommitVisible(WebView v, String url) { inject(v); }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) {
                // A PDF inside a frame cannot be shown and would download by itself.
                String accept = q.getRequestHeaders().get("Accept"), path = q.getUrl().getPath();
                if (!q.isForMainFrame() && accept != null && accept.contains("text/html") && path != null && path.toLowerCase().endsWith(".pdf"))
                    return new WebResourceResponse("text/html", "utf-8", new ByteArrayInputStream(new byte[0]));
                sniffPdf(q);
                return cache.get(q);
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest q, WebResourceError err) {
                if (!q.isForMainFrame()) return;
                int c = err.getErrorCode();
                // host lookup, connect, io, timeout, unknown, too many redirects, ssl handshake
                if (c == -2 || c == -6 || c == -7 || c == -8 || c == -1 || c == -9 || c == -11)
                    showOffline(q.getUrl().toString(), String.valueOf(err.getDescription()), false);
            }
            @Override public void onReceivedHttpError(WebView v, WebResourceRequest q, WebResourceResponse r) {
                if (q.isForMainFrame() && r.getStatusCode() >= 502 && r.getStatusCode() <= 504)
                    showOffline(q.getUrl().toString(), "Server error " + r.getStatusCode(), true);
            }
            @Override public void doUpdateVisitedHistory(WebView v, String url, boolean reload) { showBar(url); }
            @Override public void onPageFinished(WebView v, String url) {
                CookieManager.getInstance().flush();
                showBar(url);
                web.postDelayed(new Runnable() { public void run() { sendPdfs(); } }, 1500);
                web.postDelayed(new Runnable() { public void run() { sendPdfs(); } }, 4500);
                if (!onSite(url)) { reveal(); return; }
                inject(v);
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onProgressChanged(WebView v, int progress) { if (progress >= 50) inject(v); }
            @Override public boolean onConsoleMessage(ConsoleMessage c) {
                android.util.Log.w("IULJS", c.messageLevel() + ": " + c.message() + " @" + c.sourceId() + ":" + c.lineNumber());
                return true;
            }
            String who(String url) { try { return "Message from " + Uri.parse(url).getHost(); } catch (Exception e) { return "Message"; } }
            @Override public boolean onJsAlert(WebView v, String url, String message, final JsResult r) {
                if (isFinishing()) { r.cancel(); return true; }
                Dialog d = Ui.dialog(MainActivity.this, who(url), message, null, "OK", new Runnable() { public void run() { r.confirm(); } }, null, null);
                d.setOnCancelListener(new DialogInterface.OnCancelListener() { public void onCancel(DialogInterface x) { r.confirm(); } });
                return true;
            }
            @Override public boolean onJsConfirm(WebView v, String url, String message, final JsResult r) {
                if (isFinishing()) { r.cancel(); return true; }
                Dialog d = Ui.dialog(MainActivity.this, who(url), message, null, "OK", new Runnable() { public void run() { r.confirm(); } }, "Cancel", new Runnable() { public void run() { r.cancel(); } });
                d.setOnCancelListener(new DialogInterface.OnCancelListener() { public void onCancel(DialogInterface x) { r.cancel(); } });
                return true;
            }
            @Override public boolean onJsPrompt(WebView v, String url, String message, String def, final JsPromptResult r) {
                if (isFinishing()) { r.cancel(); return true; }
                final EditText e = field("", false);
                e.setText(def);
                Dialog d = Ui.dialog(MainActivity.this, who(url), message, e, "OK", new Runnable() { public void run() { r.confirm(e.getText().toString()); } }, "Cancel", new Runnable() { public void run() { r.cancel(); } });
                d.setOnCancelListener(new DialogInterface.OnCancelListener() { public void onCancel(DialogInterface x) { r.cancel(); } });
                return true;
            }
            @Override public void onReceivedTitle(WebView v, String t) { if (barTitle != null && t != null && !onSite(v.getUrl())) barTitle.setText(t); }
            @Override public android.graphics.Bitmap getDefaultVideoPoster() {
                android.graphics.Bitmap b = android.graphics.Bitmap.createBitmap(320, 180, android.graphics.Bitmap.Config.RGB_565);
                b.eraseColor(0xFF10201B);
                return b;
            }
            @Override public void onShowCustomView(View view, CustomViewCallback cb) {
                if (video != null) { cb.onCustomViewHidden(); return; }
                video = view; videoDone = cb;
                view.setBackgroundColor(0xFF000000);
                root.addView(view, new FrameLayout.LayoutParams(-1, -1));
            }
            @Override public void onHideCustomView() {
                if (video == null) return;
                root.removeView(video); video = null; videoDone.onCustomViewHidden();
            }
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams params) {
                if (upload != null) upload.onReceiveValue(null);
                upload = cb;
                Intent i = params.createIntent();
                i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, params.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
                try { startActivityForResult(i, PICK); }
                catch (ActivityNotFoundException e) { upload = null; return false; }
                return true;
            }
        });

        web.setDownloadListener(new DownloadListener() {
            public void onDownloadStart(String url, String agent, String disposition, String mime, long length) {
                reveal();
                if (!url.startsWith("https:")) { toast("This file type cannot be downloaded"); return; }
                String name = URLUtil.guessFileName(url, disposition, mime);
                if ("application/pdf".equals(mime) || name.toLowerCase().endsWith(".pdf")) { read(url, agent, name); return; }
                save(MainActivity.this, url, agent, name);
            }
        });

        // Come back by themselves when the connection returns.
        try {
            ConnectivityManager cm = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE);
            cm.registerNetworkCallback(new NetworkRequest.Builder().addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET).build(),
                new ConnectivityManager.NetworkCallback() {
                    @Override public void onAvailable(Network n) {
                        runOnUiThread(new Runnable() { public void run() { if (failedUrl != null) web.loadUrl(failedUrl); } });
                    }
                });
        } catch (Exception e) { }

        // Result of installing an update.
        installReceiver = new BroadcastReceiver() {
            @Override public void onReceive(Context c, Intent i) {
                int st = i.getIntExtra(android.content.pm.PackageInstaller.EXTRA_STATUS, -99);
                if (st == android.content.pm.PackageInstaller.STATUS_PENDING_USER_ACTION) {
                    Intent ask = (Intent) i.getParcelableExtra(Intent.EXTRA_INTENT);
                    if (ask != null) startActivity(ask);
                } else if (st != android.content.pm.PackageInstaller.STATUS_SUCCESS) {
                    String why = i.getStringExtra(android.content.pm.PackageInstaller.EXTRA_STATUS_MESSAGE);
                    Ui.dialog(MainActivity.this, "Update not installed", why == null ? "Android could not install the update." : why, null, "OK", null, null, null);
                }
            }
        };
        register(installReceiver, new IntentFilter(Updater.ACTION));

        if (state == null || web.restoreState(state) == null) web.loadUrl(HOME);
        root.postDelayed(new Runnable() { public void run() { autoCheck(); } }, 6000);
    }


    /* ---------- address bar for pages outside the portal (links, payments, help sites) ---------- */
    ImageButton barIcon(String res) {
        ImageButton b = new ImageButton(this);
        b.setImageResource(getResources().getIdentifier(res, "drawable", getPackageName()));
        b.setColorFilter(Ui.ink(this));
        b.setBackground(Ui.shape(Ui.panel(this), 22, this));
        int s = Ui.dp(this, 44);
        b.setLayoutParams(new LinearLayout.LayoutParams(s, s));
        return b;
    }

    void buildBar() {
        bar = new LinearLayout(this);
        bar.setOrientation(LinearLayout.HORIZONTAL);
        bar.setGravity(Gravity.CENTER_VERTICAL);
        bar.setPadding(Ui.dp(this, 10), Ui.dp(this, 8), Ui.dp(this, 10), Ui.dp(this, 8));
        bar.setBackgroundColor(Ui.surface(this));
        bar.setVisibility(View.GONE);
        ImageButton back = barIcon("ic_back");
        back.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { if (web.canGoBack()) web.goBack(); else web.loadUrl(HOME); } });
        LinearLayout mid = new LinearLayout(this);
        mid.setOrientation(LinearLayout.VERTICAL);
        mid.setPadding(Ui.dp(this, 16), Ui.dp(this, 6), Ui.dp(this, 16), Ui.dp(this, 6));
        mid.setBackground(Ui.shape(Ui.dark(this) ? 0xFF303633 : 0xFFDDE4E0, 20, this));
        barTitle = Ui.text(this, "", 14, Ui.ink(this), true);
        barTitle.setSingleLine(); barTitle.setEllipsize(android.text.TextUtils.TruncateAt.END);
        barUrl = Ui.text(this, "", 12, Ui.ink2(this), false);
        barUrl.setSingleLine(); barUrl.setEllipsize(android.text.TextUtils.TruncateAt.MIDDLE);
        mid.addView(barTitle); mid.addView(barUrl);
        mid.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { copyLink(); } });
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, -2, 1f);
        lp.leftMargin = Ui.dp(this, 10); lp.rightMargin = Ui.dp(this, 10);
        final ImageButton more = barIcon("ic_more");
        more.setOnClickListener(new View.OnClickListener() {
            public void onClick(View v) {
                final String[] names = { "Reload", "Copy link", "Open in browser", "Share link", "Student portal" };
                LinearLayout list = new LinearLayout(MainActivity.this);
                list.setOrientation(LinearLayout.VERTICAL);
                list.setPadding(0, Ui.dp(MainActivity.this, 8), 0, 0);
                final Dialog[] d = new Dialog[1];
                for (int n = 0; n < names.length; n++) {
                    final int id = n;
                    TextView row = Ui.text(MainActivity.this, names[n], 16, Ui.ink(MainActivity.this), false);
                    row.setPadding(Ui.dp(MainActivity.this, 8), Ui.dp(MainActivity.this, 14), Ui.dp(MainActivity.this, 8), Ui.dp(MainActivity.this, 14));
                    row.setOnClickListener(new View.OnClickListener() {
                        public void onClick(View x) {
                            d[0].dismiss();
                            String u = web.getUrl();
                            switch (id) {
                                case 0: web.reload(); break;
                                case 1: copyLink(); break;
                                case 2: try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(u))); } catch (Exception e) { toast("No browser found"); } break;
                                case 3: startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, u), "Share link")); break;
                                default: web.loadUrl(HOME);
                            }
                        }
                    });
                    list.addView(row);
                }
                d[0] = Ui.dialog(MainActivity.this, "This page", null, list, null, null, "Close", null);
            }
        });
        bar.addView(back); bar.addView(mid, lp); bar.addView(more);
        col.addView(bar, 0, new LinearLayout.LayoutParams(-1, -2));
    }

    void copyLink() {
        try {
            ((ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("link", web.getUrl()));
            toast("Link copied");
        } catch (Exception e) { }
    }

    void showBar(String url) {
        boolean ext = url != null && url.startsWith("https://") && !onSite(url) && !url.startsWith(OFFLINE_BASE);
        if (ext) {
            Uri u = Uri.parse(url);
            barUrl.setText("\uD83D\uDD12 " + u.getHost() + (u.getPath() == null || u.getPath().equals("/") ? "" : u.getPath()));
            if (bar.getVisibility() != View.VISIBLE || barTitle.getText().length() == 0) barTitle.setText(u.getHost());
        }
        bar.setVisibility(ext ? View.VISIBLE : View.GONE);
    }

    void styleBar() {
        bar.setBackgroundColor(Ui.surface(this));
        barTitle.setTextColor(Ui.ink(this)); barUrl.setTextColor(Ui.ink2(this));
    }

    /* ---------- theme ---------- */
    void applyTheme() {
        int s = barColor != 0 ? barColor : Ui.surface(this);
        web.setBackgroundColor(s);
        veil.setBackgroundColor(s);
        if (splash == null) {
            root.setBackgroundColor(s);
            getWindow().getDecorView().setBackgroundColor(s);
            getWindow().setStatusBarColor(s);
            getWindow().setNavigationBarColor(s);
        }
        web.evaluateJavascript("window.__iuxTheme&&window.__iuxTheme(" + Ui.sys(this) + ")", null);
        styleBar();
        lightBars();
    }
    void lightBars() {
        int f = View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_STABLE;
        boolean darkBars = barColor != 0 ? (Color.red(barColor) + Color.green(barColor) + Color.blue(barColor)) / 3 < 128 : Ui.dark(this);
        if (!darkBars && splash == null) f |= 0x2000 | 0x10; // light status and navigation bar icons
        getWindow().getDecorView().setSystemUiVisibility(f);
    }
    @Override public void onConfigurationChanged(Configuration c) { super.onConfigurationChanged(c); applyTheme(); }

    /* ---------- app commands sent from the page as iulapp://... ---------- */
    void command(Uri u, boolean gesture, WebView v) {
        String what = u.getHost() == null ? "" : u.getHost();
        boolean site = onSite(v.getUrl());
        if (site && what.equals("bars")) {
            try { barColor = Color.parseColor(u.getQueryParameter("c")); applyTheme(); } catch (Exception e) { }
            return;
        }
        if (site && what.equals("theme")) { String t = u.getQueryParameter("m"); if ("light".equals(t) || "dark".equals(t) || "auto".equals(t)) { ui().edit().putString("theme", t).apply(); } return; }
        if (what.equals("retry") && gesture) { web.loadUrl(failedUrl != null ? failedUrl : HOME); return; }
        if (what.equals("cached") && gesture) { cacheOnlyOnce = true; web.loadUrl(failedUrl != null ? failedUrl : HOME); return; }
        if (!site) return;
        if (what.equals("otp")) { startOtp(); return; }
        if (!gesture) return;
        if (what.equals("zoom")) { ui().edit().putBoolean("zoom", !zoomOn()).apply(); applyZoom(); v.reload(); }
        else if (what.equals("quick")) quickLogin();
        else if (what.equals("forget")) { prefs().edit().clear().apply(); toast("Saved login removed"); loginState(); }
        else if (what.equals("open")) { String t = u.getQueryParameter("u"); if (t != null) external(Uri.parse(t)); }
        else if (what.equals("pdf") || what.equals("download")) {
            String t = u.getQueryParameter("u"), n = u.getQueryParameter("n");
            if (t == null || !t.startsWith("https://")) return;
            if (n == null || n.length() == 0) n = URLUtil.guessFileName(t, null, "application/pdf");
            if (what.equals("pdf")) read(t, web.getSettings().getUserAgentString(), n);
            else save(this, t, web.getSettings().getUserAgentString(), n.toLowerCase().endsWith(".pdf") ? n : n + ".pdf");
        }
        else if (what.equals("update")) checkUpdate(true);
        else if (what.equals("clearcache")) { cache.clear(); web.clearCache(false); toast("Saved site data cleared"); }
    }

    void external(Uri u) {
        String h = u.getHost() == null ? "" : u.getHost();
        boolean ok = "mailto".equals(u.getScheme()) || ("https".equals(u.getScheme()) && (h.equals("github.com") || h.endsWith(".github.com")
            || h.equals("iul.ac.in") || h.endsWith(".iul.ac.in") || h.equals("iulonline.in") || h.equals("www.iulonline.in")));
        if (!ok) return;
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { toast("No app can open this link"); }
    }

    /* ---------- course PDFs: notice the file the page loads, wherever it is hidden ---------- */
    void sniffPdf(WebResourceRequest q) {
        try {
            if (q.isForMainFrame() || !"https".equals(q.getUrl().getScheme())) return;
            String p = q.getUrl().getPath() == null ? "" : q.getUrl().getPath().toLowerCase();
            String dest = q.getRequestHeaders().get("Sec-Fetch-Dest");
            boolean unit = curUrl != null && curUrl.contains("/lms-ad") && curUrl.contains("unit.php");
            boolean frame = dest != null && (dest.equals("iframe") || dest.equals("embed") || dest.equals("object"));
            String h = q.getUrl().getHost() == null ? "" : q.getUrl().getHost();
            if (h.contains("youtube") || h.contains("vimeo") || h.contains("google") || h.contains("facebook") || h.contains("doubleclick")) return;
            if (!p.endsWith(".pdf") && !(unit && frame)) return;
            String u = q.getUrl().toString();
            synchronized (pdfSeen) { if (pdfSeen.contains(u)) return; pdfSeen.add(u); }
            runOnUiThread(new Runnable() { public void run() { sendPdfs(); } });
        } catch (Exception e) { }
    }

    void sendPdfs() {
        java.util.List<String> copy;
        synchronized (pdfSeen) { copy = new java.util.ArrayList<String>(pdfSeen); }
        for (String u : copy) web.evaluateJavascript("window.__iuxPdf&&window.__iuxPdf(" + JSONObject.quote(u) + ")", null);
    }

    /* ---------- offline page ---------- */
    void showOffline(String url, String why, boolean server) {
        if (url.startsWith(OFFLINE_BASE)) return;
        failedUrl = url;
        String html = asset("offline.html")
            .replace("{{DARK}}", Ui.dark(this) ? "dark" : "light")
            .replace("{{TITLE}}", server ? "The portal is taking a break" : "You\u2019re offline")
            .replace("{{BODY}}", server ? "The university server is not answering right now. This usually clears up in a few minutes."
                : "We couldn\u2019t reach the Integral University portal. Check your Wi\u2011Fi or mobile data \u2014 we\u2019ll reload by ourselves the moment you\u2019re back.")
            .replace("{{CODE}}", TextUtils_escape(why));
        reveal();
        web.loadDataWithBaseURL(OFFLINE_BASE, html, "text/html", "utf-8", url);
    }
    static String TextUtils_escape(String s) { return s == null ? "" : s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;"); }

    /* ---------- OTP reader: SMS when Android allows it, the clipboard always ---------- */
    void startOtp() {
        if (waitingOtp) return;
        waitingOtp = true;
        otpTimeout = new Runnable() { public void run() { stopOtp(); } };
        web.postDelayed(otpTimeout, 4 * 60 * 1000);
        startClipWatch();                                   // needs no permission at all
        if (checkSelfPermission(android.Manifest.permission.RECEIVE_SMS) == PackageManager.PERMISSION_GRANTED) { listenForOtp(); return; }
        if (ui().getBoolean("smsAsked", false)) return;
        ui().edit().putBoolean("smsAsked", true).apply();
        Ui.dialog(this, "Fill OTP automatically?", "When the portal waits for a code, IUL Mobile can read the incoming SMS and type the OTP for you. It only looks while an OTP box is on screen, and never stores or sends your messages.\n\nYou can also just copy the code from your SMS \u2014 it will be filled in when you come back.",
            null, "Allow", new Runnable() { public void run() { requestPermissions(new String[] { android.Manifest.permission.RECEIVE_SMS }, SMS); } }, "Not now", null);
    }

    void listenForOtp() {
        if (smsReceiver != null) return;
        smsReceiver = new BroadcastReceiver() {
            @Override public void onReceive(Context c, Intent i) {
                SmsMessage[] parts = Telephony.Sms.Intents.getMessagesFromIntent(i);
                if (parts == null) return;
                StringBuilder body = new StringBuilder();
                for (SmsMessage m : parts) if (m != null && m.getMessageBody() != null) body.append(m.getMessageBody());
                String code = otpFrom(body.toString());
                if (code != null) fillOtp(code, 0);
            }
        };
        register(smsReceiver, new IntentFilter("android.provider.Telephony.SMS_RECEIVED"), 2);
    }

    /** Types the code into the page; if the box has not appeared yet, keeps trying for 15 seconds. */
    void fillOtp(final String code, final int tries) {
        web.evaluateJavascript("(window.__iuxFillOtp&&window.__iuxFillOtp(" + JSONObject.quote(code) + "))", new ValueCallback<String>() {
            public void onReceiveValue(String ok) {
                if ("true".equals(ok)) stopOtp();
                else if (tries < 15 && waitingOtp) web.postDelayed(new Runnable() { public void run() { fillOtp(code, tries + 1); } }, 1000);
            }
        });
    }

    String clipText() {
        try {
            ClipboardManager cm = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
            if (!cm.hasPrimaryClip()) return null;
            ClipData d = cm.getPrimaryClip();
            if (d == null || d.getItemCount() == 0) return null;
            CharSequence c = d.getItemAt(0).coerceToText(this);
            return c == null ? null : c.toString();
        } catch (Exception e) { return null; }
    }

    // Android only lets the app in front read the clipboard, which is exactly when the OTP box is showing.
    void startClipWatch() {
        clipBase = clipText();
        clipPoll = new Runnable() {
            public void run() {
                if (!waitingOtp) return;
                if (hasWindowFocus()) {
                    String t = clipText();
                    if (t != null && !t.equals(clipBase)) {
                        clipBase = t;
                        String code = t.trim().matches("\\d{4,8}") ? t.trim() : otpFrom(t);
                        if (code != null) fillOtp(code, 0);
                    }
                }
                web.postDelayed(this, 700);
            }
        };
        web.postDelayed(clipPoll, 700);
    }

    void stopOtp() {
        waitingOtp = false;
        if (otpTimeout != null) web.removeCallbacks(otpTimeout);
        if (clipPoll != null) web.removeCallbacks(clipPoll);
        if (smsReceiver != null) { try { unregisterReceiver(smsReceiver); } catch (Exception e) { } smsReceiver = null; }
    }

    static String otpFrom(String body) {
        Matcher m = Pattern.compile("(?i)(?:otp|code|passcode|pin|verification)[^0-9]{0,30}(\\d{4,8})").matcher(body);
        if (m.find()) return m.group(1);
        m = Pattern.compile("(?i)(\\d{4,8})[^0-9]{0,30}(?:is your|is the|otp|code)").matcher(body);
        return m.find() ? m.group(1) : null;
    }

    @Override public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        if (code == SMS) {
            if (res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED) { if (waitingOtp) listenForOtp(); }
            else if (!shouldShowRequestPermissionRationale(android.Manifest.permission.RECEIVE_SMS)) {
                // Android 13+ blocks SMS access for apps installed from a file until "restricted settings" is allowed.
                Ui.dialog(this, "Android is blocking SMS access", "Apps installed from a file need one extra switch before they can read SMS:\n\n1. Open App info\n2. Tap \u22EE (top right) \u2192 Allow restricted settings\n3. Permissions \u2192 SMS \u2192 Allow\n\nUntil then, just copy the code from your SMS (tap Copy code) and come back \u2014 IUL Mobile fills it in.",
                    null, "Open App info", new Runnable() { public void run() {
                        try { startActivity(new Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()))); } catch (Exception e) { }
                    } }, "Later", null);
            } else toast("OTP auto-fill is off. Copy the code and come back, or type it.");
        }
    }

    void register(BroadcastReceiver r, IntentFilter f) { register(r, f, 4); }

    // flags: 2 = exported (needed for the system SMS broadcast), 4 = not exported
    void register(BroadcastReceiver r, IntentFilter f, int flags) {
        try {
            if (Build.VERSION.SDK_INT >= 33) Context.class.getMethod("registerReceiver", BroadcastReceiver.class, IntentFilter.class, int.class).invoke(this, r, f, flags);
            else registerReceiver(r, f);
        } catch (Exception e) { try { registerReceiver(r, f); } catch (Exception ignored) { } }
    }

    /* ---------- updates from GitHub ---------- */
    void autoCheck() {
        long last = ui().getLong("lastCheck", 0);
        if (System.currentTimeMillis() - last < 6 * 3600 * 1000L) return;
        checkUpdate(false);
    }

    void checkUpdate(final boolean manual) {
        if (manual) toast("Checking for updates\u2026");
        Updater.check(this, new Updater.Result() {
            public void done(final JSONObject newer, String error) {
                if (error == null) ui().edit().putLong("lastCheck", System.currentTimeMillis()).apply();
                if (newer == null) { if (manual) toast(error != null ? "Could not check: " + error : "You have the latest version"); return; }
                pendingUpdate = newer;
                String msg = "Version " + newer.optString("versionName") + " is ready (you have " + Updater.installedName(MainActivity.this) + ").";
                String n = Updater.notes(newer);
                if (n.length() > 0) msg += "\n\n" + n;
                Ui.dialog(MainActivity.this, "Update available", msg, null, "Update now", new Runnable() { public void run() { Updater.install(MainActivity.this, newer); } }, "Later", null);
            }
        });
    }

    String versionJson() {
        try {
            android.content.pm.PackageInfo p = getPackageManager().getPackageInfo(getPackageName(), 0);
            android.content.pm.ApplicationInfo ai = getPackageManager().getApplicationInfo(getPackageName(), PackageManager.GET_META_DATA);
            return new JSONObject().put("name", p.versionName).put("code", p.versionCode)
                .put("build", ai.metaData.get("iul.build")).put("commit", String.valueOf(ai.metaData.get("iul.commit")).replace("sha-", "")).toString();
        } catch (Exception e) { return "{}"; }
    }

    void read(String url, String agent, String name) {
        startActivity(new Intent(this, PdfActivity.class).putExtra("url", url).putExtra("agent", agent).putExtra("name", name));
    }

    static void save(Context c, String url, String agent, String name) {
        try {
            DownloadManager.Request r = new DownloadManager.Request(Uri.parse(url));
            String cookie = CookieManager.getInstance().getCookie(url);
            if (cookie != null) r.addRequestHeader("Cookie", cookie);
            if (agent != null) r.addRequestHeader("User-Agent", agent);
            r.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
            r.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, name);
            ((DownloadManager) c.getSystemService(DOWNLOAD_SERVICE)).enqueue(r);
            Toast.makeText(c, "Saving " + name, Toast.LENGTH_LONG).show();
        } catch (Exception e) { Toast.makeText(c, "Could not save", Toast.LENGTH_LONG).show(); }
    }

    SharedPreferences ui() { return getSharedPreferences("ui", MODE_PRIVATE); }
    boolean zoomOn() { return ui().getBoolean("zoom", false); }
    void applyZoom() {
        boolean on = zoomOn();
        web.getSettings().setSupportZoom(on);
        web.getSettings().setBuiltInZoomControls(on);
        web.getSettings().setDisplayZoomControls(false);
    }

    // Cover the page until the site and our stylesheet are both ready, so unstyled content never shows.
    void cover() {
        final int turn = ++load;
        final long start = SystemClock.uptimeMillis();
        if (splash == null) { veil.animate().cancel(); veil.setAlpha(1f); veil.setVisibility(View.VISIBLE); }
        web.postDelayed(new Runnable() {
            public void run() {
                if (turn != load) return;
                final Runnable again = this;
                final long waited = SystemClock.uptimeMillis() - start;
                if (waited > 10000) { reveal(); return; }
                inject(web);
                web.evaluateJavascript("window.__iuxReady===1&&(document.readyState==='complete'||" + (waited > 2500) + ")", new ValueCallback<String>() {
                    public void onReceiveValue(String ready) {
                        if (turn != load) return;
                        if ("true".equals(ready)) reveal(); else web.postDelayed(again, 100);
                    }
                });
            }
        }, 150);
    }

    void reveal() {
        load++;
        if (splash != null) {
            final View s = splash;
            long wait = Math.max(0, 2200 - (SystemClock.uptimeMillis() - launched));
            splash = null;
            veil.setVisibility(View.GONE);
            s.animate().setStartDelay(wait).alpha(0f).setDuration(350).withEndAction(new Runnable() {
                public void run() { ((ViewGroup) s.getParent()).removeView(s); applyTheme(); }
            }).start();
        } else if (veil.getVisibility() == View.VISIBLE) {
            veil.animate().alpha(0f).setDuration(180).withEndAction(new Runnable() {
                public void run() { if (veil.getAlpha() == 0f) veil.setVisibility(View.GONE); }
            }).start();
        }
    }

    void inject(WebView v) {
        if (!onSite(v.getUrl())) return;
        v.evaluateJavascript("(function(){function run(){if(window.__iux||!document.body)return;window.__iux=1;window.__iulapp=1;window.addEventListener('error',function(e){console.error('script error: '+e.message+' | line '+e.lineno+':'+e.colno+' | '+String((e.error&&e.error.stack)||'').split('\\n').slice(0,3).join(' <- '))});window.__zoom="
            + zoomOn() + ";window.__dark=" + Ui.sys(this) + ";window.__hasLogin=" + prefs().contains("data") + ";window.__iulv=" + versionJson() + ";"
            + "var st=document.createElement('style');st.textContent=" + JSONObject.quote(asset("style.css"))
            + ";try{document.head.appendChild(st);" + asset("content.js")
            // If the page script fails, say where, and still show the page right away instead of keeping the cover up for ten seconds.
            + "\n}catch(e){console.error('content.js failed: '+e.message+' | '+String(e.stack).split('\\n').slice(0,3).join(' <- '));setTimeout(function(){var r=document.documentElement;if(r)r.classList.add('iux-ready');window.__iuxReady=1;},300)}}"
            + "if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();})()", null);
    }

    void loginState() { web.evaluateJavascript("window.__iuxLogin&&window.__iuxLogin(" + prefs().contains("data") + ")", null); }

    /* ---------- quick login ---------- */
    void quickLogin() {
        if (!prefs().contains("data")) { askToSave(); return; }
        KeyguardManager km = (KeyguardManager) getSystemService(KEYGUARD_SERVICE);
        Intent i = km.createConfirmDeviceCredentialIntent("Quick login", "Unlock to fill your login");
        if (i != null) startActivityForResult(i, UNLOCK); else toast("Set a screen lock first");
    }

    void askToSave() {
        if (!((KeyguardManager) getSystemService(KEYGUARD_SERVICE)).isDeviceSecure()) { toast("Set a screen lock first"); return; }
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(0, Ui.dp(this, 12), 0, 0);
        final EditText id = field("Enrollment number", false), pw = field("Password", true);
        box.addView(id);
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-1, -2);
        p.topMargin = Ui.dp(this, 10);
        box.addView(pw, p);
        Ui.dialog(this, "Save login on this phone", "It is encrypted with a key that lives in Android\u2019s secure storage, and unlocking it needs your screen lock.", box,
            "Save", new Runnable() {
                public void run() {
                    try {
                        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
                        c.init(Cipher.ENCRYPT_MODE, key());
                        String json = new JSONArray().put(id.getText().toString().trim()).put(pw.getText().toString()).toString();
                        prefs().edit().putString("iv", Base64.encodeToString(c.getIV(), 0))
                            .putString("data", Base64.encodeToString(c.doFinal(json.getBytes("UTF-8")), 0)).apply();
                        toast("Saved. Tap Quick login to fill it");
                        loginState();
                    } catch (Exception e) { toast("Could not save"); }
                }
            }, "Cancel", null);
    }

    EditText field(String hint, boolean secret) {
        EditText e = new EditText(this);
        e.setHint(hint);
        e.setTextColor(Ui.ink(this));
        e.setHintTextColor(Ui.ink2(this));
        e.setSingleLine();
        e.setPadding(Ui.dp(this, 18), Ui.dp(this, 14), Ui.dp(this, 18), Ui.dp(this, 14));
        e.setBackground(Ui.shape(Ui.dark(this) ? 0xFF303633 : 0xFFDDE4E0, 28, this));
        if (secret) e.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
        return e;
    }

    void fill() {
        if (!onSite(web.getUrl())) return;
        try {
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.DECRYPT_MODE, key(), new GCMParameterSpec(128, Base64.decode(prefs().getString("iv", ""), 0)));
            JSONArray a = new JSONArray(new String(c.doFinal(Base64.decode(prefs().getString("data", ""), 0)), "UTF-8"));
            web.evaluateJavascript("(function(u,p){var q=function(n){return document.querySelector('input[name='+n+']')};"
                + "if(!q('stu_password'))return;q('stu_email').value=u;q('stu_password').value=p;var c=q('security_code');if(c)c.focus();})("
                + JSONObject.quote(a.getString(0)) + "," + JSONObject.quote(a.getString(1)) + ")", null);
            toast("Now type the CAPTCHA and sign in");
        } catch (Exception e) { prefs().edit().clear().apply(); toast("Please save your login again"); loginState(); }
    }

    SecretKey key() throws Exception {
        KeyStore ks = KeyStore.getInstance("AndroidKeyStore");
        ks.load(null);
        if (!ks.containsAlias("login")) {
            KeyGenerator g = KeyGenerator.getInstance("AES", "AndroidKeyStore");
            g.init(new KeyGenParameterSpec.Builder("login", KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes("GCM").setEncryptionPaddings("NoPadding").build());
            g.generateKey();
        }
        return (SecretKey) ks.getKey("login", null);
    }

    @Override protected void onActivityResult(int code, int result, Intent data) {
        if (code == UNLOCK && result == RESULT_OK) fill();
        if (code == SAVE) {
            if (result == RESULT_OK && data != null && data.getData() != null && pendingFile != null) {
                try { OutputStream o = getContentResolver().openOutputStream(data.getData()); o.write(pendingFile); o.close(); toast("PDF saved"); }
                catch (Exception e) { toast("Could not save the PDF"); }
            }
            pendingFile = null;
        }
        if (code == PICK && upload != null) {
            Uri[] files = WebChromeClient.FileChooserParams.parseResult(result, data);
            if (result == RESULT_OK && data != null && data.getClipData() != null) {
                files = new Uri[data.getClipData().getItemCount()];
                for (int i = 0; i < files.length; i++) files[i] = data.getClipData().getItemAt(i).getUri();
            }
            upload.onReceiveValue(files);
            upload = null;
        }
    }

    static boolean onSite(String url) {
        if (url == null) return false;
        Uri u = Uri.parse(url);
        return "https".equals(u.getScheme()) && ("iulonline.in".equals(u.getHost()) || "www.iulonline.in".equals(u.getHost()));
    }
    SharedPreferences prefs() { return getSharedPreferences("login", MODE_PRIVATE); }
    void toast(String m) { Toast.makeText(this, m, Toast.LENGTH_LONG).show(); }
    boolean online() { NetworkInfo n = ((ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE)).getActiveNetworkInfo(); return n != null && n.isConnected(); }
    String asset(String name) {
        try (InputStream in = getAssets().open(name); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            byte[] b = new byte[4096];
            for (int n; (n = in.read(b)) > 0; ) out.write(b, 0, n);
            return out.toString("UTF-8");
        } catch (IOException e) { return ""; }
    }
    @Override public void onWindowFocusChanged(boolean focus) { super.onWindowFocusChanged(focus); if (focus) lightBars(); }

    @Override public void onBackPressed() {
        if (video != null) {
            videoDone.onCustomViewHidden();
            ((ViewGroup) video.getParent()).removeView(video); video = null;
            return;
        }
        // Let the page close its own sheets, dialogs and reply bars first.
        web.evaluateJavascript("(window.__iuxBack?window.__iuxBack():false)", new ValueCallback<String>() {
            public void onReceiveValue(String used) {
                if ("true".equals(used)) return;
                if (web.canGoBack()) web.goBack(); else MainActivity.super.onBackPressed();
            }
        });
    }
    @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }
    @Override protected void onPause() { super.onPause(); CookieManager.getInstance().flush(); }
    @Override protected void onDestroy() {
        stopOtp();
        if (installReceiver != null) { try { unregisterReceiver(installReceiver); } catch (Exception e) { } }
        super.onDestroy();
    }
}
