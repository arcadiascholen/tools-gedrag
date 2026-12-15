import type { Page } from '@playwright/test';
import { test, expect } from './fixtures';

const endpoint = 'https://gedragapp-ai.gedragapp.workers.dev';
async function openComment(page: Page) {
  await page.goto('./');
  await page.getByRole('radio', { name: /^Respect / }).check();
  await page.getByRole('button', { name: 'Volgende', exact: true }).click();
  await page.getByRole('button', { name: 'Overslaan' }).click();
  await expect(page.getByText(/In de volgende stap maakt AI automatisch/)).toBeVisible();
  await page.getByRole('button', { name: 'Volgende', exact: true }).click();
}
async function authorize(page: Page) {
  await page.route(`${endpoint}/session`, route => route.fulfill({ json: { token: 'test-session' } }));
  await page.getByLabel('Proefcode', { exact: true }).fill('test-code');
  await page.getByRole('button', { name: 'AI-toegang openen' }).click();
}

test('automatische AI, heropenen, nieuwe keuzes, exact herstel, kopiëren en reset', async ({ page }) => {
  let count = 0;
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.route(`${endpoint}/generate`, route => { count++; return route.fulfill({ json: { text: `Je luistert respectvol. Voorstel ${count}.` } }); });
  await openComment(page);
  const field = page.getByRole('textbox', { name: 'Rapportcommentaar' });
  const local = await field.inputValue();
  expect(count).toBe(0);
  await authorize(page);
  await expect(field).toHaveValue('Je luistert respectvol. Voorstel 1.');
  await expect(page.getByRole('button', { name: 'Genereer met AI' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Vorige', exact: true }).click();
  await page.getByRole('button', { name: 'Volgende', exact: true }).click();
  await expect(field).toHaveValue('Je luistert respectvol. Voorstel 1.');
  expect(count).toBe(1);
  await page.getByRole('button', { name: 'Vorige', exact: true }).click();
  await page.getByLabel('Groeizin', { exact: true }).fill('Luister verder.');
  await page.getByRole('button', { name: 'Volgende', exact: true }).click();
  await expect(field).toHaveValue('Je luistert respectvol. Voorstel 2.');
  await page.getByRole('button', { name: 'Kopieer commentaar' }).click();
  await expect(page.getByText('Commentaar gekopieerd.', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Vorige versie herstellen' }).click();
  await expect(field).toHaveValue('Je luistert respectvol. Voorstel 1.');
  await expect(page.getByText('Commentaar gekopieerd.', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Kopieer commentaar' }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('Je luistert respectvol. Voorstel 1.');
  expect(count).toBe(2);
  await page.getByRole('button', { name: 'Volgende leerling' }).click();
  await page.getByRole('radio', { name: /^Respect / }).check();
  await page.getByRole('button', { name: 'Volgende', exact: true }).click();
  await page.getByRole('button', { name: 'Overslaan' }).click();
  await page.getByRole('button', { name: 'Volgende', exact: true }).click();
  await expect(field).toHaveValue('Je luistert respectvol. Voorstel 3.');
  await page.getByRole('button', { name: 'Vorige versie herstellen' }).click();
  await expect(field).toHaveValue(local);
  await page.reload();
  await page.getByRole('radio', { name: /^Respect / }).check();
  await page.getByRole('button', { name: 'Volgende', exact: true }).click();
  await page.getByRole('button', { name: 'Overslaan' }).click();
  await page.getByRole('button', { name: 'Volgende', exact: true }).click();
  await expect(page.getByLabel('Proefcode', { exact: true })).toHaveValue('');
  await expect(page.getByRole('button', { name: 'Vorige versie herstellen' })).toBeDisabled();
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
  expect(count).toBe(3);
});

test('eigen eindredactie vraagt expliciet voorstel en herstelt letterlijk', async ({ page }) => {
  const requests: Record<string, unknown>[] = [];
  await page.route(`${endpoint}/generate`, route => { requests.push(route.request().postDataJSON()); return route.fulfill({ json: { text: `Nieuw AI-voorstel ${requests.length}.` } }); });
  await openComment(page); await authorize(page);
  const field = page.getByLabel('Rapportcommentaar', { exact: true });
  await expect(field).toHaveValue('Nieuw AI-voorstel 1.');
  const own = '  Mijn eigen tekst.\nTweede regel.  ';
  await field.fill(own);
  await page.getByRole('button', { name: 'Vorige', exact: true }).click();
  await page.getByLabel('Groeizin', { exact: true }).fill('Een aangepaste groei.');
  await page.getByRole('button', { name: 'Volgende', exact: true }).click();
  await expect(field).toHaveValue(own);
  expect(requests).toHaveLength(1);
  await page.getByRole('button', { name: 'Nieuw voorstel bekijken' }).click();
  await expect(page.getByRole('heading', { name: 'Nieuw voorstel', exact: true })).toBeVisible();
  await expect(field).toHaveValue(own);
  expect(requests[1]).toMatchObject({ operation: 'rewrite', currentText: own, growth: 'Een aangepaste groei.' });
  await page.getByRole('button', { name: 'Nieuw voorstel overnemen' }).click();
  await expect(field).toHaveValue('Nieuw AI-voorstel 2.');
  await page.getByRole('button', { name: 'Vorige versie herstellen' }).click();
  await expect(field).toHaveValue(own);
  await page.getByRole('button', { name: 'Eigen tekst behouden' }).click();
  await page.getByRole('button', { name: 'Vorige', exact: true }).click();
  await page.getByRole('button', { name: 'Volgende', exact: true }).click();
  expect(requests).toHaveLength(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: `test-results/ai-eindredactie-${test.info().project.name}.png`, fullPage: true });
});

for (const error of ['provider', 'timeout', 'limit', 'unauthorized']) test(`${error}: lokaal blijft bruikbaar zonder automatische herhaling`, async ({ page }) => {
  let count = 0;
  await page.route(`${endpoint}/generate`, route => { count++; return route.fulfill(count === 1 ? { status: error === 'unauthorized' ? 401 : 503, json: { error } } : { json: { text: 'Geslaagd na bewuste nieuwe poging.' } }); });
  await openComment(page);
  const field = page.getByLabel('Rapportcommentaar', { exact: true });
  const local = await field.inputValue();
  await authorize(page);
  await expect(page.getByRole('button', { name: 'Opnieuw proberen' })).toBeVisible();
  await expect(field).toHaveValue(local);
  await page.getByRole('button', { name: 'Vorige', exact: true }).click();
  await page.getByRole('button', { name: 'Volgende', exact: true }).click();
  expect(count).toBe(1);
  if (error === 'unauthorized') await authorize(page);
  else await page.getByRole('button', { name: 'Opnieuw proberen' }).dblclick();
  await expect(field).toHaveValue('Geslaagd na bewuste nieuwe poging.');
  expect(count).toBe(2);
});

test('typen tijdens laden negeert het late antwoord', async ({ page }) => {
  let finish!: () => void;
  let count = 0;
  await page.route(`${endpoint}/generate`, async route => { count++; await new Promise<void>(resolve => { finish = resolve; }); await route.fulfill({ json: { text: 'Dit oude antwoord mag niet worden toegepast.' } }).catch(() => {}); });
  await openComment(page); await authorize(page);
  await expect(page.getByText(/AI schrijft je commentaar/)).toBeVisible();
  const field = page.getByLabel('Rapportcommentaar', { exact: true });
  await field.fill('Mijn nieuwe tekst.');
  finish();
  await expect(field).toHaveValue('Mijn nieuwe tekst.');
  await page.getByRole('button', { name: 'Vorige', exact: true }).click();
  await page.getByRole('button', { name: 'Volgende', exact: true }).click();
  await expect(field).toHaveValue('Mijn nieuwe tekst.');
  expect(count).toBe(1);
});

for (const action of ['terug', 'keuzes', 'reset']) test(`laat antwoord na ${action} wordt genegeerd`, async ({ page }) => {
  let finish!: () => void;
  let count = 0;
  await page.route(`${endpoint}/generate`, async route => { count++; await new Promise<void>(resolve => { finish = resolve; }); await route.fulfill({ json: { text: 'Achterhaalde tekst.' } }).catch(() => {}); });
  await openComment(page); await authorize(page);
  await expect(page.getByText(/AI schrijft je commentaar/)).toBeVisible();
  const field = page.getByLabel('Rapportcommentaar', { exact: true });
  const original = await field.inputValue();
  if (action === 'reset') {
    await page.getByRole('button', { name: 'Volgende leerling' }).click();
    await page.getByRole('button', { name: 'Alles wissen' }).click();
  } else {
    await page.getByRole('button', { name: 'Vorige', exact: true }).click();
    if (action === 'keuzes') await page.getByLabel('Groeizin', { exact: true }).fill('Nieuwe groei.');
  }
  finish();
  await expect(page.getByRole('heading', { name: action === 'reset' ? 'Basis' : 'Groei', exact: true })).toBeVisible();
  await expect(page.getByText('Achterhaalde tekst.', { exact: true })).toHaveCount(0);
  if (action === 'terug') {
    await page.getByRole('button', { name: 'Volgende', exact: true }).click();
    await expect(field).toHaveValue(original);
    await expect(page.getByRole('button', { name: 'Opnieuw proberen' })).toBeVisible();
  }
  expect(count).toBe(1);
});

test('onjuiste proefcode geeft geen generatie en botcontrole kan opnieuw laden', async ({ page }) => {
  let generations = 0;
  await page.route(`${endpoint}/generate`, route => { generations++; return route.fulfill({ json: { text: 'Onverwacht.' } }); });
  await page.route(`${endpoint}/session`, route => route.fulfill({ status: 401, json: { error: 'unauthorized' } }));
  await openComment(page);
  await page.getByLabel('Proefcode', { exact: true }).fill('onjuiste-code');
  await page.getByRole('button', { name: 'AI-toegang openen' }).click();
  await expect(page.getByText(/De proefcode of botcontrole is niet geldig/)).toBeVisible();
  expect(generations).toBe(0);
  await page.getByRole('button', { name: 'Botcontrole opnieuw laden' }).click();
  await authorize(page);
  await expect(page.getByLabel('Rapportcommentaar', { exact: true })).toHaveValue('Onverwacht.');
  expect(generations).toBe(1);
});

test('onbereikbare botcontrole laat lokale tekst bewerken en kopiëren', async ({ page }) => {
  await page.route('https://challenges.cloudflare.com/turnstile/v0/api.js**', route => route.abort());
  await openComment(page);
  await expect(page.getByText(/De botcontrole kon niet laden/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'AI-toegang openen' })).toBeDisabled();
  await page.getByLabel('Rapportcommentaar', { exact: true }).fill('Eigen lokale tekst.');
  await expect(page.getByRole('button', { name: 'Kopieer commentaar' })).toBeEnabled();
});
