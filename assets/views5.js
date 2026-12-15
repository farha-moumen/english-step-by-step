/* ENGLISH STEP BY STEP — views part 5: the guided conversation trainer */
(function () {
  const U = window.ESS.ui, S = window.ESS.store;
  const { esc, icon, abtn, bar, pct } = U;
  const D = () => window.ESS.data;
  const V = window.ESS.views = window.ESS.views || {};

  /* one shared recorder: record, stop, play back */
  function recorder(host, onDone) {
    let mr = null, chunks = [], stream = null;
    return {
      start(btn, statusEl) {
        if (!navigator.mediaDevices || !window.MediaRecorder) {
          statusEl.textContent = 'هذا المتصفح لا يدعم التسجيل';
          return;
        }
        navigator.mediaDevices.getUserMedia({ audio: true }).then((s) => {
          stream = s;
          mr = new MediaRecorder(s);
          chunks = [];
          mr.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
          mr.onstop = () => {
            stream.getTracks().forEach((t) => t.stop());
            const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
            const url = URL.createObjectURL(blob);
            statusEl.textContent = 'تم التسجيل';
            btn.innerHTML = icon('mic') + ' سجّل مرة أخرى';
            if (onDone) onDone(url);
          };
          mr.start();
          statusEl.textContent = 'جارٍ التسجيل… اضغطي «إيقاف» عند الانتهاء';
          btn.innerHTML = icon('stop') + ' إيقاف';
        }).catch(() => { statusEl.textContent = 'لم يُسمح باستخدام الميكروفون'; });
      },
      stop() { if (mr && mr.state === 'recording') mr.stop(); },
      isRecording() { return !!(mr && mr.state === 'recording'); }
    };
  }

  V.talk = function (host) {
    const d = D();
    const talk = d.talk;
    host.innerHTML =
      '<div class="crumb"><a href="#/">الرئيسية</a> ' + icon('chev') + ' المحادثة الموجّهة</div>' +
      '<h1>تدريب المحادثة</h1>' +
      '<p class="muted">' + esc(talk.intro) + '</p>' +
      '<div class="note mb">هذا تدريب موجّه وليس مساعدًا ذكيًا: الأسئلة والأجوبة مُعدّة مسبقًا، ويصحّح لك ويشرح الخطأ، لكنه لا يفهم كلامًا حرًّا.</div>' +
      '<div class="grid g2">' + talk.scenarios.map((s) => {
        const st = S.state().talk && S.state().talk[s.id];
        return '<a class="card" href="#/talk/' + s.id + '"><div style="display:flex;gap:8px;align-items:center">' +
          '<span class="pill">' + s.steps.length + ' خطوة</span><h3 style="margin:0">' + esc(s.title) + '</h3>' +
          (st && st.done ? '<span style="margin-inline-start:auto" class="pill ok">تم</span>' : '') + '</div>' +
          '<p class="card-sub mt" dir="ltr">' + esc(s.titleEn) + '</p>' +
          '<p class="card-sub">' + esc(s.intro) + '</p></a>';
      }).join('') + '</div>';
  };

  V.talkScenario = function (host, id) {
    const d = D();
    const sc = d.talk.scenarios.find((x) => x.id === id);
    if (!sc) { host.innerHTML = '<p>المحادثة غير موجودة.</p>'; return; }
    let idx = 0, correct = 0, wrong = 0;
    const missed = [];
    const rec = recorder(host);

    host.innerHTML =
      '<div class="crumb"><a href="#/talk">المحادثة</a> ' + icon('chev') + ' ' + esc(sc.title) + '</div>' +
      '<h1>' + esc(sc.title) + ' <span class="muted" dir="ltr">— ' + esc(sc.titleEn) + '</span></h1>' +
      '<div class="card mb"><div style="display:flex;justify-content:space-between;margin-bottom:8px"><b>تقدّمك في المحادثة</b><span id="talkNum">1 / ' + sc.steps.length + '</span></div>' +
      '<div id="talkBar">' + bar(0) + '</div></div>' +
      '<div id="talkStage"></div>';

    const stage = host.querySelector('#talkStage');

    function step() {
      if (idx >= sc.steps.length) return finish();
      const s = sc.steps[idx];
      host.querySelector('#talkNum').textContent = (idx + 1) + ' / ' + sc.steps.length;
      host.querySelector('#talkBar').innerHTML = bar(pct(idx, sc.steps.length));
      stage.innerHTML =
        '<div class="card mb">' +
          '<div class="line b"><div class="who">B</div><div class="bubble">' +
            '<div class="en">' + esc(s.en) + '</div>' +
            '<div class="ar" id="otherAr" hidden>' + esc(s.ar) + '</div></div>' + abtn(s.en, { label: 'استمع' }) + '</div>' +
          '<p class="mt"><b>' + esc(s.ask) + '</b></p>' +
          '<div class="opts" id="talkOpts">' + s.opts.map((o, i) =>
            '<button class="opt" type="button" data-o="' + i + '"><span class="onum">' + (i + 1) + '.</span>' +
            '<span><span class="en" style="display:block">' + esc(o.en) + '</span>' +
            '<span class="muted" style="font-size:.85rem">' + esc(o.ar) + '</span></span></button>').join('') + '</div>' +
          '<div id="talkFeedback"></div>' +
        '</div>';
      U.$$('[data-o]', stage).forEach((b) => b.addEventListener('click', () => answer(parseInt(b.getAttribute('data-o'), 10))));
    }

    function answer(i) {
      const s = sc.steps[idx];
      const o = s.opts[i];
      const fb = stage.querySelector('#talkFeedback');
      const opts = U.$$('[data-o]', stage);
      opts.forEach((b) => { b.disabled = true; });
      stage.querySelector('#otherAr').hidden = false;

      if (o.ok) {
        correct++;
        opts[i].classList.add('right');
        fb.innerHTML = '<div class="why"><b>صحيح. </b>' + esc(o.why) + '</div>' + sayStep(o.en);
      } else {
        wrong++;
        missed.push(idx);
        opts[i].classList.add('wrong');
        const rightIdx = s.opts.findIndex((x) => x.ok);
        opts[rightIdx].classList.add('right');
        fb.innerHTML =
          '<div class="why"><b>الصحيح: ' + esc(s.opts[rightIdx].en) + '</b> — ' + esc(o.why) + '</div>' +
          '<div class="note warn mt"><b>تلميح:</b> ' + esc(s.hint) + '</div>' +
          '<p class="mt"><b>جرّبي مرة أخرى بصيغة أبسط:</b></p>' +
          '<div class="opts" id="retryOpts">' +
            [s.opts[rightIdx], s.opts[(rightIdx + 1) % s.opts.length]].map((x, k) =>
              '<button class="opt" type="button" data-r="' + k + '"><span class="onum">' + (k + 1) + '.</span>' +
              '<span><span class="en" style="display:block">' + esc(x.en) + '</span>' +
              '<span class="muted" style="font-size:.85rem">' + esc(x.ar) + '</span></span></button>').join('') +
          '</div>';
        U.$$('[data-r]', stage).forEach((b) => b.addEventListener('click', () => {
          const k = parseInt(b.getAttribute('data-r'), 10);
          const chosen = [s.opts[rightIdx], s.opts[(rightIdx + 1) % s.opts.length]][k];
          if (chosen.ok) {
            U.$$('[data-r]', stage).forEach((x) => { x.disabled = true; });
            b.classList.add('right');
            stage.querySelector('#retryOpts').insertAdjacentHTML('afterend', '<div class="why mt"><b>كده صح. </b>العبارة الصحيحة: ' + esc(chosen.en) + '</div>' + sayStep(chosen.en));
            mountSay();
          } else {
            b.classList.add('wrong');
            U.toast('لسه: ' + s.opts[rightIdx].en);
          }
        }));
      }
      mountSay();
    }

    function sayStep(text) {
      return '<div class="mt"><p class="muted" style="margin-bottom:6px">اسمعي ردك الصحيح، ثم قوليه بصوتك:</p>' +
        '<div class="btn-row">' + abtn(text, { label: 'استمع للرد' }) +
        '<button class="btn btn-ghost btn-sm" type="button" id="sayRec">' + icon('mic') + ' سجّل صوتك</button>' +
        '<button class="btn btn-primary btn-sm" type="button" id="sayNext">التالي</button></div>' +
        '<p class="card-sub mt" id="sayStatus"></p><audio id="sayAudio" hidden controls></audio></div>';
    }

    function mountSay() {
      const b = stage.querySelector('#sayRec');
      const n = stage.querySelector('#sayNext');
      const status = stage.querySelector('#sayStatus');
      const audio = stage.querySelector('#sayAudio');
      if (b) b.addEventListener('click', () => {
        if (rec.isRecording()) { rec.stop(); return; }
        rec.start(b, status);
      });
      if (n) n.addEventListener('click', () => { idx++; step(); stage.scrollIntoView({ block: 'start' }); });
    }

    function finish() {
      const total = sc.steps.length;
      const p = pct(correct, total);
      const st = S.state();
      st.talk = st.talk || {};
      st.talk[sc.id] = { done: true, score: p, at: Date.now(), wrong: wrong };
      S.save();
      S.addXP(Math.round(correct * 3));
      if (p >= 70) S.setDone('talk-' + sc.id, p);
      const weak = wrong >= 2 && sc.weak;
      stage.innerHTML =
        '<div class="card center"><div class="score-big ' + (p >= 70 ? 'pass' : 'fail') + '">' + p + '%</div>' +
        '<p class="muted">' + correct + ' إجابة صحيحة من ' + total + (wrong ? ' — وأخطأت ' + wrong + ' مرة' : '') + '</p>' +
        (weak ? '<div class="note warn" style="text-align:start"><b>نقطة تحتاج مراجعة:</b> ' + esc(sc.weak.label) +
          '<div class="btn-row mt"><a class="btn btn-primary btn-sm" href="' + sc.weak.href + '">اذهبي إلى الدرس</a></div></div>'
          : '<div class="note">' + (wrong ? 'تمام، أخطاء قليلة. أكملي إلى المحادثة التالية.' : 'محادثة كاملة بلا أخطاء.') + '</div>') +
        '<div class="btn-row mt" style="justify-content:center"><button class="btn btn-primary" type="button" id="again">أعيدي المحادثة</button>' +
        '<a class="btn btn-ghost" href="#/talk">كل المحادثات</a></div></div>';
      stage.querySelector('#again').addEventListener('click', () => { idx = 0; correct = 0; wrong = 0; missed.length = 0; step(); });
      if (p >= 70 && wrong === 0) U.cheer && U.cheer('quiz');
    }

    step();
  };
})();
