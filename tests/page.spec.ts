import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { copy, type Copy } from '../src/content/copy.ts';

function* walk(node: unknown): Generator<Copy> {
  if (typeof node !== 'object' || node === null) return;
  if ('status' in node && 'text' in node) yield node as Copy;
  else for (const value of Object.values(node)) yield* walk(value);
}
/** Descriptions of pictures, and a hint that only makes sense with scripts on. */
const unseen = new Set([
  copy.hero.picture,
  copy.started.hint,
  copy.cosmicPage.film.video.label,
  copy.savePage.film.video.label, // Without scripts the browser's own controls play the video
  ...copy.aboutPage.chapters.flatMap(({ video }) => (video ? [video.label] : [])),
  ...copy.contact.words,
  ...copy.started.prints.flatMap(({ title, alt }) => [title, alt]),
  ...Object.values(copy.work.beyond.images),
  ...copy.work.projects.map(({ study }) => study),
  ...copy.dhanPage.alerts.steps.map(({ alt }) => alt),
  ...[copy.dhanPage.alerts.twice, copy.dhanPage.options.builder].flatMap(({ before, after }) => [before.alt, after.alt]),
  copy.dhanPage.hq.site,
  copy.dhanPage.hq.app,
]);
const { aboutPage, millionsPage, dhanPage, savePage, cosmicPage, ...home } = copy;
const pages = { '/': [...walk(home)], '/about/': [...walk(aboutPage), ...walk(copy.contact)], '/work/millions/': [...walk(millionsPage), ...walk(copy.contact)], '/work/dhan/': [...walk(dhanPage), ...walk(copy.contact)], '/work/save-now-book-later/': [...walk(savePage), ...walk(copy.contact)], '/work/cosmic/': [...walk(cosmicPage), ...walk(copy.contact)] };

for (const path of Object.keys(pages))
  for (const width of [360, 390, 430, 768, 1024, 1440, 1920]) {
    test.describe(`${path} at ${width}px`, () => {
      test.use({ viewport: { width, height: 800 } });

      test('has no accessibility violations', async ({ page }) => {
        await page.goto(path);
        await page.waitForTimeout(1300); // The hero's entry, which starts from faint text
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations).toEqual([]);
      });

      test('fits, with full-size touch targets', async ({ page }) => {
        await page.goto(path);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        const small = await page.$$eval('a:not(.skip), button', (els) =>
          els
            .filter((el) => el.checkVisibility() && !el.closest('.away'))
            .map((el) => ({ text: el.textContent?.trim(), box: el.getBoundingClientRect() }))
            .filter(({ box }) => box.right > 0 && box.left < innerWidth) // Pieces of the ring that are out of sight
            .filter(({ box }) => box.width < 44 || box.height < 44)
            .map(({ text, box }) => `${text} ${box.width}x${box.height}`),
        );
        expect(small).toEqual([]);
      });
    });
  }

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const [path, items] of Object.entries(pages))
    test(`shows all supplied copy and hides what is missing on ${path}`, async ({ page }) => {
      await page.goto(path);
      for (const item of items) {
        if (unseen.has(item)) continue;
        const words = item.text.replaceAll('*', '').replaceAll('\n', ' ');
        if (words) await expect(page.getByText(words).filter({ visible: true }).first()).toBeVisible();
        if (item.question) await expect(page.getByText(item.question)).toHaveCount(0);
      }
    });
});

test('starts keyboard use with the skip link', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.locator(':focus')).toHaveText('Skip to content');
  await page.keyboard.press('Enter');
  await expect(page.locator('#content')).toBeFocused();
});

test('opens the menu on a phone and goes to a section', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu' }).click();
  const menu = page.getByRole('navigation', { name: 'Menu' });
  await expect(menu).toBeVisible();
  expect((await new AxeBuilder({ page }).include('#menu').analyze()).violations).toEqual([]);
  await menu.getByRole('link', { name: 'Work' }).click();
  await expect(menu).toBeHidden();
  await expect(page.locator('#work h2')).toBeInViewport();
});

test('loads its font and nothing from another domain', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.fonts.check('700 40px Geist'))).toBe(true);
  expect(requests.filter((url) => !url.startsWith('http://localhost'))).toEqual([]);
});

test('serves the résumé', async ({ request }) => {
  const response = await request.get('/resume.pdf');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('pdf');
});
