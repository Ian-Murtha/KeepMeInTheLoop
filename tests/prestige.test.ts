import Decimal from 'break_infinity.js';
import { describe, expect, it } from 'vitest';
import { ASSISTANT_AT } from '../src/content/eras';
import { INSIGHTS } from '../src/content/insights';
import { perSecond } from '../src/game/economy';
import { insightActive } from '../src/game/insights';
import { insightsOnShip, learn, ship } from '../src/game/prestige';
import { newGame } from '../src/game/state';
import { runDuration } from '../src/game/training';

const node = (id: string) => INSIGHTS.find((i) => i.id === id)!;

describe('shipping', () => {
  it('is refused before the assistant is ready', () => {
    const s = newGame();
    s.capability = new Decimal(ASSISTANT_AT - 1);
    expect(ship(s)).toBe(false);
    expect(s.generation).toBe(1);
  });

  it('pays the square root of Capability, and more in winter', () => {
    const s = newGame();
    s.capability = new Decimal(ASSISTANT_AT);
    const base = insightsOnShip(s);
    s.capability = new Decimal(ASSISTANT_AT * 4);
    expect(insightsOnShip(s)).toBe(base * 2);
    s.winter.phase = 'active';
    expect(insightsOnShip(s)).toBe(base * 3);
  });

  it('resets the lab but keeps insights, the tree and the style', () => {
    const s = newGame();
    s.capability = new Decimal(ASSISTANT_AT);
    s.compute = new Decimal(1e9);
    s.producers.student = 50;
    s.runsDone = 27;
    s.style = 'handsOff';
    s.styleCooldown = 100;
    s.winter = { phase: 'active', timeLeft: 0 };
    const earned = insightsOnShip(s);
    expect(ship(s)).toBe(true);
    expect(s).toMatchObject({ insights: earned, lifetimeInsights: earned, generation: 2, runsDone: 0, producers: {}, style: 'handsOff', styleCooldown: 0, winter: { phase: 'none' } });
    expect(s.compute.toNumber()).toBe(0);
    expect(s.capability.toNumber()).toBe(0);
  });
});

describe('insights tree', () => {
  it('enforces cost and prerequisites', () => {
    const s = newGame();
    s.insights = 4;
    expect(learn(s, node('transfer'))).toBe(false);
    expect(learn(s, node('notes'))).toBe(true);
    expect(learn(s, node('notes'))).toBe(false);
    const before = runDuration(s);
    expect(learn(s, node('transfer'))).toBe(true);
    expect(s.insights).toBe(0);
    expect(runDuration(s)).toBeLessThan(before);
  });

  it('applies style insights only in their style', () => {
    const s = newGame();
    s.producers.student = 1;
    s.tree = ['quiet'];
    expect(insightActive(s, 'quiet')).toBe(false);
    const on = perSecond(s, 'compute').toNumber();
    s.style = 'handsOff';
    expect(insightActive(s, 'quiet')).toBe(true);
    expect(perSecond(s, 'compute').toNumber()).toBeCloseTo(on * 1.75);
  });
});
