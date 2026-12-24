import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function open(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await page.locator('.journey.live').waitFor({ timeout: 20_000 });
  return errors;
}

for (const width of [390, 1280]) {
  test(`the printed button learns to work at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const errors = await open(page);
    await page.evaluate(() => (location.hash = 'work'));
    const button = page.getByRole('button', { name: 'Say hello' });
    await button.click();
    await expect(page.getByText("It's only a picture of a button.")).toBeInViewport();

    const make = page.getByRole('button', { name: 'Make it work' });
    await expect(make).toBeInViewport();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    for (const target of [button, make]) {
      const box = (await target.boundingBox())!;
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
    }
    await make.click();
    await expect(button).toBeFocused();
    await expect(page.locator('.hotspot.works')).toBeVisible({ timeout: 15_000 });
    await button.click();
    await expect(page.getByText('Hello!', { exact: true })).toBeInViewport();
    expect(errors).toEqual([]);
  });
}

test('works with the keyboard and with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await page.evaluate(() => (location.hash = 'work'));
  await page.locator('.hotspot').focus();
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'Make it work' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.hotspot.works')).toBeVisible({ timeout: 2_000 });
  await page.keyboard.press('Enter');
  await expect(page.getByText('Hello!', { exact: true })).toBeVisible();
});

test('reads as plain text when WebGL is missing', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto('/');
  await expect(page.locator('h1')).toBeVisible();
  await page.waitForTimeout(1500);
  await expect(page.locator('.journey.live')).toHaveCount(0);
  await expect(page.locator('.stage')).toBeHidden();
});
