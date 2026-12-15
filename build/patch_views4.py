# -*- coding: utf-8 -*-
import io, os
os.chdir(os.path.expanduser('~/ess'))

# ---- index.html: load the new scripts ----
p = 'index.html'
s = io.open(p, encoding='utf-8').read()
if 'questions.js' not in s:
    s = s.replace('<script src="./assets/views3.js"></script>',
                  '<script src="./assets/views3.js"></script>\n<script src="./assets/questions.js"></script>\n<script src="./assets/views4.js"></script>')
    io.open(p, 'w', encoding='utf-8').write(s)
    print('index patched')

# ---- app.js: route + title + footer link ----
p = 'assets/app.js'
s = io.open(p, encoding='utf-8').read()
if '/shadowing' not in s:
    s = s.replace("    [/^\\/writing$/, 'writing', 0],",
                  "    [/^\\/writing$/, 'writing', 0],\n    [/^\\/shadowing$/, 'shadowing', 0],")
    s = s.replace("dialogue: 'محادثة', tests: 'الاختبارات',",
                  "dialogue: 'محادثة', shadowing: 'الترديد', tests: 'الاختبارات',")
    s = s.replace("'<li><a href=\"#/listening\">الاستماع</a></li><li><a href=\"#/writing\">الكتابة</a></li>';",
                  "'<li><a href=\"#/listening\">الاستماع</a></li><li><a href=\"#/writing\">الكتابة</a></li><li><a href=\"#/shadowing\">الترديد</a></li>';")
    io.open(p, 'w', encoding='utf-8').write(s)
    print('app patched')

# ---- styles: letter strip ----
p = 'assets/styles.css'
s = io.open(p, encoding='utf-8').read()
if '.azstrip' not in s:
    s += """
/* letter strip + grouped letters */
.azstrip{position:sticky;top:62px;z-index:30;display:flex;flex-wrap:wrap;gap:6px;padding:10px;background:var(--card);border:1px solid var(--line);border-radius:14px;margin:0 0 14px;box-shadow:var(--shadow)}
.az{width:40px;height:40px;display:grid;place-items:center;border-radius:10px;background:var(--chip);color:var(--ink);font-weight:700;font-family:Georgia,serif;font-size:.95rem}
.az:hover{background:var(--blue);color:#fff}
.az.done{background:color-mix(in srgb,var(--green) 18%,var(--card));color:var(--green)}
.letter-block{scroll-margin-top:132px;margin-bottom:14px}
@media (max-width:720px){ .azstrip{top:62px} .az{width:34px;height:34px;font-size:.85rem} .letter-block{scroll-margin-top:150px} }
"""
    io.open(p, 'w', encoding='utf-8').write(s)
    print('css patched')

# ---- service worker: precache the new files ----
p = 'sw.js'
s = io.open(p, encoding='utf-8').read()
s = s.replace("const VERSION = 'ess-shell-v1.0.2';", "const VERSION = 'ess-shell-v1.1.0';")
if 'questions.js' not in s:
    s = s.replace("  './assets/views3.js',", "  './assets/views3.js',\n  './assets/questions.js',\n  './assets/views4.js',")
io.open(p, 'w', encoding='utf-8').write(s)
print('sw patched')

# ---- home: shadowing card ----
p = 'assets/views.js'
s = io.open(p, encoding='utf-8').read()
old = "          card('#/reading', 'head', 'القراءة والاستماع', '4 خطوات متدرجة') +"
new = "          card('#/reading', 'head', 'القراءة والاستماع', '4 خطوات متدرجة') +\n          card('#/shadowing', 'mic', 'الترديد', 'اسمع، سجّل صوتك، قارن') +"
if old in s and 'shadowing' not in s:
    s = s.replace(old, new)
    io.open(p, 'w', encoding='utf-8').write(s)
    print('home patched')
print('done')
