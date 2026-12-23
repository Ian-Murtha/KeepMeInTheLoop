import { AUTOMATION } from '../src/content/automation';
import type { DecisionOption } from '../src/content/decisions';
import { INSIGHTS, type InsightId } from '../src/content/insights';
import { PRODUCERS, type Resource } from '../src/content/producers';
import type { StyleId } from '../src/content/styles';
import { automate } from '../src/game/automation';
import { canChoose, choose, optionChance, pendingDecision } from '../src/game/decisions';
import { buyProducer, click, perSecond, producerCost, producerRate } from '../src/game/economy';
import { currentEra } from '../src/game/eras';
import { insightsOnShip, learn, ship } from '../src/game/prestige';
import { productionMult } from '../src/game/modifiers';
import { newGame, type GameState } from '../src/game/state';
import { tick } from '../src/game/tick';
import { runComputeCost, runDataCost, startRun } from '../src/game/training';
import { winterActive } from '../src/game/winter';

export interface Profile {
  name: string;
  style: StyleId;
  /** Seconds between looking at the screen. */
  checkEvery: number;
  clicksPerSecond: number;
  /** Chance of answering a decision while it is on screen. */
  answers: number;
  insights: InsightId[];
}

export const PROFILES: Profile[] = [
  { name: 'active', style: 'handsOn', checkEvery: 3, clicksPerSecond: 3, answers: 0.9, insights: ['notes', 'gut', 'transfer', 'synthetic', 'espresso', 'memory', 'founder', 'scaling'] },
  { name: 'passive', style: 'handsOff', checkEvery: 30, clicksPerSecond: 0.5, answers: 0, insights: ['notes', 'transfer', 'synthetic', 'memory', 'dnd', 'ooo', 'quiet', 'scaling'] },
];

export interface GenerationReport {
  generation: number;
  /** Seconds at which each era began. */
  eras: number[];
  readyAt: number;
  shippedAt: number;
  runs: number;
  insights: number;
  /** Longest stretch without buying, training or deciding anything. */
  longestLull: number;
}

const STEP = 0.5;

const value = (s: GameState, o: DecisionOption): number => {
  const p = optionChance(s, o);
  const worth = (x?: { gain?: number; progress?: number }) => (x?.gain ?? 0) + (x?.progress ?? 0);
  return p * worth(o.win) + (1 - p) * worth(o.lose) - 0.15 * ((o.dataCost ?? 0) + (o.computeCost ?? 0));
};

const PAYBACK = 240;

/** Buys whatever pays for itself quickly, or gets the next training run started sooner. */
function shop(s: GameState): boolean {
  let bought = false;
  for (const a of AUTOMATION) bought = automate(s, a) || bought;
  for (let i = 0; i < 60; i++) {
    const compute = Math.max(1e-9, perSecond(s, 'compute').toNumber());
    const data = Math.max(1e-9, perSecond(s, 'data').toNumber());
    const needCompute = runComputeCost(s).toNumber() - s.compute.toNumber();
    const waitData = (runDataCost(s).toNumber() - s.data.toNumber()) / data;
    const makes: Resource = waitData > Math.max(0, needCompute) / compute ? 'data' : 'compute';
    const best = PRODUCERS.filter((p) => p.makes === makes && p.era <= currentEra(s))
      .map((p) => ({ p, cost: producerCost(s, p).toNumber(), rate: producerRate(s, p).toNumber() * productionMult(s) }))
      .sort((a, b) => a.cost / a.rate - b.cost / b.rate)[0]!;
    const helpsRun = makes === 'data' ? (needCompute + best.cost) / compute < waitData : (needCompute + best.cost) / (compute + best.rate) < needCompute / compute;
    const paysBack = makes === 'compute' && best.cost / best.rate < PAYBACK;
    if (!(helpsRun || paysBack) || !buyProducer(s, best.p)) break;
    bought = true;
  }
  return bought;
}

export function simulate(profile: Profile, generations: number, seed = 1): GenerationReport[] {
  const s = newGame(seed);
  s.style = profile.style;
  const reports: GenerationReport[] = [];
  let clicks = 0;
  while (reports.length < generations) {
    const eras: number[] = [0];
    let t = 0;
    let readyAt = 0;
    let lastAction = 0;
    let longestLull = 0;
    let nextCheck = 0;
    let considered = -1;
    const acted = () => {
      longestLull = Math.max(longestLull, t - lastAction);
      lastAction = t;
    };
    for (;;) {
      tick(s, STEP);
      t += STEP;
      if (currentEra(s) >= eras.length) eras.push(t);
      if (readyAt === 0 && insightsOnShip(s) > 0) readyAt = t;
      for (clicks += profile.clicksPerSecond * STEP; clicks >= 1; clicks--) click(s);
      if (t >= nextCheck) {
        nextCheck = t + profile.checkEvery;
        if (startRun(s)) acted();
        if (shop(s)) acted();
        const def = pendingDecision(s);
        const key = s.runsDone * 10 + (s.run?.raised ?? 0);
        if (def && key !== considered) {
          considered = key;
          if (((key * 7919 + seed * 104729) % 100) / 100 < profile.answers) {
            const options = def.options.map((o, i) => ({ i, o })).filter(({ o }) => canChoose(s, o));
            options.sort((a, b) => value(s, b.o) - value(s, a.o));
            if (choose(s, options[0]!.i)) acted();
          }
        }
        if (winterActive(s)) break;
      }
      if (t > 48 * 3600) throw new Error(`${profile.name} is stuck in generation ${s.generation}`);
    }
    reports.push({ generation: s.generation, eras, readyAt, shippedAt: t, runs: s.runsDone, insights: insightsOnShip(s), longestLull });
    ship(s);
    for (const id of profile.insights) {
      if (!s.tree.includes(id) && !learn(s, INSIGHTS.find((i) => i.id === id)!)) break;
    }
  }
  return reports;
}
