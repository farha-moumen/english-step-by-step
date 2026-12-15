# -*- coding: utf-8 -*-
"""Make the name prompt impossible to miss and stop returning visitors getting an old build."""
import io, os, re
os.chdir(os.path.expanduser('~/ess'))
VER = '1.4.0'

# ---------- 1) index.html: version every local asset so a fresh HTML always pulls fresh JS ----------
p = 'index.html'
s = io.open(p, encoding='utf-8').read()
s = re.sub(r'(\./assets/[a-z0-9]+\.(?:js|css))(")', r'\1?v=' + VER + r'\2', s)
s = re.sub(r'(\./manifest\.webmanifest)(")', r'\1?v=' + VER + r'\2', s)
io.open(p, 'w', encoding='utf-8').write(s)
print('index versioned')

# ---------- 2) service worker: never hand a navigation an old page ----------
p = 'sw.js'
s = io.open(p, encoding='utf-8').read()
s = re.sub(r"const VERSION = 'ess-shell-v[0-9.]+';", "const VERSION = 'ess-shell-v" + VER + "';", s)
if "cache: 'no-store'" not in s:
    s = s.replace("""  // app shell and data: network first (so updates land), fall back to the cache offline
  e.respondWith(
    fetch(req).then((res) => {""",
"""  // app shell and data: network first with no HTTP cache (so a returning learner gets the new
  // build at once), fall back to the cache when offline
  const isPage = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('index.html');
  e.respondWith(
    fetch(req, isPage ? { cache: 'no-store' } : {}).then((res) => {""")
io.open(p, 'w', encoding='utf-8').write(s)
print('sw patched')

# ---------- 3) app: version stamp, update check, name banner ----------
p = 'assets/app.js'
s = io.open(p, encoding='utf-8').read()
if 'APP_VERSION' not in s:
    s = s.replace("  const DATA_FILES = {", "  const APP_VERSION = '" + VER + "';\n\n  const DATA_FILES = {")
    s = s.replace("""    markNav(hash);""",
"""    if (!window.ESS.profile.name()) {
      const b = document.createElement('div');
      b.className = 'wrap';
      b.innerHTML = '<div class="note warn" style="display:flex;gap:10px;align-items:center;margin-bottom:12px">' +
        '<span style="flex:1">اكتبي اسمك أو اللقب اللي تحبي نناديك بيه، وهيظهر في التشجيع.</span>' +
        '<button class="btn btn-primary btn-sm" type="button" id="askNameBanner">أضيفي اسمك</button></div>';
      view.insertBefore(b, view.firstChild);
      const btn = b.querySelector('#askNameBanner');
      if (btn) btn.addEventListener('click', () => window.ESS.profile.askName(true));
    }
    markNav(hash);""")
    s = s.replace("  window.ESS.render = render;", "  window.ESS.render = render;\n  window.ESS.version = APP_VERSION;")
    io.open(p, 'w', encoding='utf-8').write(s)
    print('app patched')

# ---------- 4) about page: version + force update ----------
p = 'assets/views3.js'
s = io.open(p, encoding='utf-8').read()
if 'checkUpdate' not in s:
    s = s.replace("""      '<div class="card mb"><h3 style="margin-top:0">لا إعلانات ولا تتبّع</h3>' +""",
"""      '<div class="card mb"><h3 style="margin-top:0">الإصدار والتحديث</h3>' +
        '<p class="card-sub">إصدار الموقع على جهازك: <b id="appVer"></b></p>' +
        '<div class="btn-row"><button class="btn btn-ghost btn-sm" type="button" id="checkUpdate">تحقّق من وجود تحديث</button></div>' +
        '<p class="card-sub mt" id="updateMsg"></p></div>' +
      '<div class="card mb"><h3 style="margin-top:0">لا إعلانات ولا تتبّع</h3>' +""")
    s = s.replace("    window.ESS.offline.mount(host);",
"""    window.ESS.offline.mount(host);
    const verEl = host.querySelector('#appVer');
    if (verEl) verEl.textContent = window.ESS.version || '—';
    const cu = host.querySelector('#checkUpdate');
    if (cu) cu.addEventListener('click', async () => {
      const msg = host.querySelector('#updateMsg');
      msg.textContent = 'جارٍ التحقق…';
      try {
        if ('serviceWorker' in navigator) {
          const regs = await navigator.serviceWorker.getRegistrations();
          for (const r of regs) { try { await r.update(); } catch (e) {} }
        }
        if ('caches' in window) {
          const keys = await caches.keys();
          for (const k of keys) { if (k !== 'ess-media-v1') await caches.delete(k); }
        }
        msg.textContent = 'تم التحقق. إن ظهرت نسخة أحدث فستصل بعد إعادة التحميل.';
        setTimeout(() => location.reload(), 700);
      } catch (e) { msg.textContent = 'تعذر التحقق الآن.'; }
    });""")
    io.open(p, 'w', encoding='utf-8').write(s)
    print('about patched')
print('done')
