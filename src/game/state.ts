import Decimal from 'break_infinity.js';

export interface TrainingRun {
  /** 0 to 1. */
  progress: number;
  /** Seconds the run takes at normal speed. */
  duration: number;
  /** Capability awarded on completion, before run bonuses. */
  gain: Decimal;
}

export interface GameState {
  compute: Decimal;
  data: Decimal;
  capability: Decimal;
  producers: Record<string, number>;
  run: TrainingRun | null;
  /** Training runs finished in this generation. */
  runsDone: number;
}

export function newGame(): GameState {
  return {
    compute: new Decimal(0),
    data: new Decimal(0),
    capability: new Decimal(0),
    producers: {},
    run: null,
    runsDone: 0,
  };
}
