/* ENGLISH STEP BY STEP — shared helpers and the quiz engine */
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const icon = (n, cls) => '<svg class="ic ' + (cls || '') + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>';

  function toast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.innerHTML = '<div>' + esc(msg) + '</div>';
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function openSheet(html) {
    const s = $('#sheet');
    s.innerHTML = '<button class="x-close" type="button" aria-label="إغلاق">' + icon('close') + '</button>' + html;
    s.hidden = false;
    $('#sheetBackdrop').hidden = false;
    $('.x-close', s).addEventListener('click', closeSheet);
    $('#sheetBackdrop').addEventListener('click', closeSheet, { once: true });
    s.scrollTop = 0;
  }
  function closeSheet() { $('#sheet').hidden = true; $('#sheetBackdrop').hidden = true; }

  /* audio button */
  function abtn(text, opts) {
    opts = opts || {};
    return '<button class="abtn ' + (opts.cls || '') + '" type="button" data-say="' + esc(text) + '"' +
      (opts.rate ? ' data-rate="' + opts.rate + '"' : '') +
      ' aria-label="استمع" title="استمع">' + icon('play') + (opts.label ? '<span>' + esc(opts.label) + '</span>' : '') + '</button>';
  }

  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

  function bar(p) {
    return '<div class="bar"><span style="width:' + Math.max(0, Math.min(100, p)) + '%"></span></div>';
  }

  /* ---------------- quiz engine ----------------
     questions: [{ q, opts:[...], a:index, why, audio? }]
     opts: { pass, onFinish(correct,total), title } */
  function runQuiz(host, questions, options) {
    options = options || {};
    let idx = 0;
    const answers = [];
    host.innerHTML = '';

    function render() {
      const q = questions[idx];
      const answered = answers[idx] != null;
      const isLast = idx === questions.length - 1;
      host.innerHTML =
        '<div class="q-wrap">' +
        '<div class="q-num">السؤال ' + (idx + 1) + ' من ' + questions.length + '</div>' +
        bar(((idx) / questions.length) * 100) +
        '<h3 class="q-text mt">' + esc(q.q) + '</h3>' +
        (q.audio ? '<div class="q-audio">' + abtn(q.audio, { cls: 'lg', label: 'استمع' }) + '</div>' : '') +
        '<div class="opts">' +
        q.opts.map((o, i) => {
          let cls = 'opt';
          let mark = '';
          if (answered) {
            if (i === q.a) { cls += ' right'; mark = '✓'; }
            else if (i === answers[idx]) { cls += ' wrong'; mark = '✕'; }
          }
          return '<button class="' + cls + '" type="button" data-i="' + i + '">' +
            '<span class="onum">' + (i + 1) + '.</span><span>' + esc(o) + '</span>' +
            (mark ? '<span class="mark">' + mark + '</span>' : '') + '</button>';
        }).join('') +
        '</div>' +
        (answered ? '<div class="why"><b>' + (answers[idx] === q.a ? 'إجابة صحيحة. ' : 'الإجابة الصحيحة: ' + esc(q.opts[q.a]) + '. ') + '</b>' + esc(q.why || '') + '</div>' : '') +
        '<div class="btn-row mt">' +
        (idx > 0 ? '<button class="btn btn-ghost" type="button" data-nav="-1">السابق</button>' : '') +
        (answered ? '<button class="btn btn-primary" type="button" data-nav="1">' + (isLast ? 'عرض النتيجة' : 'التالي') + '</button>' : '') +
        '</div></div>';

      $$('.opt', host).forEach((b) => b.addEventListener('click', () => {
        if (answers[idx] != null) return;
        answers[idx] = parseInt(b.getAttribute('data-i'), 10);
        render();
      }));
      $$('[data-nav]', host).forEach((b) => b.addEventListener('click', () => {
        const d = parseInt(b.getAttribute('data-nav'), 10);
        if (d > 0 && idx === questions.length - 1) return finish();
        idx = Math.max(0, Math.min(questions.length - 1, idx + d));
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }));
    }

    function finish() {
      let correct = 0;
      questions.forEach((q, i) => { if (answers[i] === q.a) correct++; });
      const total = questions.length;
      const p = pct(correct, total);
      const pass = options.pass == null ? 70 : options.pass;
      const ok = p >= pass;
      const wrong = questions.map((q, i) => ({ q, i })).filter((x) => answers[x.i] !== x.q.a);
      host.innerHTML =
        '<div class="q-wrap center">' +
        '<div class="score-big ' + (ok ? 'pass' : 'fail') + '">' + p + '%</div>' +
        '<p class="muted">' + correct + ' من ' + total + ' إجابة صحيحة' +
        (pass ? ' — النجاح من ' + pass + '%' : '') + '</p>' +
        '<div class="note ' + (ok ? '' : 'warn') + '">' + (ok ? 'أحسنت! لقد اجتزت هذا الاختبار.' : 'لم تصل إلى نسبة النجاح بعد. راجع الأخطاء ثم أعد المحاولة.') + '</div>' +
        (wrong.length ? '<div class="hr"></div><h3>راجع هذه الأخطاء</h3>' + wrong.map((x) =>
          '<div class="card pad-sm mb"><p><b>السؤال:</b> ' + esc(x.q.q) + '</p>' +
          '<p><b>إجابتك:</b> ' + esc(x.q.opts[answers[x.i]] || 'لم تُجب') + '</p>' +
          '<p><b>الصحيح:</b> ' + esc(x.q.opts[x.q.a]) + '</p>' +
          '<p class="muted">' + esc(x.q.why || '') + '</p></div>').join('') : '') +
        '<div class="btn-row mt" style="justify-content:center">' +
        '<button class="btn btn-primary" type="button" data-retry>أعد المحاولة</button>' +
        (options.backHref ? '<a class="btn btn-ghost" href="' + options.backHref + '">رجوع</a>' : '') +
        '</div></div>';
      $('[data-retry]', host).addEventListener('click', () => { idx = 0; answers.length = 0; render(); });
      if (options.onFinish) options.onFinish(correct, total, p);
    }

    render();
  }

  /* word row used by the dictionary and topic lists */
  function wordRow(w, opts) {
    opts = opts || {};
    const fav = window.ESS.store.isFav(w.id);
    return '<div class="wrow" data-word="' + esc(w.id) + '">' +
      '<div class="emoji">' + (opts.emoji || '🔤') + '</div>' +
      '<div class="grow">' +
      '<div class="en">' + esc(w.en) + '</div>' +
      '<div class="ar">' + esc(w.ar) + ' · <span class="muted">' + esc(w.pos || '') + '</span></div>' +
      '<div class="ex">' + esc(w.ex || '') + '</div>' +
      '<div class="exar">' + esc(w.exAr || '') + '</div>' +
      '</div>' +
      '<div style="display:flex;flex-direction:column;gap:6px;align-items:center">' +
      abtn(w.en) + abtn(w.ex || w.en, { label: 'مثال' }) +
      '<button class="star-btn ' + (fav ? 'on' : '') + '" type="button" data-fav="' + esc(w.id) + '" aria-label="المفضلة">' +
      icon(fav ? 'star' : 'star-o') + '</button>' +
      '</div></div>';
  }

  window.ESS = window.ESS || {};
  window.ESS.ui = { $, $$, esc, icon, toast, openSheet, closeSheet, abtn, bar, pct, runQuiz, wordRow };
})();
