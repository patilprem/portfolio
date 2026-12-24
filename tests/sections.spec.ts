import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('prints can be dragged, and opened with the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator('.started.live')).toBeAttached();
  const item = page.locator('.started .board li').first();
  await item.scrollIntoViewIfNeeded();
  await page.evaluate(() => document.querySelector('.board')!.scrollIntoView({ block: 'center' }));
  const before = (await item.boundingBox())!;
  await page.mouse.move(before.x + 90, before.y + 120);
  await page.mouse.down();
  await page.mouse.move(before.x + 240, before.y + 190, { steps: 6 });
  await page.mouse.up();
  const after = (await item.boundingBox())!;
  expect(after.x - before.x).toBeGreaterThan(80);
  await expect(page.getByRole('dialog')).toBeHidden();

  await page.waitForTimeout(100); // GSAP ignores clicks for 50ms after a drag
  await item.locator('button').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog').getByText('Social post', { exact: true })).toBeVisible();
  expect((await new AxeBuilder({ page }).include('.started dialog').analyze()).violations).toEqual([]);
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('dialog').getByText('Logo for Paratha Paradise')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(item.getByRole('button')).toBeFocused();
});

test('prints can be paged through on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const next = page.getByRole('button', { name: 'Next piece' });
  await next.click();
  await expect(page.getByText('2 / 10')).toBeVisible();
  await next.click();
  await expect(page.getByText('3 / 10')).toBeVisible();
});

test('the 3D phone loads near the work, and the words stay without it', async ({ page }) => {
  await page.goto('/');
  await page.locator('#dhan').scrollIntoViewIfNeeded();
  await expect(page.locator('.showcase.live')).toBeAttached({ timeout: 15_000 });
  const [section, first] = await page.$$eval('.showcase, #millions', (els) => els.map((el) => el.getBoundingClientRect().top));
  expect(first).toBeCloseTo(section!, 0); // The first project starts where the section does
  await expect.poll(() => page.locator('.showcase').evaluate((el) => parseFloat((el as HTMLElement).style.getPropertyValue('--change')))).toBeGreaterThan(0);
});

test('works without WebGL', async ({ page }) => {
  await page.addInitScript(() => (HTMLCanvasElement.prototype.getContext = () => null));
  await page.goto('/');
  await page.locator('#dhan').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  await expect(page.locator('.showcase .stage')).toBeHidden();
  await expect(page.locator('#dhan h3')).toBeVisible();
});

test('the envelope opens and the email can be copied', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await page.getByRole('button', { name: 'Open the envelope' }).click();
  await expect(page.getByRole('button', { name: 'Close the envelope' })).toHaveAttribute('aria-expanded', 'true');
  await page.getByRole('button', { name: 'Copy email' }).click();
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('@');
});

for (const width of [390, 1440]) {
  test(`objects on the desk open and close at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    const desk = page.locator('.desk');
    await desk.scrollIntoViewIfNeeded();
    const spot = desk.getByRole('button', { name: 'Easy Chat Maker' });
    await spot.click();
    await expect(desk.getByText('Make a chat screenshot')).toBeVisible();
    await expect(desk.getByRole('link', { name: 'Visit Easy Chat Maker' })).toHaveAttribute('href', 'https://easychatmaker.com');
    await page.waitForTimeout(800);
    expect((await new AxeBuilder({ page }).include('.desk').analyze()).violations).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(desk.locator('.panel')).toBeHidden();
    await expect(spot).toBeFocused();
  });
}
