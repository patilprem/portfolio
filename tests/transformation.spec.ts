import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const goTo = (page: Page, share: number) =>
  page.evaluate((share) => {
    const { top, height } = document.querySelector('.track')!.getBoundingClientRect();
    scrollTo(0, top + scrollY + share * (height - innerHeight));
  }, share);
const width = (page: Page) => page.locator('.ground').evaluate((el) => Math.round(Number(el.getAttribute('width'))));

for (const [name, viewport] of Object.entries({ phone: { width: 390, height: 844 }, desktop: { width: 1440, height: 900 } })) {
  test(`scrolling turns the poster into an app and back on a ${name}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.setViewportSize(viewport);
    await page.goto('/');
    await expect(page.locator('.change.live')).toBeAttached();

    await goTo(page, 1);
    await expect.poll(() => width(page)).toBe(360);
    await expect(page.locator('.action')).toHaveCSS('opacity', '1');
    await expect(page.locator('.closing')).toHaveCSS('opacity', '1');
    await expect(page.locator('.closing')).toBeInViewport({ ratio: 1 });
    expect((await new AxeBuilder({ page }).include('.change').analyze()).violations).toEqual([]);

    await goTo(page, 0);
    await expect.poll(() => width(page)).toBe(540);
    await expect(page.locator('.action')).toHaveCSS('opacity', '0');
    expect(errors).toEqual([]);
  });
}

test('shows three still pictures with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.artwork')).toHaveCount(3);
  await page.locator('.stages').scrollIntoViewIfNeeded();
  await expect(page.locator('.action').first()).toHaveCSS('opacity', '0');
  await expect(page.locator('.action').last()).toHaveCSS('opacity', '1');
  await expect(page.locator('.closing')).toHaveCSS('opacity', '1');
});
