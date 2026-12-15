import type { CommentInput } from './generator';

export type AiTone = 'coachend' | 'warmer' | 'directer';
export type AiLength = -2 | -1 | 0 | 1 | 2;
export interface AiRequest extends CommentInput {
  operation: 'generate' | 'rewrite';
  currentText?: string;
  tone: AiTone;
  length: AiLength;
  referenceWords?: number;
}
export interface AiResult { text: string }
export type AiErrorCode = 'invalid_input' | 'unauthorized' | 'unavailable' | 'limit' | 'timeout' | 'provider';
export class AiError extends Error {
  constructor(public readonly code: AiErrorCode) { super(code); this.name = 'AiError'; }
}
