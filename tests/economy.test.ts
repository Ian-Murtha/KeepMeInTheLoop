import Decimal from 'break_infinity.js';
import { describe, expect, it } from 'vitest';
import { PRODUCERS } from '../src/content/producers';
import { buyProducer, click, maxAffordable, perSecond, producerCost } from '../src/game/economy';
import { newGame } from '../src/game/state';
import { tick } from '../src/game/tick';
import { canTrain, runDuration, runGain, startRun } from '../src/game/training';
import { fmt } from '../src/ui/format';

const student = PRODUCERS[0]!;

describe('producers', () => {
  it('costs 15% more each time, and bulk cost equals the sum', () => {
    const s = newGame();
    expect(producerCost(s, student).toNumber()).toBeCloseTo(10);
    const bulk = producerCost(s, student, 3).toNumber();
    expect(bulk).toBeCloseTo(10 + 11.5 + 13.225);
  });

  it('never buys more than it can afford', () => {
    for (const money of [0, 9.99, 10, 21.5, 34.725, 500, 1e6, 1e20]) {
      const s = newGame();
      s.compute = new Decimal(money);
      const n = maxAffordable(s, student);
      expect(producerCost(s, student, n + 1).gt(money)).toBe(true);
      expect(buyProducer(s, student, n)).toBe(n > 0);
      expect(s.compute.gte(0)).toBe(true);
    }
  });

  it('doubles output at 25 owned', () => {
    const s = newGame();
    s.producers.student = 24;
    const before = perSecond(s, 'compute').toNumber() / 24;
    s.producers.student = 25;
    expect(perSecond(s, 'compute').toNumber() / 25).toBeCloseTo(before * 2);
  });

  it('can be started from nothing by clicking', () => {
    const s = newGame();
    for (let i = 0; i < 10; i++) click(s);
    expect(buyProducer(s, student)).toBe(true);
  });
});

describe('training', () => {
  it('needs both resources, takes time, then awards capability', () => {
    const s = newGame();
    s.compute = new Decimal(1e4);
    expect(canTrain(s)).toBe(false);
    s.data = new Decimal(1e4);
    const gain = runGain(s);
    const duration = runDuration(s);
    expect(startRun(s)).toBe(true);
    expect(startRun(s)).toBe(false);
    tick(s, duration - 1);
    expect(s.capability.toNumber()).toBe(0);
    tick(s, 1.01);
    expect(s.capability.eq(gain)).toBe(true);
    expect(s.runsDone).toBe(1);
  });
});

describe('fmt', () => {
  it('formats across sizes', () => {
    expect([0, 9.5, 999, 1000, 12345, 1e6, 2.5e9].map(fmt)).toEqual(['0', '9.5', '999', '1.00K', '12.3K', '1.00M', '2.50B']);
    expect(fmt(new Decimal('3e50'))).toBe('3.00e50');
  });
});
