package com.anas.iulapp;

import android.app.*;
import android.content.res.Configuration;
import android.graphics.*;
import android.graphics.pdf.PdfRenderer;
import android.os.*;
import android.view.*;
import android.webkit.CookieManager;
import android.widget.*;
import java.io.*;
import java.net.*;

/** Full-screen PDF reader: Back, page counter, zoom, Download, and tap-to-hide controls. */
public class PdfActivity extends Activity {
    File file; PdfRenderer pdf; ParcelFileDescriptor fd;
    FrameLayout body; TextView title, counter; ListView list; LinearLayout page, bar;
    float zoom = 1; volatile boolean closed; boolean immersive;
    String url, name, agent;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        url = getIntent().getStringExtra("url"); name = getIntent().getStringExtra("name"); agent = getIntent().getStringExtra("agent");
        if (name == null || name.length() == 0) name = "Document.pdf";
        getWindow().setStatusBarColor(Ui.surface(this));
        getWindow().setNavigationBarColor(Ui.surface(this));
        page = new LinearLayout(this);
        page.setOrientation(LinearLayout.VERTICAL);
        page.setFitsSystemWindows(true);
        page.setBackgroundColor(Ui.surface(this));

        bar = new LinearLayout(this);
        bar.setGravity(Gravity.CENTER_VERTICAL);
        bar.setPadding(Ui.dp(this, 10), Ui.dp(this, 8), Ui.dp(this, 10), Ui.dp(this, 8));
        ImageButton back = icon("ic_back");
        back.setContentDescription("Back");
        back.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { finish(); } });
        bar.addView(back);
        title = Ui.text(this, name.replaceAll("(?i)\\.pdf$", ""), 16, Ui.ink(this), true);
        title.setSingleLine();
        title.setEllipsize(android.text.TextUtils.TruncateAt.MIDDLE);
        title.setPadding(Ui.dp(this, 14), 0, Ui.dp(this, 8), 0);
        bar.addView(title, new LinearLayout.LayoutParams(0, -2, 1));
        TextView zoomBtn = Ui.pill(this, "1\u00D7", false);
        zoomBtn.setOnClickListener(new View.OnClickListener() {
            public void onClick(View v) {
                zoom = zoom >= 3 ? 1 : zoom + 0.5f;
                ((TextView) v).setText((zoom == (int) zoom ? String.valueOf((int) zoom) : String.valueOf(zoom)) + "\u00D7");
                if (pdf != null) show();
            }
        });
        bar.addView(zoomBtn);
        ImageButton dl = icon("ic_download");
        dl.setContentDescription("Download");
        dl.setColorFilter(Ui.onPrimary(this));
        dl.setBackground(Ui.shape(Ui.primary(this), 22, this));
        dl.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { MainActivity.save(PdfActivity.this, url, agent, name.toLowerCase().endsWith(".pdf") ? name : name + ".pdf"); } });
        LinearLayout.LayoutParams dp = new LinearLayout.LayoutParams(Ui.dp(this, 44), Ui.dp(this, 44));
        dp.leftMargin = Ui.dp(this, 6);
        bar.addView(dl, dp);
        page.addView(bar);

        body = new FrameLayout(this);
        body.setBackgroundColor(Ui.dark(this) ? 0xFF1B211E : 0xFFDDE5E1);
        body.addView(new ProgressBar(this), new FrameLayout.LayoutParams(-2, -2, Gravity.CENTER));
        counter = Ui.text(this, "", 13, Ui.onPrimary(this), true);
        counter.setPadding(Ui.dp(this, 16), Ui.dp(this, 8), Ui.dp(this, 16), Ui.dp(this, 8));
        counter.setBackground(Ui.shape(Ui.primary(this), 16, this));
        counter.setVisibility(View.GONE);
        page.addView(body, new LinearLayout.LayoutParams(-1, 0, 1));
        setContentView(page);

        new Thread(new Runnable() {
            public void run() {
                try {
                    file = File.createTempFile("view", ".pdf", getCacheDir());
                    fetch(url, agent, file);
                    if (closed) { file.delete(); return; }
                    runOnUiThread(new Runnable() { public void run() { open(); } });
                } catch (Exception e) {
                    runOnUiThread(new Runnable() { public void run() { fail(); } });
                }
            }
        }).start();
    }

    ImageButton icon(String res) {
        ImageButton b = new ImageButton(this);
        b.setImageResource(getResources().getIdentifier(res, "drawable", getPackageName()));
        b.setColorFilter(Ui.ink(this));
        b.setBackground(Ui.shape(Ui.panel(this), 22, this));
        b.setLayoutParams(new LinearLayout.LayoutParams(Ui.dp(this, 44), Ui.dp(this, 44)));
        return b;
    }

    // Redirects are followed by hand so each host only receives its own cookies.
    static void fetch(String url, String agent, File out) throws IOException {
        URL at = new URL(url);
        for (int hop = 0; hop < 5; hop++) {
            if (!"https".equals(at.getProtocol())) break;
            HttpURLConnection c = (HttpURLConnection) at.openConnection();
            c.setInstanceFollowRedirects(false);
            c.setConnectTimeout(20000);
            c.setReadTimeout(30000);
            String cookie = CookieManager.getInstance().getCookie(at.toString());
            if (cookie != null) c.setRequestProperty("Cookie", cookie);
            if (agent != null) c.setRequestProperty("User-Agent", agent);
            int code = c.getResponseCode();
            if (code >= 300 && code < 400) { at = new URL(at, c.getHeaderField("Location")); continue; }
            if (code != 200) break;
            try (InputStream in = c.getInputStream(); OutputStream o = new FileOutputStream(out)) {
                byte[] b = new byte[16384];
                for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n);
            }
            return;
        }
        throw new IOException("Could not load");
    }

    boolean looksLikePdf(File f) {
        try (InputStream in = new FileInputStream(f)) {
            byte[] h = new byte[1024];
            int n = in.read(h);
            return new String(h, 0, Math.max(0, n), "ISO-8859-1").contains("%PDF");
        } catch (IOException e) { return false; }
    }

    void open() {
        if (closed) return;
        try {
            if (!looksLikePdf(file)) { fail(); return; }
            fd = ParcelFileDescriptor.open(file, ParcelFileDescriptor.MODE_READ_ONLY);
            pdf = new PdfRenderer(fd);
            show();
        } catch (Exception e) { fail(); }
    }

    void fail() {
        if (closed) return;
        body.removeAllViews();
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setGravity(Gravity.CENTER);
        box.setPadding(Ui.dp(this, 32), 0, Ui.dp(this, 32), 0);
        TextView t = Ui.text(this, "This file could not be shown as a PDF", 18, Ui.ink(this), true);
        t.setGravity(Gravity.CENTER);
        TextView s = Ui.text(this, "Check your connection or sign in again. You can still download it and open it in another app.", 14, Ui.ink2(this), false);
        s.setGravity(Gravity.CENTER);
        s.setPadding(0, Ui.dp(this, 10), 0, Ui.dp(this, 20));
        TextView b = Ui.pill(this, "Download", true);
        b.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { MainActivity.save(PdfActivity.this, url, agent, name.toLowerCase().endsWith(".pdf") ? name : name + ".pdf"); } });
        box.addView(t); box.addView(s); box.addView(b);
        body.addView(box, new FrameLayout.LayoutParams(-1, -1));
    }

    void show() {
        final int width = (int) (getResources().getDisplayMetrics().widthPixels * zoom);
        final int first = list == null ? 0 : list.getFirstVisiblePosition();
        final int total = pdf.getPageCount();
        list = new ListView(this);
        list.setDividerHeight(Ui.dp(this, 10));
        list.setDivider(new android.graphics.drawable.ColorDrawable(Color.TRANSPARENT));
        list.setPadding(0, Ui.dp(this, 10), 0, Ui.dp(this, 70));
        list.setClipToPadding(false);
        list.setAdapter(new BaseAdapter() {
            public int getCount() { return total; }
            public Object getItem(int i) { return i; }
            public long getItemId(int i) { return i; }
            public View getView(int i, View old, ViewGroup parent) {
                ImageView v = old != null ? (ImageView) old : new ImageView(PdfActivity.this);
                PdfRenderer.Page p = pdf.openPage(i);
                Bitmap b = Bitmap.createBitmap(width, Math.max(1, width * p.getHeight() / p.getWidth()), Bitmap.Config.ARGB_8888);
                b.eraseColor(Color.WHITE);
                p.render(b, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY);
                p.close();
                v.setImageBitmap(b);
                v.setAdjustViewBounds(true);
                return v;
            }
        });
        list.setOnScrollListener(new AbsListView.OnScrollListener() {
            public void onScrollStateChanged(AbsListView v, int s) { }
            public void onScroll(AbsListView v, int firstVisible, int visible, int count) { counter.setText((firstVisible + 1) + " / " + total); }
        });
        // a tap on the page hides or shows the controls for true full-screen reading
        list.setOnItemClickListener(new AdapterView.OnItemClickListener() { public void onItemClick(AdapterView<?> a, View v, int p, long id) { toggleImmersive(); } });
        HorizontalScrollView side = new HorizontalScrollView(this);
        side.addView(list, new FrameLayout.LayoutParams(width, -1));
        body.removeAllViews();
        body.addView(side);
        FrameLayout.LayoutParams cp = new FrameLayout.LayoutParams(-2, -2, Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL);
        cp.bottomMargin = Ui.dp(this, 20);
        body.addView(counter, cp);
        counter.setText((first + 1) + " / " + total);
        counter.setVisibility(View.VISIBLE);
        list.setSelection(first);
    }

    void toggleImmersive() {
        immersive = !immersive;
        bar.setVisibility(immersive ? View.GONE : View.VISIBLE);
        int f = View.SYSTEM_UI_FLAG_LAYOUT_STABLE;
        if (immersive) f |= View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY;
        getWindow().getDecorView().setSystemUiVisibility(f);
        page.setFitsSystemWindows(!immersive);
        page.requestApplyInsets();
    }

    @Override public void onConfigurationChanged(Configuration c) { super.onConfigurationChanged(c); if (pdf != null) show(); }

    @Override public void onBackPressed() {
        if (immersive) toggleImmersive(); else super.onBackPressed();
    }

    @Override protected void onDestroy() {
        closed = true;
        try { if (pdf != null) pdf.close(); if (fd != null) fd.close(); } catch (IOException e) { }
        if (file != null) file.delete();
        super.onDestroy();
    }
}
