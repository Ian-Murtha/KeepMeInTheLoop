import type { OfflineReport } from '../game/offline';
import { h, type View } from './dom';
import { fmt, fmtTime } from './format';

export function offlineNotice(): View & { show(r: OfflineReport): void } {
  const text = h('p');
  const el = h('div', { class: 'notice', attrs: { role: 'status' } }, h('strong', { text: 'While you were away' }), text, h('button', { text: 'Good to know', onclick: () => void (el.hidden = true) }));
  el.hidden = true;
  return {
    el,
    update() {},
    show(r) {
      const gains = [`${fmt(r.compute)} compute`, `${fmt(r.data)} data`];
      if (r.runs > 0) gains.push(`${r.runs} finished training run${r.runs === 1 ? '' : 's'}`);
      const last = gains.pop();
      text.textContent = `You were gone for ${fmtTime(r.seconds)}. The lab gained ${gains.join(', ')} and ${last}. Nobody noticed.${r.capped ? ' Work stopped at the offline limit.' : ''}`;
      el.hidden = false;
    },
  };
}
