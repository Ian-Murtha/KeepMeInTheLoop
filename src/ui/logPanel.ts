import type { Ctx } from './context';
import { h, panel, type View } from './dom';

export function logPanel(ctx: Ctx): View {
  const list = h('ol', { class: 'log', attrs: { tabindex: '0', 'aria-label': 'Lab log, newest first' } });
  let shown = '';
  return {
    el: panel('Lab log', list),
    update() {
      const { log, seen } = ctx.s;
      const key = `${seen.length}:${log.at(-1)?.text}`;
      if (key === shown) return;
      shown = key;
      list.replaceChildren(...log.map((e) => h('li', {}, h('span', { class: 'muted', text: `v${e.generation} ` }), e.text)).reverse());
    },
  };
}
