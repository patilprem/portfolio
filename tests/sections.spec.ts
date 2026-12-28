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

for (const [width, height] of [[384, 612], [1440, 810]] as const) {
  test(`the opening screen shows the portrait at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const box = (await page.locator('.hero .person').boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(height); // All of it, before any scrolling
    expect(await page.locator('.hero img').evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  });
}

test('the curve behind the portrait can be pulled, and springs back', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(1800); // The curve draws itself first
  const curve = page.locator('.hero .curve');
  const shape = await curve.getAttribute('d');
  const box = (await page.locator('.hero .point rect').first().boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 20, y - 80, { steps: 4 });
  await expect(curve).not.toHaveAttribute('d', shape!);
  await page.screenshot({ path: 'test-results/pull.png' });
  await page.mouse.up();
  await expect(curve).toHaveAttribute('d', shape!, { timeout: 4000 });
});

test('the 3D phone loads near the work, and the words stay without it', async ({ page }) => {
  await page.goto('/');
  await page.locator('#dhan').scrollIntoViewIfNeeded();
  await expect(page.locator('.showcase.live')).toBeAttached({ timeout: 15_000 });
  const [section, first] = await page.$$eval('.showcase, #millions', (els) => els.map((el) => el.getBoundingClientRect().top));
  expect(first).toBeCloseTo(section!, 0); // The first project starts where the section does
  await expect.poll(() => page.locator('.showcase').evaluate((el) => parseFloat((el as HTMLElement).style.getPropertyValue('--change')))).toBeGreaterThan(0);
});

test('on phones each device is whole and nothing is pinned over the words', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto('/');
  await page.locator('#dhan').scrollIntoViewIfNeeded();
  await expect(page.locator('.showcase.live')).toBeAttached({ timeout: 15_000 });
  await expect(page.locator('.showcase .stage')).toBeHidden();
  for (const place of await page.locator('.showcase .own').all()) {
    await place.scrollIntoViewIfNeeded();
    // Something is drawn, and it stays clear of the edges
    const drawn = () =>
      place.evaluate((el) => {
        const { width, height } = el as HTMLCanvasElement;
        const alpha = (x: number, y: number, w: number, h: number) =>
          (el as HTMLCanvasElement).getContext('2d')!.getImageData(x, y, w, h).data.some((value, i) => i % 4 === 3 && value > 40);
        return [alpha(0, 0, width, height), alpha(0, 0, width, 1) || alpha(0, height - 1, width, 1) || alpha(0, 0, 1, height) || alpha(width - 1, 0, 1, height)];
      });
    await expect.poll(drawn).toEqual([true, false]);
  }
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
  test(`the playground can be played with at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    const playground = page.locator('.playground.live');
    await playground.scrollIntoViewIfNeeded();

    await playground.getByRole('button', { name: 'Grey T-shirt' }).click();
    await expect(playground.getByRole('img', { name: /Take a hike/ })).toHaveCSS('opacity', '1');

    await playground.getByRole('button', { name: 'Slack' }).click();
    await expect(playground.getByRole('img', { name: /style of Slack/ })).toHaveAttribute('data-at', '0');

    const card = playground.getByRole('button', { name: /(Open|Close) the invitation/ });
    await card.scrollIntoViewIfNeeded();
    await expect(card).toHaveAttribute('aria-expanded', 'true'); // It opens by itself once
    await card.click();
    await expect(card).toHaveAttribute('aria-expanded', 'false');

    await playground.getByRole('button', { name: 'தமிழ்' }).click();
    await expect(card).toHaveAttribute('aria-expanded', 'true');
    await expect(playground.getByRole('img', { name: /in Tamil/ })).toHaveCSS('opacity', '1');

    // A spread bought at 95 and sold at 110 for 6: at 120 it makes 9, at 80 it loses 6
    const price = playground.getByRole('slider');
    await price.fill('120');
    await expect(playground.locator('output')).toHaveText('Profit of 9');
    await price.fill('80');
    await expect(playground.locator('output')).toHaveText('Loss of 6');
    await playground.getByRole('button', { name: 'Straddle' }).click();
    await expect(playground.locator('output')).toHaveText('Profit of 11');

    await page.waitForTimeout(700); // Let the pictures settle
    expect((await new AxeBuilder({ page }).include('.playground').analyze()).violations).toEqual([]);
  });
}
