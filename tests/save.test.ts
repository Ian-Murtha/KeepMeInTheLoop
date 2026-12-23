import Decimal from 'break_infinity.js';
import { describe, expect, it } from 'vitest';
import { ASSISTANT_AT } from '../src/content/eras';
import { applyOffline } from '../src/game/offline';
import { newGame } from '../src/game/state';
import { tick } from '../src/game/tick';
import { startRun } from '../src/game/training';
import { deserialize, exportSave, importSave, serialize } from '../src/save';

function busy() {
  const s = newGame(5);
  s.compute = s.data = new Decimal('1.5e400');
  s.producers = { student: 12, clerk: 3 };
  s.runsDone = 10;
  s.automation = s.delegated = ['email'];
  s.tree = ['notes'];
  s.generation = 3;
  startRun(s);
  for (let i = 0; i < 80; i++) tick(s, 0.25);
  return s;
}

describe('save', () => {
  it('round-trips everything, even beyond normal number limits', () => {
    const s = busy();
    expect(s.run!.pending).not.toBeNull();
    const back = importSave(exportSave(s, 123));
    expect(back.savedAt).toBe(123);
    expect(serialize(back.state, 0)).toBe(serialize(s, 0));
  });

  it('rejects garbage', () => {
    for (const text of ['', 'hello', '{}', 'null', '{"state":{"compute":"NaN"}}', '{"state":{"compute":"cat","data":"0","capability":"0"}}']) {
      expect(() => deserialize(text)).toThrow();
    }
  });

  it('drops unknown ids and invalid values', () => {
    const raw = JSON.parse(serialize(newGame(), 0));
    Object.assign(raw.state, { producers: { student: -5, dragon: 9, clerk: 2.7 }, tree: ['notes', 'notes', 'cheat'], insights: 'many' });
    const { state } = deserialize(JSON.stringify(raw));
    expect(state.producers).toEqual({ clerk: 2 });
    expect(state.tree).toEqual(['notes']);
    expect(state.insights).toBe(0);
  });
});

describe('offline progress', () => {
  it('earns half of normal output, up to 8 hours', () => {
    const s = newGame();
    s.producers.student = 10; // 4 compute per second
    expect(applyOffline(s, 3600).compute.toNumber()).toBeCloseTo(4 * 3600 * 0.5, 0);
    const t = newGame();
    t.producers.student = 10;
    const report = applyOffline(t, 100 * 3600);
    expect(report.capped).toBe(true);
    expect(report.compute.toNumber()).toBeCloseTo(4 * 8 * 3600 * 0.5, 0);
  });

  it('does not start the winter behind the player\'s back', () => {
    const s = newGame();
    s.capability = new Decimal(ASSISTANT_AT);
    tick(s, 1);
    applyOffline(s, 8 * 3600);
    expect(s.winter.phase).toBe('warning');
  });

  it('is fast even at the longest absence', () => {
    const s = busy();
    s.automation = ['clicker', 'email', 'delegation'];
    const start = performance.now();
    applyOffline(s, 1e7);
    expect(performance.now() - start).toBeLessThan(2000);
  });
});
