# -*- coding: utf-8 -*-
"""Prune clips the app no longer references and rebuild manifest + sizes from what is used."""
import json, io, os, glob

ROOT = os.path.expanduser('~/ess')
DATA = os.path.join(ROOT, 'assets', 'data')
AUDIO = os.path.join(ROOT, 'audio')

def load(n): return json.load(io.open(os.path.join(DATA, n), encoding='utf-8'))
alphabet = load('alphabet.json')['letters']
phonics = load('phonics.json')['lessons']
vocab = load('vocab.json')['words']
reading = load('reading.json')['steps']
dialogues = load('dialogues.json')['items']
exams = load('exams.json')['exams']
talk = load('talk.json')

texts = set()
for L in alphabet:
    texts.add(L['say'])
    for w in L['words']:
        texts.add(w['en'])
for p in phonics:
    for e in p['examples']:
        texts.add(e['en'])
    for it in p['practice']['items']:
        texts.add(it)
for w in vocab:
    texts.add(w['en']); texts.add(w['ex'])
for s in reading:
    for it in s.get('items', []):
        texts.add(it['en'])
    if 'story' in s:
        for ln in s['story']['lines']:
            texts.add(ln['en'])
for d in dialogues:
    for ln in d['lines']:
        texts.add(ln['en'])
for sc in talk['scenarios']:
    for st in sc['steps']:
        texts.add(st['en'])
        for o in st['opts']:
            if o['ok']:
                texts.add(o['en'])
for e in exams:
    for q in e['questions']:
        if q.get('audio'):
            texts.add(q['audio'])

def fnv1a(s):
    h = 0x811c9dc5
    for b in s.encode('utf-8'):
        h ^= b
        h = (h * 0x01000193) & 0xFFFFFFFF
    return format(h, '08x')

meta = json.load(io.open(os.path.join(ROOT, 'docs', 'audio-meta.json'), encoding='utf-8'))
manifest = json.load(io.open(os.path.join(AUDIO, 'manifest.json'), encoding='utf-8'))

new_meta, new_manifest, missing = {}, {}, []
for t in sorted(texts):
    k = fnv1a(t)
    f = os.path.join(AUDIO, k + '.mp3')
    if not os.path.exists(f):
        missing.append(t)
        continue
    new_manifest[k] = 'audio/%s.mp3' % k
    if k in meta:
        new_meta[k] = meta[k]
    else:
        new_meta[k] = {'source': 'piper', 'licence': 'CC BY 4.0 (Piper voice en_US-lessac-medium)',
                       'author': 'Piper TTS, rhasspy/piper-voices', 'page': 'https://github.com/rhasspy/piper',
                       'file': 'en_US-lessac-medium', 'dur': 0, 'text': t}

keep = set(new_manifest.values())
removed = 0
for f in glob.glob(os.path.join(AUDIO, '*.mp3')):
    if ('audio/' + os.path.basename(f)) not in keep:
        os.remove(f); removed += 1

new_manifest['build'] = manifest.get('build', '1')
json.dump(new_manifest, io.open(os.path.join(AUDIO, 'manifest.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
json.dump(new_meta, io.open(os.path.join(ROOT, 'docs', 'audio-meta.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

tot = sum(os.path.getsize(f) for f in glob.glob(os.path.join(AUDIO, '*.mp3')))
n = len([k for k in new_manifest if k != 'build'])
json.dump({'total': tot, 'count': n, 'shell': 120000}, io.open(os.path.join(AUDIO, 'sizes.json'), 'w'))
print('clips', n, 'bytes', tot, 'removed', removed, 'missing', len(missing), missing[:5])
