// Draws the halftone pictures of the home page's person section: node art/prints.mjs [name ...]
// Each is a small 3D scene (art/scenes.js), saved twice: its light and shade in grey, and its flat colours.
// src/components/print.ts turns the grey one into printed dots over the colours.
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const root = new URL('../', import.meta.url);
const page404 = '<!doctype html><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script><script type="module" src="/art/scenes.js"></script>';
const server = createServer(async (request, response) => {
  if (request.url === '/' || request.url === '/favicon.ico') return response.setHeader('content-type', 'text/html').end(page404);
  const file = await readFile(new URL(`.${request.url}`, root)).catch(() => null);
  if (!file) return response.writeHead(404).end();
  response.setHeader('content-type', 'text/javascript').end(file);
}).listen(0, '127.0.0.1');
await new Promise((done) => server.once('listening', done));

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
page.on('pageerror', (error) => console.error(error.message));
page.on('console', (message) => message.type() === 'error' && console.error(message.text()));
await page.goto(`http://127.0.0.1:${server.address().port}/`);
await page.waitForFunction(() => window.names);
const names = process.argv.slice(2).length ? process.argv.slice(2) : await page.evaluate(() => window.names);
for (const name of names) {
  const { tone, flat, width, height } = await page.evaluate((name) => window.draw(name), name);
  const picture = (data) => sharp(Buffer.from(data.split(',')[1], 'base64')).resize(width, height);
  const save = (kind) => new URL(`src/sections/prints/${name}-${kind}.webp`, root).pathname;
  await picture(tone).grayscale().normalise({ lower: 0.5, upper: 99.5 }).webp({ quality: 62 }).toFile(save('tone'));
  await picture(flat).webp({ quality: 80 }).toFile(save('flat'));
  console.log(name, width, height);
}
await browser.close();
server.close();
