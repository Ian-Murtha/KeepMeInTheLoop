import { BALANCE } from './balance';
import { assistantReady } from './eras';
import type { GameState } from './state';

export const winterActive = (s: GameState): boolean => s.winter.phase === 'active';

/** Investors get nervous once the assistant is ready. The winter lasts until the lab ships it. */
export function tickWinter(s: GameState, dt: number): void {
  const w = s.winter;
  if (w.phase === 'none' && assistantReady(s)) {
    w.phase = 'warning';
    w.timeLeft = BALANCE.winter.warning;
  } else if (w.phase === 'warning') {
    w.timeLeft -= dt;
    if (w.timeLeft <= 0) {
      w.phase = 'active';
      w.timeLeft = 0;
    }
  }
}
