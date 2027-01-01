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
  test(`the opening screen shows the name, the portrait and the line at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Prem Patil');
    const strip = (await page.locator('.hero .strip').boundingBox())!;
    expect(strip.y + strip.height).toBeLessThanOrEqual(height); // All of it, before any scrolling
    const portrait = page.locator('.hero picture img');
    expect(await portrait.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await page.waitForTimeout(1200); // The entry
    const box = (await portrait.boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(64); // The head stays below the menu bar
  });
}

test('the dots on the opening screen answer a press, then rest', async ({ page }) => {
  await page.goto('/');
  const dots = page.locator('.hero canvas');
  const picture = () => dots.evaluate((canvas) => (canvas as HTMLCanvasElement).toDataURL());
  await page.waitForTimeout(3500); // The first wave has passed
  const rest = await picture();
  expect(await picture()).toBe(rest);
  await dots.dispatchEvent('pointerdown', { clientX: 200, clientY: 300, bubbles: true });
  await expect.poll(picture).not.toBe(rest);
  await expect.poll(picture, { timeout: 8000 }).toBe(rest);
});

test('the home page leads to the page about Prem, and back to the work', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'More about me' }).click();
  await expect(page).toHaveURL(/\/about\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('I notice how things are designed.');
  await page.getByRole('link', { name: 'See my work' }).click();
  await expect(page.locator('#work')).toBeInViewport();
});

test('scrolling draws the work line, and settles the photos on the page about Prem', async ({ page }) => {
  const timelines = (selector: string, part?: string) =>
    page.locator(selector).first().evaluate((element, pseudo) => getComputedStyle(element, pseudo).getPropertyValue('animation-timeline'), part);
  await page.goto('/');
  await expect(page.locator('.about li')).toHaveCount(4);
  expect(await timelines('.experience li', '::before')).toBe('view()');
  await page.goto('/about/');
  expect(await timelines('.me section .photo img')).toBe('view()');
  await expect(page.locator('.me .photo img')).toHaveCount(8);
  const photo = page.locator('.me section .photo img').first();
  await photo.evaluate((image) => image.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await expect(photo).toHaveCSS('transform', /matrix\(1, 0, 0, 1|none/);
});

for (const width of [360, 412, 900, 1440, 1920])
  test(`a route leads through the page about Prem, from and to the right places, at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/about/');
    await page.evaluate(() => document.fonts.ready);
    const ends = await page.$$eval('.me .route', (routes) =>
      routes.map((route) => {
        const path = [...route.querySelectorAll('path')].find((each) => getComputedStyle(each).display !== 'none')!;
        const at = (length: number) => path.getPointAtLength(length).matrixTransform(path.getScreenCTM()!);
        const box = (element: Element, part: string) => (element.querySelector(part) ?? element).getBoundingClientRect();
        const phone = innerWidth < 900;
        const before = route.previousElementSibling!;
        const after = route.nextElementSibling!;
        const from = box(before, phone ? '.words' : '.video, .picture');
        const to = box(after, after.matches('.end') ? 'h2' : '.video, .picture');
        const start = at(0);
        const end = at(path.getTotalLength());
        const middle = (place: DOMRect) => place.left + place.width / 2;
        const four = (section: Element) => !!section.querySelector('.four');
        return {
          above: start.y - from.bottom,
          below: to.top - end.y,
          // Four small photos have a gap in the middle, which the route must not point at
          start: phone && before.matches('section') ? start.x - from.left - 4 : four(before) ? 0 : start.x - middle(from),
          end: four(after) ? 0 : after.matches('.end') && phone ? 0 : end.x - middle(to),
          whole: getComputedStyle(path).clipPath === 'none',
        };
      }),
    );
    expect(ends).toHaveLength(5);
    for (const { above, below, start, end, whole } of ends) {
      expect(above).toBeGreaterThan(-1);
      expect(above).toBeLessThan(30);
      expect(below).toBeGreaterThan(-1);
      expect(below).toBeLessThan(12);
      expect(Math.abs(start)).toBeLessThan(3);
      expect(Math.abs(end)).toBeLessThan(3);
      expect(whole).toBe(true);
    }
  });

test('the graphic design work leads straight to the product work', async ({ page }) => {
  await page.goto('/');
  expect(await page.$$eval('main > section', (all) => all.map(({ id }) => id))).toEqual(['', 'journey', 'work', 'playground', 'concepts', 'about', 'experience', 'tools']);
});

test('the concepts are labelled as such, and leads to its page', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('#concepts article');
  await expect(cards).toHaveCount(2);
  await expect(page.locator('#concepts h2')).toHaveText('Concept work.');
  await expect(cards.first()).toContainText('Not affiliated with MakeMyTrip.');
  await cards.first().getByRole('link').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Save now. Book later.');
  await page.getByRole('link', { name: 'Next: Cosmic' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Getting ready for launch.');
});

for (const [path, name] of [
  ['/work/save-now-book-later/', 'Watch the prototype'],
  ['/work/cosmic/', 'Watch the onboarding'],
  ['/about/', 'Watch the trek'],
] as const)
  test(`the video plays on ${path}, and loads only then`, async ({ page }) => {
    const files: string[] = [];
    page.on('request', (request) => request.url().endsWith('.mp4') && files.push(request.url()));
    await page.goto(path);
    const play = page.getByRole('button', { name: name });
    await play.scrollIntoViewIfNeeded();
    expect(files).toEqual([]);
    await play.click();
    await expect(play).toBeHidden();
    await expect.poll(() => files.length).toBeGreaterThan(0);
    await expect(page.locator('.video video')).toHaveAttribute('controls', '');
  });

test('Dhan and Millions lead to their case studies', async ({ page }) => {
  for (const [name, title] of [['Dhan', 'Designing for people who trade.'], ['Millions', 'Making a first investment feel simple.']]) {
    await page.goto('/');
    await page.getByRole('link', { name: `Explore case study: ${name}` }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title!);
  }
});

test('the Dhan page shows which of its three case studies is in view', async ({ page }) => {
  await page.goto('/work/dhan/');
  await expect(page.locator('.case .opening h2')).toHaveText(['Paid alerts', 'Strategy Builder', 'DhanHQ website']);
  const bar = page.getByRole('navigation', { name: 'Case studies on this page' });
  await bar.getByRole('link', { name: 'Strategy Builder' }).click();
  await expect(bar.locator('[aria-current]')).toHaveText('2 Strategy Builder');
  await expect(page.getByRole('heading', { name: 'Strategy Builder', level: 2 })).toBeInViewport();
});

test('the line between two pictures moves with the arrow keys', async ({ page }) => {
  await page.goto('/work/dhan/');
  const line = page.getByRole('slider', { name: 'Compare the wireframe with the final design' });
  await line.focus();
  await page.keyboard.press('Home');
  await expect(line).toHaveAttribute('aria-valuetext', '0% Wireframe, 100% Final design');
  const first = page.locator('.options .first');
  await expect(first).toHaveCSS('clip-path', 'inset(0px 100% 0px 0px)');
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

test('the email can be copied from the footer', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await page.getByRole('button', { name: 'Copy email' }).click();
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('@');
});

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`the last word of the footer changes, unless motion is reduced (${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto('/');
    const words = () => page.$$eval('.contact h2 em', (ems) => ems.map((em) => getComputedStyle(em).opacity).join());
    await page.locator('.contact h2 em').first().scrollIntoViewIfNeeded();
    if (reducedMotion === 'no-preference') {
      await expect.poll(words).toMatch(/^0,(.*,)?1/);
    } else {
      await page.waitForTimeout(3500);
      expect(await words()).toMatch(/^1(,0)+$/);
    }
  });
}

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

test('the pictures of life outside work are printed in dots', async ({ page }) => {
  await page.goto('/');
  const pictures = page.locator('#about .halftone');
  await expect(pictures).toHaveCount(4);
  await pictures.last().scrollIntoViewIfNeeded();
  await expect(page.locator('#about .halftone.dotted canvas')).toHaveCount(4);
  // Ink over the flat colour of the paper, once the dots have grown
  const ink = () =>
    pictures.first().locator('canvas').evaluate((canvas: HTMLCanvasElement) => {
      const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
      let dark = 0;
      for (let i = 0; i < data.length; i += 4) if (data[i]! + data[i + 1]! + data[i + 2]! < 250) dark += 4;
      return dark / data.length;
    });
  await expect.poll(ink).toBeGreaterThan(0.08);
});
