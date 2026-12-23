import Decimal from 'break_infinity.js';
import { BALANCE } from './balance';
import { insightActive } from './insights';
import type { GameState } from './state';
import { tick } from './tick';

const O = BALANCE.offline;

export interface OfflineReport {
  seconds: number;
  capped: boolean;
  compute: Decimal;
  data: Decimal;
  runs: number;
}

/** Plays out time away as a shorter stretch of normal play. The winter countdown waits for the player. */
export function applyOffline(s: GameState, seconds: number): OfflineReport {
  const cap = insightActive(s, 'dnd') ? O.capExtended : O.cap;
  const rate = insightActive(s, 'ooo') ? O.rateImproved : O.rate;
  const played = Math.min(seconds, cap) * rate;
  const before = { compute: s.compute, data: s.data, runs: s.runsDone };
  const cooldown = Math.max(0, s.styleCooldown - seconds);
  const steps = Math.min(O.maxSteps, Math.ceil(played));
  for (let i = 0; i < steps; i++) tick(s, played / steps, true);
  s.styleCooldown = cooldown;
  return {
    seconds,
    capped: seconds > cap,
    compute: Decimal.max(0, s.compute.minus(before.compute)),
    data: Decimal.max(0, s.data.minus(before.data)),
    runs: s.runsDone - before.runs,
  };
}
