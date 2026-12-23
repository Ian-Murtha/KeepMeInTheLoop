import { BALANCE } from './balance';
import { insightActive } from './insights';
import type { GameState } from './state';
import { winterActive } from './winter';

/** Everything that scales compute and data output together. */
export function productionMult(s: GameState): number {
  const I = BALANCE.insights;
  let mult = 1 + s.lifetimeInsights * I.outputEach;
  if (insightActive(s, 'notes')) mult *= I.notesOutput;
  if (s.style === 'handsOff') mult *= insightActive(s, 'quiet') ? I.quietOutput : BALANCE.style.handsOffOutput;
  if (s.style === 'handsOn' && s.momentum > 0) mult *= insightActive(s, 'founder') ? I.founderOutput : BALANCE.style.momentumOutput;
  if (s.automation.includes('meetings')) mult *= BALANCE.automation.meetingsOutput;
  if (winterActive(s)) mult *= BALANCE.winter.output;
  return mult;
}
