import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('the ring of prints turns by itself, and can be paused, dragged and opened', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator('.started.live')).toBeAttached();
  const board = page.locator('.started .board');
  const turn = () => board.evaluate((el) => Number(/rotateY\((.+?)deg/.exec((el as HTMLElement).style.transform)![1]));
  await page.locator('.started .stage').evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect.poll(turn).toBeLessThan(-1);

  await page.getByRole('button', { name: 'Pause the ring' }).click();
  await page.waitForTimeout(2500); // It slows down first
  const rest = await turn();
  await page.waitForTimeout(400);
  expect(await turn()).toBeCloseTo(rest, 1);

  await page.mouse.move(720, 450);
  await page.mouse.down();
  await page.mouse.move(420, 460, { steps: 6 });
  await page.waitForTimeout(150);
  await page.mouse.up();
  expect(await turn()).toBeLessThan(rest - 8);
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.mouse.click(720, 450);
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');

  const first = board.getByRole('button').first();
  await page.getByRole('button', { name: 'Previous piece' }).focus();
  for (let i = 0; i < 10; i++) await page.keyboard.press('Shift+Tab'); // Back through the ten pieces
  await expect(first).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog').getByText('Social post', { exact: true })).toBeVisible();
  expect((await new AxeBuilder({ page }).include('.started dialog').analyze()).violations).toEqual([]);
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('dialog').getByText('Logo for Paratha Paradise')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(first).toBeFocused();
});

test('with reduced motion the ring waits for its buttons', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const board = page.locator('.started .board');
  await page.locator('.started .stage').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await expect(board).toHaveAttribute('style', /rotateY\(0deg\)/);
  await page.getByRole('button', { name: 'Next piece' }).click();
  await expect(board).toHaveAttribute('style', /rotateY\(-18deg\)/);
});

for (const [width, height] of [[384, 612], [1440, 810]] as const) {
  test(`the opening screen shows the portrait at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const box = (await page.locator('.hero .board').boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(height); // All of it, before any scrolling
    expect(await page.locator('.hero picture img').evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  });
}

for (const width of [384, 1440]) {
  test(`the photo puzzle is solved in three moves and can be shuffled, at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 810 });
    await page.goto('/');
    const puzzle = page.locator('.hero .puzzle');
    const status = page.locator('.hero [role=status]');
    await expect(puzzle).toHaveClass(/ready/);
    await expect(page.locator('.hero picture img')).toHaveCSS('opacity', '0'); // Only the pieces show, with a gap
    expect((await new AxeBuilder({ page }).include('.hero').analyze()).violations).toEqual([]);
    await page.getByRole('button', { name: 'Move piece 2' }).click({ force: true }); // Not beside the gap
    await expect(status).toHaveText('Three moves will fix it.');
    await page.getByRole('button', { name: 'Move piece 4' }).click();
    await page.getByRole('button', { name: 'Move piece 7' }).press('Enter');
    await expect(status).toHaveText('Moves: 2');
    await page.getByRole('button', { name: 'Move piece 8' }).press('Enter');
    await expect(status).toHaveText('Solved. Moves: 3');
    await expect(puzzle).toHaveClass(/whole/);
    await expect(page.locator('.hero picture img')).toHaveCSS('opacity', '1');
    const shuffle = page.getByRole('button', { name: 'Shuffle' });
    await expect(shuffle).toBeFocused();
    await shuffle.press('Enter');
    await expect(puzzle).not.toHaveClass(/whole/);
    await expect(status).toHaveText('Moves: 0');
  });
}

test('the home page leads to the page about Prem, and back to the work', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'More about me' }).click();
  await expect(page).toHaveURL(/\/about\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('I notice how things are designed.');
  await page.getByRole('link', { name: 'See my work' }).click();
  await expect(page.locator('#work')).toBeInViewport();
});

test('scrolling clears up the pictures of life outside work, and draws the work line', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.about li')).toHaveCount(4);
  const timelines = (selector: string, part?: string) =>
    page.locator(selector).first().evaluate((element, pseudo) => getComputedStyle(element, pseudo).getPropertyValue('animation-timeline'), part);
  expect(await timelines('.about .rough')).toBe('view()');
  expect(await timelines('.experience li', '::before')).toBe('view()');
  const rough = page.locator('.about .rough').first();
  await rough.evaluate((image) => image.scrollIntoView({ block: 'end', behavior: 'instant' }));
  await expect.poll(() => rough.evaluate((image) => Number(getComputedStyle(image).opacity))).toBeGreaterThan(0.1);
  await rough.evaluate((image) => image.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await expect(rough).toHaveCSS('opacity', '0');
});

test('a route leads through the page about Prem, and draws itself on the way', async ({ page }) => {
  await page.goto('/about/');
  const paths = page.locator('.me .route path');
  await expect(paths).toHaveCount(5);
  expect(await paths.first().evaluate((path) => getComputedStyle(path).getPropertyValue('animation-timeline'))).toBe('view()');
  await page.getByRole('heading', { name: 'Good with details.' }).scrollIntoViewIfNeeded();
  await expect(paths.nth(2)).toHaveCSS('clip-path', 'inset(-10%)');
});

test('the graphic design work leads straight to the product work', async ({ page }) => {
  await page.goto('/');
  expect(await page.$$eval('main > section', (all) => all.map(({ id }) => id))).toEqual(['', 'journey', 'work', 'playground', 'about', 'experience', 'tools']);
});

test('projects without a case study say so, and link nowhere', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Case study coming soon')).toHaveCount(2);
  await expect(page.locator('a[href^="/work/"]')).toHaveCount(0);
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

test('the last piece completes the logo, and the email can be copied', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await expect(page.locator('.mark')).toContainText('One move left.');
  await page.getByRole('button', { name: 'Slide the last piece of the logo' }).click();
  await expect(page.locator('.mark')).toContainText('Solved. Now send me yours.');
  await expect(page.locator('.mark button')).toHaveCSS('transform', 'none');
  await page.getByRole('button', { name: 'Copy email' }).click();
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('@');
});

for (const width of [390, 1440]) {
  test(`each side project shows its real screen, and a link if it is live at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    const products = page.locator('.playground article');
    await expect(products).toHaveCount(4);
    for (const [i, name] of ['Inviyo', 'Free Tee Mockup', 'Easy Chat Maker', 'OptionsLab'].entries()) {
      const product = products.nth(i);
      await product.scrollIntoViewIfNeeded();
      const links = product.getByRole('link', { name: `Visit ${name}` });
      if (name === 'OptionsLab') await expect(links).toHaveCount(0);
      else await expect(links).toHaveAttribute('href', /^https:/);
      const picture = product.locator('img').filter({ visible: true });
      await expect(picture).toHaveCount(1);
      await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    }
    // Two by two on a wide screen, one short row each on a phone
    const lefts = await products.evaluateAll((all) => all.map((product) => product.getBoundingClientRect().left));
    expect(new Set(lefts).size).toBe(width < 700 ? 1 : 2);
  });
}

test('a link and its arrow share one unbroken underline', async ({ page }) => {
  await page.goto('/');
  // In a flex box the word and the arrow would each get a line of their own
  const displays = await page.locator('.quiet-link').evaluateAll((links) => links.map((link) => getComputedStyle(link).display));
  expect(displays.length).toBeGreaterThan(0);
  for (const display of displays) expect(display).not.toContain('flex');
});

for (const width of [390, 1440]) {
  test(`work experience runs along one line, oldest first, at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    const jobs = page.locator('.experience li');
    await expect(jobs).toHaveCount(4);
    await expect(jobs.first()).toContainText('Oct 2018');
    await expect(jobs.last()).toContainText('to now');
    const places = await jobs.evaluateAll((all) => all.map((job) => job.getBoundingClientRect()).map(({ top, left }) => [Math.round(top), Math.round(left)]));
    // Across on a wide screen, down on a phone
    const same = width < 900 ? 1 : 0;
    expect(new Set(places.map((place) => place[same])).size).toBe(1);
    expect(new Set(places.map((place) => place[1 - same])).size).toBe(4);
  });
}
