/**
 * Configurator (Complaint Management Studio) home: the left menu and the
 * record-count tiles on the landing page.
 *
 * The list pages behind each menu entry have their own specs (departments,
 * employees, complaint-types, …); this file checks only that the admin can
 * reach every section from the menu, and that the home page's counts are the
 * real totals of the records behind them.
 *
 * Auth: the project-level admin storageState (auth.json).
 */
import { test, expect, type Page } from '@playwright/test';
import { BASE_URL, TENANT } from '../utils/env';
import { surfacePath } from '../utils/identity-bff';
import { loadAuth, buildRequestInfo, mdmsSearch, pgrCount, employeeSearch, type AuthInfo } from '../utils/manage/api';

const HOME = '/configurator/manage';
/** The menu sections the admin works through (CMS/78), in menu order. */
const SECTIONS = ['Notifications', 'Tenant Management', 'Complaint Management', 'People', 'System', 'Advanced'];
const NAV = 'nav';

async function post<T>(auth: AuthInfo, path: string, body: Record<string, unknown> = {}): Promise<T> {
  const res = await fetch(`${auth.baseUrl}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auth.token}` },
    body: JSON.stringify({ RequestInfo: buildRequestInfo(auth), ...body }),
  });
  if (!res.ok) throw new Error(`${path} answered ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return res.json() as Promise<T>;
}

interface NavButton { text: string; expanded: string | null }

const navButtons = (page: Page): Promise<NavButton[]> =>
  page.locator(`${NAV} button`).evaluateAll((els) => els.map((el) => ({ text: (el.textContent ?? '').trim(), expanded: el.getAttribute('aria-expanded') })));

/** Open every menu group: collapsed ones, and a section header with nothing under it yet. */
async function expandAll(page: Page): Promise<void> {
  for (let round = 0; round < 20; round++) {
    const buttons = await navButtons(page);
    const closed = buttons.find((b, i) => b.expanded === 'false'
      || (SECTIONS.includes(b.text) && b.expanded === null && (i === buttons.length - 1 || SECTIONS.includes(buttons[i + 1].text))));
    if (!closed) return;
    await entryButton(page, closed.text).click({ timeout: 10_000 });
    await page.waitForTimeout(400);
  }
}

/** Section → its page entries (sub-group headers left out), from the fully opened menu. */
async function menu(page: Page): Promise<Record<string, string[]>> {
  await expandAll(page);
  const buttons = await navButtons(page);
  const out: Record<string, string[]> = {};
  let current: string | undefined;
  for (const b of buttons) {
    if (SECTIONS.includes(b.text)) { current = b.text; out[current] = []; continue; }
    if (current && b.expanded === null && b.text) out[current].push(b.text);
  }
  return out;
}

const escapeRe = (text: string) => text.replace(/[.*+?^$()|[\]\\{}]/g, '\\$&');

/** A menu entry by its own text (its accessible name can carry more than the label). */
const entryButton = (page: Page, entry: string) =>
  page.locator(`${NAV} button`).filter({ hasText: new RegExp(`^\\s*${escapeRe(entry)}\\s*$`) }).first();

/** The home page's tiles as label → number, once every label in `labels` has loaded. */
async function tiles(page: Page, labels: string[]): Promise<Record<string, number>> {
  const numbers = page.locator('main p').filter({ hasText: /^\s*\d+\s*$/ });
  const read = async () => Object.fromEntries(await numbers.evaluateAll((els) => els.map((el) => {
    const card = el.parentElement?.parentElement ?? el.parentElement!;
    const value = (el.textContent ?? '').trim();
    return [(card.textContent ?? '').trim().replace(value, '').trim(), Number(value)] as [string, number];
  }))) as Record<string, number>;
  await expect.poll(async () => { const got = await read(); return labels.filter((l) => !(l in got)); }, { message: 'every count tile loads', timeout: 45_000 }).toEqual([]);
  return read();
}

test.describe('Configurator home', () => {
  test('the left menu reaches every section and each entry opens its page @CMS/78', {
    annotation: {
      type: 'description',
      description: `CMS/78: once signed in, the admin can move across the master-data sections from the left menu: Notifications, Tenant Management, Complaint Management, People, System and Advanced.

Steps:
1. Open the Configurator home as the admin.
2. Open every section and sub-group in the menu: each section lists at least one page.
3. Click every page entry: the address changes to that entry's page, the page shows content, and no error page or "not found" shows.`,
    },
    tag: ['@persona:admin', '@area:configurator-manage', '@layer:ui', '@kind:functional'],
  }, async ({ page }) => {
    test.setTimeout(8 * 60_000);
    await page.goto(HOME, { waitUntil: 'domcontentloaded' });
    await expect(page.locator(NAV).getByRole('button', { name: /^Dashboard$/ }).first(), 'the menu renders').toBeVisible({ timeout: 30_000 });

    const sections = await menu(page);
    test.info().annotations.push({ type: 'menu', description: JSON.stringify(sections) });
    const opened: string[] = [];
    const broken: string[] = [];
    for (const section of SECTIONS) {
      const entries = sections[section] ?? [];
      expect.soft(entries.length, `the ${section} section lists its entries`).toBeGreaterThan(0);
      for (const entry of entries) {
        const before = page.url();
        await expandAll(page); // a page change can close a group again
        await entryButton(page, entry).click({ timeout: 10_000 });
        const moved = await page.waitForURL((url) => url.toString() !== before, { timeout: 15_000 }).then(() => true, () => false);
        // Let the new page fetch and render before reading it; some pages keep polling, so cap the wait.
        await page.waitForLoadState('networkidle', { timeout: 5_000 }).catch(() => undefined);
        const main = page.locator('main');
        const shown = await expect(main).toContainText(/\S/, { timeout: 15_000 }).then(() => true, () => false);
        const text = shown ? await main.innerText() : '';
        if (!moved || !shown || /something went wrong|page not found|\b404\b/i.test(text)) {
          broken.push(`${section} › ${entry}: ${!moved ? 'address did not change' : !shown ? 'empty page' : text.slice(0, 80).replace(/\s+/g, ' ')}`);
        } else {
          opened.push(`${section} › ${entry} → ${new URL(page.url()).pathname}`);
        }
      }
    }
    test.info().annotations.push({ type: 'opened', description: opened.join('\n') });
    expect(opened.length, 'the menu opened pages').toBeGreaterThan(SECTIONS.length);
    expect(broken, 'every menu entry opens its page').toEqual([]);
  });

  test('the home page counts equal the records behind them @CMS/86', {
    annotation: {
      type: 'description',
      description: `CMS/86: the Configurator home shows counts that match the actual number of records of each kind.

Steps:
1. Open the Configurator home as the admin and read each count tile.
2. Count the same records through the services: tenants, departments, designations and access roles (active MDMS records); complaint categories (active complaint types in ComplaintHierarchy that carry a department); employees (HRMS); boundaries (every node of every boundary hierarchy, the suite's own PW_ scratch hierarchies left out); complaints (PGR); users (citizen accounts).
3. Each tile equals its count. The Localization Messages tile is not checked: the page doesn't say which locales it counts.`,
    },
    tag: ['@persona:admin', '@area:configurator-manage', '@layer:ui', '@kind:functional'],
  }, async ({ page }) => {
    const auth = loadAuth();
    await page.goto(HOME, { waitUntil: 'domcontentloaded' });
    const labels = ['Tenants', 'Departments', 'Designations', 'Access Roles', 'Complaint Categories', 'Employees', 'Boundaries', 'Complaints', 'Users'];
    const shown = await tiles(page, labels);
    test.info().annotations.push({ type: 'tiles', description: JSON.stringify(shown) });

    const activeMdms = async (schema: string) => (await mdmsSearch(auth, TENANT, schema, { limit: 1000, isActive: true }))
      .filter((r) => (r.data as { active?: boolean }).active !== false).length;
    const hierarchy = (await mdmsSearch(auth, TENANT, 'RAINMAKER-PGR.ComplaintHierarchy', { limit: 1000, isActive: true }))
      .map((r) => r.data as { code: string; department?: string; active?: boolean }).filter((d) => d.active !== false);
    const definitions = (await post<{ BoundaryHierarchy?: Array<{ hierarchyType: string }> }>(auth, '/boundary-service/boundary-hierarchy-definition/_search',
      { BoundaryTypeHierarchySearchCriteria: { tenantId: TENANT, limit: 100, offset: 0 } })).BoundaryHierarchy ?? [];
    let boundaries = 0;
    const perHierarchy: string[] = [];
    // The suite's own boundary specs leave PW_ hierarchies behind (a hierarchy can't be deleted); they aren't the workspace's.
    for (const { hierarchyType } of definitions.filter((d) => !/^PW_/i.test(d.hierarchyType))) {
      const trees = (await post<{ TenantBoundary?: Array<{ boundary?: unknown[] }> }>(auth,
        `/boundary-service/boundary-relationships/_search?tenantId=${encodeURIComponent(TENANT)}&hierarchyType=${encodeURIComponent(hierarchyType)}&includeChildren=true`)).TenantBoundary ?? [];
      const walk = (node: { children?: unknown[] }): number => 1 + (node.children ?? []).reduce<number>((n, c) => n + walk(c as { children?: unknown[] }), 0);
      const nodes = trees.flatMap((t) => t.boundary ?? []).reduce<number>((n, root) => n + walk(root as { children?: unknown[] }), 0);
      perHierarchy.push(`${hierarchyType}=${nodes}`);
      boundaries += nodes;
    }
    test.info().annotations.push({ type: 'boundary hierarchies', description: perHierarchy.join(', ') });
    const citizens = (await post<{ user?: unknown[] }>(auth, '/user/_search', { tenantId: TENANT, roleCodes: ['CITIZEN'], pageSize: 5000, pageNumber: 0 })).user?.length ?? 0;

    const expected: Record<string, number> = {
      Tenants: await activeMdms('tenant.tenants'),
      Departments: await activeMdms('common-masters.Department'),
      Designations: await activeMdms('common-masters.Designation'),
      'Access Roles': await activeMdms('ACCESSCONTROL-ROLES.roles'),
      'Complaint Categories': hierarchy.filter((d) => d.department).length,
      Employees: (await employeeSearch(auth, TENANT, { limit: 1000 })).length,
      Boundaries: boundaries,
      Complaints: await pgrCount(auth, TENANT),
      Users: citizens,
    };
    test.info().annotations.push({ type: 'expected', description: JSON.stringify(expected) });
    for (const [label, count] of Object.entries(expected)) {
      expect.soft(shown[label], `the ${label} tile shows the ${count} records the services hold`).toBe(count);
    }
  });

  test('the home page gives copyable links to the employee and citizen apps @EN2.20/037', {
    annotation: {
      type: 'description',
      description: `EN2.20/037 (the part after onboarding): the Configurator dashboard shows copyable links to the workspace's employee and citizen apps.

Steps:
1. Open the Configurator home as the admin.
2. For the employee app and the citizen app: the page shows the app's address for this workspace, its Open link points there, and Copy puts that address on the clipboard.`,
    },
    tag: ['@persona:admin', '@area:configurator-manage', '@layer:ui', '@kind:functional'],
  }, async ({ page }) => {
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(BASE_URL).origin });
    await page.goto(HOME, { waitUntil: 'domcontentloaded' });
    for (const surface of ['employee', 'citizen'] as const) {
      const address = `${BASE_URL}${surfacePath(surface)}`.replace(/\/$/, '');
      const row = page.locator('main div').filter({ hasText: address }).filter({ has: page.getByRole('button', { name: /^Copy$/ }) }).last();
      await expect(row, `the home page shows the ${surface} app's address`).toBeVisible({ timeout: 30_000 });
      const open = row.getByRole('link', { name: /^Open$/ });
      await expect(open, `the ${surface} app's Open link`).toHaveAttribute('href', new RegExp(`^${address.replace(/[.*+?^$()|[\]\\{}]/g, '\\$&')}/?$`));
      await row.getByRole('button', { name: /^Copy$/ }).click();
      await expect.poll(() => page.evaluate(() => navigator.clipboard.readText()), { message: `Copy puts the ${surface} app's address on the clipboard` })
        .toMatch(new RegExp(`^${address.replace(/[.*+?^$()|[\]\\{}]/g, '\\$&')}/?$`));
    }
  });
});
