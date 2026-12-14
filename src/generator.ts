import { basisChoices, observationChoices, contentRelations, type ContentRelation } from './data/feedback';

export interface FeedbackInput { basisId: string; observationIds: string[]; example: string }
export interface CommentInput extends FeedbackInput { growth: string }
export interface CommentResult { text: string; warnings: ContentRelation[]; omitted: string[] }
/** Replaceable boundary: a future generator receives the same structured input. */
export type CommentGenerator = (input: CommentInput) => CommentResult;
/** Only generated prose is normalized; the editor and clipboard keep exact text. */
const paragraphPart = (text: string) => text.replace(/\s+/gu, ' ').trim();
const sentencePart = (text: string) => {
  const normalized = paragraphPart(text);
  return normalized && !/[.!?…]["'”’)]?$/u.test(normalized) ? `${normalized}.` : normalized;
};
export const generateComment: CommentGenerator = input => {
  const basis = basisChoices.find(choice => choice.id === input.basisId);
  if (!basis) return { text: '', warnings: [], omitted: [] };
  const observations = [...new Set(input.observationIds)].slice(0, 2)
    .map(id => observationChoices.find(choice => choice.id === id)).filter(choice => choice !== undefined);
  const selected = [basis, ...observations];
  const relations = contentRelations.filter(relation => relation.ids.every(id => selected.some(choice => choice.id === id)));
  const kept: typeof selected = [basis];
  const omitted: string[] = [];
  for (const choice of observations) {
    if (kept.some(previous => previous.sentence === choice.sentence || relations.some(relation => relation.kind === 'overlap' && relation.ids.includes(previous.id) && relation.ids.includes(choice.id)))) omitted.push(choice.label);
    else kept.push(choice);
  }
  const tone = (choice: typeof selected[number]) => choice.kind === 'basis' ? choice.group : choice.tone;
  const positives = kept.filter(choice => tone(choice) === 'positive');
  const neutral = kept.filter(choice => tone(choice) === 'neutral');
  const workpoints = kept.filter(choice => tone(choice) === 'workpoint');
  const parts: string[] = [];
  // Encouragement is an invitation, never an invented observation or progress claim.
  if (!positives.length && !neutral.length) parts.push('Je kunt stap voor stap aan je gedrag werken.');
  parts.push(...positives.map(choice => choice.sentence), ...neutral.map(choice => choice.sentence));
  if (workpoints.length) {
    const [first, ...rest] = workpoints;
    parts.push(`Een aandachtspunt: ${first.sentence.replace(/^Je /u, 'je ')}`);
    parts.push(...rest.map(choice => choice.sentence));
  }
  // Never infer the tone or rewrite the wording of a teacher's free note.
  const example = sentencePart(input.example);
  if (example) parts.push(example);
  const growth = sentencePart(input.growth);
  if (growth && !parts.includes(growth)) parts.push(growth);
  return { text: parts.map(paragraphPart).join(' '), warnings: relations.filter(relation => relation.kind === 'contradiction'), omitted };
};
