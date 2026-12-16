package com.anas.iulapp;

import android.app.Activity;
import android.app.Dialog;
import android.content.Context;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.graphics.drawable.GradientDrawable;
import android.view.*;
import android.view.animation.OvershootInterpolator;
import android.widget.*;

/** Material 3 colours and the rounded dialog used by the native parts of the app. */
final class Ui {
    /** What the phone itself is set to. */
    static boolean sys(Context c) {
        return (c.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
    }
    /** The theme to show: the user's own Light or Dark choice, otherwise the phone's. */
    static boolean dark(Context c) {
        String t = c.getSharedPreferences("ui", 0).getString("theme", "auto");
        return "dark".equals(t) || (!"light".equals(t) && sys(c));
    }
    static int surface(Context c) { return dark(c) ? 0xFF0F1512 : 0xFFF5FBF7; }
    static int panel(Context c) { return dark(c) ? 0xFF252B28 : 0xFFE3EAE5; }
    static int ink(Context c) { return dark(c) ? 0xFFDEE4DF : 0xFF171D1A; }
    static int ink2(Context c) { return dark(c) ? 0xFFBFC9C3 : 0xFF404944; }
    static int primary(Context c) { return dark(c) ? 0xFF85D6B7 : 0xFF146C53; }
    static int onPrimary(Context c) { return dark(c) ? 0xFF00382A : 0xFFFFFFFF; }
    static int track(Context c) { return dark(c) ? 0xFF354B41 : 0xFFCEE9DB; }

    static int dp(Context c, float v) { return (int) (v * c.getResources().getDisplayMetrics().density + 0.5f); }

    static GradientDrawable shape(int color, float radiusDp, Context c) {
        GradientDrawable g = new GradientDrawable();
        g.setColor(color);
        g.setCornerRadius(dp(c, radiusDp));
        return g;
    }

    static TextView text(Context c, String s, int sp, int color, boolean bold) {
        TextView t = new TextView(c);
        t.setText(s);
        t.setTextSize(sp);
        t.setTextColor(color);
        if (bold) t.setTypeface(android.graphics.Typeface.DEFAULT_BOLD);
        return t;
    }

    static TextView pill(Context c, String label, boolean filled) {
        TextView b = text(c, label, 15, filled ? onPrimary(c) : primary(c), true);
        b.setGravity(Gravity.CENTER);
        b.setPadding(dp(c, 24), dp(c, 12), dp(c, 24), dp(c, 12));
        if (filled) b.setBackground(shape(primary(c), 24, c));
        return b;
    }

    /** A rounded Material dialog. Either button may be null. */
    static Dialog dialog(Activity a, String title, String message, View extra,
                         String yes, final Runnable onYes, String no, final Runnable onNo) {
        final Dialog d = new Dialog(a);
        d.requestWindowFeature(Window.FEATURE_NO_TITLE);
        LinearLayout box = new LinearLayout(a);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(dp(a, 24), dp(a, 24), dp(a, 24), dp(a, 16));
        box.setBackground(shape(panel(a), 28, a));
        box.addView(text(a, title, 22, ink(a), false));
        if (message != null) {
            TextView m = text(a, message, 15, ink2(a), false);
            m.setLineSpacing(0, 1.25f);
            m.setPadding(0, dp(a, 12), 0, 0);
            box.addView(m);
        }
        if (extra != null) box.addView(extra);
        LinearLayout row = new LinearLayout(a);
        row.setGravity(Gravity.END | Gravity.CENTER_VERTICAL);
        row.setPadding(0, dp(a, 20), 0, 0);
        if (no != null) {
            TextView n = pill(a, no, false);
            n.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { d.dismiss(); if (onNo != null) onNo.run(); } });
            row.addView(n);
        }
        if (yes != null) {
            TextView y = pill(a, yes, true);
            LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-2, -2);
            p.leftMargin = dp(a, 8);
            y.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { d.dismiss(); if (onYes != null) onYes.run(); } });
            row.addView(y, p);
        }
        box.addView(row);
        d.setContentView(box);
        Window w = d.getWindow();
        w.setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));
        w.setLayout((int) (a.getResources().getDisplayMetrics().widthPixels * 0.9f), -2);
        box.setAlpha(0f); box.setScaleX(0.88f); box.setScaleY(0.88f);
        box.animate().alpha(1f).scaleX(1f).scaleY(1f).setDuration(380).setInterpolator(new OvershootInterpolator(1.3f)).start();
        d.show();
        return d;
    }
}
