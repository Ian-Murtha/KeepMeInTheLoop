import './style.css';
import { newGame } from './game/state';
import { tick } from './game/tick';
import { mountApp } from './ui/app';
import type { Ctx } from './ui/context';

const MAX_STEP = 0.5;

const ctx: Ctx = { s: newGame() };
const render = mountApp(document.getElementById('app')!, ctx);

let last = Date.now();
function step(): void {
  const now = Date.now();
  let elapsed = Math.max(0, (now - last) / 1000);
  last = now;
  while (elapsed > 0) {
    tick(ctx.s, Math.min(MAX_STEP, elapsed));
    elapsed -= MAX_STEP;
  }
  render();
}

setInterval(step, 100);
step();
