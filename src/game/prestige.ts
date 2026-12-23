import { ASSISTANT_AT } from '../content/eras';
import { INSIGHTS, type InsightDef } from '../content/insights';
import { BALANCE } from './balance';
import { assistantReady } from './eras';
import { hasInsight } from './insights';
import { newGame, type GameState } from './state';
import { winterActive } from './winter';

/** Insights for shipping right now. Grows with the square root of Capability. */
export function insightsOnShip(s: GameState): number {
  if (!assistantReady(s)) return 0;
  const base = s.capability.div(ASSISTANT_AT).sqrt().times(BALANCE.insights.base);
  return Math.floor(base.times(winterActive(s) ? BALANCE.winter.insightBonus : 1).toNumber());
}

/** The soft reset: ship the assistant, keep only what the lab has learned. */
export function ship(s: GameState): boolean {
  if (!assistantReady(s)) return false;
  const earned = insightsOnShip(s);
  const fresh = newGame();
  s.insights += earned;
  s.lifetimeInsights += earned;
  s.generation += 1;
  s.compute = fresh.compute;
  s.data = fresh.data;
  s.capability = fresh.capability;
  s.producers = fresh.producers;
  s.run = null;
  if (!hasInsight(s, 'memory')) s.automation = [];
  s.runsDone = 0;
  s.winter = fresh.winter;
  s.momentum = 0;
  s.styleCooldown = 0;
  return true;
}

export const canLearn = (s: GameState, def: InsightDef): boolean =>
  !hasInsight(s, def.id) && s.insights >= def.cost && (!def.requires || hasInsight(s, def.requires));

export function learn(s: GameState, def: InsightDef): boolean {
  if (!canLearn(s, def)) return false;
  s.insights -= def.cost;
  s.tree.push(def.id);
  return true;
}

export const insightName = (id: string): string => INSIGHTS.find((i) => i.id === id)?.name ?? id;
