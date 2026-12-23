import Decimal from 'break_infinity.js';
import type { StyleId } from '../content/styles';

export interface TrainingRun {
  /** 0 to 1. */
  progress: number;
  /** Seconds the run takes at normal speed. */
  duration: number;
  /** Capability awarded on completion, before gainMult. */
  gain: Decimal;
  /** Changed by decisions. */
  gainMult: number;
  computeCost: Decimal;
  dataCost: Decimal;
  /** Decisions raised so far in this run. */
  raised: number;
  pending: { id: string; timeLeft: number } | null;
}

export interface GameState {
  compute: Decimal;
  data: Decimal;
  capability: Decimal;
  producers: Record<string, number>;
  run: TrainingRun | null;
  /** Training runs finished in this generation. */
  runsDone: number;
  style: StyleId;
  /** Seconds until the style can be switched again. */
  styleCooldown: number;
  /** Seconds of Momentum left. */
  momentum: number;
  /** So the same decision does not come up twice in a row. */
  lastDecision: string;
  seed: number;
  /** Automation owned this generation. */
  automation: string[];
  paused: string[];
  /** Automation ever bought. Never shrinks. */
  delegated: string[];
  log: { text: string; generation: number }[];
  /** Log entries already shown. */
  seen: string[];
  /** Starts at 1 and goes up with every soft reset. */
  generation: number;
  /** Unspent. */
  insights: number;
  lifetimeInsights: number;
  /** Learned insight ids. */
  tree: string[];
  winter: { phase: 'none' | 'warning' | 'active'; timeLeft: number };
}

export function newGame(seed = 1): GameState {
  return {
    compute: new Decimal(0),
    data: new Decimal(0),
    capability: new Decimal(0),
    producers: {},
    run: null,
    runsDone: 0,
    style: 'handsOn',
    styleCooldown: 0,
    momentum: 0,
    lastDecision: '',
    seed,
    automation: [],
    paused: [],
    delegated: [],
    log: [],
    seen: [],
    generation: 1,
    insights: 0,
    lifetimeInsights: 0,
    tree: [],
    winter: { phase: 'none', timeLeft: 0 },
  };
}
