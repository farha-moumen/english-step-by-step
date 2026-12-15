# -*- coding: utf-8 -*-
"""Build the review CSV (her exact columns) and the audio credits CSV."""
import json, io, os, csv

ROOT = os.path.expanduser('~/ess')
DATA = os.path.join(ROOT, 'assets', 'data')
DOCS = os.path.join(ROOT, 'docs')
os.makedirs(DOCS, exist_ok=True)

def load(n): return json.load(io.open(os.path.join(DATA, n), encoding='utf-8'))
alphabet = load('alphabet.json')['letters']
phonics = load('phonics.json')['lessons']
vocab = load('vocab.json')['words']
reading = load('reading.json')['steps']
dialogues = load('dialogues.json')['items']
exams = load('exams.json')['exams']
meta = json.load(io.open(os.path.join(DOCS, 'audio-meta.json'), encoding='utf-8'))

def fnv1a(s):
    h = 0x811c9dc5
    for b in s.encode('utf-8'):
        h ^= b; h = (h * 0x01000193) & 0xFFFFFFFF
    return format(h, '08h') if False else format(h, '08x')

def audio_of(text):
    k = fnv1a(text)
    m = meta.get(k)
    if not m: return ('', '')
    if m['source'] == 'wikimedia':
        return ('ويكيميديا كومنز: ' + m['file'], m['licence'])
    return ('تسجيل مولّد: Piper en_US-lessac-medium', 'CC BY 4.0')

HEAD = ['نوع العنصر', 'المستوى', 'الدرس', 'النص الإنجليزي', 'الترجمة العربية', 'النطق', 'نوع الكلمة',
        'المثال', 'مصدر الصوت', 'الترخيص', 'ملاحظات المراجعة', 'حالة المراجعة']
rows = []
PENDING = 'بانتظار المراجعة البشرية'

for L in alphabet:
    src, lic = audio_of(L['say'])
    rows.append(['حرف', 'Pre-A1', 'الحروف', L['up'] + ' / ' + L['low'], L['nameAr'],
                 L['ipa'] + ' — الصوت: ' + L['sound'], 'حرف', L['rule'], src, lic,
                 'الاسم والنطق التقريبي يحتاجان سماعًا بشريًا', PENDING])
    for w in L['words']:
        s2, l2 = audio_of(w['en'])
        rows.append(['كلمة', 'Pre-A1', 'الحروف', w['en'], w['ar'], '', 'اسم', '', s2, l2,
                     'كلمة مثال لحرف ' + L['up'], PENDING])

for p in phonics:
    for e in p['examples']:
        s2, l2 = audio_of(e['en'])
        rows.append(['مثال صوتي', 'Pre-A1', p['title'], e['en'], e['ar'], '', '', e['note'], s2, l2,
                     'مثال على ' + p['subtitle'], PENDING])
    for q in p['quiz']:
        rows.append(['سؤال اختبار', 'Pre-A1', p['title'], q['q'], ' | '.join(q['opts']), '', '',
                     'الإجابة الصحيحة: ' + q['opts'][q['a']], '', '',
                     'شرح السؤال: ' + q['why'], PENDING])

for w in vocab:
    s1, l1 = audio_of(w['en'])
    s2, l2 = audio_of(w['ex'])
    rows.append(['كلمة قاموس', 'Pre-A1', 'المفردات — ' + w['topic'], w['en'], w['ar'], '', w['pos'],
                 w['ex'], s1, l1, 'ترجمة الكلمة تحتاج مراجعة عربية', PENDING])
    rows.append(['مثال', 'Pre-A1', 'المفردات — ' + w['topic'], w['ex'], w['exAr'], '', '',
                 w['en'], s2, l2, 'ترجمة المثال تحتاج مراجعة عربية', PENDING])

for s in reading:
    for it in s.get('items', []):
        a1, l1 = audio_of(it['en'])
        rows.append(['قراءة', 'Pre-A1', s['title'], it['en'], it['ar'], '', '', '', a1, l1, '', PENDING])
    if 'story' in s:
        for ln in s['story']['lines']:
            a1, l1 = audio_of(ln['en'])
            rows.append(['قصة', 'Pre-A1', s['story']['title'], ln['en'], ln['ar'], '', '', '', a1, l1, '', PENDING])
        for q in s['story']['quiz']:
            rows.append(['سؤال فهم', 'Pre-A1', s['story']['title'], q['q'], ' | '.join(q['opts']), '', '',
                         'الإجابة: ' + q['opts'][q['a']], '', '', q['why'], PENDING])

for dl in dialogues:
    for ln in dl['lines']:
        a1, l1 = audio_of(ln['en'])
        rows.append(['محادثة', 'Pre-A1', dl['title'], ln['en'], ln['ar'], '', 'سطر محادثة — المتحدث ' + ln['spk'], '', a1, l1, '', PENDING])
    for q in dl['quiz']:
        rows.append(['سؤال محادثة', 'Pre-A1', dl['title'], q['q'], ' | '.join(q['opts']), '', '',
                     'الإجابة: ' + q['opts'][q['a']], '', '', q['why'], PENDING])

for ex in exams:
    for q in ex['questions']:
        a1, l1 = audio_of(q['audio']) if q.get('audio') else ('', '')
        rows.append(['سؤال امتحان', 'Pre-A1', ex['title'], q['q'], ' | '.join(q['opts']), '', '',
                     'الإجابة الصحيحة: ' + q['opts'][q['a']], a1, l1, q['why'], PENDING])

with io.open(os.path.join(DOCS, 'review-pre-a1.csv'), 'w', encoding='utf-8-sig', newline='') as f:
    w = csv.writer(f)
    w.writerow(HEAD)
    w.writerows(rows)
print('review rows', len(rows))

# audio credits
with io.open(os.path.join(DOCS, 'audio-credits.csv'), 'w', encoding='utf-8-sig', newline='') as f:
    w = csv.writer(f)
    w.writerow(['النص المسموع', 'المصدر', 'الملف', 'المتحدث / الجهة', 'الترخيص', 'صفحة المصدر', 'المدة بالثواني'])
    for k, m in sorted(meta.items(), key=lambda x: x[1]['text'].lower()):
        w.writerow([m['text'], 'ويكيميديا كومنز' if m['source'] == 'wikimedia' else 'تسجيل مولّد (Piper)',
                    m.get('file', ''), m.get('author', ''), m.get('licence', ''), m.get('page', ''), m.get('dur', '')])
print('credit rows', len(meta))
