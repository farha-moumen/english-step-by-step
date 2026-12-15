/* ENGLISH STEP BY STEP — audio player.
   Every clip lives with the site and is named by a hash of the exact text it says,
   so a clip can never play for a different word. The manifest is a small JSON file
   loaded once; a clip is fetched only when it is played, and the browser caches it. */
(function () {
  let manifest = null;
  let loading = false;
  let waiting = [];
  let current = null;
  let currentBtn = null;
  const BUILD = '1';

  function fnv1a(s) {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i) & 0xff;
      h = (h * 0x01000193) >>> 0;
      h ^= (s.charCodeAt(i) >> 8) & 0xff;
      h = (h * 0x01000193) >>> 0;
    }
    return ('0000000' + h.toString(16)).slice(-8);
  }
  /* UTF-8 aware hash, identical to the build script */
  function hash(text) {
    const bytes = new TextEncoder().encode(text);
    let h = 0x811c9dc5;
    for (let i = 0; i < bytes.length; i++) {
      h ^= bytes[i];
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return ('0000000' + h.toString(16)).slice(-8);
  }

  function loadManifest(cb) {
    if (manifest) { cb(manifest); return; }
    waiting.push(cb);
    if (loading) return;
    loading = true;
    fetch('./audio/manifest.json').then((r) => r.json()).then((m) => {
      manifest = m; loading = false;
      waiting.forEach((f) => f(m)); waiting = [];
    }).catch(() => {
      manifest = {}; loading = false;
      waiting.forEach((f) => f(manifest)); waiting = [];
    });
  }

  function setBtn(btn, on) {
    if (!btn) return;
    btn.classList.toggle('playing', !!on);
    const use = btn.querySelector('use');
    if (use) use.setAttribute('href', on ? '#i-stop' : '#i-play');
  }

  function stop() {
    if (current) { try { current.pause(); current.currentTime = 0; } catch (e) {} current = null; }
    if (currentBtn) { setBtn(currentBtn, false); currentBtn = null; }
    document.querySelectorAll('.abtn.playing').forEach((b) => setBtn(b, false));
  }

  function play(text, opts) {
    opts = opts || {};
    const t = String(text == null ? '' : text).trim();
    if (!t) return;
    loadManifest((m) => {
      const key = hash(t);
      const file = m[key];
      if (!file) {
        if (window.ESS && window.ESS.toast) window.ESS.toast('لا يوجد تسجيل لهذه العبارة');
        setBtn(opts.btn, false);
        return;
      }
      stop();
      const a = new Audio(file + '?v=' + (m.build || BUILD));
      current = a;
      currentBtn = opts.btn || null;
      a.playbackRate = Math.max(0.5, Math.min(1.25, opts.rate || 1));
      setBtn(currentBtn, true);
      a.onended = () => { setBtn(currentBtn, false); current = null; if (opts.onend) opts.onend(); };
      a.onerror = () => { setBtn(currentBtn, false); current = null; if (window.ESS.toast) window.ESS.toast('تعذر تشغيل التسجيل'); };
      a.play().catch(() => { setBtn(currentBtn, false); current = null; });
    });
  }

  function toggle(text, btn, rate) {
    if (btn && btn.classList.contains('playing')) { stop(); return; }
    play(text, { btn: btn, rate: rate });
  }

  function preload() { loadManifest(() => {}); }

  function status() {
    if (!manifest) return { ready: false };
    const n = Object.keys(manifest).filter((k) => k !== 'build').length;
    return { ready: true, clips: n };
  }

  /* delegated: any element with data-say plays its text */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-say]');
    if (!el) return;
    e.preventDefault();
    const rate = parseFloat(el.getAttribute('data-rate') || '1');
    toggle(el.getAttribute('data-say'), el, rate);
  });

  window.ESS = window.ESS || {};
  window.ESS.audio = { play, stop, toggle, preload, status, hash, fnv1a };
})();
