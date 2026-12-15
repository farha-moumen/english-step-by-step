/* ENGLISH STEP BY STEP — question pool.
   Every question belongs to a "point" (one letter, one word, one phonics idea). Each point has
   several differently-worded variants, and an Arabic version of the same point. A missed point
   comes back later with a different variant, never the identical question. */
(function () {
  const D = () => window.ESS.data;

  const shuffle = (a) => {
    const x = a.slice();
    for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; }
    return x;
  };
  const sample = (a, n) => shuffle(a).slice(0, n);
  const uniq = (a) => Array.from(new Set(a));

  /* ---------- letters ---------- */
  function letterPoint(L, all) {
    const others = all.filter((x) => x.id !== L.id);
    const letterOpts = () => {
      const opts = shuffle(uniq([L.up].concat(sample(others, 3).map((x) => x.up))));
      return { opts, a: opts.indexOf(L.up) };
    };
    const wordOpts = () => {
      const otherWords = sample(others, 3).map((x) => x.words[0].en);
      const w = L.words[Math.floor(Math.random() * L.words.length)];
      const opts = shuffle(uniq([w.en].concat(otherWords)));
      return { opts, a: opts.indexOf(w.en), word: w };
    };
    const o1 = letterOpts(), o2 = wordOpts(), o3 = letterOpts(), o4 = letterOpts();
    const w2 = L.words[0], w3 = L.words[1];
    return {
      id: 'letter-' + L.id,
      kind: 'letter',
      variants: [
        { type: 'case', lang: 'en', q: 'Which capital letter matches «' + L.low + '»?', opts: o1.opts, a: o1.a,
          why: 'The small letter ' + L.low + ' is the capital letter ' + L.up + '.' },
        { type: 'case-ar', lang: 'ar', q: 'أي حرف كبير يقابل «' + L.low + '»؟', opts: o1.opts, a: o1.a,
          why: 'الحرف الصغير ' + L.low + ' يقابله الكبير ' + L.up + '.' },
        { type: 'word', lang: 'en', q: 'Which word starts with the letter ' + L.up + '?', opts: o2.opts, a: o2.a,
          why: o2.word.en + ' starts with ' + L.up + ' — it means ' + o2.word.ar + '.' },
        { type: 'word-ar', lang: 'ar', q: 'أي كلمة تبدأ بحرف ' + L.up + '؟', opts: o2.opts, a: o2.a,
          why: o2.word.en + ' تبدأ بحرف ' + L.up + ' ومعناها ' + o2.word.ar + '.' },
        { type: 'listen-name', lang: 'en', q: 'Listen, then choose the letter you hear.', audio: L.say,
          opts: o3.opts, a: o3.a, why: 'You heard the letter ' + L.up + ' — its name is ' + L.nameAr + ' ' + L.ipa + '.' },
        { type: 'sound', lang: 'en', q: 'Which letter does this word start with?', audio: w2.en,
          opts: o4.opts, a: o4.a, why: w2.en + ' starts with ' + L.up + '.' },
        { type: 'listen-name-ar', lang: 'ar', q: 'استمع ثم اختر الحرف الذي سمعته.', audio: L.say,
          opts: o3.opts, a: o3.a, why: 'الحرف المسموع هو ' + L.up + ' واسمه ' + L.nameAr + '.' },
        { type: 'sound-ar', lang: 'ar', q: 'استمع: بأي حرف تبدأ هذه الكلمة؟', audio: w2.en,
          opts: o4.opts, a: o4.a, why: w2.en + ' تبدأ بالحرف ' + L.up + '.' }
      ]
    };
  }

  /* ---------- vocabulary ---------- */
  function vocabPoint(w, pool) {
    const otherAr = sample(pool.filter((x) => x.id !== w.id), 3).map((x) => x.ar);
    const otherEn = sample(pool.filter((x) => x.id !== w.id), 3).map((x) => x.en);
    const a1 = shuffle(uniq([w.ar].concat(otherAr)));
    const a2 = shuffle(uniq([w.en].concat(otherEn)));
    const a3 = shuffle(uniq([w.en].concat(otherEn)));
    const variants = [
      { type: 'en2ar', lang: 'en', q: 'What does «' + w.en + '» mean?', opts: a1, a: a1.indexOf(w.ar),
        why: w.en + ' = ' + w.ar + '. Example: ' + w.ex },
      { type: 'ar2en', lang: 'en', q: 'How do you say «' + w.ar + '» in English?', opts: a2, a: a2.indexOf(w.en),
        why: '«' + w.ar + '» = ' + w.en + '. Example: ' + w.ex },
      { type: 'listen', lang: 'en', q: 'Listen and choose the word you heard.', audio: w.en, opts: a3, a: a3.indexOf(w.en),
        why: 'The word you heard is ' + w.en + ' — ' + w.ar + '.' },
      { type: 'en2ar-ar', lang: 'ar', q: 'ما معنى «' + w.en + '»؟', opts: a1, a: a1.indexOf(w.ar),
        why: w.en + ' = ' + w.ar + '.' },
      { type: 'ar2en-ar', lang: 'ar', q: 'كيف نقول «' + w.ar + '» بالإنجليزية؟', opts: a2, a: a2.indexOf(w.en),
        why: '«' + w.ar + '» = ' + w.en + '.' },
      { type: 'listen-ar', lang: 'ar', q: 'استمع واختر الكلمة التي سمعتها.', audio: w.en, opts: a3, a: a3.indexOf(w.en),
        why: 'الكلمة المسموعة ' + w.en + ' — ' + w.ar + '.' }
    ];
    // example with a gap, when the word really appears in its own example
    try {
      const re = new RegExp('\\b' + w.en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
      if (re.test(w.ex)) {
        const gap = w.ex.replace(re, '_____');
        const g = shuffle(uniq([w.en].concat(otherEn)));
        variants.push({ type: 'gap', lang: 'en', q: 'Complete: ' + gap, opts: g, a: g.indexOf(w.en),
          why: 'The missing word is ' + w.en + ' — ' + w.ar + '.' });
        variants.push({ type: 'gap-ar', lang: 'ar', q: 'أكمل الفراغ: ' + gap, opts: g, a: g.indexOf(w.en),
          why: 'الكلمة الناقصة ' + w.en + ' — ' + w.ar + '.' });
      }
    } catch (e) {}
    return { id: 'word-' + w.id, kind: 'vocab', variants: variants };
  }

  /* ---------- phonics ---------- */
  function phonicsPoints(lesson, allLessons) {
    const otherWords = [];
    allLessons.forEach((l) => { if (l.id !== lesson.id) l.examples.forEach((e) => otherWords.push(e)); });
    const points = [];
    lesson.examples.forEach((e, i) => {
      const opts = shuffle(uniq([e.en].concat(sample(otherWords, 3).map((x) => x.en))));
      const arOpts = shuffle(uniq([e.ar].concat(sample(otherWords, 3).map((x) => x.ar))));
      points.push({
        id: 'ph-' + lesson.id + '-ex' + i, kind: 'phonics',
        variants: [
          { type: 'listen', lang: 'en', q: 'Listen and choose the word you heard.', audio: e.en, opts: opts, a: opts.indexOf(e.en),
            why: e.en + ' = ' + e.ar + (e.note ? ' — ' + e.note : '') },
          { type: 'meaning', lang: 'en', q: 'What does «' + e.en + '» mean?', opts: arOpts, a: arOpts.indexOf(e.ar),
            why: e.en + ' = ' + e.ar },
          { type: 'meaning-ar', lang: 'ar', q: 'ما معنى «' + e.en + '»؟', opts: arOpts, a: arOpts.indexOf(e.ar),
            why: e.en + ' = ' + e.ar }
        ]
      });
    });
    lesson.quiz.forEach((q, i) => {
      points.push({
        id: 'ph-' + lesson.id + '-q' + i, kind: 'phonics',
        variants: [{ type: 'quiz', lang: 'ar', q: q.q, opts: q.opts, a: q.a, why: q.why }]
      });
    });
    return points;
  }

  /* ---------- pools ---------- */
  function letterPoints() {
    const all = D().alphabet.letters;
    return all.map((L) => letterPoint(L, all));
  }
  function vocabPoints(topic) {
    const all = D().vocab.words;
    const pool = topic ? all.filter((w) => w.topic === topic) : all;
    return pool.map((w) => vocabPoint(w, pool.length >= 4 ? pool : all));
  }
  function phonicsAll() {
    const ls = D().phonics.lessons;
    let out = [];
    ls.forEach((l) => { out = out.concat(phonicsPoints(l, ls)); });
    return out;
  }

  /* pick a variant for a point, avoiding the type that was just missed */
  function pickVariant(point, avoidType) {
    /* a round always asks in English first; the Arabic wording is only used to re-ask a miss */
    let vs = point.variants.filter((v) => v.lang === 'en');
    if (!vs.length) vs = point.variants;
    if (avoidType) {
      const alt = vs.filter((v) => v.type !== avoidType);
      if (alt.length) vs = alt;
    }
    const v = vs[Math.floor(Math.random() * vs.length)];
    return {
      point: point.id, kind: point.kind, type: v.type, lang: v.lang,
      q: v.q, opts: v.opts, a: v.a, why: v.why, audio: v.audio,
      retry: arabicVersion(point, v)
    };
  }

  /* the same point asked again in Arabic, used right after a wrong answer */
  function arabicVersion(point, used) {
    const ar = point.variants.filter((v) => v.lang === 'ar' && v.type !== used.type);
    const same = point.variants.filter((v) => v.type === used.type + '-ar');
    const pool = same.length ? same : ar;
    if (!pool.length) return null;
    const v = pool[0];
    return { point: point.id, kind: point.kind, type: v.type, lang: 'ar', q: v.q, opts: v.opts, a: v.a, why: v.why, audio: v.audio, isRetry: true };
  }

  function buildRound(points, n) {
    const chosen = sample(points, Math.min(n || points.length, points.length));
    return chosen.map((p) => pickVariant(p));
  }

  /* ---------- exams ---------- */
  function unitExam(unitId, n) {
    const d = D();
    const unit = d.levels.units.find((u) => u.id === unitId);
    if (!unit) return [];
    const t = unit.lessons[0].type;
    const ref = unit.lessons[0].ref;
    if (t === 'letter' || unitId === 'u2') return buildRound(letterPoints(), n || 12);
    if (t === 'phonics') {
      const ls = d.phonics.lessons;
      const lesson = ls.find((l) => l.id === ref);
      return buildRound(phonicsPoints(lesson, ls), n || 8);
    }
    if (t === 'vocab') return buildRound(vocabPoints(), n || 12);
    if (t === 'exam') {
      const ex = d.exams.exams[0];
      return ex.questions.map((q) => Object.assign({}, q, { point: 'final-' + q.id }));
    }
    if (t === 'reading') {
      const s = d.reading.steps.find((x) => x.story);
      return s.story.quiz.map((q, i) => Object.assign({}, q, { point: 'reading-q' + i }));
    }
    if (t === 'dialogues') {
      let out = [];
      d.dialogues.items.forEach((dl) => dl.quiz.forEach((q, i) =>
        out.push(Object.assign({}, q, { point: 'dlg-' + dl.id + '-' + i }))));
      return out;
    }
    return [];
  }

  /* questions for the points she has missed, each with a different wording */
  function reviewRound(limit) {
    const st = window.ESS.store.state();
    const missed = Object.entries(st.points || {})
      .filter(([, p]) => (p.wrong || 0) > 0)
      .sort((a, b) => (b[1].wrong || 0) - (a[1].wrong || 0))
      .slice(0, limit || 10);
    const byId = {};
    letterPoints().forEach((p) => { byId[p.id] = p; });
    vocabPoints().forEach((p) => { byId[p.id] = p; });
    phonicsAll().forEach((p) => { byId[p.id] = p; });
    const out = [];
    missed.forEach(([id, p]) => {
      if (byId[id]) out.push(pickVariant(byId[id], p.lastType));
    });
    return out;
  }

  function pointsById(id) {
    let found = null;
    letterPoints().forEach((p) => { if (p.id === id) found = p; });
    if (found) return found;
    vocabPoints().forEach((p) => { if (p.id === id) found = p; });
    if (found) return found;
    phonicsAll().forEach((p) => { if (p.id === id) found = p; });
    return found;
  }

  window.ESS = window.ESS || {};
  window.ESS.q = {
    letterPoints, vocabPoints, phonicsAll, unitExam, reviewRound, buildRound, pickVariant, pointsById, shuffle, sample
  };
})();
