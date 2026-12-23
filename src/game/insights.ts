import { INSIGHTS, type InsightId } from '../content/insights';
import type { GameState } from './state';

export const hasInsight = (s: GameState, id: InsightId): boolean => s.tree.includes(id);

/** Learned, and its style (if it has one) is the active one. */
export const insightActive = (s: GameState, id: InsightId): boolean => {
  const style = INSIGHTS.find((i) => i.id === id)!.style;
  return hasInsight(s, id) && (!style || style === s.style);
};
