// Draws the covers of the Dhan case studies from Prem's own screens: node art/covers.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const root = new URL('../src/sections/', import.meta.url);
const data = (file) => `data:image/webp;base64,${readFileSync(new URL(file, root)).toString('base64')}`;
const phone = (file, style) => `<div class="phone" style="${style}"><img src="${data(file)}"></div>`;
const view = (file, style) => `<div class="view" style="${style}"><i></i><img src="${data(file)}"></div>`;

const covers = {
  alerts: ['#f5e69b', '#e3b93a', `
    ${phone('study/alerts-renew.webp', 'left:96px;top:250px;width:370px;rotate:-13deg')}
    ${phone('study/alerts-done.webp', 'left:736px;top:250px;width:370px;rotate:13deg')}
    ${phone('screens/dhan.webp', 'left:385px;top:86px;width:430px')}`],
  options: ['#d6ceff', '#9d8cf0', `
    ${view('study/options-wire.webp', 'left:70px;top:96px;width:900px;rotate:-7deg')}
    ${view('screens/dhan-web.webp', 'left:240px;top:262px;width:1080px;rotate:-7deg')}`],
  hq: ['#2d48dd', '#6d86ff', `
    ${view('study/hq-site.webp', 'left:90px;top:120px;width:1130px;rotate:7deg')}
    <div class="crop" style="left:96px;top:478px;width:352px;height:744px;rotate:7deg"><img src="${data('study/hq-app.webp')}"></div>`],
};

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
for (const [name, [ground, dots, body]] of Object.entries(covers)) {
  await page.setContent(`<style>
    body { position: relative; width: 1200px; height: 900px; margin: 0; overflow: hidden; background: ${ground}; }
    body::before { position: absolute; inset: 0; background: radial-gradient(circle, ${dots} 5px, transparent 5.8px) 0 0 / 22px 22px; mask: linear-gradient(200deg, #000, transparent 62%); content: ''; opacity: 0.75; }
    div { position: absolute; }
    img { display: block; width: 100%; }
    .phone { overflow: hidden; box-sizing: border-box; aspect-ratio: 375 / 812; border: 11px solid #17181c; border-radius: 58px; background: #17181c; box-shadow: 0 34px 60px rgb(20 16 50 / 0.3); }
    .phone img { border-radius: 46px; }
    .view { overflow: hidden; border-radius: 18px; background: #fff; box-shadow: 0 34px 70px rgb(20 16 50 / 0.32); }
    .view i { display: block; height: 34px; background: radial-gradient(circle, #b9bcc6 6px, transparent 7px) 14px 0 / 24px 34px no-repeat, radial-gradient(circle, #b9bcc6 6px, transparent 7px) 38px 0 / 24px 34px no-repeat, radial-gradient(circle, #b9bcc6 6px, transparent 7px) 62px 0 / 24px 34px no-repeat, #f1f1f4; }
    .crop { overflow: hidden; border-radius: 52px; box-shadow: 0 34px 60px rgb(10 14 60 / 0.45); }
    .crop img { position: absolute; left: -1048px; top: -143px; width: 1400px; }
  </style>${body}`);
  await page.waitForTimeout(150);
  writeFileSync(new URL(`study/card-${name}.webp`, root), await sharp(await page.screenshot()).webp({ quality: 92 }).toBuffer());
}
await browser.close();
