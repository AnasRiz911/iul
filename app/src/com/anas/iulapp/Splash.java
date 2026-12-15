package com.anas.iulapp;

import android.animation.ValueAnimator;
import android.app.Activity;
import android.content.Context;
import android.graphics.*;
import android.view.*;
import android.view.animation.LinearInterpolator;
import android.widget.*;

/** The launch screen, and the short cover shown while a page is being styled. */
class Splash {
    static View create(Activity a, boolean launch) {
        LinearLayout box = new LinearLayout(a);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setGravity(Gravity.CENTER);
        box.setClickable(true);
        box.setBackgroundColor(launch ? 0xFF0D4A3A : Ui.surface(a));

        ImageView logo = new ImageView(a);
        logo.setImageResource(a.getResources().getIdentifier("logo", "drawable", a.getPackageName()));
        int size = Ui.dp(a, launch ? 104 : 56);
        box.addView(logo, new LinearLayout.LayoutParams(size, size));
        if (launch) {
            box.addView(label(a, "IUL Mobile", 26, 0xFFFFFFFF, true, Ui.dp(a, 20)));
            box.addView(label(a, "Fan-made student app", 13, 0xFFB9D4CA, false, Ui.dp(a, 4)));
            logo.setAlpha(0f); logo.setScaleX(0.7f); logo.setScaleY(0.7f);
            logo.animate().alpha(1f).scaleX(1f).scaleY(1f).setDuration(700)
                .setInterpolator(new android.view.animation.OvershootInterpolator(1.6f)).start();
        }
        int s = Ui.dp(a, launch ? 56 : 44);
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(s, s);
        p.topMargin = Ui.dp(a, 28);
        box.addView(new Loader(a, launch ? 0xFFF2B632 : (Ui.dark(a) ? 0xFFEFC060 : 0xFF146C53)), p);
        return box;
    }

    static TextView label(Activity a, String text, int sp, int color, boolean bold, int top) {
        TextView t = new TextView(a);
        t.setText(text);
        t.setTextSize(sp);
        t.setTextColor(color);
        if (bold) t.setTypeface(Typeface.DEFAULT_BOLD);
        t.setPadding(0, top, 0, 0);
        t.setGravity(Gravity.CENTER);
        return t;
    }

    /** Material 3 Expressive loading indicator: a cookie shape that spins and breathes. */
    static class Loader extends View {
        final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
        final Path path = new Path();
        float t;
        ValueAnimator anim;

        Loader(Context c, int color) {
            super(c);
            paint.setColor(color);
            anim = ValueAnimator.ofFloat(0f, 1f);
            anim.setDuration(2600);
            anim.setRepeatCount(ValueAnimator.INFINITE);
            anim.setInterpolator(new LinearInterpolator());
            anim.addUpdateListener(new ValueAnimator.AnimatorUpdateListener() {
                public void onAnimationUpdate(ValueAnimator v) { t = (Float) v.getAnimatedValue(); invalidate(); }
            });
        }
        @Override protected void onAttachedToWindow() { super.onAttachedToWindow(); anim.start(); }
        @Override protected void onDetachedFromWindow() { anim.cancel(); super.onDetachedFromWindow(); }

        @Override protected void onDraw(Canvas c) {
            float cx = getWidth() / 2f, cy = getHeight() / 2f, base = Math.min(cx, cy);
            double wave = 0.5 + 0.5 * Math.sin(t * Math.PI * 4);          // 0..1, morphs between a circle and a flower
            float amp = (float) (0.04 + 0.13 * wave);
            float scale = (float) (0.78 + 0.16 * Math.sin(t * Math.PI * 2));
            int lobes = 8;
            path.reset();
            for (int i = 0; i <= 96; i++) {
                double a = i / 96.0 * Math.PI * 2;
                double r = base * scale * (1 + amp * Math.cos(lobes * a));
                float x = (float) (cx + r * Math.cos(a)), y = (float) (cy + r * Math.sin(a));
                if (i == 0) path.moveTo(x, y); else path.lineTo(x, y);
            }
            path.close();
            c.save();
            c.rotate(t * 360f, cx, cy);
            c.drawPath(path, paint);
            c.restore();
        }
    }
}
