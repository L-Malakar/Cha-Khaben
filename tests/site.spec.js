// Behaviour checks for the Cha Khaben landing page.
import { expect, test } from '@playwright/test';
import { clickScrolled, expectClosed, expectOpen, expectTopOfViewport, loadClean } from './helpers.js';

test.describe('page load', () => {
  test('renders cleanly with the expected content', async ({ page }) => {
    await loadClean(page);
    await expect(page).toHaveTitle(/Cha Khaben/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{50,}/);
    await expect(page.locator('.blend-card')).toHaveCount(3);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://l-malakar.github.io/Cha-Khaben/');
    await expect(page.locator('footer [data-year]')).toHaveText(String(new Date().getFullYear()));
  });

  test('every in-page link points at an existing element', async ({ page }) => {
    await loadClean(page);
    const targets = await page.$$eval('a[href^="#"]', (links) => links.map((link) => link.getAttribute('href').slice(1)));
    for (const id of targets) {
      expect(await page.locator(`#${id}`).count(), `anchor #${id} should exist`).toBe(1);
    }
  });

  test('scripts are loaded once and the decorative cursor appears on desktop only', async ({ page, isMobile }) => {
    await loadClean(page);
    const scripts = await page.$$eval('script[src]', (list) => list.map((s) => s.getAttribute('src')));
    expect(new Set(scripts).size, 'no script should be included twice').toBe(scripts.length);
    // 1 on desktop (fine pointer, motion allowed), 0 on the touch profile
    await expect(page.locator('.custom-cursor')).toHaveCount(isMobile ? 0 : 1);
  });
});

test.describe('hero & story motion', () => {
  test('headline dissolves as you scroll (smoke effect)', async ({ page }) => {
    test.skip(test.info().project.name === 'reduced-motion', 'reduced motion keeps a plain fade');
    await loadClean(page);
    await page.waitForTimeout(1200); // entrance animation
    const before = parseFloat(await page.$eval('#smokeHeading', (el) => getComputedStyle(el).opacity));
    expect(before).toBeGreaterThan(0.9);

    await page.evaluate(() => window.scrollTo({ top: window.innerHeight * 0.5, behavior: 'instant' }));
    await page.waitForTimeout(200);
    const after = parseFloat(await page.$eval('#smokeHeading', (el) => getComputedStyle(el).opacity));
    expect(after, 'opacity should follow the scroll').toBeLessThan(0.5);

    // the scale/skew part of the transform matrix proves the "smoke" vars applied
    const matrix = await page.$eval('#smokeHeading', (el) => getComputedStyle(el).transform);
    expect(matrix).toMatch(/^matrix\(1\.03\d*, 0, 0\.0\d+, 1\.03\d*, /);
  });

  test('the story advances frame by frame while scrolling', async ({ page }) => {
    await loadClean(page);
    const frame = () => page.$eval('#frameImg', (el) => el.getAttribute('src'));
    const first = await frame();
    expect(first).toMatch(/ezgif-frame-010\.jpg$/);

    const top = await page.$eval('#frameSection', (el) => el.getBoundingClientRect().top + window.scrollY);
    const height = await page.$eval('#frameSection', (el) => el.getBoundingClientRect().height);
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top + height * 0.5);
    await page.waitForTimeout(400);
    expect(await frame(), 'frame should change').not.toBe(first);

    const progress = await page.$eval('#frameProgress', (el) => Number(el.value));
    expect(progress).toBeGreaterThanOrEqual(35);
    expect(progress).toBeLessThanOrEqual(65);
    // the frame shown matches the progress shown (10 = first frame number)
    const shown = Number((await frame()).match(/frame-(\d+)\.jpg$/)[1]);
    expect(Math.abs(shown - (10 + Math.floor((progress / 100) * 151)))).toBeLessThanOrEqual(2);
    expect(await page.$eval('#frameTextTitle', (el) => el.textContent)).toMatch(/\S/);

    // the very end of the story shows the very last image
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top + height * 0.96);
    await page.waitForTimeout(400);
    expect(await frame()).toMatch(/ezgif-frame-160\.jpg$/);
  });

  test('all 151 story frames ship in the package and are fetched on load', async ({ page, request }) => {
    await loadClean(page);
    const frames = await page.evaluate(() => window.CHA_KHABEN_CONFIG.frames);
    const expected = Array.from({ length: frames.count }, (_, i) =>
      `${frames.path + String(frames.start + i).padStart(3, '0')}.${frames.ext}`);
    expect(expected.length).toBe(151);

    // frame batches start on the window "load" event, ten at a time every 50 ms
    await page.waitForLoadState('load');
    await page.waitForTimeout(1200);
    const fetched = new Set(await page.evaluate(() =>
      performance.getEntriesByType('resource').map((entry) => entry.name.split('/').pop()),
    ));
    const missing = expected.filter((url) => !fetched.has(url.split('/').pop()));
    expect(missing, 'every frame should be fetched up front').toEqual([]);

    for (const url of [expected[0], expected[75], expected[150]]) {
      expect((await request.get(url)).status(), url).toBe(200);
    }
  });
});

test.describe('navigation', () => {
  test('"Collection" scrolls to the blends section', async ({ page, isMobile }) => {
    test.skip(isMobile, 'mobile uses the menu sheet');
    await loadClean(page);
    await page.locator('.nav-link', { hasText: 'Collection' }).click();
    await expectTopOfViewport(page, '#blendsSection');
  });

  test('mobile menu opens, links scroll and close it, and hands over to Order', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'menu sheet is mobile-only');
    await loadClean(page);
    await page.locator('#menuToggle').click();
    await expectOpen(page, 'menuDialog');
    await expect(page.locator('#menuToggle')).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#menuDialog .menu-link')).toHaveCount(5);

    await page.locator('#menuDialog a[href="#blendsSection"]').click();
    await expectClosed(page, 'menuDialog');
    await expectTopOfViewport(page, '#blendsSection');

    await page.locator('#menuToggle').click();
    await expectOpen(page, 'menuDialog');
    await page.locator('#menuDialog button', { hasText: 'Order Now' }).click();
    await expectClosed(page, 'menuDialog');
    await expectOpen(page, 'orderDialog');
  });
});

test.describe('dialogs & forms', () => {
  test('Order dialog opens, traps Escape, and returns focus to its trigger', async ({ page }) => {
    await loadClean(page);
    const trigger = page.locator('button[data-open-dialog="orderDialog"].nav-link--accent');
    await trigger.click();
    await expectOpen(page, 'orderDialog');
    await expect(page.locator('html')).toHaveClass(/has-dialog/);

    await page.keyboard.press('Escape');
    await expectClosed(page, 'orderDialog');
    await expect(trigger).toBeFocused();
    await expect(page.locator('html')).not.toHaveClass(/has-dialog/);
  });

  test('clicking the dimmed area closes a dialog', async ({ page, isMobile }) => {
    await loadClean(page);
    if (isMobile) {
      await page.locator('#menuToggle').click();
      await expectOpen(page, 'menuDialog');
      await page.locator('#menuDialog button', { hasText: 'Brewing guide' }).click();
    } else {
      await page.locator('button[data-open-dialog="brewingDialog"]').first().click();
    }
    await expectOpen(page, 'brewingDialog');
    // a point just outside the panel is backdrop, not dialog content
    await page.mouse.click(2, 2);
    await expectClosed(page, 'brewingDialog');
  });

  test('"Order" on a blend card pre-selects that blend', async ({ page }) => {
    await loadClean(page);
    await clickScrolled(page.locator('button[data-blend="Midnight Oolong"]'));
    await expectOpen(page, 'orderDialog');
    await expect(page.locator('#orderBlend')).toHaveValue('Midnight Oolong');
  });

  test('order form validates, then shows the success state', async ({ page }) => {
    await loadClean(page);
    await page.locator('button[data-open-dialog="orderDialog"].nav-link--accent').click();
    await expectOpen(page, 'orderDialog');

    await page.locator('#orderForm button[type="submit"]').click();
    await expect(page.locator('#orderError')).toHaveText(/name/i);
    await expect(page.locator('#orderName')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#orderName')).toBeFocused();

    await page.fill('#orderName', 'Ari Tester');
    await page.fill('#orderEmail', 'not-an-email');
    await page.locator('#orderForm button[type="submit"]').click();
    await expect(page.locator('#orderError')).toHaveText(/valid email/i);

    await page.selectOption('#orderBlend', 'Masala Chai');
    await page.fill('#orderEmail', 'ari@example.com');
    await page.locator('#orderForm button[type="submit"]').click();
    await expect(page.locator('#orderSuccess')).toBeVisible({ timeout: 4000 });
    await expect(page.locator('#orderSuccess')).toHaveCount(1);
    await expect(page.locator('#orderSummary')).toContainText('Ari Tester');
    await expect(page.locator('#orderForm')).toBeHidden();

    await page.locator('#orderAgainBtn').click();
    await expect(page.locator('#orderForm')).toBeVisible();
    await expect(page.locator('#orderName')).toHaveValue('');
  });

  test('contact dialog opens and closes from the footer', async ({ page, isMobile }) => {
    test.skip(isMobile, 'footer Contact opens the same dialog; covered via menu on mobile');
    await loadClean(page);
    await clickScrolled(page.locator('footer button[data-open-dialog="contactDialog"]'));
    await expectOpen(page, 'contactDialog');
    await page.locator('#contactDialog [data-close-dialog]').click();
    await expectClosed(page, 'contactDialog');
  });

  test('privacy dialog opens', async ({ page, isMobile }) => {
    test.skip(isMobile, 'reachable from the desktop footer only');
    await loadClean(page);
    await clickScrolled(page.locator('footer button[data-open-dialog="privacyDialog"]'));
    await expectOpen(page, 'privacyDialog');
    await expect(page.locator('#privacyTitle')).toHaveText('Privacy Policy');
  });
});

test.describe('progressive enhancement', () => {
  test('without JavaScript the content is still readable', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/\bno-js\b/);
    const opacity = await page.$eval('.blend-card', (card) => getComputedStyle(card).opacity);
    expect(opacity, 'reveal elements must not stay hidden').toBe('1');
    // the first story image is plain markup, so it renders without a script
    await expect(page.locator('#frameImg')).toHaveAttribute('src', /ezgif-frame-010\.jpg$/);
    expect(await page.$eval('#frameImg', (img) => img.complete && img.naturalWidth)).toBe(640);
    await expect(page.locator('#frameImg')).toHaveCSS('object-fit', 'cover');
    await context.close();
  });
});

test.describe('static files', () => {
  test('404 page is served for unknown paths', async ({ page }) => {
    const response = await page.goto('/this-page-does-not-exist');
    expect(response?.status()).toBe(404);
    await expect(page.locator('h1')).toContainText('empty');
    await expect(page.locator('a')).toHaveAttribute('href', 'https://l-malakar.github.io/Cha-Khaben/');
  });

  test('robots, sitemap and manifest are valid and consistent', async ({ request }) => {
    const robots = await request.get('/robots.txt');
    expect(await robots.text()).toContain('Sitemap: https://l-malakar.github.io/Cha-Khaben/sitemap.xml');

    const sitemap = await request.get('/sitemap.xml');
    expect(await sitemap.text()).toMatch(/<loc>https:\/\/l-malakar\.github\.io\/Cha-Khaben\/<\/loc>/);

    const manifest = await (await request.get('/manifest.webmanifest')).json();
    expect(manifest.name).toContain('Cha Khaben');
    for (const icon of manifest.icons) {
      expect((await request.get(`/${icon.src}`)).status(), icon.src).toBe(200);
    }
  });

  test('every local asset referenced by the page resolves', async ({ page }) => {
    await loadClean(page);
    const urls = await page.$$eval('link[rel~="stylesheet"], link[rel="preload"], link[rel="manifest"], script[src]', (els) =>
      els.map((el) => el.getAttribute('href') || el.getAttribute('src')));
    for (const url of urls) {
      expect((await page.request.get(url)).status(), url).toBe(200);
    }
  });
});
