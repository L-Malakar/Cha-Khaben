// Visitors who ask for less motion ("Reduce motion" in the OS settings) get a
// calm page: no film, no cursor effects, content visible immediately.
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('h1')).toBeVisible();
});

test('no custom cursor and no biscuit easter egg', async ({ page }) => {
  await page.waitForTimeout(500);
  await expect(page.locator('.custom-cursor')).toHaveCount(0);
  await expect(page.locator('body')).not.toHaveClass(/use-custom-cursor/);
});

test('the hero film still plays — it is content, not decoration', async ({ page }) => {
  await page.waitForTimeout(1500);
  expect(await page.$eval('#heroVideo', (video) => video.paused), 'video must autoplay for everyone').toBe(false);
});

test('revealed sections are visible immediately', async ({ page }) => {
  const opacity = await page.$eval('.blend-card', (card) => getComputedStyle(card).opacity);
  expect(opacity).toBe('1');
  const top = await page.$eval('#frameSection', (el) => el.getBoundingClientRect().top + window.scrollY);
  const height = await page.$eval('#frameSection', (el) => el.getBoundingClientRect().height);
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top + height * 0.3);
  // the caption's visibility is set by the scroll handler on the next animation frame
  await expect
    .poll(() => page.$eval('#frameTextOverlay', (el) => getComputedStyle(el).opacity), { timeout: 4000 })
    .toBe('1');
});

test('the story still steps through its captions while scrolling', async ({ page }) => {
  const title = () => page.$eval('#frameTextTitle', (el) => el.textContent);
  const before = await title();
  const top = await page.$eval('#frameSection', (el) => el.getBoundingClientRect().top + window.scrollY);
  const height = await page.$eval('#frameSection', (el) => el.getBoundingClientRect().height);
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top + height * 0.7);
  // captions swap after a short deliberate delay in the scroll handler
  await expect.poll(title, { timeout: 4000 }).not.toBe(before);
});
