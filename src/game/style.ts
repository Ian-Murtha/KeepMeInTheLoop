import type { StyleId } from '../content/styles';
import { BALANCE } from './balance';
import type { GameState } from './state';

export const canSwitchStyle = (s: GameState): boolean => s.styleCooldown <= 0;

export function switchStyle(s: GameState, style: StyleId): boolean {
  if (style === s.style || !canSwitchStyle(s)) return false;
  s.style = style;
  s.styleCooldown = BALANCE.style.switchCooldown;
  s.momentum = 0;
  if (s.run) s.run.pending = null;
  return true;
}

export function tickStyle(s: GameState, dt: number): void {
  s.styleCooldown = Math.max(0, s.styleCooldown - dt);
  s.momentum = Math.max(0, s.momentum - dt);
}
