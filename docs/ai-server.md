# AI-server: installatie en verificatie

## Stand van uitvoering (#10)
Servercode, asynchrone clientadapter, lokale Cloudflare-tests en een deploymentworkflow zijn voorbereid. De huidige schermen gebruiken alleen de lokale generator; de AI-knop volgt in #11. Karolien heeft op 15 december 2026 een Cloudflare-account gekoppeld. De server is met `AI_ENABLED=false` gepubliceerd op `https://gedragapp-ai.gedragapp.workers.dev` (versie `3d783caa-3c87-4045-a107-cb59ad745101`). Er is geen betaalde OpenAI-aanvraag gedaan. OpenAI-project/facturatie, Turnstile en servergeheimen moeten nog worden ingesteld. Een echte modelaanroep en inhoudelijke beoordeling van echte uitvoer ontbreken nog; issue #10 blijft open. De eerste publieke controle gaf direct na het aanmaken van het workers.dev-adres een TLS-fout; bereikbaarheid moet na propagatie opnieuw worden bevestigd.

## Accounts en configuratie
1. Maak een gratis [Cloudflare-account](https://dash.cloudflare.com/sign-up) en een persoonlijk [OpenAI API-project](https://platform.openai.com/) met facturatie aan. Stel de afgesproken limieten uit `ai-keuzes.md` in. Een ChatGPT-abonnement betaalt geen API-aanvragen. Deel geen sleutels in chat of GitHub.
2. Meld in de eigen terminal aan met `npx wrangler login`. Blijf op Workers Free. Maak een Turnstile-widget voor `arcadiascholen.github.io`; de frontend gebruikt later actie `gedragapp-login`.
3. Genereer een willekeurige proefcode (bij voorkeur minstens 24 tekens) en een afzonderlijk willekeurig tokengeheim (minstens 32 tekens). Sla alleen de SHA-256-hash van de proefcode op als `ACCESS_CODE_HASH`. De code is voor de kleine proefgroep, geen individuele accounts.
4. Stel servergeheimen interactief in, nooit als commandoargument of in deze documentatie:

```sh
npx wrangler secret put OPENAI_API_KEY
npx wrangler secret put TURNSTILE_SECRET
npx wrangler secret put ACCESS_CODE_HASH
npx wrangler secret put TOKEN_SECRET
```

5. Publiceer met `npm run worker:deploy`. De bronconfiguratie `wrangler.jsonc` houdt AI standaard uit (`AI_ENABLED=false`). Activeer pas na volledige configuratie en een gecontroleerde proef; leg die wijziging in de bronconfiguratie vast. Reguliere deployment mag geen dashboardinstelling ongemerkt terugzetten.
6. Alternatief: stel GitHub Environment `ai-proef` in met main als enige deploymentbranch en beperkte secrets `CLOUDFLARE_API_TOKEN` en `CLOUDFLARE_ACCOUNT_ID`. Start ‘AI-server publiceren’ handmatig op main. Provider-/toegangsgeheimen blijven Cloudflare-secrets. Pull requests krijgen geen deploymentgeheimen.
7. Controleer echte Turnstile, code, sessietoken en één generatie met fictieve observaties. Beoordeel daarna `coachende-voorbeeldset.md`, inclusief toon en lengte. Leg de echte resultaten vast in #10. Stubtests bewijzen geen modelkwaliteit.

Lokale geheimen uitsluitend in `.dev.vars` (genegeerd door Git); `.dev.vars.example` bevat lege waarden. Endpoint-URL en Turnstile-sitekey mogen later publiek in de frontend, API- en deploymenttokens nooit.

## Lokale controles
Node.js 24 en npm; in de projectmap:

```sh
npm ci
npm run typecheck
npm run typecheck:server
npm test
npm run worker:build
npm run test:server
npm run test:e2e
```

`worker:build` is uitsluitend een lokale dry-run. `test:server` veronderstelt die bundel en gebruikt de echte lokale Worker-/SQLite-runtime met gesimuleerde externe diensten, zonder API-kosten. `worker:dev` start lokaal. Zonder volledige configuratie weigert de server alle AI-aanvragen. De bestaande app blijft ongewijzigd bruikbaar.

## Contract voor #11–#13
- `createAiClient(endpoint)` schrijft niets naar opslag en start niet automatisch. De toekomstige UI bewaart token en tekstversies uitsluitend in React-geheugen en negeert achterhaalde antwoorden.
- `POST /session`: `{ code, turnstileToken }`; na controle volgt een ondertekend token voor één uur.
- `POST /generate`: Bearer-token met `AiRequest` uit `src/ai-contract.ts`. De server haalt bouwsteentekst zelf op via ID's. Geen vrije systeeminstructies of client-modelkeuze. Bij herschrijven is `currentText` verplicht; toon, lengte en optioneel `referenceWords` volgen de gedeelde contracten.
- Uitvoer `{ text }` is gewone tekst in één alinea. Behoud de lokale inhoudswaarschuwingen en eindredactie. Render nooit HTML uit AI-uitvoer.
- Foutcodes: `invalid_input`, `unauthorized`, `unavailable`, `limit`, `timeout`, `provider`. Geen ruwe providerfouten. De UI houdt bij fouten de tekst intact en biedt de lokale terugval.

## Kosten, bescherming en bewaring
Origincontrole én proefcode/token; Turnstile controleert hostname en actie. CORS alleen is geen beveiliging. Minuutlimieten gebruiken dagelijks HMAC-gehashte netwerkidentificatie alleen in tijdelijk objectgeheugen. Een herstart kan deze aanvullende limiter resetten; de persistente globale limieten blijven gelden.

De globale SQLite-bewaker reserveert atomair elke poging: hoogstens 5.000 per maand, 500 per dag UTC en vier actieve leases. Eén poging reserveert conservatief 0,001 USD, ook bij fouten. Leases vervallen na 60 seconden; bekende voltooide aanvragen geven die eerder vrij. Lokale abort garandeert niet dat providerwerk onmiddellijk stopt; onzekere reserveringen worden niet terugbetaald.

De officiële `/v1/responses/input_tokens`-route telt de identieke volledige modelinvoer. Alleen een geldige telling van maximaal 2.000 tokens staat generatie toe: `gpt-6-luna`, Standard, `store:false`, `reasoning.effort:none`, maximaal 1.000 uitvoertokens. Beide providerstappen delen 25 seconden. Geen streaming, tools, gesprekken, automatische retries of dure fallback. Ontbrekende ondersteuning voor de telling blokkeert generatie; die moet bij de echte aansluiting worden bevestigd.

Geen feedbackinhoud, bouwsteenkeuzes of geheimen in opslag/caches/logs. De database bevat uitsluitend periodetellers en tijdelijke lease-ID's; alarmen ruimen verstreken records op. Cloudflare biedt daarnaast platformherstel/back-ups (PITR tot 30 dagen): logisch verwijderen van technische records is geen garantie op onmiddellijke verwijdering uit die back-ups. Netwerkhashes gaan niet naar de database. Turnstile ontvangt geen feedbacktekst.

## Officiële referenties
- [OpenAI invoertelling](https://developers.openai.com/api/reference/resources/responses/subresources/input_tokens/methods/count)
- [GPT-6 Luna](https://developers.openai.com/api/docs/models/gpt-6-luna)
- [Cloudflare-configuratie](https://developers.cloudflare.com/workers/wrangler/configuration/)
- [Durable Object-opslag en PITR](https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/)
- [Turnstile-servervalidatie](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)
