import { h, setText, type View } from './dom';

export interface Tab {
  label: string;
  view: View;
  /** Small marker, such as the number of things worth looking at. */
  badge?: () => number;
}

export function tabs(items: Tab[]): View {
  let active = 0;
  const buttons = items.map((t, i) => {
    const badge = h('span', { class: 'badge' });
    const el = h('button', { class: 'tab', attrs: { role: 'tab' }, onclick: () => (active = i) }, t.label, badge);
    return { el, badge };
  });
  const el = h('div', {}, h('div', { class: 'tabs', attrs: { role: 'tablist' } }, ...buttons.map((b) => b.el)), ...items.map((t) => t.view.el));
  return {
    el,
    update() {
      items.forEach((t, i) => {
        const { el: button, badge } = buttons[i]!;
        const count = t.badge?.() ?? 0;
        button.setAttribute('aria-selected', String(i === active));
        badge.hidden = count === 0;
        setText(badge, String(count));
        t.view.el.hidden = i !== active;
      });
      items[active]!.view.update();
    },
  };
}
