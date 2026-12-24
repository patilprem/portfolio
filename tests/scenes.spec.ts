import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const field = (page: Page) => page.getByLabel('Where would you rather be?');
const book = (page: Page) => page.locator('.book');
const scene = (page: Page) => page.locator('.dead-button');

/** The part of an element's text that sticks out past its container, in pixels. */
const overflow = (page: Page, text: string, box: string) =>
  page.evaluate(
    ([text, box]) => {
      const range = document.createRange();
      range.selectNodeContents(document.querySelector(text!)!);
      return range.getBoundingClientRect().right - document.querySelector(box!)!.getBoundingClientRect().right;
    },
    [text, box],
  );

test.describe('the visitor’s word', () => {
  for (const [typed, shown] of [
    ['Ladakh', 'Ladakh'],
    ['  Leh   town ', 'Leh town'],
    ['MMMMMMMMMMMMMMMM', 'MMMMMMMMMMMM'],
    ['महाबळेश्वर', 'महाबळेश्वर'],
    ['<b>Goa</b>', 'bGoab'],
    ['', 'Goa'],
    ['   ', 'Goa'],
    ['東京', 'Goa'],
  ] as const) {
    test(`"${typed}" becomes "${shown}" and fits`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 740 });
      await page.goto('/');
      await field(page).fill(typed);
      await field(page).press('Enter');
      await expect(field(page)).toHaveValue(shown);
      await scene(page).scrollIntoViewIfNeeded();
      await expect(book(page)).toHaveText(`Book ${shown}`);
      await page.evaluate(() => document.fonts.ready);
      await expect.poll(() => overflow(page, '.place span', '.frame')).toBeLessThan(0);
      await expect.poll(() => overflow(page, '.label', '.book')).toBeLessThan(0);
    });
  }

  test('survives a reload', async ({ page }) => {
    await page.goto('/');
    await field(page).fill('Hampi');
    await page.reload();
    await expect(field(page)).toHaveValue('Hampi');
  });

  test('works when storage is blocked', async ({ page }) => {
    await page.addInitScript(() =>
      Object.defineProperty(window, 'sessionStorage', {
        get() {
          throw new Error('blocked');
        },
      }),
    );
    await page.goto('/');
    await field(page).fill('Hampi');
    await scene(page).scrollIntoViewIfNeeded();
    await expect(book(page)).toHaveText('Book Hampi');
  });
});

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`the button does nothing, then works, by keyboard (motion: ${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto('/');
    await scene(page).scrollIntoViewIfNeeded();
    const caption = scene(page).locator('[aria-live]');
    await expect(caption).toHaveText('');

    await book(page).focus();
    await page.keyboard.press('Enter');
    await expect(caption).toHaveText("It's only a picture of a button.");
    await expect(scene(page)).toHaveAttribute('data-state', 'printed');

    await page.keyboard.press('Tab');
    await expect(page.locator(':focus')).toHaveText('Make it work');
    await page.keyboard.press('Enter');
    await expect(book(page)).toBeFocused();
    await expect(scene(page)).toHaveAttribute('data-state', 'works');
    await expect(scene(page).locator('.edge')).toHaveCSS('opacity', '1');

    await page.keyboard.press('Space');
    await expect(scene(page)).toHaveAttribute('data-state', 'loading');
    await expect(book(page)).toHaveText('Goa is booked');
    await expect(caption).toHaveText('Goa is booked');
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
}

test('the button works by touch', async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto('/');
  await scene(page).scrollIntoViewIfNeeded();
  await book(page).tap();
  await scene(page).getByText('Make it work').tap();
  await expect(scene(page).locator('.edge')).toHaveCSS('opacity', '1');
  await book(page).tap();
  await expect(book(page)).toHaveText('Goa is booked');
  await context.close();
});

test('the 3D opening starts, and turns to night and back', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.opening')).toHaveClass(/live/, { timeout: 20_000 });
  const night = page.getByRole('button', { name: 'Make it night' });
  await night.click();
  await expect(night).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.opening')).toHaveClass(/dark/);
  await night.click();
  await expect(night).toHaveAttribute('aria-pressed', 'false');
});

test('without WebGL the flat poster stays', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto('/');
  await expect(page.locator('.opening .still')).toBeVisible();
  await expect(page.locator('.night')).toBeHidden();
});
