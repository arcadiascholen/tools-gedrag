import { describe, expect, it } from 'vitest';
import { suggestGrowth } from './growth';

describe('groeiprioriteit', () => {
  it('kiest materiaalvoorbereiding boven een positieve observatie', () => {
    expect(suggestGrowth('basis-respect', ['obs-vergeten', 'obs-start'])).toBe('Controleer voor de les je materiaal en de afgesproken opdrachten.');
  });
  it('kiest bij meerdere werkpunten het basisdomein', () => {
    expect(suggestGrowth('basis-respect', ['obs-afleiding', 'obs-praten'])).toBe('Wacht met praten tot de uitleg afgerond is.');
  });
  it('gebruikt vaste databankvolgorde ongeacht selectievolgorde', () => {
    expect(suggestGrowth('basis-respect', ['obs-vergeten', 'obs-afleiding'])).toBe(suggestGrowth('basis-respect', ['obs-afleiding', 'obs-vergeten']));
  });
  it('valt terug op de basis zonder observaties', () => {
    expect(suggestGrowth('basis-respect', [])).toBe('Blijf respectvol luisteren en reageren.');
  });
  it('laat een werkpuntbasis voorgaan op positieve observaties', () => {
    expect(suggestGrowth('basis-afleiding', ['obs-start'])).toBe('Probeer tijdens het werk je aandacht bij de opdracht te houden.');
  });
  it('moedigt positieve keuzes aan zonder tekortkoming', () => {
    expect(suggestGrowth('basis-respect', ['obs-start'])).toBe('Blijf ook bij nieuwe opdrachten zelfstandig aan de slag gaan.');
  });
  it('verzint geen standaard bij een ontbrekende basis', () => {
    expect(suggestGrowth('', ['obs-start'])).toBe('');
  });
});
