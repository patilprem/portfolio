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


def volley(d, left, top):
    """A volleyball, twelve pixels wide."""
    d.ellipse((14 + left, 5 + top, 25 + left, 16 + top), fill='#FFFFFF')
    for x, y, w, colour in (
        (17, 5, 3, '#304FFE'), (16, 6, 3, '#304FFE'), (15, 7, 3, '#304FFE'), (14, 8, 3, '#304FFE'), (14, 9, 2, '#304FFE'),
        (22, 7, 1, '#F7B733'), (21, 8, 3, '#F7B733'), (20, 9, 4, '#F7B733'), (20, 10, 5, '#F7B733'), (21, 11, 4, '#F7B733'),
        (17, 13, 4, '#304FFE'), (16, 14, 6, '#304FFE'), (18, 15, 4, '#304FFE'),
        (15, 11, 2, '#DDE2F0'), (18, 11, 1, '#DDE2F0'), (19, 7, 0, '#DDE2F0'), (18, 9, 0, '#DDE2F0'), (22, 13, 1, '#DDE2F0'),
    ):
        d.rectangle((x + left, y + top, min(x + w, 25) + left, y + top), fill=colour)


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
    volley(d, 0, 0)
    return image


def cricket():
    image, d = canvas('#DFE8FF')
    d.rectangle((3, 6, 11, 7), fill='#FFFFFF')
    d.rectangle((5, 5, 8, 5), fill='#FFFFFF')
    for x in range(0, 32, 4):
        d.rectangle((x, 17 + (x // 4 % 2), x + 3, 21), fill='#14613B')
    d.rectangle((0, 21, 31, 39), fill='#35A05F')
    d.polygon(((6, 39), (12, 21), (22, 21), (30, 39)), fill='#CFA76A')
    d.line((7, 36, 28, 36), fill='#FFFFFF')
    # Stumps and bails
    for x in (6, 10, 14):
        d.rectangle((x, 16, x + 1, 35), fill='#F5E69B')
        d.rectangle((x + 1, 16, x + 1, 35), fill='#D9B95A')
    d.rectangle((6, 14, 10, 15), fill='#9E4524')
    d.rectangle((11, 14, 15, 15), fill='#9E4524')
    # Bat, leaning, and ball
    for step in range(20):
        x = 27 - step // 4
        d.rectangle((x - 2, 17 + step, x + 1, 17 + step), fill='#F7DCA0')
        d.point((x + 1, 17 + step), fill='#C99B4B')
    for step in range(7):
        d.rectangle((26 + step // 4, 16 - step, 27 + step // 4, 16 - step), fill='#304FFE')
    d.rectangle((18, 8, 21, 11), fill='#B3261E')
    d.rectangle((19, 7, 20, 12), fill='#B3261E')
    d.line((19, 7, 19, 12), fill='#FFFFFF')
    return image


def volleyball():
    image, d = canvas('#F2705A')
    d.rectangle((0, 0, 31, 9), fill='#FF9E6B')
    d.rectangle((0, 28, 31, 39), fill='#F5E69B')
    d.rectangle((0, 28, 31, 28), fill='#FFF3BF')
    volley(d, -8, -1)
    # Net
    for x in range(0, 29, 3):
        d.line((x, 19, x, 26), fill='#FFD9CC')
    for y in (21, 23, 25):
        d.line((0, y, 28, y), fill='#FFD9CC')
    d.rectangle((0, 18, 28, 19), fill='#FFFFFF')
    d.rectangle((0, 26, 28, 26), fill='#FFFFFF')
    d.rectangle((28, 14, 29, 35), fill='#171717')
    d.rectangle((26, 36, 31, 36), fill='#D9C46A')
    d.rectangle((8, 34, 15, 34), fill='#D9C46A')
    return image


def cultures():
    image, d = canvas('#F5E69B')
    d.rectangle((0, 35, 31, 39), fill='#171717')
    # A pagoda
    for y, inset in ((10, 4), (17, 2), (24, 0)):
        d.rectangle((inset, y, 12 - inset, y), fill='#B3261E')
        d.rectangle((inset - 1, y + 1, 13 - inset, y + 1), fill='#B3261E')
        d.rectangle((inset + 2, y + 2, 10 - inset, y + 6), fill='#FFFDF4')
    d.rectangle((6, 6, 6, 9), fill='#B3261E')
    d.rectangle((2, 31, 10, 34), fill='#FFFDF4')
    d.rectangle((5, 29, 7, 34), fill='#7C3219')
    # A dome with a tower
    d.ellipse((14, 15, 23, 25), fill='#304FFE')
    d.rectangle((18, 12, 19, 15), fill='#304FFE')
    d.rectangle((14, 21, 23, 34), fill='#D6CEFF')
    d.rectangle((17, 27, 20, 34), fill='#304FFE')
    d.rectangle((18, 26, 19, 26), fill='#304FFE')
    # A tall narrow house with a stepped gable
    for y, inset in ((14, 3), (15, 3), (16, 2), (17, 2), (18, 1), (19, 1)):
        d.rectangle((24 + inset, y, 31 - inset, y), fill='#F2703A')
    d.rectangle((24, 20, 31, 34), fill='#F2703A')
    for y in (18, 22, 26):
        for x in (26, 29):
            d.rectangle((x, y, x, y + 1), fill='#FFFDF4')
    d.rectangle((27, 30, 28, 34), fill='#14613B')
    # Lanterns over the street
    d.line((0, 3, 31, 3), fill='#171717')
    for x, colour in ((3, '#F2703A'), (10, '#304FFE'), (17, '#B3261E'), (24, '#14613B')):
        d.rectangle((x, 4, x + 2, 6), fill=colour)
    return image


def cover():
    """The fort at the end of /about/. On phones only the middle 80 pixels show."""
    image = Image.new('RGB', (192, 72), '#D6CEFF')
    d = ImageDraw.Draw(image)
    d.rectangle((0, 18, 191, 30), fill='#E6DFFF')
    d.rectangle((0, 30, 191, 71), fill='#F3EEFF')
    d.ellipse((116, 7, 130, 21), fill='#F5E69B')
    for x, y, w in ((20, 10, 16), (24, 8, 8), (150, 14, 18), (155, 12, 9), (63, 15, 12), (67, 13, 5)):
        d.rectangle((x, y, x + w, y + 1), fill='#FFFFFF')

    def ridge(points, colour):
        d.polygon([(0, 72), *points, (192, 72)], fill=colour)

    ridge([(0, 36), (18, 26), (30, 33), (48, 21), (66, 35), (88, 28), (112, 38), (140, 24), (160, 34), (178, 27), (192, 35)], '#A9B3FF')
    for x, y in ((48, 21), (18, 26), (140, 24)):
        d.polygon(((x - 5, y + 4), (x, y), (x + 5, y + 5), (x + 1, y + 4), (x - 1, y + 6)), fill='#FFFFFF')
    ridge([(0, 46), (24, 38), (52, 45), (70, 40), (130, 42), (158, 36), (192, 46)], '#5A6BFF')
    ridge([(0, 58), (30, 52), (58, 49), (68, 36), (122, 36), (134, 50), (160, 50), (192, 57)], '#1F7A4D')
    d.polygon(((96, 72), (100, 36), (122, 36), (134, 50), (160, 50), (192, 57), (192, 72)), fill='#14613B')

    # The fort: a long wall with round towers, a gate, a hall and a flag
    d.rectangle((86, 20, 104, 30), fill='#855C42')
    d.rectangle((84, 18, 106, 19), fill='#5A3C2A')
    for x in range(88, 104, 4):
        d.rectangle((x, 23, x + 1, 26), fill='#171717')
    d.rectangle((68, 29, 122, 38), fill='#6B4A35')
    for x in range(68, 122, 3):
        d.rectangle((x, 28, x + 1, 28), fill='#6B4A35')
    for x in range(72, 120, 9):
        d.point((x, 33), fill='#171717')
    for x in (64, 80, 104, 119):
        d.rectangle((x, 25, x + 7, 40), fill='#855C42')
        d.rectangle((x + 6, 25, x + 7, 40), fill='#5A3C2A')
        for step in (0, 3, 6):
            d.rectangle((x + step, 24, x + step + 1, 24), fill='#855C42')
        d.rectangle((x + 3, 30, x + 3, 32), fill='#171717')
    d.rectangle((91, 29, 100, 38), fill='#855C42')
    d.rectangle((93, 32, 98, 38), fill='#171717')
    d.rectangle((94, 31, 97, 31), fill='#171717')
    d.rectangle((95, 7, 95, 18), fill='#171717')
    d.rectangle((96, 7, 102, 9), fill='#F2703A')
    d.rectangle((96, 10, 99, 11), fill='#F2703A')

    # Steps from the gate down the hill
    x = 93.0
    for y in range(39, 72):
        x += (-0.9 if (y // 6) % 2 else 0.9) * (1 + (y - 39) / 30)
        width = 4 + (y - 39) // 5
        d.rectangle((round(x), y, round(x) + width, y), fill='#F5E69B' if y % 2 else '#E2C75E')

    # Bushes, and two people on the way up
    for bx, by in ((14, 62), (40, 58), (62, 64), (72, 50), (140, 62), (166, 58), (182, 66), (120, 56)):
        d.rectangle((bx, by, bx + 5, by + 2), fill='#0B3B2E')
        d.rectangle((bx + 1, by - 1, bx + 4, by - 1), fill='#0B3B2E')
    walker(d, 89, 54, '#304FFE', '#F2703A')
    walker(d, 101, 46, '#B3261E', '#F5E69B')
    return image


def walker(d, x, y, shirt, bag):
    d.rectangle((x + 1, y, x + 2, y + 1), fill='#171717')
    d.rectangle((x, y + 2, x + 3, y + 5), fill=shirt)
    d.rectangle((x, y + 2, x + 1, y + 4), fill=bag)
    d.rectangle((x, y + 6, x, y + 8), fill='#171717')
    d.rectangle((x + 3, y + 6, x + 3, y + 8), fill='#171717')


def start():
    """The wide picture at the top of /about/: the same fort, still far away. The path leaves at the bottom, in the middle."""
    image = Image.new('RGB', (192, 56), '#D6CEFF')
    d = ImageDraw.Draw(image)
    d.rectangle((0, 12, 191, 22), fill='#E6DFFF')
    d.rectangle((0, 22, 191, 55), fill='#F3EEFF')
    d.ellipse((72, 6, 82, 16), fill='#F5E69B')
    for x, y, w in ((22, 8, 16), (26, 6, 8), (146, 11, 18), (151, 9, 9)):
        d.rectangle((x, y, x + w, y + 1), fill='#FFFFFF')

    def ridge(points, colour):
        d.polygon([(0, 56), *points, (192, 56)], fill=colour)

    ridge([(0, 28), (20, 19), (40, 28), (62, 21), (84, 29), (110, 24), (134, 29), (158, 18), (176, 26), (192, 23)], '#A9B3FF')
    for x, y in ((20, 19), (158, 18)):
        d.polygon(((x - 5, y + 4), (x, y), (x + 5, y + 5), (x + 1, y + 4), (x - 1, y + 6)), fill='#FFFFFF')
    ridge([(0, 34), (34, 31), (70, 36), (98, 30), (106, 23), (122, 23), (130, 31), (160, 35), (192, 31)], '#5A6BFF')
    # The fort, small
    d.rectangle((107, 18, 121, 23), fill='#6B4A35')
    for x in (105, 112, 120):
        d.rectangle((x, 16, x + 3, 23), fill='#855C42')
        d.rectangle((x + 3, 16, x + 3, 23), fill='#5A3C2A')
    d.rectangle((113, 10, 113, 15), fill='#171717')
    d.rectangle((114, 10, 117, 11), fill='#F2703A')
    ridge([(0, 44), (40, 38), (90, 42), (140, 37), (192, 42)], '#35A05F')
    ridge([(0, 50), (50, 46), (96, 47), (150, 45), (192, 50)], '#1F7A4D')
    # The path, wide in front and narrow at the hills
    for y, x, w in ((41, 106, 2), (42, 104, 2), (43, 102, 3), (44, 100, 3), (45, 99, 3), (46, 98, 4), (47, 97, 4), (48, 96, 4),
                    (49, 95, 5), (50, 94, 5), (51, 94, 5), (52, 93, 6), (53, 93, 6), (54, 93, 6), (55, 93, 6)):
        d.rectangle((x, y, x + w - 1, y), fill='#F5E69B' if y % 2 else '#E2C75E')
    for bx, by in ((20, 50), (64, 50), (128, 50), (170, 51)):
        d.rectangle((bx, by, bx + 5, by + 2), fill='#0B3B2E')
        d.rectangle((bx + 1, by - 1, bx + 4, by - 1), fill='#0B3B2E')
    walker(d, 90, 40, '#304FFE', '#F2703A')
    walker(d, 102, 35, '#B3261E', '#F5E69B')
    return image


def parcel():
    """For the dropshipping business: a parcel, with a logo being drawn on it."""
    image = Image.new('RGB', (40, 32), '#F5E69B')
    d = ImageDraw.Draw(image)
    d.rectangle((0, 26, 39, 31), fill='#E2C75E')
    d.rectangle((7, 11, 28, 28), fill='#C98B52')
    d.rectangle((25, 11, 28, 28), fill='#A66C39')
    d.rectangle((7, 11, 28, 13), fill='#DDA468')
    d.rectangle((15, 11, 19, 17), fill='#F7DCA0')
    d.rectangle((8, 29, 30, 29), fill='#C4A63F')
    # The logo: a star, half coloured in
    for y, x, w in ((18, 14, 1), (19, 13, 3), (20, 11, 7), (21, 12, 5), (22, 12, 5), (23, 11, 7), (24, 11, 2), (24, 16, 2)):
        d.rectangle((x, y, x + w - 1, y), fill='#304FFE')
    # Pencil
    for step in range(12):
        x, y = 19 + step, 19 - step
        d.rectangle((x, y - 1, x + 2, y + 1), fill='#F2703A' if step > 2 else '#F7DCA0')
        if step > 2:
            d.point((x + 2, y + 1), fill='#B84A1E')
    d.rectangle((18, 20, 19, 20), fill='#171717')
    d.rectangle((30, 5, 33, 7), fill='#FFFFFF')
    d.rectangle((32, 4, 34, 5), fill='#D6CEFF')
    return image


def pasta():
    image, d = canvas('#0B3B2E')
    d.rectangle((0, 32, 31, 39), fill='#082C22')
    # A nest of spaghetti
    rng = random.Random(2)
    for y in range(13, 23):
        half = {13: 3, 14: 6, 15: 8, 16: 9, 17: 10, 18: 11, 19: 11, 20: 11, 21: 11, 22: 11}[y]
        for x in range(16 - half, 16 + half):
            d.point((x, y), fill='#F5E69B' if (x + y * 2 + rng.randint(0, 1)) % 4 < 2 else '#E5B84C')
    d.rectangle((12, 13, 19, 15), fill='#D8432B')
    d.rectangle((10, 15, 21, 17), fill='#D8432B')
    d.rectangle((13, 14, 15, 14), fill='#F2705A')
    d.rectangle((15, 11, 17, 12), fill='#35A05F')
    d.rectangle((17, 10, 19, 11), fill='#5CC27F')
    for x, y in ((11, 16), (18, 16), (20, 17), (14, 16)):
        d.point((x, y), fill='#FFFDF4')
    # Bowl
    d.rectangle((3, 22, 28, 23), fill='#FFFFFF')
    for y, inset in ((24, 4), (25, 4), (26, 5), (27, 5), (28, 6), (29, 7), (30, 9), (31, 11)):
        d.rectangle((inset, y, 31 - inset, y), fill='#D6CEFF')
        d.rectangle((26 - inset, y, 31 - inset, y), fill='#A99CF0')
    d.rectangle((11, 32, 20, 32), fill='#A99CF0')
    return image


def suitcase():
    image, d = canvas('#D6CEFF')
    d.rectangle((0, 32, 31, 39), fill='#A99CF0')
    d.rectangle((12, 8, 19, 9), fill='#171717')
    d.rectangle((12, 8, 13, 13), fill='#171717')
    d.rectangle((18, 8, 19, 13), fill='#171717')
    d.rounded_rectangle((3, 13, 28, 33), 2, fill='#F2703A')
    d.rectangle((3, 30, 28, 31), fill='#C9521F')
    for x in (7, 23):
        d.rectangle((x, 13, x + 1, 33), fill='#C9521F')
    # Stickers from the way
    d.rectangle((11, 16, 15, 20), fill='#304FFE')
    d.rectangle((13, 17, 13, 19), fill='#FFFFFF')
    d.rectangle((12, 18, 14, 18), fill='#FFFFFF')
    d.ellipse((17, 19, 21, 23), fill='#F5E69B')
    d.rectangle((11, 24, 16, 27), fill='#1F7A4D')
    d.rectangle((12, 25, 15, 25), fill='#FFFFFF')
    for x in (6, 24):
        d.rectangle((x, 34, x + 2, 35), fill='#171717')
    return image


def brahmatal():
    """Snow mountains, a lake and a tent at night."""
    image = Image.new('RGB', (40, 32), '#8E9BFF')
    d = ImageDraw.Draw(image)
    d.rectangle((0, 0, 39, 6), fill='#5A6BFF')
    for x, y in ((4, 2), (12, 4), (19, 1), (31, 3), (36, 6), (8, 8), (23, 5)):
        d.point((x, y), fill='#FFFFFF')
    d.polygon(((-8, 21), (11, 5), (27, 21)), fill='#FFFFFF')
    d.polygon(((11, 5), (27, 21), (15, 21), (12, 13)), fill='#C9D3FF')
    d.polygon(((14, 21), (30, 9), (48, 21)), fill='#F1F4FF')
    d.polygon(((30, 9), (48, 21), (33, 21), (32, 15)), fill='#B5C1FA')
    d.rectangle((0, 21, 39, 31), fill='#FFFFFF')
    d.ellipse((4, 21, 29, 27), fill='#304FFE')
    d.rectangle((9, 23, 15, 23), fill='#8E9BFF')
    d.rectangle((17, 25, 23, 25), fill='#8E9BFF')
    d.polygon(((26, 30), (31, 24), (36, 30)), fill='#F2703A')
    d.polygon(((29, 30), (31, 26), (33, 30)), fill='#7C3219')
    d.rectangle((24, 31, 38, 31), fill='#DDE4FA')
    for x, y in ((3, 30), (6, 29), (9, 30), (12, 29), (15, 30), (18, 29)):
        d.point((x, y), fill='#B5C1FA')
    return image


for draw in (start, cover, parcel, brahmatal, forts, cooking, pasta, suitcase, travel, cultures, games, cricket, volleyball):
    picture = draw()
    picture.save(f'{OUT}{draw.__name__}.webp', lossless=True)
    picture.resize((picture.width // 8, picture.height // 8), Image.Resampling.BOX).save(f'{OUT}{draw.__name__}-rough.webp', lossless=True)
