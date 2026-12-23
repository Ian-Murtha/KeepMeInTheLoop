import { STYLES, type StyleId } from '../content/styles';
import { canSwitchStyle, switchStyle } from '../game/style';
import type { Ctx } from './context';
import { h, panel, setText, type View } from './dom';
import { fmtTime } from './format';

export function stylePanel(ctx: Ctx): View {
  const buttons = (Object.keys(STYLES) as StyleId[]).map((id) => ({
    id,
    el: h('button', { class: 'toggle', text: STYLES[id].name, onclick: () => void switchStyle(ctx.s, id) }),
  }));
  const blurb = h('p', { class: 'muted' });
  const status = h('p');
  return {
    el: panel('Management style', h('div', { class: 'toggles', attrs: { role: 'group', 'aria-label': 'Management style' } }, ...buttons.map((b) => b.el)), blurb, status),
    update() {
      const { s } = ctx;
      for (const b of buttons) {
        b.el.setAttribute('aria-pressed', String(b.id === s.style));
        b.el.disabled = b.id !== s.style && !canSwitchStyle(s);
      }
      setText(blurb, STYLES[s.style].blurb);
      const notes = [];
      if (s.momentum > 0) notes.push(`Momentum: ${fmtTime(s.momentum)} left.`);
      if (!canSwitchStyle(s)) notes.push(`Can switch again in ${fmtTime(s.styleCooldown)}.`);
      setText(status, notes.join(' '));
      status.hidden = notes.length === 0;
    },
  };
}
