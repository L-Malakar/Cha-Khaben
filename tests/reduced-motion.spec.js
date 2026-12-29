// Visitors who ask for less motion ("Reduce motion" in the OS settings) get a
// calm page: no cursor, steam or parallax effects, content visible immediately.
// The hero film and the scroll story are content and stay.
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

test('the pairings banner stays still and the steep timer still works', async ({ page }) => {
  await page.locator('#samplerBand').evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForTimeout(300);
  expect(await page.$eval('.photo-band-img', (img) => getComputedStyle(img).transform), 'no parallax drift').toBe('none');

  await page.locator('#timerSection').evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(page.locator('.timer-steam')).toBeHidden();
  await page.locator('#timerStart').click();
  await expect(page.locator('#timerTime')).toHaveText('4:29', { timeout: 4000 });
  await page.locator('#timerReset').click();
  await expect(page.locator('#timerTime')).toHaveText('4:30');
});
