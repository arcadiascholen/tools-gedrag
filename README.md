# Gedragapp

## Automatisch AI-commentaar

Stap 4 genereert automatisch met AI zodra je proefcode en de echte Turnstilecontrole toegang geven. Je hoeft geen aparte genereerknop te gebruiken. De toegang blijft maximaal één uur in paginageheugen. Zonder toegang blijft het lokale voorstel bruikbaar. Zie [de installatiehandleiding](docs/ai-server.md), [de inhoudelijke beoordeling](docs/ai-evaluatie.md) en [de bevestigde AI-keuzes](docs/ai-keuzes.md).

Een Nederlandstalige webapp voor concrete, respectvolle en ontwikkelingsgerichte rapportcommentaren over gedrag, met vier interactieve stappen en eigen eindredactie door de leerkracht.

## Lokaal werken aan de app

Gebruik Node.js 24 en npm. De app gebruikt React, Vite en TypeScript. Installeer de vastgelegde afhankelijkheden met `npm ci` en start met `npm run dev`. Open het lokale adres dat Vite toont. Stop met Ctrl+C.

| Commando | Doel |
|---|---|
| `npm ci` | Schone installatie volgens `package-lock.json`. |
| `npm run dev` | Lokale ontwikkelserver. |
| `npm run typecheck` | TypeScript controleren. |
| `npm test` | Vitest en React Testing Library, zonder watchmodus. |
| `npx playwright install chromium` | Eenmalig de testbrowser installeren. |
| `npm run test:e2e` | Productiebuild controleren op breed en smal scherm onder `/tools-gedrag/`; bouwt en start zelf de previewserver. |
| `npm run build` | Productiebestanden maken in `dist/`. |
| `npm run preview` | De gebouwde app lokaal bekijken. |

De CI in `.github/workflows/checks.yml` installeert schoon, controleert types, voert beide testsoorten uit en bouwt de app bij pull requests en pushes naar `main`. Logo's en Figtree-lettertypes worden lokaal in de build opgenomen; de startpagina heeft geen externe fontdienst nodig.

## Commentaar maken

Doorloop Basis, Observaties (maximaal twee, optioneel met eigen voorbeeld), Groei en Commentaar. De lokale generator gebruikt je keuzes en neemt je eigen aanvulling letterlijk over. Met AI-toegang wordt dit voorstel automatisch herschreven tot een coachende alinea. Bekende overlap en mogelijke botsingen krijgen een melding. Dit is geen volledige inhoudscontrole: lees ook AI-uitvoer zelf na.

Je kunt de eindtekst bewerken. Teruggaan behoudt eigen tekst; gewijzigde keuzes bieden een nieuw voorstel dat je expliciet kunt bekijken, overnemen of afwijzen met ‘Eigen tekst behouden’. ‘Kopieer commentaar’ kopieert de actuele gewone tekst voor je rapport of Smartschool. Bij geweigerde klembordtoegang selecteert de app de tekst voor handmatig kopiëren.

Dezelfde inhoud opnieuw openen start geen extra AI-aanvraag. Nieuwe bronkeuzes geven alleen automatisch een nieuw voorstel als de eindtekst niet handmatig is aangepast. Een fout bewaart de tekst en biedt ‘Opnieuw proberen’, zonder automatische herhaling. ‘Lokaal voorstel gebruiken’ blijft beschikbaar. ‘Vorige versie herstellen’ haalt exact de tekst vóór de laatste succesvolle vervanging terug en start zelf geen aanvraag. Een laat antwoord na typen, teruggaan of reset wordt genegeerd.

Invoer, versies en het tijdelijke toegangstoken staan alleen in het paginageheugen. Herladen of afsluiten wist ze. ‘Volgende leerling’ wist keuzes, teksten en versies; bij een niet-gekopieerde tekst vraagt de app eerst bevestiging. De AI-toegang blijft binnen dezelfde pagina geldig voor een volgende leerling. Geen localStorage, sessionStorage of leerlingdatabase.

Vóór stap 4 staat de uitleg over externe verwerking: met actieve toegang gaan keuzes, eigen aanvulling en groei via Cloudflare naar OpenAI; bij expliciet herschrijven gaat ook de actuele eindtekst mee. De app bewaart geen feedback op de server. Technische tellers bewaken het gebruik. OpenAI kan inhoud tijdelijk bewaren voor misbruikcontrole; dit is geen nulbewaringsgarantie. Gebruik geen namen of herkenbare leerlinggegevens. Gewone tests simuleren externe diensten en veroorzaken geen AI-kosten.

## Automatisch online

De app staat op [arcadiascholen.github.io/tools-gedrag](https://arcadiascholen.github.io/tools-gedrag/). De eerste automatische publicatie is op 14 december 2026 geverifieerd: HTTP 200 en geslaagde Chromium-controles op breed en smal scherm, inclusief logo's, lettertypes, navigatie en herladen zonder browser- of assetfouten.

Elke push naar `main` publiceert automatisch nadat alle controles slagen. Pull requests voeren alleen controles uit en publiceren niets. De workflow kan ook handmatig via GitHub Actions worden gestart op `main`. GitHub Pages gebruikt GitHub Actions als bron en de omgeving `github-pages`; alleen de publicatiestap krijgt Pages-schrijfrechten en een deploymenttoken.

Vite bouwt alle paden voor `/tools-gedrag/`. Bekijk na `npm run build` en `npm run preview` de app op `http://localhost:4173/tools-gedrag/`. De browsertests controleren rechtstreeks openen, herladen met het navigatieanker, logo's, lettertypes en ontbrekende bestanden op datzelfde repositorypad. Pages host uitsluitend de statische app; een latere AI-serverfunctie vraagt aparte hosting.

`src/App.tsx` bevat de startpagina; `src/styles.css` vult de bestaande Arcadia-tokens en componentstijlen aan. `src/App.test.tsx` en `tests/startpagina.spec.ts` bevatten de controles. De oorspronkelijke templatehandleiding hieronder blijft behouden.

## Oorspronkelijke projecttemplate

Dit is een startpunt voor een eigen app of website die je met AI bouwt. Je hebt geen programmeerervaring nodig. De AI schrijft de code; deze template zorgt ervoor dat je project een solide basis krijgt en dat je er later zelfstandig mee verder kan.

Je krijgt:

- **skills**: kant-en-klare werkwijzen die je AI stap voor stap door de juiste keuzes en handelingen leiden
- **een design system**: een vormgeving die je AI meteen kan gebruiken, en die je later eenvoudig kan laten vervangen

Op het einde heb je je eigen project op GitHub, een ontwerpdocument en een eerste lijst taken om verder aan te werken.

## Wat heb je nodig?

- een gratis GitHub-account
- toegang tot Claude Code of Codex
- een idee voor een app of website

## Zo begin je

Onderstaande stappen gebruiken **Claude Code**. Gebruik je **Codex**, volg dan de [aparte Codex-stappen](docs/CODEX.md). Die gebruiken zelfstandige skills in `.agents/skills/`, `$setup` in plaats van `/setup` en een meegeleverde `AGENTS.md`. De Claude-skills en -instellingen blijven apart behouden.

### 1. Maak je eigen project

Klik bovenaan deze pagina op **Use this template** en kies **Create a new repository**. Geef je project een naam. Kopieer daarna de URL van je nieuwe project.

### 2. Haal het project naar je laptop

Open Claude Code in de map waarin je wil werken en vraag:

```text
Kloon dit project naar mijn laptop: <plak hier de URL>
```

Ontbreekt er iets, zoals Git of de GitHub-tool `gh`? Dat is normaal. Vraag dan:

```text
Installeer wat er ontbreekt en help me aanmelden bij GitHub.
```

Open daarna Claude Code in de map van je project.

### 3. Maak je project duidelijk

```text
/setup
```

Je AI vraagt wat je wil maken en wat een eerste versie moet kunnen. Samen kiezen jullie een platform, bouwstenen en een manier om gegevens te bewaren. Het resultaat is het ontwerpdocument `PROJECT_OVERVIEW.md`.

### 4. Zet GitHub klaar

```text
/bootstrap-github
```

Vraag daarna aan je AI om bij te houden hoe je project in elkaar zit:

```text
Lees PROJECT_OVERVIEW.md en werk CLAUDE.md bij met de gekozen bouwstenen en de commando's om te bouwen en te testen. Zet er geen lijst in van wat getest moet worden. Maak het bestand aan als het nog niet bestaat. Schrijf nog geen applicatiecode.
```

### 5. Maak een lijst taken

```text
/create-issues Kijk in PROJECT_OVERVIEW.md. Maak issues aan om de eerste versie van deze app te realiseren.
```

### 6. Laat je AI eraan werken

Begin met de eerste twee nummers die je AI bij de vorige stap teruggaf. Zo zie je snel een resultaat:

```text
/work-issues 1 2
```

Bij een website zet je AI met die twee issues de basis en de publicatie op. Daarna gaat elke wijziging die in je app komt, vanzelf online.

### 7. Werk verder

Bekijk het resultaat, en start dan een nieuwe reeks met de volgende nummers:

```text
/work-issues 3 4 5
```

Wil je iets anders of verbeteren? Maak er nieuwe issues van met `/create-issues`.

## De skills

| Skill | Wat doet ze? | Wanneer gebruik je ze? |
|---|---|---|
| `/setup` | Maakt je project duidelijk, helpt keuzes maken en schrijft `PROJECT_OVERVIEW.md`. | Eén keer, helemaal in het begin. |
| `/bootstrap-github` | Zet sjablonen en labels voor issues en pull requests klaar op GitHub. | Eén keer, na `/setup`. |
| `/create-issues` | Maakt van een paar zinnen een of meer goed omschreven taken. | Telkens als je iets wil toevoegen of als er iets fout gaat. |
| `/work-issues` | Werkt een reeks issues af, van nieuwe branch tot samenvoegen in je app. | Telkens als je AI aan je app mag werken. |
| `/work-issue` | Werkt één issue uit, inclusief testen. | Meestal niet zelf: `/work-issues` roept deze op. |
| `/cleanup` | Ruimt branches op en sluit afgewerkte issues. | Meestal niet zelf: `/work-issues` roept deze op. |
| `/discuss` | Laat je overleggen met je AI, zonder dat die iets aanpast. | Als je eerst wil nadenken. |

In `CLAUDE.md` houdt je AI bij hoe je project in elkaar zit. Dat bestand maak je met de vraag uit stap 4.

## Wat zit er in deze map?

| Map of bestand | Inhoud |
|---|---|
| `.claude/skills/` | De skills. |
| `.claude/settings.json` | Wat je AI zonder te vragen mag doen. |
| `.claude/rules/` | Vaste regels voor je AI, bijvoorbeeld om commando's eenvoudig te houden. |
| `.agents/skills/` | Zelfstandige Codex-versies van de skills, met eigen sjablonen. |
| `AGENTS.md` | Vaste projectinstructies voor Codex. |
| `.codex/` | Codex-instellingen voor sandbox, automatische beoordeling en commandoregels. |
| `docs/CODEX.md` | Beginnen met Codex, toestemmingen en de eerste praktijktest. |
| `design-system/` | De vormgeving: kleuren, lettertypes en componenten. |
| `LICENSE` | De licentie van dit project. |

## Wat mag je AI zonder te vragen?

Dit gedeelte gaat over **Claude Code**. Voor Codex gelden de [toestemmingen in de Codex-handleiding](docs/CODEX.md#hoe-de-toestemmingen-werken).

Terwijl `/work-issues` loopt, wil je niet dat alles stilvalt omdat je AI op een toestemming wacht. Daarom bevat `.claude/settings.json` een beperkte lijst:

- **Mag zonder vragen:** bestanden in dit project aanpassen, de gewone Git- en GitHub-commando's, en de commando's om je app te installeren, te bouwen en te testen.
- **Mag nooit:** de geschiedenis op GitHub overschrijven (`git push --force`), niet-opgeslagen werk weggooien (`git reset --hard`, `git clean`) of je repo verwijderen.
- **Al de rest:** daarvoor vraagt je AI eerst toestemming.

Claude Code vraagt de eerste keer of je deze map vertrouwt, met een waarschuwing over deze lijst. De standaardkeuze is daar **No, exit**: kies met de pijltjestoets **Yes, I trust this folder**, anders gelden deze instellingen niet. Dat zijn ook de enige instellingen die je moet kennen: de lijst pas je aan door het je AI te vragen.

## Goed om te weten

- **Er gaat regelmatig iets mis, en dat is geen probleem.** Blijf praten met je AI en zoek samen naar een oplossing.
- **Bewaar geen leerlinggegevens in een publiek project.** Namen, punten en andere persoonsgegevens horen niet in een publieke repo of op een publieke site.
