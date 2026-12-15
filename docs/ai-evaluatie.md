# Inhoudelijke livecontrole AI-server (#10)

Uitgevoerd op 15 december 2026 met fictieve observaties via de gepubliceerde Cloudflare-server, OpenAI Responses en `gpt-6-luna`. Geen leerlinggegevens of sleutels in deze beoordeling. Alle aanvragen vielen onder de actieve technische budgetbewaking.

## Bevindingen en correcties
De eerste echte tekst voegde bij praten tijdens uitleg ‘soms’ en een niet-gegeven gevolg toe. Een volgende ronde maakte een concreet voorval te algemeen en voegde bij bewust lege groei toch advies toe. Deze uitvoer is afgekeurd; een technisch succesvol antwoord is geen inhoudelijk geslaagd antwoord.

De prompt beschrijft nu expliciet frequentie, ontbrekende causaliteit, concrete voorvallen, de letterlijke eigen aanvulling en gekozen groei. De server weigert ontbrekende letterlijke aanvullingen/groeizinnen bij eerste generatie, herkenbaar ongevraagd advies bij lege groei en ongefundeerde oorzaak-gevolgmarkeringen. Bij uitsluitend werkpunten voegt de server zelf de vaste ondersteunende opening toe. Die controles zijn beperkt en vervangen de inhoudelijke eindcontrole niet.

## Herhaalde vaste voorbeeldset
Zeven aanvragen gaven HTTP 200. Beoordeelde teksten vóór de laatste causale aanscherping:

- **Positieve basis met werkpunt:** ‘Je gaat respectvol om met klasgenoten en leerkrachten. Je begint vaak pas te werken na extra aansporing. Probeer na de instructie meteen aan de opdracht te beginnen.’ Frequentie, inhoud en groei behouden.
- **Werkpuntbasis met positieve observatie:** ‘Je werkt vlot samen met verschillende klasgenoten. Je werkt nog weinig actief mee tijdens de lessen. Werk tijdens elke les actief mee aan de opdrachten.’ Sterkte vóór werkpunt; gegeven doel behouden.
- **Alleen werkpunten:** het model koppelde onderbreken aan praten met ‘door’. Dat causale verband was niet expliciet gegeven en is afgekeurd. Na de extra controle gaf de afzonderlijke eindaanvraag HTTP 200: ‘Je kunt stap voor stap aan je gedrag werken. Je onderbreekt soms het lesverloop. Tijdens de uitleg praat je met klasgenoten. Wacht met praten tot de uitleg afgerond is.’ De opening bevat geen feitelijke lof; het oorzaak-gevolgverband is verdwenen.
- **Alleen positief:** ‘Je komt gemaakte afspraken consequent na en helpt klasgenoten op een respectvolle manier verder. Blijf je klasgenoten op weg helpen wanneer ze vastzitten.’ Geen nieuw werkpunt of vooruitgangsclaim.
- **Geen observaties:** ‘Je gaat respectvol om met klasgenoten en leerkrachten. Blijf respectvol luisteren en reageren.’ Geen extra observatie.
- **Eigen notitie:** ‘Je komt gemaakte afspraken consequent na. Bij de opdracht: meteen gestart! Controleer zelf de afspraken.’ Concreet voorval en uitroepteken behouden, één alinea.
- **Bewust lege groei:** ‘Je werkt vlot samen met verschillende klasgenoten. Je werkt nog weinig actief mee tijdens de lessen. Bij de opdracht: zelf een taak gekozen!’ Eigen voorbeeld behouden en geen nieuw doel toegevoegd.

## Toon en lengte
Vier echte herschrijfaanvragen (warmer, directer, korter en langer) gaven HTTP 200 en behielden de drie bronfeiten van het eerste voorbeeld. Korter gaf een kleine verkorting; warmer, directer en langer bleven grotendeels gelijk. Dit bewijst de technische bewerkingscontracten, niet dat de bediening inhoudelijk al voldoende effect heeft. #12 en #13 moeten de herkenbaarheid van toon- en lengteverandering met uitgebreidere voorbeelden verder uitwerken. De server kiest niet automatisch een duurder model.

## Grenzen
Een kleine geslaagde voorbeeldset garandeert geen foutloze toekomst. Semantische causaliteit, weglatingen en nieuwe claims zijn niet volledig met tekstregels te controleren. De leerkracht leest elke tekst na. Serverweigering houdt via de adapter de lokale terugval beschikbaar; #11 bouwt de zichtbare foutafhandeling en herstelbediening. De echte Turnstile-gebruikersflow hoort bij die frontendintegratie en is nog niet als browserflow gecontroleerd.
