/* ENGLISH STEP BY STEP — the learner's name and the encouragement that goes with it.
   Nothing is sent anywhere: the name lives in this device's storage. */
(function () {
  const S = window.ESS.store, U = window.ESS.ui;

  const LINES = {
    lesson: [
      'شاطرة يا {n}، درس كمان خلص',
      'تمام يا {n}، خطوة كمان وخلصنا',
      'برافو يا {n}، كمّلي كده',
      'حلو يا {n}، الدرس ده بقى في جيبك'
    ],
    quiz: [
      'شاطرة يا {n}، الاختبار عدّى',
      'النتيجة بتقول إنك فهمتي يا {n}',
      'ماشية صح يا {n}، وكمّلي',
      'كده يا {n}، الأسئلة بقت سهلة عليكي'
    ],
    unit: [
      'وحدة كاملة يا {n}! ده مش سهل',
      'خلصتي وحدة يا {n}، فاضل القليل',
      'وحدة ورا وحدة يا {n}، إنتي بتتقدّمي'
    ],
    exam: [
      'نجحتي يا {n}! المستوى ده خلص',
      'مبروك يا {n}، الامتحان عدّى',
      'شهادة صغيرة يا {n}، خديها بجدارة'
    ],
    streak: [
      'يوم جديد يا {n}، خلينا نكمل السلسلة',
      'رجعتِ يا {n}، والسلسلة شغالة',
      'يوم ورا يوم يا {n}، ده اللي بيفرق'
    ],
    shadowing: [
      'صوتك بيبقى أوضح يا {n}',
      'الترديد شغال يا {n}، كمّلي',
      'كل مرة بتقربي من النطق الطبيعي يا {n}'
    ],
    letter: [
      'حرف جديد يا {n}، واتقنته',
      'شاطرة يا {n}، الحرف ده خلص',
      'حرف ورا حرف يا {n}'
    ],
    general: ['كمّلي يا {n}، إنتي في الطريق']
  };

  function name() {
    const p = S.state().profile || {};
    return (p.name || '').trim();
  }

  function setName(v) {
    const st = S.state();
    st.profile = st.profile || {};
    st.profile.name = String(v || '').trim().slice(0, 24);
    S.save();
  }

  function cheer(kind) {
    const n = name();
    if (!n) return;
    const pool = LINES[kind] || LINES.general;
    const st = S.state();
    st.cheers = st.cheers || {};
    let i = Math.floor(Math.random() * pool.length);
    if (pool.length > 1 && st.cheers[kind] === i) i = (i + 1) % pool.length;
    st.cheers[kind] = i;
    S.save();
    U.toast(pool[i].replace(/\{n\}/g, n));
  }

  function askName(force) {
    const cur = name();
    U.openSheet(
      '<h3 style="margin-top:0">' + (cur ? 'الاسم اللي نناديك بيه' : 'إيه الاسم اللي تحبي نناديك بيه؟') + '</h3>' +
      '<p class="muted">اكتبي اسمك أو اللقب اللي بتحبيه، زي «منونة» أو «نونا». هيظهر في التشجيع بس، ويُحفظ على جهازك ومش بيتبعت لأي مكان.</p>' +
      '<input id="nameInput" type="text" value="' + U.esc(cur) + '" placeholder="مثال: منونة" maxlength="24" style="width:100%;padding:13px 14px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit">' +
      '<div class="btn-row mt"><button class="btn btn-primary" id="nameSave" type="button">حفظ</button>' +
      (cur || force ? '<button class="btn btn-ghost" id="nameCancel" type="button">إلغاء</button>' : '<button class="btn btn-ghost" id="nameSkip" type="button">بعدين</button>') +
      '</div>'
    );
    const inp = document.getElementById('nameInput');
    if (inp) { try { inp.focus({ preventScroll: true }); } catch (e) {} }
    const save = () => {
      const v = (document.getElementById('nameInput').value || '').trim();
      if (!v) { U.toast('اكتبي اسمًا أولًا'); return; }
      setName(v);
      U.closeSheet();
      U.toast('أهلًا يا ' + v);
    };
    const b = document.getElementById('nameSave');
    if (b) b.addEventListener('click', save);
    const c = document.getElementById('nameCancel') || document.getElementById('nameSkip');
    if (c) c.addEventListener('click', U.closeSheet);
    if (inp) inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') save(); });
  }

  function settingsRow() {
    const n = name();
    return '<div class="card mb"><div style="display:flex;align-items:center;gap:10px">' +
      '<div style="flex:1"><b>الاسم في التشجيع</b><p class="card-sub" style="margin:2px 0 0">' +
      (n ? U.esc(n) : 'لم تحدّدي اسمًا بعد') + '</p></div>' +
      '<button class="btn btn-ghost btn-sm" type="button" id="editName">' + (n ? 'تعديل' : 'أضيفي اسمًا') + '</button></div></div>';
  }

  function mountSettingsRow(host) {
    const b = host.querySelector('#editName');
    if (b) b.addEventListener('click', () => askName(true));
  }

  window.ESS = window.ESS || {};
  window.ESS.profile = { name, setName, cheer, askName, settingsRow, mountSettingsRow };
  window.ESS.onMilestone = function (kind) { cheer(kind); };
})();
