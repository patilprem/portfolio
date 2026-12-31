import type { ImageMetadata } from 'astro';
import sharp from 'sharp';

const files = import.meta.glob<{ default: ImageMetadata }>('/src/**/*.webp', { eager: true });
const paths = new Map(Object.entries(files).map(([path, { default: image }]) => [image.src, path]));

/** A copy of a picture 16 pixels wide, small enough to sit in the page. */
export const blur = async (image: ImageMetadata) => {
  const tiny = await sharp(`.${paths.get(image.src)}`).resize(16).webp({ quality: 40 }).toBuffer();
  return `data:image/webp;base64,${tiny.toString('base64')}`;
};
