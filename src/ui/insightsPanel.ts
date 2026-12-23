import { INSIGHTS } from '../content/insights';
import { STYLES } from '../content/styles';
import { BALANCE } from '../game/balance';
import { hasInsight } from '../game/insights';
import { canLearn, insightName, learn } from '../game/prestige';
import type { Ctx } from './context';
import { h, panel, setText, type View } from './dom';

export function insightsPanel(ctx: Ctx): View {
  const summary = h('p');
  const rows = INSIGHTS.map((def) => {
    const button = h('button', { class: 'buy', onclick: () => void learn(ctx.s, def) });
    const el = h(
      'div',
      { class: 'row' },
      h('div', { class: 'row-main' }, h('div', { class: 'row-title', text: def.name }), h('div', { class: 'muted', text: def.effect }), h('div', { class: 'flavor', text: def.flavor })),
      button,
    );
    return { def, el, button };
  });
  const list = (style?: string) => rows.filter((r) => r.def.style === style).map((r) => r.el);
  return {
    el: h(
      'div',
      {},
      panel('Insights', summary, ...list()),
      panel(`${STYLES.handsOn.name} only`, ...list('handsOn')),
      panel(`${STYLES.handsOff.name} only`, ...list('handsOff')),
    ),
    update() {
      const { s } = ctx;
      const each = BALANCE.insights.outputEach * 100;
      setText(
        summary,
        s.lifetimeInsights === 0
          ? 'You earn Insights by shipping an assistant.'
          : `${s.insights} to spend. ${s.lifetimeInsights} earned in total, adding +${Math.round(s.lifetimeInsights * each)}% output (${each}% each, spent or not).`,
      );
      for (const r of rows) {
        const learned = hasInsight(s, r.def.id);
        const blocked = r.def.requires && !hasInsight(s, r.def.requires);
        setText(r.button, learned ? 'Learned' : blocked ? `Needs ${insightName(r.def.requires!)}` : `Learn · ${r.def.cost}`);
        r.button.disabled = !canLearn(s, r.def);
      }
    },
  };
}
