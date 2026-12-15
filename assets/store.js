/* ENGLISH STEP BY STEP — local progress store (no account, everything stays on the device) */
(function () {
  const KEY = 'ess_state_v1';
  const DAY = 86400000;
  const blank = () => ({
    v: 1,
    theme: 'auto',
    xp: 0,
    streak: { count: 0, last: null },
    lessons: {},   // lessonId -> { done, score, at }
    words: {},     // wordId -> { seen, right, wrong, box, due, last }
    favs: [],      // wordId
    exams: {},     // examId -> { best, last, at, correct, total }
    points: {},    // pointId -> { right, wrong, box, lastType, last }
    daily: { date: null, xp: 0 },
    activity: []   // [{ d, xp, lessons }]
  });

  let state = blank();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const p = JSON.parse(raw);
        state = Object.assign(blank(), p);
        state.streak = Object.assign({ count: 0, last: null }, p.streak || {});
        state.daily = Object.assign({ date: null, xp: 0 }, p.daily || {});
        state.lessons = p.lessons || {};
        state.words = p.words || {};
        state.exams = p.exams || {};
        state.points = p.points || {};
        state.favs = p.favs || [];
        state.activity = p.activity || [];
      }
    } catch (e) { state = blank(); }
    return state;
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  function dayKey(d) {
    const x = d ? new Date(d) : new Date();
    return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  }

  function touchDay() {
    const t = dayKey();
    if (state.streak.last === t) return;
    const y = dayKey(Date.now() - DAY);
    state.streak.count = state.streak.last === y ? (state.streak.count || 0) + 1 : 1;
    state.streak.last = t;
    if (state.daily.date !== t) { state.daily.date = t; state.daily.xp = 0; }
    if (!state.activity.some((a) => a.d === t)) state.activity.push({ d: t, xp: 0, lessons: 0 });
    state.activity = state.activity.slice(-90);
    save();
    if (state.streak.count > 1) {
      try { if (window.ESS.onMilestone) window.ESS.onMilestone('streak', null); } catch (e) {} /* cheer-streak */
    }
  }

  function addXP(n) {
    if (!n) return;
    touchDay();
    state.xp = (state.xp || 0) + n;
    state.daily.xp = (state.daily.xp || 0) + n;
    const a = state.activity.find((x) => x.d === dayKey());
    if (a) a.xp += n;
    save();
  }

  function isDone(id) { return !!(state.lessons[id] && state.lessons[id].done); }

  function setDone(id, score) {
    const prev = state.lessons[id] || {};
    state.lessons[id] = {
      done: true,
      score: score == null ? (prev.score == null ? null : prev.score) : score,
      at: Date.now()
    };
    touchDay();
    const a = state.activity.find((x) => x.d === dayKey());
    if (a) a.lessons = Object.values(state.lessons).filter((l) => l.at && dayKey(l.at) === a.d).length;
    save();
    const kind = String(id).indexOf('exam-') === 0 ? 'exam' : String(id).indexOf('unit') !== -1 ? 'unit'
      : String(id).indexOf('letter-') === 0 ? 'letter' : 'lesson';
    try { if (window.ESS.onMilestone) window.ESS.onMilestone(kind, id); } catch (e) {}
  }

  function setScore(id, score) {
    if (!state.lessons[id]) state.lessons[id] = { done: false };
    state.lessons[id].score = score;
    state.lessons[id].at = Date.now();
    save();
  }

  function wordSeen(id, correct) {
    const w = state.words[id] || { seen: 0, right: 0, wrong: 0, box: 0, due: null, last: null };
    w.seen++;
    if (correct) { w.right++; w.box = Math.min(5, (w.box || 0) + 1); } else { w.wrong++; w.box = 0; }
    w.last = Date.now();
    w.due = Date.now() + [0.5, 1, 2, 4, 7, 14][w.box] * DAY;
    state.words[id] = w;
    touchDay();
    save();
  }

  function isFav(id) { return state.favs.indexOf(id) !== -1; }
  function toggleFav(id) {
    const i = state.favs.indexOf(id);
    if (i === -1) state.favs.push(id); else state.favs.splice(i, 1);
    save();
    return i === -1;
  }

  function setExam(id, res) {
    const prev = state.exams[id] || { best: 0 };
    const passed = (res.pct || 0) >= 70;
    state.exams[id] = {
      best: Math.max(prev.best || 0, res.pct),
      last: res.pct,
      at: Date.now(),
      correct: res.correct,
      total: res.total
    };
    touchDay();
    save();
    if (passed && (!prev.best || res.pct > prev.best)) {
      try { if (window.ESS.onMilestone) window.ESS.onMilestone(String(id).indexOf('unit-') === 0 ? 'unit' : 'exam', id); } catch (e) {}
    }
  }

  function stats() {
    const lessons = Object.values(state.lessons).filter((l) => l.done).length;
    const words = Object.keys(state.words).length;
    const mastered = Object.values(state.words).filter((w) => (w.box || 0) >= 3).length;
    const weak = Object.entries(state.words)
      .filter(([, w]) => w.wrong > 0 && w.wrong >= w.right)
      .map(([id, w]) => ({ id, wrong: w.wrong, right: w.right }))
      .sort((a, b) => b.wrong - a.wrong);
    const exams = state.exams;
    const examBest = Object.values(exams).reduce((m, e) => Math.max(m, e.best || 0), 0);
    return { xp: state.xp || 0, streak: state.streak.count || 0, lessons, words, mastered, weak, exams, examBest,
             favs: state.favs.length, todayXP: state.daily.date === dayKey() ? state.daily.xp : 0 };
  }

  function point(id, correct, type) {
    if (!id) return;
    const p = state.points[id] || { right: 0, wrong: 0, box: 0, lastType: null, last: null };
    if (correct) { p.right++; p.box = Math.min(5, (p.box || 0) + 1); }
    else { p.wrong++; p.box = 0; }
    if (type) p.lastType = type;
    p.last = Date.now();
    state.points[id] = p;
    save();
  }

  function pointStats(id) { return state.points[id] || null; }

  function mastered(prefix) {
    const out = {};
    Object.entries(state.points).forEach(([k, v]) => {
      if (!prefix || k.indexOf(prefix) === 0) out[k] = v;
    });
    return out;
  }

  function setTheme(t) { state.theme = t; save(); }

  function reset() { state = blank(); save(); }

  window.ESS = window.ESS || {};
  window.ESS.store = {
    load, save, state: () => state, addXP, isDone, setDone, setScore, wordSeen,
    isFav, toggleFav, setExam, stats, setTheme, reset, dayKey, point, pointStats, mastered
  };
})();
