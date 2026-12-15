# -*- coding: utf-8 -*-
import io, os
os.chdir(os.path.expanduser('~/ess'))

p = 'assets/store.js'
s = io.open(p, encoding='utf-8').read()
if 'state.points' not in s:
    s = s.replace("    exams: {},     // examId -> { best, last, at, correct, total }",
                  "    exams: {},     // examId -> { best, last, at, correct, total }\n    points: {},    // pointId -> { right, wrong, box, lastType, last }")
    s = s.replace("        state.exams = p.exams || {};",
                  "        state.exams = p.exams || {};\n        state.points = p.points || {};")
    s = s.replace("  function setTheme(t) { state.theme = t; save(); }",
"""  function point(id, correct, type) {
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

  function setTheme(t) { state.theme = t; save(); }""")
    s = s.replace("    isFav, toggleFav, setExam, stats, setTheme, reset, dayKey",
                  "    isFav, toggleFav, setExam, stats, setTheme, reset, dayKey, point, pointStats, mastered")
    io.open(p, 'w', encoding='utf-8').write(s)
    print('store patched')

p = 'assets/core.js'
s = io.open(p, encoding='utf-8').read()
old = """      const after = $('.q-after', host);
      if (after) after.hidden = false;
      fillExplanation();"""
new = """      const after = $('.q-after', host);
      if (after) after.hidden = false;
      fillExplanation();
      /* wrong answer: the same point comes back straight away, worded differently (Arabic) */
      if (answers[idx] !== q.a && q.retry && !q._retried) {
        q._retried = true;
        const nxt = questions[idx + 1];
        if (!(nxt && nxt.isRetry && nxt.point === q.point)) {
          questions.splice(idx + 1, 0, Object.assign({}, q.retry, { _retried: true }));
        }
      }
      if (options.onAnswer) options.onAnswer(q, answers[idx] === q.a);"""
if 'comes back straight away' not in s:
    assert old in s
    s = s.replace(old, new)
    io.open(p, 'w', encoding='utf-8').write(s)
    print('core patched')
print('ok')
