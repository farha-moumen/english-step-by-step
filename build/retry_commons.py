# -*- coding: utf-8 -*-
"""Second pass: replace generated clips with real Wikimedia recordings where a 429 blocked us.

Resumable: it records finished words in /tmp/retry_done.json and works in small batches
so a single run stays under the tool timeout.
"""
import json, io, os, re, subprocess, time, urllib.request, urllib.parse

ROOT = os.path.expanduser('~/ess')
DATA = os.path.join(ROOT, 'assets', 'data')
AUDIO = os.path.join(ROOT, 'audio')
CACHE = '/tmp/commons'
UA = {'User-Agent': 'EnglishStepByStep/1.0 (free educational site; farhamoumen311@gmail.com)'}
BUDGET = float(os.environ.get('BUDGET', '95'))
START = time.time()

def fnv1a(s):
    h = 0x811c9dc5
    for b in s.encode('utf-8'):
        h ^= b
        h = (h * 0x01000193) & 0xFFFFFFFF
    return format(h, '08x')

meta = json.load(io.open(os.path.join(ROOT, 'docs', 'audio-meta.json'), encoding='utf-8'))
done = json.load(io.open('/tmp/retry_done.json', encoding='utf-8')) if os.path.exists('/tmp/retry_done.json') else {}

# words that currently use generated speech and are single words
todo = []
for k, m in meta.items():
    if m['source'] != 'piper':
        continue
    t = m['text']
    if ' ' in t or not re.match(r'^[A-Za-z]+$', t):
        continue
    if t in done:
        continue
    todo.append(t)
todo.sort()
print('candidates', len(todo))

def commons_query(titles):
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode({
        'action': 'query', 'format': 'json', 'prop': 'imageinfo',
        'iiprop': 'url|extmetadata|mime|size', 'titles': '|'.join(titles)})
    return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40))

def duration(p):
    o = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p],
                       capture_output=True, text=True)
    try: return float(o.stdout.strip())
    except Exception: return 0.0

changed = 0
for i in range(0, len(todo), 15):
    if time.time() - START > BUDGET:
        print('time budget reached'); break
    chunk = todo[i:i + 15]
    titles = []
    for w in chunk:
        titles.append('File:En-us-%s.ogg' % w)
        titles.append('File:En-uk-%s.ogg' % w)
    try:
        d = commons_query(titles)
    except Exception as e:
        print('query fail', e); time.sleep(3); continue
    if 'query' not in d:
        print('query error', str(d)[:120]); time.sleep(3); continue
    hits = {}
    for p in d['query']['pages'].values():
        if 'imageinfo' not in p: continue
        t = p['title']
        base = t[len('File:'):-4]
        if not (base.startswith('En-us-') or base.startswith('En-uk-')): continue
        w = base[6:]
        if w not in chunk: continue
        ii = p['imageinfo'][0]; md = ii.get('extmetadata', {})
        cand = {'url': ii['url'], 'licence': (md.get('LicenseShortName', {}) or {}).get('value', ''),
                'author': re.sub('<[^>]+>', '', (md.get('Artist', {}) or {}).get('value', '') or (md.get('Attribution', {}) or {}).get('value', '')).strip(),
                'page': ii.get('descriptionurl', ''), 'file': t,
                'variant': 'US' if 'En-us-' in t else 'UK'}
        if w in hits and hits[w]['variant'] == 'US': continue
        hits[w] = cand
    for w in chunk:
        if time.time() - START > BUDGET: break
        if w not in hits:
            done[w] = 'none'; continue
        h = hits[w]
        src = os.path.join(CACHE, os.path.basename(urllib.parse.unquote(h['url'])))
        ok = False
        for attempt in range(3):
            try:
                if not (os.path.exists(src) and os.path.getsize(src) > 500):
                    with urllib.request.urlopen(urllib.request.Request(h['url'], headers=UA), timeout=60) as r, open(src, 'wb') as f:
                        f.write(r.read())
                ok = True; break
            except Exception as e:
                print('dl fail', w, str(e)[:60]); time.sleep(4)
        if not ok:
            continue
        key = fnv1a(w)
        mp3 = os.path.join(AUDIO, key + '.mp3')
        try:
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-ac', '1', '-ar', '22050',
                            '-b:a', '40k', mp3], check=True)
        except Exception as e:
            print('convert fail', w, e); continue
        dur = duration(mp3)
        if not (0.2 <= dur <= 8):
            print('bad duration', w, dur); done[w] = 'baddur'; continue
        meta[key] = {'source': 'wikimedia', 'licence': h['licence'], 'author': h['author'],
                     'page': h['page'], 'file': h['file'], 'dur': round(dur, 2), 'text': w}
        done[w] = 'ok'; changed += 1
        time.sleep(2.0)
    time.sleep(1.0)

io.open(os.path.join(ROOT, 'docs', 'audio-meta.json'), 'w', encoding='utf-8').write(json.dumps(meta, ensure_ascii=False, indent=1))
io.open('/tmp/retry_done.json', 'w', encoding='utf-8').write(json.dumps(done, ensure_ascii=False))
print('replaced', changed, '| now wikimedia:', sum(1 for m in meta.values() if m['source'] == 'wikimedia'),
      '| remaining candidates:', sum(1 for m in meta.values() if m['source'] == 'piper' and ' ' not in m['text']))
