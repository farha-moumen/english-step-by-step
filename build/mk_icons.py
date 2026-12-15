# -*- coding: utf-8 -*-
"""Generate app icons (blue rounded square + white E)."""
from PIL import Image, ImageDraw, ImageFont
import os

OUT = os.path.expanduser('~/ess/icons')
os.makedirs(OUT, exist_ok=True)

def font(size):
    for p in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
              '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf']:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

def make(size, pad_ratio=0.0, bg=True):
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if bg:
        r = int(size * 0.22)
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=r, fill=(24, 95, 165, 255))
        d.rounded_rectangle([0, int(size * 0.52), size - 1, size - 1], radius=r, fill=(18, 74, 128, 255))
    f = font(int(size * 0.62))
    txt = 'E'
    bbox = d.textbbox((0, 0), txt, font=f)
    w = bbox[2] - bbox[0]; h = bbox[3] - bbox[1]
    d.text(((size - w) / 2 - bbox[0], (size - h) / 2 - bbox[1] - size * 0.02), txt, font=f, fill=(255, 255, 255, 255))
    return img

for s in (192, 512):
    make(s).save(os.path.join(OUT, 'icon-%d.png' % s))
make(180).save(os.path.join(OUT, 'apple-touch-icon.png'))
make(512).save(os.path.join(OUT, 'maskable-512.png'))
# small favicon
make(64).save(os.path.join(OUT, 'favicon-64.png'))
print('icons written')
