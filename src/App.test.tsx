import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from './App';

function start() { render(<App />); fireEvent.click(screen.getByRole('radio', { name: /^Respect / })); fireEvent.click(screen.getByRole('button', { name: 'Volgende' })); }
describe('Feedback invoeren', () => {
  it('zet navigatiefocus meteen en verplaatst die niet opnieuw bij tekstwijzigingen', () => {
    start();
    expect(screen.getByRole('heading', { name: 'Observaties' })).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'Overslaan' }));
    expect(screen.getByRole('heading', { name: 'Groei' })).toHaveFocus();
    const field = screen.getByRole('textbox', { name: 'Groeizin' });
    field.focus();
    fireEvent.change(field, { target: { value: 'Een eigen groeizin.' } });
    expect(field).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'Volgende' }));
    expect(screen.getByRole('heading', { name: 'Commentaar' })).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'Vorige' }));
    expect(screen.getByRole('heading', { name: 'Groei' })).toHaveFocus();
  });
  it('vraagt een basis en zet focus op de keuze', () => {
    render(<App />); fireEvent.click(screen.getByRole('button', { name: 'Volgende' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Kies één basispunt');
    expect(screen.getByRole('radio', { name: /^Respect / })).toHaveFocus();
  });
  it('beperkt gecombineerde observaties tot twee en laat verwijderen vanuit ander filter toe', () => {
    start(); fireEvent.click(screen.getByRole('checkbox', { name: /^Zelfstandig starten / }));
    fireEvent.click(screen.getByRole('radio', { name: 'Werkpunten' }));
    fireEvent.click(screen.getByRole('checkbox', { name: /^Afleiding / }));
    expect(screen.getByRole('checkbox', { name: /^Uitgestelde start / })).toBeDisabled();
    expect(screen.getByRole('status')).toHaveTextContent('Maximum bereikt');
    fireEvent.click(screen.getByRole('button', { name: 'Verwijder Zelfstandig starten' }));
    expect(screen.getByRole('checkbox', { name: /^Uitgestelde start / })).toBeEnabled();
    fireEvent.click(screen.getByRole('checkbox', { name: /^Uitgestelde start / }));
    expect(screen.getByRole('status')).toHaveTextContent('2 van 2');
  });
  it('behoudt invoer bij teruggaan en vooruitgaan', () => {
    start(); fireEvent.click(screen.getByRole('checkbox', { name: /^Zelfstandig starten / }));
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Begon meteen aan de opdracht.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Volgende' }));
    fireEvent.click(screen.getByRole('button', { name: 'Vorige' }));
    expect(screen.getByRole('textbox')).toHaveValue('Begon meteen aan de opdracht.');
    expect(screen.getByRole('checkbox', { name: /^Zelfstandig starten / })).toBeChecked();
    fireEvent.click(screen.getByRole('button', { name: 'Vorige' }));
    expect(screen.getByRole('radio', { name: /^Respect / })).toBeChecked();
  });
  it('laat lege observaties overslaan zonder een resultaat te verzinnen', () => {
    start(); fireEvent.click(screen.getByRole('button', { name: 'Overslaan' }));
    expect(screen.getByRole('heading', { name: 'Groei' })).toBeVisible();
    expect(screen.getByRole('textbox', { name: 'Groeizin' })).toHaveValue('Blijf respectvol luisteren en reageren.');
  });
  it('actualiseert een onbewerkte suggestie en behoudt daarna eigen tekst tot expliciete vervanging', () => {
    start(); fireEvent.click(screen.getByRole('button', { name: 'Overslaan' }));
    fireEvent.click(screen.getByRole('button', { name: 'Vorige' }));
    fireEvent.click(screen.getByRole('checkbox', { name: /^Zelfstandig starten / }));
    fireEvent.click(screen.getByRole('button', { name: 'Volgende' }));
    expect(screen.getByRole('textbox')).toHaveValue('Blijf ook bij nieuwe opdrachten zelfstandig aan de slag gaan.');
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Blijf rustig starten.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Vorige' }));
    fireEvent.click(screen.getByRole('button', { name: 'Vorige' }));
    fireEvent.click(screen.getByRole('radio', { name: /^Meer inzet / }));
    fireEvent.click(screen.getByRole('button', { name: 'Volgende' }));
    fireEvent.click(screen.getByRole('button', { name: 'Volgende' }));
    expect(screen.getByRole('textbox')).toHaveValue('Blijf rustig starten.');
    fireEvent.click(screen.getByRole('button', { name: 'Nieuw voorstel gebruiken' }));
    expect(screen.getByRole('textbox')).toHaveValue('Werk tijdens elke les actief aan de opdrachten mee.');
  });
  it('laat een lege groeizin herstellen en bewust overslaan', () => {
    start(); fireEvent.click(screen.getByRole('button', { name: 'Overslaan' }));
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '  ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Voorstel herstellen' }));
    expect(screen.getByRole('textbox')).toHaveValue('Blijf respectvol luisteren en reageren.');
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'Zonder groeizin doorgaan' }));
    expect(screen.getByRole('heading', { name: 'Commentaar' })).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Vorige' }));
    expect(screen.getByRole('textbox')).toHaveValue('');
  });
  it('actualiseert onbewerkt commentaar en behoudt een bewust leeggemaakte eindtekst', () => {
    start(); fireEvent.click(screen.getByRole('button', { name: 'Overslaan' }));
    fireEvent.click(screen.getByRole('button', { name: 'Volgende' }));
    expect(screen.getByRole('textbox')).toHaveValue('Je gaat respectvol om met klasgenoten en leerkrachten.\n\nBlijf respectvol luisteren en reageren.');
    fireEvent.click(screen.getByRole('button', { name: 'Vorige' }));
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Een eigen groeizin.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Volgende' }));
    expect(screen.getByRole('textbox')).toHaveValue('Je gaat respectvol om met klasgenoten en leerkrachten.\n\nEen eigen groeizin.');
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '' } });
    expect(screen.getByRole('button', { name: 'Kopieer commentaar' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Vorige' }));
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Andere groei.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Volgende' }));
    expect(screen.getByRole('textbox')).toHaveValue('');
    expect(screen.getByRole('button', { name: 'Nieuw voorstel bekijken' })).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Volgende leerling' }));
    expect(screen.getByRole('heading', { name: 'Basis' })).toBeVisible();
  });
  it('negeert een late kopieerbelofte na bewerken en vraagt bevestiging voor de nieuwe tekst', async () => {
    let finish!: () => void;
    const writeText = vi.fn(() => new Promise<void>(resolve => { finish = resolve; }));
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    start(); fireEvent.click(screen.getByRole('button', { name: 'Overslaan' }));
    fireEvent.click(screen.getByRole('button', { name: 'Volgende' }));
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Oude tekst' } });
    fireEvent.click(screen.getByRole('button', { name: 'Kopieer commentaar' }));
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Nieuwe tekst' } });
    await act(async () => finish());
    expect(writeText).toHaveBeenCalledWith('Oude tekst');
    expect(screen.queryByText('Commentaar gekopieerd.')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Volgende leerling' }));
    expect(screen.getByRole('group', { name: 'Invoer wissen' })).toBeVisible();
  });
});
