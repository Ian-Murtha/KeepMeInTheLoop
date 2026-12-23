import { LOG } from '../content/log';
import { BALANCE } from './balance';
import type { GameState } from './state';

export function tickLog(s: GameState): void {
  for (const def of LOG) {
    const key = def.repeat === 'generation' ? `${def.id}@${s.generation}` : def.id;
    if (s.seen.includes(key) || !def.when(s)) continue;
    s.seen.push(key);
    s.log.push({ text: def.text, generation: s.generation });
    if (s.log.length > BALANCE.logSize) s.log.shift();
  }
}
