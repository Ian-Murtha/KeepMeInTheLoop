import { ASSISTANT_AT, ERAS } from '../content/eras';
import type { GameState } from './state';

export function currentEra(s: GameState): number {
  let era = 0;
  while (era + 1 < ERAS.length && s.capability.gte(ERAS[era + 1]!.at)) era++;
  return era;
}

export const assistantReady = (s: GameState): boolean => s.capability.gte(ASSISTANT_AT);

/** The next thing Capability unlocks. */
export function nextGoal(s: GameState): { name: string; from: number; at: number } {
  const era = currentEra(s);
  const next = ERAS[era + 1];
  return { name: next?.name ?? 'Your first AI assistant', from: ERAS[era]!.at, at: next?.at ?? ASSISTANT_AT };
}
