# AI-uitbreiding Gedragapp: keuzes voor de proef
Datum broncontrole: 14 december 2026. Issue #9.
Status: bevestigd door Karolien op 14 december 2026, na toelichting over kosten en Cloudflare. Karolien koos haar eigen account voor een kleine proef. Er zijn geen betaalde resources aangemaakt of AI-functies geactiveerd.

## Vastgelegde keuze
- AI: OpenAI Responses API met `gpt-6-luna`, Standard-verwerking. Dit is een voorlopige modelkeuze voor korte Nederlandse teksten; de eigen voorbeeldset moet de schrijfkwaliteit nog bevestigen in #10. Geen claim dat dit al met echte modeluitvoer is getest.
- Hosting: behoud de React-app op GitHub Pages; voeg een Cloudflare Worker op het gratis plan toe voor AI. Geen verhuizing of eigen domein nodig voor de proef.
- Beheer en betaling: Karolien beheert een afzonderlijk OpenAI-project ‘Gedragapp-proef’ en haar Cloudflare-account. Houd de projectsleutel gescheiden van andere apps.
- Budget: maximaal 5 USD per kalendermaand aan API-verzoeken vanuit deze app, exclusief eventuele belastingen en wisselkoers. Cloudflare blijft op het gratis plan; geen automatische upgrade.
- Toegang: alleen een kleine proefgroep met een gedeelde proefcode, zonder individuele accounts. De gewone lokale app blijft publiek bruikbaar.

## Afweging
De bestaande lokale generator blijft de kosteloze terugval. Een Worker voorkomt dat de API-sleutel in de browser belandt. Cloudflare Workers en SQLite-gebaseerde Durable Objects hebben gratis quota; Turnstile heeft een gratis plan. Bij overschrijding moet AI stoppen, niet stilzwijgend naar een betaald plan gaan. [Workers-prijzen](https://developers.cloudflare.com/workers/platform/pricing/), [Durable Objects](https://developers.cloudflare.com/durable-objects/platform/pricing/), [Turnstile](https://developers.cloudflare.com/turnstile/plans/).

Claude Haiku 5.5 is een serieus alternatief met een vergelijkbare gepubliceerde instapprijs voor korte prompts. De keuze voor OpenAI is dus een praktische startkeuze, geen bewezen kwaliteitsvoorsprong. Een grotere modelvariant wordt alleen na inhoudelijke evaluatie en herberekening gekozen; geen automatische dure fallback. [Claude-modelinformatie](https://platform.claude.com/docs/en/models/haiku-5-5/overview).

De hele app verhuizen levert nu extra publicatiewerk op zonder noodzakelijke winst. Een extra AI-gateway is voor deze proef niet nodig.

## Kosten met controleerbare aannames
OpenAI vermeldt voor GPT-6 Luna 0,10 USD per miljoen invoertokens en 0,50 USD per miljoen uitvoertokens. Rekeneenheden zijn tokens, niet woorden. Cachekortingen, acties en Batch zijn niet meegerekend. [Modelprijs](https://developers.openai.com/api/docs/models/gpt-6-luna).

Rekenvoorbeeld per verzoek: 1.600 invoertokens (instructies, bouwstenen en actuele tekst) en 400 betaalde uitvoertokens, inclusief eventuele redeneertokens. Dat is 0,00036 USD per verzoek. Eén commentaar met twee herschrijvingen betekent drie verzoeken.

| Commentaren, elk met twee herschrijvingen | Verzoeken | Raming API |
| --- | ---: | ---: |
| 100 | 300 | 0,108 USD |
| 1.000 | 3.000 | 1,08 USD |

Dit zijn berekeningen, geen gemeten verbruiken of kwaliteitsgarantie. Langere teksten, redeneertokens en mislukte aanvragen kunnen het werkelijke verbruik verhogen.

Serverlimieten: hoogstens 2.000 invoertokens voor de volledige providerinvoer en 1.000 betaalde uitvoertokens per poging. Die uitvoergrens omvat eventuele redeneertokens. Bij deze prijzen is dat maximaal 0,00070 USD per poging. Reserveer voor de app conservatief 0,001 USD vóór iedere poging, ook bij fouten. Stop na 5.000 pogingen per maand en 500 per dag (UTC); daarmee blijft de gereserveerde maandruimte maximaal 5 USD. Maximaal 4 aanvragen tegelijk, time-out 25 seconden, geen automatische retries. Afgebroken of onzekere aanvragen krijgen hun reservering niet automatisch terug.

De veiligheidsgrens betekent maximaal 5.000 afzonderlijke AI-acties, of circa 1.666 commentaren met elk twee herschrijvingen. Dit ligt bewust onder de theoretische circa 13.888 losse generaties of 4.629 commentaren met twee herschrijvingen die de gemiddelde raming van 0,00036 USD per actie bij 5 USD oplevert.

Implementatie moet tokenbegrenzing inclusief alle serverinstructies betrouwbaar afdwingen; bij twijfel invoer afwijzen. Als dat bij het gekozen model niet mogelijk blijkt, eerst deze grenzen en de reservering aanpassen voordat AI live gaat. Tarieven en modelwijzigingen vragen herberekening.

Stel daarnaast een OpenAI-projectlimiet en waarschuwingen op 50/80/100% in. Gebruik de hard-limit-optie waar beschikbaar: alleen een waarschuwing stopt geen verzoeken; providerhandhaving kan bovendien vertraagd zijn. De app-bewaker blijft daarom nodig. De bovengrens geldt niet voor handmatig gebruik van dezelfde sleutel buiten de app; doe dat niet. API-facturatie staat los van een ChatGPT-abonnement. [Budgetinstellingen](https://help.openai.com/en/articles/9186755-managing-projects-in-the-api-platform), [API-startgids](https://developers.openai.com/api/docs/quickstart).

## Bescherming van de betaalde aansluiting
- Proefcode alleen server-side als hash, nooit in frontendcode. Na geldige code een kortlevend ondertekend toegangstoken, alleen in paginageheugen. Herladen vraagt opnieuw toegang. Geen leerkrachtaccounts.
- Turnstile vóór toegang, server-side gevalideerd; controleer hostname en actie. Deze botcontrole vervangt de proefcode en budgetbewaking niet. [Servervalidatie](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/).
- Begrens mislukte codepogingen en AI-verzoeken per tijdelijk gehashte netwerkidentificatie (voorstel 10 mislukte pogingen en 30 AI-verzoeken per minuut; houd rekening met gedeelde schoolnetwerken).
- Globale maand-/dagreserveringen atomair in één Durable Object. Alleen tellers, tijdvakken en kortlevende misbruikmetadata opslaan; geen feedbacktekst, bouwsteenkeuzes of leerlinggegevens. Is de bewaker niet beschikbaar, dan geen betaalde aanvraag.
- Dit is een bevestigde beperkte uitzondering op ‘niets bewaren’: alleen technische gebruikstellers en misbruikmetadata blijven server-side bestaan. Netwerkhashes uiterlijk na 24 uur verwijderen; periodetellers na afloop van het tijdvak plus hoogstens 24 uur. Geen inhoudelijke leerlinggegevens opslaan.
- CORS beperkt de toegestane website maar beveiligt het endpoint niet op zichzelf. Deel de proefcode alleen met de proefgroep en maak haar vervangbaar.

## Gegevensverwerking
Bij klikken op een AI-bewerking gaat de geselecteerde inhoud, eigen aanvulling, groeizin en eventueel actuele tekst van browser via Cloudflare naar OpenAI. Gebruik geen namen of herkenbare details. Cloudflare ziet ook technische verbindingsmetadata; Turnstile verwerkt technische gegevens voor botcontrole. Er wordt geen EU-only-verwerking beloofd.

Geen inhoudslogging, fouttraces met verzoekbody, sessie-opnames of inhoudscaches in de eigen server/app. Zet Worker-logs voor deze inhoud uit, retourneer `Cache-Control: no-store`, gebruik `store: false`, geen conversations, bestanden of background mode. Stuur per aanvraag alleen noodzakelijke inhoud; geen gesprekshistoriek.

OpenAI gebruikt API-inhoud standaard niet voor training zonder opt-in, maar misbruiklogs kunnen inhoud bevatten en doorgaans tot 30 dagen worden bewaard, met uitzonderingen. `store: false` is geen Zero Data Retention. Promptcaching kan bovendien tijdelijke afgeleide modelgegevens bewaren. Geen expliciete cacheopslag toevoegen; controleer modelinstellingen en actuele voorwaarden bij implementatie. Bij een strengere nulbewaringseis is deze gewone accountconfiguratie niet voldoende. [Verwerking en bewaring](https://developers.openai.com/api/docs/guides/your-data), [Promptcaching](https://developers.openai.com/api/docs/guides/prompt-caching).

Begin met fictieve observaties. Voor schoolbrede inzet moet de gekozen verwerking binnen de afspraken van de school passen; dat is geen automatische vervolgstap van deze persoonlijke proef.

## Wat Karolien later instelt
1. OpenAI API-project en facturatie op eigen account aanmaken; providerlimieten instellen. Geen sleutel in chat, issues of repository delen.
2. Gratis Cloudflare-account aanmaken; Worker, Turnstile en Durable Object via #10 configureren.
3. Sleutel, Turnstile-secret, proefcodehash en ondertekengeheim via servergeheimen instellen. Publiek mogen alleen endpoint-URL en Turnstile-sitekey zijn. Eventuele deploymenttokens alleen als beperkte GitHub Actions-geheimen.
4. Met fictieve invoer de voorbeeldset en een begrensde echte aanvraag controleren; daarna pas AI voor de proefgroep activeren.
5. Bij limiet of storing blijft lokale generatie beschikbaar. Een beheerinstelling kan AI volledig uitschakelen.

## Uitvoering
Deze keuzes zijn bevestigd. #10 bouwt de aansluiting; #11–#13 voegen generatie, herstel, toon en lengte toe. Accounts, facturatie en servergeheimen moeten bij implementatie nog beschikbaar worden gemaakt; er is nu geen API-aanroep of resource geactiveerd. Wijzigingen aan model, prijs, tokenlimiet of hosting vragen een nieuwe kostencontrole vóór ingebruikname. De schrijfkwaliteit wordt pas bij de echte aansluiting geëvalueerd.

