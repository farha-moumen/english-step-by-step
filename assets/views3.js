/* ENGLISH STEP BY STEP — views part 3: tests, plan, progress, favourites, about */
(function () {
  const U = window.ESS.ui, S = window.ESS.store;
  const { esc, icon, abtn, bar, pct, runQuiz } = U;
  const D = () => window.ESS.data;
  const V = window.ESS.views = window.ESS.views || {};

  function shuffle(a) {
    const x = a.slice();
    for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; }
    return x;
  }

  /* ---------------- tests ---------------- */
  V.tests = function (host) {
    const d = D(), st = S.stats();
    const exam = d.exams.exams[0];
    const best = st.exams[exam.id];
    host.innerHTML =
      '<div class="crumb"><a href="#/">الرئيسية</a> ' + icon('chev') + ' الاختبارات</div>' +
      '<h1>الاختبارات</h1>' +
      '<a class="card mb" href="#/test/' + exam.id + '" style="border-color:var(--amber)"><div style="display:flex;gap:10px;align-items:center">' +
        '<span class="pill next">نهائي</span><h3 style="margin:0">' + esc(exam.title) + '</h3>' +
        '<span style="margin-inline-start:auto" class="muted">' + (best ? 'أفضل نتيجة ' + best.best + '%' : 'لم تجرّبه بعد') + '</span></div>' +
        '<p class="card-sub mt">' + esc(exam.intro) + '</p></a>' +
      '<div class="section-head"><h2>اختبارات الأصوات</h2></div>' +
      '<div class="grid g2 mb">' + d.phonics.lessons.map((p) => {
        const sc = (S.state().lessons['phonics-' + p.id] || {}).score;
        return '<a class="card pad-sm" href="#/test/phonics-' + p.id + '"><b>' + p.n + '. ' + esc(p.title) + '</b>' +
          '<p class="card-sub" style="margin:4px 0 0">' + (sc == null ? 'لم تجرّبه' : 'نتيجتك ' + sc + '%') + '</p></a>';
      }).join('') + '</div>' +
      '<div class="section-head"><h2>اختبارات المفردات</h2></div>' +
      '<div class="grid g3">' + d.vocab.topics.map((t) =>
        '<a class="card pad-sm" href="#/test/topic-' + t.id + '"><b>' + t.emoji + ' ' + esc(t.ar) + '</b>' +
        '<p class="card-sub" style="margin:4px 0 0">' + d.vocab.words.filter((w) => w.topic === t.id).length + ' كلمة</p></a>').join('') + '</div>';
  };

  V.test = function (host, id) {
    const d = D();
    const st = S.state();
    if (id === 'exam-pre-a1') {
      const exam = d.exams.exams[0];
      host.innerHTML =
        '<div class="crumb"><a href="#/tests">الاختبارات</a> ' + icon('chev') + ' الامتحان النهائي</div>' +
        '<h1>' + esc(exam.title) + '</h1>' +
        '<p class="muted">' + esc(exam.intro) + '</p>' +
        '<div id="examQuiz"></div>';
      runQuiz(host.querySelector('#examQuiz'), exam.questions, {
        pass: exam.pass, backHref: '#/tests',
        onFinish: (c, t, p) => {
          S.setExam(exam.id, { correct: c, total: t, pct: p });
          if (p >= exam.pass) { S.setDone('exam-pre-a1', p); S.addXP(50); U.toast('اجتزت الامتحان النهائي'); }
        }
      });
      return;
    }
    if (id.indexOf('phonics-') === 0) {
      const pid = id.slice(8);
      const L = d.phonics.lessons.find((x) => x.id === pid);
      if (!L) { host.innerHTML = '<p>الاختبار غير موجود.</p>'; return; }
      host.innerHTML = '<div class="crumb"><a href="#/tests">الاختبارات</a> ' + icon('chev') + ' ' + esc(L.title) + '</div>' +
        '<h1>اختبار: ' + esc(L.title) + '</h1><div id="q"></div>';
      runQuiz(host.querySelector('#q'), L.quiz, {
        pass: 70, backHref: '#/tests',
        onFinish: (c, t, p) => { S.setScore('phonics-' + L.id, p); if (p >= 70 && !S.isDone('phonics-' + L.id)) { S.setDone('phonics-' + L.id, p); S.addXP(15); } }
      });
      return;
    }
    if (id.indexOf('topic-') === 0) {
      const tid = id.slice(6);
      const t = d.vocab.topics.find((x) => x.id === tid);
      const pool = d.vocab.words.filter((w) => w.topic === tid);
      if (!t || pool.length < 4) { host.innerHTML = '<p>هذا القسم لا يكفي لاختبار.</p>'; return; }
      const picks = shuffle(pool).slice(0, Math.min(8, pool.length));
      const qs = picks.map((w) => {
        const wrong = shuffle(pool.filter((x) => x.id !== w.id)).slice(0, 3).map((x) => x.ar);
        const opts = shuffle([w.ar].concat(wrong));
        return { q: 'ما معنى «' + w.en + '»؟', audio: w.en, opts: opts, a: opts.indexOf(w.ar), why: w.en + ' = ' + w.ar + '. ' + w.ex, wid: w.id };
      });
      host.innerHTML = '<div class="crumb"><a href="#/tests">الاختبارات</a> ' + icon('chev') + ' ' + esc(t.ar) + '</div>' +
        '<h1>' + t.emoji + ' اختبار: ' + esc(t.ar) + '</h1><div id="q"></div>';
      runQuiz(host.querySelector('#q'), qs, {
        pass: 70, backHref: '#/tests',
        onFinish: (c, t2, p) => {
          qs.forEach((qq) => S.wordSeen(qq.wid, true));
          S.addXP(Math.round(c * 2));
        }
      });
      return;
    }
    host.innerHTML = '<p>الاختبار غير موجود.</p>';
  };

  /* ---------------- plan ---------------- */
  V.plan = function (host) {
    const d = D();
    const units = d.levels.units;
    const weeks = [
      { w: 1, title: 'الحروف: النصف الأول', units: ['u1', 'u2'], goal: '12 حرفًا + درس اسم الحرف وصوته' },
      { w: 2, title: 'الحروف: النصف الثاني', units: ['u2'], goal: 'بقية الحروف + تدريب الكتابة' },
      { w: 3, title: 'الحركات', units: ['u4', 'u5'], goal: 'الحركات القصيرة والطويلة' },
      { w: 4, title: 'الأصوات الساكنة والدمج', units: ['u6', 'u7'], goal: 'قراءة كلمات CVC بثقة' },
      { w: 5, title: 'Digraphs وDiphthongs', units: ['u8', 'u9'], goal: 'sh ch th wh — ai oi ou ow' },
      { w: 6, title: 'الحروف الصامتة والقراءة', units: ['u10', 'u11'], goal: 'قراءة قصة قصيرة كاملة' },
      { w: 7, title: 'المفردات والمحادثات', units: ['u12', 'u13'], goal: '193 كلمة + محادثتان' },
      { w: 8, title: 'المراجعة والامتحان', units: ['u14'], goal: 'الامتحان النهائي 70%+' }
    ];
    host.innerHTML =
      '<div class="crumb"><a href="#/">الرئيسية</a> ' + icon('chev') + ' خطتي التعليمية</div>' +
      '<h1>خطتي التعليمية</h1>' +
      '<p class="muted">خطة مقترحة لثمانية أسابيع بمعدل 15–20 دقيقة يوميًا. عدّل السرعة كما يناسبك، فالتقدّم يُحفظ تلقائيًا.</p>' +
      '<div class="card mb"><h3 style="margin-top:0">' + icon('flame') + ' الروتين اليومي</h3><ol style="margin:0;padding-inline-start:20px">' +
        '<li>5 دقائق مراجعة: افتح آخر درس وأعد الاستماع.</li>' +
        '<li>10 دقائق درس جديد: حرف أو صوت أو كلمات.</li>' +
        '<li>3 دقائق تدريب: اختبار قصير أو كتابة.</li></ol></div>' +
      '<div class="grid g2 mb">' + weeks.map((w) => {
        const done = w.units.every((uid) => {
          const u = units.find((x) => x.id === uid);
          return u && u.lessons.every((l) => S.isDone(l.id));
        });
        return '<div class="card pad-sm"><div style="display:flex;gap:8px;align-items:center">' +
          '<span class="pill ' + (done ? 'ok' : '') + '">أسبوع ' + w.w + '</span><b>' + esc(w.title) + '</b></div>' +
          '<p class="card-sub" style="margin:4px 0 0">' + esc(w.goal) + '</p></div>';
      }).join('') + '</div>' +
      '<div class="section-head"><h2>قائمة الوحدات</h2></div>' +
      '<div class="grid">' + units.map((u) => {
        const done = u.lessons.every((l) => S.isDone(l.id));
        return '<div class="card pad-sm"><div style="display:flex;gap:8px;align-items:center">' +
          (done ? icon('check') : icon('chev')) + '<b>' + esc(u.title) + '</b>' +
          '<span class="pill ' + (done ? 'ok' : '') + '" style="margin-inline-start:auto">' + (done ? 'مكتمل' : 'قيد التقدّم') + '</span></div></div>';
      }).join('') + '</div>';
  };

  /* ---------------- progress ---------------- */
  V.progress = function (host) {
    const d = D(), st = S.stats();
    const units = d.levels.units;
    const lettersDone = d.alphabet.letters.filter((l) => S.isDone('letter-' + l.id)).length;
    const weak = st.weak.slice(0, 8).map((x) => {
      const w = d.vocab.words.find((v) => v.id === x.id);
      return w ? '<div class="wrow"><div class="grow"><div class="en">' + esc(w.en) + '</div><div class="ar">' + esc(w.ar) + '</div>' +
        '<div class="exar">أخطأت ' + x.wrong + ' مرة</div></div>' + abtn(w.en) + '</div>' : '';
    }).join('');
    const act = S.state().activity.slice(-14);
    const maxXP = Math.max(10, ...act.map((a) => a.xp));
    host.innerHTML =
      '<div class="crumb"><a href="#/">الرئيسية</a> ' + icon('chev') + ' إنجازاتي</div>' +
      '<h1>إنجازاتي</h1>' +
      window.ESS.profile.settingsRow() +
      '<div class="grid g4 mb">' +
        '<div class="stat"><b>' + st.xp + '</b><span>نقطة</span></div>' +
        '<div class="stat"><b>' + st.streak + '</b><span>يوم متتابع</span></div>' +
        '<div class="stat"><b>' + lettersDone + '/26</b><span>حرفًا مكتملًا</span></div>' +
        '<div class="stat"><b>' + st.words + '</b><span>كلمة درستها</span></div>' +
      '</div>' +
      '<div class="card mb"><div style="display:flex;justify-content:space-between;margin-bottom:8px"><b>تقدّم المستوى</b>' +
        '<span>' + units.filter((u) => u.lessons.every((l) => S.isDone(l.id))).length + ' / ' + units.length + ' وحدة</span></div>' +
        bar(pct(units.filter((u) => u.lessons.every((l) => S.isDone(l.id))).length, units.length)) + '</div>' +
      '<div class="section-head"><h2>آخر أسبوعين</h2></div>' +
      '<div class="card mb"><div style="display:flex;gap:6px;align-items:flex-end;height:90px">' +
        (act.length ? act.map((a) => '<div title="' + a.d + ': ' + a.xp + ' نقطة" style="flex:1;background:var(--blue);border-radius:6px 6px 0 0;height:' + Math.max(6, Math.round((a.xp / maxXP) * 90)) + 'px;opacity:.85"></div>').join('') : '<p class="muted">لا نشاط بعد.</p>') +
      '</div></div>' +
      '<div class="section-head"><h2>الامتحانات</h2></div>' +
      '<div class="card mb">' + (Object.keys(st.exams).length ?
        '<table class="tbl"><thead><tr><th>الاختبار</th><th>أفضل نتيجة</th><th>آخر نتيجة</th><th>التاريخ</th></tr></thead><tbody>' +
        Object.entries(st.exams).map(([k, e]) => '<tr><td>' + esc(k === 'exam-pre-a1' ? 'الامتحان النهائي' : k) + '</td><td>' + (e.best || 0) + '%</td><td>' + (e.last || 0) + '%</td><td>' + new Date(e.at).toLocaleDateString('ar-EG') + '</td></tr>').join('') +
        '</tbody></table>' : '<p class="muted">لم تجرّب أي اختبار بعد.</p>') + '</div>' +
      '<div class="section-head"><h2>كلمات تحتاج مراجعة</h2></div>' +
      (weak ? '<div class="card mb">' + weak + '</div>' : '<div class="note mb">لا أخطاء مسجلة بعد. كل خطأ في تدريبات الاستماع والمفردات يظهر هنا تلقائيًا.</div>') +
      '<div class="card"><h3 style="margin-top:0">الخطوة التالية المقترحة</h3><p class="muted">' +
        (lettersDone < 26 ? 'أكمل الحروف المتبقية: ' + (26 - lettersDone) + ' حرفًا.' :
         !S.isDone('reading') ? 'انتقل إلى القراءة الأولى.' : 'راجع كلماتك الضعيفة ثم جرّب الامتحان النهائي.') + '</p></div>' +
      '<div class="hr"></div>' +
      '<button class="btn btn-ghost btn-sm" id="resetBtn">تصفير التقدّم</button>';
    window.ESS.profile.mountSettingsRow(host);
    host.querySelector('#resetBtn').addEventListener('click', () => {
      U.openSheet('<h3 style="margin-top:0">تصفير التقدّم</h3><p>سيُحذف كل تقدّمك المحفوظ على هذا الجهاز: الدروس، النتائج، المفضلة. لا يمكن الرجوع.</p>' +
        '<div class="btn-row"><button class="btn btn-primary" id="yes">نعم، صفّر</button><button class="btn btn-ghost" id="no">إلغاء</button></div>');
      document.getElementById('yes').addEventListener('click', () => { S.reset(); U.closeSheet(); U.toast('تم تصفير التقدّم'); window.ESS.render(); });
      document.getElementById('no').addEventListener('click', U.closeSheet);
    });
  };

  /* ---------------- favourites ---------------- */
  V.favorites = function (host) {
    const d = D(), st = S.stats();
    const favs = S.state().favs.map((id) => d.vocab.words.find((w) => w.id === id)).filter(Boolean);
    host.innerHTML =
      '<div class="crumb"><a href="#/">الرئيسية</a> ' + icon('chev') + ' المفضلة</div>' +
      '<h1>المفضلة</h1>' +
      (favs.length ? '<p class="muted">' + favs.length + ' كلمة محفوظة.</p>' +
        favs.map((w) => '<div class="wrow"><div class="grow"><div class="en">' + esc(w.en) + '</div>' +
          '<div class="ar">' + esc(w.ar) + ' · ' + esc(w.pos) + '</div><div class="ex">' + esc(w.ex) + '</div></div>' +
          abtn(w.en) + '<button class="star-btn on" data-unfav="' + esc(w.id) + '">' + icon('star') + '</button></div>').join('')
        : '<div class="note">لا كلمات في المفضلة بعد. اضغط النجمة بجانب أي كلمة في القاموس.</div>') +
      '<div class="btn-row mt"><a class="btn btn-primary" href="#/dictionary">افتح القاموس</a></div>';
    U.$$('[data-unfav]', host).forEach((b) => b.addEventListener('click', () => {
      S.toggleFav(b.getAttribute('data-unfav')); window.ESS.render(); U.toast('أُزيلت من المفضلة');
    }));
  };

  /* ---------------- about ---------------- */
  V.about = function (host) {
    const d = D();
    host.innerHTML =
      '<div class="crumb"><a href="#/">الرئيسية</a> ' + icon('chev') + ' عن الموقع</div>' +
      '<h1>عن الموقع</h1>' +
      '<div class="card mb"><p><b>ENGLISH STEP BY STEP</b> مدرسة إنجليزية رقمية مجانية بالكامل، تشرح الإنجليزية بالعربية من أول حرف حتى المستوى المتقدم، وفق الإطار الأوروبي المرجعي CEFR.</p>' +
        '<p>لا يوجد اشتراك ولا إعلانات ولا حساب: كل المحتوى مفتوح، وتقدّمك محفوظ على جهازك وحده.</p>' +
        '<p class="foot-credit">إعداد: فرحة مؤمن شعبان</p></div>' +
      window.ESS.offline.ui() +
      '<div class="card mb mt"><h3 style="margin-top:0">كيف يعمل الصوت</h3>' +
        '<p>كل تسجيل محفوظ داخل الموقع باسم مشتق من بصمة النص الذي يقوله. لذلك يستحيل أن يُشغَّل تسجيل لكلمة أخرى، لأن اسم الملف نفسه هو النص.</p>' +
        '<p>الملف الصغير الذي يربط النصوص بالتسجيلات يُحمَّل مرة واحدة، والتسجيل نفسه لا يُحمَّل إلا عند الضغط عليه، ثم يبقى في ذاكرة المتصفح.</p>' +
        '<p>التسجيلات تعمل على أي جهاز، ولا تحتاج صوتًا إنجليزيًا مثبتًا في الهاتف، ولا أي خدمة مدفوعة.</p></div>' +
      '<div class="card mb"><h3 style="margin-top:0">مصادر التسجيلات والتراخيص</h3><div id="credits"><p class="muted">جارٍ تحميل قائمة المصادر…</p></div></div>' +
      '<div class="card mb"><h3 style="margin-top:0">الإصدار والتحديث</h3>' +
        '<p class="card-sub">إصدار الموقع على جهازك: <b id="appVer"></b></p>' +
        '<div class="btn-row"><button class="btn btn-ghost btn-sm" type="button" id="checkUpdate">تحقّق من وجود تحديث</button></div>' +
        '<p class="card-sub mt" id="updateMsg"></p></div>' +
      '<div class="card mb"><h3 style="margin-top:0">لا إعلانات ولا تتبّع</h3>' +
        '<p>لا يوجد في هذا الموقع أي إعلان، ولا شبكة إعلانات، ولا أدوات تحليل زيارات، ولا ملفات تتبّع، ولا حسابات. الصفحة ملفات ثابتة فقط.</p>' +
        '<p>عند الاتصال بالإنترنت تُحمّل الصفحة مرة واحدة، وكل تسجيل صوتي لا يُحمَّل إلا عند الضغط عليه (بين 10 و20 كيلوبايت تقريبًا)، ثم يبقى محفوظًا. ويمكنك تحميل كل شيء مرة واحدة من الزر أعلاه ليعمل الموقع بلا إنترنت.</p></div>' +
      '<div class="card"><h3 style="margin-top:0">ملاحظة عن الدقة</h3>' +
        '<p>الكتابة العربية للنطق تقريبية؛ المرجع دائمًا هو التسجيل. المحتوى الإنجليزي والعربي مكتوب ليكون طبيعيًا ومطابقًا للمستوى، وكل عنصر له سطر في ملف المراجعة ليُراجع ويُصحَّح.</p>' +
        '<p>الترجمات العربية للكلمات والأمثلة محتاجة مراجعة بشرية قبل اعتماد المستوى نهائيًا، والملف جاهز لذلك.</p></div>';

    window.ESS.offline.mount(host);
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
    });
    fetch('./docs/audio-meta.json').then((r) => r.json()).then((meta) => {
      const keys = Object.keys(meta);
      const wiki = keys.map((k) => meta[k]).filter((m) => m.source === 'wikimedia');
      const tts = keys.filter((k) => meta[k].source === 'piper').length;
      const lic = {};
      wiki.forEach((m) => { lic[m.licence || 'غير محدد'] = (lic[m.licence || 'غير محدد'] || 0) + 1; });
      document.getElementById('credits').innerHTML =
        '<p><b>' + keys.length + '</b> تسجيلًا: <b>' + wiki.length + '</b> تسجيلًا لمتحدثين أصليين من ويكيميديا كومنز، و<b>' + tts + '</b> تسجيلًا مولّدًا بمحرك Piper مفتوح المصدر.</p>' +
        '<p class="muted">تراخيص تسجيلات ويكيميديا: ' + Object.entries(lic).map(([k, v]) => esc(k) + ' (' + v + ')').join(' · ') + '.</p>' +
        '<details><summary style="cursor:pointer;font-weight:700;margin:10px 0">قائمة تسجيلات ويكيميديا بالتفصيل</summary>' +
        '<div style="max-height:340px;overflow:auto"><table class="tbl"><thead><tr><th>الكلمة</th><th>الملف</th><th>المتحدث</th><th>الترخيص</th><th>الصفحة</th></tr></thead><tbody>' +
        wiki.sort((a, b) => a.text.localeCompare(b.text)).map((m) =>
          '<tr><td dir="ltr">' + esc(m.text) + '</td><td dir="ltr">' + esc(m.file) + '</td><td>' + esc(m.author || '—') + '</td>' +
          '<td>' + esc(m.licence) + '</td><td><a href="' + esc(m.page) + '" target="_blank" rel="noopener">كومنز</a></td></tr>').join('') +
        '</tbody></table></div></details>' +
        '<p class="muted" style="margin-top:10px">التسجيلات المولّدة: محرك Piper مفتوح المصدر (رخصة MIT) بصوت en_US-lessac-medium المنشور برخصة CC BY 4.0 على مشروع rhasspy/piper-voices.</p>';
    }).catch(() => {
      const el = document.getElementById('credits');
      if (el) el.innerHTML = '<p class="muted">تعذر تحميل قائمة المصادر الآن.</p>';
    });
  };
})();
