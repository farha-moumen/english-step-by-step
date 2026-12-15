# -*- coding: utf-8 -*-
import io, os
os.chdir(os.path.expanduser('~/ess'))

# 1) index.html: load offline.js
p = 'index.html'
s = io.open(p, encoding='utf-8').read()
if 'offline.js' not in s:
    s = s.replace('<script src="./assets/audio.js"></script>',
                  '<script src="./assets/audio.js"></script>\n<script src="./assets/offline.js"></script>')
    io.open(p, 'w', encoding='utf-8').write(s)
    print('index wired')

# 2) home page: add the offline block
p = 'assets/views.js'
s = io.open(p, encoding='utf-8').read()
old = """      '<div class="section">' +
        '<div class="note">المستوى الحالي: <b>Pre-A1</b> — مفتوح بالكامل."""
new = """      '<div class="section">' + window.ESS.offline.ui() + '</div>' +
      '<div class="section">' +
        '<div class="note">المستوى الحالي: <b>Pre-A1</b> — مفتوح بالكامل."""
if 'window.ESS.offline.ui()' not in s:
    assert old in s, 'home anchor missing'
    s = s.replace(old, new)
    old2 = """          card('#/progress', 'chart', 'إنجازاتي', st.exams['exam-pre-a1'] ? 'أفضل نتيجة ' + st.exams['exam-pre-a1'].best + '%' : 'ابدأ لتظهر نتيجتك') +
        '</div>' +
      '</div>' +"""
    assert old2 in s, 'home mount anchor missing'
    s = s.replace(old2, old2 + "\n    window.ESS.offline.mount(host);")
    io.open(p, 'w', encoding='utf-8').write(s)
    print('home wired')

# 3) about page
p = 'assets/views3.js'
s = io.open(p, encoding='utf-8').read()
if 'offline.ui()' not in s:
    old3 = """      '<div class="card mb"><h3 style="margin-top:0">كيف يعمل الصوت</h3>' +"""
    new3 = """      window.ESS.offline.ui() +
      '<div class="card mb mt"><h3 style="margin-top:0">كيف يعمل الصوت</h3>' +"""
    assert old3 in s, 'about anchor missing'
    s = s.replace(old3, new3)
    old4 = """    fetch('./docs/audio-meta.json').then((r) => r.json()).then((meta) => {"""
    assert old4 in s
    s = s.replace(old4, """    window.ESS.offline.mount(host);
    fetch('./docs/audio-meta.json').then((r) => r.json()).then((meta) => {""")
    old5 = """      '<div class="card"><h3 style="margin-top:0">ملاحظة عن الدقة</h3>' +"""
    new5 = """      '<div class="card mb"><h3 style="margin-top:0">لا إعلانات ولا تتبّع</h3>' +
        '<p>لا يوجد في هذا الموقع أي إعلان، ولا شبكة إعلانات، ولا أدوات تحليل زيارات، ولا ملفات تتبّع، ولا حسابات. الصفحة ملفات ثابتة فقط.</p>' +
        '<p>عند الاتصال بالإنترنت تُحمّل الصفحة مرة واحدة، وكل تسجيل صوتي لا يُحمَّل إلا عند الضغط عليه (بين 10 و20 كيلوبايت تقريبًا)، ثم يبقى محفوظًا. ويمكنك تحميل كل شيء مرة واحدة من الزر أعلاه ليعمل الموقع بلا إنترنت.</p></div>' +
      '<div class="card"><h3 style="margin-top:0">ملاحظة عن الدقة</h3>' +"""
    assert old5 in s, 'about accuracy anchor missing'
    s = s.replace(old5, new5)
    io.open(p, 'w', encoding='utf-8').write(s)
    print('about wired')
print('done')
