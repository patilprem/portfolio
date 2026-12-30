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


def trek():
    image, d = canvas('#D6CEFF')
    d.rectangle((0, 14, 31, 22), fill='#E6DFFF')
    d.rectangle((14, 6, 19, 11), fill='#F5E69B')
    d.rectangle((15, 5, 18, 12), fill='#F5E69B')
    d.polygon(((-6, 30), (9, 11), (24, 30)), fill='#8E9BFF')
    d.polygon(((6, 15), (9, 11), (12, 15), (10, 16), (9, 15), (7, 16)), fill='#FFFFFF')
    d.polygon(((8, 34), (22, 17), (38, 34)), fill='#5A6BFF')
    d.polygon(((-4, 40), (4, 26), (18, 40)), fill='#304FFE')
    d.polygon(((0, 40), (0, 35), (14, 31), (32, 34), (32, 40)), fill='#1F7A4D')
    d.polygon(((0, 40), (0, 38), (20, 36), (32, 37), (32, 40)), fill='#14613B')
    # Path and flag
    for x, y in ((16, 39), (15, 38), (16, 37), (18, 36), (19, 35), (18, 34), (19, 33), (20, 32), (21, 30), (20, 28), (21, 26), (22, 24), (21, 22), (22, 20)):
        d.rectangle((x, y, x + (1 if y > 33 else 0), y), fill='#F5E69B')
    d.line((22, 12, 22, 17), fill='#171717')
    d.rectangle((23, 12, 25, 13), fill='#F2603C')
    d.point((23, 14), fill='#F2603C')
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
    d.rectangle((3, 8, 10, 9), fill='#FFFFFF')
    d.rectangle((5, 7, 8, 7), fill='#FFFFFF')
    d.rectangle((22, 14, 29, 15), fill='#FFFFFF')
    for x in range(0, 32, 4):
        d.rectangle((x, 21 + (x // 4 % 2), x + 3, 25), fill='#14613B')
    d.rectangle((0, 25, 31, 39), fill='#35A05F')
    for y in (28, 33, 38):
        d.rectangle((0, y, 31, y + 1), fill='#2F9155')
    d.line((0, 36, 31, 30), fill='#FFFFFF')
    # A ball in the air, and its shadow
    d.ellipse((11, 9, 20, 18), fill='#F2603C')
    d.rectangle((13, 11, 14, 12), fill='#FFB59E')
    d.line((12, 16, 18, 10), fill='#FFFFFF')
    d.line((18, 17, 19, 14), fill='#C7432A')
    d.rectangle((13, 34, 19, 34), fill='#1C6E40')
    for x, y in ((8, 21), (6, 24), (4, 27)):
        d.rectangle((x, y, x + 1, y), fill='#FFFFFF')
    return image


for draw in (cooking, trek, travel, games):
    picture = draw()
    picture.save(f'{OUT}{draw.__name__}.webp', lossless=True)
    picture.resize((4, 5), Image.Resampling.BOX).save(f'{OUT}{draw.__name__}-rough.webp', lossless=True)
