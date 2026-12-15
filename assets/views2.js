/* ENGLISH STEP BY STEP — views part 2: dictionary, reading, listening, writing */
(function () {
  const U = window.ESS.ui, S = window.ESS.store;
  const { esc, icon, abtn, bar, pct, runQuiz, wordRow } = U;
  const D = () => window.ESS.data;
  const V = window.ESS.views = window.ESS.views || {};

  /* ---------------- dictionary ---------------- */
  V.dictionary = function (host, params) {
    const d = D();
    const words = d.vocab.words;
    const topics = d.vocab.topics;
    let q = (params && params.q) || '';
    let topic = (params && params.topic) || 'all';

    host.innerHTML =
      '<div class="crumb"><a href="#/">الرئيسية</a> ' + icon('chev') + ' القاموس</div>' +
      '<h1>القاموس الإنجليزي العربي</h1>' +
      '<p class="muted">' + words.length + ' كلمة أساسية: الترجمة، نوع الكلمة، مثال مسموع وترجمته، والصوت لكل كلمة.</p>' +
      '<div class="search">' + icon('search') + '<input id="dq" type="search" placeholder="ابحث بالعربية أو الإنجليزية…" value="' + esc(q) + '" autocomplete="off"></div>' +
      '<div class="chips" id="topicChips">' +
        '<button class="chip ' + (topic === 'all' ? 'on' : '') + '" data-topic="all">الكل</button>' +
        topics.map((t) => '<button class="chip ' + (topic === t.id ? 'on' : '') + '" data-topic="' + t.id + '">' + t.emoji + ' ' + esc(t.ar) + '</button>').join('') +
      '</div>' +
      '<div class="btn-row mb"><button class="btn btn-amber btn-sm" type="button" id="topicQuiz">اختبر نفسك في هذا القسم</button>' +
        '<a class="btn btn-ghost btn-sm" href="#/favorites">' + icon('star') + ' المفضلة</a></div>' +
      '<div id="dictList"></div>';

    const list = host.querySelector('#dictList');
    const input = host.querySelector('#dq');

    function filtered() {
      const t = q.trim().toLowerCase();
      return words.filter((w) => (topic === 'all' || w.topic === topic) &&
        (!t || w.en.toLowerCase().indexOf(t) !== -1 || w.ar.indexOf(q.trim()) !== -1));
    }

    function paint() {
      const items = filtered();
      list.innerHTML = '<p class="muted">' + items.length + ' كلمة</p>' +
        (items.length ? items.map((w) => {
          const tp = topics.find((x) => x.id === w.topic);
          return wordRow(w, { emoji: tp ? tp.emoji : '🔤' });
        }).join('') : '<div class="note">لا توجد كلمة مطابقة. جرّب كلمة أخرى أو اختر «الكل».</div>');
      U.$$('[data-fav]', list).forEach((b) => b.addEventListener('click', () => {
        const on = S.toggleFav(b.getAttribute('data-fav'));
        b.classList.toggle('on', on);
        b.innerHTML = icon(on ? 'star' : 'star-o');
      }));
      const seen = S.stats().words;
      if (seen >= 50 && !S.isDone('vocab')) { S.setDone('vocab'); }
    }
    paint();

    input.addEventListener('input', () => { q = input.value; paint(); });
    U.$$('[data-topic]', host).forEach((b) => b.addEventListener('click', () => {
      topic = b.getAttribute('data-topic');
      U.$$('[data-topic]', host).forEach((x) => x.classList.toggle('on', x === b));
      paint();
    }));

    host.querySelector('#topicQuiz').addEventListener('click', () => {
      const pool = filtered().filter((w) => w.en.indexOf(' ') === -1);
      if (pool.length < 4) { U.toast('اختر قسمًا فيه أربع كلمات على الأقل'); return; }
      const picks = shuffle(pool).slice(0, 6);
      const qs = picks.map((w) => {
        const wrong = shuffle(pool.filter((x) => x.id !== w.id)).slice(0, 3).map((x) => x.ar);
        const opts = shuffle([w.ar].concat(wrong));
        return { q: 'ما معنى «' + w.en + '»؟', audio: w.en, opts: opts, a: opts.indexOf(w.ar), why: w.en + ' = ' + w.ar + '. مثال: ' + w.ex, wid: w.id };
      });
      U.openSheet('<h2 style="margin-top:0">اختبار المفردات</h2><div id="sheetQuiz"></div>');
      runQuiz(document.getElementById('sheetQuiz'), qs, {
        pass: 70,
        onFinish: (c, t, p) => {
          qs.forEach((qq, i) => S.wordSeen(qq.wid, false));
          S.addXP(5);
        }
      });
    });
  };

  function shuffle(a) {
    const x = a.slice();
    for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; }
    return x;
  }

  /* ---------------- reading ---------------- */
  V.reading = function (host) {
    const d = D();
    host.innerHTML =
      '<div class="crumb"><a href="#/">الرئيسية</a> ' + icon('chev') + ' القراءة</div>' +
      '<h1>القراءة الأولى</h1>' +
      '<p class="muted">أربع خطوات: كلمة، ثم عبارة، ثم جملة، ثم قصة قصيرة. كل نص له تسجيل وترجمة.</p>' +
      '<div class="grid g2">' + d.reading.steps.map((s) => {
        const isDone = S.isDone('reading-' + s.id);
        const sub = s.items ? s.items.length + ' عنصر مسموع' : s.story.lines.length + ' جملة + أسئلة فهم';
        return '<a class="card" href="#/reading/' + s.id + '"><div style="display:flex;gap:8px;align-items:center">' +
          '<span class="pill ' + (isDone ? 'ok' : '') + '">' + s.n + '</span><h3 style="margin:0">' + esc(s.title) + '</h3></div>' +
          '<p class="card-sub mt">' + esc(sub) + '</p></a>';
      }).join('') + '</div>';
  };

  V.readingStep = function (host, id) {
    const d = D();
    const s = d.reading.steps.find((x) => x.id === id);
    if (!s) { host.innerHTML = '<p>الخطوة غير موجودة.</p>'; return; }
    const idx = d.reading.steps.indexOf(s);
    const next = d.reading.steps[idx + 1];
    let body = '';
    if (s.items) {
      body = s.items.map((it) => '<div class="wrow"><div class="grow"><div class="en">' + esc(it.en) + '</div>' +
        '<div class="ar">' + esc(it.ar) + '</div></div>' + abtn(it.en) + '</div>').join('');
    } else {
      body = '<div class="card story"><h3 style="margin-top:0">' + esc(s.story.title) + ' <span class="muted">— ' + esc(s.story.titleAr) + '</span></h3>' +
        s.story.lines.map((ln) => '<div style="display:flex;gap:10px;align-items:flex-start;margin-bottom:10px">' +
          '<div style="flex:1"><p>' + esc(ln.en) + '</p><p class="tr">' + esc(ln.ar) + '</p></div>' + abtn(ln.en) + '</div>').join('') + '</div>';
    }
    host.innerHTML =
      '<div class="crumb"><a href="#/reading">القراءة</a> ' + icon('chev') + ' ' + esc(s.title) + '</div>' +
      '<h1>' + esc(s.title) + '</h1><p class="muted">' + esc(s.intro) + '</p>' +
      '<div class="section">' + body + '</div>' +
      (s.story ? '<div class="section"><div class="section-head"><h2>أسئلة الفهم</h2></div><div id="readQuiz"></div></div>' : '') +
      '<div class="btn-row mt"><a class="btn btn-ghost" href="#/reading">كل الخطوات</a>' +
        (next ? '<a class="btn btn-primary" href="#/reading/' + next.id + '">التالي ' + icon('chev') + '</a>' : '<a class="btn btn-primary" href="#/dictionary">القاموس ' + icon('chev') + '</a>') + '</div>';

    if (s.story) {
      runQuiz(host.querySelector('#readQuiz'), s.story.quiz, {
        pass: 70, backHref: '#/reading',
        onFinish: (c, t, p) => {
          S.setScore('reading-' + s.id, p);
          if (p >= 70) {
            S.setDone('reading-' + s.id, p); S.addXP(12);
            if (d.reading.steps.every((x) => S.isDone('reading-' + x.id))) S.setDone('reading');
          }
        }
      });
    } else {
      const b = document.createElement('button');
      b.className = 'btn btn-primary';
      b.textContent = 'أنهيت هذه الخطوة';
      b.addEventListener('click', () => { S.setDone('reading-' + s.id); S.addXP(6); U.toast('تم'); });
      host.querySelector('.btn-row').prepend(b);
    }
  };

  /* ---------------- listening practice ---------------- */
  V.listening = function (host) {
    const d = D();
    const pool = d.vocab.words.filter((w) => w.en.indexOf(' ') === -1);
    const picks = shuffle(pool).slice(0, 10);
    const qs = picks.map((w) => {
      const wrong = shuffle(pool.filter((x) => x.id !== w.id)).slice(0, 3).map((x) => x.en);
      const opts = shuffle([w.en].concat(wrong));
      return { q: 'استمع واختر الكلمة التي سمعتها', audio: w.en, opts: opts, a: opts.indexOf(w.en), why: w.en + ' = ' + w.ar, wid: w.id };
    });
    host.innerHTML =
      '<div class="crumb"><a href="#/">الرئيسية</a> ' + icon('chev') + ' الاستماع</div>' +
      '<h1>تدريب الاستماع</h1>' +
      '<p class="muted">عشر كلمات من قاموس المستوى. استمع جيدًا ثم اختر الكلمة. كل إجابة تُحفظ في تقدّمك.</p>' +
      '<div id="listenQuiz"></div>';
    runQuiz(host.querySelector('#listenQuiz'), qs, {
      pass: 70,
      onFinish: (c, t, p) => {
        qs.forEach((qq) => S.wordSeen(qq.wid, true));
        S.addXP(Math.round(c * 2));
        if (!S.isDone('listening')) S.setDone('listening', p);
      }
    });
  };

  /* ---------------- writing ---------------- */
  V.writing = function (host) {
    const d = D();
    const letters = d.alphabet.letters;
    host.innerHTML =
      '<div class="crumb"><a href="#/">الرئيسية</a> ' + icon('chev') + ' الكتابة</div>' +
      '<h1>الكتابة</h1>' +
      '<p class="muted">تدريبان: اكتب الحرف بيدك فوق الشكل الباهت، ثم اكتب كلمات تسمعها.</p>' +
      '<div class="section"><div class="section-head"><h2>1) اكتب الحرف</h2></div>' +
        '<div class="chips" id="letterPick">' + letters.map((l, i) => '<button class="chip ' + (i === 0 ? 'on' : '') + '" data-l="' + l.up + '">' + l.up + l.low + '</button>').join('') + '</div>' +
        '<div id="traceHost">' + window.ESS.views.traceWidget('A') + '</div></div>' +
      '<div class="section"><div class="section-head"><h2>2) استمع واكتب الكلمة</h2></div>' +
        '<div id="dictation"></div></div>';

    window.ESS.views.mountTrace(host);
    U.$$('[data-l]', host).forEach((b) => b.addEventListener('click', () => {
      U.$$('[data-l]', host).forEach((x) => x.classList.toggle('on', x === b));
      host.querySelector('#traceHost').innerHTML = window.ESS.views.traceWidget(b.getAttribute('data-l'));
      window.ESS.views.mountTrace(host);
    }));

    const pool = d.vocab.words.filter((w) => w.en.indexOf(' ') === -1 && /^[a-zA-Z]+$/.test(w.en));
    const picks = shuffle(pool).slice(0, 8);
    let i = 0, correct = 0;
    const box = host.querySelector('#dictation');

    function step() {
      if (i >= picks.length) {
        box.innerHTML = '<div class="card center"><h3>انتهى التدريب</h3><p>' + correct + ' من ' + picks.length + ' صحيحة</p>' +
          '<button class="btn btn-primary" id="again">أعد التدريب</button></div>';
        box.querySelector('#again').addEventListener('click', () => { i = 0; correct = 0; step(); });
        if (correct >= 6 && !S.isDone('writing')) { S.setDone('writing', pct(correct, picks.length)); S.addXP(10); }
        return;
      }
      const w = picks[i];
      box.innerHTML = '<div class="card"><div class="q-num">' + (i + 1) + ' من ' + picks.length + '</div>' +
        '<p class="muted">استمع، ثم اكتب الكلمة بحروف إنجليزية صغيرة.</p>' +
        '<div class="mb">' + abtn(w.en, { cls: 'lg', label: 'استمع' }) + '</div>' +
        '<input id="ans" type="text" dir="ltr" autocomplete="off" spellcheck="false" style="width:100%;padding:13px 14px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit">' +
        '<div class="btn-row mt"><button class="btn btn-primary" id="chk">تحقق</button><button class="btn btn-ghost" id="skip">تخطّي</button></div>' +
        '<div id="fb" class="mt"></div></div>';
      const inp = box.querySelector('#ans');
      const restore = U.keepPlace(box, false);
      try { inp.focus({ preventScroll: true }); } catch (e) { inp.focus(); }
      restore(false);
      const check = () => {
        const val = inp.value.trim().toLowerCase();
        const ok = val === w.en.toLowerCase();
        if (ok) correct++;
        box.querySelector('#fb').innerHTML = '<div class="note ' + (ok ? '' : 'warn') + '">' +
          (ok ? 'صحيح: ' + esc(w.en) : 'الصحيح: <b dir="ltr">' + esc(w.en) + '</b>') + ' — ' + esc(w.ar) + '</div>' +
          '<div class="btn-row mt"><button class="btn btn-primary" id="next">التالي</button></div>';
        box.querySelector('#next').addEventListener('click', () => { i++; step(); });
      };
      box.querySelector('#chk').addEventListener('click', check);
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
      box.querySelector('#skip').addEventListener('click', () => { i++; step(); });
    }
    step();
  };

  V.dialogues = function (host) {
    const d = D();
    host.innerHTML =
      '<div class="crumb"><a href="#/">الرئيسية</a> ' + icon('chev') + ' المحادثات</div>' +
      '<h1>المحادثات</h1>' +
      '<p class="muted">محادثتان قصيرتان بالصوت والترجمة. استمع للسطر، أعد نطقه، ثم مثّل الدورين.</p>' +
      '<div class="grid g2">' + d.dialogues.items.map((x) => {
        const isDone = S.isDone('dialogue-' + x.id);
        return '<a class="card" href="#/dialogue/' + x.id + '"><div style="display:flex;gap:8px;align-items:center">' +
          '<span class="pill ' + (isDone ? 'ok' : '') + '">' + x.n + '</span><h3 style="margin:0">' + esc(x.title) + '</h3></div>' +
          '<p class="card-sub mt" dir="ltr">' + esc(x.titleEn) + '</p></a>';
      }).join('') + '</div>';
  };

  V.dialogue = function (host, id) {
    const d = D();
    const x = d.dialogues.items.find((v) => v.id === id);
    if (!x) { host.innerHTML = '<p>المحادثة غير موجودة.</p>'; return; }
    host.innerHTML =
      '<div class="crumb"><a href="#/dialogues">المحادثات</a> ' + icon('chev') + ' ' + esc(x.title) + '</div>' +
      '<h1>' + esc(x.title) + ' <span class="muted" dir="ltr">— ' + esc(x.titleEn) + '</span></h1>' +
      '<p class="muted">' + esc(x.intro) + '</p>' +
      '<div class="btn-row mb"><button class="btn btn-primary" id="playAll">' + icon('play') + ' شغّل المحادثة كاملة</button>' +
        '<button class="btn btn-ghost" id="roleA">أخفِ المتحدث A</button>' +
        '<button class="btn btn-ghost" id="roleB">أخفِ المتحدث B</button></div>' +
      '<div class="dlg" id="dlg">' + x.lines.map((ln, i) =>
        '<div class="line ' + (ln.spk === 'A' ? 'a' : 'b') + '" data-i="' + i + '" data-spk="' + ln.spk + '">' +
        '<div class="who">' + ln.spk + '</div><div class="bubble"><div class="en">' + esc(ln.en) + '</div>' +
        '<div class="ar">' + esc(ln.ar) + '</div></div>' + abtn(ln.en) + '</div>').join('') + '</div>' +
      '<div class="section"><div class="section-head"><h2>أسئلة الفهم</h2></div><div id="dlgQuiz"></div></div>';

    host.querySelector('#playAll').addEventListener('click', () => {
      let i = 0;
      const next = () => {
        if (i >= x.lines.length) return;
        const line = x.lines[i++];
        window.ESS.audio.play(line.en, { onend: () => setTimeout(next, 350) });
      };
      next();
    });
    const hide = (spk, btn) => {
      const on = btn.classList.toggle('on');
      U.$$('.line', host).forEach((l) => {
        if (l.getAttribute('data-spk') === spk) l.style.visibility = on ? 'hidden' : '';
      });
      btn.textContent = on ? 'أظهر المتحدث ' + spk : 'أخفِ المتحدث ' + spk;
    };
    host.querySelector('#roleA').addEventListener('click', (e) => hide('A', e.currentTarget));
    host.querySelector('#roleB').addEventListener('click', (e) => hide('B', e.currentTarget));

    runQuiz(host.querySelector('#dlgQuiz'), x.quiz, {
      pass: 70, backHref: '#/dialogues',
      onFinish: (c, t, p) => { if (p >= 70) { S.setDone('dialogue-' + x.id, p); S.addXP(8); if (d.dialogues.items.every((v) => S.isDone('dialogue-' + v.id))) S.setDone('dialogues'); } }
    });
  };
})();
