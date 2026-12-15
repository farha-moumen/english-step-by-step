# -*- coding: utf-8 -*-
import io, os
os.chdir(os.path.expanduser('~/ess'))

# 1) css: answered options must not look disabled, and the revealed block needs a little space
p = 'assets/styles.css'
s = io.open(p, encoding='utf-8').read()
if '.opt[disabled]' not in s:
    s = s.replace(".opt .mark{margin-inline-start:auto;font-weight:900}",
                  ".opt .mark{margin-inline-start:auto;font-weight:900}\n.opt[disabled]{opacity:1;cursor:default}\n.q-after{margin-top:6px}")
    io.open(p, 'w', encoding='utf-8').write(s)
    print('css patched')

# 2) writing practice: keep the card in place and do not let focus() scroll the page
p = 'assets/views2.js'
s = io.open(p, encoding='utf-8').read()
if 'preventScroll' not in s:
    s = s.replace("      const inp = box.querySelector('#ans');\n      inp.focus();",
                  "      const inp = box.querySelector('#ans');\n      const restore = U.keepPlace(box, false);\n      try { inp.focus({ preventScroll: true }); } catch (e) { inp.focus(); }\n      restore(false);")
    io.open(p, 'w', encoding='utf-8').write(s)
    print('writing patched')
print('ok')
