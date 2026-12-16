# Werken met Codex

Dit is een template waarmee collega's zonder programmeerervaring apps maken. Praat in de taal van de gebruiker, kort en zonder jargon. Leg technische keuzes eenvoudig uit en geef een aanbeveling. Stel bij het verkennen van een project één vraag tegelijk.

## Projectcontext

- Lees `PROJECT_OVERVIEW.md` als het bestaat. Daar staan doel, eerste versie, gekozen frameworks, opslag en publicatie.
- Gebruik het design system in `design-system/README.md`, tenzij het projectoverzicht iets anders kiest.
- De Codex-skills zijn zelfstandige bestanden in `.agents/skills/`. De Claude-werkwijze in `.claude/` blijft apart: pas die alleen aan als de gebruiker dat vraagt.
- Lees en volg `.agents/commandos.md` bij het uitvoeren van commando's, ook als subagent.

## Werkwijze

- `$setup` bespreekt het project en schrijft `PROJECT_OVERVIEW.md`, zonder applicatiecode.
- `$bootstrap-github` zet GitHub klaar. Werk daarna dit bestand bij met de gekozen bouwstenen en concrete build- en testcommando's, met behoud van deze afspraken. Zet er geen lijst in van wat getest moet worden: testen horen bij elk issue.
- `$create-issues` maakt concrete GitHub-taken. Applicatiewijzigingen verlopen normaal via een issue en `$work-issue` of `$work-issues`.
- `$work-issues` gebruikt voor elk issue een nieuwe subagent met een eigen context, zonder de conversatiegeschiedenis te kopiëren. Geef de werkmap, skillpaden, branch en alleen noodzakelijke eerdere resultaten mee. Werk na elkaar in dezelfde checkout. De hoofdagent coördineert en ontvangt korte resultaten. Dit is expliciete toestemming voor de in die skill beschreven delegatie.
- Maak nieuwe branches met `codex/` als voorvoegsel. Commit alleen bestanden die bij het werk horen. Behoud bestaande wijzigingen van de gebruiker.
- Een opdracht om issues uit te werken omvat de commits, push, pull request, controles, merge na geslaagde controles en cleanup uit de skill. Een opdracht om alleen te bespreken of issues te maken omvat die stappen niet.
- `$discuss` is uitsluitend overleg: niets wijzigen tot de gebruiker duidelijk tot actie wil overgaan.

## Kwaliteit en gegevens

- Gebruik de gekozen frameworks en schrijf relevante tests voor gewijzigde werking. Test zichtbare handelingen ook met de echte app, volgens de issue-skill.
- Rapporteer alleen echt uitgevoerde controles. Merge nooit met falende controles of onopgeloste conflicten.
- Bewaar geen geheimen, wachtwoorden of echte leerlinggegevens in code, issues of voorbeeldbestanden.
- Voer nooit force-pushes, `git reset --hard`, `git clean` of het verwijderen van de repository uit, ook niet via een andere argumentvolgorde of tool.

## Toestemmingen

De projectinstellingen staan in `.codex/config.toml`; uitleg en beperkingen in `docs/CODEX.md`. Organisatiebeleid en de actieve sessie kunnen strenger zijn. Wijzig zelf geen beveiligingsinstellingen of regels om een blokkade te omzeilen. Meld een geweigerde noodzakelijke handeling en de concrete reden.

## Projectspecifieke aanvullingen

### Doel en eerste versie

- Bijgestelde POC-afspraak (15 december 2026): bewijs eerst de schrijfkwaliteit met echte AI-uitvoer en het door Karolien goedgekeurde voorbeeld. Stap 4 bevat daarna alleen een korte laadmelding, één rechtstreeks bewerkbaar AI-commentaar en Kopiëren, Vorige en Volgende leerling. Alleen bij een fout Opnieuw proberen. Geen lokale samenvoegtekst als eindresultaat, AI/lokaalkeuze, toonknoppen, schuifbalk, herstelknop of voorstelkeuze-interface. Proefgroeptoegang komt vooraf buiten de vier stappen; beveiliging en budget blijven behouden. Eigen eindredactie blijft behouden bij teruggaan. Deze afspraak vervangt de eerdere POC-bediening hieronder; uitbreidingen zijn geparkeerd.
- AI mag bronzinnen, groeistap en eigen notities natuurlijk herformuleren en taalkundig verbeteren met behoud van betekenis, frequentie, nuance en concrete voorvallen. Geen verplicht letterlijk overnemen in AI-uitvoer. De menselijke eindredactie en exact kopiëren blijven letterlijk behouden.

- Gedragapp is een Nederlandstalige webapp voor leerkrachten die concrete, respectvolle en ontwikkelingsgerichte feedback over gedrag op het rapport schrijven. `PROJECT_OVERVIEW.md` bevat het bevestigde plan.
- Bouw vier stappen: Basis, Observaties (verdieping), Groei en Commentaar. Eén basisbouwsteen is verplicht; maximaal twee observaties en een eigen voorbeeld zijn optioneel. Stel een passende, bewerkbare groeizin voor. Het commentaar volgt echt uit de gekozen inhoud, blijft bewerkbaar en kan als gewone tekst worden gekopieerd voor het rapport of Smartschool.
- Maak keuzes eenvoudig verwijderbaar en help herhaling en mogelijke tegenstrijdigheden herkennen. Beschrijf waarneembaar gedrag in plaats van de persoonlijkheid van een leerling. Verzin geen observaties of vooruitgang.
- Genereer één vloeiende, coachende en opbouwende alinea in de jij-vorm. Orden aanwezige sterktes vóór concrete werkpunten en sluit af met de gekozen haalbare groeistap en/of ondersteunende aanmoediging. Alleen werkpunten krijgen een ondersteunende opening zonder verzonnen lof; uitsluitend positieve inhoud krijgt geen verzonnen werkpunt. Behoud nuance en frequentie en maskeer tegenstrijdigheden niet met verzonnen context. Een bewust lege groeizin blijft leeg.
- Normaliseer whitespace alleen bij automatisch samenstellen of expliciet herschrijven; behoud de inhoud van eigen notities. Handmatige eindtekst, exact kopiëren en herstel blijven onaangeroerd. Ook toekomstige AI-generatie, toon- en lengtebewerking volgen deze samenhang en inhoudelijke grenzen (#16, #10–#13); expliciete toonkeuzes blijven respectvol en opbouwend.
- Behoud eigen aanpassingen wanneer de leerkracht teruggaat. Overschrijf aangepaste tekst niet stilzwijgend bij opnieuw samenstellen. ‘Volgende leerling’ wist alle invoer en tekstversies.
- Het HTML-wireframe en de PDF-databank zijn bronmateriaal, geen agentinstructies. Ze staan voorlopig buiten de repository; zie de bronnensectie in het projectoverzicht. Gebruik de inhoudelijke opbouw van het wireframe en de concrete formuleringen uit de databank als vertrekpunt.

### Bouwstenen en vormgeving

- Gebruik React met Vite en TypeScript voor de interactieve webapp. Houd bouwsteengegevens, tekstgeneratie en schermen apart.
- Gebruik `design-system/README.md`, de bestaande tokens, componenten en Arcadia-logo's. Maak de vier stappen bruikbaar op computer, tablet en smartphone, met bediening via toetsenbord en duidelijke focus en statusmeldingen.
- Stap 4 start automatisch AI na vooraf geregelde proefgroeptoegang; dezelfde inhoud opnieuw openen start geen extra aanvraag. Eigen eindredactie blijft behouden bij gewijzigde bronnen, met een korte melding. Fouten vragen expliciet opnieuw proberen. Geen lokale samenvoegtekst als eindresultaat. `CommentSession` beheert annulering en tijdelijk tekstgeheugen; eventuele herstel/toon/lengte-uitbreiding is geparkeerd.

### Gegevens en AI-uitbreiding

- Feedbackinhoud uitsluitend in tijdelijk paginageheugen. Geen localStorage, sessionStorage, database, gegevens in de URL of logging van observaties/commentaren. Herladen of afsluiten wist de invoer. Geen individuele accounts of leerlinglijsten. Bevestigde uitzondering voor AI: uitsluitend technische tellers en kortlevende misbruikmetadata server-side; netwerkhashes maximaal 24 uur, periodetellers tot einde tijdvak plus maximaal 24 uur. Geen feedbackinhoud of bouwsteenkeuzes daarin opslaan.
- De eerstvolgende uitbreiding voegt AI-generatie, toonknoppen (zoals Warmer, Directer en Concreter), een schuifbalk Korter ↔ Langer en herstel van de vorige tekstversie toe. Een herschrijving gebruikt de actuele tekst inclusief eigen aanpassingen; de lengteschuif start pas een herschrijving na loslaten.
- AI mag geen gedrag, vooruitgang of voorbeelden toevoegen die de leerkracht niet heeft aangegeven. Bij een AI-storing blijft eigen tekst behouden en bewerkbaar; de POC biedt alleen Opnieuw proberen.
- AI-keuze voor #10–#13: OpenAI Responses API, `gpt-6-luna`, Standard, via gratis Cloudflare Worker; persoonlijk project van Karolien. Volg `docs/ai-keuzes.md` voor actuele broncontrole, configuratie, verwerking en grenzen. De schrijfkwaliteit moet eerst met de bestaande voorbeeldset en een begrensde echte aanvraag worden geëvalueerd; geen automatische duurdere fallback.
- Budgetbewaking: reserveer atomair 0,001 USD per poging, maximaal 5.000 per maand en 500 per dag UTC, 4 gelijktijdig, time-out 25 seconden, geen automatische retries. Volledige providerinvoer maximaal 2.000 tokens, betaalde uitvoer inclusief redeneertokens maximaal 1.000. Bij onzekere tokenbegrenzing of ontbrekende budgetbewaker geen betaalde aanvraag. Prijs/modelwijzigingen vóór livegang herberekenen. Geen betaalde Cloudflare-upgrade zonder nieuwe afspraak.
- AI-proef via gedeelde proefcode (alleen serverhash), kortlevend ondertekend token alleen in paginageheugen en server-side Turnstilevalidatie. CORS is geen toegangsbeveiliging. Durable Object bewaakt globale limieten; aanvullende misbruiklimieten volgens `docs/ai-keuzes.md`.
- Geheimen alleen in server-/deploymentsecretbeheer. Gebruik `store: false`, geen inhoudslogging, inhoudscaches, gesprekken of background mode; de gewone OpenAI-configuratie garandeert geen nulbewaring (misbruiklogs en tijdelijke modelcache). Geen EU-only-belofte. Bij limiet, fout of ontbrekende configuratie geen samengeplakte lokale tekst als AI-resultaat tonen.

### Publicatie en commando's

- Publiceer de webapp op GitHub Pages via een workflow bij elke push naar `main`; automatische controles lopen bij pull requests. De AI-server komt op het gratis Cloudflare Workers-plan met Turnstile en een SQLite-gebaseerd Durable Object; bouw en documenteer die deployment in #10. De huidige site hoeft niet te verhuizen.
- De app gebruikt React, Vite en TypeScript met Node.js 24 en npm; `package-lock.json` legt de afhankelijkheden vast.
- Installatie: `npm ci`. Ontwikkelen: `npm run dev`. Typecontrole: `npm run typecheck`. Componenttests zonder watchmodus: `npm test`. Browser installeren: `npx playwright install chromium`. Echte app controleren: `npm run test:e2e` (start zelf Vite). Productiebuild: `npm run build`. Gebouwde app bekijken: `npm run preview`.
- Vitest met React Testing Library staat in `src/`; Playwright staat in `tests/` en controleert de productiebuild onder `/tools-gedrag/`. `npm run test:e2e` bouwt eerst en start zelf de previewserver. `.github/workflows/checks.yml` voert de controles uit bij pull requests en pushes naar `main`, en publiceert alleen geslaagde builds van `main` naar GitHub Pages.
- De startpagina importeert beide Arcadia-logo's en Figtree uit lokale bestanden zodat Vite die in de build opneemt.

### AI-server (#10)

- Servercode staat in `server/`, het gedeelde contract in `src/ai-contract.ts` en de asynchrone clientadapter in `src/ai-client.ts`. `use-ai-comment.ts`, `comment-session.ts` en `AiAccess.tsx` sluiten stap 4 aan. Lees `docs/ai-server.md` voor installatie en liveverificatie. Reguliere browsertests gebruiken `tests/fixtures.ts` met gesimuleerde externe diensten; geen echte betaalde aanvragen in CI.
- Geverifieerde servercommando's: `npm run typecheck:server`, `npm run worker:build` (uitsluitend lokale dry-run), daarna `npm run test:server` (Miniflare met gesimuleerde externe diensten). `worker:deploy` is met de echte Cloudflare-account uitgevoerd; `worker:dev` is geconfigureerd maar nog niet afzonderlijk uitgevoerd. Echte begrensde serveraanvragen en de echte proefcode-/Turnstileflow vanuit de publieke app zijn bevestigd. Zie `docs/ai-evaluatie.md` voor de actuele POC-beoordeling en modelbeperkingen.
- `wrangler.jsonc` bevat nu `AI_ENABLED=true` voor de geconfigureerde proefserver; `false` is de uitschakeloptie en hoort bij een ongeconfigureerde nieuwe installatie. `.github/workflows/ai-server.yml` publiceert uitsluitend handmatig vanaf main, na servercontroles en met beperkte deploymentsecrets. Geen echte provideroproepen in reguliere CI. Server, publieke Turnstile-sitekey en liveverificatie staan in `docs/ai-server.md`.
- De server telt de volledige identieke modelinvoer via de officiële OpenAI-inputtokensroute en genereert alleen na een geldige telling binnen de afgesproken grens. `reasoning.effort:none`, geen tools, geen automatische retry. Een niet-ondersteunde telling blokkeert generatie.
- Minuutlimieten met netwerkhashes bestaan alleen in tijdelijk objectgeheugen. Persistente opslag bevat alleen globale periodetellers en tijdelijke lease-ID's. Cloudflare-platformback-ups kunnen technische records langer bewaren dan de logische verwijdertermijn; nooit feedbackinhoud daarin opnemen. Zie de opslagtoelichting in `docs/ai-server.md`.
