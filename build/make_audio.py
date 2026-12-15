# -*- coding: utf-8 -*-
"""ENGLISH STEP BY STEP — build the audio pack.

- Every clip is stored as audio/<fnv1a(text)>.mp3 and indexed in audio/manifest.json,
  so a clip can only ever play for the exact text it was made from.
- Words get a real native recording from Wikimedia Commons when one exists (licence recorded);
  everything else is generated locally with the Piper engine (no API, no network).
"""
import json, io, os, subprocess, sys, time, urllib.request, urllib.parse, wave

ROOT = os.path.expanduser('~/ess')
DATA = os.path.join(ROOT, 'assets', 'data')
AUDIO = os.path.join(ROOT, 'audio')
CACHE = '/tmp/commons'
UA = {'User-Agent': 'EnglishStepByStep/1.0 (free educational site; farhamoumen311@gmail.com)'}
os.makedirs(AUDIO, exist_ok=True)
os.makedirs(CACHE, exist_ok=True)


def fnv1a(s):
    h = 0x811c9dc5
    for b in s.encode('utf-8'):
        h ^= b
        h = (h * 0x01000193) & 0xFFFFFFFF
    return format(h, '08x')


def load(name):
    return json.load(io.open(os.path.join(DATA, name), encoding='utf-8'))


alphabet = load('alphabet.json')['letters']
phonics = load('phonics.json')['lessons']
vocab = load('vocab.json')['words']
reading = load('reading.json')['steps']
dialogues = load('dialogues.json')['items']
exams = load('exams.json')['exams']

# ---- collect: text -> kind (word texts are eligible for a Commons recording) ----
word_texts = set()
all_texts = set()

for L in alphabet:
    all_texts.add(L['say'])
    for w in L['words']:
        word_texts.add(w['en']); all_texts.add(w['en'])
for p in phonics:
    for e in p['examples']:
        word_texts.add(e['en']); all_texts.add(e['en'])
    for it in p['practice']['items']:
        if ' ' not in it and '—' not in it:
            word_texts.add(it)
        all_texts.add(it)
for w in vocab:
    word_texts.add(w['en']); all_texts.add(w['en'])
    all_texts.add(w['ex'])
for s in reading:
    for it in s.get('items', []):
        all_texts.add(it['en'])
    if 'story' in s:
        for ln in s['story']['lines']:
            all_texts.add(ln['en'])
for d in dialogues:
    for ln in d['lines']:
        all_texts.add(ln['en'])
for ex in exams:
    for q in ex['questions']:
        if q.get('audio'):
            all_texts.add(q['audio'])

all_texts = sorted(t.strip() for t in all_texts if t and t.strip())
word_texts = set(w.strip() for w in word_texts if w.strip() and ' ' not in w.strip())
print('texts total', len(all_texts), '| single words eligible for Commons', len(word_texts))

# ---- Wikimedia Commons lookup ----
def commons_query(titles):
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode({
        'action': 'query', 'format': 'json', 'prop': 'imageinfo',
        'iiprop': 'url|extmetadata|mime|size', 'titles': '|'.join(titles)})
    req = urllib.request.Request(url, headers=UA)
    return json.load(urllib.request.urlopen(req, timeout=40))


def find_recordings(words):
    found = {}
    words = sorted(words)
    for i in range(0, len(words), 20):
        chunk = words[i:i + 20]
        titles = []
        for w in chunk:
            titles.append('File:En-us-%s.ogg' % w)
            titles.append('File:En-uk-%s.ogg' % w)
        try:
            d = commons_query(titles)
        except Exception as e:
            print('commons query failed', e); continue
        if 'query' not in d:
            print('commons error', str(d)[:200]); continue
        norm = {}
        for n in d['query'].get('normalized', []):
            norm[n['from']] = n['to']
        pages = d['query']['pages']
        for p in pages.values():
            t = p['title']
            if 'imageinfo' not in p:
                continue
            base = t[len('File:'):-len('.ogg')]
            if not (base.startswith('En-us-') or base.startswith('En-uk-')):
                continue
            word = base[6:]
            if word not in chunk:
                continue
            ii = p['imageinfo'][0]
            md = ii.get('extmetadata', {})
            lic = (md.get('LicenseShortName', {}) or {}).get('value', '')
            artist = (md.get('Artist', {}) or {}).get('value', '')
            import re
            artist = re.sub('<[^>]+>', '', artist).strip()
            acc = (md.get('Attribution', {}) or {}).get('value', '') or ''
            acc = re.sub('<[^>]+>', '', acc).strip()
            cand = {'word': word, 'title': t, 'url': ii['url'], 'licence': lic,
                    'author': artist or acc, 'page': ii.get('descriptionurl', ''),
                    'bytes': ii.get('size', 0), 'variant': 'US' if 'En-us-' in t else 'UK'}
            # prefer US over UK
            if word in found and found[word]['variant'] == 'US':
                continue
            found[word] = cand
        time.sleep(0.2)
    return found


print('querying commons...', flush=True)
rec = find_recordings(word_texts)
print('real recordings found for', len(rec), 'of', len(word_texts), 'words', flush=True)


def download(url, path):
    if os.path.exists(path) and os.path.getsize(path) > 500:
        return True
    try:
        req = urllib.request.Request(url, headers=UA)
        with urllib.request.urlopen(req, timeout=60) as r, open(path, 'wb') as f:
            f.write(r.read())
        return True
    except Exception as e:
        print('download fail', url, e)
        return False


def duration(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                          '-of', 'csv=p=0', path], capture_output=True, text=True)
    try:
        return float(out.stdout.strip())
    except Exception:
        return 0.0


def to_mp3(src, dst):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-ac', '1', '-ar', '22050',
                    '-b:a', '40k', dst], check=True)


# ---- Piper ----
from piper import PiperVoice
VOICE = PiperVoice.load(os.path.expanduser('~/piper/en_US-lessac-medium.onnx'),
                        config_path=os.path.expanduser('~/piper/en_US-lessac-medium.onnx.json'))

manifest = {}
meta = {}
used = {}


def register(text, mp3, info):
    key = fnv1a(text)
    if key in used and used[key] != text:
        raise SystemExit('HASH COLLISION %s %s / %s' % (key, used[key], text))
    used[key] = text
    manifest[key] = 'audio/%s.mp3' % key
    meta[key] = dict(info, text=text)


ok_commons = 0
fail = []
for text in all_texts:
    key = fnv1a(text)
    mp3 = os.path.join(AUDIO, key + '.mp3')
    if text in word_texts and text in rec and os.path.exists(mp3) is False:
        r = rec[text]
        src = os.path.join(CACHE, os.path.basename(urllib.parse.unquote(r['url'])))
        if download(r['url'], src):
            try:
                to_mp3(src, mp3)
                d = duration(mp3)
                if 0.2 <= d <= 8:
                    register(text, mp3, {'source': 'wikimedia', 'licence': r['licence'],
                                         'author': r['author'], 'page': r['page'],
                                         'file': r['title'], 'dur': round(d, 2)})
                    ok_commons += 1
                    continue
                else:
                    print('reject duration', text, d)
            except Exception as e:
                print('convert fail', text, e)
    if os.path.exists(mp3):
        # already built (tts) in an earlier run
        continue
    wav = '/tmp/wav_%s.wav' % key
    try:
        with wave.open(wav, 'wb') as wf:
            wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(VOICE.config.sample_rate)
            VOICE.synthesize_wav(text, wf)
        to_mp3(wav, mp3)
        d = duration(mp3)
        register(text, mp3, {'source': 'piper', 'licence': 'CC BY 4.0 (Piper voice en_US-lessac-medium)',
                             'author': 'Piper TTS, rhasspy/piper-voices', 'page': 'https://github.com/rhasspy/piper',
                             'file': 'en_US-lessac-medium', 'dur': round(d, 2)})
    except Exception as e:
        fail.append((text, str(e)))

# rebuild manifest for every text that has a file (idempotent across runs)
for text in all_texts:
    key = fnv1a(text)
    mp3 = os.path.join(AUDIO, key + '.mp3')
    if key not in manifest and os.path.exists(mp3):
        r = rec.get(text)
        if r:
            register(text, mp3, {'source': 'wikimedia', 'licence': r['licence'], 'author': r['author'],
                                 'page': r['page'], 'file': r['title'], 'dur': round(duration(mp3), 2)})
        else:
            register(text, mp3, {'source': 'piper', 'licence': 'CC BY 4.0 (Piper voice en_US-lessac-medium)',
                                 'author': 'Piper TTS, rhasspy/piper-voices',
                                 'page': 'https://github.com/rhasspy/piper', 'file': 'en_US-lessac-medium',
                                 'dur': round(duration(mp3), 2)})

manifest['build'] = str(int(time.time()))
io.open(os.path.join(AUDIO, 'manifest.json'), 'w', encoding='utf-8').write(
    json.dumps(manifest, ensure_ascii=False, indent=0))
io.open(os.path.join(ROOT, 'docs', 'audio-meta.json'), 'w', encoding='utf-8').write(
    json.dumps(meta, ensure_ascii=False, indent=1))

durs = [(m['text'], m['dur']) for m in meta.values()]
short = [x for x in durs if x[1] < 0.35]
long_ = [x for x in durs if x[1] > 7]
print('clips', len(meta), '| from wikimedia', sum(1 for m in meta.values() if m['source'] == 'wikimedia'),
      '| from piper', sum(1 for m in meta.values() if m['source'] == 'piper'))
print('missing', len(all_texts) - len(meta), 'failures', len(fail))
if short: print('very short clips:', short[:10])
if long_: print('long clips:', long_[:5])
if fail: print('fail sample', fail[:5])
print('total seconds', round(sum(d for _, d in durs), 1))
