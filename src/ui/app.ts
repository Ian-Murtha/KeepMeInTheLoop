import { INSIGHTS } from '../content/insights';
import { availableAutomation } from '../game/automation';
import { currentEra } from '../game/eras';
import type { OfflineReport } from '../game/offline';
import { canLearn } from '../game/prestige';
import { automationPanel } from './automationPanel';
import { eraStrip, helper, statusBar, titleBar } from './chrome';
import type { Ctx } from './context';
import { h } from './dom';
import { insightsPanel } from './insightsPanel';
import { logPanel } from './logPanel';
import { offlineNotice } from './offlineNotice';
import { computePanel, trainingPanel } from './operations';
import { procurementPanel } from './procurement';
import { resourceBar } from './resources';
import { settingsPanel } from './settingsPanel';
import { shipPanel } from './shipPanel';
import { stylePanel } from './stylePanel';
import { tabs } from './tabs';
import { winterBanner } from './winterBanner';

export function mountApp(root: HTMLElement, ctx: Ctx): { render(): void; showOffline(r: OfflineReport): void } {
  const title = titleBar(ctx);
  const resources = resourceBar(ctx);
  const strip = eraStrip(ctx);
  const operations = [winterBanner(ctx), computePanel(ctx), trainingPanel(ctx), shipPanel(ctx), stylePanel(ctx), helper(ctx), logPanel(ctx)];
  const side = tabs([
    { label: 'Procurement', view: procurementPanel(ctx) },
    { label: 'Automation', view: automationPanel(ctx), badge: () => availableAutomation(ctx.s) },
    { label: 'Insights', view: insightsPanel(ctx), badge: () => INSIGHTS.filter((i) => canLearn(ctx.s, i)).length },
    { label: 'Settings', view: settingsPanel(ctx) },
  ]);
  const status = statusBar(ctx);
  const offline = offlineNotice();

  root.append(
    title.el,
    h('div', { class: 'sticky' }, resources.el, strip.el),
    offline.el,
    h('main', { class: 'columns' }, h('div', { class: 'col-ops' }, ...operations.map((v) => v.el)), h('div', { class: 'col-tabs' }, side.el)),
    status.el,
  );

  const views = [title, resources, strip, ...operations, side, status];
  const render = () => {
    document.body.dataset.era = String(currentEra(ctx.s));
    document.body.dataset.trace = String(Math.min(4, ctx.s.generation - 1));
    views.forEach((v) => v.update());
  };
  return { render, showOffline: offline.show };
}
