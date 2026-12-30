"""Draws the placeholder pictures for "There's a person behind the pixels": pixel art, 32 by 40.
Each gets a rough copy in larger pixels, which the page shows first. Run: python3 art/pixels.py"""
import random
from PIL import Image, ImageDraw

OUT = 'src/sections/person/'
W, H = 32, 40


def canvas(colour):
    image = Image.new('RGB', (W, H), colour)
    return image, ImageDraw.Draw(image)


def cooking():
    image, d = canvas('#F5E69B')
    d.rectangle((0, 32, 31, 39), fill='#E2C75E')
    # Steam
    for x, y in ((11, 9), (12, 7), (11, 5), (16, 10), (17, 8), (16, 6), (17, 4), (21, 9), (20, 7), (21, 5)):
        d.rectangle((x, y, x, y + 1), fill='#FFFDF4')
    # Rice, heaped above the rim
    rng = random.Random(4)
    for y in range(13, 20):
        half = {13: 4, 14: 7, 15: 9, 16: 10, 17: 11, 18: 11, 19: 11}[y]
        for x in range(16 - half, 16 + half):
            d.point((x, y), fill=rng.choice(['#FFFDF4', '#FFFDF4', '#FFF1C4', '#F7B733', '#F08A24', '#FFFDF4']))
    for x, y in ((9, 17), (10, 16), (15, 14), (16, 14), (21, 17), (22, 16), (13, 18), (19, 15)):
        d.point((x, y), fill='#2F8F4E')
    for x, y in ((12, 15), (18, 17), (24, 18)):
        d.rectangle((x, y, x + 1, y), fill='#8A3B1C')
    # Pot
    d.rectangle((4, 20, 27, 21), fill='#C96A3B')
    for y, inset in ((22, 5), (23, 5), (24, 4), (25, 4), (26, 4), (27, 4), (28, 4), (29, 5), (30, 6), (31, 7), (32, 9)):
        d.rectangle((inset, y, 31 - inset, y), fill='#9E4524')
        d.rectangle((inset + 2, y, inset + 3, y), fill='#C96A3B')
        d.rectangle((26 - inset + 2, y, 31 - inset, y), fill='#7C3219')
    d.rectangle((2, 23, 3, 25), fill='#7C3219')
    d.rectangle((28, 23, 29, 25), fill='#7C3219')
    d.rectangle((7, 33, 24, 33), fill='#C4A63F')
    return image


def forts():
    image, d = canvas('#D6CEFF')
    d.rectangle((0, 12, 31, 24), fill='#E6DFFF')
    d.rectangle((14, 5, 19, 10), fill='#F5E69B')
    d.rectangle((15, 4, 18, 11), fill='#F5E69B')
    # Snow mountains far away, for Brahmatal
    d.polygon(((-8, 27), (5, 10), (18, 27)), fill='#8E9BFF')
    d.polygon(((1, 15), (5, 10), (9, 15), (7, 16), (5, 14), (3, 16)), fill='#FFFFFF')
    d.polygon(((18, 27), (28, 15), (40, 27)), fill='#A9B3FF')
    d.polygon(((25, 18), (28, 15), (31, 18), (28, 18)), fill='#FFFFFF')
    # A green hill with a flat top
    d.polygon(((-4, 40), (5, 27), (27, 27), (36, 40)), fill='#1F7A4D')
    d.polygon(((14, 40), (19, 27), (27, 27), (36, 40)), fill='#14613B')
    # The fort: wall, two round towers, gate and flag
    d.rectangle((6, 22, 26, 27), fill='#6B4A35')
    for x in range(6, 27, 2):
        d.point((x, 21), fill='#6B4A35')
    for x in (4, 23):
        d.rectangle((x, 19, x + 5, 28), fill='#855C42')
        d.rectangle((x + 4, 19, x + 5, 28), fill='#5A3C2A')
        for step in (0, 2, 4):
            d.point((x + step, 18), fill='#855C42')
        d.point((x + 2, 23), fill='#171717')
    d.rectangle((13, 23, 18, 28), fill='#855C42')
    d.rectangle((14, 24, 17, 28), fill='#171717')
    d.line((25, 12, 25, 17), fill='#171717')
    d.rectangle((26, 12, 29, 13), fill='#F2703A')
    d.rectangle((26, 14, 27, 14), fill='#F2703A')
    # Steps up to the gate
    for x, y in ((14, 29), (15, 30), (14, 31), (12, 32), (11, 33), (12, 34), (14, 35), (15, 36), (14, 37), (12, 38), (11, 39)):
        d.rectangle((x, y, x + 3, y), fill='#F5E69B')
    return image


def travel():
    image, d = canvas('#304FFE')
    # A window seat
    d.rounded_rectangle((4, 4, 27, 35), 5, fill='#1E36C9')
    d.rounded_rectangle((6, 6, 25, 33), 4, fill='#FFC78A')
    d.rectangle((6, 14, 25, 18), fill='#FF9E6B')
    d.rectangle((6, 19, 25, 21), fill='#F2705A')
    d.rectangle((14, 15, 18, 21), fill='#F5E69B')
    d.rectangle((13, 17, 19, 21), fill='#F5E69B')
    d.rectangle((6, 22, 25, 29), fill='#2C7F92')
    for x, y, w in ((13, 23, 6), (14, 25, 4), (12, 26, 3), (15, 27, 4), (8, 24, 2), (22, 26, 2)):
        d.rectangle((x, y, x + w, y), fill='#F5E69B' if w > 2 else '#7CC0C9')
    d.rectangle((6, 30, 25, 31), fill='#0B3B2E')
    d.rectangle((7, 32, 24, 32), fill='#0B3B2E')
    d.rectangle((8, 33, 23, 33), fill='#0B3B2E')
    # Palm
    d.line((21, 18, 21, 30), fill='#0B3B2E')
    for x, y, w in ((19, 16, 1), (22, 16, 2), (18, 17, 7), (17, 18, 2), (20, 18, 2), (23, 18, 2), (17, 19, 0), (19, 19, 0), (23, 19, 0), (25, 19, 0)):
        d.rectangle((x, y, x + w, y), fill='#0B3B2E')
    d.rectangle((6, 8, 11, 8), fill='#FFE3C0')
    d.rectangle((8, 9, 14, 9), fill='#FFE3C0')
    return image


def games():
    image, d = canvas('#DFE8FF')
    d.rectangle((2, 13, 9, 14), fill='#FFFFFF')
    d.rectangle((4, 12, 7, 12), fill='#FFFFFF')
    for x in range(0, 32, 4):
        d.rectangle((x, 21 + (x // 4 % 2), x + 3, 25), fill='#14613B')
    d.rectangle((0, 25, 31, 39), fill='#35A05F')
    for y in (28, 33, 38):
        d.rectangle((0, y, 31, y + 1), fill='#2F9155')
    d.line((0, 36, 31, 30), fill='#FFFFFF')
    # Stumps, with a cricket ball on its way
    for x in (5, 8, 11):
        d.rectangle((x, 24, x, 34), fill='#F5E69B')
    d.rectangle((5, 23, 7, 23), fill='#F5E69B')
    d.rectangle((9, 23, 11, 23), fill='#F5E69B')
    d.rectangle((5, 35, 12, 35), fill='#1C6E40')
    d.rectangle((18, 29, 20, 31), fill='#B3261E')
    d.point((19, 30), fill='#FFFFFF')
    d.point((22, 28), fill='#8FD0A5')
    d.point((24, 27), fill='#8FD0A5')
    # A volleyball in the air
    d.ellipse((14, 5, 25, 16), fill='#FFFFFF')
    for x, y, w, colour in (
        (17, 5, 3, '#304FFE'), (16, 6, 3, '#304FFE'), (15, 7, 3, '#304FFE'), (14, 8, 3, '#304FFE'), (14, 9, 2, '#304FFE'),
        (22, 7, 1, '#F7B733'), (21, 8, 3, '#F7B733'), (20, 9, 4, '#F7B733'), (20, 10, 5, '#F7B733'), (21, 11, 4, '#F7B733'),
        (17, 13, 4, '#304FFE'), (16, 14, 6, '#304FFE'), (18, 15, 4, '#304FFE'),
        (15, 11, 2, '#DDE2F0'), (18, 11, 1, '#DDE2F0'), (19, 7, 0, '#DDE2F0'), (18, 9, 0, '#DDE2F0'), (22, 13, 1, '#DDE2F0'),
    ):
        d.rectangle((x, y, min(x + w, 25), y), fill=colour)
    return image


for draw in (forts, cooking, travel, games):
    picture = draw()
    picture.save(f'{OUT}{draw.__name__}.webp', lossless=True)
    picture.resize((4, 5), Image.Resampling.BOX).save(f'{OUT}{draw.__name__}-rough.webp', lossless=True)
