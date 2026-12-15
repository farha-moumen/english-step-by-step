# -*- coding: utf-8 -*-
"""Fix the letter-name clips.

Cause of the bug: the name clip text was a spelled-out English word ("ay", "eff").
The speech engine reads those as words, not as letter names, so "ay" came out as
"eye" and "eff" came out as "eff-eff". The fix uses the bare capital letter, which
the engine reads as the letter name, and the choice is verified against the
standard phonemes before anything is written.
"""
import json, io, os, subprocess, wave, sys, unicodedata
from piper import PiperVoice

ROOT = os.path.expanduser('~/ess')
DATA = os.path.join(ROOT, 'assets', 'data')
AUDIO = os.path.join(ROOT, 'audio')
APPLY = '--apply' in sys.argv

voice = PiperVoice.load(os.path.expanduser('~/piper/en_US-lessac-medium.onnx'),
                        config_path=os.path.expanduser('~/piper/en_US-lessac-medium.onnx.json'))

EXPECTED = {
 'a': 'eɪ', 'b': 'bi', 'c': 'si', 'd': 'di', 'e': 'i', 'f': 'ɛf', 'g': 'dʒi', 'h': 'eɪtʃ',
 'i': 'aɪ', 'j': 'dʒeɪ', 'k': 'keɪ', 'l': 'ɛl', 'm': 'ɛm', 'n': 'ɛn', 'o': 'oʊ', 'p': 'pi',
 'q': 'kju', 'r': 'ɑr', 's': 'ɛs', 't': 'ti', 'u': 'ju', 'v': 'vi', 'w': 'dʌbəlju',
 'x': 'ɛks', 'y': 'waɪ', 'z': 'zi'
}

def flat(r):
    if isinstance(r, str):
        return r
    out = ''
    for x in r:
        out += flat(x)
    return out

def ph(text):
    s = flat(voice.phonemize(text))
    s = unicodedata.normalize('NFD', s)
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    for ch in 'ˈˌː. ':
        s = s.replace(ch, '')
    return s.replace('ɡ', 'g').replace('ɹ', 'r').replace('ʲ', '')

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

alphabet = json.load(io.open(os.path.join(DATA, 'alphabet.json'), encoding='utf-8'))
letters = alphabet['letters']

plan = []
problems = []
for L in letters:
    exp = EXPECTED[L['id']]
    cands = [L['up'], L['up'] + '.', L['say'], 'the letter ' + L['up']]
    chosen = None
    for c in cands:
        if ph(c) == exp:
            chosen = c
            break
    plan.append((L, exp, ph(L['say']), chosen))
    if not chosen:
        problems.append((L['up'], exp, [(c, ph(c)) for c in cands]))

print('%-4s %-12s %-12s %-12s %s' % ('L', 'current say', 'says', 'new say', 'new says'))
for L, exp, cur, chosen in plan:
    print('%-4s %-12s %-12s %-12s %s' % (L['up'], L['say'], cur, chosen or 'NONE', ph(chosen) if chosen else '-'))
print('\nexpected per letter:', {k: v for k, v in list(EXPECTED.items())[:5]}, '...')
if problems:
    print('\nNO MATCH for:', problems)
    sys.exit(1)

changed = [(L, chosen) for L, exp, cur, chosen in plan if chosen != L['say']]
print('\nclips to regenerate:', len(changed), [L['up'] for L, _ in changed])
if not APPLY:
    print('(dry run; pass --apply to write)')
    sys.exit(0)

manifest = json.load(io.open(os.path.join(AUDIO, 'manifest.json'), encoding='utf-8'))
meta = json.load(io.open(os.path.join(ROOT, 'docs', 'audio-meta.json'), encoding='utf-8'))
total_bytes = 0

for L, new_say in changed:
    wav = '/tmp/ln_%s.wav' % L['id']
    with wave.open(wav, 'wb') as wf:
        wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(voice.config.sample_rate)
        voice.synthesize_wav(new_say, wf)
    key = fnv1a(new_say)
    mp3 = os.path.join(AUDIO, key + '.mp3')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-ac', '1', '-ar', '22050',
                    '-b:a', '40k', mp3], check=True)
    d = duration(mp3)
    assert 0.2 <= d <= 3, (new_say, d)
    manifest[key] = 'audio/%s.mp3' % key
    meta[key] = {'source': 'piper', 'licence': 'CC BY 4.0 (Piper voice en_US-lessac-medium)',
                 'author': 'Piper TTS, rhasspy/piper-voices', 'page': 'https://github.com/rhasspy/piper',
                 'file': 'en_US-lessac-medium', 'dur': round(d, 2), 'text': new_say}
    L['say'] = new_say
    print('  %s -> %r  %.2fs  %s' % (L['up'], new_say, d, mp3))

# drop the old, now unused name clips
for L, new_say in changed:
    pass
used = set(manifest.values())
for f in os.listdir(AUDIO):
    if f.endswith('.mp3') and ('audio/' + f) not in used:
        os.remove(os.path.join(AUDIO, f))

json.dump(alphabet, io.open(os.path.join(DATA, 'alphabet.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(manifest, io.open(os.path.join(AUDIO, 'manifest.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
json.dump(meta, io.open(os.path.join(ROOT, 'docs', 'audio-meta.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

import glob
tot = sum(os.path.getsize(f) for f in glob.glob(os.path.join(AUDIO, '*.mp3')))
n = len([k for k in manifest if k != 'build'])
json.dump({'total': tot, 'count': n, 'shell': 120000}, io.open(os.path.join(AUDIO, 'sizes.json'), 'w'))
print('\nclips now:', n, 'bytes', tot)
