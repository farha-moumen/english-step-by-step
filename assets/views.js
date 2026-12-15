/* ENGLISH STEP BY STEP — views part 1: home, start, levels, lessons, letters, phonics */
(function () {
  const U = window.ESS.ui, S = window.ESS.store;
  const { esc, icon, abtn, bar, pct, runQuiz, wordRow } = U;
  const D = () => window.ESS.data;

  const V = {};

  function statsRow() {
    const st = S.stats();
    return '<div class="grid g4">' +
      '<div class="stat"><b>' + st.lessons + '</b><span>درس مكتمل</span></div>' +
      '<div class="stat"><b>' + st.words + '</b><span>كلمة درستها</span></div>' +
      '<div class="stat"><b>' + st.streak + '</b><span>يوم متتابع</span></div>' +
      '<div class="stat"><b>' + st.xp + '</b><span>نقطة</span></div>' +
      '</div>';
  }

  function nextStep() {
    const units = D().levels.units;
    const doneCount = units.filter((u) => u.lessons.every((l) => S.isDone(l.id))).length;
    if (doneCount === 0) {
      return { title: 'ابدأ بالحروف', sub: 'حرف واحد في كل مرة، مع الصوت والكتابة', href: '#/letters', label: 'افتح الحروف' };
    }
    if (doneCount < 2) return { title: 'أكمل الحروف الـ26', sub: 'ثم انتقل إلى درس اسم الحرف وصوته', href: '#/letters', label: 'أكمل الحروف' };
    const phonics = D().phonics.lessons.find((p) => !S.isDone('phonics-' + p.id));
    if (phonics) return { title: 'الدرس التالي: ' + phonics.title, sub: phonics.subtitle, href: '#/phonics/' + phonics.id, label: 'ابدأ الدرس' };
    if (!S.isDone('reading')) return { title: 'القراءة الأولى', sub: 'من الكلمة إلى القصة القصيرة', href: '#/reading', label: 'اذهب للقراءة' };
    if (!S.isDone('vocab')) return { title: 'المفردات الأساسية', sub: D().vocab.words.length + ' كلمة بالصوت والترجمة', href: '#/dictionary', label: 'افتح القاموس' };
    if (!S.isDone('dialogues')) return { title: 'المحادثات', sub: 'تعارف وتقديم النفس', href: '#/dialogues', label: 'افتح المحادثات' };
    return { title: 'الامتحان النهائي', sub: '30 سؤالًا — النجاح من 70%', href: '#/test/exam-pre-a1', label: 'ابدأ الامتحان' };
  }

  V.home = function (host) {
    const d = D(), st = S.stats(), nx = nextStep();
    const lettersDone = d.alphabet.letters.filter((l) => S.isDone('letter-' + l.id)).length;
    host.innerHTML =
      '<div class="hero">' +
        '<h1>تعلّم الإنجليزية خطوة بخطوة</h1>' +
        '<p>من أول حرف في الأبجدية حتى مستوى C1. شرح بالعربية، صوت مسموع لكل كلمة، تمارين وامتحانات تصحّح نفسها، وتقدّمك محفوظ على جهازك.</p>' +
        '<div class="btn-row">' +
          '<a class="btn btn-white" href="#/start">ابدأ من الصفر ' + icon('arrow') + '</a>' +
          '<a class="btn btn-ghost" href="#/letters">الحروف والأصوات</a>' +
        '</div>' +
      '</div>' +
      '<div class="section mt">' + statsRow() + '</div>' +
      '<div class="section">' +
        '<div class="section-head"><h2>خطوتك التالية</h2></div>' +
        '<a class="card" href="' + nx.href + '"><h3>' + esc(nx.title) + '</h3><p class="card-sub">' + esc(nx.sub) + '</p>' +
        '<div class="btn-row mt"><span class="btn btn-primary btn-sm">' + esc(nx.label) + '</span></div></a>' +
      '</div>' +
      '<div class="section">' +
        '<div class="section-head"><h2>أقسام الموقع</h2></div>' +
        '<div class="grid g3">' +
          card('#/letters', 'grid', 'الحروف والأصوات', lettersDone + ' من 26 حرفًا') +
          card('#/lessons', 'book', 'الدروس', d.levels.units.length + ' وحدة في Pre-A1') +
          card('#/dictionary', 'cards', 'القاموس', d.vocab.words.length + ' كلمة مع النطق') +
          card('#/reading', 'head', 'القراءة والاستماع', '4 خطوات متدرجة') +
          card('#/shadowing', 'mic', 'الترديد', 'اسمع، سجّل صوتك، قارن') +
          card('#/talk', 'head', 'تدريب المحادثة', 'مواقف حقيقية مع تصحيح') +
          card('#/tests', 'medal', 'الاختبارات', 'اختبار لكل درس + امتحان نهائي') +
          card('#/progress', 'chart', 'إنجازاتي', st.exams['exam-pre-a1'] ? 'أفضل نتيجة ' + st.exams['exam-pre-a1'].best + '%' : 'ابدأ لتظهر نتيجتك') +
        '</div>' +
      '</div>' +
    window.ESS.offline.mount(host);
      '<div class="section">' + window.ESS.offline.ui() + '</div>' +
      '<div class="section">' +
        '<div class="note">المستوى الحالي: <b>Pre-A1</b> — مفتوح بالكامل. المستويات A1 حتى C1 ستُضاف بعد اعتماد هذا المستوى، ولن تجد في الموقع صفحة بلا محتوى.</div>' +
      '</div>';
  };

  function card(href, ic, title, sub) {
    return '<a class="card" href="' + href + '"><h3>' + icon(ic) + ' ' + esc(title) + '</h3><p class="card-sub">' + esc(sub) + '</p></a>';
  }

  V.start = function (host) {
    const d = D();
    const units = d.levels.units;
    host.innerHTML =
      '<div class="crumb"><a href="#/">الرئيسية</a> ' + icon('chev') + ' ابدأ من الصفر</div>' +
      '<h1>ابدأ من الصفر</h1>' +
      '<p>هذا المستوى مبني لمن لم يقرأ حرفًا إنجليزيًا من قبل. تبدأ بالحرف وشكله واسمه وصوته، ثم تقرأ أول كلمة، ثم جملة، ثم قصة قصيرة.</p>' +
      '<div class="grid g2 section">' +
        '<div class="card"><h3>' + icon('info') + ' كيف يعمل الموقع</h3>' +
          '<p>كل كلمة لها زر سماع. اضغطه لتسمع التسجيل، واضغط مرة أخرى لإيقافه. التسجيلات محفوظة داخل الموقع، فلا تحتاج إنترنت بعد أول فتح ولا تحتاج صوتًا مثبتًا على جهازك.</p></div>' +
        '<div class="card"><h3>' + icon('pen') + ' كيف تدرس</h3>' +
          '<p>15 دقيقة يوميًا أفضل من ساعتين مرة في الأسبوع. لكل حرف: انظر، استمع، أعد النطق بصوت عالٍ، اكتب بيدك، ثم اختبر نفسك.</p></div>' +
      '</div>' +
      '<div class="section">' +
        '<div class="section-head"><h2>خريطة المستوى</h2><span class="pill">' + units.length + ' وحدة</span></div>' +
        units.map((u) => {
          const done = u.lessons.every((l) => S.isDone(l.id));
          const href = u.lessons[0].type === 'intro' ? '#/intro' : u.id === 'u2' ? '#/letters' : (u.lessons[0].type === 'phonics' ? '#/phonics/' + u.lessons[0].ref :
            u.lessons[0].type === 'reading' ? '#/reading' : u.lessons[0].type === 'vocab' ? '#/dictionary' :
            u.lessons[0].type === 'dialogues' ? '#/dialogues' : u.lessons[0].type === 'exam' ? '#/test/exam-pre-a1' : '#/start');
          return '<a class="card pad-sm mb" href="' + href + '"><div style="display:flex;gap:10px;align-items:center">' +
            '<span class="pill ' + (done ? 'ok' : '') + '">' + (done ? 'مكتمل' : 'وحدة') + '</span>' +
            '<b>' + esc(u.title) + '</b><span class="muted" style="margin-inline-start:auto">' + icon('chev') + '</span></div>' +
            '<p class="card-sub" style="margin:4px 0 0">' + esc(u.sub) + '</p></a>';
        }).join('') +
      '</div>' +
      '<div class="card"><h3>علامات النجاح في هذا المستوى</h3><ul>' +
        '<li>تعرف شكل الحرف الكبير والصغير وتسمّي كل حرف.</li>' +
        '<li>تفرّق بين اسم الحرف وصوته داخل الكلمة.</li>' +
        '<li>تقرأ كلمات من ثلاثة حروف مثل cat وdog.</li>' +
        '<li>تقرأ جملة قصيرة وتفهمها.</li>' +
        '<li>تحفظ 193 كلمة أساسية بالسماع والترجمة.</li>' +
        '<li>تنجح في الامتحان النهائي بنسبة 70% على الأقل.</li></ul></div>';
  };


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

  V.levels = function (host) {
    const d = D();
    host.innerHTML =
      '<div class="crumb"><a href="#/">الرئيسية</a> ' + icon('chev') + ' المستويات</div>' +
      '<h1>المستويات</h1>' +
      '<p>ستة مستويات وفق الإطار الأوروبي المرجعي. المستوى الأول مفتوح بالكامل، والبقية تُبنى بالترتيب بعد اعتماد كل مستوى.</p>' +
      '<div class="grid g2">' + d.levels.roadmap.map((lv) => {
        const isOpen = lv.status === 'open';
        const p = isOpen ? pct(d.levels.units.filter((u) => u.lessons.every((l) => S.isDone(l.id))).length, d.levels.units.length) : 0;
        return '<div class="card"><div style="display:flex;align-items:center;gap:8px">' +
          '<span class="pill ' + (isOpen ? 'ok' : lv.status === 'next' ? 'next' : 'soon') + '">' + esc(lv.code) + '</span>' +
          '<b>' + esc(lv.title) + '</b></div>' +
          '<p class="card-sub mt">' + esc(lv.sub) + '</p>' +
          (isOpen ? bar(p) + '<p class="card-sub mt">' + p + '% مكتمل</p><div class="btn-row mt"><a class="btn btn-primary btn-sm" href="#/lessons">افتح الدروس</a></div>'
                  : '<p class="note mt">' + esc(lv.note) + '</p>') +
          '</div>';
      }).join('') + '</div>';
  };

  V.lessons = function (host) {
    const d = D();
    host.innerHTML =
      '<div class="crumb"><a href="#/">الرئيسية</a> ' + icon('chev') + ' الدروس</div>' +
      '<h1>دروس المستوى Pre-A1</h1>' +
      '<p class="muted">' + d.levels.units.length + ' وحدة. كل وحدة تُفتح وتُدرس بالترتيب، وتقدّمك يُحفظ تلقائيًا.</p>' +
      '<div class="grid">' + d.levels.units.map((u, i) => {
        const done = u.lessons.every((l) => S.isDone(l.id));
        const target = u.lessons[0].type === 'intro' ? '#/intro' : u.id === 'u2' ? '#/letters'
          : u.lessons[0].type === 'phonics' ? '#/phonics/' + u.lessons[0].ref
          : u.lessons[0].type === 'reading' ? '#/reading'
          : u.lessons[0].type === 'vocab' ? '#/dictionary'
          : u.lessons[0].type === 'dialogues' ? '#/dialogues'
          : u.lessons[0].type === 'exam' ? '#/test/exam-pre-a1' : '#/start';
        const sub = u.id === 'u2' ? (d.alphabet.letters.filter((l) => S.isDone('letter-' + l.id)).length + ' من 26 حرفًا مكتمل') : u.sub;
        return '<a class="card" href="' + target + '"><div style="display:flex;align-items:center;gap:10px">' +
          '<span class="pill ' + (done ? 'ok' : '') + '">' + (i + 1) + '</span>' +
          '<h3 style="margin:0">' + esc(u.title) + '</h3>' +
          '<span style="margin-inline-start:auto">' + (done ? icon('check') : icon('chev')) + '</span></div>' +
          '<p class="card-sub mt">' + esc(sub) + '</p></a>';
      }).join('') + '</div>';
  };

  V.letters = function (host) {
    const d = D();
    const done = d.alphabet.letters.filter((l) => S.isDone('letter-' + l.id)).length;
    host.innerHTML =
      '<div class="crumb"><a href="#/">الرئيسية</a> ' + icon('chev') + ' الحروف والأصوات</div>' +
      '<h1>الحروف الـ26</h1>' +
      '<p class="muted">لكل حرف: الشكل الكبير والصغير، الاسم، الصوت داخل الكلمة، ثلاث كلمات مسموعة، وتدريب على الكتابة.</p>' +
      '<div class="card mb"><div style="display:flex;justify-content:space-between;margin-bottom:8px"><b>تقدّمك</b><span>' + done + ' / 26</span></div>' + bar(pct(done, 26)) + '</div>' +
      '<div class="grid letters-grid">' + d.alphabet.letters.map((l) => {
        const isDone = S.isDone('letter-' + l.id);
        return '<a class="ltile ' + (isDone ? 'done' : '') + '" href="#/letters/' + l.id + '">' +
          '<span class="pair">' + l.up + l.low + '</span><span class="nm">' + esc(l.nameAr) + '</span></a>';
      }).join('') + '</div>' +
      '<div class="section-head mt"><h2>دروس الأصوات</h2><a class="more" href="#/phonics">الكل ' + icon('chev') + '</a></div>' +
      '<div class="grid g2">' + d.phonics.lessons.map((p) => {
        const isDone = S.isDone('phonics-' + p.id);
        return '<a class="card pad-sm" href="#/phonics/' + p.id + '"><div style="display:flex;gap:8px;align-items:center">' +
          '<span class="pill ' + (isDone ? 'ok' : '') + '">' + p.n + '</span><b>' + esc(p.title) + '</b>' +
          (isDone ? '<span style="margin-inline-start:auto">' + icon('check') + '</span>' : '') + '</div>' +
          '<p class="card-sub" style="margin:4px 0 0">' + esc(p.subtitle) + '</p></a>';
      }).join('') + '</div>';
  };

  /* ---- trace-the-letter widget ---- */
  function traceWidget(char) {
    return '<div class="trace-box" style="margin-bottom:14px">' +
      '<div class="trace" data-trace="' + esc(char) + '">' +
      '<div class="ghost">' + esc(char) + '</div>' +
      '<canvas width="680" height="440" aria-label="تدريب الكتابة"></canvas></div>' +
      '<div class="btn-row mt" style="justify-content:center"><button class="btn btn-ghost btn-sm" type="button" data-clear>مسح</button></div></div>';
  }
  function mountTrace(host) {
    Array.from(host.querySelectorAll('.trace-box')).forEach(mountOne);
  }
  function mountOne(box) {
    if (box.dataset.mounted) return;
    box.dataset.mounted = '1';
    const wrap = box.querySelector('[data-trace]');
    if (!wrap) return;
    const cv = wrap.querySelector('canvas');
    const ctx = cv.getContext('2d');
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = (getComputedStyle(document.documentElement).getPropertyValue('--blue') || '#185FA5').trim();
    let drawing = false;
    const pos = (e) => {
      const r = cv.getBoundingClientRect();
      const x = (e.clientX - r.left) * (cv.width / r.width);
      const y = (e.clientY - r.top) * (cv.height / r.height);
      return [x, y];
    };
    cv.addEventListener('pointerdown', (e) => {
      drawing = true; cv.setPointerCapture(e.pointerId);
      const [x, y] = pos(e); ctx.beginPath(); ctx.moveTo(x, y);
    });
    cv.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      const [x, y] = pos(e); ctx.lineTo(x, y); ctx.stroke();
    });
    cv.addEventListener('pointerup', () => { drawing = false; });
    cv.addEventListener('pointerleave', () => { drawing = false; });
    const clr = box.querySelector('[data-clear]');
    if (clr) clr.addEventListener('click', () => ctx.clearRect(0, 0, cv.width, cv.height));
  }

  V.letter = function (host, id) {
    const d = D();
    const L = d.alphabet.letters.find((x) => x.id === id);
    if (!L) { host.innerHTML = '<p>الحرف غير موجود.</p>'; return; }
    const idx = d.alphabet.letters.indexOf(L);
    const prev = d.alphabet.letters[idx - 1], next = d.alphabet.letters[idx + 1];
    const others = d.alphabet.letters.filter((x) => x.id !== L.id);

    const quiz = [
      { q: 'أي شكل كبير يقابل «' + L.low + '»؟', opts: [L.up, others[0].up, others[1].up, others[2].up], a: 0, why: 'الحرف الصغير ' + L.low + ' يقابله الكبير ' + L.up + '.' },
      { q: 'أي كلمة تبدأ بالحرف ' + L.up + '؟', opts: [L.words[0].en, others[5].words[0].en, others[9].words[0].en, others[13].words[0].en], a: 0, why: L.words[0].en + ' تبدأ بالحرف ' + L.up + '، ومعناها ' + L.words[0].ar + '.' },
      { q: 'استمع: بأي حرف تبدأ هذه الكلمة؟', audio: L.words[1].en, opts: [L.up, others[1].up, others[2].up, others[3].up], a: 0, why: 'الكلمة المسموعة ' + L.words[1].en + ' تبدأ بـ' + L.up + '.' },
      { q: 'ما اسم هذا الحرف؟', opts: [L.nameAr + ' ' + L.ipa, others[4].nameAr, others[7].nameAr, others[11].nameAr], a: 0, why: 'اسم ' + L.up + ' هو ' + L.nameAr + ' ' + L.ipa + '.' }
    ];

    host.innerHTML =
      '<div class="crumb"><a href="#/letters">الحروف</a> ' + icon('chev') + ' ' + L.up + L.low + '</div>' +
      '<div class="card"><div class="letter-hero">' +
        '<div class="letter-big" dir="ltr">' + L.up + ' ' + L.low + '</div>' +
        '<div class="letter-meta">' +
          '<div class="kv">' +
            '<div><b>الاسم</b>' + esc(L.nameAr) + ' <span dir="ltr">' + esc(L.ipa) + '</span></div>' +
            '<div><b>الصوت في الكلمة</b>' + esc(L.soundAr) + '</div>' +
          '</div>' +
          '<div class="btn-row">' + abtn(L.say, { cls: 'lg', label: 'استمع للاسم' }) + abtn(L.words[0].en, { cls: 'lg', label: 'كلمة بها الحرف' }) + '</div>' +
        '</div></div>' +
        '<p class="mt">' + esc(L.rule) + '</p>' +
      '</div>' +
      '<div class="section"><div class="section-head"><h2>كلمات تبدأ بالحرف</h2></div>' +
        L.words.map((w) => '<div class="wrow"><div class="emoji">' + w.emoji + '</div><div class="grow">' +
          '<div class="en">' + esc(w.en) + '</div><div class="ar">' + esc(w.ar) + '</div></div>' + abtn(w.en) + '</div>').join('') +
      '</div>' +
      '<div class="section"><div class="section-head"><h2>اكتب الحرف</h2></div>' +
        '<p class="muted">' + esc(L.write) + '</p>' + traceWidget(L.up) + traceWidget(L.low) + '</div>' +
      '<div class="section"><div class="section-head"><h2>اختبر نفسك</h2></div><div id="letterQuiz"></div></div>' +
      '<div class="btn-row mt">' +
        (prev ? '<a class="btn btn-ghost" href="#/letters/' + prev.id + '">' + icon('arrow') + ' ' + prev.up + '</a>' : '') +
        (next ? '<a class="btn btn-primary" href="#/letters/' + next.id + '">' + next.up + ' ' + icon('chev') + '</a>' : '<a class="btn btn-primary" href="#/phonics">دروس الأصوات ' + icon('chev') + '</a>') +
      '</div>';

    mountTrace(host);
    runQuiz(host.querySelector('#letterQuiz'), quiz, {
      pass: 75,
      backHref: '#/letters',
      onFinish: (correct, total, p) => {
        S.setScore('letter-' + L.id, p);
        if (p >= 75 && !S.isDone('letter-' + L.id)) { S.setDone('letter-' + L.id, p); S.addXP(10); U.toast('أُضيف الحرف إلى تقدّمك'); }
      }
    });
  };

  V.phonics = function (host) {
    const d = D();
    host.innerHTML =
      '<div class="crumb"><a href="#/">الرئيسية</a> ' + icon('chev') + ' الأصوات</div>' +
      '<h1>دروس الأصوات</h1>' +
      '<p class="muted">ثمانية دروس تشرح كيف تعمل أصوات الإنجليزية: من اسم الحرف وصوته حتى الحروف الصامتة.</p>' +
      '<div class="grid g2">' + d.phonics.lessons.map((p) => {
        const isDone = S.isDone('phonics-' + p.id);
        return '<a class="card" href="#/phonics/' + p.id + '"><div style="display:flex;gap:8px;align-items:center">' +
          '<span class="pill ' + (isDone ? 'ok' : '') + '">' + p.n + '</span><h3 style="margin:0">' + esc(p.title) + '</h3>' +
          (isDone ? '<span style="margin-inline-start:auto">' + icon('check') + '</span>' : '') + '</div>' +
          '<p class="card-sub mt">' + esc(p.subtitle) + '</p></a>';
      }).join('') + '</div>';
  };

  V.phonicsLesson = function (host, id) {
    const d = D();
    const L = d.phonics.lessons.find((x) => x.id === id);
    if (!L) { host.innerHTML = '<p>الدرس غير موجود.</p>'; return; }
    const idx = d.phonics.lessons.indexOf(L);
    const next = d.phonics.lessons[idx + 1];
    host.innerHTML =
      '<div class="crumb"><a href="#/phonics">الأصوات</a> ' + icon('chev') + ' ' + esc(L.title) + '</div>' +
      '<h1>' + esc(L.title) + '</h1><p class="muted">' + esc(L.subtitle) + '</p>' +
      '<div class="card">' + L.intro.map((p) => '<p>' + esc(p) + '</p>').join('') + '</div>' +
      '<div class="section"><div class="section-head"><h2>القاعدة</h2></div>' +
        L.rules.map((r) => '<div class="card pad-sm mb"><b>' + esc(r.t) + '</b><p class="card-sub" style="margin:4px 0 0">' + esc(r.d) + '</p></div>').join('') + '</div>' +
      '<div class="section"><div class="section-head"><h2>أمثلة مسموعة</h2></div>' +
        L.examples.map((e) => '<div class="wrow"><div class="emoji">🔊</div><div class="grow">' +
          '<div class="en">' + esc(e.en) + '</div><div class="ar">' + esc(e.ar) + '</div>' +
          (e.note ? '<div class="exar">' + esc(e.note) + '</div>' : '') + '</div>' + abtn(e.en) + '</div>').join('') + '</div>' +
      '<div class="section"><div class="section-head"><h2>' + esc(L.practice.title) + '</h2></div>' +
        '<div class="chips">' + L.practice.items.map((t) => '<span class="chip" style="cursor:default">' + esc(t) + ' ' + abtn(t, { cls: 'btn-sm' }) + '</span>').join('') + '</div></div>' +
      '<div class="section"><div class="section-head"><h2>اختبر فهمك</h2></div><div id="phQuiz"></div></div>' +
      '<div class="btn-row mt"><a class="btn btn-ghost" href="#/phonics">كل الدروس</a>' +
        (next ? '<a class="btn btn-primary" href="#/phonics/' + next.id + '">التالي: ' + esc(next.title) + ' ' + icon('chev') + '</a>' : '<a class="btn btn-primary" href="#/reading">القراءة الأولى ' + icon('chev') + '</a>') + '</div>';

    runQuiz(host.querySelector('#phQuiz'), L.quiz, {
      pass: 70, backHref: '#/phonics',
      onFinish: (c, t, p) => {
        S.setScore('phonics-' + L.id, p);
        if (p >= 70 && !S.isDone('phonics-' + L.id)) { S.setDone('phonics-' + L.id, p); S.addXP(15); U.toast('أُضيف الدرس إلى تقدّمك'); }
      }
    });
  };

  window.ESS = window.ESS || {};
  window.ESS.views = Object.assign(window.ESS.views || {}, V);
  window.ESS.views.traceWidget = traceWidget;
  window.ESS.views.mountTrace = mountTrace;
  window.ESS.views.card = card;
  window.ESS.views.statsRow = statsRow;
})();
