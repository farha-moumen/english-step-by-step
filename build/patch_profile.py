# -*- coding: utf-8 -*-
import io, os
os.chdir(os.path.expanduser('~/ess'))

# ---------- 1) rounds must ask in English first ----------
p = 'assets/questions.js'
s = io.open(p, encoding='utf-8').read()
old = """  function pickVariant(point, avoidType) {
    let vs = point.variants;
    if (avoidType) {
      const alt = vs.filter((v) => v.type !== avoidType);
      if (alt.length) vs = alt;
    }"""
new = """  function pickVariant(point, avoidType) {
    /* a round always asks in English first; the Arabic wording is only used to re-ask a miss */
    let vs = point.variants.filter((v) => v.lang === 'en');
    if (!vs.length) vs = point.variants;
    if (avoidType) {
      const alt = vs.filter((v) => v.type !== avoidType);
      if (alt.length) vs = alt;
    }"""
assert old in s
s = s.replace(old, new)
io.open(p, 'w', encoding='utf-8').write(s)
print('questions patched')

# ---------- 2) milestones fire from the store ----------
p = 'assets/store.js'
s = io.open(p, encoding='utf-8').read()
if 'onMilestone' not in s:
    s = s.replace("""    touchDay();
    const a = state.activity.find((x) => x.d === dayKey());
    if (a) a.lessons = Object.values(state.lessons).filter((l) => l.at && dayKey(l.at) === a.d).length;
    save();""",
"""    touchDay();
    const a = state.activity.find((x) => x.d === dayKey());
    if (a) a.lessons = Object.values(state.lessons).filter((l) => l.at && dayKey(l.at) === a.d).length;
    save();
    const kind = String(id).indexOf('exam-') === 0 ? 'exam' : String(id).indexOf('unit') !== -1 ? 'unit'
      : String(id).indexOf('letter-') === 0 ? 'letter' : 'lesson';
    try { if (window.ESS.onMilestone) window.ESS.onMilestone(kind, id); } catch (e) {}""")
    s = s.replace("""  function setExam(id, res) {
    const prev = state.exams[id] || { best: 0 };""",
"""  function setExam(id, res) {
    const prev = state.exams[id] || { best: 0 };
    const passed = (res.pct || 0) >= 70;""")
    s = s.replace("""      total: res.total
    };
    touchDay();
    save();
  }""",
"""      total: res.total
    };
    touchDay();
    save();
    if (passed && (!prev.best || res.pct > prev.best)) {
      try { if (window.ESS.onMilestone) window.ESS.onMilestone(String(id).indexOf('unit-') === 0 ? 'unit' : 'exam', id); } catch (e) {}
    }
  }""")
    io.open(p, 'w', encoding='utf-8').write(s)
    print('store milestones patched')

# ---------- 3) streak day ----------
if 'onMilestone' in s and "cheer-streak" not in s:
    s = io.open(p, encoding='utf-8').read()
    s = s.replace("""    state.activity = state.activity.slice(-90);
    save();""",
"""    state.activity = state.activity.slice(-90);
    save();
    if (state.streak.count > 1) {
      try { if (window.ESS.onMilestone) window.ESS.onMilestone('streak', null); } catch (e) {} /* cheer-streak */
    }""")
    io.open(p, 'w', encoding='utf-8').write(s)
    print('streak patched')

# ---------- 4) load profile.js + first run ----------
p = 'index.html'
s = io.open(p, encoding='utf-8').read()
if 'profile.js' not in s:
    s = s.replace('<script src="./assets/app.js"></script>',
                  '<script src="./assets/profile.js"></script>\n<script src="./assets/app.js"></script>')
    io.open(p, 'w', encoding='utf-8').write(s)
    print('index patched')

p = 'assets/app.js'
s = io.open(p, encoding='utf-8').read()
if 'askName' not in s:
    s = s.replace("""    loadData().then(() => {
      render();""",
"""    loadData().then(() => {
      render();
      if (!window.ESS.profile.name()) setTimeout(() => window.ESS.profile.askName(), 600);""")
    io.open(p, 'w', encoding='utf-8').write(s)
    print('app first-run patched')

# ---------- 5) name row on the progress page ----------
p = 'assets/views3.js'
s = io.open(p, encoding='utf-8').read()
if 'profile.settingsRow' not in s:
    old = "      '<h1>إنجازاتي</h1>' +"
    new = "      '<h1>إنجازاتي</h1>' +\n      window.ESS.profile.settingsRow() +"
    assert old in s
    s = s.replace(old, new)
    old2 = "    host.querySelector('#resetBtn').addEventListener('click', () => {"
    new2 = "    window.ESS.profile.mountSettingsRow(host);\n    host.querySelector('#resetBtn').addEventListener('click', () => {"
    assert old2 in s
    s = s.replace(old2, new2)
    io.open(p, 'w', encoding='utf-8').write(s)
    print('progress patched')

# ---------- 6) sw precache ----------
p = 'sw.js'
s = io.open(p, encoding='utf-8').read()
s = s.replace("const VERSION = 'ess-shell-v1.1.1';", "const VERSION = 'ess-shell-v1.2.0';")
if 'profile.js' not in s:
    s = s.replace("  './assets/app.js',", "  './assets/profile.js',\n  './assets/app.js',")
io.open(p, 'w', encoding='utf-8').write(s)
print('sw patched')
