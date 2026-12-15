/* ENGLISH STEP BY STEP — boot, router, navigation */
(function () {
  const U = window.ESS.ui, S = window.ESS.store, A = window.ESS.audio;
  const $ = U.$, $$ = U.$$, icon = U.icon, esc = U.esc;
  const view = $('#view');

  const APP_VERSION = '1.4.0';

  const DATA_FILES = {
    levels: './assets/data/levels.json',
    alphabet: './assets/data/alphabet.json',
    phonics: './assets/data/phonics.json',
    vocab: './assets/data/vocab.json',
    reading: './assets/data/reading.json',
    dialogues: './assets/data/dialogues.json',
    exams: './assets/data/exams.json',
    talk: './assets/data/talk.json'
  };

  const NAV = [
    ['#/', 'الرئيسية', 'home'],
    ['#/letters', 'الحروف', 'grid'],
    ['#/lessons', 'الدروس', 'book'],
    ['#/dictionary', 'القاموس', 'cards'],
    ['#/reading', 'القراءة', 'head'],
    ['#/tests', 'الاختبارات', 'medal'],
    ['#/progress', 'إنجازاتي', 'chart'],
    ['#/about', 'عن الموقع', 'info']
  ];
  const TABS = [
    ['#/', 'الرئيسية', 'home'],
    ['#/letters', 'الحروف', 'grid'],
    ['#/dictionary', 'القاموس', 'cards'],
    ['#/tests', 'الاختبارات', 'medal'],
    ['#/progress', 'إنجازاتي', 'chart']
  ];

  function loadData() {
    const names = Object.keys(DATA_FILES);
    return Promise.all(names.map((n) => fetch(DATA_FILES[n]).then((r) => r.json()))).then((arr) => {
      const data = {};
      names.forEach((n, i) => { data[n] = arr[i]; });
      window.ESS.data = data;
    });
  }

  /* ---------- theme ---------- */
  function applyTheme() {
    const t = S.state().theme;
    const dark = t === 'dark' || (t === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    const btn = $('#themeBtn');
    if (btn) btn.innerHTML = icon(dark ? 'sun' : 'moon');
    $$('meta[name="theme-color"]').forEach((m) => m.remove());
    const meta = document.createElement('meta');
    meta.name = 'theme-color';
    meta.content = dark ? '#0E1621' : '#185FA5';
    document.head.appendChild(meta);
  }
  function toggleTheme() {
    const cur = document.documentElement.getAttribute('data-theme');
    S.setTheme(cur === 'dark' ? 'light' : 'dark');
    applyTheme();
    U.toast(cur === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي');
  }

  /* ---------- navigation ---------- */
  function buildNav() {
    $('#mainnav').innerHTML = NAV.map(([h, t]) => '<a href="' + h + '">' + esc(t) + '</a>').join('');
    $('#tabbar').innerHTML = TABS.map(([h, t, ic]) => '<a href="' + h + '">' + icon(ic) + '<span>' + esc(t) + '</span></a>').join('');
    $('#footLinks').innerHTML = NAV.map(([h, t]) => '<li><a href="' + h + '">' + esc(t) + '</a></li>').join('') +
      '<li><a href="#/plan">خطتي التعليمية</a></li><li><a href="#/favorites">المفضلة</a></li>' +
      '<li><a href="#/listening">الاستماع</a></li><li><a href="#/writing">الكتابة</a></li><li><a href="#/shadowing">الترديد</a></li><li><a href="#/talk">تدريب المحادثة</a></li>';
    $('#year').textContent = new Date().getFullYear();
    const tgl = $('#navToggle');
    tgl.addEventListener('click', () => {
      const nav = $('#mainnav');
      const open = nav.classList.toggle('open');
      tgl.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $('#mainnav').addEventListener('click', (e) => { if (e.target.closest('a')) $('#mainnav').classList.remove('open'); });
  }

  function markNav(route) {
    const base = '#/' + (route.split('/')[1] || '');
    $$('#mainnav a, #tabbar a').forEach((a) => {
      const href = a.getAttribute('href');
      a.classList.toggle('on', href === (base === '#/' ? '#/' : base));
    });
  }

  /* ---------- router ---------- */
  const ROUTES = [
    [/^\/?$/, 'home', 0],
    [/^\/start$/, 'start', 0],
    [/^\/intro$/, 'intro', 0],
    [/^\/levels$/, 'levels', 0],
    [/^\/lessons$/, 'lessons', 0],
    [/^\/letters$/, 'letters', 0],
    [/^\/letters\/([a-z]+)$/, 'letter', 1],
    [/^\/phonics$/, 'phonics', 0],
    [/^\/phonics\/([a-z0-9-]+)$/, 'phonicsLesson', 1],
    [/^\/dictionary$/, 'dictionary', 0],
    [/^\/reading$/, 'reading', 0],
    [/^\/reading\/([a-z0-9-]+)$/, 'readingStep', 1],
    [/^\/listening$/, 'listening', 0],
    [/^\/writing$/, 'writing', 0],
    [/^\/shadowing$/, 'shadowing', 0],
    [/^\/talk$/, 'talk', 0],
    [/^\/talk\/([a-z0-9-]+)$/, 'talkScenario', 1],
    [/^\/dialogues$/, 'dialogues', 0],
    [/^\/dialogue\/([a-z0-9-]+)$/, 'dialogue', 1],
    [/^\/tests$/, 'tests', 0],
    [/^\/test\/([a-z0-9-]+)$/, 'test', 1],
    [/^\/plan$/, 'plan', 0],
    [/^\/progress$/, 'progress', 0],
    [/^\/favorites$/, 'favorites', 0],
    [/^\/about$/, 'about', 0]
  ];

  let lastRoute = null;

  function render() {
    const hash = location.hash.replace(/^#/, '') || '/';
    let matched = null;
    for (const [re, name, n] of ROUTES) {
      const m = hash.match(re);
      if (m) { matched = { name, arg: m[1] }; break; }
    }
    A.stop();
    if (!matched) {
      view.innerHTML = '<div class="wrap"><h1>الصفحة غير موجودة</h1><p><a href="#/">العودة للرئيسية</a></p></div>';
      return;
    }
    const fn = window.ESS.views[matched.name];
    if (!fn) {
      view.innerHTML = '<div class="wrap"><h1>قيد الإنشاء</h1><p><a href="#/">العودة للرئيسية</a></p></div>';
      return;
    }
    view.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'wrap';
    view.appendChild(wrap);
    try {
      fn(wrap, matched.arg);
    } catch (e) {
      wrap.innerHTML = '<h1>حدث خطأ في هذه الصفحة</h1><p class="muted">جرّب إعادة تحميل الصفحة أو العودة للرئيسية.</p><p><a class="btn btn-primary" href="#/">الرئيسية</a></p>';
      if (window.console) console.error(e);
    }
    if (!window.ESS.profile.name()) {
      const b = document.createElement('div');
      b.className = 'wrap';
      b.innerHTML = '<div class="note warn" style="display:flex;gap:10px;align-items:center;margin-bottom:12px">' +
        '<span style="flex:1">اكتبي اسمك أو اللقب اللي تحبي نناديك بيه، وهيظهر في التشجيع.</span>' +
        '<button class="btn btn-primary btn-sm" type="button" id="askNameBanner">أضيفي اسمك</button></div>';
      view.insertBefore(b, view.firstChild);
      const btn = b.querySelector('#askNameBanner');
      if (btn) btn.addEventListener('click', () => window.ESS.profile.askName(true));
    }
    markNav(hash);
    if (lastRoute !== hash) { window.scrollTo({ top: 0 }); lastRoute = hash; }
    document.title = titleFor(matched) + ' — ENGLISH STEP BY STEP';
  }

  function titleFor(m) {
    const map = { home: 'تعلّم الإنجليزية خطوة بخطوة', start: 'ابدأ من الصفر', intro: 'كيف تدرس على الموقع', levels: 'المستويات', lessons: 'الدروس',
      letters: 'الحروف والأصوات', letter: 'حرف', phonics: 'دروس الأصوات', phonicsLesson: 'درس صوت',
      dictionary: 'القاموس', reading: 'القراءة', readingStep: 'قراءة', listening: 'الاستماع', writing: 'الكتابة',
      dialogues: 'المحادثات', dialogue: 'محادثة', shadowing: 'الترديد', talk: 'تدريب المحادثة', talkScenario: 'محادثة', tests: 'الاختبارات', test: 'اختبار', plan: 'خطتي',
      progress: 'إنجازاتي', favorites: 'المفضلة', about: 'عن الموقع' };
    return map[m.name] || 'ENGLISH STEP BY STEP';
  }

  /* ---------- PWA ---------- */
  let installEvt = null;
  function setupPWA() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      installEvt = e;
      const b = $('#installBtnTop');
      if (b) b.hidden = false;
    });
    const b = $('#installBtnTop');
    if (b) b.addEventListener('click', async () => {
      if (!installEvt) { U.openSheet('<h3 style="margin-top:0">تثبيت التطبيق</h3><p>على الآيفون: افتح الموقع في سفاري، اضغط زر المشاركة، ثم «إضافة إلى الشاشة الرئيسية».</p><p>على أندرويد وكروم: من قائمة المتصفح اختر «تثبيت التطبيق».</p>'); return; }
      installEvt.prompt();
      await installEvt.userChoice;
      installEvt = null;
      b.hidden = true;
    });
  }

  /* ---------- boot ---------- */
  function boot() {
    S.load();
    applyTheme();
    buildNav();
    setupPWA();
    $('#themeBtn').addEventListener('click', toggleTheme);
    window.addEventListener('hashchange', render);
    A.preload();
    loadData().then(() => {
      render();
      if (!window.ESS.profile.name()) setTimeout(() => window.ESS.profile.askName(), 600);
    }).catch(() => {
      view.innerHTML = '<div class="wrap"><h1>تعذر تحميل محتوى الموقع</h1><p class="muted">تأكد من الاتصال بالإنترنت في أول زيارة، ثم أعد تحميل الصفحة.</p></div>';
    });
  }

  window.ESS.render = render;
  window.ESS.version = APP_VERSION;
  window.ESS.toast = U.toast;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
