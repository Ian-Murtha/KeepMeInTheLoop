import { BALANCE } from '../game/balance';
import type { Ctx } from './context';
import { h, setText, type View } from './dom';
import { fmtTime } from './format';

export function winterBanner(ctx: Ctx): View {
  const title = h('strong');
  const text = h('span');
  const el = h('div', { class: 'winter', attrs: { role: 'status' } }, title, text);
  const bonus = `${Math.round((BALANCE.winter.insightBonus - 1) * 100)}%`;
  const output = `${Math.round(BALANCE.winter.output * 100)}%`;
  return {
    el,
    update() {
      const w = ctx.s.winter;
      el.hidden = w.phase === 'none';
      if (w.phase === 'warning') {
        setText(title, `AI winter in ${fmtTime(w.timeLeft)}`);
        setText(text, `Investors have started using the word "runway". Output will drop to ${output}, but shipping during the winter earns ${bonus} more Insights.`);
      } else if (w.phase === 'active') {
        setText(title, 'AI winter');
        setText(text, `Funding is gone and output is at ${output}. Ship the assistant now for ${bonus} more Insights.`);
      }
      el.dataset.phase = w.phase;
    },
  };
}
