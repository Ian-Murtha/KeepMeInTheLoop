import Decimal from 'break_infinity.js';
import { expect, it } from 'vitest';
import { ASSISTANT_AT, ERAS } from '../src/content/eras';
import { assistantReady, currentEra, nextGoal } from '../src/game/eras';
import { newGame } from '../src/game/state';

it('advances through eras exactly at their thresholds', () => {
  const s = newGame();
  ERAS.forEach((era, i) => {
    s.capability = new Decimal(era.at);
    expect(currentEra(s)).toBe(i);
    if (i > 0) {
      s.capability = new Decimal(era.at - 1);
      expect(currentEra(s)).toBe(i - 1);
    }
  });
});

it('ends with the assistant launch', () => {
  const s = newGame();
  s.capability = new Decimal(ASSISTANT_AT - 1);
  expect(nextGoal(s).at).toBe(ASSISTANT_AT);
  expect(assistantReady(s)).toBe(false);
  s.capability = new Decimal(ASSISTANT_AT);
  expect(assistantReady(s)).toBe(true);
});
