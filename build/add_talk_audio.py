# -*- coding: utf-8 -*-
"""Add clips for the conversation trainer, then rebuild manifest/sizes."""
import json, io, os, subprocess, wave, glob
from piper import PiperVoice

ROOT = os.path.expanduser('~/ess')
AUDIO = os.path.join(ROOT, 'audio')
voice = PiperVoice.load(os.path.expanduser('~/piper/en_US-lessac-medium.onnx'),
                        config_path=os.path.expanduser('~/piper/en_US-lessac-medium.onnx.json'))

def fnv1a(s):
    h = 0x811c9dc5
    for b in s.encode('utf-8'):
        h ^= b
        h = (h * 0x01000193) & 0xFFFFFFFF
    return format(h, '08x')

def duration(p):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p],
                       capture_output=True, text=True)
    try: return float(o.stdout.strip())
    except Exception: return 0.0

talk = json.load(io.open(os.path.join(ROOT, 'assets/data/talk.json'), encoding='utf-8'))
texts = set()
for sc in talk['scenarios']:
    for s in sc['steps']:
        texts.add(s['en'])
        for o in s['opts']:
            if o['ok']:
                texts.add(o['en'])

manifest = json.load(io.open(os.path.join(AUDIO, 'manifest.json'), encoding='utf-8'))
meta = json.load(io.open(os.path.join(ROOT, 'docs/audio-meta.json'), encoding='utf-8'))

added = 0
for t in sorted(texts):
    k = fnv1a(t)
    mp3 = os.path.join(AUDIO, k + '.mp3')
    if os.path.exists(mp3) and k in manifest:
        continue
    wav = '/tmp/talk_%s.wav' % k
    with wave.open(wav, 'wb') as wf:
        wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(voice.config.sample_rate)
        voice.synthesize_wav(t, wf)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-ac', '1', '-ar', '22050', '-b:a', '40k', mp3], check=True)
    d = duration(mp3)
    assert 0.3 <= d <= 8, (t, d)
    manifest[k] = 'audio/%s.mp3' % k
    meta[k] = {'source': 'piper', 'licence': 'CC BY 4.0 (Piper voice en_US-lessac-medium)',
               'author': 'Piper TTS, rhasspy/piper-voices', 'page': 'https://github.com/rhasspy/piper',
               'file': 'en_US-lessac-medium', 'dur': round(d, 2), 'text': t}
    added += 1

json.dump(manifest, io.open(os.path.join(AUDIO, 'manifest.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
json.dump(meta, io.open(os.path.join(ROOT, 'docs/audio-meta.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
tot = sum(os.path.getsize(f) for f in glob.glob(os.path.join(AUDIO, '*.mp3')))
n = len([k for k in manifest if k != 'build'])
json.dump({'total': tot, 'count': n, 'shell': 120000}, io.open(os.path.join(AUDIO, 'sizes.json'), 'w'))
print('added', added, 'clips total', n, 'bytes', tot)
