import { expect, it } from 'vitest';
import { PROFILES, simulate } from '../sim/player';

const HOUR = 3600;
const [active, passive] = PROFILES.map((p) => simulate(p, 4));

it('takes an active player 1 to 2 hours to ship the first assistant', () => {
  const t = active![0]!.shippedAt;
  expect(t).toBeGreaterThan(HOUR);
  expect(t).toBeLessThan(2 * HOUR);
});

it('rewards active play without making passive play hopeless', () => {
  const ratio = passive![0]!.shippedAt / active![0]!.shippedAt;
  expect(ratio).toBeGreaterThan(1.2);
  expect(ratio).toBeLessThan(2);
});

it('gets clearly faster after the first reset', () => {
  for (const r of [active!, passive!]) expect(r[1]!.shippedAt).toBeLessThan(r[0]!.shippedAt * 0.6);
});
