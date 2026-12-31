"""Draws the placeholder pictures for the person behind the work: pixel art in the colours of the site, shaded with printed dots.
Every picture has four frames, one above the other. The page plays them while someone scrolls or points at a picture.
Each gets a rough copy in larger pixels, which the page shows first. Run: python3 art/pixels.py [name ...]"""
import sys
import numpy as np
from PIL import Image, ImageDraw

OUT = 'src/sections/person/'
FRAMES = 4
INK, IVORY, BUTTER, COBALT, ORANGE = '#171717', '#FFFDF4', '#F5E69B', '#304FFE', '#F2703A'
NIGHT = ['#0C1240', '#141C66', '#1E2F9E', '#304FFE']
GREEN = ['#0A2E26', '#0F4636', '#17664A', '#2B8A5A', '#5DB171', '#A9D585']
STONE = ['#2B2038', '#4A3346', '#75503F', '#A3734F', '#CF9F6C', '#F1CF97']
COPPER = ['#3A1420', '#6B2420', '#A5432A', '#D9713C', '#F5AA62', '#FFE3AE']
WOOD = ['#5C3324', '#8C5232', '#B97A45', '#DCA765', '#F5D595']
RED = ['#4F0F22', '#8A1A2B', '#C2322F', '#E8604A', '#FFB08F']
WHITE = ['#6F78C9', '#A5AEEA', '#D2D9FA', '#F1F3FF', '#FFFFFF']
YELLOW = ['#9A6A2A', '#CF9A3A', '#F0C75E', '#F5E69B', '#FFF8D2']
BLUE = ['#141C66', '#2036C4', '#304FFE', '#6F86FF', '#B9C5FF']


def rgb(colour):
    return tuple(int(colour[i:i + 2], 16) for i in (1, 3, 5))


class Art:
    def __init__(self, width, height):
        self.w, self.h = width, height
        self.px = np.zeros((height, width, 3), np.uint8)
        self.y, self.x = np.mgrid[0:height, 0:width].astype(float)
        bayer = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]])
        self.dots = (np.tile(bayer, (height // 4 + 1, width // 4 + 1))[:height, :width] + 0.5) / 16

    def fill(self, mask, colour):
        self.px[mask] = rgb(colour)

    def paint(self, mask, ramp, value, dither=0.7):
        """Shades from the first colour (0) to the last (1), with dots where two colours meet."""
        value = np.broadcast_to(np.asarray(value, float), (self.h, self.w))
        step = np.clip(np.floor(np.clip(value, 0, 1) * (len(ramp) - 1) + 0.5 + (self.dots - 0.5) * dither), 0, len(ramp) - 1).astype(int)
        self.px[mask] = np.array([rgb(c) for c in ramp], np.uint8)[step][mask]

    def glow(self, colour, strength):
        self.fill(strength > self.dots, colour)

    def box(self, x0, y0, x1, y1):
        return (self.x >= x0) & (self.x <= x1) & (self.y >= y0) & (self.y <= y1)

    def oval(self, cx, cy, rx, ry):
        return ((self.x - cx) / rx) ** 2 + ((self.y - cy) / ry) ** 2 <= 1

    def draw(self, how):
        image = Image.new('1', (self.w, self.h))
        how(ImageDraw.Draw(image))
        return np.array(image)

    def poly(self, *points):
        return self.draw(lambda d: d.polygon(points, fill=1))

    def line(self, *points, width=1):
        return self.draw(lambda d: d.line(points, fill=1, width=width))

    def noise(self, size, seed, stretch=1.0):
        rng = np.random.default_rng(seed)
        grid = rng.random((max(2, int(self.h / size) + 2), max(2, int(self.w / (size * stretch)) + 2)))
        return np.array(Image.fromarray(grid.astype(np.float32)).resize((self.w, self.h), Image.Resampling.BICUBIC))

    def sprite(self, x, y, rows, colours):
        for dy, row in enumerate(rows):
            for dx, key in enumerate(row):
                if key in colours and 0 <= x + dx < self.w and 0 <= y + dy < self.h:
                    self.px[int(y + dy), int(x + dx)] = rgb(colours[key])

    def sky(self, ramp, bottom, seed=1):
        self.paint(self.y >= 0, ramp, self.y / bottom + (self.noise(10, seed, 4) - 0.5) * 0.12, 1)

    def clouds(self, spots, light, shade):
        for cx, cy, size in spots:
            puffs = np.zeros((self.h, self.w), bool)
            for dx, dy, r in ((-1.5, 0.1, 0.55), (-0.75, -0.25, 0.8), (0.2, -0.5, 1), (1.05, -0.1, 0.75), (1.8, 0.15, 0.45)):
                puffs |= self.oval(cx + dx * size, cy + dy * size, r * size, r * size * 0.75)
            puffs &= self.y <= cy + size * 0.3
            self.paint(puffs, [shade, light], 1.05 - (self.y - cy + size) / (size * 1.5), 0.8)

    def ridge(self, points, ramp, seed, sun, fold=6, mist=0.0):
        """A mountain side. Folds run down it, and the side that faces the sun is lighter."""
        xs, ys = zip(*points)
        top = np.interp(np.arange(self.w), xs, ys)
        rng = np.random.default_rng(seed)
        rough = np.interp(np.arange(self.w), np.arange(0, self.w + 3, 3), rng.normal(0, 0.8, len(np.arange(0, self.w + 3, 3))))
        top = top + rough
        slope = np.gradient(np.convolve(np.pad(top, 2, 'edge'), np.ones(5) / 5, 'valid'))
        deep = self.y - top[None, :]
        side = np.where(self.x < sun, 1, -1)
        folds = self.noise(fold, seed + 9, 0.8)
        skew = np.roll(folds, 1, 1) - np.roll(folds, -1, 1)
        value = 0.5 - side * slope[None, :] * 0.22 * np.exp(-deep / 22) - side * skew * 0.9 + np.exp(-deep / 2) * 0.25 + deep / self.h * mist
        self.paint(deep >= 0, ramp, value)
        return top

    def ball(self, cx, cy, r, kind, turn=0.0, light=(-0.55, -0.65, 0.55)):
        nx, ny = (self.x - cx) / r, (self.y - cy) / r
        inside = nx ** 2 + ny ** 2 <= 1
        nz = np.sqrt(np.clip(1 - nx ** 2 - ny ** 2, 0, 1))
        shade = nx * light[0] + ny * light[1] + nz * light[2]
        value = 0.42 + shade * 0.55
        if kind == 'cricket':
            self.paint(inside, RED, value)
            seam = nx * np.cos(turn) + ny * np.sin(turn) + nz * 0.25
            self.fill(inside & (np.abs(seam) < 1.1 / r), '#FFE3C8')
            self.fill(inside & (np.abs(np.abs(seam) - 2.6 / r) < 0.6 / r) & ((self.x + self.y) % 2 == 0), '#FFE3C8')
            return
        a, b = turn + 0.5, 0.6
        x1, z1 = nx * np.cos(a) + nz * np.sin(a), -nx * np.sin(a) + nz * np.cos(a)
        y1, z2 = ny * np.cos(b) - z1 * np.sin(b), ny * np.sin(b) + z1 * np.cos(b)
        axes = np.stack([x1, y1, z2])
        face = np.abs(axes).argmax(0)
        across = np.take_along_axis(axes, ((face + 1) % 3)[None], 0)[0] / np.abs(axes).max(0)
        strip = np.clip(np.floor((across + 1) * 1.5), 0, 2)
        self.paint(inside, WHITE, value + 0.1)
        self.paint(inside & (strip == 1) & (face != 1), BLUE, value)
        self.paint(inside & (strip == 1) & (face == 1), YELLOW, value + 0.1)
        edge = np.zeros_like(inside)
        for pattern in (face * 3 + strip,):
            edge[:, 1:] |= pattern[:, 1:] != pattern[:, :-1]
            edge[1:, :] |= pattern[1:, :] != pattern[:-1, :]
        self.paint(inside & edge, ['#141C66', '#5462C8', '#A5AEEA'], value)

    def fort(self, x0, x1, y, size, sun, t):
        """A long wall with round towers, a gate, a hall behind it and a flag. y is the top of the wall."""
        side = 1 if sun < (x0 + x1) / 2 else -1
        s = size
        mid = (x0 + x1) / 2
        bricks = ((self.y.astype(int) % 3 == 2) | ((self.x.astype(int) + (self.y.astype(int) // 3 % 2) * 3) % 6 == 0)) * 0.13 if s >= 1 else 0
        self.hall(mid - 9 * s, mid + 9 * s, y - 8 * s, y + 2, side, s)
        wall = self.box(x0, y, x1, y + 11 * s)
        teeth = self.box(x0, y - 2 * s, x1, y) & (((self.x - x0) // max(1, 2 * s)).astype(int) % 2 == 0)
        self.paint(wall | teeth, STONE, 0.5 - bricks - (self.y - y) / (11 * s) * 0.15 + (self.noise(5, 7) - 0.5) * 0.25)
        self.fill(self.box(x0, y + 1, x1, y + 1) & wall, STONE[4])
        for cx in np.linspace(x0, x1, 4 if (x1 - x0) > 40 * s else 2):
            r = 4.2 * s
            tower = self.box(cx - r, y - 3 * s, cx + r, y + 13 * s)
            crown = self.box(cx - r - 1, y - 4 * s, cx + r + 1, y - 2 * s) | (self.box(cx - r - 1, y - 6 * s, cx + r + 1, y - 4 * s) & (((self.x - cx + r + 1) // max(1, 2 * s)).astype(int) % 2 == 0))
            round_ = 0.55 - side * (self.x - cx) / r * 0.42 - bricks
            self.paint(tower, STONE, round_)
            self.paint(crown, STONE, round_ + 0.14)
            self.fill(self.box(cx - 0.5 * s, y + 2 * s, cx + 0.5 * s, y + 5 * s), STONE[0])
        gate = self.box(mid - 5 * s, y - 3 * s, mid + 5 * s, y + 12 * s)
        self.paint(gate, STONE, 0.72 - bricks - (self.y - y) / (30 * s))
        self.fill(self.box(mid - 5 * s, y - 3 * s, mid + 5 * s, y - 3 * s), STONE[5])
        arch = self.box(mid - 2.6 * s, y + 5 * s, mid + 2.6 * s, y + 12 * s) | self.oval(mid, y + 5 * s, 2.8 * s, 3.2 * s)
        self.fill(arch, STONE[0])
        self.flag(mid, y - 8 * s, s, t)

    def hall(self, x0, x1, y0, y1, side, s):
        self.paint(self.box(x0, y0, x1, y1), STONE, 0.62 - side * (self.x - (x0 + x1) / 2) / (x1 - x0) * 0.4)
        self.fill(self.box(x0 - 1, y0 - 1, x1 + 1, y0), STONE[2])
        self.fill(self.box(x0, y0 + 2 * s, x1, y0 + 4 * s) & (((self.x - x0) // max(1, 2 * s)).astype(int) % 2 == 1), STONE[0])

    def flag(self, x, y, s, t):
        tall = 13 * s
        self.fill(self.box(round(x), y - tall, round(x), y), INK)
        for dx in range(1, int(9 * s) + 1):
            wave = np.sin(dx / s * 0.75 - t * np.pi / 2) * dx / (9 * s) * 1.5 * s
            half = 5 * s * (1 - dx / (9 * s) * 0.75)
            self.fill(self.box(round(x) + dx, y - tall + wave, round(x) + dx, y - tall + wave + half), '#FF8A3D' if np.cos(dx / s * 0.75 - t * np.pi / 2) > -0.2 else '#D9521F')

    def steam(self, columns, base, height, t, colour='#FFFDF4', width=2.2):
        for i, cx in enumerate(columns):
            up = (base - self.y) / height
            sway = np.sin(up * 7 + i * 2 - t * np.pi / 2) * (0.8 + up * 3.4)
            body = np.exp(-(((self.x - cx - sway) / (width * (0.7 + up * 0.9))) ** 2))
            self.glow(colour, np.where((up > 0) & (up < 1), body * np.sin(np.clip(up, 0, 1) * np.pi) ** 0.6 * 0.9, 0))


BACKPACKER = ['..hhh..', '..hhh..', '..sss..', '.bbbbb.', 'rbbbbbr', 'rbBBBbr', 'rbbbbbr', '.bBBBb.', '.bbbbb.', '..ppp..', '..p.p..', '..p.p..', '.pp.p..', '.k..k..']


def walker(art, x, y, bag, dark, shirt, t=0):
    rows = BACKPACKER if t % 2 == 0 else [*BACKPACKER[:-2], '..p.pp.', '..k..k.']
    art.sprite(x, y, rows, {'h': INK, 's': '#C98255', 'b': bag, 'B': dark, 'r': shirt, 'p': '#1E2A5C', 'k': INK})


def path(art, points, widths, top, bottom):
    """Stone steps up a hill, narrower further away."""
    ys = np.arange(top, bottom)
    centre = np.interp(ys, [p[1] for p in points], [p[0] for p in points])
    wide = np.interp(ys, [top, bottom], widths)
    step = 0.0
    for y, x, w in zip(ys, centre, wide):
        step += 1 / max(1.2, w / 3.5)
        row = art.box(x - w / 2, y, x + w / 2, y)
        art.fill(row, YELLOW[4] if step % 1 < 0.45 else YELLOW[2])
        art.fill(art.box(round(x + w / 2), y, round(x + w / 2), y), YELLOW[0])


def bushes(art, seed, count, top, bottom, ramp=GREEN):
    rng = np.random.default_rng(seed)
    for y in np.sort(rng.uniform(top, bottom, count)):
        x, r = rng.uniform(0, art.w), 1.6 + (y - top) / max(1, bottom - top) * 3.2
        for dx in (-0.8, 0.7, 0):
            blob = art.oval(x + dx * r, y - (0.4 * r if dx == 0 else 0), r, r * 0.8)
            art.paint(blob, ramp[:5], 0.35 - (art.y - y) / r * 0.35 - (art.x - x) / r * 0.12)


def forts(t):
    art = Art(64, 80)
    art.sky(['#5D74FF', '#9AA3FF', '#D6CEFF', '#FFD8C7', '#FFE9AE'], 40)
    art.glow('#FFF3BF', np.exp(-((np.hypot(art.x - 14, art.y - 25) / 11) ** 2)) * 0.9)
    art.fill(art.oval(14, 25, 5.5, 5.5), '#FFF8D2')
    art.clouds(((49, 9, 5), (6, 12, 3.4)), '#FFFFFF', '#C6C2FF')
    for x, y in ((25, 14), (30, 11), (21, 10)):
        wing = 1 if (t + x) % 2 else -1
        art.fill(art.line((x - 2, y + wing), (x, y), (x + 2, y + wing)), '#3B3F8F')
    art.ridge([(0, 34), (9, 31), (18, 35), (30, 28), (42, 34), (55, 27), (64, 31)], ['#8C95F5', '#B0B4FF', '#D9D5FF', '#FFE6DC'], 3, 14, 7, 0.7)
    art.ridge([(0, 44), (12, 38), (24, 43), (40, 38), (64, 42)], ['#4456CF', '#6377F0', '#8E9BFF', '#BFC4FF'], 5, 14, 6, 0.7)
    # The hill: steep dark rock under a flat top, then green
    art.ridge([(0, 62), (10, 52), (16, 42), (19, 38), (57, 38), (60, 44), (64, 50)], STONE[:5], 8, 14, 4)
    art.ridge([(0, 64), (9, 56), (18, 50), (26, 52), (38, 49), (50, 53), (64, 56)], GREEN, 11, 14, 5, -0.4)
    art.fort(22, 55, 28, 1, 14, t)
    path(art, [(38, 40), (42, 47), (33, 54), (43, 62), (30, 71), (36, 80)], (3, 11), 40, 80)
    bushes(art, 4, 9, 58, 76)
    path(art, [(38, 40), (42, 47), (33, 54), (43, 62), (30, 71), (36, 80)], (3, 11), 60, 80)
    walker(art, 38, 49, BUTTER, YELLOW[1], RED[2], t + 1)
    walker(art, 27, 60, ORANGE, '#B9461C', COBALT, t)
    return art


def cooking(t):
    art = Art(64, 80)
    art.paint(art.y >= 0, NIGHT[:3], 0.95 - np.hypot(art.x - 32, art.y - 34) / 46, 1)
    # A shelf with spices
    art.fill(art.box(0, 14, 63, 15), WOOD[1])
    art.fill(art.box(0, 14, 63, 14), WOOD[3])
    for x, w, h, ramp in ((3, 6, 8, RED), (11, 5, 10, YELLOW), (51, 6, 7, GREEN), (59, 5, 10, YELLOW)):
        art.paint(art.box(x, 14 - h, x + w - 1, 13), ramp, 0.75 - (art.x - x) / w * 0.6)
        art.fill(art.box(x, 14 - h - 1, x + w - 1, 14 - h), WOOD[2])
        art.fill(art.box(x + 1, 14 - h + 3, x + 1, 11), IVORY)
    # The stove and its flames
    art.paint(art.box(0, 71, 63, 79), ['#0C1240', '#1B2356', '#39458F'], 0.9 - (art.y - 71) / 8)
    art.fill(art.box(0, 71, 63, 71), '#6F7CD0')
    for i, x in enumerate(range(15, 50, 4)):
        tall = 4 + (i * 3 + t * 2) % 4
        art.fill(art.poly((x - 1, 71), (x + 1, 71), (x, 71 - tall)), '#6F86FF')
        art.fill(art.box(x, 69, x, 70), '#E4EAFF')
    for x in (12, 32, 52):
        art.fill(art.box(x - 1, 66, x + 1, 72), INK)
    art.fill(art.box(9, 65, 55, 66), INK)
    # The pot
    rows = np.interp(art.y, [40, 43, 47, 53, 59, 63, 65], [23, 22, 24.5, 26, 24, 20, 16])
    body = (np.abs(art.x - 32) <= rows) & (art.y >= 41) & (art.y <= 65)
    across = (art.x - 32) / rows
    shine = 0.5 - across * 0.42 + 0.5 * np.exp(-(((across + 0.5) / 0.13) ** 2)) + 0.22 * np.exp(-(((across - 0.8) / 0.09) ** 2)) - (art.y - 45) / 60
    hammer = ((art.x.astype(int) // 2 + art.y.astype(int)) % 4 == 0) * 0.08
    art.paint(body, COPPER, shine - hammer)
    art.fill(body & (art.y == 46), COPPER[1])
    art.fill(body & (art.y == 47), COPPER[4])
    for x, flip in ((5, 1), (59, -1)):
        art.fill(art.oval(x, 51, 4, 5) & ~art.oval(x + flip, 51, 2, 3) & ~body, COPPER[2])
    # Rice, grain by grain
    rice = art.oval(32, 40, 21.5, 17) & (art.y <= 40) | art.oval(32, 40, 21.5, 3.5)
    dome = 0.75 - (art.x - 32) / 21 * 0.3 - (art.y - 24) / 60
    art.paint(rice, ['#B8632A', '#E89A3C', '#F7C964', '#FFEDB8'], dome)
    rng = np.random.default_rng(5)
    inside = np.argwhere(rice)
    for y, x in inside[rng.permutation(len(inside))[:230]]:
        dx, dy = ((2, 0), (1, 1), (1, -1), (0, 2))[rng.integers(4)]
        colour = (IVORY, IVORY, IVORY, '#FFF1C4', '#FFC247', '#F08A24')[rng.integers(6)]
        art.fill(art.line((x, y), (x + dx, y + dy)) & rice, colour)
    for x, y in ((20, 34), (30, 27), (41, 32), (35, 37), (47, 38)):
        art.sprite(x - 2, y - 1, ['.GG..', 'GgGG.', '.GgG.'], {'G': GREEN[2], 'g': GREEN[4]})
    for x, y in ((25, 30), (38, 28), (28, 37), (43, 37), (16, 38)):
        art.sprite(x, y, ['ooo', '..o'], {'o': '#6B2A1A'})
    art.sprite(31, 31, ['.y.y.', 'yYyYy', '.yYy.'], {'y': YELLOW[2], 'Y': YELLOW[4]})
    art.paint(art.oval(32, 41, 23.5, 4) & ~art.oval(32, 39.8, 21.5, 3.2) & (art.y >= 40), COPPER, 0.85 - (art.x - 32) / 23 * 0.35)
    art.steam((21, 32, 44), 28, 27, t)
    return art


def fronds(art, x, y, size, sway, colour, light):
    for angle in (-168, -140, -112, -76, -44, -14, 12):
        a = np.radians(angle + sway * 3)
        prior = (x, y)
        for step in range(1, 9):
            r = step / 8 * size
            now = (x + np.cos(a) * r, y + np.sin(a) * r + (r / size) ** 2 * size * 0.62)
            art.fill(art.line(prior, now), colour)
            leaf = (1 - abs(step / 8 - 0.5)) * size * 0.26
            art.fill(art.line(now, (now[0] - np.cos(a) * 1.2, now[1] + leaf)), colour)
            if np.cos(a) < 0:
                art.fill(art.line(prior, now), light)
            prior = now


def sea(art, top, bottom, sun, ramp, t, spark='#FFF3BF'):
    art.paint(art.box(0, top, art.w, bottom), ramp, 0.85 - (art.y - top) / (bottom - top) * 0.8 + (art.noise(3, 21, 3) - 0.5) * 0.35)
    rng = np.random.default_rng(3)
    for y in range(top, bottom, 2):
        reach = 2.5 + (y - top) * 0.45
        for _ in range(3):
            x = sun + rng.normal(0, reach * 0.55) + (1 if (y // 2 + t) % 4 < 2 else -1)
            art.fill(art.box(x - reach * 0.4, y, x + reach * 0.4, y), spark)


def travel(t):
    art = Art(64, 80)
    art.sky(['#3B3FC0', '#7C62D9', '#E3708E', '#FF9A66', '#FFD27A'], 46, 2)
    art.glow('#FFE9A0', np.exp(-((np.hypot(art.x - 29, art.y - 39) / 13) ** 2)) * 0.85)
    art.fill(art.oval(29, 39, 8.5, 8.5), '#FFF3BF')
    art.fill(art.oval(29, 39, 8.5, 8.5) & (art.y > 38) & (art.y.astype(int) % 3 == 0), '#FFC36B')
    art.clouds(((15, 22, 4.5), (47, 28, 3.4)), '#FFC1A1', '#D9679A')
    art.ridge([(0, 43), (12, 40), (20, 45), (46, 45), (55, 39), (64, 41)], ['#3A2A8C', '#5B43B0', '#8E5CC4'], 4, 29, 6)
    sea(art, 46, 66, 29, ['#1A1F7A', '#304FFE', '#8264E0', '#F2827A', '#FFB578'], t)
    # A small boat
    drift = 1 if t in (1, 2) else 0
    art.fill(art.poly((13, 50 + drift), (24, 50 + drift), (22, 53 + drift), (15, 53 + drift)), '#2A1440')
    art.fill(art.poly((18, 41 + drift), (18, 49 + drift), (24, 49 + drift)), IVORY)
    art.fill(art.poly((17, 43 + drift), (17, 49 + drift), (13, 49 + drift)), '#FFC1A1')
    art.ridge([(0, 72), (30, 68), (46, 63), (64, 62)], ['#1A0F3A', '#33205E', '#6B3A78'], 7, 29, 5)
    for step in range(30):
        x = 51 - 4.5 * np.sin(step / 30 * 1.6)
        art.fill(art.box(x - 1, 64 - step, x + 1, 64 - step), '#2A1440')
        art.fill(art.box(x - 1, 64 - step, x - 1, 64 - step) & (art.y % 3 != 0), '#8A4570')
    fronds(art, 46, 34, 17, (0, 1, 0, -1)[t], '#1A0F3A', '#6B3A78')
    # The window of a train
    rounded = art.draw(lambda d: d.rounded_rectangle((6, 6, 57, 68), 8, fill=1))
    inner = art.draw(lambda d: d.rounded_rectangle((8, 8, 55, 66), 6, fill=1))
    art.paint(~rounded, ['#2036C4', '#304FFE', '#5069FF'], 0.75 - art.y / 110, 0.8)
    art.fill(rounded & ~inner, '#0F1858')
    art.fill(rounded & ~inner & (art.y > 60), '#B9C5FF')
    art.glow('#FFFFFF', np.where(inner & (((art.x + art.y * 0.6) % 200 > 24) & ((art.x + art.y * 0.6) % 200 < 32)), 0.2, 0))
    for x in (3, 60):
        art.sprite(x, 4, ['w'], {'w': '#B9C5FF'})
        art.sprite(x, 70, ['w'], {'w': '#B9C5FF'})
    # The sill, with a cup of tea and a camera
    art.paint(art.box(0, 72, 63, 79), WOOD, 0.8 - (art.y - 72) / 12)
    art.fill(art.box(0, 72, 63, 72), WOOD[4])
    art.paint(art.box(12, 63, 20, 72), ['#A5AEEA', '#E4E8FF', '#FFFFFF'], 0.9 - (art.x - 12) / 11)
    art.fill(art.box(13, 63, 19, 63), '#A5562C')
    art.fill(art.box(21, 65, 23, 65) | art.box(23, 66, 23, 68) | art.box(21, 69, 23, 69), '#D2D9FA')
    art.steam((16,), 62, 13, t, width=1.1)
    art.paint(art.box(38, 63, 53, 73), ['#171717', '#2B2B38', '#56566A'], 0.8 - (art.y - 63) / 11)
    art.fill(art.box(41, 61, 46, 62), '#2B2B38')
    art.fill(art.box(38, 65, 53, 65), ORANGE)
    art.fill(art.oval(46, 69, 4.3, 4.3), '#8A8AA0')
    art.paint(art.oval(46, 69, 3.3, 3.3), ['#0C1240', '#304FFE', '#B9C5FF'], 0.6 - (art.x - 46 + art.y - 69) / 9)
    return art


def field(art, top, seed=2):
    """Trees and mown grass."""
    for y, ramp, step in ((top - 5, GREEN[1:4], 9), (top - 1, GREEN[:4], 7)):
        rng = np.random.default_rng(seed + step)
        for x in range(-3, art.w + 6, step):
            r = rng.uniform(5, 7.5)
            blob = art.oval(x + rng.uniform(-2, 2), y, r, r * 0.9)
            art.paint(blob, ramp, 0.55 - (art.y - y) / r * 0.45 + (art.noise(2, seed + x + 9) - 0.5) * 0.6)
    down = (art.y - top) / (art.h - top)
    bands = np.floor(np.log1p(np.clip(down, 0, 1) * 6) * 4) % 2
    art.paint(art.y >= top, GREEN[2:], 0.42 + bands * 0.2 + (art.noise(2, seed + 5) - 0.5) * 0.35)


def stumps(art, x, base, tall, s, gap, bails=0):
    for i in range(3):
        left = x + i * gap
        art.paint(art.box(left, base - tall, left + s, base), WOOD[1:], 0.95 - (art.x - left) / (s + 0.5) * 0.75)
        art.fill(art.box(left, base - tall + 3, left + s, base - tall + 4), COBALT)
    for i in range(2):
        lift = bails * (3 + i * 2)
        a, b = x + i * gap + 1, x + (i + 1) * gap
        art.fill(art.line((a, base - tall - 1 - lift), (b, base - tall - 1 - lift - bails * (2 if i else -2)), width=1), RED[2])


def bat(art, x, y, lean, s=1.0):
    """A cricket bat, leaning. x and y are its toe."""
    along = (y - art.y) / s
    across = (art.x - x - along * lean * s) / s
    blade = (along >= 0) & (along <= 27) & (np.abs(across) <= np.where(along > 24, 4 - (along - 24), 4))
    art.paint(blade, WOOD[1:], 0.85 - across / 8 - (np.abs(across - 0.5) < 0.6) * 0.15 + ((art.y.astype(int) % 5) == 0) * 0.05)
    art.fill(blade & (along > 14) & (along < 20) & (np.abs(across) < 2.5), COBALT)
    art.fill(blade & (along > 16) & (along < 18) & (np.abs(across) < 2.5), BUTTER)
    grip = (along > 27) & (along <= 41) & (np.abs(across) <= 1.6)
    art.paint(grip, BLUE[:4], 0.7 - across / 4 - ((art.y.astype(int) % 2) == 0) * 0.3)


def shadow(art, x, y, rx, ry):
    spot = art.oval(x, y, rx, ry)
    art.fill(spot & (art.dots < 0.8), GREEN[1])


def games(t):
    art = Art(64, 80)
    art.sky(['#6F9BFF', '#9FC0FF', '#DFE8FF', '#FFF6D6'], 40, 6)
    art.clouds(((10, 12, 5), (30, 24, 3)), '#FFFFFF', '#C3D2FF')
    field(art, 42)
    rng = np.random.default_rng(8)
    for x, y in zip(rng.uniform(0, 64, 26), rng.uniform(56, 80, 26)):
        art.fill(art.line((x, y), (x - 1, y - 2)) | art.line((x, y), (x + 1, y - 3)), GREEN[5])
    # A net across the back
    art.fill(art.box(0, 28, 63, 28), IVORY)
    art.glow('#E4EAFF', np.where(art.box(0, 29, 63, 38) & ((art.x % 4 == 0) | (art.y % 3 == 0)), 0.85, 0))
    art.fill(art.box(0, 39, 63, 39), IVORY)
    for x in (3, 60):
        art.paint(art.box(x, 24, x + 1, 47), ['#1E2A5C', '#8E9BFF'], 0.8 - (art.x - x) * 0.7, 0)
    shadow(art, 18, 73, 13, 2.5)
    stumps(art, 9, 72, 33, 2, 7)
    shadow(art, 47, 73, 12, 2.5)
    bat(art, 36, 73, 0.42)
    lift = (0, 3, 5, 3)[t]
    art.ball(43, 16 - lift + 2, 12.5, 'volley', t * 0.12)
    shadow(art, 53, 71, 6, 1.7)
    art.ball(52, 66, 5.4, 'cricket', 0.7)
    return art


def cricket(t):
    art = Art(72, 72)
    art.sky(['#6F9BFF', '#9FC0FF', '#DFE8FF', '#FFF6D6'], 30, 6)
    art.clouds(((56, 9, 5), (32, 14, 3)), '#FFFFFF', '#C3D2FF')
    field(art, 28, 5)
    pitch = art.poly((26, 28), (44, 28), (68, 72), (4, 72))
    art.paint(pitch, WOOD[1:], 0.72 + (art.noise(3, 3, 2) - 0.5) * 0.4)
    art.fill(pitch & ((art.y == 61) | (art.y == 62)), IVORY)
    art.fill(pitch & (art.y == 34), IVORY)
    for i in range(3):
        art.fill(art.box(33 + i * 2, 26, 33 + i * 2, 33), YELLOW[3])
    art.fill(art.oval(24, 59, 13, 2) & (art.dots < 0.7), WOOD[0])
    stumps(art, 13, 58, 38, 3, 8, bails=t / 2)
    bat(art, 51, 67, 0.32, 1.15)
    x, y = ((42, 12), (37, 16), (33, 20), (29, 24))[t]
    for i in (1, 2, 3):
        art.glow(IVORY, np.where(art.oval(x + i * 4.5, y - i * 3.4, 3.6 - i * 0.7, 3.6 - i * 0.7), 0.7 - i * 0.17, 0))
    art.ball(x, y, 5, 'cricket', t * 0.9)
    return art


def volleyball(t):
    art = Art(72, 72)
    art.sky(['#304FFE', '#7C62D9', '#F2705A', '#FFB066', '#FFE08A'], 44, 4)
    art.fill(art.oval(56, 38, 8, 8), '#FFF3BF')
    art.ridge([(0, 38), (10, 34), (22, 41), (72, 42)], ['#3A2A8C', '#6B4AB8'], 4, 56, 6)
    sea(art, 42, 51, 56, ['#304FFE', '#8264E0', '#F2827A', '#FFB578'], t)
    art.paint(art.y >= 51, ['#C98246', '#EDB566', '#FBDC94', '#FFF1BF'], 0.75 - (art.y - 51) / 40 + (art.noise(3, 9, 3) - 0.5) * 0.6)
    net = art.box(0, 32, 65, 48)
    art.glow('#FFE9DC', np.where(net & ((art.x % 5 == 0) | (art.y % 4 == 0)), 0.95, 0))
    art.fill(art.box(0, 30, 65, 32), IVORY)
    art.fill(art.box(0, 49, 65, 49), IVORY)
    art.paint(art.box(64, 24, 67, 63), ['#1A0F3A', '#33205E', '#8A4570'], (67 - art.x) / 3, 0)
    art.fill(art.oval(60, 64, 9, 1.6) & (art.dots < 0.75), '#A8642F')
    lift = (0, 3, 5, 3)[t]
    art.fill(art.oval(24, 63, 11 - lift, 2.2) & (art.dots < 0.8), '#A8642F')
    art.ball(24, 20 - lift, 14.5, 'volley', t * 0.14)
    return art


def lantern(art, x, y, ramp, on):
    art.fill(art.box(x, y - 2, x, y), INK)
    art.glow('#FFE9A0', np.exp(-((np.hypot(art.x - x, art.y - y - 3) / (6 if on else 4.5)) ** 2)) * 0.45)
    art.paint(art.oval(x, y + 3, 3, 3.3), ramp, 0.85 - (art.x - x) / 7)
    art.fill(art.box(x - 1, y, x + 1, y) | art.box(x - 1, y + 6, x + 1, y + 6), INK)


def cultures(t):
    """A street with houses from different places."""
    art = Art(72, 72)
    art.sky(['#141C66', '#304FFE', '#7C62D9', '#F28A7A'], 58, 3)
    rng = np.random.default_rng(2)
    for i, (x, y) in enumerate(zip(rng.integers(0, 72, 20), rng.integers(0, 28, 20))):
        if (i + t) % 4:
            art.fill(art.box(x, y, x, y), IVORY)
    art.fill(art.oval(60, 12, 5, 5) & ~art.oval(57.5, 10.5, 4.6, 4.6), '#FFF3BF')
    lit = YELLOW[3]
    # A tower with curved roofs
    art.fill(art.box(12, 11, 12, 18), INK)
    for y, half in ((20, 6), (31, 8), (42, 10)):
        art.paint(art.box(12 - half + 2, y, 12 + half - 2, y + 10), ['#B98B8A', '#F1DCCB', '#FFFDF4'], 0.9 - (art.x - 12 + half) / (half * 2.4))
        for x in range(12 - half + 4, 12 + half - 2, 4):
            art.fill(art.box(x, y + 4, x + 1, y + 7), lit)
        roof = art.poly((12 - half - 3, y - 1), (12 - half + 1, y - 2), (12 - 3, y - 5), (12 + 3, y - 5), (12 + half - 1, y - 2), (12 + half + 3, y - 1), (12 + half, y + 1), (12 - half, y + 1))
        art.paint(roof, RED, 0.75 - (art.x - 12 + half) / (half * 4) - (art.y - y + 5) / 14)
    art.paint(art.box(5, 53, 19, 63), RED, 0.5 - (art.x - 5) / 40)
    art.fill(art.box(10, 55, 14, 63), INK)
    # A white house with a blue dome
    art.paint(art.box(25, 40, 45, 63), WHITE, 0.95 - (art.x - 25) / 26)
    art.paint(art.oval(35, 40, 8.5, 10) & (art.y <= 40), BLUE, 0.8 - (art.x - 28) / 18)
    art.fill(art.box(26, 40, 44, 41), WHITE[2])
    art.fill(art.box(35, 26, 35, 30), IVORY)
    for x in (28, 40):
        art.fill(art.box(x, 47, x + 2, 51) | art.box(x + 1, 46, x + 1, 46), lit)
    art.paint(art.box(32, 53, 38, 63) | art.oval(35, 53, 3.4, 3.4), BLUE, 0.6 - (art.x - 32) / 12)
    # Two tall houses with stepped roofs
    for x, y, ramp in ((48, 32, COPPER), (60, 27, GREEN)):
        for i in range(4):
            art.paint(art.box(x + 4 - i, y - 8 + i * 2, x + 7 + i, y - 6 + i * 2), ramp, 0.72 - (art.x - x) / 20)
        art.paint(art.box(x, y, x + 11, 63), ramp, 0.72 - (art.x - x) / 20 - ((art.y.astype(int) % 3) == 0) * 0.1)
        for wy in range(y + 2, 54, 8):
            for wx in (x + 2, x + 7):
                art.fill(art.box(wx - 1, wy - 1, wx + 3, wy + 5), IVORY)
                art.fill(art.box(wx, wy, wx + 2, wy + 4), lit if (wx + wy) % 3 else '#2036C4')
                art.fill(art.box(wx, wy + 2, wx + 2, wy + 2), IVORY)
        art.fill(art.box(x + 4, 56, x + 7, 63), INK)
    art.paint(art.y >= 64, ['#0C1240', '#1E2A5C', '#4A4FA0'], 0.7 - (art.y - 64) / 12 + ((art.x.astype(int) + art.y.astype(int) // 2 * 3) % 6 == 0) * 0.3)
    art.fill(art.line((0, 3), (18, 9), (36, 11), (54, 9), (71, 3)), INK)
    for i, (x, y, ramp) in enumerate(((9, 8, COPPER), (23, 12, RED), (37, 13, YELLOW), (51, 12, RED), (64, 8, COPPER))):
        lantern(art, x, y, ramp[1:], (i + t) % 2)
    return art


def suitcase(t):
    art = Art(72, 72)
    art.paint(art.y >= 0, ['#A99CF0', '#C3B8FA', '#D6CEFF', '#EFEAFF'], 0.55 + (art.noise(20, 3) - 0.5) * 0.2)
    # Light from a window
    beam = art.poly((34, 0), (72, 0), (72, 40), (52, 58), (10, 58))
    art.glow('#FFF8E2', np.where(beam, 0.5, 0))
    art.paint(art.y >= 58, ['#5C4FC0', '#8276E0', '#A99CF0'], 0.8 - (art.y - 58) / 20)
    art.fill(art.y == 58, '#EFEAFF')
    art.fill(art.oval(35, 65, 29, 3) & (art.dots < 0.75), '#3E3399')
    # The handle and the case
    art.paint(art.box(26, 6, 28, 17) | art.box(42, 6, 44, 17) | art.box(26, 4, 44, 7), ['#171717', '#3A3A4C', '#8A8AA0'], 0.9 - (art.y - 4) / 8, 0.3)
    case = art.draw(lambda d: d.rounded_rectangle((10, 16, 60, 63), 6, fill=1))
    ribs = np.cos((art.x - 10) / 50 * np.pi * 14) * 0.13
    art.paint(case, ['#8C2F18', '#C24A20', '#F2703A', '#FF9A5E', '#FFD0A0'], 0.62 + ribs - (art.x - 35) / 110 - (art.y - 40) / 90)
    art.fill(case & (art.y == 39), '#8C2F18')
    art.fill(case & (art.y == 40), '#FF9A5E')
    for x in (13, 50):
        art.fill(art.box(x, 63, x + 6, 66), INK)
    for x in (22, 46):
        art.fill(art.box(x, 37, x + 3, 42), '#FFE3AE')
        art.fill(art.box(x + 1, 39, x + 2, 40), '#8C2F18')
    # Stickers
    art.fill(art.oval(22, 27, 7, 7), IVORY)
    art.paint(art.oval(22, 27, 6, 6), BLUE, 0.7 - (art.x - 18) / 24)
    art.fill(art.poly((17, 30), (21, 23), (24, 28), (26, 26), (28, 30)), IVORY)
    art.fill(art.box(33, 21, 47, 31), IVORY)
    art.paint(art.box(34, 22, 46, 30), ['#304FFE', '#F2827A', BUTTER], (art.y - 22) / 8)
    art.fill(art.oval(40, 29, 3, 3) & (art.y <= 28), IVORY)
    art.fill(art.box(16, 46, 30, 54), IVORY)
    art.fill(art.box(17, 47, 29, 53), GREEN[2])
    art.fill(art.poly((19, 53), (23, 48), (27, 53)), GREEN[4])
    art.fill(art.oval(46, 51, 6.5, 6.5), INK)
    art.fill(art.oval(46, 51, 5.5, 5.5), BUTTER)
    art.fill(art.box(43, 50, 49, 51) | art.line((46, 47), (49, 51), (46, 55)), INK)
    # A tag that swings
    swing = (0, 1, 0, -1)[t]
    art.fill(art.line((44, 10), (51 + swing, 15)), INK)
    art.fill(art.poly((49 + swing, 14), (55 + swing, 16), (53 + swing * 2, 25), (47 + swing * 2, 23)), BUTTER)
    art.fill(art.line((50 + swing * 2, 19), (52 + swing * 2, 20)), INK)
    return art


def parcel(t):
    """For the dropshipping business: a parcel, with a logo being drawn on it."""
    art = Art(120, 96)
    art.paint(art.y >= 0, ['#E9CB6A', '#F5E69B', '#FBF1BE'], 0.55 + (art.noise(24, 3) - 0.5) * 0.3)
    for x in (62, 88):
        art.glow('#FFFDF0', np.where(art.poly((x, 0), (x + 20, 0), (x - 18, 70), (x - 38, 70)), 0.55, 0))
    art.paint(art.y >= 70, WOOD, 0.72 - (art.y - 70) / 60 + (art.noise(2, 5, 14) - 0.5) * 0.4)
    art.fill(art.y == 70, WOOD[4])

    def box(x, y, w, h, side, seed):
        art.fill(art.poly((x - 3, y + h), (x + w + side, y + h - side * 0.4), (x + w + side + 8, y + h + 2), (x + w, y + h + 4), (x, y + h + 3)) & (art.dots < 0.8), WOOD[0])
        front = art.box(x, y, x + w, y + h)
        top = art.poly((x, y), (x + side, y - side * 0.5), (x + w + side, y - side * 0.5), (x + w, y))
        right = art.poly((x + w, y), (x + w + side, y - side * 0.5), (x + w + side, y + h - side * 0.5), (x + w, y + h))
        kraft = ['#7A4526', '#A66C39', '#C98B52', '#DDA468', '#F2C68C']
        art.paint(front, kraft, 0.6 - (art.y - y) / h * 0.15 + (art.noise(2, seed, 5) - 0.5) * 0.25)
        art.paint(top, kraft, 0.95)
        art.paint(right, kraft, 0.18 + (art.noise(2, seed) - 0.5) * 0.2)
        tape = art.poly((x + w * 0.42, y), (x + w * 0.42 + side, y - side * 0.5), (x + w * 0.58 + side, y - side * 0.5), (x + w * 0.58, y)) | art.box(x + w * 0.42, y, x + w * 0.58, y + h * 0.16)
        art.fill(tape, '#FFF1C9')
        art.fill(front & (art.y == y), kraft[4])

    box(4, 44, 22, 26, 8, 2)
    box(8, 25, 17, 15, 7, 4)
    box(30, 32, 48, 46, 15, 6)
    # The logo: a star. Colour runs into it, stroke by stroke
    cx, cy = 54, 59
    corners = [(cx + (13 if i % 2 == 0 else 5.6) * np.sin(i * np.pi / 5), cy - (13 if i % 2 == 0 else 5.6) * np.cos(i * np.pi / 5)) for i in range(10)]
    star = art.poly(*corners)
    grown = art.poly(*[(cx + (x - cx) * 1.13, cy + (y - cy) * 1.13) for x, y in corners])
    art.fill(grown, IVORY)
    inked = star & (art.x + art.y * 0.3 < 70 + t * 1.6)
    art.fill(star & ~inked & ((art.x + art.y) % 3 == 0), '#B9C5FF')
    art.paint(inked, ['#2036C4', '#304FFE', '#6F86FF'], 0.6 - (art.y - cy) / 26)
    # The pencil
    px, py = 57 + t * 1.6, 55 + (0, 3, -1, 2)[t]
    ux, uy = 0.76, -0.65
    along = (art.x - px) * ux + (art.y - py) * uy
    across = -(art.x - px) * uy + (art.y - py) * ux
    shaft = (along >= 9) & (along <= 48) & (np.abs(across) <= 3.6)
    art.paint(shaft, ['#A83C16', '#F2703A', '#FF9A5E'], 0.6 - across / 7, 0)
    art.fill((along >= 0) & (along < 9) & (np.abs(across) <= along * 0.4), '#F7DCA0')
    art.fill((along >= 0) & (along < 3) & (np.abs(across) <= along * 0.45), INK)
    art.paint((along > 48) & (along <= 52) & (np.abs(across) <= 3.6), ['#6F78C9', '#FFFFFF'], 0.6 - across / 7)
    art.paint((along > 52) & (along <= 57) & (np.abs(across) <= 3.4), ['#E8604A', '#FFB08F'], 0.6 - across / 7)
    # Paper with first tries, and a cup of coffee
    art.fill(art.poly((86, 77), (108, 74), (117, 87), (92, 91)), '#FFFDF4')
    for x, y in ((95, 81), (104, 80), (100, 86)):
        art.fill(art.oval(x, y, 2.4, 1.8), COBALT)
    art.fill(art.line((106, 85), (112, 84)), '#A5AEEA')
    art.paint(art.box(99, 57, 111, 71) | art.oval(105, 71, 6.4, 2), BLUE, 0.75 - (art.x - 99) / 16)
    art.fill(art.oval(105, 57, 6.4, 2), '#B9C5FF')
    art.fill(art.oval(105, 57.4, 5, 1.2), '#6B2420')
    art.paint((art.oval(113, 63, 4, 4.5) & ~art.oval(113, 63, 2, 2.6)) & (art.x > 111), BLUE, 0.4)
    return art


def pasta(t):
    art = Art(120, 96)
    art.paint(art.y >= 0, GREEN[:4], 0.62 - np.hypot(art.x - 60, art.y - 30) / 110, 1)
    # A checked cloth
    far = art.y - 56
    u = (art.x - 60) / (30 + far * 0.9)
    checks = (np.floor(u * 4 + 100) + np.floor(np.log1p(np.clip(far, 0, None) / 9) * 6)) % 2
    cloth = art.y >= 56
    art.paint(cloth, ['#8E9BFF', '#C6D0FF', '#F1F3FF', '#FFFFFF'], 0.8 - far / 160)
    art.paint(cloth & (checks == 0), ['#1E2F9E', '#304FFE', '#5069FF'], 0.7 - far / 80)
    art.fill(art.oval(62, 86, 43, 6) & (art.dots < 0.85), '#141C66')
    # The bowl
    rows = np.interp(art.y, [48, 58, 70, 80, 85, 87], [42, 40.5, 34, 23, 16, 15])
    bowl = (np.abs(art.x - 60) <= rows) & (art.y >= 48) & (art.y <= 87)
    side = (art.x - 60) / rows
    art.paint(bowl, WHITE, 0.8 - side * 0.35 + 0.3 * np.exp(-(((side + 0.55) / 0.12) ** 2)) - (art.y - 48) / 75)
    art.fill(bowl & np.isin(art.y, (55, 56, 58)), COBALT)
    art.fill(art.oval(60, 48, 43, 9), '#FFFFFF')
    art.fill(art.oval(60, 48.5, 40, 7.4), '#A5AEEA')
    # Spaghetti, strand by strand
    rng = np.random.default_rng(12)
    nest = (art.oval(60, 49, 36, 28) & (art.y <= 49)) | art.oval(60, 49, 36, 6.5)
    art.fill(nest, '#8A5320')
    for i in range(150):
        k = i / 150
        a = rng.uniform(0, np.pi * 2)
        cx, cy = 60 + np.cos(a) * 21 * (1 - k * 0.6) * rng.uniform(0.3, 1), 46 - k * 19 + rng.uniform(-3, 3)
        rx, ry = rng.uniform(9, 20) * (1 - k * 0.35), rng.uniform(4, 9)
        start, span, tilt = rng.uniform(0, 6.3), rng.uniform(1.6, 3.6), rng.uniform(-0.5, 0.5)
        angles = np.linspace(start, start + span, 14)
        points = [(cx + rx * np.cos(q), cy + ry * np.sin(q) + rx * np.cos(q) * tilt) for q in angles]
        tone = 0.45 + k * 0.4 - (cx - 60) / 90
        for shift, ramp in ((1, tone - 0.42), (0, tone)):
            art.paint(art.line(*[(x, y + shift) for x, y in points]) & nest, ['#8A5320', '#C98A33', '#E9B850', '#F8DA85', '#FFF3C2'], ramp + 0.1, 0.4)
    # Tomato sauce, basil and cheese
    sauce = art.oval(58, 24, 18, 7) | art.oval(47, 30, 8, 7) | art.oval(70, 30, 9, 6) | art.oval(59, 32, 8, 7)
    art.paint(sauce, RED, 0.62 - (art.y - 24) / 26 - (art.x - 58) / 70 + (art.noise(3, 6) - 0.5) * 0.7)
    for x, y in ((49, 26), (69, 27), (59, 31)):
        art.paint(art.oval(x, y, 4.4, 3.8), RED, 0.7 - (art.x - x) / 9 - (art.y - y) / 9)
        art.fill(art.box(x - 2, y - 2, x - 1, y - 2), '#FFE3D0')
    for x, y, flip in ((54, 18, -1), (63, 17, 1), (59, 13, -1)):
        leaf = art.oval(x, y, 6.5, 3.4)
        art.paint(leaf, GREEN[1:], 0.7 - (art.y - y) / 8 - flip * (art.x - x) / 18)
        art.fill(art.line((x - 5, y + flip), (x + 5, y - flip)) & leaf, GREEN[5])
    for x, y in zip(rng.uniform(42, 76, 24), rng.uniform(18, 36, 24)):
        art.fill(art.box(x, y, x + 1, y), IVORY)
    # A fork
    handle = art.line((92, 44), (113, 8), width=3)
    art.paint(handle, WHITE, 0.9 - (art.x + art.y) % 3 * 0.2)
    art.fill(art.poly((85, 47), (91, 40), (97, 44), (91, 52)), WHITE[2])
    art.steam((44, 60, 77), 14 + 8, 24, t, '#DDEFE0', 2)
    return art


def brahmatal(t):
    """Snow mountains, a lake and a tent at night."""
    art = Art(120, 96)
    art.sky(['#0C1240', '#141C66', '#2036C4', '#5069FF', '#A5AEEA'], 58, 5)
    band = np.exp(-(((art.y - 26 + (art.x - 60) * 0.42) / 9) ** 2))
    art.glow('#7F8FFF', band * (art.noise(5, 13, 2) * 0.75))
    rng = np.random.default_rng(9)
    for i in range(95):
        x, y = rng.integers(0, 120), int(rng.random() ** 1.4 * 46)
        if (i + t) % 5:
            art.fill(art.box(x, y, x, y), IVORY if i % 3 else '#B9C5FF')
        if i % 16 == 0 and t % 2 == (i // 16) % 2:
            art.fill(art.box(x - 1, y, x + 1, y) | art.box(x, y - 1, x, y + 1), IVORY)
    snow = ['#2B3BB5', '#5A6BF0', '#A5B2FF', '#E1E7FF', '#FFFFFF']
    art.ridge([(0, 46), (14, 38), (28, 44), (44, 30), (58, 44), (76, 34), (92, 45), (106, 36), (120, 42)], ['#3346C8', '#5D70F0', '#94A2FF', '#C6D0FF'], 3, 20, 6, 0.4)
    art.ridge([(0, 55), (10, 48), (24, 30), (32, 17), (37, 14), (43, 24), (54, 38), (64, 50), (74, 45), (88, 32), (94, 28), (104, 40), (120, 52)], snow, 14, 20, 5, 0.1)
    art.ridge([(0, 57), (20, 53), (50, 57), (84, 54), (120, 56)], ['#0C1A4E', '#14306B', '#2C5590'], 6, 20, 4)
    for x in range(1, 120, 4):
        tall = 4 + (x * 7) % 5
        art.fill(art.poly((x - 2, 60), (x, 60 - tall), (x + 2, 60)), '#0C1A4E')
        art.fill(art.box(x - 1, 60 - tall + 2, x - 1, 60 - tall + 2), '#C6D0FF')
    # The lake holds the mountains upside down
    shore = 60
    for y in range(shore, 82):
        source = np.clip(shore - 1 - (y - shore) * 2, 0, shore - 1)
        shift = int(round(np.sin(y * 1.7 + t * np.pi / 2)))
        art.px[y] = (np.roll(art.px[int(source)], shift, 0) * 0.62 + np.array(rgb('#2036C4')) * 0.38).astype(np.uint8)
    art.fill(art.y == shore, '#C6D0FF')
    for x, y in ((16, 66), (44, 70), (30, 76), (66, 64), (78, 69)):
        art.fill(art.box(x + t % 2, y, x + 8, y), '#8E9BFF')
    bank = art.ridge([(0, 85), (18, 81), (40, 83), (62, 78), (84, 72), (104, 71), (120, 68)], snow, 21, 20, 7, 0.5)
    # The tent, lit from the inside
    art.glow('#FFD27A', np.exp(-(((art.x - 92) / 21) ** 2 + ((art.y - 78) / 9) ** 2)) * 0.75)
    art.paint(art.poly((76, 84), (91, 63), (107, 84)), ['#A83C16', '#F2703A', '#FFB45E', '#FFE9A0'], 0.35 + np.exp(-((np.hypot(art.x - 91, art.y - 80) / 10) ** 2)) * 0.8)
    art.paint(art.poly((91, 63), (99, 61), (114, 80), (107, 84)), ['#7C2412', '#C24A20', '#F2703A'], 0.7 - (art.x - 95) / 26)
    art.fill(art.poly((87, 84), (91, 70), (95, 84)), '#4F1A14')
    art.fill(art.poly((88, 84), (91, 72), (91, 84)), '#FFF3BF')
    art.fill(art.line((76, 84), (71, 87)) | art.line((114, 80), (118, 82)), INK)
    walker(art, 60, 72, ORANGE, '#B9461C', COBALT, 0)
    walker(art, 50, 74, BUTTER, YELLOW[1], RED[2], 1)
    for x in range(4, 48, 5):
        y = bank[x] + 6 + (x % 2) * 2
        art.fill(art.box(x, y, x + 1, y), '#7F8FFF')
    return art


def valley(t, height, near):
    """The two wide pictures of /about/: the same fort, far away and close. On phones only the middle 160 pixels show."""
    art = Art(384, height)
    sun = 150 if not near else 246
    top = 0 if not near else 18
    art.sky(['#D6CEFF', '#D6CEFF', '#E6DDFF', '#FFE3D6', '#FFEDB8'], 62 + top)
    art.glow('#FFF3BF', np.exp(-((np.hypot(art.x - sun, art.y - 26 - top) / 24) ** 2)) * 0.9)
    art.fill(art.oval(sun, 26 + top, 10, 10), '#FFF8D2')
    art.clouds(((52, 22 + top / 2, 9), (120, 14 + top / 2, 5), (318, 20 + top / 2, 10), (232 if not near else 134, 12 + top, 5)), '#FFFFFF', '#C6BEFF')
    hills = [(0, 56), (24, 44), (44, 54), (72, 38), (96, 55), (128, 46), (160, 58), (204, 46), (236, 56), (268, 40), (300, 52), (330, 38), (356, 52), (384, 44)]
    art.ridge([(x, y + top) for x, y in hills], ['#8C95F5', '#B0B4FF', '#D9D5FF', '#FFF0E6'], 3, sun, 10, 0.8)
    return art, sun


def cover(t):
    art, sun = valley(t, 144, True)
    art.ridge([(0, 92), (50, 78), (104, 90), (150, 80), (260, 84), (316, 72), (384, 92)], ['#3B4DD8', '#5D70F5', '#8E9BFF', '#C6C8FF'], 6, sun, 8, 0.6)
    art.ridge([(0, 116), (60, 104), (104, 98), (126, 86), (138, 73), (248, 73), (258, 84), (276, 98), (330, 100), (384, 114)], STONE[:5], 9, sun, 5)
    art.ridge([(0, 118), (50, 108), (110, 104), (146, 94), (170, 98), (194, 91), (226, 97), (262, 100), (330, 104), (384, 116)], GREEN, 12, sun, 7, -0.35)
    art.fort(146, 240, 56, 2, sun, t)
    route = [(193, 80), (199, 90), (180, 100), (206, 112), (178, 126), (192, 144)]
    path(art, route, (7, 22), 80, 144)
    bushes(art, 5, 34, 102, 140)
    path(art, route, (7, 22), 106, 144)
    walker(art, 190, 84, BUTTER, YELLOW[1], RED[2], t + 1)
    walker(art, 184, 106, ORANGE, '#B9461C', COBALT, t)
    for x, y in ((104, 34), (116, 28), (122, 38), (276, 60), (284, 54)):
        wing = 1 if (t + x // 2) % 2 else -1
        art.fill(art.line((x - 3, y + wing), (x, y), (x + 3, y + wing)), '#3B3F8F')
    return art


def start(t):
    art, sun = valley(t, 112, False)
    art.ridge([(0, 70), (68, 62), (140, 72), (188, 62), (206, 48), (214, 45), (244, 45), (252, 52), (266, 64), (320, 70), (384, 60)], ['#3B4DD8', '#5D70F5', '#8E9BFF', '#C6C8FF'], 6, sun, 8, 0.6)
    art.fort(214, 243, 36, 1, sun, t)
    art.ridge([(0, 88), (80, 76), (180, 85), (280, 74), (384, 84)], GREEN[1:], 8, sun, 9, 0.2)
    art.ridge([(0, 100), (100, 92), (192, 95), (300, 90), (384, 100)], GREEN, 12, sun, 7, -0.2)
    route = [(214, 83), (208, 88), (194, 95), (189, 102), (192, 112)]
    path(art, route, (3, 13), 83, 112)
    bushes(art, 7, 26, 98, 110)
    path(art, route, (3, 13), 92, 112)
    walker(art, 200, 78, BUTTER, YELLOW[1], RED[2], t + 1)
    walker(art, 184, 88, ORANGE, '#B9461C', COBALT, t)
    return art


if __name__ == '__main__':
    pictures = (start, cover, parcel, brahmatal, forts, cooking, pasta, suitcase, travel, cultures, games, cricket, volleyball)
    for draw in pictures:
        if sys.argv[1:] and draw.__name__ not in sys.argv[1:]:
            continue
        frames = [Image.fromarray(draw(t).px) for t in range(FRAMES)]
        width, height = frames[0].size
        strip = Image.new('RGB', (width, height * FRAMES))
        for t, frame in enumerate(frames):
            strip.paste(frame, (0, height * t))
        strip.save(f'{OUT}{draw.__name__}.webp', lossless=True, quality=100)
        frames[0].resize((width // 8, height // 8), Image.Resampling.BOX).save(f'{OUT}{draw.__name__}-rough.webp', lossless=True)
