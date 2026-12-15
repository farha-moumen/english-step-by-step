# -*- coding: utf-8 -*-
import io, os
os.chdir(os.path.expanduser('~/ess'))

# index.html
p = 'index.html'
s = io.open(p, encoding='utf-8').read()
if 'views5.js' not in s:
    s = s.replace('<script src="./assets/profile.js"></script>',
                  '<script src="./assets/views5.js"></script>\n<script src="./assets/profile.js"></script>')
    io.open(p, 'w', encoding='utf-8').write(s)
    print('index patched')

# app.js: data file, routes, titles
p = 'assets/app.js'
s = io.open(p, encoding='utf-8').read()
if 'talk.json' not in s:
    s = s.replace("    exams: './assets/data/exams.json'", "    exams: './assets/data/exams.json',\n    talk: './assets/data/talk.json'")
    s = s.replace("    [/^\\/shadowing$/, 'shadowing', 0],",
                  "    [/^\\/shadowing$/, 'shadowing', 0],\n    [/^\\/talk$/, 'talk', 0],\n    [/^\\/talk\\/([a-z0-9-]+)$/, 'talkScenario', 1],")
    s = s.replace("dialogue: 'محادثة', shadowing: 'الترديد',",
                  "dialogue: 'محادثة', shadowing: 'الترديد', talk: 'تدريب المحادثة', talkScenario: 'محادثة',")
    s = s.replace('<li><a href="#/shadowing">الترديد</a></li>',
                  '<li><a href="#/shadowing">الترديد</a></li><li><a href="#/talk">تدريب المحادثة</a></li>')
    io.open(p, 'w', encoding='utf-8').write(s)
    print('app patched')

# home card
p = 'assets/views.js'
s = io.open(p, encoding='utf-8').read()
if '#/talk' not in s:
    s = s.replace("          card('#/shadowing', 'mic', 'الترديد', 'اسمع، سجّل صوتك، قارن') +",
                  "          card('#/shadowing', 'mic', 'الترديد', 'اسمع، سجّل صوتك، قارن') +\n          card('#/talk', 'head', 'تدريب المحادثة', 'مواقف حقيقية مع تصحيح') +")
    io.open(p, 'w', encoding='utf-8').write(s)
    print('home patched')

# sw
p = 'sw.js'
s = io.open(p, encoding='utf-8').read()
s = s.replace("const VERSION = 'ess-shell-v1.2.0';", "const VERSION = 'ess-shell-v1.3.0';")
if 'views5.js' not in s:
    s = s.replace("  './assets/profile.js',", "  './assets/views5.js',\n  './assets/profile.js',")
if 'talk.json' not in s:
    s = s.replace("  './assets/data/exams.json',", "  './assets/data/exams.json',\n  './assets/data/talk.json',")
io.open(p, 'w', encoding='utf-8').write(s)
print('sw patched')
