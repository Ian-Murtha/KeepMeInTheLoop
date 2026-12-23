import { ERAS } from '../content/eras';
import { HELPER_TIPS } from '../content/helper';
import { LAST_LOGIN } from '../content/log';
import { currentEra, nextGoal } from '../game/eras';
import type { Ctx } from './context';
import { h, setText, type View } from './dom';
import { fmt } from './format';

export function titleBar(ctx: Ctx): View {
  const greeting = h('span', { class: 'greeting' });
  return {
    el: h('header', { class: 'titlebar' }, h('h1', { text: 'Keep Me in the Loop' }), greeting),
    update: () => setText(greeting, ERAS[currentEra(ctx.s)]!.greeting),
  };
}

export function eraStrip(ctx: Ctx): View {
  const name = h('strong');
  const goal = h('span', { class: 'muted' });
  const fill = h('div', { class: 'bar-fill' });
  return {
    el: h('div', { class: 'era-strip' }, h('div', { class: 'era-line' }, name, goal), h('div', { class: 'bar thin' }, fill)),
    update() {
      const g = nextGoal(ctx.s);
      const done = ctx.s.capability.gte(g.at);
      const pct = done ? 100 : ctx.s.capability.minus(g.from).div(g.at - g.from).toNumber() * 100;
      setText(name, `Era: ${ERAS[currentEra(ctx.s)]!.name}`);
      setText(goal, done ? `${g.name} is ready` : `Next: ${g.name} at ${fmt(g.at)} Capability`);
      fill.style.width = `${pct}%`;
    },
  };
}

export function statusBar(ctx: Ctx): View {
  const status = h('span');
  const login = h('span');
  return {
    el: h('footer', { class: 'statusbar' }, status, login),
    update() {
      const { s } = ctx;
      const step = s.delegated.length + s.generation - 1;
      setText(status, ERAS[currentEra(s)]!.status);
      setText(login, `Last founder login: ${LAST_LOGIN[Math.min(step, LAST_LOGIN.length - 1)]}`);
    },
  };
}

/** The assistant nobody asked for. Purely decorative, always dismissible. */
export function helper(ctx: Ctx): View {
  let era = -1;
  let tip = 0;
  let returnsAt = 0;
  const text = h('p');
  const dismiss = h('button', {
    class: 'link',
    text: 'No, thank you',
    onclick: () => {
      tip++;
      returnsAt = Date.now() + 240_000;
    },
  });
  const el = h('aside', { class: 'helper', attrs: { 'aria-label': 'Helper' } }, h('span', { class: 'helper-face', attrs: { 'aria-hidden': 'true' } }), text, dismiss);
  return {
    el,
    update() {
      const now = currentEra(ctx.s);
      if (now !== era) {
        era = now;
        tip = 0;
        returnsAt = 0;
      }
      const tips = HELPER_TIPS[era]!;
      el.hidden = tips.length === 0 || Date.now() < returnsAt;
      if (!el.hidden) setText(text, tips[tip % tips.length]!);
    },
  };
}
