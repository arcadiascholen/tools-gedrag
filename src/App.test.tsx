import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('Startpagina', () => {
  it('legt het doel en de vier toekomstige stappen in volgorde uit', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Feedback die helpt groeien.');
    const steps = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(steps).toHaveLength(4);
    expect(steps.map(step => within(step).getByRole('heading').textContent)).toEqual(['Basis', 'Observaties', 'Groei', 'Commentaar']);
    expect(screen.getByText(/De interactieve stappen worden in een volgende versie toegevoegd/)).toBeVisible();
  });
  it('vermeldt de gegevensafspraken en biedt echte navigatie naar het overzicht', () => {
    render(<App />);
    expect(screen.getByText(/bewaart geen gegevens en gebruikt geen AI/)).toBeVisible();
    expect(screen.getByRole('link', { name: /Ontdek de vier stappen/ })).toHaveAttribute('href', '#werkwijze');
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });
});
