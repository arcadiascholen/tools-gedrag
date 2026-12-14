import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

function start() { render(<App />); fireEvent.click(screen.getByRole('radio', { name: /^Respect / })); fireEvent.click(screen.getByRole('button', { name: 'Volgende' })); }
describe('Feedback invoeren', () => {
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
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });
});
