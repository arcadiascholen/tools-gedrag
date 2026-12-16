import { test as base, expect, type Page } from '@playwright/test';

export const AI_TEXT = 'Samenwerken met verschillende klasgenoten gaat je vlot af. Je actieve bijdrage tijdens de lessen blijft nog beperkt. Probeer tijdens elke les actief mee te werken aan de opdrachten.';
export async function unlock(page: Page) {
  await page.getByLabel('Toegangscode', { exact: true }).fill('test-access');
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Basis', exact: true })).toBeVisible();
}
export async function openApp(page: Page) { await page.goto('./'); await unlock(page); }

// Every regular browser test stays independent of external accounts and billing.
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.route('https://challenges.cloudflare.com/turnstile/v0/api.js**', route => route.fulfill({ contentType: 'application/javascript', body: `window.turnstile = { render: function(el, options) { queueMicrotask(function() { options.callback('test-verification'); }); return 'test-widget'; }, remove: function() {}, reset: function() {} };` }));
    await page.route('https://gedragapp-ai.gedragapp.workers.dev/**', route => route.fulfill({ json: route.request().url().endsWith('/session') ? { token: 'test-session' } : { text: AI_TEXT } }));
    await use(page);
  },
});
export { expect };
