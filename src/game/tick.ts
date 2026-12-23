import { tickAutomation } from './automation';
import { perSecond } from './economy';
import { tickLog } from './log';
import type { GameState } from './state';
import { tickStyle } from './style';
import { tickTraining } from './training';
import { tickWinter } from './winter';

/** Advances the game by dt seconds. Pure rules: no clock, no DOM. */
export function tick(s: GameState, dt: number, offline = false): void {
  s.compute = s.compute.plus(perSecond(s, 'compute').times(dt));
  s.data = s.data.plus(perSecond(s, 'data').times(dt));
  tickTraining(s, dt);
  tickStyle(s, dt);
  if (!offline) tickWinter(s, dt);
  tickAutomation(s, dt);
  tickLog(s);
}
