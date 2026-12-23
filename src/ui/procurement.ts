import { ERAS } from '../content/eras';
import { PRODUCERS, type ProducerDef } from '../content/producers';
import { buyProducer, maxAffordable, owned, producerCost, producerRate } from '../game/economy';
import { currentEra } from '../game/eras';
import type { Ctx } from './context';
import { h, panel, setText, type View } from './dom';
import { fmt } from './format';

type Amount = 1 | 10 | 'max';

export function procurementPanel(ctx: Ctx): View {
  let amount: Amount = 1;
  const amountFor = (def: ProducerDef) => (amount === 'max' ? Math.max(1, maxAffordable(ctx.s, def)) : amount);

  const toggles = ([1, 10, 'max'] as Amount[]).map((a) => ({
    a,
    el: h('button', { class: 'toggle', text: a === 'max' ? 'Max' : `×${a}`, onclick: () => (amount = a) }),
  }));

  const rows = PRODUCERS.map((def) => {
    const count = h('span', { class: 'count' });
    const rate = h('div', { class: 'muted' });
    const button = h('button', { class: 'buy', onclick: () => void buyProducer(ctx.s, def, amountFor(def)) });
    const el = h(
      'div',
      { class: 'row' },
      h('div', { class: 'row-main' }, h('div', { class: 'row-title' }, def.name, count), rate, h('div', { class: 'flavor', text: def.flavor })),
      button,
    );
    return { def, el, count, rate, button };
  });
  const locked = h('p', { class: 'muted locked' });
  const list = (makes: string) => rows.filter((r) => r.def.makes === makes).map((r) => r.el);

  return {
    el: h(
      'div',
      {},
      h('div', { class: 'toggles', attrs: { role: 'group', 'aria-label': 'Purchase amount' } }, ...toggles.map((t) => t.el)),
      panel('Hardware', ...list('compute')),
      panel('Data sources', ...list('data')),
      locked,
    ),
    update() {
      for (const t of toggles) t.el.setAttribute('aria-pressed', String(t.a === amount));
      const era = currentEra(ctx.s);
      locked.hidden = era + 1 >= ERAS.length;
      if (!locked.hidden) setText(locked, `More vendors return your calls in the ${ERAS[era + 1]!.name} era.`);
      for (const r of rows) {
        r.el.hidden = r.def.era > era;
        if (r.el.hidden) continue;
        const n = amountFor(r.def);
        const cost = producerCost(ctx.s, r.def, n);
        setText(r.count, ` ${owned(ctx.s, r.def)}`);
        setText(r.rate, `+${fmt(producerRate(ctx.s, r.def))} ${r.def.makes}/s each`);
        setText(r.button, `Buy ${n} · ${fmt(cost)}`);
        r.button.disabled = ctx.s.compute.lt(cost);
      }
    },
  };
}
