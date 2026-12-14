import { basisChoices, observationChoices, contentRelations, type ContentRelation } from './data/feedback';

export interface FeedbackInput { basisId: string; observationIds: string[]; example: string }
export interface CommentInput extends FeedbackInput { growth: string }
export interface CommentResult { text: string; warnings: ContentRelation[]; omitted: string[] }
/** Replaceable boundary: a future generator receives the same structured input. */
export type CommentGenerator = (input: CommentInput) => CommentResult;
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
  // Free notes are literal: never trim, rewrite or infer behaviour from them.
  const parts = kept.map(choice => choice.sentence);
  if (input.example.trim()) parts.push(input.example);
  if (input.growth.trim() && !parts.includes(input.growth)) parts.push(input.growth);
  return { text: parts.join('\n\n'), warnings: relations.filter(relation => relation.kind === 'contradiction'), omitted };
};
