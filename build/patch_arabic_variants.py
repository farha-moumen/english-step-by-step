# -*- coding: utf-8 -*-
import io, os
os.chdir(os.path.expanduser('~/ess'))
p = 'assets/questions.js'
s = io.open(p, encoding='utf-8').read()

old = """        { type: 'sound', lang: 'en', q: 'Which letter does this word start with?', audio: w2.en,
          opts: o4.opts, a: o4.a, why: w2.en + ' starts with ' + L.up + '.' }"""
new = """        { type: 'sound', lang: 'en', q: 'Which letter does this word start with?', audio: w2.en,
          opts: o4.opts, a: o4.a, why: w2.en + ' starts with ' + L.up + '.' },
        { type: 'listen-name-ar', lang: 'ar', q: 'استمع ثم اختر الحرف الذي سمعته.', audio: L.say,
          opts: o3.opts, a: o3.a, why: 'الحرف المسموع هو ' + L.up + ' واسمه ' + L.nameAr + '.' },
        { type: 'sound-ar', lang: 'ar', q: 'استمع: بأي حرف تبدأ هذه الكلمة؟', audio: w2.en,
          opts: o4.opts, a: o4.a, why: w2.en + ' تبدأ بالحرف ' + L.up + '.' }"""
if 'listen-name-ar' not in s:
    assert old in s
    s = s.replace(old, new)

old2 = """      { type: 'ar2en-ar', lang: 'ar', q: 'كيف نقول «' + w.ar + '» بالإنجليزية؟', opts: a2, a: a2.indexOf(w.en),
        why: '«' + w.ar + '» = ' + w.en + '.' }"""
new2 = """      { type: 'ar2en-ar', lang: 'ar', q: 'كيف نقول «' + w.ar + '» بالإنجليزية؟', opts: a2, a: a2.indexOf(w.en),
        why: '«' + w.ar + '» = ' + w.en + '.' },
      { type: 'listen-ar', lang: 'ar', q: 'استمع واختر الكلمة التي سمعتها.', audio: w.en, opts: a3, a: a3.indexOf(w.en),
        why: 'الكلمة المسموعة ' + w.en + ' — ' + w.ar + '.' }"""
if "type: 'listen-ar'" not in s:
    assert old2 in s
    s = s.replace(old2, new2)

old3 = """        variants.push({ type: 'gap', lang: 'en', q: 'Complete: ' + gap, opts: g, a: g.indexOf(w.en),
          why: 'The missing word is ' + w.en + ' — ' + w.ar + '.' });"""
new3 = """        variants.push({ type: 'gap', lang: 'en', q: 'Complete: ' + gap, opts: g, a: g.indexOf(w.en),
          why: 'The missing word is ' + w.en + ' — ' + w.ar + '.' });
        variants.push({ type: 'gap-ar', lang: 'ar', q: 'أكمل الفراغ: ' + gap, opts: g, a: g.indexOf(w.en),
          why: 'الكلمة الناقصة ' + w.en + ' — ' + w.ar + '.' });"""
if "gap-ar" not in s:
    assert old3 in s
    s = s.replace(old3, new3)
io.open(p, 'w', encoding='utf-8').write(s)
print('patched questions.js')
