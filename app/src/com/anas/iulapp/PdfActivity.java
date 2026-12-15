package com.anas.iulapp;

import android.app.*;
import android.graphics.*;
import android.graphics.pdf.PdfRenderer;
import android.net.Uri;
import android.os.*;
import android.view.*;
import android.webkit.CookieManager;
import android.widget.*;
import java.io.*;
import java.net.*;

public class PdfActivity extends Activity {
    File file; PdfRenderer pdf; ParcelFileDescriptor fd;
    FrameLayout body; TextView title; ListView list;
    float zoom = 1; volatile boolean closed;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        final String url = getIntent().getStringExtra("url"), name = getIntent().getStringExtra("name"), agent = getIntent().getStringExtra("agent");
        getWindow().setStatusBarColor(Ui.surface(this));
        LinearLayout page = new LinearLayout(this);
        page.setOrientation(LinearLayout.VERTICAL);
        page.setFitsSystemWindows(true);
        page.setBackgroundColor(Ui.surface(this));
        LinearLayout bar = new LinearLayout(this);
        bar.setGravity(Gravity.CENTER_VERTICAL);
        title = new TextView(this);
        title.setText(name);
        title.setTextColor(Ui.ink(this)); title.setTextSize(16); title.setTypeface(Typeface.DEFAULT_BOLD);
        title.setSingleLine();
        title.setEllipsize(android.text.TextUtils.TruncateAt.MIDDLE);
        bar.addView(button("Back", new View.OnClickListener() { public void onClick(View v) { finish(); } }));
        bar.addView(title, new LinearLayout.LayoutParams(0, -2, 1));
        if (getSharedPreferences("ui", MODE_PRIVATE).getBoolean("zoom", false))
            bar.addView(button("Zoom", new View.OnClickListener() {
                public void onClick(View v) { zoom = zoom >= 2 ? 1 : zoom + 0.5f; if (pdf != null) show(); }
            }));
        bar.addView(button("Save", new View.OnClickListener() {
            public void onClick(View v) { MainActivity.save(PdfActivity.this, url, agent, name); }
        }));
        page.addView(bar);
        body = new FrameLayout(this);
        body.setBackgroundColor(Ui.dark(this) ? 0xFF1B211E : 0xFFDDE5E1);
        body.addView(new ProgressBar(this), new FrameLayout.LayoutParams(-2, -2, Gravity.CENTER));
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

    Button button(String text, View.OnClickListener click) {
        Button b = new Button(this, null, android.R.attr.borderlessButtonStyle);
        b.setText(text);
        b.setTextColor(Ui.primary(this)); b.setAllCaps(false); b.setTypeface(Typeface.DEFAULT_BOLD);
        b.setOnClickListener(click);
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

    void open() {
        if (closed) return;
        try {
            fd = ParcelFileDescriptor.open(file, ParcelFileDescriptor.MODE_READ_ONLY);
            pdf = new PdfRenderer(fd);
            show();
        } catch (Exception e) { fail(); }
    }

    void fail() {
        if (closed) return;
        body.removeAllViews();
        TextView t = new TextView(this);
        t.setText("This PDF could not be opened.\nCheck your connection or sign in again.");
        t.setGravity(Gravity.CENTER);
        t.setTextColor(0xFF17231F);
        body.addView(t, new FrameLayout.LayoutParams(-1, -1));
    }

    void show() {
        final int width = (int) (getResources().getDisplayMetrics().widthPixels * zoom);
        final int first = list == null ? 0 : list.getFirstVisiblePosition();
        list = new ListView(this);
        list.setDividerHeight(16);
        list.setAdapter(new BaseAdapter() {
            public int getCount() { return pdf.getPageCount(); }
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
        HorizontalScrollView side = new HorizontalScrollView(this);
        side.addView(list, new FrameLayout.LayoutParams(width, -1));
        body.removeAllViews();
        body.addView(side);
        list.setSelection(first);
    }

    @Override protected void onDestroy() {
        closed = true;
        try { if (pdf != null) pdf.close(); if (fd != null) fd.close(); } catch (IOException e) { }
        if (file != null) file.delete();
        super.onDestroy();
    }
}
