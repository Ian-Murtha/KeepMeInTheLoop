import { perSecond } from '../game/economy';
import type { Ctx } from './context';
import { h, setText, type View } from './dom';
import { fmt } from './format';

export function resourceBar(ctx: Ctx): View {
  const cell = (label: string) => {
    const value = h('strong');
    const rate = h('span', { class: 'muted' });
    return { value, rate, el: h('div', { class: 'resource' }, h('span', { class: 'label', text: label }), value, rate) };
  };
  const compute = cell('Compute');
  const data = cell('Data');
  const cap = cell('Capability');
  return {
    el: h('div', { class: 'resources' }, compute.el, data.el, cap.el),
    update() {
      setText(compute.value, fmt(ctx.s.compute));
      setText(compute.rate, `+${fmt(perSecond(ctx.s, 'compute'))}/s`);
      setText(data.value, fmt(ctx.s.data));
      setText(data.rate, `+${fmt(perSecond(ctx.s, 'data'))}/s`);
      setText(cap.value, fmt(ctx.s.capability));
      setText(cap.rate, `${ctx.s.runsDone} runs`);
    },
  };
}
