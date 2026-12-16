# AI-server: installatie en verificatie

**Actuele status — 16 december 2026:** echte proefcode-/Turnstiletoegang en echte generatie vanuit de publieke app zijn bevestigd. De schrijfopdracht is inhoudelijk opnieuw beoordeeld; zie `ai-evaluatie.md`. In de eenvoudige POC staat toegang vóór de vier stappen en toont stap 4 alleen het AI-resultaat met Kopiëren, Vorige en Volgende leerling. Eerdere beschrijvingen van herstelbediening en nog te verifiëren widgetflow hieronder betreffen de vorige versie.

## Stand van uitvoering (#10)
De server is op 15 december 2026 geconfigureerd en geactiveerd op `https://gedragapp-ai.gedragapp.workers.dev`. OpenAI-project/facturatie en alle vier servergeheimen zijn ingesteld; de API-sleutel is niet uitgelezen. Turnstile is aangemaakt voor `arcadiascholen.github.io`, publieke sitekey `0x4AAAAAAGwfb_GpE9zMXcrZ`. HTTPS en echte begrensde aanvragen met uitsluitend fictieve observaties zijn bevestigd. #11 sluit stap 4 aan met automatische generatie, proefcode, widget en versieherstel. De servergeneratietest gebruikte een kortlevend door de beheerder ondertekend token. Reguliere browsercontroles gebruiken stubs; de echte widget-gebruikersflow moet na publicatie afzonderlijk worden bevestigd.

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

5. Publiceer met `npm run worker:deploy`. De huidige bronconfiguratie `wrangler.jsonc` bevat `AI_ENABLED=true` voor de geconfigureerde proefserver. Zet dit op `false` om AI uit te schakelen, of bij een nieuwe installatie vóór configuratie. Zonder volledige geheimen faalt de server ook gesloten. Reguliere deployment gebruikt deze bronconfiguratie en mag geen dashboardinstelling ongemerkt terugzetten.
6. Alternatief: stel GitHub Environment `ai-proef` in met main als enige deploymentbranch en beperkte secrets `CLOUDFLARE_API_TOKEN` en `CLOUDFLARE_ACCOUNT_ID`. Start ‘AI-server publiceren’ handmatig op main. Provider-/toegangsgeheimen blijven Cloudflare-secrets. Pull requests krijgen geen deploymentgeheimen.
7. De echte servergeneratie en voorbeeldset zijn beoordeeld; zie `ai-evaluatie.md`, inclusief de herbeoordeling van 16 december. De echte proefcode-/Turnstileflow is doorlopen. Stubtests bewijzen geen modelkwaliteit en de kleine gecontroleerde set garandeert geen foutloze toekomstige uitvoer.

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
- `createAiClient(endpoint)` schrijft niets naar opslag en start niet zelfstandig. Stap 4 gebruikt `CommentSession` via `useAiComment`: automatische generatie per inhoud na toegang, geen automatische retries, beschermd handwerk en exact herstel. Token en tekstversies bestaan uitsluitend in paginageheugen. Achterhaalde antwoorden worden genegeerd; de browser stopt wachten uiterlijk na 30 seconden (server maximaal 25 seconden). `AiAccess` laadt de officiële Turnstile-widget en vraagt `/session` aan. Reguliere browsertests simuleren widget en server.
- `POST /session`: `{ code, turnstileToken }`; na controle volgt een ondertekend token voor één uur.
- `POST /generate`: Bearer-token met `AiRequest` uit `src/ai-contract.ts`. De server haalt bouwsteentekst zelf op via ID's. Geen vrije systeeminstructies of client-modelkeuze. Bij herschrijven is `currentText` verplicht; toon, lengte en optioneel `referenceWords` volgen de gedeelde contracten.
- Uitvoer `{ text }` is gewone tekst in één alinea. Behoud de lokale inhoudswaarschuwingen en eindredactie. Render nooit HTML uit AI-uitvoer.
- Foutcodes: `invalid_input`, `unauthorized`, `unavailable`, `limit`, `timeout`, `provider`. Geen ruwe providerfouten. De UI houdt bestaande tekst intact en biedt Opnieuw proberen, zonder lokale samenvoegtekst als resultaat. De toegang staat vóór de vier stappen.

## Kosten, bescherming en bewaring
Origincontrole én proefcode/token; Turnstile controleert hostname en actie. CORS alleen is geen beveiliging. Minuutlimieten gebruiken dagelijks HMAC-gehashte netwerkidentificatie alleen in tijdelijk objectgeheugen. Een herstart kan deze aanvullende limiter resetten; de persistente globale limieten blijven gelden.

De globale SQLite-bewaker reserveert atomair elke poging: hoogstens 5.000 per maand, 500 per dag UTC en vier actieve leases. Eén poging reserveert conservatief 0,001 USD, ook bij fouten. Leases vervallen na 60 seconden; bekende voltooide aanvragen geven die eerder vrij. Lokale abort garandeert niet dat providerwerk onmiddellijk stopt; onzekere reserveringen worden niet terugbetaald.

De officiële `/v1/responses/input_tokens`-route telt de identieke volledige modelinvoer. Alleen een geldige telling van maximaal 2.000 tokens staat generatie toe: `gpt-6-luna`, Standard, `store:false`, `reasoning.effort:none`, maximaal 1.000 uitvoertokens. Beide providerstappen delen 25 seconden. Geen streaming, tools, gesprekken, automatische retries of dure fallback. Ontbrekende ondersteuning voor de telling blokkeert generatie; die moet bij de echte aansluiting worden bevestigd.

De echte invoertelling en generatie zijn bevestigd. De POC-opdracht laat bronnen natuurlijk herformuleren, met behoud van betekenis, nuance en frequentie. Letterlijke matching van voorbeeld/groeizin en het aanplakken van een vaste opening zijn verwijderd: die maakten de tekst te stijf. De hele alinea komt van AI. Beperkte controles weigeren herkenbaar nieuw advies bij lege groei en ongefundeerde oorzaak-gevolgmarkeringen. Zij zijn geen volledige semantische verificatie; echte schrijfproeven en eindredactie blijven nodig. Bij geweigerde uitvoer volgt geen automatische betaalde herhaling.

Geen feedbackinhoud, bouwsteenkeuzes of geheimen in opslag/caches/logs. De database bevat uitsluitend periodetellers en tijdelijke lease-ID's; alarmen ruimen verstreken records op. Cloudflare biedt daarnaast platformherstel/back-ups (PITR tot 30 dagen): logisch verwijderen van technische records is geen garantie op onmiddellijke verwijdering uit die back-ups. Netwerkhashes gaan niet naar de database. Turnstile ontvangt geen feedbacktekst.

## Officiële referenties
- [OpenAI invoertelling](https://developers.openai.com/api/reference/resources/responses/subresources/input_tokens/methods/count)
- [GPT-6 Luna](https://developers.openai.com/api/docs/models/gpt-6-luna)
- [Cloudflare-configuratie](https://developers.cloudflare.com/workers/wrangler/configuration/)
- [Durable Object-opslag en PITR](https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/)
- [Turnstile-servervalidatie](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)
