# -*- coding: utf-8 -*-
"""Bug fix: the first unit "كيف تدرس على الموقع" linked to the page you were already on,
so pressing it did nothing. Give it a real lesson page and point the links at it."""
import io, os
os.chdir(os.path.expanduser('~/ess'))

# ---------- 1) the intro lesson view ----------
p = 'assets/views.js'
s = io.open(p, encoding='utf-8').read()
if 'V.intro' not in s:
    intro = """
  V.intro = function (host) {
    const d = D();
    const done = S.isDone('intro');
    host.innerHTML =
      '<div class="crumb"><a href="#/start">ابدأ من الصفر</a> ' + icon('chev') + ' كيف تدرس على الموقع</div>' +
      '<h1>كيف تدرس على الموقع</h1>' +
      '<p>هذه أول خطوة في المستوى. اقرأها مرة واحدة، وستعرف كيف تستخدم كل شيء في الموقع.</p>' +
      '<div class="card mb"><h3 style="margin-top:0">' + icon('info') + ' ما هذا الموقع</h3>' +
        '<p>مدرسة إنجليزية بالعربية، تبدأ من الحرف الأول. لا تحتاج خبرة سابقة، ولا تحتاج أن تعرف أي كلمة إنجليزية.</p>' +
        '<p>كل شيء مجاني، وتقدّمك محفوظ على جهازك وحدك: لا حساب ولا تسجيل دخول.</p></div>' +
      '<div class="card mb"><h3 style="margin-top:0">' + icon('flame') + ' الطريقة: أربع خطوات لكل درس</h3>' +
        '<ol style="margin:0;padding-inline-start:20px">' +
        '<li><b>انظر:</b> شكل الحرف أو الكلمة، واقرأ الشرح بالعربية.</li>' +
        '<li><b>استمع:</b> اضغط زر السماع، وكرّر بعد التسجيل بصوت عالٍ.</li>' +
        '<li><b>اكتب:</b> ارسم الحرف بإصبعك فوق الشكل الباهت، أو اكتب الكلمة التي تسمعها.</li>' +
        '<li><b>اختبر نفسك:</b> أجب عن أسئلة الدرس، واقرأ شرح كل خطأ.</li></ol>' +
        '<p class="card-sub mt">خمس عشرة دقيقة كل يوم أفضل من ساعتين في الأسبوع.</p></div>' +
      '<div class="card mb"><h3 style="margin-top:0">' + icon('play') + ' معنى الأزرار</h3>' +
        '<ul style="margin:0;padding-inline-start:20px">' +
        '<li><b>زر التشغيل:</b> يشغّل التسجيل. اضغطه مرة أخرى ليوقف.</li>' +
        '<li><b>النجمة:</b> تحفظ الكلمة في المفضلة لترجع إليها.</li>' +
        '<li><b>اختبر نفسك:</b> اختبار قصير يصحّح نفسه ويشرح الخطأ.</li>' +
        '<li><b>تحميل الكل:</b> ينزّل الموقع كاملًا ليعمل دون إنترنت.</li></ul></div>' +
      '<div class="card mb"><h3 style="margin-top:0">' + icon('book') + ' ترتيب الدراسة</h3>' +
        '<p>الوحدات مرتّبة، وكل وحدة تبني على التي قبلها: الحروف، ثم الأصوات، ثم الدمج والقراءة، ثم المفردات والمحادثات، ثم الامتحان النهائي.</p>' +
        '<p>لا تقفز إلى الامتحان قبل الحروف والأصوات؛ الأسئلة مبنية عليها.</p></div>' +
      '<div class="btn-row"><a class="btn btn-primary" href="#/letters">ابدأ بالحروف ' + icon('arrow') + '</a>' +
        '<button class="btn ' + (done ? 'btn-ghost' : 'btn-amber') + '" type="button" id="introDone">' + (done ? 'أُنجز هذا الدرس' : 'أنهيت هذا الدرس') + '</button>' +
        '<a class="btn btn-ghost" href="#/start">رجوع للخريطة</a></div>';
    const b = host.querySelector('#introDone');
    if (b && !done) b.addEventListener('click', () => {
      S.setDone('intro'); S.addXP(5); U.toast('تم. الخطوة التالية: الحروف');
      b.textContent = 'أُنجز هذا الدرس'; b.className = 'btn btn-ghost';
    });
  };
"""
    anchor = "  V.levels = function (host) {"
    assert anchor in s
    s = s.replace(anchor, intro + "\n" + anchor)

# ---------- 2) point the first unit at the new page ----------
old_href = "          const href = u.id === 'u2' ? '#/letters' : (u.lessons[0].type === 'phonics'"
new_href = "          const href = u.lessons[0].type === 'intro' ? '#/intro' : u.id === 'u2' ? '#/letters' : (u.lessons[0].type === 'phonics'"
assert old_href in s
s = s.replace(old_href, new_href)

old_lessons = "        const target = u.id === 'u2' ? '#/letters'"
new_lessons = "        const target = u.lessons[0].type === 'intro' ? '#/intro' : u.id === 'u2' ? '#/letters'"
assert old_lessons in s
s = s.replace(old_lessons, new_lessons)
io.open(p, 'w', encoding='utf-8').write(s)
print('views patched')

# ---------- 3) route + title ----------
p = 'assets/app.js'
s = io.open(p, encoding='utf-8').read()
if '/^\\/intro$/' not in s:
    s = s.replace("    [/^\\/start$/, 'start', 0],", "    [/^\\/start$/, 'start', 0],\n    [/^\\/intro$/, 'intro', 0],")
s = s.replace("const map = { home: 'تعلّم الإنجليزية خطوة بخطوة', start: 'ابدأ من الصفر',",
              "const map = { home: 'تعلّم الإنجليزية خطوة بخطوة', start: 'ابدأ من الصفر', intro: 'كيف تدرس على الموقع',")
io.open(p, 'w', encoding='utf-8').write(s)
print('router patched')
