import { expect, test } from '@playwright/test';

test('airborne input must not start a second jump', async ({ page, baseURL }, info) => {
  const origin = new URL(baseURL!).origin;
  const pageErrors: string[] = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.route('**/*', route =>
    new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  const response = await page.goto('/?test=1');
  expect(response?.ok()).toBe(true);
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  await expect(page.locator('#accepted')).toHaveText('0');
  await page.keyboard.press('Space');
  await expect(page.locator('body')).toHaveAttribute('data-inputs', '1');
  const airborne = await page.evaluate(() => (window as any).gameRegressionStep(8));
  expect(airborne.accepted).toBe(1);
  expect(airborne.y).toBeLessThan(245);
  await page.keyboard.press('Space');
  await expect(page.locator('body')).toHaveAttribute('data-inputs', '2');
  const actual = Number(await page.locator('#accepted').innerText());
  if (!Number.isInteger(actual) || pageErrors.length) throw new Error('Invalid scene state: ' + pageErrors.join('; '));

  const passed = actual === 1;
  const observation = JSON.stringify({ expectedAcceptedJumps: 1, actualAcceptedJumps: actual, input: 'Space, 8 ticks airborne, Space' });
  await info.attach('browser-outcome', { body: await page.screenshot(), contentType: 'image/png' });
  info.annotations.push({
    type: passed ? 'bug-to-test:expected-match' : 'bug-to-test:expected-mismatch',
    description: observation,
  });
  expect(passed, 'Recorded browser outcome: ' + observation).toBe(true);
});
