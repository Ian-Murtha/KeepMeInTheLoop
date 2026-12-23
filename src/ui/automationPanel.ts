import { AUTOMATION } from '../content/automation';
import { automate, canAutomate, hasAutomation, togglePaused } from '../game/automation';
import { currentEra } from '../game/eras';
import type { Ctx } from './context';
import { h, panel, setText, type View } from './dom';
import { fmt } from './format';

export function automationPanel(ctx: Ctx): View {
  const rows = AUTOMATION.map((def) => {
    const button = h('button', {
      class: 'buy',
      onclick: () => {
        if (hasAutomation(ctx.s, def.id)) togglePaused(ctx.s, def.id);
        else automate(ctx.s, def);
      },
    });
    const el = h(
      'div',
      { class: 'row' },
      h('div', { class: 'row-main' }, h('div', { class: 'row-title', text: def.name }), h('div', { class: 'muted', text: def.effect }), h('div', { class: 'flavor', text: def.flavor })),
      button,
    );
    return { def, el, button };
  });
  const more = h('p', { class: 'muted', text: 'More of your job becomes optional in later eras.' });
  return {
    el: panel('Things you no longer have to do', ...rows.map((r) => r.el), more),
    update() {
      const { s } = ctx;
      let hidden = 0;
      for (const r of rows) {
        const have = hasAutomation(s, r.def.id);
        r.el.hidden = !have && r.def.era > currentEra(s);
        if (r.el.hidden) hidden++;
        setText(r.button, !have ? `Buy · ${fmt(r.def.cost)}` : !r.def.pausable ? 'Installed' : s.paused.includes(r.def.id) ? 'Resume' : 'Pause');
        r.button.disabled = have ? !r.def.pausable : !canAutomate(s, r.def);
      }
      more.hidden = hidden === 0;
    },
  };
}
