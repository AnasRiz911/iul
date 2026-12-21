(() => {
  if (document.querySelector('meta[name=iux-offline]')) return;
  const IUX_VERSION = '__IUX_VERSION__', REPO = 'AnasRiz911/iul';
  const root = document.documentElement, KEY = 'iux-off';
  let off = false;
  try { off = localStorage.getItem(KEY) === '1'; } catch {}
  const el = (tag, props, ...kids) => {
    const n = Object.assign(document.createElement(tag), props || {});
    kids.flat().forEach(k => k != null && n.append(k));
    return n;
  };

  const flip = () => { try { localStorage.setItem(KEY, off ? '0' : '1'); } catch {} location.reload(); };
  if (off) {
    const t = el('button', { className: 'iux-toggle', type: 'button', textContent: 'New UI' });
    t.onclick = flip; document.body.append(t);
    root.classList.add('iux-ready'); window.__iuxReady = 1; return;
  }

  root.classList.add('iux');

  /* ---------- theme (follows the phone) ---------- */
  let sysDark = typeof window.__dark === 'boolean' ? window.__dark : matchMedia('(prefers-color-scheme: dark)').matches;
  let pref = 'auto';
  try { pref = localStorage.getItem('iux-theme') || 'auto'; } catch {}
  const paint = ui => {
    root.dataset.iuxTheme = pref === 'dark' || (pref === 'auto' && sysDark) ? 'dark' : 'light';
    root.dataset.iuxPref = pref;
    if (ui !== false) syncTheme();
    setTimeout(() => syncBars(), 30);
  };
  window.__iuxTheme = d => { sysDark = !!d; paint(); };
  try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => { if (!window.__iulapp) { sysDark = e.matches; paint(); } }); } catch {}
  const setTheme = m => {
    pref = m;
    try { localStorage.setItem('iux-theme', m); } catch {}
    paint();
    if (window.__iulapp) location.href = 'iulapp://theme?m=' + m;
  };
  paint(false);
  let lastBar = '';
  const syncBars = force => {
    if (!window.__iulapp) return;
    const c = getComputedStyle(root).getPropertyValue('--sf').trim();
    if (!c || (c === lastBar && !force)) return;
    lastBar = c; location.href = 'iulapp://bars?c=' + encodeURIComponent(c);
  };

  let vp = document.querySelector('meta[name=viewport]');
  if (!vp) document.head.append(vp = el('meta', { name: 'viewport' }));
  let zoom = !!window.__zoom;
  if (!window.__iulapp) try { zoom = localStorage.getItem('iux-zoom') === '1'; } catch {}
  vp.content = 'width=device-width, initial-scale=1, viewport-fit=cover' + (zoom ? '' : ', maximum-scale=1, user-scalable=no');
  root.classList.toggle('iux-nozoom', !zoom);

  /* ---------- icons (Material Symbols style paths) ---------- */
  const P = {
    home: 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z',
    school: 'M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3L1 9l11 6 9-4.91V17h2V9L12 3z',
    assignment: 'M19 3h-4.18C14.4 1.84 13.3 1 12 1s-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm2 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z',
    campaign: 'M18 11v2h4v-2h-4zm-2 6.61c.96.71 2.21 1.65 3.2 2.39.4-.53.8-1.07 1.2-1.6-.99-.74-2.24-1.68-3.2-2.4-.4.54-.8 1.08-1.2 1.61zM20.4 5.6c-.4-.53-.8-1.07-1.2-1.6-.99.74-2.24 1.68-3.2 2.4.4.53.8 1.07 1.2 1.6.96-.72 2.21-1.65 3.2-2.4zM4 9c-1.1 0-2 .9-2 2v2c0 1.1.9 2 2 2h1v4h2v-4h1l5 3V6L8 9H4zm11.5 3c0-1.33-.58-2.53-1.5-3.35v6.69c.92-.81 1.5-2.01 1.5-3.34z',
    menu: 'M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z',
    search: 'M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
    close: 'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
    back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
    fwd: 'M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z',
    send: 'M2.01 21L23 12 2.01 3 2 10l15 2-15 2z',
    person: 'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
    lock: 'M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z',
    key: 'M12.65 10C11.83 7.67 9.61 6 7 6c-3.31 0-6 2.69-6 6s2.69 6 6 6c2.61 0 4.83-1.67 5.65-4H17v4h4v-4h2v-4H12.65zM7 14c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z',
    chat: 'M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z',
    forum: 'M21 6h-2v9H6v2c0 .55.45 1 1 1h11l4 4V7c0-.55-.45-1-1-1zm-4 6V3c0-.55-.45-1-1-1H3c-.55 0-1 .45-1 1v14l4-4h10c.55 0 1-.45 1-1z',
    bookmark: 'M17 3H7c-1.1 0-1.99.9-1.99 2L5 21l7-3 7 3V5c0-1.1-.9-2-2-2z',
    event: 'M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z',
    doc: 'M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z',
    card: 'M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z',
    badge: 'M20 7h-5V4c0-1.1-.9-2-2-2h-2c-1.1 0-2 .9-2 2v3H4c-1.1 0-2 .9-2 2v11c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2zM11 4h2v5h-2V4zM9 12c.83 0 1.5.67 1.5 1.5S9.83 15 9 15s-1.5-.67-1.5-1.5S8.17 12 9 12zm3 6H6v-.43c0-.6.36-1.15.92-1.39.64-.28 1.34-.43 2.08-.43s1.44.15 2.08.43c.56.24.92.79.92 1.39V18zm6-1h-4v-2h4v2zm0-3h-4v-2h4v2z',
    bell: 'M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z',
    logout: 'M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z',
    edit: 'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z',
    quiz: 'M19 3h-4.18C14.4 1.84 13.3 1 12 1c-1.3 0-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-6 15h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 11.9 13 12.5 13 14h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z',
    work: 'M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z',
    folder: 'M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z',
    mail: 'M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z',
    book: 'M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z',
    link: 'M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z',
    up: 'M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z',
    down: 'M15 3H6c-.83 0-1.54.5-1.84 1.22l-3.02 7.05c-.09.23-.14.47-.14.73v2c0 1.1.9 2 2 2h6.31l-.95 4.57-.03.32c0 .41.17.79.44 1.06L9.83 23l6.59-6.59c.36-.36.58-.86.58-1.41V5c0-1.1-.9-2-2-2zm4 0v12h4V3h-4z',
    reply: 'M10 9V5l-7 7 7 7v-4.1c5 0 8.5 1.6 11 5.1-1-5-4-10-11-11z',
    check: 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
    more: 'M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z',
    refresh: 'M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z',
    expand: 'M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z',
    upload: 'M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z',
    tune: 'M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z',
    palette: 'M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9c.83 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16c2.76 0 5-2.24 5-5 0-4.42-4.03-8-9-8zm-5.5 9c-.83 0-1.5-.67-1.5-1.5S5.67 9 6.5 9 8 9.67 8 10.5 7.33 12 6.5 12zm3-4C8.67 8 8 7.33 8 6.5S8.67 5 9.5 5s1.5.67 1.5 1.5S10.33 8 9.5 8zm5 0c-.83 0-1.5-.67-1.5-1.5S13.67 5 14.5 5s1.5.67 1.5 1.5S15.33 8 14.5 8zm3 4c-.83 0-1.5-.67-1.5-1.5S16.67 9 17.5 9s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z',
    eye: 'M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z',
    dash: 'M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z',
    chev: 'M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z',
    play: 'M8 5v14l11-7z',
    fullscreen: 'M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z',
    globe: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z',
    bookmarkb: 'M17 3H7c-1.1 0-1.99.9-1.99 2L5 21l7-3 7 3V5c0-1.1-.9-2-2-2zm0 15l-5-2.18L7 18V5h10v13z',
    download: 'M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z',
    notes: 'M19 3H4.99C3.89 3 3 3.9 3 5l.01 14c0 1.1.89 2 1.99 2h10l6-6V5c0-1.1-.9-2-2-2zM7 8h10v2H7V8zm5 6H7v-2h5v2zm2 5.5V14h5.5L14 19.5z',
    openin: 'M19 19H5V5h7V3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z',
    list: 'M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z',
    shield: 'M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z',
    sun: 'M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58a.996.996 0 00-1.41 0 .996.996 0 000 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37a.996.996 0 00-1.41 0 .996.996 0 000 1.41l1.06 1.06c.39.39 1.03.39 1.41 0a.996.996 0 000-1.41l-1.06-1.06zm1.06-10.96a.996.996 0 000-1.41.996.996 0 00-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06zM7.05 18.36a.996.996 0 000-1.41.996.996 0 00-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06z',
    moon: 'M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-2.98 0-5.4-2.42-5.4-5.4 0-1.81.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1z',
    auto: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18V4c4.41 0 8 3.59 8 8s-3.59 8-8 8z',
    copy: 'M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z'
  };
  const NS = 'http://www.w3.org/2000/svg';
  const svg = (n, cls) => {
    const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'iux-i' + (cls ? ' ' + cls : ''));
    p.setAttribute('d', P[n] || P.link); s.append(p); return s;
  };
  const icon = t => (['log ?out:logout', 'password:key', 'late ?fee|fee|pay:card', 'notification:bell', 'dashboard:dash',
    'basic|update|correction:edit', 'profile|card:badge', 'assign:assignment', 'syllabus|curriculum:book', 'exam|quiz:quiz',
    'calend:event', 'status:assignment', 'form|document|application|file:folder', 'circular|order|guide:campaign',
    'learn|class|session|seminar|portal:school', 'project:work', 'service|request:tune', 'contact|ticket:mail',
    'forum|discussion:forum', 'blog:edit', 'registration:refresh', 'job:work', 'bookmark:bookmark', 'integral:school']
    .map(s => s.split(/:(?=[a-z]+$)/)).find(([k]) => new RegExp(k, 'i').test(t)) || [0, 'link'])[1];
  const cookie = (cx, cy, r, n, a) => {
    let d = '';
    for (let i = 0; i <= 120; i++) { const t = i / 120 * Math.PI * 2, rr = r * (1 + a * Math.cos(n * t)); d += (i ? 'L' : 'M') + (cx + rr * Math.cos(t)).toFixed(1) + ' ' + (cy + rr * Math.sin(t)).toFixed(1); }
    return d + 'Z';
  };
  const clean = t => (t || '').replace(/\s+/g, ' ').trim();
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const toast = msg => {
    document.querySelector('.iux-snack')?.remove();
    const s = el('div', { className: 'iux-snack', textContent: msg });
    document.body.append(s); setTimeout(() => s.classList.add('out'), 2600); setTimeout(() => s.remove(), 3000);
  };

  /* ---------- theme controls: Auto, Light, Dark ---------- */
  const THEMES = [['auto', 'Auto', 'auto'], ['light', 'Light', 'sun'], ['dark', 'Dark', 'moon']];
  function syncTheme() {
    document.querySelectorAll('.iux-theme-btn').forEach(b => {
      const t = THEMES.find(x => x[0] === pref);
      b.replaceChildren(svg(t[2]));
      b.title = b.ariaLabel = 'Theme: ' + t[1] + ' (tap to change)';
    });
    document.querySelectorAll('.iux-seg button').forEach(b => b.classList.toggle('on', b.dataset.m === pref));
  }
  const themeBtn = () => {
    const b = el('button', { type: 'button', className: 'iux-iconbtn iux-theme-btn' });
    b.onclick = () => setTheme({ auto: 'light', light: 'dark', dark: 'auto' }[pref]);
    queueMicrotask(syncTheme); return b;
  };
  const seg = () => {
    const g = el('div', { className: 'iux-seg', role: 'group' });
    THEMES.forEach(([m, label, ic]) => {
      const b = el('button', { type: 'button' }, svg(ic), label);
      b.dataset.m = m; b.onclick = () => setTheme(m); g.append(b);
    });
    queueMicrotask(syncTheme); return g;
  };

  /* ---------- readable text in site dialogs, buttons and alerts, whatever colours the site gives them ---------- */
  const rgbOf = s => { const m = /rgba?\(([^)]+)\)/.exec(s || ''); if (!m) return null; const p = m[1].split(',').map(parseFloat); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lumOf = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const bgBehind = n => { for (let e = n; e && e !== document.documentElement; e = e.parentElement) { const c = rgbOf(getComputedStyle(e).backgroundColor); if (c && c.a > 0.5) return c; } return rgbOf(getComputedStyle(document.body).backgroundColor) || { r: 255, g: 255, b: 255 }; };
  const contrast = (a, b) => { const x = lumOf(a), y = lumOf(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  let fixTimer = 0;
  function fixContrast() {
    document.querySelectorAll('.modal *, .swal2-popup *, .swal-modal *, [role=dialog] *, .btn, .badge, .alert, .toast, .toast *').forEach(n => {
      if (n.closest('[class*="iux-"]') || !n.firstChild || ![...n.childNodes].some(c => c.nodeType === 3 && c.textContent.trim())) return;
      const fg = rgbOf(getComputedStyle(n).color), bg = bgBehind(n);
      if (fg && contrast(fg, bg) < 3) n.style.setProperty('color', lumOf(bg) > 0.4 ? '#161c19' : '#e8eeea', 'important');
    });
  }
  const queueFix = () => { clearTimeout(fixTimer); fixTimer = setTimeout(fixContrast, 250); };

  /* ---------- press ripple ---------- */
  const RIPPLE = '.iux-btn,.iux-tile,.iux-note,.iux-row,.iux-chips button,.iux-doc,.iux-pdf,.iux-find,.iux-send,.iux-iconbtn,.iux-pill-main,.iux-quick button,.iux-drawer a,.iux-li,.iux-x,.btn';
  document.addEventListener('pointerdown', e => {
    const t = e.target.closest?.(RIPPLE);
    if (!t) return;
    const r = t.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2;
    const s = el('span', { className: 'iux-ripple' });
    s.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px';
    t.append(s); s.addEventListener('animationend', () => s.remove());
  }, { passive: true });

  /* ---------- overlay hygiene: no stuck tint after Back / restore ---------- */
  const hideModal = m => {
    try { const i = window.bootstrap?.Modal?.getInstance(m); if (i) { i.hide(); return; } } catch {}
    try { if (window.jQuery?.fn?.modal) { window.jQuery(m).modal('hide'); return; } } catch {}
    m.classList.remove('show'); m.style.display = 'none'; m.setAttribute('aria-hidden', 'true'); sweep(true);
  };
  const modalOpen = () => document.querySelector('.modal.show, .modal[style*="display: block"]');
  let sheetClose = () => {};
  function sweep(force) {
    if (!modalOpen()) {
      document.querySelectorAll('.modal-backdrop').forEach(b => {
        const seen = +b.dataset.iuxSeen || 0;
        if (force || (seen && Date.now() - seen > 700)) b.remove(); else if (!seen) b.dataset.iuxSeen = Date.now();
      });
      if (!document.querySelector('.modal-backdrop') && document.body.classList.contains('modal-open')) {
        document.body.classList.remove('modal-open');
        document.body.style.removeProperty('overflow'); document.body.style.removeProperty('padding-right');
      }
    }
  }
  const settle = () => { sweep(true); sheetClose(); };
  ['pageshow', 'popstate', 'visibilitychange', 'focus', 'resume'].forEach(n => addEventListener(n, () => { if (document.visibilityState !== 'hidden') { settle(); setTimeout(sweep, 800); } }));
  addEventListener('pagehide', sheetClose);
  setInterval(sweep, 1200);
  window.__iuxBack = () => {
    const m = modalOpen();
    if (window.__iuxPdfBack?.()) return true;
    if (m) { hideModal(m); return true; }
    if (window.__iuxChatBack?.()) return true;
    if (document.querySelector('.iux-sheet.open')) { sheetClose(); return true; }
    return false;
  };

  const wrapTables = () => document.querySelectorAll('table:not([data-iux])').forEach(t => {
    t.dataset.iux = 1;
    const box = el('div', { className: 'iux-scroll' });
    t.before(box); box.append(t);
  });

  const path = location.pathname;
  const hasLogin = !!document.querySelector('input[type=password]') && !/change-password|update-password/.test(location.pathname);
  const portal = /^\/(student-ad|lms-ad)/.test(path) && !hasLogin;
  const lms = /^\/lms-ad/.test(path);
  const fileName = src => decodeURIComponent(src.split('?')[0].split('/').pop()).replace(/\.pdf$/i, '').replace(/[_]+/g, ' ');

  /* ---------- announcement popups: tidy dialog with a proper close button ---------- */
  document.querySelectorAll('.modal').forEach(m => {
    const slides = m.querySelectorAll('.carousel-item');
    const carousel = m.querySelector('.carousel');
    if (!slides.length || !carousel) return;
    const list = el('div', { className: 'iux-pop' });
    slides.forEach(slide => {
      slide.querySelectorAll('iframe, embed, img').forEach(n => {
        const src = n.getAttribute('src') || '';
        if (/\.pdf/i.test(src)) {
          const row = el('a', { className: 'iux-doc', href: src });
          row.append(el('i', {}, svg('doc')), el('span', { textContent: fileName(src) }), el('em', { textContent: 'Open' }));
          list.append(row);
        } else if (src) list.append(el('img', { src, alt: 'Announcement' }));
      });
    });
    if (!list.children.length) return;
    carousel.replaceWith(list);
    m.classList.add('iux-popup');
    let head = m.querySelector('.modal-header');
    if (!head) { head = el('div', { className: 'modal-header' }); (m.querySelector('.modal-content') || m).prepend(head); }
    const x = el('button', { type: 'button', className: 'iux-x' }, svg('close'));
    x.setAttribute('aria-label', 'Close announcements');
    x.onclick = e => { e.preventDefault(); e.stopPropagation(); hideModal(m); };
    head.replaceChildren(el('h3', { className: 'iux-pop-title' }, svg('campaign'), el('span', { textContent: 'Announcements' })), x);
  });

  /* ---------- forum and blog pages ---------- */
  const main = document.querySelector('.content-wrapper');
  main?.querySelectorAll('a, button, input[type=submit]').forEach(b => {
    const t = (b.value || b.textContent).trim().toLowerCase();
    const kind = { back: 'back', 'add new': 'add', reply: 'reply' }[t];
    if (kind) b.classList.add('iux-btn', 'iux-' + kind);
  });
  main?.querySelectorAll('h1, h2, h3, h4, h5, h6, span, p, small, div').forEach(n => {
    const own = [...n.childNodes].filter(c => c.nodeType === 3).map(c => c.textContent).join(' ').trim();
    if (/^author\s*:\s*(.+)/i.test(own)) { n.classList.add('iux-author'); n.closest('.card')?.classList.add('iux-post'); }
    if (/^forum(\s+pro\s+max)?$|^forum\s*$/i.test(n.textContent.trim().replace(/\s+/g, ' '))) n.classList.add('iux-forum-title');
  });

  const hideBroken = i => i.classList.add('iux-hide');
  document.querySelectorAll('img').forEach(i => {
    if (i.complete && i.getAttribute('src') && !i.naturalWidth) hideBroken(i);
    else i.addEventListener('error', () => hideBroken(i), { once: true });
  });
  if (!portal) document.querySelectorAll('iframe[src*=".pdf"], embed[src*=".pdf"]').forEach(f =>
    f.replaceWith(el('a', { className: 'iux-pdf', href: f.getAttribute('src') }, svg('doc'), 'Open PDF')));
  document.querySelectorAll('video').forEach(v => v.preload = 'metadata');

  /* ---------- sign-in screen ---------- */
  function setupLogin(pw) {
    const form = pw.form || pw.closest('form');
    if (!form || document.querySelector('.iux-auth-screen')) return;
    const user = form.querySelector('input[name=stu_email]') || form.querySelector('input[type=text], input[type=email], input[type=number]');
    const code = form.querySelector('input[name=security_code]');
    root.classList.add('iux-auth');
    const fields = [user, pw, code].filter(Boolean);
    const submit = form.querySelector('[type=submit]') || form.querySelector('button:not([type=button])') || form.querySelector('input[type=button], a.btn, button');
    const label = inp => clean((inp.id && form.querySelector('label[for="' + inp.id + '"]')?.textContent) || inp.placeholder || '');
    const defaults = new Map([[user, 'Enrollment number'], [pw, 'Password'], [code, 'Captcha code']]);
    const holders = new Map();
    fields.forEach(inp => {
      let n = inp;
      while (n.parentElement && n.parentElement !== form) { const p = n.parentElement; if (fields.some(o => o !== inp && p.contains(o))) break; n = p; }
      holders.set(inp, n !== inp ? n : null);
    });
    const wraps = new Map();
    fields.forEach(inp => {
      const w = el('div', { className: 'iux-field' + (inp === code ? ' iux-field-code' : '') });
      const place = holders.get(inp) || inp;
      inp.placeholder = label(inp) || defaults.get(inp);
      inp.setAttribute('autocomplete', inp === pw ? 'current-password' : 'username');
      place.before(w);
      w.append(el('span', { className: 'iux-lead' }, svg(inp === pw ? 'lock' : inp === code ? 'key' : 'person')), inp);
      wraps.set(inp, w);
    });
    // the captcha picture and its reload control travel with the captcha field
    if (code) {
      const home = holders.get(code) || form;
      const pic = home.querySelector('img') || form.querySelector('img');
      const w = wraps.get(code);
      if (pic) { const tile = el('span', { className: 'iux-cap' }); tile.append(pic); [...home.querySelectorAll('a, button')].filter(b => b !== submit && !b.contains(code) && (!b.textContent.trim() || /refresh|reload/i.test(b.textContent + b.title))).forEach(b => tile.append(b)); w.before(el('div', { className: 'iux-capbar' }, el('span', { textContent: 'Type the code you see' }), tile)); }
    }
    holders.forEach((h, inp) => { if (h && !h.querySelector('input, img') && h !== form) h.classList.add('iux-gone'); else if (h) h.classList.add('iux-loose'); });
    form.querySelectorAll('label, .input-group-text').forEach(l => l.classList.add('iux-gone'));
    if (submit) submit.classList.add('iux-sr');
    // eye toggle for the password
    const eye = el('button', { type: 'button', className: 'iux-eye' }, svg('eye'));
    eye.setAttribute('aria-label', 'Show password');
    eye.onclick = () => { pw.type = pw.type === 'password' ? 'text' : 'password'; eye.classList.toggle('on', pw.type === 'text'); };
    wraps.get(pw).append(eye);
    // arrow button sits in the last field, like a one-line sign-in
    const last = wraps.get(code || pw);
    const go = el('button', { type: 'button', className: 'iux-go' }, svg('fwd'));
    go.setAttribute('aria-label', 'Sign in');
    go.onclick = () => { if (submit) submit.click(); else form.requestSubmit?.(); };
    let sentAt = 0, clickAt = 0;
    const LOCK = 5000;
    const release = () => { sentAt = 0; go.classList.remove('busy'); };
    const spin = () => { go.classList.add('busy'); setTimeout(release, LOCK); try { window.jQuery?.(document).one('ajaxComplete', () => setTimeout(release, 400)); } catch {} };
    // one tap or one Enter sends the code once; repeats within a few seconds are ignored
    if (submit) submit.addEventListener('click', e => { const n = Date.now(); if (n - sentAt < LOCK) { e.preventDefault(); e.stopImmediatePropagation(); return; } sentAt = n; clickAt = n; spin(); }, true);
    form.addEventListener('submit', e => { const n = Date.now(); if (n - clickAt < 1500) return; if (n - sentAt < LOCK) { e.preventDefault(); e.stopImmediatePropagation(); return; } sentAt = n; spin(); }, true);
    last.append(go);
    if (code) code.setAttribute('inputmode', 'text');

    const art = el('div', { className: 'iux-art-card' });
    art.innerHTML = '<svg viewBox="0 0 320 250" class="iux-art" aria-hidden="true">' +
      '<path class="a-blob" style="fill:var(--ter-c)" d="' + cookie(232, 112, 80, 8, .07) + '"/>' +
      '<path class="a-blob b2" style="fill:var(--pri-c)" d="' + cookie(66, 196, 36, 6, .1) + '"/>' +
      '<circle class="a-dot d1" cx="44" cy="56" r="5" style="fill:var(--ter)"/><circle class="a-dot d2" cx="68" cy="44" r="8" style="fill:var(--ter)"/>' +
      '<circle class="a-dot d3" cx="98" cy="36" r="12" style="fill:var(--ter)"/>' +
      '<g class="a-cap" style="fill:none;stroke:var(--ink);stroke-width:7;stroke-linecap:round;stroke-linejoin:round">' +
      '<path pathLength="1" class="a-line" d="M58 124 L160 80 L262 124 L160 168 Z"/>' +
      '<path pathLength="1" class="a-line l2" d="M106 146 V184 C106 202 214 202 214 184 V146"/>' +
      '<path pathLength="1" class="a-line l3" d="M254 128 V176"/></g>' +
      '<circle class="a-dot d4" cx="254" cy="184" r="9" style="fill:var(--pri)"/></svg>';
    const brand = el('div', { className: 'iux-brand' });
    brand.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="' + cookie(20, 20, 17, 8, .09) + '" style="fill:var(--ter)"/><path d="M13 22 L20 12 L27 22 Z" style="fill:var(--on-ter)"/></svg>';
    brand.append(el('span', { textContent: 'Integral' }));
    const back = el('button', { type: 'button', className: 'iux-iconbtn' }, svg('back'));
    back.setAttribute('aria-label', 'Back');
    back.onclick = () => history.back();
    if (history.length <= 1) back.style.display = 'none';

    const quick = el('button', { type: 'button', className: 'iux-pill-main' }, svg('key'), el('span', {}));
    const forget = el('button', { type: 'button', className: 'iux-text-btn', textContent: 'Remove saved login' });
    quick.onclick = () => { location.href = 'iulapp://quick'; };
    forget.onclick = () => { location.href = 'iulapp://forget'; };
    window.__iuxLogin = on => {
      window.__hasLogin = !!on;
      quick.lastChild.textContent = on ? 'Quick login' : 'Save login for quick sign-in';
      forget.style.display = on ? '' : 'none';
    };
    window.__iuxLogin(window.__hasLogin);

    const screen = el('div', { className: 'iux-auth-screen' });
    const slot = el('div', { className: 'iux-auth-form' });
    screen.append(el('div', { className: 'iux-auth-bar' }, back, brand, themeBtn()), art,
      el('h1', { className: 'iux-auth-title', textContent: 'Welcome back!' }),
      quick, forget, el('div', { className: 'iux-or', textContent: 'OR' }), slot,
      el('p', { className: 'iux-legal', textContent: 'IUL Mobile is an unofficial student app. Your saved login stays on this phone, protected by your screen lock.' }));
    document.body.append(screen);
    slot.append(form);
    form.classList.add('iux-form');
    window.__iuxLoginReady = 1;
    const help = el('button', { type: 'button', className: 'iux-text-btn iux-help', textContent: 'Stuck? Show the original page' });
    const back2 = el('button', { type: 'button', className: 'iux-auth-return', textContent: 'Back to the new sign-in' });
    const setOff = on => { screen.classList.toggle('iux-auth-off', on); root.classList.toggle('iux-auth', !on); back2.style.display = on ? '' : 'none'; };
    help.onclick = () => setOff(true); back2.onclick = () => setOff(false); back2.style.display = 'none';
    screen.append(help); document.body.append(back2);
    // the portal explains failures ("wrong captcha", "invalid password"...) in its own page, which my screen covers: show that text
    const msg = el('div', { className: 'iux-auth-msg', role: 'alert' });
    msg.style.display = 'none'; slot.before(msg);
    // only real failure wording; words like "required" appear in ordinary hints and must not trigger this
    const BAD = /invalid|incorrect|wrong|failed|expired|does not match|doesn.t match|mismatch|not registered|not found|try again|blocked|locked|too many/i;
    const MINE = '.iux-auth-msg, .iux-auth-bar, .iux-art-card, .iux-auth-title, .iux-pill-main, .iux-legal, .iux-help, .iux-or, .iux-text-btn, .iux-snack, .iux-otp';
    const ERRSEL = '.alert-danger, .text-danger, .error, .errors, .invalid-feedback, .help-block, [role=alert], [class*=error]';
    // an element counts as visible if nothing hides it except my own "iux-gone" wrappers
    const reallyVisible = n => {
      for (let e = n; e && e !== document.documentElement; e = e.parentElement) {
        const cs = getComputedStyle(e);
        if (cs.display === 'none') return e.classList.contains('iux-gone') || !!e.closest('.iux-gone');
        if (cs.visibility === 'hidden') return false;
      }
      return true;
    };
    const keep = text => { try { sessionStorage.setItem('iux-authmsg', JSON.stringify({ text, at: Date.now() })); } catch {} };
    const recall = () => { try { const o = JSON.parse(sessionStorage.getItem('iux-authmsg') || 'null'); return o && Date.now() - o.at < 30000 ? o.text : ''; } catch { return ''; } };
    const showMsg = () => {
      const found = [];
      document.querySelectorAll(ERRSEL + ', p, span, div, li, font, small, label').forEach(n => {
        if (n.closest(MINE) || n.closest('script, style') || n.children.length > 1) return;
        const t = clean(n.textContent);
        if (t.length < 6 || t.length > 160 || !BAD.test(t) || !reallyVisible(n)) return;
        if (n.matches(ERRSEL) || /rgb\((2[0-5]\d|1[6-9]\d), ?\d{1,2}, ?\d{1,2}\)/.test(getComputedStyle(n).color)) found.push(t);
      });
      const text = [...new Set(found)].slice(0, 2).join(' \u00B7 ');
      if (text) keep(text);
      const show = text || recall();
      if (show) { msg.textContent = show; msg.style.display = ''; } else msg.style.display = 'none';
    };
    showMsg(); setInterval(showMsg, 900);
    // when the site moves on to its code step, show it instead of leaving the sign-in screen frozen on top
    setInterval(() => {
      if (!document.body.contains(screen) || screen.classList.contains('iux-auth-off')) return;
      const f = otpFields(), box = digitBoxes();
      if (!f.length && !box.length) return;
      const inside = f[0] ? screen.contains(f[0]) : screen.contains(box[0]);
      if (!inside) { setOff(true); return; }
      if (screen.classList.contains('iux-otpstep')) return;
      sentAt = 0; screen.classList.add('iux-otpstep');
      screen.querySelector('.iux-auth-title').textContent = 'Enter the code';
      const input = f[0] || box[0];
      let w = input.closest('.iux-field');
      if (!w) { w = el('div', { className: 'iux-field' }); input.before(w); w.append(el('span', { className: 'iux-lead' }, svg('key')), input); }
      w.classList.add('iux-otp-field');
      const ok = el('button', { type: 'button', className: 'iux-go' }, svg('fwd'));
      ok.setAttribute('aria-label', 'Verify');
      ok.onclick = () => {
        const vb = [...form.querySelectorAll('button, input[type=submit], input[type=button]')].find(b => /verify|confirm|submit|proceed|continue|login|sign/i.test(b.textContent + ' ' + (b.value || '')) && !/resend|send.?otp|get.?otp/i.test(b.textContent + ' ' + (b.value || '')));
        if (vb) vb.click(); else form.requestSubmit?.();
      };
      if (f[0] && !w.querySelector('.iux-go')) w.append(ok);
      input.focus(); setTimeout(() => w.scrollIntoView({ block: 'center', behavior: 'smooth' }), 100);
    }, 800);
  }
  const pwField = hasLogin && (document.querySelector('input[name=stu_password]') || document.querySelector('input[type=password]'));
  if (pwField) setupLogin(pwField);

  /* ---------- search index and assignments ---------- */
  const PAGES = [['all-notification', 'Notices'], ['circular', 'Circulars'], ['syllabus', 'Syllabus'], ['curriculum', 'Curriculum'],
    ['my-assignments', 'My Assignments'], ['academic-calendar', 'Academic Calendar'], ['semester-calender', 'Semester Calendar'],
    ['imp-guidelines', 'Important Guidelines'], ['assignment-guidelines', 'Assignment Guidelines'], ['exam-guidelines', 'Exam Guidelines'],
    ['project-guidelines', 'Project Guidelines'], ['fee-receipt-list', 'Fee Receipts'], ['ticket-list', 'Tickets'], ['dashboard', 'Home']];

  async function buildIndex(progress) {
    try {
      const saved = JSON.parse(sessionStorage.getItem('iux-index'));
      if (saved && Date.now() - saved.at < 600000) return saved.items;
    } catch {}
    const items = [];
    let done = 0;
    await Promise.all(PAGES.map(async ([slug, name]) => {
      const url = location.origin + '/student-ad/' + slug + '.php';
      try {
        const res = await fetch(url, { credentials: 'same-origin' });
        const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
        if (!res.ok || doc.querySelector('input[type=password]')) return;
        const r = doc.querySelector('.content-wrapper') || doc.body;
        r.querySelectorAll('script, style, .modal').forEach(n => n.remove());
        r.querySelectorAll('tr, li, p, h4, h5, h6').forEach(n => {
          if (n.querySelector('tr, li, p') || n.closest('li p, tr p')) return;
          n.querySelectorAll('br').forEach(br => br.replaceWith(' '));
          const text = clean(n.textContent).slice(0, 160);
          if (text.length < 6) return;
          const href = n.querySelector('a[href]')?.getAttribute('href');
          const link = href && !/^(#|javascript:)|logout|delete|remove/i.test(href) ? new URL(href, url).href : '';
          items.push({ type: /\.pdf/i.test(link) ? 'Files' : slug === 'all-notification' ? 'Notices' : 'Content', text, where: name, url: link || url, find: link ? '' : text });
        });
        r.querySelectorAll('a[href*=".pdf"]').forEach(a => {
          const link = new URL(a.getAttribute('href'), url).href;
          items.push({ type: 'Files', text: decodeURIComponent(link.split('/').pop()).replace(/\.pdf$/i, ''), where: name, url: link });
        });
      } catch {} finally { progress(++done, PAGES.length); }
    }));
    try {
      (await assignmentList()).forEach(c => items.push({ type: 'Courses', text: c.code + ' ' + c.name,
        where: c.done ? 'Assignment uploaded' : 'Assignment not uploaded', url: c.url }));
    } catch {}
    const unique = [...new Map(items.map(i => [i.type + i.text + i.url, i])).values()];
    try { sessionStorage.setItem('iux-index', JSON.stringify({ at: Date.now(), items: unique })); } catch {}
    return unique;
  }

  async function assignmentList() {
    const base = location.origin + '/lms-ad-1970/dashboard.php';
    const res = await fetch(base, { credentials: 'same-origin' });
    const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
    const byUrl = new Map();
    doc.querySelectorAll('a[href*="upload-assignment"]').forEach(link => {
      const url = new URL(link.getAttribute('href'), base).href;
      const item = byUrl.get(url) || { url, code: '', name: '', done: false };
      const card = link.closest('.mycard');
      if (card) {
        item.code = (card.querySelector('h5')?.textContent || '').split(':').pop().trim();
        item.name = card.querySelector('.sp-label')?.textContent.trim() || '';
      }
      item.done ||= /view|update/i.test(link.textContent);
      byUrl.set(url, item);
    });
    return [...byUrl.values()].filter(c => c.name);
  }

  async function assignments(box, onCount) {
    box.textContent = 'Loading your courses…';
    box.classList.add('iux-loading');
    const base = location.origin + '/lms-ad-1970/dashboard.php';
    try {
      const cards = await assignmentList();
      if (!cards.length) throw new Error('none');
      box.textContent = ''; box.classList.remove('iux-loading');
      const left = cards.filter(c => !c.done).length;
      onCount?.(left, cards.length);
      if (!onCount) box.append(el('p', { className: 'iux-count', textContent: left ? left + ' not yet uploaded' : 'All uploaded ✓' }));
      cards.sort((a, b) => a.done - b.done).forEach(c => {
        const row = el('a', { className: 'iux-row', href: c.url });
        const info = el('span', {});
        info.append(el('small', { textContent: c.code }), el('b', { textContent: c.name }));
        row.append(info, el('em', { className: c.done ? 'ok' : '', textContent: c.done ? 'View' : 'Upload' }));
        box.append(row);
      });
    } catch {
      box.textContent = ''; box.classList.remove('iux-loading');
      box.append(el('a', { className: 'iux-pdf', href: base }, svg('school'), 'Open My Learning to see assignments'));
    }
  }

  function openSearch(links, restore) {
    const prev = document.querySelector('.iux-search-page');
    if (prev && !prev.classList.contains('iux-closing')) return;
    prev?.remove();
    const page = el('div', { className: 'iux-search-page' });
    const input = el('input', { type: 'search', placeholder: 'Search pages, courses, notices, files' });
    input.setAttribute('aria-label', 'Search the portal');
    const x = el('button', { type: 'button', className: 'iux-iconbtn' }, svg('close'));
    x.setAttribute('aria-label', 'Close search');
    const bar = el('div', { className: 'iux-search-head' }, el('span', { className: 'iux-lead' }, svg('search')), input, x);
    const chips = el('div', { className: 'iux-chips' }), status = el('small', {}), out = el('div', { className: 'iux-results' });
    const panel = el('div', { className: 'iux-panel' }, el('div', { className: 'iux-grip' }), bar, chips, status, out);
    page.append(panel);
    page.onclick = e => { if (e.target === page) history.back(); };
    let kind = restore?.kind || 'All', index = [];
    if (restore?.q) input.value = restore.q;
    const pages = [...links].map(([url, text]) => ({ type: 'Pages', text, where: 'Menu', url }));
    const draw = () => {
      const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
      const hits = pages.concat(index).filter(i => (kind === 'All' || i.type === kind) && words.every(w => (i.text + ' ' + i.where).toLowerCase().includes(w)));
      const order = ['Pages', 'Courses', 'Files', 'Notices', 'Content'];
      hits.sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type));
      out.textContent = '';
      hits.slice(0, 60).forEach((i, n) => {
        const row = el('a', { className: 'iux-note', href: i.url });
        row.style.setProperty('--i', Math.min(n, 8));
        const text = el('span', {});
        text.append(el('b', { textContent: i.text }), el('small', { textContent: i.type + ' · ' + i.where }));
        row.append(el('i', {}, svg({ Courses: 'school', Files: 'doc', Notices: 'campaign', Content: 'search' }[i.type] || icon(i.text))), text);
        row.onclick = e => {
          e.preventDefault();
          try {
            if (i.find) sessionStorage.setItem('iux-find', i.find);
            sessionStorage.setItem('iux-reopen', JSON.stringify({ q: input.value, kind, at: Date.now() }));
          } catch {}
          location.href = i.url;
        };
        out.append(row);
      });
      if (!hits.length) out.append(el('p', { className: 'iux-empty', textContent: 'Nothing found. Try fewer words.' }));
    };
    ['All', 'Pages', 'Courses', 'Files', 'Notices', 'Content'].forEach(name => {
      const c = el('button', { type: 'button', textContent: name });
      if (name === kind) c.className = 'on';
      c.onclick = () => { kind = name; chips.querySelector('.on')?.classList.remove('on'); c.classList.add('on'); draw(); };
      chips.append(c);
    });
    const close = () => { page.classList.add('iux-closing'); setTimeout(() => page.remove(), 240); removeEventListener('popstate', close); };
    history.pushState({ iuxSearch: 1 }, '');
    addEventListener('popstate', close);
    x.onclick = () => history.back();
    input.oninput = draw;
    document.body.append(page);
    draw();
    setTimeout(() => input.focus(), 120);
    buildIndex((n, of) => status.textContent = 'Indexing ' + n + ' of ' + of + ' sections…')
      .then(items => { index = items; status.textContent = ''; draw(); });
  }

  /* ---------- links that leave the app, version info, updates ---------- */
  const ext = u => window.__iulapp ? 'iulapp://open?u=' + encodeURIComponent(u) : u;
  const extLink = (cls, u, ...kids) => { const a = el('a', { className: cls, href: ext(u) }, ...kids); if (!window.__iulapp) { a.target = '_blank'; a.rel = 'noopener'; } return a; };
  const semver = v => (String(v).replace(/^v/, '').split(/[.+-]/).slice(0, 3).map(n => parseInt(n, 10) || 0));
  const newer = (a, b) => { const x = semver(a), y = semver(b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
  const iulv = window.__iulv || {};
  const versionLine = () => window.__iulapp
    ? 'App v' + (iulv.name || '?') + (iulv.build ? ' · build ' + iulv.build : '') + (iulv.commit && iulv.commit !== 'local' ? ' · ' + iulv.commit : '')
    : 'Extension v' + (/^__/.test(IUX_VERSION) ? 'dev' : IUX_VERSION);
  // The extension cannot update itself, so it looks for a newer release once a day and says where to get it.
  async function extUpdate(force) {
    if (window.__iulapp || /^__/.test(IUX_VERSION)) return null;
    let c = null;
    try { c = JSON.parse(localStorage.getItem('iux-upd')); } catch {}
    if (!force && c && Date.now() - c.at < 864e5) return c.tag && newer(c.tag, IUX_VERSION) ? c : null;
    try {
      const r = await (await fetch('https://api.github.com/repos/' + REPO + '/releases/latest', { headers: { Accept: 'application/vnd.github+json' } })).json();
      const zip = (r.assets || []).find(a => /^iul-extension.*\.zip$/.test(a.name));
      c = { at: Date.now(), tag: r.tag_name || '', url: zip ? zip.browser_download_url : r.html_url };
      try { localStorage.setItem('iux-upd', JSON.stringify(c)); } catch {}
      return c.tag && newer(c.tag, IUX_VERSION) ? c : null;
    } catch { return null; }
  }

  /* ---------- automatic OTP ---------- */
  const OTP_RE = /otp|one.?time|verification|passcode|sms.?code/i;
  const OTP_TXT = /\botp\b|one[- ]?time|verification code|passcode/i;
  const NOT_OTP = /mobile|phone|email|stu_email|stu_password|captcha|security_code|enroll|name|address|pin.?code|zip/i;
  const grpText = i => clean((i.closest('.form-group, .mb-3, .input-group, .field, label, td') || i.parentElement)?.textContent || '').slice(0, 140) + ' ' + (i.getAttribute('aria-label') || '') + ' ' + [...(i.labels || [])].map(l => l.textContent).join(' ');
  const otpScore = i => {
    if (!i.offsetParent || i.disabled || /hidden|checkbox|radio|submit|button|file|image|email|date/.test(i.type)) return 0;
    const own = i.name + ' ' + i.id + ' ' + (i.placeholder || '') + ' ' + (i.getAttribute('aria-label') || '');
    if (i.autocomplete === 'one-time-code') return 4;
    if (OTP_RE.test(own)) return 3;
    if (NOT_OTP.test(own) || (i.maxLength > 8 && i.maxLength < 1e5)) return 0;
    return OTP_TXT.test(grpText(i)) ? 2 : 0;
  };
  const otpFields = () => [...document.querySelectorAll('input')].map(i => [i, otpScore(i)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  const digitBoxes = () => { const b = [...document.querySelectorAll('input[maxlength="1"]')].filter(i => i.offsetParent && !i.disabled && /text|tel|number|password/.test(i.type)); return b.length >= 4 && b.length <= 8 ? b : []; };
  const setVal = (i, v) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, v);
    i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true }));
    i.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true }));
  };
  let otpChip = null, otpAt = 0;
  const chip = (text, live) => {
    otpChip?.remove();
    otpChip = el('div', { className: 'iux-otp' + (live ? ' live' : '') }, el('i', {}), el('span', { textContent: text }));
    document.body.append(otpChip);
    const mine = otpChip; setTimeout(() => { mine.classList.add('out'); setTimeout(() => mine.remove(), 400); }, live ? 240000 : 2600);
  };
  window.__iuxFillOtp = code => {
    const one = otpFields(), boxes = digitBoxes();
    if (boxes.length && boxes.length >= code.length && (!one.length || one[0].maxLength === 1)) { code.split('').forEach((c, n) => setVal(boxes[n], c)); boxes[Math.min(code.length, boxes.length) - 1].focus(); }
    else if (one.length) { const f = one[0]; setVal(f, f.maxLength > 0 ? code.slice(0, f.maxLength) : code); f.focus(); }
    else return false;
    chip('OTP filled \u2713 \u2014 check it and continue'); return true;
  };
  const watchOtp = force => {
    const f = otpFields(), b = digitBoxes();
    f.forEach(i => { i.setAttribute('autocomplete', 'one-time-code'); if (i.type !== 'password') i.setAttribute('inputmode', 'numeric'); });
    if (window.__iulapp && (f.length || b.length || force === true) && Date.now() - otpAt > 30000) {
      otpAt = Date.now(); chip('Waiting for your OTP \u2014 reading SMS, or copy the code and come back', true); location.href = 'iulapp://otp';
    }
  };
  // tapping a "Send / Resend OTP" button starts listening straight away, before the box even appears
  document.addEventListener('click', e => {
    const t = e.target.closest?.('button, a, input[type=button], input[type=submit]');
    if (t && /(send|get|resend|request|generate).{0,14}otp|otp.{0,14}(send|resend)|resend code/i.test(t.textContent + ' ' + (t.value || ''))) setTimeout(() => { otpAt = 0; watchOtp(true); }, 350);
  }, true);
  setInterval(() => watchOtp(), 1500);

  /* ---------- the app shell ---------- */
  const findDrawer = () => {
    if (document.querySelector('.iux-drawer')) return;
    const vx = document.querySelector('.main-menu');
    if (vx) { vx.classList.add('iux-drawer'); return; }
    const names = [...document.querySelectorAll('a')].filter(a => !a.closest('.iux-sheet, .iux-dock, .iux-chat, .iux-search-page') && /^\s*(private files|contact us|logout)\s*$/i.test(a.textContent));
    if (names.length < 2) return;
    let n = names[0];
    while (n.parentElement && n.parentElement !== document.body) {
      n = n.parentElement;
      if (names.every(a => n.contains(a)) && /integral/i.test(n.textContent) && n.querySelectorAll('a').length <= 30) { n.classList.add('iux-drawer'); n.querySelectorAll('a[href]').forEach(a => { try { if (new URL(a.href).pathname === location.pathname) a.setAttribute('aria-current', 'page'); } catch {} }); return; }
    }
  };

  if (portal) {
    root.classList.add('iux-portal');
    if (lms) root.classList.add('iux-lms');
    findDrawer();
    const links = new Map(), menuLinks = new Map();
    document.querySelectorAll('#layout-menu a[href], #layout-navbar .dropdown-menu a[href], .iux-drawer a[href], .content-wrapper a[href]').forEach(a => {
      const label = a.textContent.trim().replace(/\s+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').replace('Deatils', 'Details'), href = a.getAttribute('href');
      if (!label || label.length > 34 || /^(#|javascript:)|\.pdf|^view/i.test(href) || /view attach|upload assignment|^explore$/i.test(label)) return;
      if (!links.has(a.href)) links.set(a.href, label);
      if (a.closest('#layout-menu, #layout-navbar, .iux-drawer') && !menuLinks.has(a.href)) menuLinks.set(a.href, label);
    });
    const tile = ([href, label]) => {
      const a = el('a', { className: 'iux-tile', href });
      a.append(el('i', {}, svg(icon(label))), el('span', { textContent: label }));
      return a;
    };

    const top = el('div', { className: 'iux-top' });
    const back = el('button', { type: 'button', className: 'iux-iconbtn' }, svg('back'));
    back.setAttribute('aria-label', 'Back');
    back.onclick = () => history.back();
    const me = el('a', { href: '/student-ad/student-profile.php', className: 'iux-me' });
    me.setAttribute('aria-label', 'My profile');
    const photo = document.querySelector('#layout-navbar img[src*="uploads"], .header-navbar img.round, .dropdown-user img');
    const pimg = photo ? el('img', { src: photo.src, alt: '' }) : null;
    if (pimg) pimg.onerror = () => pimg.replaceWith(svg('person'));
    me.append(pimg || svg('person'));
    const findTop = el('button', { type: 'button', className: 'iux-find-top' }, svg('search'), el('span', { textContent: 'Search pages, courses, notices, files' }), el('kbd', { textContent: '/' }));
    findTop.onclick = () => openSearch(links);
    top.append(back, el('b', { textContent: 'Integral University' }), findTop, themeBtn(), me);
    document.body.prepend(top);
    addEventListener('scroll', () => top.classList.toggle('scrolled', scrollY > 4), { passive: true });

    const shade = el('div', { className: 'iux-shade' }), sheet = el('div', { className: 'iux-sheet' });
    const dock = el('div', { className: 'iux-dock' });
    const close = () => {
      sheet.classList.remove('open'); shade.classList.remove('open');
      dock.querySelectorAll('[aria-pressed]').forEach(b => b.setAttribute('aria-pressed', 'false'));
    };
    sheetClose = close;
    shade.onclick = close;
    const open = (name, fill, btn) => {
      const same = sheet.classList.contains('open') && sheet.dataset.name === name;
      close(); if (same) return;
      sheet.dataset.name = name; sheet.textContent = '';
      const x = el('button', { type: 'button', className: 'iux-iconbtn' }, svg('close'));
      x.setAttribute('aria-label', 'Close'); x.onclick = close;
      const body = el('div', { className: 'iux-sheet-body' });
      sheet.append(el('div', { className: 'iux-grip' }), el('div', { className: 'iux-sheet-head' }, el('h3', { textContent: name }), x), body);
      fill(body);
      sheet.classList.add('open'); shade.classList.add('open');
      btn?.setAttribute('aria-pressed', 'true');
    };
    const action = (ic, text, fn) => {
      const b = el('button', { type: 'button', className: 'iux-li' }, el('i', {}, svg(ic)), el('span', { textContent: text }));
      b.onclick = fn; return b;
    };
    const more = body => {
      const g = el('div', { className: 'iux-grid' });
      links.forEach((label, href) => g.append(tile([href, label])));
      const acts = el('div', { className: 'iux-list' },
        action('person', 'About IUL Mobile', () => open('About', aboutBody)),
        action('refresh', 'Reload page', () => { try { sessionStorage.removeItem('iux-index'); } catch {} location.reload(); }),
        action('tune', 'Pinch to zoom: ' + (zoom ? 'on' : 'off'), () => {
          if (window.__iulapp) { location.href = 'iulapp://zoom'; return; }
          try { localStorage.setItem('iux-zoom', zoom ? '0' : '1'); } catch {}
          location.reload();
        }),
        action('palette', 'Use the original site design', flip));
      body.append(g, el('div', { className: 'iux-themerow' }, el('span', { textContent: 'Theme' }), seg()), acts);
      extUpdate().then(u => { if (u) { const b = el('a', { className: 'iux-li iux-upd', href: u.url }, el('i', {}, svg('upload')), el('span', {}, el('b', { textContent: 'Extension ' + u.tag + ' is ready' }), el('small', { textContent: 'Download, unzip over the old folder, then reload it in chrome://extensions' }))); acts.prepend(b); } });
    };

    const aboutBody = body => {
      const logo = el('div', { className: 'iux-about-logo' });
      logo.innerHTML = '<svg viewBox="0 0 80 80" aria-hidden="true"><path d="' + cookie(40, 40, 36, 8, .09) + '" style="fill:var(--ter)"/><path d="M26 44 L40 24 L54 44 Z" style="fill:var(--on-ter)"/></svg>';
      const hero = el('div', { className: 'iux-about-hero' }, logo, el('div', {}, el('b', { textContent: 'IUL Mobile' }), el('small', { textContent: versionLine() })));
      const dev = el('div', { className: 'iux-dev' }, el('span', { className: 'iux-av', textContent: 'A' }),
        el('div', {}, el('small', { textContent: 'Made with care by' }), el('b', { textContent: 'Anas Rizwan' }),
          extLink('iux-tag-link', 'https://github.com/AnasRiz911', svg('link'), '@AnasRiz911')));
      dev.firstChild.style.setProperty('--h', 152);
      const rows = el('div', { className: 'iux-list' });
      const link = (ic, t, sub, u) => { const a = extLink('', u); a.append(el('i', {}, svg(ic)), el('span', {}, el('b', { textContent: t }), el('small', { textContent: sub }))); a.className = 'iux-li'; return a; };
      rows.append(
        link('person', 'GitHub profile', 'github.com/AnasRiz911', 'https://github.com/AnasRiz911'),
        link('work', 'Source code', 'Open source on GitHub \u2014 star it, fork it, improve it', 'https://github.com/' + REPO),
        link('mail', 'Report a problem', 'Open an issue with your phone model and a screenshot', 'https://github.com/' + REPO + '/issues/new'),
        link('doc', 'Free and open source', 'MIT licence \u2014 free to use, change and share', 'https://github.com/' + REPO + '/blob/main/LICENSE'),
        link('school', 'Integral University', 'iul.ac.in \u2014 the university\u2019s own website', 'https://www.iul.ac.in'));
      const upd = el('button', { type: 'button', className: 'iux-li' }, el('i', {}, svg('refresh')), el('span', {}, el('b', { textContent: 'Check for updates' }), el('small', { textContent: window.__iulapp ? 'New builds are published on GitHub' : 'Looks for a newer extension release' })));
      upd.onclick = async () => {
        if (window.__iulapp) { location.href = 'iulapp://update'; return; }
        const u = await extUpdate(true);
        toast(u ? 'Extension ' + u.tag + ' is available' : 'You have the latest extension');
        if (u) window.open(u.url, '_blank');
      };
      rows.append(upd);
      if (window.__iulapp) {
        const cc = el('button', { type: 'button', className: 'iux-li' }, el('i', {}, svg('refresh')), el('span', {}, el('b', { textContent: 'Clear saved site data' }), el('small', { textContent: 'Frees space; pages are saved again as you browse' })));
        cc.onclick = () => { location.href = 'iulapp://clearcache'; };
        rows.append(cc);
      }
      const legal = el('p', { className: 'iux-legal-note' });
      legal.append('IUL Mobile is a fan-made, open-source project. \u201cOfficial\u201d here means the official release of this project \u2014 it is not a product of Integral University and is not affiliated with, endorsed by or sponsored by it. Integral University and its logo belong to their owners. Legal enquiries: ');
      legal.append(extLink('', 'mailto:anasrizz@proton.me', 'anasrizz@proton.me'));
      legal.append(' (Mon\u2013Fri, 10:00\u201318:00 IST, business days).');
      body.append(hero, dev, rows, legal);
    };
    const quickList = body => { const box = el('div', {}); body.append(box); assignments(box); };

    const bar = el('nav', { className: 'iux-bar' });
    [['home', 'Home', '/student-ad/dashboard.php'], ['school', 'Courses', '/lms-ad-1970/dashboard.php'],
     ['assignment', 'Assignments', quickList], ['campaign', 'Notices', '/student-ad/all-notification.php'], ['menu', 'More', more]]
      .forEach(([ic, t, go]) => {
        const link = typeof go === 'string';
        const x = el(link ? 'a' : 'button', link ? { href: go } : { type: 'button' });
        if (link && path === go) x.setAttribute('aria-current', 'page');
        if (!link) { x.setAttribute('aria-pressed', 'false'); x.onclick = () => open(t, go, x); }
        x.append(el('span', { className: 'iux-ind' }, svg(ic)), el('span', { className: 'iux-lab', textContent: t }));
        bar.append(x);
      });
    const find = el('button', { type: 'button', className: 'iux-find' }, svg('search'), el('span', { textContent: 'Search anything' }));
    find.onclick = () => openSearch(links);
    dock.append(find, bar);
    document.body.append(shade, sheet, dock);
    const sizeDock = () => root.style.setProperty('--dock-h', dock.offsetHeight + 'px');
    sizeDock();
    try { new ResizeObserver(sizeDock).observe(dock); } catch { addEventListener('resize', sizeDock); }

    /* wide screens: a navigation rail replaces the dock */
    const rail = el('nav', { className: 'iux-rail' });
    rail.setAttribute('aria-label', 'Portal');
    const brand = el('div', { className: 'iux-rail-brand' });
    brand.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="' + cookie(20, 20, 17, 8, .09) + '" style="fill:var(--ter)"/><path d="M13 22 L20 12 L27 22 Z" style="fill:var(--on-ter)"/></svg>';
    brand.append(el('span', { textContent: 'Integral' }));
    const rItem = (ic, label, href, fn) => {
      const x = el(href ? 'a' : 'button', href ? { href } : { type: 'button' });
      try { if (href && new URL(href, location.href).pathname === path) x.setAttribute('aria-current', 'page'); } catch {}
      x.append(svg(ic), el('span', { textContent: label }));
      if (fn) x.onclick = () => fn(x);
      return x;
    };
    const lead = el('div', { className: 'iux-rail-list' },
      rItem('home', 'Home', '/student-ad/dashboard.php'), rItem('school', 'My Learning', '/lms-ad-1970/dashboard.php'),
      rItem('assignment', 'Assignments', null, () => open('Assignments', quickList)), rItem('campaign', 'Notices', '/student-ad/all-notification.php'));
    const rest = el('div', { className: 'iux-rail-list' });
    (menuLinks.size ? menuLinks : links).forEach((label, href) => { if (!/^(dashboard|my learning|notice|notification|back|add new|reply|open)/i.test(label)) rest.append(rItem(icon(label), label, href)); });
    rail.append(brand, lead, el('p', { className: 'iux-rail-label', textContent: 'Portal' }), rest,
      el('div', { className: 'iux-rail-foot' }, el('div', { className: 'iux-themerow' }, el('span', { textContent: 'Theme' }), seg()),
        rItem('person', 'About IUL Mobile', null, () => open('About', aboutBody))));
    document.body.append(rail);
    addEventListener('keydown', e => {
      const t = e.target;
      const typingNow = t && t.matches && t.matches('input, textarea, select, [contenteditable="true"]');
      if (e.key === '/' && !typingNow && !e.ctrlKey && !e.metaKey) { e.preventDefault(); openSearch(links); }
      if (e.key === 'Escape') {
        if (!window.__iuxBack()) { const s = document.querySelector('.iux-search-page:not(.iux-closing)'); if (s) history.back(); }
      }
    });

    /* dashboard: a short home screen, with the whole original page one tap away */
    const content = document.querySelector('.content-wrapper');
    if (path === '/student-ad/dashboard.php' && content) {
      const home = el('div', { className: 'iux-home' });
      const hour = new Date().getHours();
      home.append(el('p', { className: 'iux-greet', textContent: hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening' }));
      const hero = el('section', { className: 'iux-hero' });
      const num = el('b', { className: 'iux-hero-num', textContent: '–' }), cap = el('span', { className: 'iux-hero-cap', textContent: 'Checking your assignments' });
      const meter = el('div', { className: 'iux-meter' }, el('i', {}));
      hero.innerHTML = '<svg class="iux-hero-art" viewBox="0 0 120 120" aria-hidden="true"><path d="' + cookie(60, 60, 52, 9, .08) + '"/></svg>';
      hero.append(el('div', { className: 'iux-hero-row' }, num, cap), meter);
      home.append(hero);
      const card = title => { const c = el('section', {}); c.append(el('h3', { textContent: title })); home.append(c); return c; };
      const work = el('div', {});
      card('Assignments').append(work);
      assignments(work, (left, all) => {
        num.textContent = left; cap.textContent = left ? (left === 1 ? 'assignment waiting to be uploaded' : 'assignments waiting to be uploaded') : 'All assignments uploaded';
        hero.classList.toggle('done', !left);
        meter.firstChild.style.width = Math.round((all - left) / all * 100) + '%';
      });
      const g = el('div', { className: 'iux-grid' });
      const want = [/my learning/i, /syllabus/i, /my assign/i, /exam attend/i, /academic cal/i, /fee receipt/i, /i ?card/i, /circular/i, /problem solving/i];
      want.forEach(re => { const hit = [...links].find(([, l]) => re.test(l)); if (hit) g.append(tile(hit)); });
      card('Shortcuts').append(g);
      const files = [...content.querySelectorAll('a[href*=".pdf"]')].slice(0, 5);
      if (files.length) {
        const c = card('Latest attachments');
        files.forEach(a => c.append(el('a', { className: 'iux-row', href: a.href,
          textContent: decodeURIComponent(a.href.split('/').pop()).replace(/\.pdf$/i, '') })));
      }
      const rest = el('button', { type: 'button', className: 'iux-pdf iux-fulltoggle' }, svg('dash'), el('span', { textContent: 'Show full dashboard' }), svg('expand', 'iux-chev'));
      rest.onclick = () => {
        const on = content.classList.toggle('iux-full');
        rest.classList.toggle('on', on);
        rest.querySelector('span').textContent = on ? 'Hide full dashboard' : 'Show full dashboard';
        if (on) setTimeout(() => content.querySelector('.iux-orig:not([hidden])')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
      };
      home.append(rest);
      [...content.children].forEach(c => { if (!c.classList.contains('modal')) c.classList.add('iux-orig'); });
      content.classList.add('iux-replaced');
      content.prepend(home);
    }

    /* ---------- My Learning: rebuilt as Material 3 Expressive from the course portal's own data ---------- */
    const ring = pct => {
      const r = 18, c = 2 * Math.PI * r, s = document.createElementNS(NS, 'svg');
      s.setAttribute('viewBox', '0 0 44 44'); s.setAttribute('class', 'iux-ring');
      s.innerHTML = '<circle class="t" cx="22" cy="22" r="18"/><circle class="v" cx="22" cy="22" r="18" transform="rotate(-90 22 22)" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + c.toFixed(1) + '"/><text x="22" y="26.5" text-anchor="middle">' + pct + '%</text>';
      requestAnimationFrame(() => requestAnimationFrame(() => s.querySelector('.v').setAttribute('stroke-dashoffset', (c * (1 - Math.min(100, pct) / 100)).toFixed(1))));
      return s;
    };
    const btn = (cls, ic, text, href) => {
      const a = el(href ? 'a' : 'button', href ? { href, className: 'iux-btn2 ' + cls } : { type: 'button', className: 'iux-btn2 ' + cls });
      a.append(svg(ic), el('span', { textContent: text })); return a;
    };
    const sec = (title, sub, ...kids) => {
      const s = el('section', { className: 'iux-sec' }, el('div', { className: 'iux-sec-head' }, el('h2', { textContent: title }), sub ? el('p', { textContent: sub }) : null), ...kids);
      return s;
    };
    const norm = t => (t || '').replace(/\s+/g, '').toUpperCase();
    const tc = t => (t || '').toLowerCase().replace(/(^|[\s(\-\/])([a-z])/g, (m, a, b, off) => a + b.toUpperCase())
      .replace(/(?<=\S\s)(Of|And|In|The|To|For|On|At|With|A|An)(?=\s)/g, w => w.toLowerCase());
    function playVideo(src, title) {
      const v = el('video', { controls: true, autoplay: true, playsInline: true, src });
      const x = el('button', { type: 'button', className: 'iux-x' }, svg('close'));
      const box = el('div', { className: 'iux-vdialog' }, el('div', { className: 'iux-vbox' },
        el('div', { className: 'iux-vhead' }, el('b', { textContent: title }), x), v));
      const done = () => { try { v.pause(); } catch {} box.classList.add('out'); setTimeout(() => box.remove(), 220); };
      x.onclick = done; box.onclick = e => { if (e.target === box) done(); };
      document.body.append(box);
    }

    function lmsDashboard(content) {
      const body = content.querySelector('.content-body') || content;
      const pb = document.querySelector('.bookmark-icons b');
      const pparts = pb ? pb.innerHTML.split(/<br\s*\/?>/i).map(x => clean(x.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' '))) : [];
      const programRaw = (pparts[0] || '').replace(/^My Course:\s*/i, ''), term = pparts[1] || '';
      const courses = [...document.querySelectorAll('.mycard')].map(c => ({
        code: clean((c.querySelector('h5')?.textContent || '').replace(/^.*?:/, '')), name: clean(c.querySelector('.sp-label')?.textContent),
        pct: parseInt(c.querySelector('.progress-bar')?.style.width, 10) || 0,
        explore: c.querySelector('a[href*="subject.php"]')?.href, upload: c.querySelector('a[href*="upload-assignment"]')?.href })).filter(c => c.name);
      const rows = [...document.querySelectorAll('.avg-sessions > .col-5')].map(c5 => {
        const c7 = c5.nextElementSibling, up = c7?.querySelector('a[href*="upload-assignment"]'), dl = c7?.querySelector('a[href*="assign_download"]');
        return { code: clean((c5.querySelector('p')?.textContent || '').replace(/Sub\.?\s*Code\s*(BCA\s*)?/i, '')), pct: parseInt(c5.querySelector('small')?.textContent.replace(/\D/g, ''), 10) || 0,
          dl: dl?.href, up: up?.href, done: /view|update/i.test(up?.textContent || '') };
      });
      const vids = [...new Set([...document.querySelectorAll('video.myvid source')].map(s => s.getAttribute('src')))].filter(Boolean).slice(0, 12).map(src => {
        const raw = decodeURIComponent(src.split('/').pop().replace(/\.mp4.*$/i, '')), m = raw.match(/^(.*?)[_\s-]*UNIT[\s_-]*(\d+)/i);
        return { src: new URL(src, location.href).href, code: m ? clean(m[1].replace(/[_-]/g, ' ')) : clean(raw), unit: m ? 'Unit ' + m[2] : 'Session' };
      });
      const news = [];
      document.querySelectorAll('marquee > *').forEach(n => {
        if (n.tagName === 'P' && n.querySelector('b.blink')) {
          const bs = n.querySelectorAll('b'), a = n.querySelector('a[href]');
          news.push({ date: clean(bs[0]?.textContent), title: clean(bs[1]?.textContent), link: a?.href, more: '' });
        } else if (news.length && !/^(IMG|BR)$/.test(n.tagName)) news[news.length - 1].more += (news[news.length - 1].more ? '\n' : '') + clean(n.textContent);
      });
      const portalLinks = [...document.querySelectorAll('.btn-success, .btn-info')].filter(a => a.href && /student-ad/.test(a.href));
      const imgLinks = [...document.querySelectorAll('.content-body a[href] > img[src*="images/"]')].map(i => i.parentElement)
        .filter(a => !/iul_logo/.test(a.innerHTML)).slice(0, 4);
      const left = rows.filter(r => !r.done).length;

      const home = el('div', { className: 'iux-lms-home' });
      const hero = el('header', { className: 'iux-lms-hero' });
      hero.innerHTML = '<svg class="iux-hero-art" viewBox="0 0 120 120" aria-hidden="true"><path d="' + cookie(60, 60, 52, 9, .08) + '"/></svg>';
      hero.append(el('span', { className: 'iux-eyebrow', textContent: 'My Learning' }),
        el('h1', { textContent: tc(programRaw || 'Your program') }),
        term ? el('p', { textContent: term }) : null,
        el('div', { className: 'iux-stats' },
          el('span', {}, el('b', { textContent: courses.length }), ' subjects'),
          el('span', { className: left ? 'warn' : '' }, el('b', { textContent: left }), left === 1 ? ' assignment to upload' : ' assignments to upload')));
      home.append(hero);

      if (courses.length) {
        const grid = el('div', { className: 'iux-courses' });
        courses.forEach((c, n) => {
          const row = rows.find(r => norm(r.code).endsWith(norm(c.code)) || norm(c.code).endsWith(norm(r.code)));
          const card = el('article', { className: 'iux-course c' + (n % 3) });
          card.style.setProperty('--i', n);
          card.innerHTML = '<svg class="iux-course-art" viewBox="0 0 120 120" aria-hidden="true"><path d="' + cookie(60, 60, 54, 7 + (n % 3), .1) + '"/></svg>';
          card.append(el('div', { className: 'iux-course-top' }, el('span', { className: 'iux-code', textContent: c.code }), ring(c.pct)),
            el('h3', { textContent: tc(c.name) }),
            el('div', { className: 'iux-actions' },
              c.explore ? btn('fill', 'book', 'Explore', c.explore) : null,
              (c.upload || row?.up) ? btn(row?.done ? 'tonal ok' : 'tonal todo', row?.done ? 'check' : 'upload', row?.done ? 'View assignment' : 'Upload assignment', c.upload || row.up) : null));
          grid.append(card);
        });
        home.append(sec('Subjects', 'Open a subject for notes, videos and reading links', grid));
      }
      if (vids.length) {
        const rowEl = el('div', { className: 'iux-vrow' });
        vids.forEach((v, n) => {
          const t = el('video', { muted: true, playsInline: true, preload: 'metadata', src: v.src + '#t=1' });
          const card = el('button', { type: 'button', className: 'iux-vcard' }, el('span', { className: 'iux-vthumb' }, t, el('i', {}, svg('play'))),
            el('b', { textContent: v.code }), el('small', { textContent: v.unit }));
          card.style.setProperty('--i', n);
          card.onclick = () => playVideo(v.src, v.code + ' · ' + v.unit);
          rowEl.append(card);
        });
        home.append(sec('Latest session videos', 'Tap to watch inside the app', rowEl));
      }
      if (rows.length) {
        const list = el('div', { className: 'iux-alist' });
        rows.sort((a, b) => a.done - b.done).forEach((r, n) => {
          const it = el('div', { className: 'iux-arow' + (r.done ? ' done' : '') });
          it.style.setProperty('--i', n);
          it.append(el('div', { className: 'iux-arow-main' }, el('b', { textContent: r.code }),
            el('div', { className: 'iux-meter' }, el('i', { style: 'width:' + r.pct + '%' })), el('small', { textContent: r.done ? 'Uploaded · ' + r.pct + '%' : 'Not uploaded yet' })),
            el('div', { className: 'iux-actions' }, r.dl ? btn('tonal', 'download', 'Download', r.dl) : null,
              r.up ? btn(r.done ? 'tonal ok' : 'fill', r.done ? 'check' : 'upload', r.done ? 'View' : 'Upload', r.up) : null));
          list.append(it);
        });
        home.append(sec('Assignments', left ? left + ' still to upload' : 'Everything is uploaded', list));
      }
      if (news.length) {
        const list = el('div', { className: 'iux-news' });
        news.slice(0, 8).forEach((n, i) => {
          const it = el('article', { className: 'iux-new' }, el('span', { className: 'iux-date', textContent: n.date }), el('b', { textContent: n.title }),
            n.more ? el('p', { textContent: n.more.replace(/\n+/g, ' · ').slice(0, 220) }) : null, n.link ? btn('tonal', 'doc', 'View attachment', n.link) : null);
          it.style.setProperty('--i', i); list.append(it);
        });
        const all = document.querySelector('a[href*="view-all-notice"]');
        home.append(sec('Announcements', 'From the university', list, all ? btn('tonal wide', 'campaign', 'See all notices', all.href) : null));
      }
      const quick = el('div', { className: 'iux-qlinks' });
      portalLinks.forEach(a => quick.append(btn('fill wide', a.href.includes('event-calendar') ? 'event' : 'home', clean(a.textContent), a.href)));
      const label = a => /ndl|library/i.test(a.href) ? 'Digital Library' : /open-source/.test(a.href) ? 'Open Source' : /internship/.test(a.href) ? 'Internship' : /cs-assoc/.test(a.href) ? 'CS Association' : 'Explore';
      if (imgLinks.length) { const g = el('div', { className: 'iux-imgs' }); imgLinks.forEach(a => { const i = a.querySelector('img'); const c = el('a', { className: 'iux-imgcard', href: a.href }, el('img', { src: i.src, alt: '', loading: 'lazy' }), el('b', { textContent: label(a) })); g.append(c); }); quick.append(g); }
      if (quick.children.length) home.append(sec('More from the university', null, quick));

      const rest = el('button', { type: 'button', className: 'iux-pdf iux-fulltoggle' }, svg('dash'), el('span', { textContent: 'Show original page' }), svg('expand', 'iux-chev'));
      rest.onclick = () => {
        const on = body.classList.toggle('iux-full'); rest.classList.toggle('on', on);
        rest.querySelector('span').textContent = on ? 'Hide original page' : 'Show original page';
        if (on) setTimeout(() => body.querySelector('.iux-orig')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
      };
      home.append(rest);
      [...body.children].forEach(c => c.classList.add('iux-orig'));
      body.classList.add('iux-replaced'); body.prepend(home);
    }

    function lmsSubject(content) {
      const body = content.querySelector('.content-body') || content;
      const card = body.querySelector('.card');
      const title = clean(card?.querySelector('.card-title')?.textContent);
      const [prog, ...nameParts] = title.split(/\s+-\s+/);
      const chips = [...body.querySelectorAll('.btn-group a')].map(a => ({ t: clean(a.textContent), href: a.getAttribute('href'), a }));
      const rows = [...body.querySelectorAll('table tr')].filter(r => r.querySelector('td')).map(r => {
        const td = r.querySelectorAll('td'), q = sel => r.querySelector(sel);
        const bm = q('a[href*="bookmark="]');
        return { n: clean(td[0].textContent), name: clean(td[1]?.textContent), pdf: q('a[href*="type=pdf"]')?.href, video: q('a[href*="type=video"]')?.href,
          en: q('a[href*="type=web"]')?.href, hi: q('a[href*="type=webh"]')?.href, bm: bm?.href, saved: bm && !/gray/i.test(bm.querySelector('i')?.getAttribute('style') || 'gray') };
      });
      if (!rows.length) return;
      const home = el('div', { className: 'iux-lms-home iux-subject' });
      const hero = el('header', { className: 'iux-lms-hero' });
      hero.innerHTML = '<svg class="iux-hero-art" viewBox="0 0 120 120" aria-hidden="true"><path d="' + cookie(60, 60, 52, 9, .08) + '"/></svg>';
      hero.append(el('span', { className: 'iux-eyebrow', textContent: prog || 'Subject' }),
        el('h1', { textContent: tc(nameParts.join(' - ')) }),
        el('div', { className: 'iux-stats' }, el('span', {}, el('b', { textContent: rows.length }), rows.length === 1 ? ' unit' : ' units')));
      const cr = el('div', { className: 'iux-chiprow' });
      chips.forEach(c => {
        const ic = /home/i.test(c.t) ? 'home' : /curric/i.test(c.t) ? 'list' : /syllabus/i.test(c.t) ? 'book' : /quiz/i.test(c.t) ? 'quiz' : /bookmark/i.test(c.t) ? 'bookmark' : /blog/i.test(c.t) ? 'edit' : /forum/i.test(c.t) ? 'forum' : /note/i.test(c.t) ? 'notes' : 'link';
        const b = el(c.href && c.href !== '#' ? 'a' : 'button', c.href && c.href !== '#' ? { href: c.a.href } : { type: 'button' });
        b.className = 'iux-chip'; b.append(svg(ic), c.t);
        if (!c.href || c.href === '#') b.onclick = () => { if (c.a.dataset.target) c.a.click(); else toast('Not available yet'); };
        cr.append(b);
      });
      hero.append(cr); home.append(hero);
      const list = el('div', { className: 'iux-units' });
      rows.forEach((r, i) => {
        const u = el('article', { className: 'iux-unit c' + (i % 3) });
        u.style.setProperty('--i', i);
        u.append(el('span', { className: 'iux-unit-n', textContent: r.n || i + 1 }), el('h3', { textContent: tc(r.name) }),
          el('div', { className: 'iux-unit-acts' },
            r.pdf ? btn('tonal', 'doc', 'Notes', r.pdf) : null, r.video ? btn('fill', 'play', 'Video', r.video) : null,
            r.en ? btn('tonal', 'globe', 'English', r.en) : null, r.hi ? btn('tonal', 'globe', 'Hindi', r.hi) : null,
            r.bm ? btn('icon' + (r.saved ? ' on' : ''), r.saved ? 'bookmark' : 'bookmarkb', '', r.bm) : null));
        list.append(u);
      });
      home.append(sec('Units', 'Notes, session videos and reading links for each unit', list));
      const rest = el('button', { type: 'button', className: 'iux-pdf iux-fulltoggle' }, svg('dash'), el('span', { textContent: 'Show original page' }), svg('expand', 'iux-chev'));
      rest.onclick = () => { const on = body.classList.toggle('iux-full'); rest.classList.toggle('on', on); rest.querySelector('span').textContent = on ? 'Hide original page' : 'Show original page'; };
      home.append(rest);
      [...body.children].forEach(c => { if (!c.classList.contains('modal')) c.classList.add('iux-orig'); });
      body.classList.add('iux-replaced'); body.prepend(home);
      // the My Notes dialog lives inside the original markup; keep it reachable
      body.querySelectorAll('.modal').forEach(m => document.body.append(m));
    }
    if (lms) {
      const content = document.querySelector('.content-wrapper') || document.querySelector('.app-content');
      try {
        if (content && /\/dashboard\.php$/.test(path) && document.querySelector('.mycard')) lmsDashboard(content);
        else if (content && /\/subject\.php$/.test(path)) lmsSubject(content);
      } catch (e) { document.querySelector('.iux-lms-home')?.remove(); (content || document).querySelectorAll('.iux-orig').forEach(n => n.classList.remove('iux-orig')); }
    }

    const title = links.get(location.origin + path) ||
      path.split('/').pop().replace('.php', '').replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    if (content && title && !/dashboard\.php|all-notification|\/subject\.php/.test(path)) {
      const head = el('div', { className: 'iux-head' });
      head.append(el('i', {}, svg(icon(title))), el('b', { textContent: title }));
      content.prepend(head);
    }
    document.querySelectorAll('a[href*="upload-assignment"]:not(.iux-btn2)').forEach(a => a.classList.add(/view|update/i.test(a.textContent) ? 'iux-done' : 'iux-todo'));
    let wanted = '';
    try { wanted = sessionStorage.getItem('iux-find') || ''; sessionStorage.removeItem('iux-find'); } catch {}
    if (wanted) setTimeout(() => {
      const hit = [...document.querySelectorAll('.content-wrapper tr, .content-wrapper li, .content-wrapper h4, .content-wrapper h5, .content-wrapper p')]
        .find(n => n.textContent.replace(/\s+/g, ' ').includes(wanted));
      if (hit) { hit.classList.add('iux-mark'); hit.scrollIntoView({ block: 'center' }); }
    }, 400);
    if (/logout/.test(path)) try { sessionStorage.removeItem('iux-index'); } catch {}

    const typing = e => root.classList.toggle('iux-typing', e.type === 'focusin' && e.target.matches('textarea, [contenteditable="true"], input:not([type=checkbox]):not([type=radio]):not([type=file])'));
    document.addEventListener('focusin', typing);
    document.addEventListener('focusout', typing);
    // coming Back from a search result brings the search, its words and filter back exactly as they were
    try {
      const r = JSON.parse(sessionStorage.getItem('iux-reopen') || 'null');
      if (r) sessionStorage.removeItem('iux-reopen');
      const nav = performance.getEntriesByType('navigation')[0];
      if (r && Date.now() - r.at < 900000 && nav && nav.type === 'back_forward') setTimeout(() => openSearch(links, r), 350);
    } catch {}
  }

  /* ---------- forum thread as a conversation ---------- */
  const AUTH = /^(author|replied by|reply by|commented by|posted by)\s*[:\-]\s*(\S.*)$/i;
  const STRIP = 'script,style,form,.note-editor,.tox,.ck-editor,.fr-box,button,.btn,textarea,input,select,noscript,iframe,.modal,svg,.iux-hide';
  const DATE = /\b\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}\b|\b\d{1,2}\s+[A-Za-z]{3,9}\.?,?\s+\d{2,4}\b|\b\d{1,2}:\d{2}\s?(am|pm)?\b|\b[A-Za-z]{3,9}\s+\d{1,2},?\s+\d{4}\b/i;

  function sani(src, base) {
    const abs = u => { try { const x = new URL(u, base); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch { return ''; } };
    const out = document.createElement('div');
    const walk = (n, into) => n.childNodes.forEach(c => {
      if (c.nodeType === 3) { into.append(c.textContent); return; }
      if (c.nodeType !== 1) return;
      const t = c.tagName;
      let o;
      if (/^(B|STRONG|I|EM|U|CODE|PRE|UL|OL|LI|BLOCKQUOTE|P)$/.test(t)) o = document.createElement(t.toLowerCase());
      else if (/^(DIV|SECTION|ARTICLE)$/.test(t)) o = document.createElement('div');
      else if (/^H[1-6]$/.test(t)) { o = document.createElement('p'); const b = document.createElement('b'); o.append(b); into.append(o); walk(c, b); return; }
      else if (t === 'BR') { into.append(document.createElement('br')); return; }
      else if (t === 'A') { const h = abs(c.getAttribute('href') || ''); if (h) { o = document.createElement('a'); o.href = h; o.rel = 'noopener'; } }
      else if (t === 'IMG') { const s = abs(c.getAttribute('src') || ''); if (s) { const i = document.createElement('img'); i.src = s; i.alt = ''; i.loading = 'lazy'; into.append(i); } return; }
      if (!o) { walk(c, into); return; }
      into.append(o); walk(c, o);
    });
    walk(src, out);
    out.querySelectorAll('p, div, li').forEach(p => { if (!clean(p.textContent) && !p.querySelector('img')) p.remove(); });
    return out.innerHTML;
  }

  function extract(doc, scope) {
    const found = [];
    scope.querySelectorAll('h1,h2,h3,h4,h5,h6,span,p,small,div,b,strong,label').forEach(n => {
      if (n.closest('.note-editor,.modal,.iux-chat,.iux-sheet,.iux-search-page,.iux-home')) return;
      const m = clean([...n.childNodes].filter(c => c.nodeType === 3).map(c => c.textContent).join(' ')).match(AUTH);
      if (m) found.push({ node: n, name: m[2].trim() });
    });
    const cardSel = '.card, .list-group-item, li, tr, article, .comment, .reply, .media';
    const rootOf = a => {
      let n = a.node, best = null, hops = 0;
      while (n.parentElement && n.parentElement !== scope && hops < 8) {
        const p = n.parentElement;
        if (found.some(o => o !== a && p.contains(o.node))) break;
        n = p; hops++;
        if (!best && n.matches(cardSel)) best = n;
      }
      return best || n;
    };
    return found.map((a, idx) => {
      const rt = rootOf(a);
      a.node.setAttribute('data-iux-a', '1');
      let c = rt.cloneNode(true);
      a.node.removeAttribute('data-iux-a');
      c.querySelector('[data-iux-a]')?.remove();
      c.querySelectorAll(STRIP).forEach(x => x.remove());
      c.querySelectorAll('a').forEach(x => { if (!clean(x.textContent) && !x.querySelector('img')) x.remove(); });
      let title = '', when = '';
      if (idx === 0) { const h = c.querySelector('h1,h2,h3,h4,h5,h6'); if (h) { title = clean(h.textContent); h.remove(); } }
      c.querySelectorAll('time, small, .text-muted, [class*=date], [class*=time]').forEach(x => {
        const t = clean(x.textContent);
        if (!when && t.length < 40 && DATE.test(t)) { when = t; x.remove(); }
      });
      // the site keeps replies inside the question's own card as "date, then text" with no author line
      const inline = [];
      if (idx === 0) {
        const src = c.innerHTML, re = /(^|>)\s*(\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(?::\d{2})?)\s*(?=<|$)/g;
        const hits = [...src.matchAll(re)];
        if (hits.length) {
          const frag = h => { const d = document.createElement('div'); d.innerHTML = h; return d; };
          hits.forEach((h, k) => {
            const from = h.index + h[0].length, to = hits[k + 1] ? hits[k + 1].index + hits[k + 1][1].length : src.length, node = frag(src.slice(from, to));
            const text = clean(node.textContent);
            if (text || node.querySelector('img')) inline.push({ name: 'Classmate', title: '', when: h[2], html: sani(node, doc.baseURI || location.href), text, img: !!node.querySelector('img'), root: rt, inline: true });
          });
          c = frag(src.slice(0, hits[0].index + hits[0][1].length));
        }
      }
      return { name: a.name, title, when, html: sani(c, doc.baseURI || location.href), text: clean(c.textContent), img: !!c.querySelector('img'), root: rt, inline };
    }).filter(m => m.text || m.img || m.title);
  }

  function chat() {
    if (!root.classList.contains('iux-portal')) return;
    const scope = document.querySelector('.content-wrapper') || document.body;
    const edBox = document.querySelector('.note-editor, .tox-tinymce, .ck-editor, .fr-box');
    if (!edBox) return;
    const msgs = extract(document, scope);
    if (!msgs.length) return;
    const topic = msgs[0], replies = [...(topic.inline || []), ...msgs.slice(1)];
    let classic = false;
    try { classic = sessionStorage.getItem('iux-classic') === '1'; } catch {}

    const hue = s => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; };
    const initial = s => (s.replace(/[^A-Za-z0-9]/g, '')[0] || '?').toUpperCase();
    let me = ''; try { me = (localStorage.getItem('iux-me') || '').toLowerCase(); } catch {}
    try {
      const s = JSON.parse(sessionStorage.getItem('iux-sent') || 'null');
      if (s && Date.now() - s.at < 180000) {
        const hit = [...replies].reverse().find(r => !r.inline && r.text.includes(s.t.slice(0, 40)));
        if (hit) { me = hit.name.toLowerCase(); try { localStorage.setItem('iux-me', hit.name); } catch {} }
      }
      sessionStorage.removeItem('iux-sent');
    } catch {}

    /* talking to the site's real reply form */
    const area = () => edBox.parentElement.querySelector('textarea') || document.querySelector('form textarea');
    const setEditor = html => {
      const ta = area(), $ = window.jQuery;
      try { if ($ && ta && $.fn?.summernote) $(ta).summernote('code', html); } catch {}
      try { if (window.tinymce?.get) { const ed = window.tinymce.get(ta?.id) || window.tinymce.activeEditor; ed?.setContent(html); ed?.save(); } } catch {}
      if (ta) { ta.value = html; ta.dispatchEvent(new Event('input', { bubbles: true })); ta.dispatchEvent(new Event('change', { bubbles: true })); }
    };
    const submitter = () => {
      const ta = area(), form = ta?.form || ta?.closest('form') || edBox.closest('form');
      if (!form) return null;
      const pick = form.querySelector('[type=submit]') || [...form.querySelectorAll('button, input[type=button], a.btn')]
        .find(b => !b.closest('.note-editor, .tox, .ck-editor') && /submit|post|send|reply|save/i.test((b.value || '') + b.textContent));
      return pick || { click: () => form.requestSubmit ? form.requestSubmit() : form.submit() };
    };

    /* the screen */
    const chatEl = el('div', { className: 'iux-chat' });
    const back = el('button', { type: 'button', className: 'iux-iconbtn' }, svg('back'));
    back.setAttribute('aria-label', 'Back'); back.onclick = () => history.back();
    const av = (name, cont) => {
      const a = el('span', { className: 'iux-av' + (cont ? ' ghost' : ''), textContent: cont ? '' : initial(name) });
      a.style.setProperty('--h', hue(name)); return a;
    };
    const head = el('div', { className: 'iux-chat-head' }, back, av(topic.name),
      el('div', { className: 'iux-chat-title' }, el('b', { textContent: topic.title || 'Forum discussion' }),
        el('small', { textContent: topic.name + ' · ' + replies.length + (replies.length === 1 ? ' reply' : ' replies') })));
    const acts = el('div', { className: 'iux-chat-acts' });
    const hint = x => (x.className + ' ' + x.id + ' ' + (x.getAttribute('onclick') || '') + ' ' + (x.title || '') + ' ' + (x.getAttribute('aria-label') || '')).toLowerCase();
    [...topic.root.querySelectorAll('a, button')]
      .filter(x => !x.closest('form, .note-editor') && !clean(x.textContent) && x.querySelector('svg, i, img, span')).slice(0, 3)
      .forEach((orig, i) => {
        const h = hint(orig);
        const kind = /dislike|down/.test(h) ? 'down' : /book|save|mark|fav/.test(h) ? 'bookmark' : /like|up|heart/.test(h) ? 'up' : ['up', 'down', 'bookmark'][i];
        const b = el('button', { type: 'button', className: 'iux-iconbtn small' }, svg(kind));
        b.setAttribute('aria-label', { up: 'Like', down: 'Dislike', bookmark: 'Bookmark' }[kind]);
        b.onclick = () => { orig.click(); b.classList.toggle('on'); };
        acts.append(b);
      });
    const menuBtn = el('button', { type: 'button', className: 'iux-iconbtn small' }, svg('more'));
    menuBtn.setAttribute('aria-label', 'More');
    const menu = el('div', { className: 'iux-menu' });
    const setClassic = on => { classic = on; root.classList.toggle('iux-classic', on); try { sessionStorage.setItem('iux-classic', on ? '1' : '0'); } catch {} menu.classList.remove('open'); };
    menu.append(
      el('button', { type: 'button', onclick: () => { menu.classList.remove('open'); poll(true); } }, svg('refresh'), 'Refresh'),
      el('button', { type: 'button', onclick: () => setClassic(true) }, svg('palette'), 'Classic view'));
    menuBtn.onclick = () => menu.classList.toggle('open');
    head.append(acts, menuBtn, menu);

    const scroller = el('div', { className: 'iux-chat-scroll' });
    const card = el('section', { className: 'iux-topic' });
    card.append(el('span', { className: 'iux-tag', textContent: /\?/.test(topic.title + topic.text) ? 'Question' : 'Topic' }),
      el('h2', { textContent: topic.title || 'Discussion' }));
    if (topic.html) { const t = el('div', { className: 'iux-text' }); t.innerHTML = topic.html; card.append(t); }
    card.append(el('small', { textContent: 'Asked by ' + topic.name + (topic.when ? ' · ' + topic.when : '') }));
    const thread = el('div', { className: 'iux-thread' });
    scroller.append(card, thread);

    /* composer */
    let target = null;
    const preview = el('div', { className: 'iux-replying' });
    const input = el('textarea', { rows: 1, placeholder: 'Write a reply' });
    input.setAttribute('aria-label', 'Write a reply');
    const send = el('button', { type: 'button', className: 'iux-send', disabled: true }, svg('send'));
    send.setAttribute('aria-label', 'Send reply');
    const quick = el('div', { className: 'iux-quick' });
    ['Thanks!', 'Same issue here', 'Any update?', "I'll check and tell you", 'Got it', 'Please share more details'].forEach(t => {
      const b = el('button', { type: 'button', textContent: t });
      b.onclick = () => { input.value = input.value ? input.value.replace(/\s*$/, ' ') + t : t; input.dispatchEvent(new Event('input')); input.focus(); };
      quick.append(b);
    });
    const composer = el('div', { className: 'iux-composer' }, preview, quick, el('div', { className: 'iux-cmp-row' }, input, send));
    const clearTarget = () => { target = null; preview.classList.remove('on'); preview.textContent = ''; };
    const replyTo = m => {
      target = { name: m.name, text: m.text.slice(0, 120) };
      preview.textContent = '';
      const x = el('button', { type: 'button', className: 'iux-iconbtn small' }, svg('close'));
      x.setAttribute('aria-label', 'Cancel reply'); x.onclick = clearTarget;
      preview.append(svg('reply'), el('span', {}, el('b', { textContent: target.name }), el('small', { textContent: target.text })), x);
      preview.classList.add('on'); input.focus();
    };
    window.__iuxChatBack = () => {
      if (menu.classList.contains('open')) { menu.classList.remove('open'); return true; }
      if (target) { clearTarget(); return true; }
      return false;
    };

    /* bubbles */
    let last = '';
    const bubble = (m, own, sending) => {
      const cont = last === m.name + '|' + !!own;
      last = m.name + '|' + !!own;
      const row = el('div', { className: 'iux-msg ' + (own ? 'out' : 'in') + (cont ? ' cont' : '') + (sending ? ' sending' : '') });
      row.style.setProperty('--h', hue(m.name));
      const b = el('div', { className: 'iux-bubble' });
      if (!own && !cont) b.append(el('span', { className: 'iux-who', textContent: m.name }));
      const body = el('div', { className: 'iux-text' }); body.innerHTML = m.html; b.append(body);
      const meta = el('div', { className: 'iux-meta' });
      meta.append(el('span', { textContent: sending ? 'Sending…' : m.when || '' }));
      if (!sending) { const rb = el('button', { type: 'button', className: 'iux-rb' }, svg('reply')); rb.setAttribute('aria-label', 'Reply to this message'); rb.onclick = () => replyTo(m); meta.append(rb); }
      b.append(meta);
      row.append(el('span', { className: 'iux-swipe' }, svg('reply')));
      if (!own) row.append(av(m.name, cont));
      row.append(b);
      let sx = 0, sy = 0, dx = 0, drag = false;
      row.addEventListener('touchstart', e => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; dx = 0; drag = true; }, { passive: true });
      row.addEventListener('touchmove', e => {
        if (!drag) return;
        const t = e.touches[0]; dx = t.clientX - sx;
        if (Math.abs(t.clientY - sy) > 24 && Math.abs(t.clientY - sy) > Math.abs(dx)) { drag = false; b.style.transform = ''; return; }
        if (dx > 0) { b.style.transform = 'translateX(' + Math.min(dx, 72) + 'px)'; row.classList.toggle('arm', dx > 56); }
      }, { passive: true });
      row.addEventListener('touchend', () => { if (drag && dx > 56 && !sending) replyTo(m); drag = false; b.style.transform = ''; row.classList.remove('arm'); });
      return row;
    };
    let mineTexts = [];
    try { mineTexts = JSON.parse(localStorage.getItem('iux-mine') || '[]'); } catch {}
    const isMine = m => (!!me && m.name.toLowerCase() === me) || mineTexts.some(t => t && (m.text === t || m.text.endsWith(t)));
    const toEnd = smooth => scroller.scrollTo({ top: scroller.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
    const add = (m, n) => { const r = bubble(m, isMine(m)); r.style.setProperty('--i', Math.min(n, 8)); thread.append(r); };
    replies.forEach((m, n) => add(m, n));
    if (!replies.length) thread.append(el('p', { className: 'iux-empty-chat', textContent: 'No replies yet. Be the first to answer.' }));

    /* sending */
    const compose = text => {
      const body = text.trim().split(/\n{2,}/).map(p => '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>').join('');
      return (target ? '<blockquote><b>' + esc(target.name) + '</b><br>' + esc(target.text) + '</blockquote>' : '') + body;
    };
    const fit = () => { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 132) + 'px'; send.disabled = !input.value.trim(); composer.classList.toggle('typed', !!input.value.trim()); };
    input.addEventListener('input', fit);
    input.addEventListener('focus', () => setTimeout(() => toEnd(true), 320));
    send.onclick = () => {
      const text = input.value.trim();
      if (!text) return;
      const go = submitter();
      if (!go) { toast('Could not find the reply form. Try Classic view.'); return; }
      const html = compose(text);
      setEditor(html);
      try { sessionStorage.setItem('iux-sent', JSON.stringify({ t: text, at: Date.now() })); mineTexts = [text, ...mineTexts].slice(0, 40); localStorage.setItem('iux-mine', JSON.stringify(mineTexts)); } catch {}
      thread.querySelector('.iux-empty-chat')?.remove();
      const mine = { name: me ? (replies.find(r => r.name.toLowerCase() === me)?.name || 'You') : 'You', html, text, when: '' };
      const row = bubble(mine, true, true); thread.append(row); toEnd(true);
      send.classList.add('sent'); setTimeout(() => send.classList.remove('sent'), 500);
      input.value = ''; clearTarget(); fit();
      go.click();
    };

    /* new replies appear on their own */
    let polling = false;
    async function poll(manual) {
      if (polling || (document.hidden && !manual) || classic) return;
      polling = true;
      try {
        const res = await fetch(location.href, { credentials: 'same-origin', cache: 'no-store' });
        const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
        const ex = extract(doc, doc.querySelector('.content-wrapper') || doc.body), list = [...(ex[0]?.inline || []), ...ex.slice(1)];
        if (list.length > replies.length) {
          const near = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 160;
          thread.querySelectorAll('.sending, .iux-empty-chat').forEach(n => n.remove());
          list.slice(replies.length).forEach((m, n) => { replies.push(m); add(m, n); });
          head.querySelector('small').textContent = topic.name + ' · ' + replies.length + (replies.length === 1 ? ' reply' : ' replies');
          if (near) toEnd(true); else toast('New reply');
        } else if (manual) toast('You are up to date');
      } catch { if (manual) toast('Could not refresh'); }
      polling = false;
    }
    setInterval(poll, 20000);

    const ret = el('button', { type: 'button', className: 'iux-chat-return' }, svg('chat'), 'Chat view');
    ret.onclick = () => setClassic(false);
    chatEl.append(head, scroller, composer);
    document.body.append(chatEl, ret);
    root.classList.add('iux-chatpage');
    root.classList.toggle('iux-classic', classic);
    fit();
    requestAnimationFrame(() => toEnd(false));
    setTimeout(() => toEnd(false), 350);
  }
  try { chat(); } catch (e) { document.querySelector('.iux-chat')?.remove(); root.classList.remove('iux-chatpage'); }

  /* ---------- course PDFs: a full-screen reader and a download button, even where the page hides them ---------- */
  /* ---------- the course page draws its PDF into #pdf-viewer: read it full screen, or save a copy ---------- */
  let fsHome = null;
  const viewerNode = () => document.querySelector('#pdf-viewer');
  const fsClose = () => {
    const v = viewerNode();
    if (!v || !v.classList.contains('iux-fs')) return false;
    v.classList.remove('iux-fs'); v.style.removeProperty('--z');
    v.querySelector('.iux-fsbar')?.remove();
    if (fsHome) { fsHome.replaceWith(v); fsHome = null; }
    document.documentElement.classList.remove('iux-fsmode');
    return true;
  };
  window.__iuxPdfBack = fsClose;
  const pageCanvases = () => [...(viewerNode()?.querySelectorAll('canvas') || [])].filter(c => c.width > 20 && c.height > 20);
  function pdfFromCanvases(cvs) {
    const enc = new TextEncoder(), parts = [], offs = []; let len = 0;
    const push = b => { const u = typeof b === 'string' ? enc.encode(b) : b; parts.push(u); len += u.length; };
    const obj = (n, body) => { offs[n] = len; push(n + ' 0 obj\n'); push(body); push('\nendobj\n'); };
    const imgs = cvs.map(c => {
      const t = document.createElement('canvas'); t.width = c.width; t.height = c.height;
      const g = t.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, t.width, t.height); g.drawImage(c, 0, 0);
      const bin = atob(t.toDataURL('image/jpeg', 0.92).split(',')[1]), u = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      return { u, w: t.width, h: t.height };
    });
    push('%PDF-1.4\n');
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, '<< /Type /Pages /Count ' + imgs.length + ' /Kids [' + imgs.map((_, i) => (3 + 3 * i) + ' 0 R').join(' ') + '] >>');
    imgs.forEach((im, i) => {
      const W = (im.w * 0.75).toFixed(2), H = (im.h * 0.75).toFixed(2), pg = 3 + 3 * i, ct = pg + 1, ig = pg + 2, cs = 'q ' + W + ' 0 0 ' + H + ' 0 0 cm /Im0 Do Q';
      obj(pg, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + W + ' ' + H + '] /Resources << /XObject << /Im0 ' + ig + ' 0 R >> >> /Contents ' + ct + ' 0 R >>');
      obj(ct, '<< /Length ' + cs.length + ' >>\nstream\n' + cs + '\nendstream');
      offs[ig] = len; push(ig + ' 0 obj\n');
      push('<< /Type /XObject /Subtype /Image /Width ' + im.w + ' /Height ' + im.h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + im.u.length + ' >>\nstream\n');
      push(im.u); push('\nendstream\nendobj\n');
    });
    const total = 3 + 3 * imgs.length, xr = len;
    let x = 'xref\n0 ' + total + '\n0000000000 65535 f \n';
    for (let i = 1; i < total; i++) x += String(offs[i]).padStart(10, '0') + ' 00000 n \n';
    push(x + 'trailer\n<< /Size ' + total + ' /Root 1 0 R >>\nstartxref\n' + xr + '\n%%EOF');
    const out = new Uint8Array(len); let p = 0; parts.forEach(b => { out.set(b, p); p += b.length; });
    return out;
  }
  function saveRenderedPdf(name) {
    const cv = pageCanvases();
    if (!cv.length) { toast('The pages are still loading. Try again in a moment.'); return; }
    toast('Preparing your PDF\u2026');
    setTimeout(() => {
      try {
        const bytes = pdfFromCanvases(cv), file = (name || 'Course notes').replace(/[\\/:*?"<>|]+/g, ' ').trim() + '.pdf';
        if (window.IulBridge) {
          let s = ''; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
          window.IulBridge.saveFile(btoa(s), file, 'application/pdf');
        } else {
          const a = el('a', { href: URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' })), download: file }); document.body.append(a); a.click(); a.remove();
        }
      } catch (e) { toast('Could not make the PDF'); }
    }, 60);
  }
  function openViewer(title) {
    const v = viewerNode();
    if (!v || v.classList.contains('iux-fs')) return;
    fsHome = document.createComment('pdf-viewer');
    v.replaceWith(fsHome); document.body.append(v);
    v.classList.add('iux-fs'); document.documentElement.classList.add('iux-fsmode');
    let z = 1;
    const label = el('span', { className: 'iux-fszoom', textContent: '100%' });
    const setZ = n => { z = Math.max(1, Math.min(4, n)); v.style.setProperty('--z', z); label.textContent = Math.round(z * 100) + '%'; };
    const mk = (ic, t, fn, cls) => { const b = el('button', { type: 'button', className: 'iux-iconbtn small ' + (cls || '') }, svg(ic)); b.setAttribute('aria-label', t); b.onclick = fn; return b; };
    const bar = el('div', { className: 'iux-fsbar' }, mk('back', 'Back', fsClose), el('b', { textContent: title || 'Course PDF' }),
      mk('close', 'Zoom out', () => setZ(z - 0.5), 'zo'), label, mk('upload', 'Zoom in', () => setZ(z + 0.5), 'zi'), mk('download', 'Download', () => saveRenderedPdf(title), 'on'));
    bar.querySelector('.zo').replaceChildren(el('b', { textContent: '\u2212' })); bar.querySelector('.zi').replaceChildren(el('b', { textContent: '+' }));
    v.prepend(bar); v.scrollTop = 0;
  }

  // the app also reports PDF files the page requests, which catches viewers whose address is not written in the page
  const extraPdf = new Map();
  window.__iuxPdf = u => {
    try { const x = new URL(u, location.href); x.hash = ''; if (!extraPdf.has(x.href)) { extraPdf.set(x.href, decodeURIComponent(x.pathname.split('/').pop() || 'Document').replace(/\.pdf$/i, '').replace(/[_+]+/g, ' ')); setTimeout(() => { try { pdfTools(); } catch {} }, 200); } } catch {}
  };
  function pdfTools() {
    const unit = /\/unit\.php$/.test(path) || /[?&]type=pdf/i.test(location.search);
    const found = new Map();
    const nameOf = u => { try { return decodeURIComponent(u.split('?')[0].split('/').pop() || 'Document').replace(/\.pdf$/i, '').replace(/[_+]+/g, ' '); } catch { return 'Document'; } };
    const take = (raw, kind) => {
      if (!raw || /^(about:|javascript:|data:|blob:)/i.test(raw)) return;
      try {
        let u = new URL(raw, location.href);
        for (const k of ['file', 'url', 'src', 'doc', 'pdf', 'document']) {
          const v = u.searchParams.get(k);
          if (v && /pdf|\//i.test(v)) { try { u = new URL(v, location.href); } catch {} break; }
        }
        u.hash = '';
        const h = u.href;
        if (!/^https?:/.test(h) || /youtube|youtu\.be|vimeo|\.(mp4|webm|png|jpe?g|gif|svg|css|js|ico)(\?|$)/i.test(h)) return;
        if (/\.pdf(\?|$)/i.test(h) || (unit && kind === 'frame')) found.set(h, nameOf(h));
      } catch {}
    };
    const frames = [...document.querySelectorAll('iframe, embed, object')].filter(n => !n.closest('.iux-vdialog, .modal'));
    frames.forEach(n => take(n.getAttribute('src') || n.getAttribute('data'), 'frame'));
    document.querySelectorAll('a[href]').forEach(a => { if (/\.pdf(\?|$)/i.test(a.getAttribute('href') || '')) take(a.getAttribute('href'), 'link'); });
    if (unit) (document.documentElement.innerHTML.match(/(?:https?:)?\/\/[^"'\s)<>\\]+\.pdf(?:\?[^"'\s)<>\\]*)?|["'][\w\-.\/%]+\.pdf(?:\?[^"']*)?["']/gi) || []).forEach(m => take(m.replace(/^["']|["']$/g, ''), 'text'));
    const hasFrame = frames.some(n => /pdf|view|doc|file/i.test(n.getAttribute('src') || n.getAttribute('data') || ''));
    extraPdf.forEach((n, u) => found.set(u, n));
    const viewer = viewerNode();
    if (!(found.size && (unit || hasFrame || extraPdf.size)) && !viewer) return;
    const key = [...found.keys()].join('|') + (viewer ? '|viewer' : ''), old = document.querySelector('.iux-pdfcard');
    if (old && old.dataset.key === key) return;
    const docTitle = tc(clean(document.querySelector('.card-title, h4')?.textContent || document.title).replace(/^.*?-\s*/, ''));
    if (old && old.dataset.key === key) return;
    old?.remove();
    const openPdf = (u, n) => { if (window.__iulapp) location.href = 'iulapp://pdf?u=' + encodeURIComponent(u) + '&n=' + encodeURIComponent(n + '.pdf'); else window.open(u, '_blank'); };
    const savePdf = (u, n) => {
      if (window.__iulapp) { location.href = 'iulapp://download?u=' + encodeURIComponent(u) + '&n=' + encodeURIComponent(n + '.pdf'); return; }
      const a = el('a', { href: u, download: n + '.pdf', target: '_blank', rel: 'noopener' }); document.body.append(a); a.click(); a.remove();
    };
    const card = el('section', { className: 'iux-pdfcard' });
    card.dataset.key = key;
    card.append(el('div', { className: 'iux-pdfhead' }, el('i', {}, svg('doc')), el('span', {}, el('b', { textContent: found.size > 1 ? 'Course PDFs' : 'Course PDF' }), el('small', { textContent: 'Read it full screen or keep a copy' }))));
    if (viewer && !found.size) {
      const row = el('div', { className: 'iux-pdfrow' }, el('div', { className: 'iux-actions' }, btn('fill', 'fullscreen', 'Full screen', null), btn('tonal', 'download', 'Download', null)));
      const [fs0, dl0] = row.querySelectorAll('button');
      fs0.onclick = () => openViewer(docTitle); dl0.onclick = () => saveRenderedPdf(docTitle);
      card.append(row);
    }
    [...found].slice(0, 5).forEach(([u, n]) => {
      const row = el('div', { className: 'iux-pdfrow' }, found.size > 1 ? el('b', { textContent: tc(n) }) : null,
        el('div', { className: 'iux-actions' }, btn('fill', 'fullscreen', 'Full screen', null), btn('tonal', 'download', 'Download', null)));
      const [fs, dl] = row.querySelectorAll('button');
      fs.onclick = () => openPdf(u, n); dl.onclick = () => savePdf(u, n);
      card.append(row);
    });
    if (viewer && found.size) {
      const alt2 = btn('tonal wide', 'openin', 'Read it full screen right here', null);
      alt2.onclick = () => openViewer(docTitle);
      card.append(alt2);
    }
    const f0 = frames.find(n => /pdf|view|doc|file/i.test(n.getAttribute('src') || n.getAttribute('data') || ''));
    if (f0 && f0.requestFullscreen) {
      const alt = btn('tonal wide', 'openin', 'Full screen in the page viewer', null);
      alt.onclick = () => { f0.setAttribute('allowfullscreen', ''); f0.requestFullscreen().catch(() => toast('This page does not allow that. Use Full screen above.')); };
      card.append(alt);
    }
    (document.querySelector('.content-body') || document.querySelector('.content-wrapper') || document.body).prepend(card);
  }
  const btn = (cls, ic, text, href) => {
    const a = el(href ? 'a' : 'button', href ? { href, className: 'iux-btn2 ' + cls } : { type: 'button', className: 'iux-btn2 ' + cls });
    a.append(svg(ic), el('span', { textContent: text })); return a;
  };
  const tc = t => (t || '').toLowerCase().replace(/(^|[\s(\-\/])([a-z])/g, (m, a, b) => a + b.toUpperCase());
  if (portal) { try { pdfTools(); } catch {} setTimeout(() => { try { pdfTools(); } catch {} }, 1500); }

  /* ---------- compose pages (add blog, new discussion) ---------- */
  if (portal && !document.querySelector('.iux-chat')) {
    const ed = document.querySelector('.note-editor, .tox-tinymce, .ck-editor');
    const f = ed?.closest('form');
    if (ed && f) {
      root.classList.add('iux-compose'); f.classList.add('iux-cform');
      f.closest('.card')?.classList.add('iux-flat');
      f.querySelectorAll('input[type=text]').forEach(i => { if (!i.placeholder) i.placeholder = clean([...(i.labels || [])].map(l => l.textContent).join(' ')) || 'Title'; });
      f.querySelectorAll('[type=submit], button:not([type=button])').forEach(b => b.classList.add('iux-send-pill'));
      if (!f.querySelector('.iux-cform-head')) f.prepend(el('div', { className: 'iux-cform-head' }, svg('edit'), el('span', { textContent: lms ? 'Your notes stay on this unit' : 'Write something helpful for your classmates' })));
    }
  }

  /* ---------- any other site page gets a browser-style top bar: back, address, more ---------- */
  if (!portal && !hasLogin && !root.classList.contains('iux-auth') && !document.querySelector('meta[name=iux-offline]')) {
    root.classList.add('iux-site');
    const goBack = el('button', { type: 'button', className: 'iux-iconbtn' }, svg('back'));
    goBack.setAttribute('aria-label', 'Back');
    goBack.onclick = () => { if (history.length > 1) history.back(); else location.href = '/student-ad/dashboard.php'; };
    const addr = el('button', { type: 'button', className: 'iux-addr' }, el('b', { textContent: clean(document.title) || location.hostname }),
      el('small', {}, svg('lock'), el('span', { textContent: location.host + location.pathname })));
    const copyLink = async () => { try { await navigator.clipboard.writeText(location.href); toast('Link copied'); } catch { toast('Could not copy'); } };
    addr.onclick = copyLink;
    const more = el('button', { type: 'button', className: 'iux-iconbtn' }, svg('more'));
    more.setAttribute('aria-label', 'More');
    const menu = el('div', { className: 'iux-menu' });
    const item = (ic, t, fn) => { const b = el('button', { type: 'button' }, svg(ic), t); b.onclick = () => { menu.classList.remove('open'); fn(); }; return b; };
    menu.append(item('refresh', 'Reload', () => location.reload()), item('copy', 'Copy link', copyLink),
      item('openin', 'Open in browser', () => { if (window.__iulapp) location.href = 'iulapp://open?u=' + encodeURIComponent(location.href); else window.open(location.href, '_blank'); }),
      item('home', 'Student portal', () => { location.href = '/student-ad/dashboard.php'; }));
    more.onclick = e => { e.stopPropagation(); menu.classList.toggle('open'); };
    document.addEventListener('click', () => menu.classList.remove('open'));
    window.__iuxChatBack = () => { if (menu.classList.contains('open')) { menu.classList.remove('open'); return true; } return false; };
    const bar = el('div', { className: 'iux-top iux-browser' }, goBack, addr, themeBtn(), more, menu);
    document.body.prepend(bar);
    addEventListener('scroll', () => bar.classList.toggle('scrolled', scrollY > 4), { passive: true });
  }

  /* ---------- notices ---------- */
  if (path.endsWith('all-notification.php')) {
    main?.classList.add('iux-notices');
    main?.querySelectorAll('tbody tr').forEach(row => {
      const link = row.querySelector('a[href]'), when = row.querySelector('p');
      if (!link) return;
      const [kind, ...rest] = [...link.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).filter(Boolean);
      if (!rest.length) return;
      const card = el('a', { className: 'iux-note', href: link.getAttribute('href') });
      const text = el('span', {});
      const by = kind.replace(/^New (Forum Discussion|Blog) added by\s*/i, '');
      text.append(el('b', { textContent: rest.join(' ') }), el('small', { textContent: by + (when ? ' · ' + when.textContent.trim() : '') }));
      card.append(el('i', {}, svg(/blog/i.test(kind) ? 'edit' : 'forum')), text);
      const cell = el('td', {}); cell.append(card); row.replaceChildren(cell);
    });
    const field = el('label', { className: 'iux-searchbox' }, svg('search'));
    const search = el('input', { type: 'search', placeholder: 'Search notices' });
    search.setAttribute('aria-label', 'Search notices');
    field.append(search);
    main?.prepend(field);
    search.oninput = () => {
      try { sessionStorage.setItem('iux-nq', search.value); } catch {}
      main.querySelectorAll('tbody tr, li.list-group-item').forEach(r =>
        r.classList.toggle('iux-hide', !r.textContent.toLowerCase().includes(search.value.toLowerCase())));
    };
    try { const q = sessionStorage.getItem('iux-nq'); if (q) { search.value = q; search.oninput(); } } catch {}
  }


  /* ---------- polish: leftovers from the old site design on portal pages ---------- */
  function polishPortal() {
    const ours = n => { const c = n.closest('.iux-gone, .iux-head, [class*="iux-"]'); return !!c && c !== document.documentElement && c !== document.body; };
    const area = document.querySelector('.content-wrapper') || document.querySelector('.content-body') || document.body;
    // old letterhead (logos, "UGC Entitled Online Program", "Center for Distance & Online Education")
    area.querySelectorAll('.logo-header, div[style*="color:green"][style*="font-size:1.7em"]').forEach(n => n.classList.add('iux-gone'));
    area.querySelectorAll('table, div, p, center').forEach(n => {
      if (ours(n)) return;
      const t = clean(n.textContent);
      if (t.length < 90 && /^(UGC Entitled Online Programs?\s*)?Center for Distance (&|and) Online Education$/i.test(t) && n.querySelectorAll('input, button, form').length === 0) n.classList.add('iux-gone');
    });
    // the page already has a title bar: drop a repeated page heading
    const head = document.querySelector('.iux-head b');
    const words = x => new Set((clean(x).toLowerCase().match(/[a-z]{3,}/g) || []).map(w => w.replace(/s$/, '')));
    if (head) {
      const tw = words(head.textContent);
      const first = [...area.querySelectorAll('h1, h2, h3, h4, h5, h6')].find(h => !ours(h) && !h.closest('.modal, .card-header') && clean(h.textContent));
      if (first && tw.size) {
        const hw = words(first.textContent);
        const sub = (a, b) => [...a].every(w => b.has(w));
        const body1 = [...area.querySelectorAll('.card, table, form')].find(n => !ours(n) && !n.closest('.menu, aside'));
        const before = !body1 || !!(first.compareDocumentPosition(body1) & Node.DOCUMENT_POSITION_FOLLOWING);
        if (hw.size && hw.size <= 6 && before && (sub(hw, tw) || sub(tw, hw))) first.classList.add('iux-gone');
      }
    }
    // plain pages without a content wrapper (ID card, fee receipt print)
    if (!document.querySelector('.content-wrapper')) {
      const card = document.querySelector('body > .card');
      if (card) { card.classList.add('iux-idcard'); document.body.classList.add('iux-plain'); }
      const box = document.querySelector('.BigBox');
      if (box) {
        document.body.classList.add('iux-plain');
        const wrap = el('div', { className: 'iux-receipt' });
        box.before(wrap); wrap.append(box);
        const fit = () => { box.style.zoom = ''; const w = box.scrollWidth, avail = wrap.clientWidth; if (w > avail && avail > 0) box.style.zoom = (avail / w).toFixed(3); };
        fit(); addEventListener('resize', fit); setTimeout(fit, 400);
      }
      if (document.querySelector('.success-card')) document.body.classList.add('iux-plain');
    }
    // undertaking dialog: lock page scroll while it is open
    const over = document.querySelector('.undertaking-overlay');
    if (over) new MutationObserver(() => document.body.classList.toggle('iux-noscroll', getComputedStyle(over).display !== 'none')).observe(over, { attributes: true, attributeFilter: ['style', 'class'] });
  }
  if (portal) { try { polishPortal(); } catch {} }

  /* simple data tables become one card per row */
  function stackTables() {
    document.querySelectorAll('.iux-portal .content-wrapper table').forEach(t => {
      if (t.closest('.iux-notices') || t.querySelector('[colspan], [rowspan], table')) return;
      const names = [...(t.querySelector('tr')?.querySelectorAll('th') || [])].map(h => h.textContent.trim());
      if (names.length < 2 || names.length > 10) return;
      t.classList.add('iux-stack');
      t.querySelectorAll('tr').forEach(r => {
        const cells = r.querySelectorAll(':scope > td');
        if (!cells.length) r.classList.add('iux-th');
        cells.forEach((c, i) => c.dataset.label = names[i] || '');
      });
    });
  }

  wrapTables();
  stackTables();
  document.querySelectorAll('.iux-home section, .iux-note, .mycard, .iux-post, .iux-tile').forEach((n, i) => n.style.setProperty('--i', Math.min(i, 10)));
  new MutationObserver(() => { wrapTables(); stackTables(); findDrawer(); queueFix(); }).observe(document.body, { childList: true, subtree: true });
  new MutationObserver(queueFix).observe(document.body, { attributes: true, subtree: true, attributeFilter: ['class', 'style', 'disabled'] });
  setInterval(fixContrast, 1000);

  // the native bars follow the page's colour, also when the keyboard opens or the phone changes theme
  ['focusin', 'focusout'].forEach(n => document.addEventListener(n, () => setTimeout(() => syncBars(true), 250)));
  try { visualViewport.addEventListener('resize', () => setTimeout(() => syncBars(true), 200)); } catch {}
  addEventListener('pageshow', () => syncBars(true));
  setTimeout(() => syncBars(true), 300);

  // a thin coloured strip at the very top of the course pages is not part of the content: hide it
  const killTopBars = () => {
    if (!/\/lms-ad/.test(path)) return;
    document.querySelectorAll('body *').forEach(n => {
      if (n.closest('[class*="iux-"], .modal') || /^(SCRIPT|STYLE|HTML|BODY)$/.test(n.tagName)) return;
      const cs = getComputedStyle(n);
      if (!/fixed|absolute|sticky/.test(cs.position) || cs.display === 'none') return;
      const r = n.getBoundingClientRect();
      if (r.top <= 2 && r.height > 0 && r.height <= 14 && r.width >= innerWidth * 0.8 && !n.querySelector('input, a, button')) n.style.setProperty('display', 'none', 'important');
    });
  };
  [400, 1500, 4000].forEach(t => setTimeout(killTopBars, t));

  // Signals that the page is fully styled and can be shown.
  setTimeout(() => { root.classList.add('iux-ready'); window.__iuxReady = 1; }, 60);
})();
