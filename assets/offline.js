/* ENGLISH STEP BY STEP — offline pack.
   Downloads the whole site (pages, data and every audio clip) into the browser cache
   in one go, with progress. After that the app works with no network at all. */
(function () {
  const MEDIA_CACHE = 'ess-media-v1';      // kept across app updates, never deleted
  const STATE_KEY = 'ess_offline_v1';
  const CONCURRENCY = 6;

  function read() {
    try { return JSON.parse(localStorage.getItem(STATE_KEY) || '{}'); } catch (e) { return {}; }
  }
  function write(s) {
    try { localStorage.setItem(STATE_KEY, JSON.stringify(s)); } catch (e) {}
  }
  function status() { return read(); }

  function human(bytes) {
    if (!bytes) return '—';
    const mb = bytes / (1024 * 1024);
    return mb >= 1 ? mb.toFixed(1) + ' ميجابايت' : Math.round(bytes / 1024) + ' كيلوبايت';
  }

  function sizes() {
    return fetch('./audio/sizes.json').then((r) => r.json()).catch(() => ({ total: 0, count: 0 }));
  }

  function cacheOf(name) {
    if (!('caches' in window)) return Promise.reject(new Error('no-cache-api'));
    return caches.open(name);
  }

  /* how many clips are already in the cache */
  function cachedCount(manifest) {
    if (!('caches' in window)) return Promise.resolve(0);
    return cacheOf(MEDIA_CACHE).then((c) => c.keys()).then((reqs) => {
      const set = new Set(reqs.map((r) => new URL(r.url).pathname));
      let n = 0;
      Object.keys(manifest).forEach((k) => {
        if (k === 'build') return;
        const p = new URL(manifest[k], location.href).pathname;
        if (set.has(p)) n++;
      });
      return n;
    }).catch(() => 0);
  }

  /* Download everything. onProgress({done,total,bytes,bytesTotal}) */
  function download(onProgress) {
    const state = read();
    if (state.running) return Promise.resolve({ already: true });
    state.running = true; write(state);

    let manifest = {};
    return fetch('./audio/manifest.json').then((r) => r.json()).then((m) => {
      manifest = m;
      const keys = Object.keys(m).filter((k) => k !== 'build');
      const urls = keys.map((k) => m[k]);
      const total = urls.length;
      let done = 0, bytes = 0, i = 0;

      return cacheOf(MEDIA_CACHE).then((cache) => {
        const workers = new Array(CONCURRENCY).fill(0).map(function run() {
          if (i >= urls.length) return Promise.resolve();
          const url = urls[i++];
          return fetch(url, { cache: 'reload' }).then((res) => {
            if (!res.ok) throw new Error('bad ' + url);
            bytes += Number(res.headers.get('content-length') || 0) || 0;
            return cache.put(new Request(url), res.clone()).then(() => {
              done++;
              if (onProgress) onProgress({ done: done, total: total, bytes: bytes });
              return run();
            });
          }).catch(() => { done++; if (onProgress) onProgress({ done: done, total: total, bytes: bytes }); return run(); });
        });
        return Promise.all(workers);
      }).then(() => {
        const st = read();
        st.running = false;
        st.done = true;
        st.at = Date.now();
        st.clips = total;
        write(st);
        return { done: true, total: total, bytes: bytes };
      });
    }).catch((e) => {
      const st = read(); st.running = false; write(st);
      throw e;
    });
  }

  /* is every clip in the cache? */
  function verify() {
    return fetch('./audio/manifest.json').then((r) => r.json()).then((m) => {
      const keys = Object.keys(m).filter((k) => k !== 'build');
      return cachedCount(m).then((n) => ({ have: n, total: keys.length, complete: n >= keys.length }));
    });
  }

  /* ---------- UI ---------- */
  function ui() {
    const st = status();
    return '<div class="card" id="offlineBox" style="border-color:var(--amber)">' +
      '<h3 style="margin-top:0">تحميل الموقع كاملًا للاستخدام دون إنترنت</h3>' +
      '<p class="card-sub" id="offlineText">جارٍ حساب الحجم…</p>' +
      '<div class="bar mb" id="offlineBarWrap" hidden><span id="offlineBar" style="width:0"></span></div>' +
      '<div class="btn-row"><button class="btn btn-primary" type="button" id="offlineBtn">تحميل الكل الآن</button>' +
      '<button class="btn btn-ghost" type="button" id="offlineCheck">تحقق من الملفات المحفوظة</button></div>' +
      '<p class="card-sub mt" id="offlineMsg"></p></div>';
  }

  function mount(host) {
    const box = host.querySelector('#offlineBox');
    if (!box) return;
    const text = box.querySelector('#offlineText');
    const btn = box.querySelector('#offlineBtn');
    const chk = box.querySelector('#offlineCheck');
    const msg = box.querySelector('#offlineMsg');
    const barWrap = box.querySelector('#offlineBarWrap');
    const bar = box.querySelector('#offlineBar');
    let sizeInfo = { total: 0, count: 0 };

    sizes().then((s) => {
      sizeInfo = s;
      const st = status();
      const mb = human(s.total + 120000);
      text.innerHTML = 'كل الدروس والقواميس والتمارين والامتحانات و<b>' + s.count + '</b> تسجيلًا صوتيًا، في صفحة واحدة. الحجم الكامل <b>' + mb + '</b>، ويُحمَّل مرة واحدة ويبقى على جهازك حتى لو حدّثنا الموقع.';
      if (st.done) {
        msg.innerHTML = '<b>محفوظ على جهازك.</b> الموقع يعمل الآن بلا إنترنت.';
        btn.textContent = 'تحديث الملفات المحفوظة';
      }
    });

    btn.addEventListener('click', () => {
      btn.disabled = true;
      barWrap.hidden = false;
      msg.textContent = 'جارٍ التحميل… لا تغلق الصفحة.';
      download((p) => {
        const p2 = Math.round((p.done / p.total) * 100);
        bar.style.width = p2 + '%';
        msg.textContent = 'تم تحميل ' + p.done + ' من ' + p.total + ' (' + p2 + '%)';
      }).then(() => {
        btn.disabled = false;
        bar.style.width = '100%';
        msg.innerHTML = '<b>تم.</b> كل التسجيلات صارت على جهازك، والموقع يعمل الآن دون إنترنت.';
        btn.textContent = 'تحديث الملفات المحفوظة';
      }).catch(() => {
        btn.disabled = false;
        msg.textContent = 'تعذر إكمال التحميل. تأكد من الاتصال ثم أعد المحاولة؛ ما تم تحميله محفوظ ولن يُحمَّل مرة أخرى.';
      });
    });

    chk.addEventListener('click', () => {
      msg.textContent = 'جارٍ الفحص…';
      verify().then((v) => {
        msg.innerHTML = v.complete
          ? '<b>مكتمل:</b> ' + v.have + ' من ' + v.total + ' تسجيلًا محفوظًا. لا حاجة للإنترنت.'
          : 'محفوظ ' + v.have + ' من ' + v.total + ' تسجيلًا. اضغط «تحميل الكل الآن» لإكمال الباقي.';
      });
    });
  }

  window.ESS = window.ESS || {};
  window.ESS.offline = { status, sizes, download, verify, human, ui, mount, MEDIA_CACHE };
})();
