import { contours } from 'd3-contour';
import * as THREE from 'three';

const SIZE = 150;
const PAD = 14;

type Point = [number, number];

/** Drops points that sit on an almost straight line (Ramer, Douglas and Peucker). */
function simplify(points: Point[], tolerance: number): Point[] {
  if (points.length < 3) return points;
  const [ax, ay] = points[0]!;
  const [bx, by] = points[points.length - 1]!;
  const length = Math.hypot(bx - ax, by - ay);
  let far = 0;
  let index = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i]!;
    const d = length ? Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / length : Math.hypot(x - ax, y - ay);
    if (d > far) [far, index] = [d, i];
  }
  if (far <= tolerance) return [points[0]!, points[points.length - 1]!];
  return [...simplify(points.slice(0, index + 1), tolerance).slice(0, -1), ...simplify(points.slice(index), tolerance)];
}

function ring(points: Point[]) {
  // A closed ring starts and ends at one point, so simplify its two halves.
  const half = points.length >> 1;
  const thin = [...simplify(points.slice(0, half + 1), 0.35).slice(0, -1), ...simplify(points.slice(half), 0.35)];
  return thin.slice(0, -1).map(([x, y]) => new THREE.Vector2(x / SIZE, -y / SIZE));
}

/**
 * Turns a word into solid shapes, one for each separate piece of ink. The browser
 * draws the word first, so any script it can shape, such as Devanagari, works.
 */
export function letterShapes(word: string): { geometry: THREE.BufferGeometry; x: number }[] & { width?: number } {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { willReadFrequently: true })!;
  const font = `800 ${SIZE}px Anek, sans-serif`;
  context.font = font;
  const { width, actualBoundingBoxAscent: up, actualBoundingBoxDescent: down } = context.measureText(word);
  const w = (canvas.width = Math.ceil(width) + PAD * 2);
  const h = (canvas.height = Math.ceil(up + down) + PAD * 2);
  context.font = font;
  context.fillText(word, PAD, PAD + up);

  const { data } = context.getImageData(0, 0, w, h);
  const alpha = Array.from({ length: w * h }, (_, i) => data[i * 4 + 3]!);
  const [outline] = contours().size([w, h]).thresholds([128])(alpha);

  return outline!.coordinates.map(([outer, ...holes]) => {
    const shape = new THREE.Shape(ring(outer as Point[]));
    shape.holes = holes.map((hole) => new THREE.Path(ring(hole as Point[])));
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 0.24,
      bevelThickness: 0.018,
      bevelSize: 0.012,
      bevelSegments: 2,
    });
    // Rest the word on its baseline and centre it.
    geometry.translate(-w / 2 / SIZE, (PAD + up) / SIZE, -0.12);
    geometry.computeBoundingBox();
    const x = (geometry.boundingBox!.min.x + geometry.boundingBox!.max.x) / 2;
    geometry.translate(-x, 0, 0);
    return { geometry, x };
  });
}
