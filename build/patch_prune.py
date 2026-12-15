# -*- coding: utf-8 -*-
import io, os
os.chdir(os.path.expanduser('~/ess'))
p = 'build/prune.py'
s = io.open(p, encoding='utf-8').read()
if 'talk.json' not in s:
    s = s.replace("exams = load('exams.json')['exams']", "exams = load('exams.json')['exams']\ntalk = load('talk.json')")
    s = s.replace("for e in exams:",
                  "for sc in talk['scenarios']:\n    for st in sc['steps']:\n        texts.add(st['en'])\n        for o in st['opts']:\n            if o['ok']:\n                texts.add(o['en'])\nfor e in exams:")
    io.open(p, 'w', encoding='utf-8').write(s)
    print('prune patched')

p = 'build/verify.js'
s = io.open(p, encoding='utf-8').read()
if 'talk' not in s.split('\n')[2]:
    s = s.replace("for (const f of ['levels', 'alphabet', 'phonics', 'vocab', 'reading', 'dialogues', 'exams'])",
                  "for (const f of ['levels', 'alphabet', 'phonics', 'vocab', 'reading', 'dialogues', 'exams', 'talk'])")
    s = s.replace("data.exams.exams.forEach((e) => e.questions.forEach((q) => { if (q.audio) texts.add(q.audio); }));",
                  "data.exams.exams.forEach((e) => e.questions.forEach((q) => { if (q.audio) texts.add(q.audio); }));\ndata.talk.scenarios.forEach((sc) => sc.steps.forEach((st) => { texts.add(st.en); st.opts.forEach((o) => { if (o.ok) texts.add(o.en); }); }));")
    io.open(p, 'w', encoding='utf-8').write(s)
    print('verify patched')
print('ok')
