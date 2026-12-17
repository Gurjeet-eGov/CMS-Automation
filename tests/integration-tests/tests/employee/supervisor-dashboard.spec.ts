/**
 * Supervisor dashboard ("Complaint Resolution Operations") inside the employee
 * app: who can open it, what its KPI cards show, and whether a layout change
 * survives a refresh.
 *
 * Not the legacy DSS dashboard (admin/pgr-dashboard.spec.ts), and not its load
 * benchmark (tests/dashboard-performance/, run separately). The KPI values
 * come from pgr-services' analytics API; the cards are matched to the pack the
 * page itself loads, so no KPI name or number is hardcoded here.
 */
import { test, expect, type Page, type Response } from '@playwright/test';
import { loginViaApi } from '../utils/auth';
import { surfacePath } from '../utils/identity-bff';
import { BASE_URL, TENANT } from '../utils/env';
import { getPersona, type ResolvedPersona } from '../utils/personas';

test.use({ storageState: { cookies: [], origins: [] } });

const HOME = () => `${BASE_URL}${surfacePath('employee', '')}`;
const DASHBOARD = () => `${BASE_URL}${surfacePath('employee', 'dashboard')}`;
const WIDGET = '.dashboard-grid-layout .react-grid-item';
const KPI = '.dashboard-grid-layout .dashboard-kpi-widget';
const ANALYTICS = /\/analytics\/(packs|_query)(\?|$)/;

interface PackTile { kpiId: string; viz?: { title?: string; valueKey?: string; format?: string } }
interface QueryResult { rows?: Array<Record<string, unknown>> }

async function signIn(page: Page, person: ResolvedPersona): Promise<void> {
  await loginViaApi(page, { tenant: TENANT, username: person.username, password: person.password });
}

/** Opens the dashboard and waits until every widget has drawn something. */
async function openDashboard(page: Page): Promise<void> {
  await page.goto(DASHBOARD(), { waitUntil: 'domcontentloaded' });
  await expect(page.locator(WIDGET).first(), 'the dashboard draws its widgets').toBeVisible({ timeout: 60_000 });
  await page.waitForFunction((sel) => {
    const widgets = Array.from(document.querySelectorAll(sel));
    return widgets.length > 0 && !document.querySelector('.kpi-tile__skeleton, .kpi-tile--loading')
      && widgets.every((w) => (w.textContent ?? '').trim() || w.querySelector('canvas, svg, table'));
  }, WIDGET, { timeout: 60_000 });
}

/** The widgets in grid order, each by the name its own "Remove …" button carries (the shown title may be upper-cased by CSS). */
const widgetNames = (page: Page, selector = WIDGET) => page.locator(selector).evaluateAll((els) =>
  els.map((el) => (el.querySelector('button[aria-label^="Remove "]')?.getAttribute('aria-label') ?? '').replace(/^Remove /, '')));

/** The home page's Dashboard card: its own text, not a link role. */
const dashboardCard = (page: Page) => page.getByText(/^\s*Dashboard\s*$/);

/** Click Reset and confirm it if the page asks. */
async function resetLayout(page: Page): Promise<void> {
  await page.getByRole('button', { name: /^Reset$/ }).first().click({ timeout: 10_000 });
  const dialog = page.getByRole('dialog').or(page.getByRole('alertdialog')).first();
  if (await dialog.isVisible({ timeout: 3_000 }).catch(() => false)) {
    await dialog.getByRole('button', { name: /^(Reset|Confirm|Yes|OK)$/i }).last().click({ timeout: 5_000 });
  }
}

test.describe('supervisor dashboard', () => {
  test('the dashboard opens inside the employee app for a GRO, and an employee without the role gets neither the card nor the page @CMS/100', {
    annotation: {
      type: 'description',
      description: `CMS/100: the supervisor dashboard is an access-controlled module of the employee app, not a separate application: it opens as a card and route inside the employee UI for authorised roles, and neither the card nor the route is available to a user without the role.

Steps:
1. Sign the GRO in to the employee app: the home page offers a Dashboard card; it opens the dashboard at the employee app's own /dashboard route, which draws its widgets.
2. Sign the ward CSR (CSR role only) in: the home page renders (it offers File a Complaint) but no Dashboard card.
3. Open /dashboard directly as the ward CSR: the app sends them away from it, and no dashboard widget is drawn.`,
    },
    tag: ['@persona:employee', '@area:dashboard', '@layer:ui', '@kind:functional'],
  }, async ({ browser }) => {
    const gro = await getPersona('gro');
    const csr = await getPersona('ward-scoped-csr');
    expect(csr.roles, 'the ward CSR persona holds no supervisor role').not.toEqual(expect.arrayContaining(['GRO']));

    const groContext = await browser.newContext({ storageState: { cookies: [], origins: [] } });
    const groPage = await groContext.newPage();
    try {
      await signIn(groPage, gro);
      await groPage.goto(HOME(), { waitUntil: 'domcontentloaded' });
      const card = dashboardCard(groPage).last();
      await expect(card, 'the GRO home offers the Dashboard card').toBeVisible({ timeout: 30_000 });
      await card.click();
      await groPage.waitForURL(/\/digit-ui\/employee\/dashboard/, { timeout: 30_000 });
      await expect(groPage.locator(WIDGET).first(), 'the dashboard opens inside the employee app').toBeVisible({ timeout: 60_000 });
    } finally {
      await groContext.close();
    }

    const csrContext = await browser.newContext({ storageState: { cookies: [], origins: [] } });
    const csrPage = await csrContext.newPage();
    try {
      await signIn(csrPage, csr);
      await csrPage.goto(HOME(), { waitUntil: 'domcontentloaded' });
      await expect(csrPage.getByText('File a Complaint').first(), 'the CSR home renders').toBeVisible({ timeout: 30_000 });
      await expect(dashboardCard(csrPage), 'no Dashboard card for a CSR').toHaveCount(0);
      await csrPage.goto(DASHBOARD(), { waitUntil: 'domcontentloaded' });
      await expect(csrPage, 'the dashboard route sends a CSR away').not.toHaveURL(/\/employee\/dashboard/, { timeout: 30_000 });
      await expect(csrPage.locator(WIDGET), 'no dashboard widget is drawn for a CSR').toHaveCount(0);
    } finally {
      await csrContext.close();
    }
  });

  test('each KPI card shows the value the analytics query returned for it @CMS/101', {
    annotation: {
      type: 'description',
      description: `CMS/101: the KPI cards on the supervisor dashboard show live values from the analytics query API.

Steps:
1. Sign the GRO in and open the dashboard, recording the KPI pack and the analytics _query answers the page receives.
2. For every KPI card, find its KPI in the pack by the card's title, and its value in the _query answer.
3. The number on the card equals that value in the pack's format (a percentage to one decimal, a whole number, or a rating to one decimal).`,
    },
    tag: ['@persona:employee', '@area:dashboard', '@layer:ui', '@kind:functional'],
  }, async ({ page }) => {
    const tiles: PackTile[] = [];
    const results: Record<string, QueryResult> = {};
    const pending: Array<Promise<void>> = [];
    page.on('response', (r: Response) => {
      if (r.request().method() !== 'POST' || !ANALYTICS.test(r.url()) || !r.ok()) return;
      pending.push(r.json().then((body: { tiles?: PackTile[]; results?: Record<string, QueryResult> }) => {
        if (/\/packs/.test(r.url())) tiles.push(...(body.tiles ?? []));
        Object.assign(results, body.results ?? {});
      }, () => undefined));
    });
    await signIn(page, await getPersona('gro'));
    await openDashboard(page);
    await Promise.all(pending);

    const cards = await page.locator(KPI).evaluateAll((els) => els.map((el) => {
      const lines = ((el as HTMLElement).innerText ?? '').split('\n').map((l) => l.trim()).filter(Boolean);
      return { title: lines[0] ?? '', value: lines.find((l) => /^-?[\d.,]+\s*(%|\/\s*\d+)?$/.test(l)) ?? '' };
    }));
    expect(cards.length, 'the dashboard shows KPI cards').toBeGreaterThan(0);
    expect(tiles.length, 'the page loaded its KPI pack from the analytics API').toBeGreaterThan(0);

    const checked: string[] = [];
    for (const card of cards) {
      const tile = tiles.find((t) => (t.viz?.title ?? '').trim().toLowerCase() === card.title.toLowerCase());
      expect.soft(tile, `the pack holds a KPI titled "${card.title}"`).toBeTruthy();
      if (!tile) continue;
      const raw = results[tile.kpiId]?.rows?.[0]?.[tile.viz?.valueKey ?? ''];
      expect.soft(typeof raw, `the analytics query answered ${tile.kpiId}`).toBe('number');
      if (typeof raw !== 'number') continue;
      const format = tile.viz?.format ?? '';
      const expected = /percent/i.test(format) ? Math.round(raw * 1000) / 10 : /integer/i.test(format) ? Math.round(raw) : Math.round(raw * 10) / 10;
      const shown = Number(card.value.replace(/[,%\s]/g, '').split('/')[0]);
      expect.soft(shown, `"${card.title}" (${tile.kpiId}, ${format}) shows ${card.value}; the query answered ${raw}`).toBeCloseTo(expected, 1);
      checked.push(`${card.title}=${card.value} (${tile.kpiId} ${raw})`);
    }
    test.info().annotations.push({ type: 'kpis', description: checked.join(' | ') });
  });

  test('a layout change is still there after a refresh, and Reset brings the default back @CMS/103', {
    annotation: {
      type: 'description',
      description: `CMS/103: a saved dashboard layout loads in the same arrangement after a page refresh and does not reset to the default.

Steps:
1. Sign the GRO in and open the dashboard; note the widgets in order (the default layout).
2. Remove the last KPI card from the dashboard.
3. Refresh: the same widgets show in the same order, without the removed card.
4. Reset the dashboard and refresh: the default widgets are back in their order (this also leaves the persona's layout as it was).`,
    },
    tag: ['@persona:employee', '@area:dashboard', '@layer:ui', '@kind:functional'],
  }, async ({ page }) => {
    test.setTimeout(4 * 60_000);
    await signIn(page, await getPersona('gro'));
    await openDashboard(page);
    const original = await widgetNames(page);
    const kpis = await widgetNames(page, KPI);
    expect(kpis.length, 'the dashboard shows KPI cards to rearrange').toBeGreaterThan(1);
    expect(original, 'every widget names itself on its Remove button').not.toContain('');
    const removed = kpis[kpis.length - 1];
    try {
      await page.getByRole('button', { name: `Remove ${removed}`, exact: true }).click({ timeout: 10_000 });
      await expect.poll(() => widgetNames(page), { message: `"${removed}" leaves the dashboard` }).not.toContain(removed);
      const changed = await widgetNames(page);
      await page.waitForTimeout(2_000); // let the layout save settle
      await page.reload({ waitUntil: 'domcontentloaded' });
      await openDashboard(page);
      expect(await widgetNames(page), 'after a refresh the dashboard keeps the changed layout').toEqual(changed);
    } finally {
      await resetLayout(page);
      await page.waitForTimeout(2_000);
      await page.reload({ waitUntil: 'domcontentloaded' });
      await openDashboard(page);
    }
    expect(await widgetNames(page), 'Reset restores the default layout').toEqual(original);
  });
});
