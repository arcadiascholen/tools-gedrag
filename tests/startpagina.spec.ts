import { test, expect } from '@playwright/test';

test('startpagina werkt met geladen assets, zonder fouten of opslag', async ({ page }) => {
  const errors: string[] = [];
  page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Feedback die helpt groeien.' })).toBeVisible();
  await expect(page.getByRole('listitem')).toHaveCount(4);
  const logo = page.getByRole('img', { name: 'Arcadia scholen' }).first();
  await expect(logo).toBeVisible();
  await expect.poll(() => logo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await page.getByRole('link', { name: /Ontdek de vier stappen/ }).click();
  await expect(page).toHaveURL(/#werkwijze$/);
  await expect(page.getByRole('heading', { name: 'In vier stappen naar je commentaar' })).toBeInViewport();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'In vier stappen naar je commentaar' })).toBeInViewport();
  await expect(page).toHaveURL(/\/tools-gedrag\/#werkwijze$/);
  expect(await page.evaluate(async () => {
    const fonts = await document.fonts.load('16px Figtree', 'Feedback');
    return fonts.length > 0 && fonts.every(font => font.status === 'loaded');
  })).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
  expect(errors).toEqual([]);
  await page.screenshot({ path: `test-results/startpagina-${test.info().project.name}.png`, fullPage: true });
});
