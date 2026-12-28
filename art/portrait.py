"""Makes the two portraits of the opening screen from one cut-out photo: a clean one and a screen print.

Usage: python art/portrait.py CUTOUT.png src/sections/portrait
A larger photo can replace the current 498px one without any other change, if it is framed the same way.
"""
import sys

import numpy as np
from PIL import Image, ImageFilter

WIDTH = 1100
photo = Image.open(sys.argv[1]).convert('RGBA')
photo = photo.resize((WIDTH, round(photo.height * WIDTH / photo.width)), Image.LANCZOS)
# Even the ragged edge of the cut-out, and take off its pale rim
alpha = photo.getchannel('A').filter(ImageFilter.GaussianBlur(4)).point(lambda v: max(0, min(255, (v - 150) * 4)))
grey = photo.convert('L').filter(ImageFilter.UnsharpMask(2.4, 90, 2))
light = np.asarray(grey, np.float32) / 255
clean = np.clip((light - 0.05) * 1.12, 0, 1) ** 0.92 * 255
clean = Image.fromarray(clean.astype(np.uint8))
Image.merge('RGBA', (clean, clean, clean, alpha)).save(f'{sys.argv[2]}/photo.webp', quality=84)

# Halftone dots at 45 degrees: ink on butter, like a two-colour print
CELL = 9.5
y, x = np.mgrid[0 : light.shape[0], 0 : light.shape[1]].astype(np.float32)
u, v = (x + y) * np.pi / CELL / np.sqrt(2), (x - y) * np.pi / CELL / np.sqrt(2)
screen = (np.cos(u * 2) + np.cos(v * 2)) / 4 + 0.5
smooth = np.asarray(grey.filter(ImageFilter.GaussianBlur(1.2)), np.float32) / 255
tone = np.clip((smooth - 0.1) / 0.72, 0, 1) ** 1.1
paper = np.clip((tone - screen) * 5 + 0.5, 0, 1)[..., None]
ink, butter = np.array([16, 17, 20]), np.array([245, 230, 155])
printed = Image.fromarray((ink * (1 - paper) + butter * paper).astype(np.uint8))
printed.putalpha(alpha)
printed.save(f'{sys.argv[2]}/print.webp', quality=52, alpha_quality=80, method=6)
