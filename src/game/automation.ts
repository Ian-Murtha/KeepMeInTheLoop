import { AUTOMATION, type AutomationDef, type AutomationId } from '../content/automation';
import { PRODUCERS } from '../content/producers';
import { BALANCE } from './balance';
import { buyProducer, clickValue, producerCost } from './economy';
import { currentEra } from './eras';
import type { GameState } from './state';
import { startRun } from './training';

export const hasAutomation = (s: GameState, id: AutomationId): boolean => s.automation.includes(id);

const running = (s: GameState, id: AutomationId): boolean => hasAutomation(s, id) && !s.paused.includes(id);

export const canAutomate = (s: GameState, def: AutomationDef): boolean =>
  !hasAutomation(s, def.id) && currentEra(s) >= def.era && s.compute.gte(def.cost);

export function automate(s: GameState, def: AutomationDef): boolean {
  if (!canAutomate(s, def)) return false;
  s.compute = s.compute.minus(def.cost);
  s.automation.push(def.id);
  if (!s.delegated.includes(def.id)) s.delegated.push(def.id);
  return true;
}

export function togglePaused(s: GameState, id: AutomationId): void {
  s.paused = s.paused.includes(id) ? s.paused.filter((p) => p !== id) : [...s.paused, id];
}

export function tickAutomation(s: GameState, dt: number): void {
  if (hasAutomation(s, 'clicker')) s.compute = s.compute.plus(clickValue(s).times(BALANCE.automation.clicksPerSecond * dt));
  if (running(s, 'email')) startRun(s);
  if (running(s, 'delegation')) autoBuy(s);
}

export const availableAutomation = (s: GameState): number => AUTOMATION.filter((a) => canAutomate(s, a)).length;

function autoBuy(s: GameState): void {
  const era = currentEra(s);
  for (const def of PRODUCERS) {
    if (def.era > era) continue;
    for (let i = 0; i < BALANCE.automation.maxBuysPerTick; i++) {
      if (producerCost(s, def).gt(s.compute.times(BALANCE.automation.spendShare))) break;
      buyProducer(s, def);
    }
  }
}
