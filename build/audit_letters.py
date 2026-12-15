# -*- coding: utf-8 -*-
"""Audit every letter-name clip by comparing the phonemes Piper actually synthesises
against the standard English letter name."""
import json, io, os, re, unicodedata
from piper import PiperVoice

ROOT = os.path.expanduser('~/ess')
voice = PiperVoice.load(os.path.expanduser('~/piper/en_US-lessac-medium.onnx'),
                        config_path=os.path.expanduser('~/piper/en_US-lessac-medium.onnx.json'))

EXPECTED = {
 'a': 'eɪ', 'b': 'bi', 'c': 'si', 'd': 'di', 'e': 'i', 'f': 'ɛf', 'g': 'dʒi', 'h': 'eɪtʃ',
 'i': 'aɪ', 'j': 'dʒeɪ', 'k': 'keɪ', 'l': 'ɛl', 'm': 'ɛm', 'n': 'ɛn', 'o': 'oʊ', 'p': 'pi',
 'q': 'kju', 'r': 'ɑɹ', 's': 'ɛs', 't': 'ti', 'u': 'ju', 'v': 'vi', 'w': 'dʌbəlju',
 'x': 'ɛks', 'y': 'waɪ', 'z': 'zi'
}

def ph_str(text):
    r = voice.phonemize(text)
    return r if isinstance(r, str) else ''.join(str(x) for x in r)

def norm(s):
    s = unicodedata.normalize('NFD', s)
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    s = s.replace('ˈ', '').replace('ˌ', '').replace('ː', '').replace(' ', '').replace('.', '')
    s = s.replace('ɡ', 'g').replace('ɹ', 'r').replace('ə', 'ə')
    return s

letters = json.load(io.open(os.path.join(ROOT, 'assets/data/alphabet.json'), encoding='utf-8'))['letters']
print('%-4s %-14s %-10s %-10s %s' % ('L', 'current say', 'current', 'expected', 'verdict'))
bad = []
for L in letters:
    cur = L['say']
    ph = norm(ph_str(cur))
    exp = norm(EXPECTED[L['id']])
    ok = ph == exp
    if not ok: bad.append((L['id'], cur, ph, exp))
    print('%-4s %-14s %-10s %-10s %s' % (L['up'], cur, ph, exp, 'OK' if ok else 'WRONG'))
print()
print('wrong:', len(bad))
for b in bad: print('  ', b)

print('\ncandidates for the wrong ones:')
for lid, cur, ph, exp in bad:
    L = [x for x in letters if x['id'] == lid][0]
    for cand in [L['up'], L['up'] + '.', 'the letter ' + L['up'], lid, lid.upper()]:
        p = norm(ph_str(cand))
        print('  %-14r -> %-12s %s' % (cand, p, 'MATCH' if p == exp else ''))
