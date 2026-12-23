import Decimal from 'break_infinity.js';
import { PRODUCERS, type ProducerDef, type Resource } from '../content/producers';
import { BALANCE } from './balance';
import { insightActive } from './insights';
import { productionMult } from './modifiers';
import type { GameState } from './state';

export const owned = (s: GameState, def: ProducerDef): number => s.producers[def.id] ?? 0;

export function producerRate(s: GameState, def: ProducerDef): Decimal {
  const doublings = Math.floor(owned(s, def) / BALANCE.milestone);
  return Decimal.pow(2, doublings).times(def.rate);
}

export function perSecond(s: GameState, resource: Resource): Decimal {
  let total = new Decimal(0);
  for (const def of PRODUCERS) {
    const count = owned(s, def);
    if (def.makes === resource && count > 0) total = total.plus(producerRate(s, def).times(count));
  }
  if (resource === 'data' && insightActive(s, 'synthetic')) total = total.times(BALANCE.insights.syntheticData);
  return total.times(productionMult(s));
}

export const clickValue = (s: GameState): Decimal =>
  perSecond(s, 'compute').times(BALANCE.clickShare).plus(BALANCE.clickBase);

export function click(s: GameState): Decimal {
  const value = clickValue(s);
  s.compute = s.compute.plus(value);
  return value;
}

export function producerCost(s: GameState, def: ProducerDef, amount = 1): Decimal {
  const g = BALANCE.costGrowth;
  return Decimal.pow(g, owned(s, def)).times(def.cost).times((Math.pow(g, amount) - 1) / (g - 1));
}

export function maxAffordable(s: GameState, def: ProducerDef): number {
  const g = BALANCE.costGrowth;
  const next = producerCost(s, def);
  if (s.compute.lt(next)) return 0;
  const n = Math.floor(s.compute.div(next).times(g - 1).plus(1).log10() / Math.log10(g));
  // The closed form can be off by one because of rounding.
  return s.compute.gte(producerCost(s, def, n + 1)) ? n + 1 : s.compute.lt(producerCost(s, def, n)) ? n - 1 : n;
}

export function buyProducer(s: GameState, def: ProducerDef, amount = 1): boolean {
  if (amount < 1) return false;
  const cost = producerCost(s, def, amount);
  if (s.compute.lt(cost)) return false;
  s.compute = s.compute.minus(cost);
  s.producers[def.id] = owned(s, def) + amount;
  return true;
}
