"""Turns the render of art/tee.py into the page's picture: evens the seam's rim and lifts the whites.

Usage: python art/tee-finish.py RENDER.png src/sections/playground/tee.webp
"""
import sys

import numpy as np
from PIL import Image, ImageFilter

image = Image.open(sys.argv[1]).crop((0, 40, 1200, 1160))
alpha = image.getchannel('A').filter(ImageFilter.GaussianBlur(3)).point(lambda v: max(0, min(255, (v - 128) * 3 + 128)))
light = np.asarray(image.convert('L'), float)
inside = np.asarray(image.getchannel('A'), float) / 255


def blur(values, size):
    """A Gaussian blur that keeps fractions, which Pillow's own does not."""
    reach = int(size * 3)
    weights = np.exp(-0.5 * (np.arange(-reach, reach + 1) / size) ** 2)
    weights /= weights.sum()
    for axis in (0, 1):
        values = np.apply_along_axis(np.convolve, axis, values, weights, 'same')
    return values


# Blur only a band along the edge, without letting the empty background in
smooth = blur(light * inside, 13) / np.maximum(blur(inside, 13), 1e-3)
depth = blur(inside, 16)
band = np.clip((0.985 - depth) / 0.12, 0, 1)
band[:200, 420:780] = 0  # Leave the collar alone
band = blur(band, 5)
light = light * (1 - band) + smooth * band
light = np.clip((light - 110) / 128, 0, 1) * 135 + 120
grey = Image.fromarray(light.astype(np.uint8))
Image.merge('RGBA', (grey, grey, grey, alpha)).resize((1000, 933), Image.LANCZOS).save(sys.argv[2], quality=88)
