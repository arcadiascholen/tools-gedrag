import { basisChoices, observationChoices, growthSuggestions } from './data/feedback';

/** Workpoint observations first; prefer the basis domain, then database order.
 * A workpoint basis outranks positive observations. Otherwise positive observations
 * encourage existing behaviour. With no candidate, use the basis growth link.
 * Selection order and the optional free example never influence this rule.
 */
export function suggestGrowth(basisId: string, observationIds: readonly string[]): string {
  const basis = basisChoices.find(choice => choice.id === basisId);
  if (!basis) return '';
  const selected = observationChoices.filter(choice => observationIds.includes(choice.id));
  const workpoints = selected.filter(choice => choice.tone === 'workpoint');
  const candidates = workpoints.length ? workpoints : basis.group === 'workpoint' ? [] : selected;
  const preferred = candidates.find(choice => choice.domain === basis.domain) ?? candidates[0] ?? basis;
  return growthSuggestions.find(growth => growth.id === preferred.growthIds[0])?.sentence ?? '';
}
