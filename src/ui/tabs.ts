import { h, setText, type View } from './dom';

export interface Tab {
  label: string;
  view: View;
  /** Small marker, such as the number of things worth looking at. */
  badge?: () => number;
}

/** Must match the breakpoint in style.css. */
const wide = window.matchMedia('(min-width: 860px)');

/** `home` is always visible on wide screens; on phones it becomes the first tab. */
export function tabs(home: Tab, items: Tab[]): View {
  const all = [home, ...items];
  let active = 0;
  const buttons = all.map((t, i) => {
    const badge = h('span', { class: 'badge' });
    const el = h('button', { class: 'tab', attrs: { role: 'tab' }, onclick: () => {
      active = i;
      if (!wide.matches) window.scrollTo({ top: 0 });
    } }, t.label, badge);
    return { el, badge };
  });
  const bar = h('div', { class: 'tabs', attrs: { role: 'tablist' } }, ...buttons.map((b) => b.el));
  return {
    el: h('main', { class: 'columns' }, h('div', { class: 'col-ops' }, home.view.el), h('div', { class: 'col-tabs' }, bar, ...items.map((t) => t.view.el))),
    update() {
      const shown = wide.matches ? Math.max(1, active) : active;
      all.forEach((t, i) => {
        const { el: button, badge } = buttons[i]!;
        const count = t.badge?.() ?? 0;
        const visible = i === shown || (i === 0 && wide.matches);
        button.hidden = i === 0 && wide.matches;
        button.setAttribute('aria-selected', String(i === shown));
        badge.hidden = count === 0;
        setText(badge, String(count));
        t.view.el.hidden = !visible;
        if (visible) t.view.update();
      });
    },
  };
}
