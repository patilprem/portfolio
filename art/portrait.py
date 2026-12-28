"""Cuts Prem out of the garden photo for the opening screen. Only the background goes: the person is not retouched.

Needs opencv-python-headless and numpy.
Usage: python art/portrait.py PHOTO.png OLD_CUTOUT.png src/sections/portrait.webp
The old portfolio's small cut-out of the same picture says roughly where the person is.
"""
import sys

import cv2
import numpy as np

photo = cv2.imread(sys.argv[1])
height, width = photo.shape[:2]
old = cv2.imread(sys.argv[2], cv2.IMREAD_UNCHANGED)
old = cv2.resize(old, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)

# Lay the old cut-out over the photo
sift = cv2.SIFT_create(4000)
solid = (old[..., 3] > 250).astype(np.uint8) * 255
points_a, marks_a = sift.detectAndCompute(cv2.cvtColor(old[..., :3], cv2.COLOR_BGR2GRAY), cv2.erode(solid, None, iterations=6))
points_b, marks_b = sift.detectAndCompute(cv2.cvtColor(photo, cv2.COLOR_BGR2GRAY), None)
pairs = [a for a, b in cv2.BFMatcher().knnMatch(marks_a, marks_b, k=2) if a.distance < 0.75 * b.distance]
move, used = cv2.estimateAffinePartial2D(np.float32([points_a[p.queryIdx].pt for p in pairs]), np.float32([points_b[p.trainIdx].pt for p in pairs]), ransacReprojThreshold=5)
print(len(pairs), 'matches,', int(used.sum()), 'agree, scale', round(float(np.hypot(move[0, 0], move[1, 0])), 3))
guide = cv2.warpAffine(solid, move, (width, height))

# Let the colours decide the exact edge, within a narrow band around the old one
ring = lambda size: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (size, size))
mask = np.full((height, width), cv2.GC_BGD, np.uint8)
mask[cv2.dilate(guide, ring(31)) > 0] = cv2.GC_PR_BGD
mask[guide > 0] = cv2.GC_PR_FGD
mask[cv2.erode(guide, ring(27)) > 0] = cv2.GC_FGD
cv2.grabCut(photo, mask, None, np.zeros((1, 65)), np.zeros((1, 65)), 8, cv2.GC_INIT_WITH_MASK)
person = np.isin(mask, (cv2.GC_FGD, cv2.GC_PR_FGD)).astype(np.uint8) * 255
person = cv2.morphologyEx(person, cv2.MORPH_OPEN, ring(7))
count, labels, stats, _ = cv2.connectedComponentsWithStats(person)
person = np.where(labels == 1 + stats[1:, cv2.CC_STAT_AREA].argmax(), 255, 0).astype(np.uint8)
# Smooth the outline, then take out the hedge that shows between the arms and the shirt
person = np.where(cv2.GaussianBlur(person, (0, 0), 4) > 127, 255, 0).astype(np.uint8)
# The sleeves have a straight outer edge, so small bites in it are filled
sleeves = slice(int(height * 0.5), int(height * 0.7))
person[sleeves] = cv2.morphologyEx(person, cv2.MORPH_CLOSE, ring(121))[sleeves]
blue, green, red = (cv2.GaussianBlur(photo, (0, 0), 2)[..., i].astype(int) for i in range(3))
hedge = ((green > blue * 1.12) & (green > red * 0.98)).astype(np.uint8) * 255
hedge[:height // 2] = 0
person[cv2.dilate(cv2.morphologyEx(hedge, cv2.MORPH_OPEN, ring(5)), ring(9)) > 0] = 0

# A soft edge just inside the person, and no garden colour left in it
alpha = cv2.GaussianBlur(cv2.erode(person, ring(3)), (0, 0), 1.3)
inner = cv2.erode(person, ring(9))
distance, nearest = cv2.distanceTransformWithLabels(255 - inner, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
rows, columns = np.nonzero(inner)
where = np.zeros(nearest.max() + 1, np.int64)
where[nearest[rows, columns]] = np.arange(len(rows))
spread = photo[rows[where[nearest]], columns[where[nearest]]]
edge = np.clip(distance / 4, 0, 1)[..., None] * (inner == 0)[..., None]
clean = (photo * (1 - edge) + cv2.GaussianBlur(spread, (0, 0), 1) * edge).astype(np.uint8)
x, y, w, h = cv2.boundingRect(person)
cut = np.dstack([clean, alpha])[max(0, y - 8) : y + h + 4, max(0, x - 8) : x + w + 8]
cv2.imwrite(sys.argv[3], cut, [cv2.IMWRITE_WEBP_QUALITY, 92])
print(cut.shape)
