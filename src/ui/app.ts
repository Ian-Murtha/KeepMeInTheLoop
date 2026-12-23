import { currentEra } from '../game/eras';
import { eraStrip, helper, statusBar, titleBar } from './chrome';
import type { Ctx } from './context';
import { h } from './dom';
import { computePanel, trainingPanel } from './operations';
import { procurementPanel } from './procurement';
import { resourceBar } from './resources';
import { stylePanel } from './stylePanel';
import { winterBanner } from './winterBanner';

export function mountApp(root: HTMLElement, ctx: Ctx): () => void {
  const title = titleBar(ctx);
  const resources = resourceBar(ctx);
  const strip = eraStrip(ctx);
  const operations = [winterBanner(ctx), computePanel(ctx), trainingPanel(ctx), stylePanel(ctx), helper(ctx)];
  const procurement = procurementPanel(ctx);
  const status = statusBar(ctx);

  root.append(
    title.el,
    h('div', { class: 'sticky' }, resources.el, strip.el),
    h('main', { class: 'columns' }, h('div', { class: 'col-ops' }, ...operations.map((v) => v.el)), h('div', { class: 'col-tabs' }, procurement.el)),
    status.el,
  );

  const views = [title, resources, strip, ...operations, procurement, status];
  return () => {
    document.body.dataset.era = String(currentEra(ctx.s));
    views.forEach((v) => v.update());
  };
}
