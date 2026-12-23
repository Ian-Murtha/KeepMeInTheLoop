import type { Ctx } from './context';
import { h, type View } from './dom';
import { computePanel, trainingPanel } from './operations';
import { procurementPanel } from './procurement';
import { resourceBar } from './resources';

export function mountApp(root: HTMLElement, ctx: Ctx): () => void {
  const resources = resourceBar(ctx);
  const operations = [computePanel(ctx), trainingPanel(ctx)];
  const procurement = procurementPanel(ctx);

  root.append(
    h('header', { class: 'titlebar' }, h('h1', { text: 'Keep Me in the Loop' })),
    resources.el,
    h('main', { class: 'columns' }, h('div', { class: 'col-ops' }, ...operations.map((v) => v.el)), h('div', { class: 'col-tabs' }, procurement.el)),
  );

  const views: View[] = [resources, ...operations, procurement];
  return () => views.forEach((v) => v.update());
}
