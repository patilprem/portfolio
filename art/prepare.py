"""Trims the renders, cleans their shadows and saves them for the site.

Run with: python art/prepare.py RENDER_DIR (needs numpy and pillow)
Writes src/sections/still-life/*.webp and layers.json, which says where each picture goes.
"""
import json
import pathlib
import sys

import numpy as np
from PIL import Image, ImageFilter

source = pathlib.Path(sys.argv[1])
target = pathlib.Path(__file__).parent.parent / 'src/sections/still-life'
target.mkdir(parents=True, exist_ok=True)
names = ['wireframe', 'poster', 'swatches', 'pencil', 'ball', 'asterisk', 'phone']

cleaned = {}
for name in names:
    pixels = np.asarray(Image.open(source / f'{name}.png').convert('RGBA')).astype(np.float32)
    alpha = pixels[..., 3] / 255
    ys, xs = np.nonzero(alpha)
    top, bottom, left, right = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    # Even far from an object the table is a little darker. Take that away, so no edge shows.
    haze = np.r_[alpha[top + 3, left:right], alpha[bottom - 4, left:right], alpha[top:bottom, left + 3], alpha[top:bottom, right - 4]]
    floor = float(np.percentile(haze, 88))
    clean = np.clip((alpha - floor) / (1 - floor), 0, 1)
    y, x = np.mgrid[0:alpha.shape[0], 0:alpha.shape[1]]
    inside = np.minimum.reduce([y - top, bottom - 1 - y, x - left, right - 1 - x]).astype(np.float32)
    solid = alpha > 0.97
    clean = np.where(solid, clean, clean * np.clip(inside / 40, 0, 1))
    cleaned[name] = np.dstack([pixels[..., :3], clean * 255]).round().astype(np.uint8)

every = np.max([image[..., 3] for image in cleaned.values()], axis=0) > 200
ys, xs = np.nonzero(every)
box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
width, height = int(box[2] - box[0]), int(box[3] - box[1])
layers = []
for name, image in cleaned.items():
    ys, xs = np.nonzero(image[..., 3] > 2)
    left, top, right, bottom = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    Image.fromarray(image[top:bottom, left:right]).save(target / f'{name}.webp', quality=84, method=6)
    share = lambda value, whole: round(float(value) / whole * 100, 2)
    layers.append({
        'name': name,
        'left': share(left - box[0], width),
        'top': share(top - box[1], height),
        'width': share(right - left, width),
    })
(target / 'layers.json').write_text(json.dumps({'width': width, 'height': height, 'layers': layers}, indent=2) + '\n')
print(width, height, sum(f.stat().st_size for f in target.glob('*.webp')))
