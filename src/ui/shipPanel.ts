import { assistantName } from '../content/assistants';
import { ASSISTANT_AT } from '../content/eras';
import { assistantReady } from '../game/eras';
import { insightsOnShip, ship } from '../game/prestige';
import type { Ctx } from './context';
import { h, panel, setText, type View } from './dom';
import { fmt } from './format';

export function shipPanel(ctx: Ctx): View {
  let confirming = false;
  const text = h('p');
  const cancel = h('button', { text: 'Not yet', onclick: () => void (confirming = false) });
  const button = h('button', {
    class: 'primary',
    onclick: () => {
      if (confirming) {
        ship(ctx.s);
        window.scrollTo({ top: 0 });
      }
      confirming = !confirming;
    },
  });
  return {
    el: panel('Ship the next model', text, button, cancel),
    update() {
      const { s } = ctx;
      const ready = assistantReady(s);
      const name = assistantName(s.generation);
      if (!ready) confirming = false;
      setText(
        text,
        !ready
          ? `Assistant v${s.generation}, "${name}", can launch at ${fmt(ASSISTANT_AT)} Capability.`
          : confirming
            ? 'Compute, data, hardware and Capability start over. Insights stay. So does the assistant.'
            : `"${name}" is ready. It says so itself. Shipping now earns ${insightsOnShip(s)} Insights; more Capability earns more.`,
      );
      button.disabled = !ready;
      setText(button, confirming ? `Ship it (+${insightsOnShip(s)} Insights)` : `Ship "${name}"`);
      cancel.hidden = !confirming;
    },
  };
}
