// verify the browser hash matches the Python build hash, and that every text the app
// can play has a clip on disk
const fs = require('fs');
const path = require('path');
const os = require('os');
const ROOT = path.join(os.homedir(), 'ess');

function hash(text) {
  const bytes = new TextEncoder().encode(text);
  let h = 0x811c9dc5;
  for (let i = 0; i < bytes.length; i++) { h ^= bytes[i]; h = Math.imul(h, 0x01000193) >>> 0; }
  return ('0000000' + h.toString(16)).slice(-8);
}

const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'audio/manifest.json'), 'utf8'));
const data = {};
for (const f of ['levels', 'alphabet', 'phonics', 'vocab', 'reading', 'dialogues', 'exams', 'talk']) {
  data[f] = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/data', f + '.json'), 'utf8'));
}

const texts = new Set();
data.alphabet.letters.forEach((l) => { texts.add(l.say); l.words.forEach((w) => texts.add(w.en)); });
data.phonics.lessons.forEach((p) => { p.examples.forEach((e) => texts.add(e.en)); p.practice.items.forEach((t) => texts.add(t)); });
data.vocab.words.forEach((w) => { texts.add(w.en); texts.add(w.ex); });
data.reading.steps.forEach((s) => { (s.items || []).forEach((i) => texts.add(i.en)); if (s.story) s.story.lines.forEach((l) => texts.add(l.en)); });
data.dialogues.items.forEach((d) => d.lines.forEach((l) => texts.add(l.en)));
data.exams.exams.forEach((e) => e.questions.forEach((q) => { if (q.audio) texts.add(q.audio); }));
data.talk.scenarios.forEach((sc) => sc.steps.forEach((st) => { texts.add(st.en); st.opts.forEach((o) => { if (o.ok) texts.add(o.en); }); }));

let missing = [], badfile = [], mismatch = [];
for (const t of texts) {
  const k = hash(t);
  const file = manifest[k];
  if (!file) { missing.push(t); continue; }
  const p = path.join(ROOT, file);
  if (!fs.existsSync(p)) badfile.push(t);
}
// check python-side parity on a sample by reading audio-meta keys
const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/audio-meta.json'), 'utf8'));
const metaKeys = Object.keys(meta);
const textSet = new Set(metaKeys.map((k) => meta[k].text));
for (const t of texts) if (!textSet.has(t)) mismatch.push(t);

console.log('texts in app:', texts.size);
console.log('clips in manifest:', Object.keys(manifest).length - 1);
console.log('missing clip:', missing.length, missing.slice(0, 5));
console.log('clip file missing on disk:', badfile.length, badfile.slice(0, 5));
console.log('text missing from audio-meta:', mismatch.length, mismatch.slice(0, 5));

// data sanity
const ids = new Set();
data.vocab.words.forEach((w) => { if (ids.has(w.id)) console.log('DUP word id', w.id); ids.add(w.id); });
const exam = data.exams.exams[0];
let bad = exam.questions.filter((q) => !q.opts || q.opts.length < 2 || q.a == null || q.a < 0 || q.a >= q.opts.length);
console.log('exam questions:', exam.questions.length, 'invalid:', bad.length);
const dupOpts = exam.questions.filter((q) => new Set(q.opts).size !== q.opts.length);
console.log('exam questions with duplicate options:', dupOpts.length);
data.phonics.lessons.forEach((p) => p.quiz.forEach((q) => {
  if (!q.opts || q.a == null || q.a >= q.opts.length) console.log('BAD phonics quiz', p.id, q.q);
  if (new Set(q.opts).size !== q.opts.length) console.log('DUP phonics opts', p.id, q.q);
}));
data.reading.steps.forEach((s) => { if (s.story) s.story.quiz.forEach((q) => { if (q.a >= q.opts.length) console.log('BAD reading quiz', s.id); }); });
data.dialogues.items.forEach((d) => d.quiz.forEach((q) => { if (q.a >= q.opts.length) console.log('BAD dialogue quiz', d.id); }));
console.log('letters:', data.alphabet.letters.length, 'words:', data.vocab.words.length, 'topics:', data.vocab.topics.length);
