import { test as base, expect } from '@playwright/test';

// Every regular browser test stays independent of external accounts and billing.
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.route('https://challenges.cloudflare.com/turnstile/v0/api.js**', route => route.fulfill({ contentType: 'application/javascript', body: `window.turnstile = { render: function(el, options) { queueMicrotask(function() { options.callback('test-verification'); }); return 'test-widget'; }, remove: function() {}, reset: function() {} };` }));
    await page.route('https://gedragapp-ai.gedragapp.workers.dev/**', route => route.fulfill({ status: 503, json: { error: 'unavailable' } }));
    await use(page);
  },
});
export { expect };
