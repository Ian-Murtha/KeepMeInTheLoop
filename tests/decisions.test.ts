import Decimal from 'break_infinity.js';
import { describe, expect, it } from 'vitest';
import { DECISIONS } from '../src/content/decisions';
import { choose, pendingDecision } from '../src/game/decisions';
import { perSecond } from '../src/game/economy';
import { newGame } from '../src/game/state';
import { switchStyle } from '../src/game/style';
import { tick } from '../src/game/tick';
import { startRun } from '../src/game/training';

function training(runsDone = 0) {
  const s = newGame(7);
  s.compute = s.data = new Decimal(1e12);
  s.runsDone = runsDone;
  startRun(s);
  return s;
}

const advance = (s: ReturnType<typeof newGame>, seconds: number) => {
  for (let t = 0; t < seconds; t += 0.25) tick(s, 0.25);
};

describe('decisions', () => {
  it('have a failure outcome exactly when they can fail', () => {
    for (const o of DECISIONS.flatMap((d) => d.options)) expect(!!o.lose).toBe(o.chance !== undefined);
  });

  it('always offer an option that costs nothing and cannot fail', () => {
    for (const d of DECISIONS) expect(d.options.some((o) => !o.lose && !o.dataCost && !o.computeCost)).toBe(true);
  });

  it('appear mid-run, affect the run, and grant Momentum', () => {
    const s = training();
    advance(s, 11);
    const def = pendingDecision(s)!;
    expect(def).not.toBeNull();
    const before = { gain: s.run!.gainMult, progress: s.run!.progress };
    expect(choose(s, 0)).not.toBeNull();
    expect(s.run!.gainMult !== before.gain || s.run!.progress !== before.progress).toBe(true);
    expect(s.momentum).toBeGreaterThan(0);
    expect(choose(s, 0)).toBeNull();
  });

  it('can be ignored without a penalty', () => {
    const s = training(20);
    const gain = s.run!.gain;
    advance(s, s.run!.duration + 1);
    expect(s.run).toBeNull();
    expect(s.capability.eq(gain)).toBe(true);
  });

  it('never appear in Hands-Off', () => {
    const s = training(20);
    switchStyle(s, 'handsOff');
    for (let i = 0; i < 100; i++) {
      tick(s, 1);
      expect(pendingDecision(s)).toBeNull();
    }
  });
});

describe('management style', () => {
  it('has a cooldown and changes output', () => {
    const s = newGame();
    s.producers.student = 1;
    const base = perSecond(s, 'compute').toNumber();
    expect(switchStyle(s, 'handsOff')).toBe(true);
    expect(perSecond(s, 'compute').toNumber()).toBeGreaterThan(base);
    expect(switchStyle(s, 'handsOn')).toBe(false);
    advance(s, 301);
    expect(switchStyle(s, 'handsOn')).toBe(true);
  });
});
