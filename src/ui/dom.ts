type Child = Node | string;

interface Props {
  class?: string;
  text?: string;
  onclick?: () => void;
  attrs?: Record<string, string>;
}

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (props.class) el.className = props.class;
  if (props.text !== undefined) el.textContent = props.text;
  if (props.onclick) el.addEventListener('click', props.onclick);
  for (const [k, v] of Object.entries(props.attrs ?? {})) el.setAttribute(k, v);
  el.append(...children);
  return el;
}

/** Writes only on change, so the frame loop does not disturb layout or selection. */
export function setText(el: Element, text: string): void {
  if (el.textContent !== text) el.textContent = text;
}

export function panel(title: string, ...children: Child[]): HTMLElement {
  return h('section', { class: 'panel' }, h('h2', { class: 'panel-title', text: title }), h('div', { class: 'panel-body' }, ...children));
}

/** A piece of UI that is built once and refreshed every frame. */
export interface View {
  el: HTMLElement;
  update(): void;
}
