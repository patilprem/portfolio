import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { copy, type Copy } from '../src/content/copy.ts';

function* walk(node: object): Generator<Copy> {
  if ('status' in node && 'text' in node) yield node as Copy;
  else for (const value of Object.values(node)) yield* walk(value);
}
const items = [...walk(copy)];

for (const width of [360, 390, 768, 1280, 1920]) {
  test.describe(`${width}px`, () => {
    test.use({ viewport: { width, height: 800 } });

    test('has no accessibility violations', async ({ page }) => {
      await page.goto('/');
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations).toEqual([]);
    });

    test('fits, with full-size touch targets', async ({ page }) => {
      await page.goto('/');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      const small = await page.$$eval('a:not(.skip), button:not([hidden]), input', (els) =>
        els
          .map((el) => ({ text: el.textContent?.trim(), box: el.getBoundingClientRect() }))
          .filter(({ box }) => box.width < 44 || box.height < 44)
          .map(({ text, box }) => `${text} ${box.width}x${box.height}`),
      );
      expect(small).toEqual([]);
    });
  });
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('shows all supplied copy and hides what is missing', async ({ page }) => {
    await page.goto('/');
    for (const item of items) {
      if (item === copy.matter.link) continue; // Hidden until the case study is ready.
      if (item.text) await expect(page.getByText(item.text, { exact: true }).filter({ visible: true }).last()).toBeVisible();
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

test('marks the current chapter', async ({ page }) => {
  await page.goto('/');
  for (const id of ['work', 'next']) {
    await page.locator(`nav[aria-label="Chapters"] a[href="#${id}"]`).click();
    await expect(page.locator(`a[href="#${id}"][aria-current]`)).toHaveCount(1);
  }
});

test('loads its font and nothing from another domain', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.fonts.check('800 40px Anek'))).toBe(true);
  expect(requests.filter((url) => !url.startsWith('http://localhost'))).toEqual([]);
  // The Devanagari font waits until it is needed.
  expect(requests.filter((url) => url.includes('/fonts/')).length).toBe(1);
});

test('serves the résumé', async ({ request }) => {
  const response = await request.get('/resume.pdf');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('pdf');
});
