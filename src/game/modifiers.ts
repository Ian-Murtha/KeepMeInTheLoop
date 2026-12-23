import { BALANCE } from './balance';
import type { GameState } from './state';
import { winterActive } from './winter';

/** Everything that scales compute and data output together. */
export function productionMult(s: GameState): number {
  let mult = 1;
  if (s.style === 'handsOff') mult *= BALANCE.style.handsOffOutput;
  if (s.style === 'handsOn' && s.momentum > 0) mult *= BALANCE.style.momentumOutput;
  if (winterActive(s)) mult *= BALANCE.winter.output;
  return mult;
}
