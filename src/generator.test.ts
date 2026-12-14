import { describe, expect, it } from 'vitest';
import { generateComment } from './generator';
const input = { basisId: 'basis-afspraken', observationIds: [], example: '', growth: '' };
describe('Lokale commentaargenerator', () => {
  it('behoudt de jij-vorm bij afwijkende persoonsvormen en wederkerende werkwoorden', () => {
    const text = generateComment({ ...input, basisId: 'basis-rustig', observationIds: ['obs-voorbereid', 'obs-feedback'] }).text;
    expect(text).toContain('Je bent rustig tijdens de les en neemt nog weinig actief deel.');
    expect(text).toContain('Je hebt je werk georganiseerd en bent voorbereid op de les.');
    expect(text).toContain('Je past ontvangen feedback toe in je gedrag.');
  });
  it('verbetert eigen grammatica en spelling nooit automatisch', () => {
    const example = '  Bent rustig, me boek licht klaar.  ';
    const growth = 'Hebt aandacht, en probeer nog is.';
    expect(generateComment({ ...input, example, growth }).text).toContain(`Bent rustig, me boek licht klaar. ${growth}`);
  });
  it('gebruikt de gekozen basis en levert verschillende teksten', () => {
    expect(generateComment(input).text).toBe('Je komt gemaakte afspraken consequent na.');
    expect(generateComment({ ...input, basisId: 'basis-respect' }).text).not.toBe(generateComment(input).text);
  });
  it('beperkt bekende overlap en dubbele ids zonder de invoer te veranderen', () => {
    const data = { ...input, observationIds: ['obs-afspraken', 'obs-afspraken'] };
    expect(generateComment(data).omitted).toEqual(['Afspraken naleven']);
    expect(generateComment(data).text).not.toContain('klas- en schoolafspraken');
    expect(data.observationIds).toHaveLength(2);
  });
  it('behoudt tegenstrijdige inhoud en waarschuwt', () => {
    const result = generateComment({ ...input, observationIds: ['obs-herinnering'] });
    expect(result.warnings).toHaveLength(1);
    expect(result.text).toContain('herinneringen');
  });
  it('normaliseert alleen whitespace van de eigen inhoud en voegt ontbrekende eindpunctie toe', () => {
    const example = '  Bij de opdracht:\nmeteen gestart!  ';
    const text = generateComment({ ...input, example, growth: '  Mijn\tgroeizin  ' }).text;
    expect(text).toContain('Bij de opdracht: meteen gestart! Mijn groeizin.');
    expect(text).not.toMatch(/\s{2}|[\r\n\t]/u);
  });
  it.each([
    ['basis-respect', ['obs-late-start']],
    ['basis-meer-inzet', ['obs-samenwerken']],
    ['basis-meer-inzet', ['obs-late-start', 'obs-samenwerken']],
  ])('ordent sterkte voor werkpunt en sluit af met de gekozen groei: %s %s', (basisId, observationIds) => {
    const text = generateComment({ ...input, basisId, observationIds, growth: 'Zet de volgende stap.' }).text;
    const positive = basisId === 'basis-respect' ? 'respectvol om' : 'vlot samen';
    const workpoint = basisId === 'basis-respect' ? 'vaak pas' : 'nog weinig';
    expect(text.indexOf(positive)).toBeLessThan(text.indexOf(workpoint));
    expect(text.indexOf(workpoint)).toBeLessThan(text.indexOf('Zet de volgende stap.'));
    expect(text).not.toMatch(/\s{2}|[\r\n\t]/u);
  });
  it('ondersteunt alleen werkpunten zonder lof, vooruitgang of groei te verzinnen', () => {
    const text = generateComment({ ...input, basisId: 'basis-onrust', observationIds: ['obs-praten'] }).text;
    expect(text.startsWith('Je kunt stap voor stap aan je gedrag werken.')).toBe(true);
    expect(text).toContain('je onderbreekt soms het lesverloop.');
    expect(text).toContain('Je praat met klasgenoten terwijl de leerkracht uitleg geeft.');
    expect(text).not.toMatch(/goed|respectvol|vooruitgang|Blijf|Laat anderen/u);
  });
  it('voegt bij alleen positieve inhoud geen werkpunt toe en houdt een lege groei leeg', () => {
    const text = generateComment({ ...input, observationIds: ['obs-helpen'], growth: ' \n ' }).text;
    expect(text).toContain('Je helpt klasgenoten op een respectvolle manier verder.');
    expect(text).not.toMatch(/aandachtspunt|maar|Blijf|Probeer/u);
  });
  it.each(['Meteen gestart!', 'Een vraag gesteld?', 'Een stap gezet.', 'Hij zei: “Goed!”'])('behoudt eindpunctie van de eigen aanvulling: %s', example => {
    expect(generateComment({ ...input, example }).text.endsWith(example)).toBe(true);
  });
  it('herhaalt een identieke groeizin niet en wijzigt de oorspronkelijke invoer niet', () => {
    const data = { ...input, example: '  Een\nstap gezet.  ', growth: 'Een stap gezet.' };
    const result = generateComment(data);
    expect(result.text.match(/Een stap gezet\./gu)).toHaveLength(1);
    expect(data.example).toBe('  Een\nstap gezet.  ');
  });
  it('behoudt nuance en tegenstrijdigheden zonder verklarende context te verzinnen', () => {
    const result = generateComment({ ...input, basisId: 'basis-afleiding', observationIds: ['obs-concentratie'] });
    expect(result.warnings).toHaveLength(1);
    expect(result.text).toContain('ook tijdens langere opdrachten');
    expect(result.text).toContain('regelmatig afleiden');
    expect(result.text).not.toMatch(/maar|toch|hoewel|soms wel/u);
  });
  it('hanteert lege en onbekende invoer en maximaal twee observaties', () => {
    expect(generateComment({ ...input, basisId: '' }).text).toBe('');
    expect(generateComment({ ...input, observationIds: ['obs-start', 'obs-vragen', 'obs-feedback'], example: '  ', growth: ' ' }).text).not.toContain('feedback');
  });
});
