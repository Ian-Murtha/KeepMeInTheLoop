import Decimal from 'break_infinity.js';
import { BALANCE } from './balance';
import type { GameState } from './state';

const T = BALANCE.training;

export const runComputeCost = (s: GameState): Decimal => Decimal.pow(T.computeGrowth, s.runsDone).times(T.computeBase);
export const runDataCost = (s: GameState): Decimal => Decimal.pow(T.dataGrowth, s.runsDone).times(T.dataBase);
export const runGain = (s: GameState): Decimal => Decimal.pow(T.gainGrowth, s.runsDone).times(T.gainBase);
export const runDuration = (s: GameState): number =>
  Math.min(T.durationMax, T.durationBase + T.durationPerRun * s.runsDone);

export const canTrain = (s: GameState): boolean =>
  s.run === null && s.compute.gte(runComputeCost(s)) && s.data.gte(runDataCost(s));

export function startRun(s: GameState): boolean {
  if (!canTrain(s)) return false;
  s.compute = s.compute.minus(runComputeCost(s));
  s.data = s.data.minus(runDataCost(s));
  s.run = { progress: 0, duration: runDuration(s), gain: runGain(s) };
  return true;
}

export function tickTraining(s: GameState, dt: number): void {
  if (!s.run) return;
  s.run.progress += dt / s.run.duration;
  if (s.run.progress >= 1) finishRun(s);
}

function finishRun(s: GameState): void {
  s.capability = s.capability.plus(s.run!.gain);
  s.runsDone += 1;
  s.run = null;
}
