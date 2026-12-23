import { INSIGHTS } from '../content/insights';
import { availableAutomation } from '../game/automation';
import { pendingDecision } from '../game/decisions';
import { currentEra } from '../game/eras';
import type { OfflineReport } from '../game/offline';
import { canLearn } from '../game/prestige';
import { automationPanel } from './automationPanel';
import { eraStrip, helper, statusBar, titleBar } from './chrome';
import type { Ctx } from './context';
import { h, type View } from './dom';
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
  const operations: View[] = [winterBanner(ctx), computePanel(ctx), trainingPanel(ctx), shipPanel(ctx), stylePanel(ctx), helper(ctx), logPanel(ctx)];
  const lab: View = { el: h('div', {}, ...operations.map((v) => v.el)), update: () => operations.forEach((v) => v.update()) };
  const body = tabs({ label: 'Lab', view: lab, badge: () => (pendingDecision(ctx.s) ? 1 : 0) }, [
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
    body.el,
    status.el,
  );

  const views = [title, resources, strip, body, status];
  const render = () => {
    document.body.dataset.era = String(currentEra(ctx.s));
    document.body.dataset.trace = String(Math.min(4, ctx.s.generation - 1));
    views.forEach((v) => v.update());
  };
  return { render, showOffline: offline.show };
}
