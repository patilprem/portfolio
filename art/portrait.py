"""Cuts Prem and the table out of the garden photo for the opening screen. The person is not retouched.

Writes two pictures at the same scale: Prem at the table, and the bare table as a strip that repeats
sideways, so that the wood can run across the whole page. The middle of the strip lies under the photo.

Needs opencv-python-headless and numpy.
Usage: python art/portrait.py PHOTO.png OLD_CUTOUT.png src/sections/portrait.webp src/sections/table.webp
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

# Let the colours decide the exact edge, within a wide band around the old one, which is up to 50px off at the arms
ring = lambda size: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (size, size))
mask = np.full((height, width), cv2.GC_BGD, np.uint8)
mask[cv2.dilate(guide, ring(151)) > 0] = cv2.GC_PR_BGD
mask[1189:] = cv2.GC_BGD  # The table
mask[guide > 0] = cv2.GC_PR_FGD
mask[cv2.erode(guide, ring(61)) > 0] = cv2.GC_FGD
cv2.grabCut(photo, mask, None, np.zeros((1, 65)), np.zeros((1, 65)), 8, cv2.GC_INIT_WITH_MASK)
person = np.isin(mask, (cv2.GC_FGD, cv2.GC_PR_FGD)).astype(np.uint8) * 255
person = cv2.morphologyEx(person, cv2.MORPH_OPEN, ring(7))
count, labels, stats, _ = cv2.connectedComponentsWithStats(person)
person = np.where(labels == 1 + stats[1:, cv2.CC_STAT_AREA].argmax(), 255, 0).astype(np.uint8)
person = np.where(cv2.GaussianBlur(person, (0, 0), 4) > 127, 255, 0).astype(np.uint8)
# The sleeves have a straight outer edge, so small bites in it are filled
sleeves = slice(int(height * 0.5), int(height * 0.7))
person[sleeves] = cv2.morphologyEx(person, cv2.MORPH_CLOSE, ring(121))[sleeves]
# The elbows go on below the far edge of the table
elbows = [(57, 1130), (57, 1160), (65, 1194), (300, 1240), (800, 1240), (1018, 1194), (1026, 1165), (1029, 1130)]
cv2.fillPoly(person, [np.int32(elbows)], 255)

# The garden shows between the arms and the shirt, in two small gaps
gaps = [
    [(275, 1022), (268, 1048), (259, 1064), (253, 1081), (250, 1084), (280, 1100), (282, 1088), (287, 1076), (283, 1060), (278, 1044), (276, 1032)],
    [(820, 1026), (826, 1044), (832, 1060), (837, 1077), (840, 1080), (806, 1097), (806, 1088), (809, 1068), (814, 1056), (819, 1040)],
]
for gap in gaps:
    cv2.fillPoly(person, [np.int32(gap)], 0)
    cv2.polylines(person, [np.int32(gap)], True, 0, 3)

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

# The table: its far edge, the last row that hands or their shadow touch, and the bottom of the front
FAR, HANDS, FRONT = 1189, 1294, 1440
wood = photo[FAR:FRONT].astype(np.float32)
clear = HANDS - FAR
# Behind the arms, use the nearer wood upside down, in the tones the photo has beside the arms
sides = np.concatenate([wood[:clear, :48], wood[:clear, -40:]], axis=1).mean(axis=1, keepdims=True)
nearer = wood[clear : 2 * clear][::-1]
wood[:clear] = nearer - nearer.mean(axis=1, keepdims=True) + cv2.GaussianBlur(sides, (1, 9), 0).reshape(clear, 1, 3)
# Even out light and dark sideways, so that the repeat does not show
wood += wood.mean(axis=1, keepdims=True) - cv2.GaussianBlur(wood, (0, 0), sigmaX=70, sigmaY=0.1)
wood = np.clip(wood, 0, 255).astype(np.uint8)
strip = np.roll(np.concatenate([wood, wood[:, ::-1]], axis=1), width // 2, axis=1)
cv2.imwrite(sys.argv[4], strip, [cv2.IMWRITE_WEBP_QUALITY, 82])

# Prem at the table. The photo's own wood fades into the strip at both ends.
fade = np.clip(np.minimum(np.arange(width), np.arange(width)[::-1]) / 46, 0, 1)
clean[FAR:] = photo[FAR:]
alpha[FAR:] = np.maximum(alpha[FAR:] * (np.arange(FAR, height) < HANDS)[:, None], (fade * 255)[None]).astype(np.uint8)
cut = np.dstack([clean, alpha])[200:FRONT]
cv2.imwrite(sys.argv[3], cut, [cv2.IMWRITE_WEBP_QUALITY, 92])
print(cut.shape, strip.shape)
