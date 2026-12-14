/** Content only. Source bullet numbers and editorial decisions: docs/feedbackdatabank.md. */
export const domains = {
  learning: 'Leerhouding en inzet',
  collaboration: 'Samenwerken en sociale vaardigheden',
  respect: 'Respect en discipline',
  organisation: 'Stiptheid en organisatie',
} as const;
export type Domain = keyof typeof domains;
export type Tone = 'positive' | 'workpoint';
export type BasisGroup = Tone | 'neutral';
export interface SourceReference { section: string; bullets: readonly number[] }
export interface GrowthSuggestion { id: string; sentence: string }
interface Choice {
  id: string;
  label: string;
  description: string;
  sentence: string;
  domain: Domain;
  growthIds: readonly string[];
  source: SourceReference;
}
export interface BasisChoice extends Choice { kind: 'basis'; group: BasisGroup }
export interface Observation extends Choice { kind: 'observation'; tone: Tone }
/** Pairs are undirected; warnings are advisory, never reasons to delete choices. */
export interface ContentRelation {
  kind: 'overlap' | 'contradiction';
  ids: readonly [string, string];
  reason: string;
}

type Row = readonly [id: string, label: string, sentence: string, growth: string, bullets: readonly number[]];
const growth: GrowthSuggestion[] = [];
/** Deliberately authored separately from the report sentences; never conjugate user text. */
const descriptions: Record<string, string> = {
  'basis-respect': 'Gaat respectvol om met klasgenoten en leerkrachten.',
  'basis-afspraken': 'Komt gemaakte afspraken consequent na.',
  'basis-inzet': 'Werkt met aandacht en zet zich in tijdens de lessen.',
  'basis-betrokkenheid': 'Doet actief mee en denkt mee tijdens de les.',
  'basis-verantwoordelijkheid': 'Neemt taken en afspraken ernstig.',
  'basis-klasklimaat': 'Draagt bij aan een rustige en aangename sfeer in de klas.',
  'basis-bedachtzaam': 'Reageert bedachtzaam en gaat zorgvuldig om met anderen.',
  'basis-correct': 'Stelt zich doorgaans correct op tijdens lessen en activiteiten.',
  'basis-meeste-afspraken': 'Volgt de meeste afspraken, maar nog niet consequent.',
  'basis-wisselend': 'Werkt op sommige momenten actief mee en op andere minder.',
  'basis-rustig': 'Is rustig tijdens de les en neemt nog weinig actief deel.',
  'basis-gemengd': 'Toont tijdens de lessen zowel positieve punten als werkpunten in het gedrag.',
  'basis-meer-inzet': 'Werkt nog weinig actief mee tijdens de lessen.',
  'basis-sturing': 'Heeft geregeld extra sturing nodig om bij de opdracht te blijven.',
  'basis-afleiding': 'Laat zich regelmatig afleiden tijdens het werk.',
  'basis-herinneringen': 'Heeft geregeld herinneringen nodig om afspraken te volgen.',
  'basis-onrust': 'Onderbreekt soms het lesverloop.',
  'basis-keuzes': 'Volgt afspraken over het eigen gedrag nog niet consequent op.',
  'obs-start': 'Begint na de instructie zelfstandig aan de opdracht.',
  'obs-concentratie': 'Blijft ook tijdens langere opdrachten geconcentreerd werken.',
  'obs-vragen': 'Stelt vragen wanneer iets niet duidelijk is.',
  'obs-interesse': 'Toont interesse tijdens lessen en activiteiten.',
  'obs-zorgvuldig': 'Werkt zorgvuldig en nauwkeurig.',
  'obs-feedback': 'Past ontvangen feedback toe in het gedrag.',
  'obs-doorzetten': 'Blijft proberen wanneer een opdracht moeilijk wordt.',
  'obs-initiatief': 'Neemt initiatief en denkt actief mee.',
  'obs-lestijd': 'Gebruikt de lestijd om aan de opdrachten te werken.',
  'obs-zelfstandig': 'Werkt zelfstandig en doelgericht aan de opdracht.',
  'obs-late-start': 'Begint vaak pas te werken na extra aansporing.',
  'obs-afleiding': 'Verliest tijdens opdrachten gemakkelijk de aandacht.',
  'obs-opgeven': 'Stopt soms snel met proberen wanneer iets moeilijk wordt.',
  'obs-tijdverlies': 'Gebruikt de beschikbare lestijd niet altijd om aan opdrachten te werken.',
  'obs-afwachten': 'Wacht vaak af in plaats van zelf initiatief te nemen.',
  'obs-wisselend': 'Neemt sterk wisselend deel aan de lessen.',
  'obs-instructie': 'Volgt instructies niet altijd volledig op.',
  'obs-tempo': 'Werkt soms trager dan het afgesproken tempo.',
  'obs-samenwerken': 'Werkt vlot samen met verschillende klasgenoten.',
  'obs-luisteren': 'Luistert aandachtig naar de mening van anderen.',
  'obs-helpen': 'Helpt klasgenoten op een respectvolle manier verder.',
  'obs-sfeer': 'Draagt bij aan een aangename sfeer in de klas.',
  'obs-verschillen': 'Toont begrip en respect voor verschillen tussen leerlingen.',
  'obs-groepstaak': 'Neemt tijdens groepswerk actief een taak op.',
  'obs-aanmoedigen': 'Moedigt anderen aan en ondersteunt hen waar nodig.',
  'obs-meningsverschil': 'Bespreekt meningsverschillen met respect voor de ander.',
  'obs-behoeften': 'Houdt rekening met de behoeften van anderen.',
  'obs-groep-afwachten': 'Wacht tijdens groepswerk vaak af tot iemand een taak toewijst.',
  'obs-werk-overlaten': 'Laat anderen regelmatig het werk uitvoeren.',
  'obs-niet-luisteren': 'Luistert niet altijd voldoende naar andere standpunten.',
  'obs-kwetsend': 'Maakt opmerkingen die soms als kwetsend worden ervaren.',
  'obs-impulsief': 'Reageert soms voordat anderen hun standpunt hebben uitgelegd.',
  'obs-conflict': 'Raakt soms betrokken bij conflicten met klasgenoten.',
  'obs-gevoelens': 'Houdt niet altijd rekening met de gevoelens van anderen.',
  'obs-groepsonrust': 'Zorgt soms voor onrust in de groep door het eigen gedrag.',
  'obs-samenwerken-groei': 'Heeft nog moeite om samen aan een taak te werken.',
  'obs-afspraken': 'Volgt de klas- en schoolafspraken consequent.',
  'obs-beleefd': 'Spreekt klasgenoten en leerkrachten beleefd aan.',
  'obs-materiaalzorg': 'Gaat zorgvuldig om met materiaal en infrastructuur.',
  'obs-uitspreken': 'Laat anderen uitspreken tijdens gesprekken.',
  'obs-reactie-feedback': 'Reageert respectvol op opmerkingen en feedback.',
  'obs-herinnering': 'Heeft regelmatig herinneringen nodig om afspraken na te leven.',
  'obs-praten': 'Praat met klasgenoten terwijl de leerkracht uitleg geeft.',
  'obs-reactie': 'Reageert niet altijd respectvol op opmerkingen en feedback.',
  'obs-storen': 'Onderbreekt soms het lesverloop of de werkmomenten van anderen.',
  'obs-op-tijd': 'Is op tijd aanwezig en klaar om te starten.',
  'obs-materiaal': 'Brengt het nodige materiaal voor de les mee.',
  'obs-taken': 'Houdt taken en afspraken goed bij.',
  'obs-voorbereid': 'Heeft het werk georganiseerd en is voorbereid op de les.',
  'obs-plannen': 'Plant het werk en volgt de planning op.',
  'obs-vergeten': 'Vergeet geregeld materiaal of opdrachten.',
  'obs-te-laat': 'Komt niet altijd op tijd naar de les.',
  'obs-planning': 'Heeft steun nodig om het werk te plannen en afspraken op te volgen.',
  'obs-onvoorbereid': 'Is niet altijd voorbereid op de les.',
};
function common(row: Row, domain: Domain, section: string): Choice {
  const [id, label, sentence, growthSentence, bullets] = row;
  const growthId = `growth-${id}`;
  growth.push({ id: growthId, sentence: growthSentence });
  const description = descriptions[id];
  if (!description) throw new Error(`Missing description: ${id}`);
  return { id, label, description, sentence, domain, growthIds: [growthId], source: { section, bullets } };
}
function basis(group: BasisGroup, domain: Domain, rows: readonly Row[]): BasisChoice[] {
  return rows.map(row => ({ ...common(row, domain, `basis-${group}`), kind: 'basis', group }));
}
function observations(domain: Domain, tone: Tone, rows: readonly Row[]): Observation[] {
  return rows.map(row => ({ ...common(row, domain, `${domain}-${tone}`), kind: 'observation', tone }));
}

export const basisChoices: readonly BasisChoice[] = [
  ...basis('positive', 'respect', [
    ['basis-respect', 'Respect', 'Je gaat respectvol om met klasgenoten en leerkrachten.', 'Blijf respectvol luisteren en reageren.', [1]],
    ['basis-afspraken', 'Afspraken nakomen', 'Je komt gemaakte afspraken consequent na.', 'Blijf afspraken consequent nakomen.', [7]],
  ]),
  ...basis('positive', 'learning', [
    ['basis-inzet', 'Inzet', 'Je werkt met aandacht en zet je in tijdens de lessen.', 'Blijf ook tijdens langere opdrachten aandachtig werken.', [3, 8]],
    ['basis-betrokkenheid', 'Betrokkenheid', 'Je doet actief mee en denkt mee tijdens de les.', 'Blijf actief meedenken tijdens de les.', [8]],
  ]),
  ...basis('positive', 'organisation', [
    ['basis-verantwoordelijkheid', 'Verantwoordelijkheid', 'Je neemt je taken en afspraken ernstig.', 'Blijf taken en afspraken zelfstandig opvolgen.', [5, 9]],
  ]),
  ...basis('positive', 'collaboration', [
    ['basis-klasklimaat', 'Positief klasklimaat', 'Je draagt bij aan een rustige en aangename sfeer in de klas.', 'Blijf bijdragen aan een rustige en aangename klassfeer.', [2, 4, 10]],
    ['basis-bedachtzaam', 'Bedachtzaam reageren', 'Je reageert bedachtzaam en gaat zorgvuldig om met anderen.', 'Blijf bedachtzaam reageren bij meningsverschillen.', [6]],
  ]),
  ...basis('neutral', 'respect', [
    ['basis-correct', 'Doorgaans correct', 'Je stelt je doorgaans correct op tijdens lessen en activiteiten.', 'Blijf de gemaakte afspraken consequent volgen.', [1, 2, 6]],
    ['basis-meeste-afspraken', 'Meeste afspraken', 'Je volgt de meeste afspraken, maar nog niet consequent.', 'Probeer afspraken ook zonder herinnering na te komen.', [8]],
  ]),
  ...basis('neutral', 'learning', [
    ['basis-wisselend', 'Wisselende inzet', 'Je werkt op sommige momenten actief mee en op andere minder.', 'Probeer ook op moeilijke momenten actief aan de taak te blijven werken.', [5]],
    ['basis-rustig', 'Rustige houding', 'Je bent rustig tijdens de les en neemt nog weinig actief deel.', 'Probeer tijdens de les vaker een vraag te stellen of een idee te delen.', [7]],
    ['basis-gemengd', 'Sterktes en werkpunten', 'Je gedrag tijdens de lessen toont zowel positieve punten als werkpunten.', 'Kies een werkpunt en oefen daar tijdens de volgende lessen op.', [3, 4, 9, 10]],
  ]),
  ...basis('workpoint', 'learning', [
    ['basis-meer-inzet', 'Meer inzet', 'Je werkt nog weinig actief mee tijdens de lessen.', 'Werk tijdens elke les actief mee aan de opdrachten.', [1, 4, 6, 9, 10]],
    ['basis-sturing', 'Taakgericht blijven', 'Je hebt geregeld extra sturing nodig om bij de opdracht te blijven.', 'Begin na de instructie en werk de opdracht stap voor stap af.', [5]],
    ['basis-afleiding', 'Concentratie', 'Je laat je regelmatig afleiden tijdens het werk.', 'Probeer tijdens het werk je aandacht bij de opdracht te houden.', [8]],
  ]),
  ...basis('workpoint', 'respect', [
    ['basis-herinneringen', 'Afspraken naleven', 'Je hebt geregeld herinneringen nodig om afspraken te volgen.', 'Probeer de gemaakte afspraken zelfstandig op te volgen.', [2]],
    ['basis-onrust', 'Rust in de klas', 'Je onderbreekt soms het lesverloop.', 'Laat anderen uitspreken tijdens de uitleg.', [3]],
  ]),
  ...basis('workpoint', 'organisation', [
    ['basis-keuzes', 'Verantwoordelijkheid opnemen', 'Je volgt afspraken over je eigen gedrag nog niet consequent op.', 'Controleer zelf of je de gemaakte afspraken bent nagekomen.', [7]],
  ]),
];

export const observationChoices: readonly Observation[] = [
  ...observations('learning', 'positive', [
    ['obs-start', 'Zelfstandig starten', 'Je begint na de instructie zelfstandig aan de opdracht.', 'Blijf ook bij nieuwe opdrachten zelfstandig aan de slag gaan.', [1]],
    ['obs-concentratie', 'Geconcentreerd werken', 'Je blijft ook tijdens langere opdrachten geconcentreerd werken.', 'Blijf je aandacht ook bij langere opdrachten vasthouden.', [2]],
    ['obs-vragen', 'Vragen stellen', 'Je stelt vragen wanneer iets niet duidelijk is.', 'Blijf vragen stellen wanneer je uitleg nodig hebt.', [3]],
    ['obs-interesse', 'Interesse tonen', 'Je toont interesse tijdens lessen en activiteiten.', 'Blijf actief meedenken tijdens de les.', [4]],
    ['obs-zorgvuldig', 'Zorgvuldig werken', 'Je werkt zorgvuldig en nauwkeurig.', 'Blijf je werk aandachtig controleren.', [5]],
    ['obs-feedback', 'Feedback toepassen', 'Je past ontvangen feedback toe in je gedrag.', 'Blijf feedback gebruiken om je gedrag bij te sturen.', [6]],
    ['obs-doorzetten', 'Doorzetten', 'Je blijft proberen wanneer een opdracht moeilijk wordt.', 'Blijf ook bij moeilijke opdrachten volhouden.', [7]],
    ['obs-initiatief', 'Initiatief nemen', 'Je neemt initiatief en denkt actief mee.', 'Blijf zelf voorstellen doen tijdens opdrachten.', [8]],
    ['obs-lestijd', 'Lestijd benutten', 'Je gebruikt de lestijd om aan de opdrachten te werken.', 'Blijf de beschikbare lestijd aan je opdrachten besteden.', [9]],
    ['obs-zelfstandig', 'Zelfstandig werken', 'Je werkt zelfstandig en doelgericht aan de opdracht.', 'Blijf opdrachten stap voor stap zelfstandig aanpakken.', [10]],
  ]),
  ...observations('learning', 'workpoint', [
    ['obs-late-start', 'Uitgestelde start', 'Je begint vaak pas te werken na extra aansporing.', 'Probeer na de instructie meteen aan de opdracht te beginnen.', [1]],
    ['obs-afleiding', 'Afleiding', 'Je verliest tijdens opdrachten gemakkelijk je aandacht.', 'Probeer tijdens het werk je aandacht bij de opdracht te houden.', [2, 3]],
    ['obs-opgeven', 'Snel opgeven', 'Je stopt soms snel met proberen wanneer iets moeilijk wordt.', 'Probeer bij een moeilijke opdracht nog een stap te zetten en vraag zo nodig hulp.', [4]],
    ['obs-tijdverlies', 'Lestijd gebruiken', 'Je gebruikt de beschikbare lestijd niet altijd om aan opdrachten te werken.', 'Besteed de werktijd aan de afgesproken opdracht.', [5, 10]],
    ['obs-afwachten', 'Initiatief afwachten', 'Je wacht vaak af in plaats van zelf initiatief te nemen.', 'Probeer zelf een volgende stap voor te stellen.', [6]],
    ['obs-wisselend', 'Wisselende betrokkenheid', 'Je deelname verschilt sterk van les tot les.', 'Probeer tijdens elke les actief mee te werken.', [7]],
    ['obs-instructie', 'Instructies opvolgen', 'Je volgt instructies niet altijd volledig op.', 'Neem de tijd om alle stappen van de instructie te volgen.', [8]],
    ['obs-tempo', 'Werktempo', 'Je werkt soms trager dan het afgesproken tempo.', 'Verdeel de opdracht in stappen en volg de afgesproken timing.', [9]],
  ]),
  ...observations('collaboration', 'positive', [
    ['obs-samenwerken', 'Vlot samenwerken', 'Je werkt vlot samen met verschillende klasgenoten.', 'Blijf samenwerken met verschillende klasgenoten.', [1]],
    ['obs-luisteren', 'Aandachtig luisteren', 'Je luistert aandachtig naar de mening van anderen.', 'Blijf tijdens groepswerk aandachtig luisteren naar de ideeën van je klasgenoten.', [2]],
    ['obs-helpen', 'Klasgenoten helpen', 'Je helpt klasgenoten op een respectvolle manier verder.', 'Blijf je klasgenoten op weg helpen wanneer ze vastzitten.', [3]],
    ['obs-sfeer', 'Aangename sfeer', 'Je draagt bij aan een aangename sfeer in de klas.', 'Blijf bijdragen aan een aangename klassfeer.', [4, 8]],
    ['obs-verschillen', 'Verschillen respecteren', 'Je toont begrip en respect voor verschillen tussen leerlingen.', 'Blijf rekening houden met verschillen in de groep.', [5]],
    ['obs-groepstaak', 'Constructief samenwerken', 'Je neemt tijdens groepswerk actief een taak op.', 'Blijf tijdens groepswerk actief een taak opnemen.', [6]],
    ['obs-aanmoedigen', 'Anderen ondersteunen', 'Je moedigt anderen aan en ondersteunt hen waar nodig.', 'Blijf anderen aanmoedigen en ondersteunen.', [7]],
    ['obs-meningsverschil', 'Meningsverschillen bespreken', 'Je bespreekt meningsverschillen met respect voor de ander.', 'Blijf bedachtzaam reageren bij meningsverschillen.', [9]],
    ['obs-behoeften', 'Rekening houden', 'Je houdt rekening met de behoeften van anderen.', 'Blijf aandacht hebben voor wat anderen nodig hebben.', [10]],
  ]),
  ...observations('collaboration', 'workpoint', [
    ['obs-groep-afwachten', 'Afwachten bij groepswerk', 'Je wacht tijdens groepswerk vaak af tot iemand een taak toewijst.', 'Probeer tijdens groepswerk zelf een taak voor te stellen.', [1]],
    ['obs-werk-overlaten', 'Werk overlaten aan anderen', 'Je laat anderen regelmatig het werk uitvoeren.', 'Neem bij het volgende groepswerk een afgesproken taak volledig op.', [2]],
    ['obs-niet-luisteren', 'Andere standpunten beluisteren', 'Je luistert niet altijd voldoende naar andere standpunten.', 'Luister naar het standpunt van de ander voordat je reageert.', [3]],
    ['obs-kwetsend', 'Kwetsende opmerkingen', 'Je opmerkingen worden soms als kwetsend ervaren.', 'Kies woorden die rekening houden met de gevoelens van anderen.', [4]],
    ['obs-impulsief', 'Meteen reageren', 'Je reageert soms voordat anderen hun standpunt hebben uitgelegd.', 'Laat de ander eerst uitspreken en neem even de tijd voor je reageert.', [5]],
    ['obs-conflict', 'Conflicten', 'Je raakt soms betrokken bij conflicten met klasgenoten.', 'Bespreek een meningsverschil rustig en vraag zo nodig hulp.', [6]],
    ['obs-gevoelens', 'Gevoelens van anderen', 'Je houdt niet altijd rekening met de gevoelens van anderen.', 'Sta even stil bij het effect van je woorden op de ander.', [7]],
    ['obs-groepsonrust', 'Onrust in de groep', 'Je gedrag zorgt soms voor onrust in de groep.', 'Draag tijdens het samenwerken bij aan rust in de groep.', [8]],
    ['obs-samenwerken-groei', 'Samenwerking oefenen', 'Je hebt nog moeite om samen aan een taak te werken.', 'Spreek met je groep af welke taak je opneemt en luister naar elkaar.', [9, 10]],
  ]),
  ...observations('respect', 'positive', [
    ['obs-afspraken', 'Afspraken naleven', 'Je volgt de klas- en schoolafspraken consequent.', 'Blijf de klas- en schoolafspraken consequent toepassen.', [1]],
    ['obs-beleefd', 'Beleefd communiceren', 'Je spreekt klasgenoten en leerkrachten beleefd aan.', 'Blijf ook bij meningsverschillen beleefd reageren.', [2]],
    ['obs-materiaalzorg', 'Zorg voor materiaal', 'Je gaat zorgvuldig om met materiaal en infrastructuur.', 'Blijf materiaal en de leeromgeving zorgvuldig gebruiken.', [3]],
    ['obs-uitspreken', 'Anderen laten uitspreken', 'Je laat anderen uitspreken tijdens gesprekken.', 'Blijf anderen de tijd geven om hun idee af te maken.', [4]],
    ['obs-reactie-feedback', 'Respectvol op feedback reageren', 'Je reageert respectvol op opmerkingen en feedback.', 'Blijf luisteren naar feedback en reageer respectvol.', [5]],
  ]),
  ...observations('respect', 'workpoint', [
    ['obs-herinnering', 'Herinnering aan afspraken', 'Je hebt regelmatig herinneringen nodig om afspraken na te leven.', 'Probeer de gemaakte afspraken zelfstandig op te volgen.', [1, 5, 6, 9]],
    ['obs-praten', 'Praten tijdens uitleg', 'Je praat met klasgenoten terwijl de leerkracht uitleg geeft.', 'Wacht met praten tot de uitleg afgerond is.', [2]],
    ['obs-reactie', 'Reactie op opmerkingen', 'Je reageert niet altijd respectvol op opmerkingen en feedback.', 'Luister naar de opmerking en reageer op een rustige, respectvolle manier.', [3, 8]],
    ['obs-storen', 'Storend gedrag', 'Je onderbreekt soms het lesverloop of de werkmomenten van anderen.', 'Help de rust te bewaren door tijdens werkmomenten bij je opdracht te blijven.', [4, 7, 10]],
  ]),
  ...observations('organisation', 'positive', [
    ['obs-op-tijd', 'Op tijd', 'Je bent op tijd aanwezig en klaar om te starten.', 'Blijf op tijd aanwezig en klaar om te starten.', [1]],
    ['obs-materiaal', 'Materiaal in orde', 'Je brengt het nodige materiaal voor de les mee.', 'Blijf het nodige materiaal voor de les meebrengen.', [2]],
    ['obs-taken', 'Taken bijhouden', 'Je houdt je taken en afspraken goed bij.', 'Blijf goed bijhouden welke taken wanneer klaar moeten zijn.', [3]],
    ['obs-voorbereid', 'Voorbereid', 'Je hebt je werk georganiseerd en bent voorbereid op de les.', 'Blijf voor de les je voorbereiding en materiaal nakijken.', [4]],
    ['obs-plannen', 'Werk plannen', 'Je plant je werk en volgt je planning op.', 'Blijf je werk verdelen en de planning opvolgen.', [5]],
  ]),
  ...observations('organisation', 'workpoint', [
    ['obs-vergeten', 'Materiaal of opdrachten vergeten', 'Je vergeet geregeld materiaal of opdrachten.', 'Controleer voor de les je materiaal en de afgesproken opdrachten.', [1]],
    ['obs-te-laat', 'Te laat', 'Je komt niet altijd op tijd naar de les.', 'Zorg dat je op tijd in de les bent en samen met de klas kunt starten.', [2]],
    ['obs-planning', 'Planning', 'Je hebt steun nodig om je werk te plannen en afspraken op te volgen.', 'Kijk op een vast moment na welke taken en deadlines eraan komen.', [3, 5]],
    ['obs-onvoorbereid', 'Les voorbereiden', 'Je bent niet altijd voorbereid op de les.', 'Kijk voor de les na welke voorbereiding nodig is.', [4]],
  ]),
];
export const growthSuggestions: readonly GrowthSuggestion[] = growth;

export const contentRelations: readonly ContentRelation[] = [
  { kind: 'overlap', ids: ['basis-inzet', 'obs-lestijd'], reason: 'Beide beschrijven inzet tijdens de les.' },
  { kind: 'overlap', ids: ['basis-afleiding', 'obs-afleiding'], reason: 'Beide beschrijven afleiding tijdens opdrachten.' },
  { kind: 'overlap', ids: ['basis-herinneringen', 'obs-herinnering'], reason: 'Beide beschrijven herinneringen aan afspraken.' },
  { kind: 'overlap', ids: ['basis-afspraken', 'obs-afspraken'], reason: 'Beide beschrijven het consequent volgen van afspraken.' },
  { kind: 'overlap', ids: ['basis-onrust', 'obs-storen'], reason: 'Beide beschrijven het onderbreken van het lesverloop.' },
  { kind: 'overlap', ids: ['basis-klasklimaat', 'obs-sfeer'], reason: 'Beide beschrijven een aangename klassfeer.' },
  { kind: 'overlap', ids: ['basis-wisselend', 'obs-wisselend'], reason: 'Beide beschrijven wisselende deelname.' },
  { kind: 'overlap', ids: ['obs-start', 'obs-zelfstandig'], reason: 'Zelfstandig starten is een onderdeel van zelfstandig werken.' },
  { kind: 'overlap', ids: ['obs-afleiding', 'obs-tijdverlies'], reason: 'Afleiding en verloren werktijd kunnen hetzelfde moment beschrijven.' },
  { kind: 'overlap', ids: ['obs-groep-afwachten', 'obs-werk-overlaten'], reason: 'Beide kunnen een beperkte eigen bijdrage bij groepswerk beschrijven.' },
  { kind: 'overlap', ids: ['obs-groepsonrust', 'obs-storen'], reason: 'Beide kunnen dezelfde verstoring beschrijven.' },
  { kind: 'overlap', ids: ['obs-taken', 'obs-plannen'], reason: 'Beide beschrijven het opvolgen van werk en afspraken.' },
  { kind: 'contradiction', ids: ['obs-start', 'obs-late-start'], reason: 'Zelfstandig starten en pas na aansporing starten vragen om context.' },
  { kind: 'contradiction', ids: ['obs-concentratie', 'obs-afleiding'], reason: 'Aandacht vasthouden en gemakkelijk afgeleid raken vragen om context.' },
  { kind: 'contradiction', ids: ['obs-doorzetten', 'obs-opgeven'], reason: 'Volhouden en snel opgeven vragen om context.' },
  { kind: 'contradiction', ids: ['obs-initiatief', 'obs-afwachten'], reason: 'Initiatief nemen en afwachten vragen om context.' },
  { kind: 'contradiction', ids: ['obs-lestijd', 'obs-tijdverlies'], reason: 'Deze uitspraken over het gebruik van lestijd vragen om context.' },
  { kind: 'contradiction', ids: ['obs-groepstaak', 'obs-werk-overlaten'], reason: 'Actief een taak opnemen en werk overlaten vragen om context.' },
  { kind: 'contradiction', ids: ['obs-luisteren', 'obs-niet-luisteren'], reason: 'Deze uitspraken over luisteren vragen om context.' },
  { kind: 'contradiction', ids: ['obs-behoeften', 'obs-gevoelens'], reason: 'Deze uitspraken over rekening houden met anderen en hun gevoelens vragen om context.' },
  { kind: 'contradiction', ids: ['obs-afspraken', 'obs-herinnering'], reason: 'Consequent afspraken volgen en regelmatig herinneringen nodig hebben vragen om context.' },
  { kind: 'contradiction', ids: ['basis-afspraken', 'obs-herinnering'], reason: 'De brede basiszin past mogelijk niet bij deze observatie over afspraken.' },
  { kind: 'contradiction', ids: ['basis-afspraken', 'basis-herinneringen'], reason: 'Deze basiszinnen beschrijven verschillende naleving van afspraken.' },
  { kind: 'contradiction', ids: ['basis-afleiding', 'obs-concentratie'], reason: 'De basiszin over afleiding vraagt context bij de observatie over concentratie.' },
  { kind: 'contradiction', ids: ['basis-sturing', 'obs-zelfstandig'], reason: 'Extra sturing en zelfstandig werken vragen om context.' },
  { kind: 'contradiction', ids: ['obs-uitspreken', 'obs-impulsief'], reason: 'Anderen laten uitspreken en voortijdig reageren vragen om context.' },
  { kind: 'contradiction', ids: ['obs-reactie-feedback', 'obs-reactie'], reason: 'Deze reacties op feedback vragen om context.' },
  { kind: 'contradiction', ids: ['obs-op-tijd', 'obs-te-laat'], reason: 'Deze uitspraken over op tijd komen vragen om context.' },
  { kind: 'contradiction', ids: ['obs-materiaal', 'obs-vergeten'], reason: 'Materiaal meebrengen en geregeld vergeten vragen om context.' },
  { kind: 'contradiction', ids: ['obs-voorbereid', 'obs-onvoorbereid'], reason: 'Deze uitspraken over voorbereiding vragen om context.' },
  { kind: 'contradiction', ids: ['obs-plannen', 'obs-planning'], reason: 'Zelf planning opvolgen en hierbij steun nodig hebben vragen om context.' },
];
