import type { DecisionOption, Outcome } from '../content/decisions';
import { BALANCE } from '../game/balance';
import { canChoose, choose, optionChance, optionCost, pendingDecision } from '../game/decisions';
import type { GameState } from '../game/state';
import type { Ctx } from './context';
import { h, setText, type View } from './dom';
import { fmt } from './format';

const pct = (n: number) => `${n > 0 ? '+' : '−'}${Math.round(Math.abs(n) * 100)}%`;

function describe(o: Outcome): string {
  const parts = [];
  if (o.gain) parts.push(`${pct(o.gain)} Capability`);
  if (o.progress) parts.push(`${pct(o.progress)} progress`);
  return parts.join(', ');
}

function hint(s: GameState, o: DecisionOption): string {
  const cost = optionCost(s.run!, o);
  const price = [cost.compute.gt(0) ? `${fmt(cost.compute)} compute` : '', cost.data.gt(0) ? `${fmt(cost.data)} data` : ''].filter(Boolean).join(', ');
  const chance = optionChance(s, o);
  const odds = o.lose && chance < 1 ? `${Math.round(chance * 100)}%: ${describe(o.win)}. Otherwise ${describe(o.lose)}` : describe(o.win);
  return price ? `${odds}. Costs ${price}` : odds;
}

export function decisionBox(ctx: Ctx): View {
  let shown: string | null = null;
  let resultRun = '';
  const runKey = () => `${ctx.s.generation}:${ctx.s.runsDone}`;
  const prompt = h('div', { class: 'row-title' });
  const options = h('div', { class: 'options' });
  const timer = h('div', { class: 'bar-fill' });
  const live = h('div', { class: 'decision' }, prompt, options, h('div', { class: 'bar thin' }, timer));
  const result = h('p', { class: 'result', attrs: { 'aria-live': 'polite' } });
  let buttons: { o: DecisionOption; el: HTMLButtonElement }[] = [];

  return {
    el: h('div', { class: 'decision-slot' }, live, result),
    update() {
      const { s } = ctx;
      const def = pendingDecision(s);
      const key = def ? `${runKey()}:${s.run!.raised}` : null;
      if (key !== shown) {
        shown = key;
        options.replaceChildren();
        buttons = [];
        if (def) {
          result.hidden = true;
          setText(prompt, def.prompt);
          buttons = def.options.map((o, i) => {
            const el = h('button', {
              class: 'option',
              onclick: () => {
                const outcome = choose(ctx.s, i);
                if (!outcome) return;
                setText(result, `${outcome.text} (${describe(outcome)})`);
                result.hidden = false;
                resultRun = runKey();
              },
            }, h('strong', { text: o.label }), h('span', { class: 'muted', text: hint(s, o) }));
            return { o, el };
          });
          options.append(...buttons.map((b) => b.el));
        }
      }
      if (s.run && resultRun !== runKey()) result.hidden = true;
      live.hidden = !def;
      if (!def) return;
      timer.style.width = `${(s.run!.pending!.timeLeft / BALANCE.decisions.timeout) * 100}%`;
      for (const b of buttons) b.el.disabled = !canChoose(s, b.o);
    },
  };
}
