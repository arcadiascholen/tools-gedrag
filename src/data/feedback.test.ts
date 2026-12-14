import { describe, expect, it } from 'vitest';
import { basisChoices, contentRelations, domains, growthSuggestions, observationChoices } from './feedback';

const choices = [...basisChoices, ...observationChoices];
describe('Feedbackdatabank', () => {
  it('heeft stabiele unieke ids voor alle keuzes en groeivoorstellen', () => {
    const ids = [...choices, ...growthSuggestions].map(item => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    ids.forEach(id => expect(id).toMatch(/^[a-z]+(?:-[a-z]+)+$/));
  });
  it('dekt alle basisgroepen en beide tonen in ieder domein', () => {
    expect(new Set(basisChoices.map(item => item.group))).toEqual(new Set(['positive', 'neutral', 'workpoint']));
    for (const domain of Object.keys(domains)) {
      expect(new Set(observationChoices.filter(item => item.domain === domain).map(item => item.tone))).toEqual(new Set(['positive', 'workpoint']));
    }
  });
  it('levert concrete teksten met bestaande passende groeiverwijzingen', () => {
    for (const item of choices) {
      expect(item.label.trim().length).toBeGreaterThan(2);
      expect(item.description.trim().length).toBeGreaterThan(10);
      expect(item.sentence).toMatch(/^Je .+\.$/);
      expect(item.growthIds.length).toBeGreaterThan(0);
      for (const id of item.growthIds) {
        const proposal = growthSuggestions.find(growth => growth.id === id);
        expect(proposal?.sentence).toMatch(/^[A-Z].{15,}\.$/);
      }
    }
  });
  it('verantwoordt iedere oorspronkelijke PDF-bullet van basis en observaties', () => {
    const sections = { 'basis-positive': 10, 'basis-neutral': 10, 'basis-workpoint': 10, 'learning-positive': 10, 'learning-workpoint': 10, 'collaboration-positive': 10, 'collaboration-workpoint': 10, 'respect-positive': 5, 'respect-workpoint': 10, 'organisation-positive': 5, 'organisation-workpoint': 5 };
    expect(new Set(choices.map(item => item.source.section))).toEqual(new Set(Object.keys(sections)));
    for (const [section, count] of Object.entries(sections)) {
      const bullets = choices.filter(item => item.source.section === section).flatMap(item => [...item.source.bullets]);
      expect([...new Set(bullets)].sort((a, b) => a - b)).toEqual(Array.from({ length: count }, (_, i) => i + 1));
    }
  });
  it('gebruikt alleen geldige, verschillende ids en unieke ongerichte relaties', () => {
    const ids = new Set(choices.map(item => item.id));
    const pairs = new Set<string>();
    for (const relation of contentRelations) {
      relation.ids.forEach(id => expect(ids.has(id)).toBe(true));
      expect(relation.ids[0]).not.toBe(relation.ids[1]);
      const key = [...relation.ids].sort().join(':');
      expect(pairs.has(key)).toBe(false);
      pairs.add(key);
      expect(relation.reason.length).toBeGreaterThan(15);
    }
  });
  it('bewaart de representatieve broninhoud en semantische waarschuwingen', () => {
    for (const id of ['obs-start', 'obs-vragen', 'obs-doorzetten', 'obs-materiaalzorg', 'obs-vergeten']) {
      expect(observationChoices.some(item => item.id === id)).toBe(true);
    }
    expect(contentRelations).toContainEqual(expect.objectContaining({ kind: 'overlap', ids: ['basis-afleiding', 'obs-afleiding'] }));
    expect(contentRelations).toContainEqual(expect.objectContaining({ kind: 'contradiction', ids: ['obs-op-tijd', 'obs-te-laat'] }));
    expect(contentRelations).toContainEqual(expect.objectContaining({ kind: 'contradiction', ids: ['basis-sturing', 'obs-zelfstandig'] }));
  });
});
