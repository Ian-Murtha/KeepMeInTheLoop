import './style.css';
import { applyOffline } from './game/offline';
import { newGame } from './game/state';
import { tick } from './game/tick';
import { load, store } from './save';
import { mountApp } from './ui/app';
import type { Ctx } from './ui/context';

const MAX_STEP = 0.5;
/** Longer gaps than this count as time away. Background tabs can sleep for about a minute. */
const AWAY_AFTER = 120;
const SAVE_EVERY = 10_000;

const loaded = load();
let last = loaded?.savedAt ?? Date.now();

const save = () => void (ctx.storageOk = store(ctx.s, last));
const ctx: Ctx = {
  s: loaded?.state ?? newGame(Date.now() >>> 0),
  storageOk: true,
  replace(s) {
    ctx.s = s;
    last = Date.now();
    save();
  },
};
const app = mountApp(document.getElementById('app')!, ctx);

function step(): void {
  const now = Date.now();
  let elapsed = Math.max(0, (now - last) / 1000);
  last = now;
  if (elapsed > AWAY_AFTER) {
    app.showOffline(applyOffline(ctx.s, elapsed));
    save();
    elapsed = 0;
  }
  while (elapsed > 0) {
    tick(ctx.s, Math.min(MAX_STEP, elapsed));
    elapsed -= MAX_STEP;
  }
  app.render();
}

step();
save();
setInterval(step, 100);
setInterval(save, SAVE_EVERY);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') save();
});
window.addEventListener('pagehide', save);
