import Decimal from 'break_infinity.js';
import { expect, it } from 'vitest';
import { ASSISTANT_AT } from '../src/content/eras';
import { BALANCE } from '../src/game/balance';
import { perSecond } from '../src/game/economy';
import { newGame } from '../src/game/state';
import { tick } from '../src/game/tick';

it('warns first, then cuts output until the reset', () => {
  const s = newGame();
  s.producers.student = 10;
  const normal = perSecond(s, 'compute').toNumber();
  tick(s, 1);
  expect(s.winter.phase).toBe('none');
  s.capability = new Decimal(ASSISTANT_AT);
  tick(s, 1);
  expect(s.winter.phase).toBe('warning');
  expect(perSecond(s, 'compute').toNumber()).toBeCloseTo(normal);
  tick(s, BALANCE.winter.warning + 1);
  expect(s.winter.phase).toBe('active');
  expect(perSecond(s, 'compute').toNumber()).toBeCloseTo(normal * BALANCE.winter.output);
});
