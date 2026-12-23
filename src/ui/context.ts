import type { GameState } from '../game/state';

export interface Ctx {
  /** Read through ctx.s every time: imports and wipes replace the object. */
  s: GameState;
}
