"""Writes src/transformation/letters.ts: the outlines that let GOOD become 6000.

Every pair of shapes gets the same number of points, so one can move into the other.
Run with: python scripts/letter-shapes.py (needs fonttools, brotli and numpy, and
@fontsource-variable/geist unpacked at the path given as the first argument).
"""
import sys
import numpy as np
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

files = sys.argv[1]
latin = instantiateVariableFont(TTFont(f'{files}/geist-latin-wght-normal.woff2'), {'wght': 900})
extended = instantiateVariableFont(TTFont(f'{files}/geist-latin-ext-wght-normal.woff2'), {'wght': 700})


def contours(font, char):
    glyphs = font.getGlyphSet()
    name = font.getBestCmap()[ord(char)]
    pen = DecomposingRecordingPen(glyphs)
    glyphs[name].draw(pen)
    found, points = [], []
    for step, args in pen.value:
        if step == 'moveTo':
            points = [args[0]]
        elif step == 'lineTo':
            a, b = np.array(points[-1]), np.array(args[0])
            points += [tuple(a + (b - a) * t) for t in np.linspace(0, 1, 12)[1:]]
        elif step == 'qCurveTo':
            controls, end = list(args[:-1]), args[-1]
            for i, c in enumerate(controls):
                a, c = np.array(points[-1]), np.array(c)
                b = np.array(end) if i == len(controls) - 1 else (c + np.array(controls[i + 1])) / 2
                points += [tuple((1 - t) ** 2 * a + 2 * t * (1 - t) * c + t * t * b) for t in np.linspace(0, 1, 12)[1:]]
        elif step in ('closePath', 'endPath'):
            found.append(np.array(points + [points[0]], float))
    return sorted(found, key=lambda c: -np.ptp(c, 0).prod()), glyphs[name].width


def resample(contour, count):
    steps = np.r_[0, np.cumsum(np.hypot(*np.diff(contour, axis=0).T))]
    at = np.linspace(0, steps[-1], count, endpoint=False)
    out = np.c_[np.interp(at, steps, contour[:, 0]), np.interp(at, steps, contour[:, 1])]
    x, y = out.T
    clockwise = np.sum(x * np.roll(y, -1) - np.roll(x, -1) * y) < 0
    return out if clockwise else out[::-1]


def align(a, b):
    """Turns b's starting point so that its points travel as little as possible."""
    centre = lambda p: (p - p.mean(0)) / np.ptp(p, 0).max()
    costs = [((centre(a) - centre(np.roll(b, -i, 0))) ** 2).sum() for i in range(len(b))]
    return np.roll(b, -int(np.argmin(costs)), 0)


def path(parts):
    return ''.join('M' + 'L'.join(f'{x:.0f} {-y:.0f}' for x, y in part) + 'Z' for part in parts)


pairs = []
for a, b in zip('GOOD', '6000'):
    (from_, from_width), (to, to_width) = contours(latin, a), contours(latin, b)
    outer = resample(from_[0], 100)
    outer_to = align(outer, resample(to[0], 100))
    inner_to = resample(to[1], 48)
    # A letter with no hole starts with one that is too small to see.
    inner = resample(from_[1], 48) if len(from_) > 1 else inner_to * 0.001 + from_[0].mean(0)
    inner_to = align(inner, inner_to) if len(from_) > 1 else inner_to
    pairs.append((path([outer, inner]), path([outer_to, inner_to]), from_width, to_width))

rupee, rupee_width = contours(extended, '₹')
rupee = path([c[::max(1, len(c) // 80)] for c in rupee])

with open('src/transformation/letters.ts', 'w') as out:
    out.write('/** Written by scripts/letter-shapes.py from Geist. 1000 units to the em. */\n')
    out.write('export const letters = [\n')
    for word, figure, a, b in pairs:
        out.write(f"  {{ word: '{word}', figure: '{figure}', wordWidth: {a}, figureWidth: {b} }},\n")
    out.write(f'];\nexport const rupee = {{ path: \'{rupee}\', width: {rupee_width} }};\n')
print([p[2:] for p in pairs], rupee_width, latin['OS/2'].sCapHeight)
