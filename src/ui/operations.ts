import { click, clickValue } from '../game/economy';
import { canTrain, runComputeCost, runDataCost, runDuration, runGain, startRun } from '../game/training';
import type { Ctx } from './context';
import { decisionBox } from './decisionBox';
import { h, panel, setText, type View } from './dom';
import { fmt, fmtTime } from './format';

export function computePanel(ctx: Ctx): View {
  const button = h('button', { class: 'primary big', onclick: () => void click(ctx.s) });
  return {
    el: panel('Compute', button),
    update: () => setText(button, `Calculate by hand (+${fmt(clickValue(ctx.s))})`),
  };
}

export function trainingPanel(ctx: Ctx): View {
  const title = h('div', { class: 'row-title' });
  const detail = h('div', { class: 'muted' });
  const fill = h('div', { class: 'bar-fill' });
  const bar = h('div', { class: 'bar', attrs: { role: 'progressbar', 'aria-label': 'Training progress' } }, fill);
  const button = h('button', { class: 'primary', onclick: () => void startRun(ctx.s) });
  const decision = decisionBox(ctx);
  return {
    el: panel('Training', title, detail, bar, button, decision.el),
    update() {
      const { s } = ctx;
      const run = s.run;
      setText(title, `Training run #${s.runsDone + 1}`);
      setText(
        detail,
        run
          ? `+${fmt(run.gain.times(run.gainMult))} Capability in ${fmtTime((1 - run.progress) * run.duration)}`
          : `Costs ${fmt(runComputeCost(s))} compute and ${fmt(runDataCost(s))} data. +${fmt(runGain(s))} Capability in ${fmtTime(runDuration(s))}.`,
      );
      const pct = run ? Math.min(100, run.progress * 100) : 0;
      fill.style.width = `${pct}%`;
      bar.setAttribute('aria-valuenow', String(Math.round(pct)));
      button.disabled = !canTrain(s);
      setText(button, run ? 'Training…' : 'Start training');
      decision.update();
    },
  };
}
