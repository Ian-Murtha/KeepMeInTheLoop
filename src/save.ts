import Decimal from 'break_infinity.js';
import { AUTOMATION } from './content/automation';
import { DECISIONS } from './content/decisions';
import { INSIGHTS } from './content/insights';
import { PRODUCERS } from './content/producers';
import { newGame, type GameState, type TrainingRun } from './game/state';

const KEY = 'keep-me-in-the-loop';
const VERSION = 1;

export interface Loaded {
  state: GameState;
  /** Milliseconds since the epoch. */
  savedAt: number;
}

export const serialize = (state: GameState, savedAt: number): string => JSON.stringify({ version: VERSION, savedAt, state });

type Raw = Record<string, unknown>;

const isObject = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v);

function num(v: unknown, fallback: number): number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : fallback;
}

function dec(v: unknown): Decimal {
  const d = new Decimal(typeof v === 'string' || typeof v === 'number' ? v : NaN);
  if (!Number.isFinite(d.mantissa) || !Number.isFinite(d.exponent) || d.lt(0)) throw new Error('Invalid number in save');
  return d;
}

function strings(v: unknown, known?: string[]): string[] {
  if (!Array.isArray(v)) return [];
  return [...new Set(v.filter((x): x is string => typeof x === 'string' && (!known || known.includes(x))))];
}

function run(v: unknown): TrainingRun | null {
  if (!isObject(v)) return null;
  const p = v.pending;
  return {
    progress: Math.min(1, num(v.progress, 0)),
    duration: Math.max(1, num(v.duration, 60)),
    gain: dec(v.gain),
    gainMult: num(v.gainMult, 1),
    computeCost: dec(v.computeCost),
    dataCost: dec(v.dataCost),
    raised: num(v.raised, 0),
    pending: isObject(p) && DECISIONS.some((d) => d.id === p.id) ? { id: p.id as string, timeLeft: num(p.timeLeft, 0) } : null,
  };
}

/** Rebuilds a state field by field, so old, edited or damaged saves cannot smuggle in nonsense. Throws if unusable. */
export function deserialize(text: string): Loaded {
  const raw: unknown = JSON.parse(text);
  if (!isObject(raw) || !isObject(raw.state)) throw new Error('Not a save');
  if (num(raw.version, 0) > VERSION) throw new Error('Save is from a newer version');
  const r = raw.state;
  const s = newGame();
  s.compute = dec(r.compute);
  s.data = dec(r.data);
  s.capability = dec(r.capability);
  const producers = isObject(r.producers) ? r.producers : {};
  for (const { id } of PRODUCERS) {
    const count = Math.floor(num(producers[id], 0));
    if (count > 0) s.producers[id] = count;
  }
  s.run = run(r.run);
  s.runsDone = Math.floor(num(r.runsDone, 0));
  s.style = r.style === 'handsOff' ? 'handsOff' : 'handsOn';
  s.styleCooldown = num(r.styleCooldown, 0);
  s.momentum = num(r.momentum, 0);
  s.lastDecision = typeof r.lastDecision === 'string' ? r.lastDecision : '';
  s.seed = num(r.seed, 1);
  const automation = AUTOMATION.map((a) => a.id);
  s.automation = strings(r.automation, automation);
  s.paused = strings(r.paused, automation);
  s.delegated = strings(r.delegated, automation);
  s.seen = strings(r.seen);
  s.log = (Array.isArray(r.log) ? r.log : [])
    .filter((e): e is Raw => isObject(e) && typeof e.text === 'string')
    .map((e) => ({ text: e.text as string, generation: num(e.generation, 1) }));
  s.generation = Math.max(1, Math.floor(num(r.generation, 1)));
  s.insights = Math.floor(num(r.insights, 0));
  s.lifetimeInsights = Math.floor(num(r.lifetimeInsights, 0));
  s.tree = strings(r.tree, INSIGHTS.map((i) => i.id));
  if (isObject(r.winter) && (r.winter.phase === 'warning' || r.winter.phase === 'active')) {
    s.winter = { phase: r.winter.phase, timeLeft: num(r.winter.timeLeft, 0) };
  }
  return { state: s, savedAt: num(raw.savedAt, 0) };
}

export const exportSave = (s: GameState, now: number): string => btoa(encodeURIComponent(serialize(s, now)));
export const importSave = (text: string): Loaded => deserialize(decodeURIComponent(atob(text.trim())));

/** False when the browser refuses storage, such as in some private windows. */
export function store(s: GameState, now: number): boolean {
  try {
    localStorage.setItem(KEY, serialize(s, now));
    return true;
  } catch {
    return false;
  }
}

export function load(): Loaded | null {
  let text: string | null = null;
  try {
    text = localStorage.getItem(KEY);
    return text === null ? null : deserialize(text);
  } catch {
    // Keep the unreadable save instead of letting autosave destroy it.
    try {
      if (text !== null) localStorage.setItem(`${KEY}-damaged`, text);
    } catch { /* Storage is unavailable, so there is nothing to protect. */ }
    return null;
  }
}
