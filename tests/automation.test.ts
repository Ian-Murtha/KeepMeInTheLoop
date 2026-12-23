import Decimal from 'break_infinity.js';
import { expect, it } from 'vitest';
import { AUTOMATION } from '../src/content/automation';
import { ASSISTANT_AT } from '../src/content/eras';
import { LOG } from '../src/content/log';
import { automate, togglePaused } from '../src/game/automation';
import { ship } from '../src/game/prestige';
import { newGame } from '../src/game/state';
import { tick } from '../src/game/tick';

const def = (id: string) => AUTOMATION.find((a) => a.id === id)!;

function rich(capability = 1e4) {
  const s = newGame();
  s.compute = s.data = new Decimal(1e15);
  s.capability = new Decimal(capability);
  return s;
}

it('is gated by era and cost', () => {
  const s = rich(0);
  expect(automate(s, def('email'))).toBe(false);
  s.capability = new Decimal(120);
  expect(automate(s, def('email'))).toBe(true);
  expect(automate(s, def('email'))).toBe(false);
});

it('starts training by itself unless paused', () => {
  const s = rich();
  automate(s, def('email'));
  togglePaused(s, 'email');
  tick(s, 0.1);
  expect(s.run).toBeNull();
  togglePaused(s, 'email');
  tick(s, 0.1);
  expect(s.run).not.toBeNull();
});

it('delegated buying leaves most of the compute alone', () => {
  const s = rich();
  s.compute = new Decimal(1e6);
  s.automation = ['delegation'];
  tick(s, 0.001);
  expect(s.producers.student).toBeGreaterThan(0);
  expect(s.compute.toNumber()).toBeGreaterThan(0);
});

it('is lost on shipping unless Institutional Memory is learned', () => {
  for (const tree of [[], ['memory']]) {
    const s = rich(ASSISTANT_AT);
    s.tree = tree;
    automate(s, def('clicker'));
    ship(s);
    expect(s.automation).toEqual(tree.length ? ['clicker'] : []);
    expect(s.delegated).toEqual(['clicker']);
  }
});

it('logs each entry once, and winter once per generation', () => {
  expect(new Set(LOG.map((l) => l.id)).size).toBe(LOG.length);
  const s = rich(ASSISTANT_AT);
  s.winter.phase = 'active';
  tick(s, 0.1);
  tick(s, 0.1);
  const count = () => s.log.filter((l) => l.text.startsWith('AI winter')).length;
  expect(count()).toBe(1);
  ship(s);
  s.winter.phase = 'active';
  tick(s, 0.1);
  expect(count()).toBe(2);
});
