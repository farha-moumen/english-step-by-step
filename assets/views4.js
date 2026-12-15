/* ENGLISH STEP BY STEP — views part 4: grouped letters, letter drills, shadowing, unit exams */
(function () {
  const U = window.ESS.ui, S = window.ESS.store, Q = window.ESS.q;
  const { esc, icon, abtn, bar, pct, runQuiz } = U;
  const D = () => window.ESS.data;
  const V = window.ESS.views = window.ESS.views || {};

  function letterMastered(id) {
    const p = S.pointStats('letter-' + id);
    return !!(p && p.right >= 2 && p.box >= 1);
  }

  function drill(host, points, title, opts) {
    opts = opts || {};
    const questions = Q.buildRound(points, opts.count || points.length);
    if (!questions.length) { U.toast('لا توجد أسئلة بعد'); return; }
    host.innerHTML = '<div class="card mb"><h3 style="margin-top:0">' + esc(title) + '</h3>' +
      '<p class="card-sub">' + questions.length + ' سؤالًا. السؤال أولًا بالإنجليزية، وإذا أخطأت يعود نفس السؤال بالعربية قبل أن تنتقل.</p></div>' +
      '<div id="drillHost"></div>';
    runQuiz(host.querySelector('#drillHost'), questions, {
      pass: 70,
      onAnswer: (q, ok) => S.point(q.point, ok, q.type),
      onFinish: (c, t, p) => {
        S.addXP(Math.round(c * 2));
        if (opts.onDone) opts.onDone(c, t, p);
      }
    });
  }

  /* ---------------- grouped letters page ---------------- */
  V.letters = function (host, anchor) {
    const d = D();
    const letters = d.alphabet.letters;
    const done = letters.filter((l) => letterMastered(l.id)).length;
    const missed = Q.reviewRound(1).length;

    host.innerHTML =
      '<div class="crumb"><a href="#/">الرئيسية</a> ' + icon('chev') + ' الحروف والأصوات</div>' +
      '<h1>الحروف الـ26</h1>' +
      '<p class="muted">كل الحروف في صفحة واحدة: اضغط أي حرف في الشريط لتنتقل إليه فورًا. لكل حرف اسمه وصوته وكلماته وطريقة كتابته، ثم اختبر نفسك.</p>' +
      '<div class="azstrip" id="azstrip">' + letters.map((l) =>
        '<a href="#letter-' + l.id + '" class="az' + (letterMastered(l.id) ? ' done' : '') + '">' + l.up + l.low + '</a>').join('') + '</div>' +
      '<div class="card mb"><div style="display:flex;justify-content:space-between;margin-bottom:8px"><b>حروف أتقنتها</b><span>' + done + ' / 26</span></div>' +
        bar(pct(done, 26)) + '</div>' +
      '<div class="card mb" style="border-color:var(--amber)"><h3 style="margin-top:0">' + icon('medal') + ' اختبر الحروف</h3>' +
        '<p class="card-sub">السؤال بالإنجليزية أولًا. إذا أخطأت، يعود نفس السؤال بالعربية، ويُسجَّل لك ليعود بصيغة أخرى في المرة القادمة.</p>' +
        '<div class="btn-row">' +
          '<button class="btn btn-primary" type="button" data-mode="all">كل الحروف (26)</button>' +
          '<button class="btn btn-ghost" type="button" data-mode="ten">جولة سريعة (10)</button>' +
          '<button class="btn btn-ghost" type="button" data-mode="review"' + (missed ? '' : ' disabled') + '>نقاطي المخطوءة' + (missed ? '' : ' (لا شيء بعد)') + '</button>' +
        '</div><div id="letterDrill" class="mt"></div></div>' +
      '<div class="section-head"><h2>كل الحروف</h2></div>' +
      letters.map((L) => letterBlock(L)).join('');

    const drillHost = host.querySelector('#letterDrill');
    U.$$('[data-mode]', host).forEach((b) => b.addEventListener('click', () => {
      const mode = b.getAttribute('data-mode');
      const points = Q.letterPoints();
      if (mode === 'review') {
        const qs = Q.reviewRound(10);
        if (!qs.length) { U.toast('لا نقاط مخطوءة بعد'); return; }
        drillHost.innerHTML = '<div id="d2"></div>';
        runQuiz(drillHost.querySelector('#d2'), qs, { pass: 70, onAnswer: (q, ok) => S.point(q.point, ok, q.type), onFinish: (c) => S.addXP(c * 2) });
        drillHost.scrollIntoView({ block: 'start' });
        return;
      }
      drill(drillHost, points, mode === 'ten' ? 'جولة سريعة في الحروف' : 'اختبار كل الحروف', {
        count: mode === 'ten' ? 10 : 26,
        onDone: () => { setTimeout(() => { window.ESS.render(); }, 400); }
      });
      drillHost.scrollIntoView({ block: 'start' });
    }));

    // writing panels
    U.$$('[data-trace-open]', host).forEach((b) => b.addEventListener('click', () => {
      const box = b.parentElement.querySelector('.trace-slot');
      if (box.dataset.open === '1') { box.innerHTML = ''; box.dataset.open = '0'; return; }
      box.innerHTML = window.ESS.views.traceWidget(b.getAttribute('data-trace-open'));
      box.dataset.open = '1';
      window.ESS.views.mountTrace(box);
    }));

    if (anchor) {
      const el = host.querySelector('#letter-' + anchor);
      if (el) setTimeout(() => el.scrollIntoView({ block: 'start' }), 60);
    }
  };

  function letterBlock(L) {
    const m = letterMastered(L.id);
    return '<div class="card letter-block" id="letter-' + L.id + '">' +
      '<div class="letter-hero">' +
        '<div class="letter-big" dir="ltr">' + L.up + ' ' + L.low + '</div>' +
        '<div class="letter-meta">' +
          '<div class="kv"><div><b>الاسم</b>' + esc(L.nameAr) + ' <span dir="ltr">' + esc(L.ipa) + '</span></div>' +
          '<div><b>الصوت في الكلمة</b>' + esc(L.soundAr) + '</div>' +
          (m ? '<div><b>الحالة</b>أتقنته</div>' : '') + '</div>' +
          '<div class="btn-row">' + abtn(L.say, { label: 'اسم الحرف' }) + abtn(L.words[0].en, { label: 'كلمة بها الحرف' }) + '</div>' +
        '</div>' +
      '</div>' +
      '<p class="mt">' + esc(L.rule) + '</p>' +
      '<div>' + L.words.map((w) => '<div class="wrow"><div class="emoji">' + w.emoji + '</div>' +
        '<div class="grow"><div class="en">' + esc(w.en) + '</div><div class="ar">' + esc(w.ar) + '</div></div>' + abtn(w.en) + '</div>').join('') + '</div>' +
      '<p class="muted">' + esc(L.write) + '</p>' +
      '<div class="btn-row"><button class="btn btn-ghost btn-sm" type="button" data-trace-open="' + L.up + '">تدريب الكتابة</button>' +
        '<a class="btn btn-ghost btn-sm" href="#/test/letter-' + L.id + '">اختبر هذا الحرف</a></div>' +
      '<div class="trace-slot" data-open="0"></div>' +
      '</div>';
  }

  /* old per-letter addresses keep working: they open the grouped page at that letter */
  V.letter = function (host, id) { V.letters(host, id); };

  /* ---------------- shadowing ---------------- */
  V.shadowing = function (host) {
    const d = D();
    const items = [];
    d.dialogues.items.forEach((dl) => dl.lines.forEach((ln, i) =>
      items.push({ en: ln.en, ar: ln.ar, src: dl.title, id: dl.id + '-' + i })));
    const story = d.reading.steps.find((s) => s.story);
    if (story) story.story.lines.forEach((ln, i) => items.push({ en: ln.en, ar: ln.ar, src: 'قصة سارة', id: 'story-' + i }));
    const st = S.state().shadowing || { count: 0 };

    host.innerHTML =
      '<div class="crumb"><a href="#/">الرئيسية</a> ' + icon('chev') + ' الاستماع والترديد</div>' +
      '<h1>الترديد — Shadowing</h1>' +
      '<p class="muted">اسمع الجملة، ثم سجّل نفسك وأنت تكرّرها، ثم اسمع تسجيلك بجانب الأصل. هذه أفضل طريقة لتحسين النطق.</p>' +
      '<div class="card mb"><h3 style="margin-top:0">' + icon('mic') + ' كيف تعمل</h3>' +
        '<ol style="margin:0;padding-inline-start:20px"><li>اضغط «استمع» واسمع الجملة كاملة.</li>' +
        '<li>اضغط «سجّل» وكرّر الجملة بصوت واضح.</li>' +
        '<li>اضغط «اسمعهما» لتسمع الأصل ثم تسجيلك.</li></ol>' +
        '<p class="card-sub mt">التسجيل يبقى على جهازك ولا يُرسل إلى أي مكان. عدد الجلسات: <b id="shCount">' + (st.count || 0) + '</b></p></div>' +
      '<div id="shList">' + items.map((it, i) =>
        '<div class="card pad-sm mb" data-sh="' + i + '">' +
          '<div class="en" dir="ltr" style="font-weight:700">' + esc(it.en) + '</div>' +
          '<div class="card-sub">' + esc(it.ar) + ' · <span class="muted">' + esc(it.src) + '</span></div>' +
          '<div class="btn-row mt">' + abtn(it.en, { label: 'استمع' }) +
            '<button class="btn btn-ghost btn-sm" type="button" data-rec="' + i + '">' + icon('mic') + ' سجّل</button>' +
            '<button class="btn btn-ghost btn-sm" type="button" data-play="' + i + '" hidden>اسمعهما</button>' +
            '<span class="muted" data-status="' + i + '"></span></div>' +
          '<audio data-audio="' + i + '" hidden></audio></div>').join('') + '</div>';

    let current = null;
    const recs = {};

    U.$$('[data-rec]', host).forEach((b) => b.addEventListener('click', async () => {
      const i = b.getAttribute('data-rec');
      const status = host.querySelector('[data-status="' + i + '"]');
      if (!navigator.mediaDevices || !window.MediaRecorder) {
        status.textContent = 'المتصفح لا يدعم التسجيل';
        return;
      }
      if (current && current.state === 'recording') {
        current.stop();
        current = null;
        U.$$('[data-rec]', host).forEach((x) => { if (x.dataset.rec === i) x.innerHTML = icon('mic') + ' سجّل'; });
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mr = new MediaRecorder(stream);
        const chunks = [];
        mr.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
        mr.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
          recs[i] = URL.createObjectURL(blob);
          const audio = host.querySelector('[data-audio="' + i + '"]');
          audio.src = recs[i];
          host.querySelector('[data-play="' + i + '"]').hidden = false;
          status.textContent = 'تم التسجيل';
          b.innerHTML = icon('mic') + ' سجّل مرة أخرى';
          const s2 = S.state().shadowing || { count: 0, ids: [] };
          s2.count = (s2.count || 0) + 1;
          s2.ids = (s2.ids || []).concat(i);
          S.state().shadowing = s2; S.save();
          const c = host.querySelector('#shCount'); if (c) c.textContent = s2.count;
          if (s2.count >= 5 && !S.isDone('shadowing')) { S.setDone('shadowing'); S.addXP(10); U.toast('أضيف الترديد إلى تقدّمك'); }
        };
        current = mr;
        mr.start();
        status.textContent = 'جارٍ التسجيل… اضغط «إيقاف» عند الانتهاء';
        b.innerHTML = icon('stop') + ' إيقاف';
      } catch (e) {
        status.textContent = 'لم يُسمح باستخدام الميكروفون';
      }
    }));

    U.$$('[data-play]', host).forEach((b) => b.addEventListener('click', () => {
      const i = b.getAttribute('data-play');
      const it = items[+i];
      window.ESS.audio.play(it.en, { onend: () => {
        setTimeout(() => {
          const a = host.querySelector('[data-audio="' + i + '"]');
          if (a && a.src) a.play().catch(() => {});
        }, 400);
      } });
    }));
  };

  /* ---------------- tests: lesson exams + unit exams + final ---------------- */
  V.tests = function (host) {
    const d = D(), st = S.stats();
    const exam = d.exams.exams[0];
    const best = st.exams[exam.id];
    const unitIds = d.levels.units.filter((u) => ['u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11', 'u12', 'u13', 'u14'].indexOf(u.id) !== -1);
    host.innerHTML =
      '<div class="crumb"><a href="#/">الرئيسية</a> ' + icon('chev') + ' الاختبارات</div>' +
      '<h1>الاختبارات</h1>' +
      '<a class="card mb" href="#/test/' + exam.id + '" style="border-color:var(--amber)"><div style="display:flex;gap:10px;align-items:center">' +
        '<span class="pill next">نهائي</span><h3 style="margin:0">' + esc(exam.title) + '</h3>' +
        '<span style="margin-inline-start:auto" class="muted">' + (best ? 'أفضل نتيجة ' + best.best + '%' : 'لم تجرّبه بعد') + '</span></div>' +
        '<p class="card-sub mt">' + esc(exam.intro) + '</p></a>' +
      '<div class="section-head"><h2>امتحان كل وحدة</h2><span class="pill">' + unitIds.length + ' وحدة</span></div>' +
      '<div class="grid g2 mb">' + unitIds.map((u) => {
        const sc = (S.state().exams['unit-' + u.id] || {}).best;
        return '<a class="card pad-sm" href="#/test/unit-' + u.id + '"><b>' + esc(u.title) + '</b>' +
          '<p class="card-sub" style="margin:4px 0 0">' + (sc == null ? 'لم تجرّبه' : 'أفضل نتيجة ' + sc + '%') + '</p></a>';
      }).join('') + '</div>' +
      '<div class="section-head"><h2>امتحان كل درس</h2></div>' +
      '<p class="muted">حروف: من صفحة الحروف (زر «اختبر هذا الحرف» في كل حرف). الأصوات والمفردات والمحادثات: من القوائم التالية.</p>' +
      '<div class="grid g3 mb">' + d.phonics.lessons.map((p) => {
        const sc = (S.state().lessons['phonics-' + p.id] || {}).score;
        return '<a class="card pad-sm" href="#/test/phonics-' + p.id + '"><b>' + p.n + '. ' + esc(p.title) + '</b>' +
          '<p class="card-sub" style="margin:4px 0 0">' + (sc == null ? 'لم تجرّبه' : 'نتيجتك ' + sc + '%') + '</p></a>';
      }).join('') + '</div>' +
      '<div class="grid g3 mb">' + d.vocab.topics.map((t) =>
        '<a class="card pad-sm" href="#/test/topic-' + t.id + '"><b>' + t.emoji + ' ' + esc(t.ar) + '</b>' +
        '<p class="card-sub" style="margin:4px 0 0">' + d.vocab.words.filter((w) => w.topic === t.id).length + ' كلمة</p></a>').join('') + '</div>' +
      '<div class="grid g3">' + d.dialogues.items.map((x) =>
        '<a class="card pad-sm" href="#/dialogue/' + x.id + '"><b>' + esc(x.title) + '</b><p class="card-sub" style="margin:4px 0 0">محادثة + أسئلة فهم</p></a>').join('') + '</div>';
  };

  const baseTest = V.test;
  V.test = function (host, id) {
    if (id.indexOf('unit-') === 0) {
      const uid = id.slice(5);
      const d = D();
      const unit = d.levels.units.find((u) => u.id === uid);
      if (!unit) { host.innerHTML = '<p>الوحدة غير موجودة.</p>'; return; }
      const qs = Q.unitExam(uid, 12);
      if (!qs.length) { host.innerHTML = '<div class="wrap"><h1>' + esc(unit.title) + '</h1><p class="muted">هذه الوحدة تمهيدية بلا امتحان.</p><a class="btn btn-primary" href="#/tests">الاختبارات</a></div>'; return; }
      host.innerHTML = '<div class="crumb"><a href="#/tests">الاختبارات</a> ' + icon('chev') + ' ' + esc(unit.title) + '</div>' +
        '<h1>امتحان: ' + esc(unit.title) + '</h1><p class="muted">' + qs.length + ' سؤالًا. النجاح من 70%.</p><div id="unitQ"></div>';
      runQuiz(host.querySelector('#unitQ'), qs, {
        pass: 70, backHref: '#/tests',
        onAnswer: (q, ok) => S.point(q.point, ok, q.type),
        onFinish: (c, t, p) => {
          S.setExam('unit-' + uid, { correct: c, total: t, pct: p });
          S.addXP(Math.round(c * 2));
          if (p >= 70) S.setDone('exam-unit-' + uid, p);
        }
      });
      return;
    }
    if (id.indexOf('letter-') === 0) {
      const lid = id.slice(7);
      const L = D().alphabet.letters.find((x) => x.id === lid);
      if (!L) { host.innerHTML = '<p>الحرف غير موجود.</p>'; return; }
      const points = Q.letterPoints().filter((p) => p.id === 'letter-' + lid);
      host.innerHTML = '<div class="crumb"><a href="#/letters">الحروف</a> ' + icon('chev') + ' اختبر ' + L.up + '</div>' +
        '<h1>اختبر الحرف ' + L.up + L.low + '</h1><div id="lq"></div>';
      const qs = Q.buildRound(points, 5).concat(Q.buildRound(points, 3));
      runQuiz(host.querySelector('#lq'), qs, {
        pass: 70, backHref: '#/letters',
        onAnswer: (q, ok) => S.point(q.point, ok, q.type),
        onFinish: (c, t, p) => { S.setScore('letter-' + lid, p); S.addXP(Math.round(c)); if (p >= 70) S.setDone('letter-' + lid, p); }
      });
      return;
    }
    return baseTest(host, id);
  };
})();
