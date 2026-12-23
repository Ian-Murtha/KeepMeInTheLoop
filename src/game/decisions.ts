import type Decimal from 'break_infinity.js';
import { DECISIONS, type DecisionDef, type DecisionOption, type Outcome } from '../content/decisions';
import { BALANCE } from './balance';
import { currentEra } from './eras';
import { insightActive } from './insights';
import { random } from './rng';
import type { GameState, TrainingRun } from './state';

const D = BALANCE.decisions;

export const decisionsFor = (duration: number): number => (duration < D.shortRun ? 1 : duration < D.longRun ? 2 : 3);

export const pendingDecision = (s: GameState): DecisionDef | null =>
  DECISIONS.find((d) => d.id === s.run?.pending?.id) ?? null;

export const optionChance = (s: GameState, o: DecisionOption): number =>
  o.chance === undefined ? 1 : Math.min(1, o.chance + (insightActive(s, 'gut') ? BALANCE.insights.gutChance : 0));

export function optionCost(run: TrainingRun, o: DecisionOption): { compute: Decimal; data: Decimal } {
  return { compute: run.computeCost.times(o.computeCost ?? 0), data: run.dataCost.times(o.dataCost ?? 0) };
}

export function canChoose(s: GameState, o: DecisionOption): boolean {
  if (!s.run) return false;
  const cost = optionCost(s.run, o);
  return s.compute.gte(cost.compute) && s.data.gte(cost.data);
}

/** Raises a decision whenever the run passes one of its evenly spaced checkpoints. */
export function tickDecisions(s: GameState, dt: number): void {
  const run = s.run;
  if (!run || s.style !== 'handsOn') return;
  if (run.pending) {
    run.pending.timeLeft -= dt;
    if (run.pending.timeLeft <= 0) run.pending = null;
  }
  const total = decisionsFor(run.duration);
  if (run.raised < total && run.progress >= (run.raised + 0.5) / total) {
    run.raised++;
    const era = currentEra(s);
    const pool = DECISIONS.filter((d) => d.era <= era && d.id !== s.lastDecision);
    const pick = pool[Math.floor(random(s) * pool.length)]!;
    s.lastDecision = pick.id;
    run.pending = { id: pick.id, timeLeft: D.timeout };
  }
}

export function choose(s: GameState, index: number): Outcome | null {
  const option = pendingDecision(s)?.options[index];
  const run = s.run;
  if (!option || !run || !canChoose(s, option)) return null;
  const cost = optionCost(run, option);
  s.compute = s.compute.minus(cost.compute);
  s.data = s.data.minus(cost.data);
  const outcome = random(s) < optionChance(s, option) ? option.win : option.lose!;
  run.gainMult += outcome.gain ?? 0;
  run.progress = Math.max(0, run.progress + (outcome.progress ?? 0));
  run.pending = null;
  s.momentum = BALANCE.style.momentumTime * (insightActive(s, 'espresso') ? BALANCE.insights.espressoTime : 1);
  return outcome;
}
