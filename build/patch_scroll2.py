# -*- coding: utf-8 -*-
"""Make the next question land exactly under the header instead of sliding under it."""
import io, os, re
os.chdir(os.path.expanduser('~/ess'))
VER = '1.4.1'

p = 'assets/core.js'
s = io.open(p, encoding='utf-8').read()
old = """    function restore(bringIntoView) {
      if (bringIntoView) {
        const target = Math.max(0, top - 72); // 72px clears the sticky header
        window.scrollTo({ top: target, behavior: 'auto' });
      } else {
        window.scrollTo({ top: y, behavior: 'auto' });
      }
    }"""
new = """    function restore(bringIntoView) {
      if (bringIntoView) {
        const q = host.querySelector('.q-wrap') || host;
        if (q.scrollIntoView) q.scrollIntoView({ block: 'start', behavior: 'auto' });
        else window.scrollTo({ top: Math.max(0, top - 84), behavior: 'auto' });
      } else {
        window.scrollTo({ top: y, behavior: 'auto' });
      }
    }"""
assert old in s
s = s.replace(old, new)
io.open(p, 'w', encoding='utf-8').write(s)
print('core patched')

p = 'assets/styles.css'
s = io.open(p, encoding='utf-8').read()
if 'scroll-margin-top:84px' not in s:
    s = s.replace(".q-wrap{max-width:720px;margin:0 auto}",
                  ".q-wrap{max-width:720px;margin:0 auto;scroll-margin-top:84px}")
    io.open(p, 'w', encoding='utf-8').write(s)
    print('css patched')

# version bump everywhere
p = 'index.html'
s = io.open(p, encoding='utf-8').read()
s = s.replace('?v=1.4.0', '?v=' + VER)
io.open(p, 'w', encoding='utf-8').write(s)

p = 'assets/app.js'
s = io.open(p, encoding='utf-8').read()
s = s.replace("const APP_VERSION = '1.4.0';", "const APP_VERSION = '" + VER + "';")
io.open(p, 'w', encoding='utf-8').write(s)

p = 'sw.js'
s = io.open(p, encoding='utf-8').read()
s = re.sub(r"const VERSION = 'ess-shell-v[0-9.]+';", "const VERSION = 'ess-shell-v" + VER + "';", s)
io.open(p, 'w', encoding='utf-8').write(s)
print('version', VER)
