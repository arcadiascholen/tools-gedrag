import { describe, expect, it } from 'vitest';
import { generateComment } from './generator';
const input = { basisId: 'basis-afspraken', observationIds: [], example: '', growth: '' };
describe('Lokale commentaargenerator', () => {
  it('behoudt de jij-vorm bij afwijkende persoonsvormen en wederkerende werkwoorden', () => {
    const text = generateComment({ ...input, basisId: 'basis-rustig', observationIds: ['obs-voorbereid', 'obs-feedback'] }).text;
    expect(text).toBe('Je bent rustig tijdens de les en neemt nog weinig actief deel.\n\nJe hebt je werk georganiseerd en bent voorbereid op de les.\n\nJe past ontvangen feedback toe in je gedrag.');
  });
  it('verbetert eigen grammatica en spelling nooit automatisch', () => {
    const example = '  Bent rustig, me boek licht klaar.  ';
    const growth = 'Hebt aandacht, en probeer nog is.';
    expect(generateComment({ ...input, example, growth }).text).toBe(`Je komt gemaakte afspraken consequent na.\n\n${example}\n\n${growth}`);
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
  it('neemt een eigen notitie en groeizin letterlijk over', () => {
    const example = '  Bij de opdracht:\nmeteen gestart!  ';
    expect(generateComment({ ...input, example, growth: 'Mijn groeizin.' }).text).toBe(`Je komt gemaakte afspraken consequent na.\n\n${example}\n\nMijn groeizin.`);
  });
  it('hanteert lege en onbekende invoer en maximaal twee observaties', () => {
    expect(generateComment({ ...input, basisId: '' }).text).toBe('');
    expect(generateComment({ ...input, observationIds: ['obs-start', 'obs-vragen', 'obs-feedback'], example: '  ', growth: ' ' }).text).not.toContain('feedback');
  });
});
