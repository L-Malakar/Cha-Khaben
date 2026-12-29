// Shared helpers for the Playwright checks.
import { expect } from '@playwright/test';

/** Load the page and assert it loaded cleanly (no JS errors, no 4xx/5xx). */
export async function loadClean(page) {
  const problems = [];
  page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') problems.push(`console: ${msg.text()}`);
  });
  page.on('response', (response) => {
    if (response.status() >= 400) problems.push(`HTTP ${response.status()} ${response.url()}`);
  });
  // Expected "failures": the email fallback navigates to mailto:, and the browser
  // may abort its first media request to re-request the video with a byte range.
  page.on('requestfailed', (request) => {
    const url = request.url();
    const reason = request.failure()?.errorText || '';
    const expected = url.startsWith('mailto:') || (reason.includes('ERR_ABORTED') && /\.mp4$/.test(url));
    if (!expected) problems.push(`failed: ${url} ${reason}`);
  });

  const response = await page.goto('/');
  expect(response?.status(), 'index.html must be served').toBe(200);
  await expect(page.locator('h1')).toBeVisible();
  expect(problems, 'page should load without errors').toEqual([]);
}

/** Click an element that is far down the page. Jumping there instantly first
 *  avoids racing the page's smooth-scrolling while Playwright aims the click. */
export async function clickScrolled(locator) {
  await locator.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await locator.click();
}

/** Wait for a <dialog> to finish opening or closing. */
export async function expectOpen(page, id) {
  await expect(page.locator(`#${id}`)).toHaveAttribute('open', '', { timeout: 3000 });
  await expect(page.locator(`#${id}`)).toHaveClass(/is-open/, { timeout: 3000 });
}

/** Assert that an element's top edge sits at the top of the viewport (post-scroll). */
export async function expectTopOfViewport(page, selector) {
  await expect
    .poll(() => page.$eval(selector, (el) => Math.abs(el.getBoundingClientRect().top)), { timeout: 4000 })
    .toBeLessThan(4);
}

export async function expectClosed(page, id) {
  await expect(page.locator(`#${id}`)).not.toHaveAttribute('open', '', { timeout: 3000 });
}
