"""Cleans the cut-out photo of the opening screen: an even edge, no pale rim, and a little more contrast.

Usage: python art/portrait.py CUTOUT.png src/sections/portrait.webp
A larger photo can replace the current 498px one without any other change, if it is framed the same way.
"""
import sys

from PIL import Image, ImageDraw, ImageFilter

WIDTH = 1100
photo = Image.open(sys.argv[1]).convert('RGBA')
photo = photo.resize((WIDTH, round(photo.height * WIDTH / photo.width)), Image.LANCZOS)
alpha = photo.getchannel('A').filter(ImageFilter.GaussianBlur(4)).point(lambda v: max(0, min(255, (v - 150) * 4)))
grey = photo.convert('L').filter(ImageFilter.UnsharpMask(2.4, 70, 2)).point([min(255, round(max(0, v / 255 - 0.05) ** 0.92 * 285)) for v in range(256)])
# The gap between sleeve and body reads as a speck, so fill it from its surroundings
box = (780, 960, 830, 1035)
patch = grey.crop((730, 960, 780, 1035)).resize((50, 75))
hole = alpha.crop(box).point(lambda v: 255 - v).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(2))
grey.paste(patch, box, hole)
ImageDraw.Draw(alpha).rectangle(box, fill=255)
Image.merge('RGBA', (grey, grey, grey, alpha)).crop((60, 40, 1060, 1160)).save(sys.argv[2], quality=86)
