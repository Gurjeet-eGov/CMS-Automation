import { tenantSlug } from '../utils/identity-bff';
/**
 * Employee PGR inbox-v2 — SEARCH (TEST-COVERAGE-GAPS #19; search was entirely
 * untested). Drives the top search bar and asserts the row set responds:
 *
 *   • complaint-no  → searching a seeded SRID returns exactly that complaint.
 *   • mobile-no     → searching the seeded citizen's mobile returns it.
 *   • junk          → a well-formed but non-existent SRID returns zero rows.
 *
 * Deployment-portable: the complaint is always seeded as a CITIZEN via
 * seed.ts (PGR's APPLY action is [CITIZEN, CSR] on every deployment — an
 * ADMIN token only got away with filing here because local bootstrap grants
 * ADMIN the CITIZEN role too; bomet's ADMIN has no such luck and 400s), and
 * personas come from getPersona() rather than a hardcoded env username;
 * self-skips when the employee login is unavailable.
 */
import { test, expect, type Page } from '@playwright/test';
import { BASE_URL, TENANT } from '../utils/env';
import { getPersona, serviceCodesFor, type ResolvedPersona } from '../utils/personas';
import { seedComplaintAsCitizen, driveToPendingAtLme } from '../utils/seed';
import { readProvisionedCitizen, freshCitizenMobile } from '../utils/citizen-provision';
import { loginEmployeeBrowser, readInboxRows, showAllInboxRows } from '../utils/employee-ui';

const identityInboxUrl = () => `${BASE_URL}/${tenantSlug()}/digit-ui/employee/pgr/inbox-v2`;
const SEARCH_RE = /pgr-services\/v2\/request\/_search/;

let srid = '';
let phone = '';
let setupSkip = '';

test.beforeAll(async () => {
  // seedComplaintAsCitizen() always files as the ONE citizen provisioned for
  // this run (tests/fixtures/citizen.setup.ts, read via
  // readProvisionedCitizen() — the same fixture read internally by seed.ts's
  // citizen() cache) and doesn't hand the mobile back on the result, so read
  // it off the fixture directly rather than round-tripping a second _search
  // just to recover it.
  const fixture = readProvisionedCitizen();
  if (!fixture) {
    setupSkip = 'no citizen-fixture.json on disk — citizen.setup.ts did not run (needed to know which mobile filed the seed complaint)';
    return;
  }
  phone = fixture.mobile;
  try {
    // Seed a service the inbox VIEWER's department owns. The inbox scopes by
    // department as well as jurisdiction, so the profile's default seed service
    // (chosen for ASSIGN-ability) can be one this viewer is structurally blind
    // to — on bomet the viewer is an ENV GRO while the default is
    // RudeBehavior/WATER_ENV, so searching the seeded SRID or the citizen's
    // mobile returned nothing even though the complaint existed.
    const employee = await getPersona('inbox-viewer');
    const visible = serviceCodesFor(employee);
    if (!visible.length) {
      setupSkip = `inbox viewer ${employee.username} holds no department that owns a complaint type (departments: ${employee.departments.join('|') || 'none'})`;
      return;
    }
    const created = await seedComplaintAsCitizen({
      serviceCode: visible[0],
      description: `inbox-search seed ${new Date().toISOString()}`,
    });
    srid = created.srid;

    // ...and ASSIGN it to the viewer, because inbox-v2 defaults to
    // "assigned to me" (inboxConfigPGR.js defaultValues.assignee =
    // ASSIGNED_TO_ME) and hands that straight to pgr-services as
    // `assignee=<self uuid>`. A freshly filed complaint sits at
    // PENDINGFORASSIGNMENT with nobody on it, so it is invisible to its own
    // viewer no matter which department or locality it carries — the search
    // returned 0 rows on bomet for exactly this reason. Assigning also parks
    // it at PENDINGATLME, which is in the inbox's status set.
    //
    // Not clicking "Assigned to all" instead: that radio is configured but
    // does not render on every build (bomet shows no such control), so there
    // is no UI escape from the default to rely on. Owning the assignment is
    // the only thing true on both deployments.
    await driveToPendingAtLme(srid, employee.uuid);
  } catch (err: any) {
    setupSkip = `seed failed: ${err?.message?.slice(0, 200)}`;
  }
});

async function openInbox(page: Page): Promise<void> {
  const employee = await getPersona('inbox-viewer');
  const ok = await loginEmployeeBrowser(page, employee.username, employee.password);
  test.skip(!ok, `employee ${employee.username} login failed`);
  await Promise.all([
    page.waitForResponse((r) => SEARCH_RE.test(r.url()) && r.request().method() === 'POST', { timeout: 30_000 }).catch(() => null),
    page.goto(identityInboxUrl(), { waitUntil: 'domcontentloaded', timeout: 30_000 }),
  ]);
  // The inbox opens on "My Complaints", which is honestly empty (no table at all)
  // for a viewer nobody assigned anything to: widen to "All Complaints" first.
  await showAllInboxRows(page);
  await page.locator('[role="row"]').first().waitFor({ state: 'visible', timeout: 20_000 });
  await page.waitForTimeout(1_500);
}

async function runSearch(page: Page): Promise<void> {
  await Promise.all([
    page.waitForResponse((r) => SEARCH_RE.test(r.url()) && r.request().method() === 'POST', { timeout: 20_000 }),
    page.getByRole('button', { name: /^Search$/i }).first().click(),
  ]);
  await page.waitForTimeout(2_000);
}

test.describe('employee inbox-v2 — search', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('search by complaint number returns exactly that complaint @p1', { tag: ['@persona:employee'] }, async ({ page }) => {
    test.skip(!!setupSkip, setupSkip);
    await openInbox(page);

    await page.locator('input[name="complaintNumber"]').fill(srid);
    await runSearch(page);
    const rows = await readInboxRows(page);
    expect(rows.length, 'exactly one row for a unique SRID').toBe(1);
    expect(rows[0].srid).toBe(srid);
  });

  test('search by mobile number returns the matching complaint @p1', { tag: ['@persona:employee'] }, async ({ page }) => {
    test.skip(!!setupSkip, setupSkip);
    await openInbox(page);
    // Widen to "All Complaints" BEFORE searching: switching tabs re-issues the
    // tab's own default query and silently drops an in-flight search filter, so
    // the later showAllInboxRows call (which now tab-switches too) must find the
    // tab already widened and only enlarge the page size.
    await showAllInboxRows(page);

    await page.locator('input[name="mobileNumber"]').fill(phone);
    await runSearch(page);
    // Unlike the SRID search above, a mobile matches EVERY complaint that
    // citizen ever filed — and the suite shares one citizen fixture, so this is
    // dozens of rows by the time this spec runs. The inbox pages at 10 sorted by
    // `sla ASC`, so the seeded complaint is usually not on page 1. Render the
    // whole result set before asserting it is present; without this the test
    // fails on where the row happens to sit rather than on whether the mobile
    // filter works. (Verified server-side: _search with this mobileNumber
    // returns only that citizen's complaints, and none for an unknown number.)
    await showAllInboxRows(page);
    const rows = await readInboxRows(page);
    expect(rows.length, 'mobile search returns ≥1 row').toBeGreaterThan(0);
    expect(rows.some((r) => r.srid === srid), 'the seeded complaint is among the mobile matches').toBeTruthy();
  });

  test('search for a well-formed but non-existent complaint number returns nothing @p1', { tag: ['@persona:employee'] }, async ({ page }) => {
    test.skip(!!setupSkip, setupSkip);
    await openInbox(page);

    // Matches the field's PG-PGR-YYYY-MM-DD-###### pattern but cannot exist.
    await page.locator('input[name="complaintNumber"]').fill('PG-PGR-2099-01-01-999999');
    await runSearch(page);
    const rows = await readInboxRows(page);
    expect(rows.length, 'no rows for a non-existent complaint number').toBe(0);
  });
});

// ── CMS sheet cases (2.20): search, tabs, paging and the owner/SLA columns ────

/** Every data row's cells, keyed by its complaint number. */
async function readInboxCells(page: Page): Promise<{ srid: string; cells: string[] }[]> {
  await page.waitForTimeout(1_000);
  return page.locator('[role="row"]').evaluateAll((rows) => {
    const out: { srid: string; cells: string[] }[] = [];
    for (const r of rows) {
      const cells = Array.from(r.querySelectorAll('[role="cell"], [role="gridcell"]')).map((c) => ((c as HTMLElement).innerText || '').replace(/\s+/g, ' ').trim());
      const m = /\S+-PGR-\d{4}-\d{2}-\d{2}-\d+/.exec(cells[0] || '');
      if (m && cells.length >= 5) out.push({ srid: m[0], cells });
    }
    return out;
  });
}

/** Click and wait for the inbox search it triggers; returns its decoded URL ('' if none came). */
async function clickAndSearch(page: Page, click: () => Promise<unknown>): Promise<string> {
  const [resp] = await Promise.all([
    page.waitForResponse((r) => SEARCH_RE.test(r.url()) && r.request().method() === 'POST', { timeout: 20_000 }).catch(() => null),
    click(),
  ]);
  await page.waitForTimeout(1_500);
  return resp ? decodeURIComponent(resp.url()) : '';
}

/** "1-10 of 168" from the pager. */
async function pagerRange(page: Page): Promise<{ from: number; to: number; total: number }> {
  const text = (await page.locator('.rdt_Pagination').first().innerText()).replace(/\s+/g, ' ');
  const m = /(\d+)\s*-\s*(\d+)\s*of\s*(\d+)/i.exec(text);
  expect(m, `the pager must show a "from-to of total" range (saw "${text}")`).toBeTruthy();
  return { from: Number(m![1]), to: Number(m![2]), total: Number(m![3]) };
}

async function setRowsPerPage(page: Page, n: number): Promise<string> {
  return clickAndSearch(page, () => page.locator('.rdt_Pagination select').first().selectOption(String(n)));
}

/** slaHours of a complaint type, from MDMS (ComplaintHierarchy leaf rows carry it). */
async function slaHoursOf(token: string, serviceCode: string): Promise<number | undefined> {
  const j: any = await fetch(`${BASE_URL}/mdms-v2/v2/_search`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ RequestInfo: { apiId: 'Rainmaker', authToken: token }, MdmsCriteria: { tenantId: TENANT, schemaCode: 'RAINMAKER-PGR.ComplaintHierarchy', limit: 500 } }),
  }).then((r) => r.json());
  const row = (j?.mdms ?? []).find((m: any) => m?.data?.code === serviceCode);
  const h = Number(row?.data?.slaHours);
  return Number.isFinite(h) && h > 0 ? h : undefined;
}

async function serviceAs(who: ResolvedPersona, id: string): Promise<any> {
  const j: any = await fetch(`${BASE_URL}/pgr-services/v2/request/_search?tenantId=${encodeURIComponent(TENANT)}&serviceRequestId=${encodeURIComponent(id)}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${who.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ RequestInfo: { apiId: 'Rainmaker', authToken: who.token, userInfo: who.userInfo } }),
  }).then((r) => r.json());
  return j?.ServiceWrappers?.[0]?.service;
}

/** A complaint of a type the viewer's department owns, assigned to `assignee`. */
async function seedAssignedTo(viewer: ResolvedPersona, assignee: ResolvedPersona, label: string): Promise<string> {
  const visible = serviceCodesFor(viewer);
  const created = await seedComplaintAsCitizen({ serviceCode: visible[0], description: `${label} ${new Date().toISOString()}` });
  await driveToPendingAtLme(created.srid, assignee.uuid);
  return created.srid;
}

test.describe('employee inbox-v2 — CMS sheet cases', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('clearing the search brings back the unsearched list @CMS/07', {
    annotation: {
      type: 'description',
      description: `CMS/07: the employee can clear a search from the inbox, which returns the inbox to its unsearched list.

Steps:
1. Open the inbox on All Complaints (positive control: more than one row).
2. Search the seeded complaint number; assert exactly that complaint shows.
3. Click Clear; assert the complaint-number box is empty, the search sent after Clear does not carry the complaint number, and more than one row shows again.`,
    },
    tag: ['@area:pgr', '@kind:functional', '@layer:ui', '@persona:employee'],
  }, async ({ page }) => {
    test.skip(!!setupSkip, setupSkip);
    await openInbox(page);
    expect((await readInboxRows(page)).length, 'the unsearched list has more than one row (positive control)').toBeGreaterThan(1);

    await page.locator('input[name="complaintNumber"]').fill(srid);
    await runSearch(page);
    expect((await readInboxRows(page)).map((r) => r.srid), 'the search shows only the searched complaint').toEqual([srid]);

    const url = await clickAndSearch(page, () => page.getByRole('button', { name: /^Clear$/i }).first().click());
    await expect(page.locator('input[name="complaintNumber"]'), 'Clear empties the complaint-number box').toHaveValue('');
    if (url) expect(url, 'the search sent after Clear carries no complaint number').not.toContain(srid);
    expect((await readInboxRows(page)).length, 'after Clear the inbox lists more than the searched complaint').toBeGreaterThan(1);
  });

  test('searching a mobile number with no complaints returns nothing @CMS/06', {
    annotation: {
      type: 'description',
      description: `CMS/06: the employee searches the inbox by mobile number; a valid number that filed no complaint returns no rows.

Steps:
1. Open the inbox on All Complaints (positive control: rows show before searching).
2. Generate a valid mobile number for this deployment that no citizen in this run used.
3. Search by it; assert the search request carries that mobile number and no rows show.`,
    },
    tag: ['@area:pgr', '@kind:edge-case', '@layer:ui', '@persona:employee'],
  }, async ({ page }) => {
    test.skip(!!setupSkip, setupSkip);
    await openInbox(page);
    expect((await readInboxRows(page)).length, 'rows show before searching (positive control)').toBeGreaterThan(0);
    const unknown = await freshCitizenMobile();
    test.skip(unknown === phone, 'the generated number matched the run citizen; re-run');
    await page.locator('input[name="mobileNumber"]').fill(unknown);
    const url = await clickAndSearch(page, () => page.getByRole('button', { name: /^Search$/i }).first().click());
    expect(url, 'the search request carries the mobile number').toContain(unknown);
    expect((await readInboxRows(page)).length, 'no rows for a mobile number that filed nothing').toBe(0);
  });

  test('My Complaints lists only complaints assigned to me; All Complaints lists the others too @CMS/10', {
    annotation: {
      type: 'description',
      description: `CMS/10: the inbox's assignee choice (My Complaints = assigned to me, All Complaints = everything the role may see) lists the right records.

Steps:
1. Seed two complaints through the API in a type the viewer's department owns: one assigned to the viewer (beforeAll), one assigned to the LME (a different employee).
2. Open the inbox and switch to My Complaints; assert the search sent carries the viewer as assignee and every row's Current Owner is the viewer.
3. On My Complaints (50 rows per page), assert the list holds the viewer's complaint and not the LME's.
4. Switch to All Complaints; assert the search carries no assignee and that searching the LME's complaint now finds it.`,
    },
    tag: ['@area:pgr', '@kind:functional', '@layer:ui', '@persona:employee'],
  }, async ({ page }) => {
    test.skip(!!setupSkip, setupSkip);
    test.setTimeout(240_000);
    const viewer = await getPersona('inbox-viewer');
    const lme = await getPersona('lme');
    test.skip(lme.uuid === viewer.uuid, `the LME and the inbox viewer are the same login on ${TENANT}; need two employees`);
    let others: string;
    try {
      others = await seedAssignedTo(viewer, lme, 'inbox-tabs other');
    } catch (err: any) {
      test.skip(true, `could not seed a complaint assigned to the LME on ${TENANT}: ${err?.message?.slice(0, 200)}`);
      return;
    }

    await openInbox(page);
    const myTab = page.getByRole('tab', { name: /My Complaints|PGR_INBOX_TAB_MY/i }).first();
    const myUrl = await clickAndSearch(page, () => myTab.click());
    await expect(myTab).toHaveAttribute('aria-selected', 'true');
    expect(myUrl, 'My Complaints searches for complaints assigned to the viewer').toContain(`assignee=${viewer.uuid}`);
    await setRowsPerPage(page, 50);
    const range = await pagerRange(page);
    test.skip(range.total > 50, `the viewer has ${range.total} complaints assigned on ${TENANT}; this check reads one page of 50`);
    const mine = await readInboxCells(page);
    expect(mine.length, 'My Complaints lists the viewer\'s complaints (one was seeded)').toBeGreaterThan(0);
    const viewerName = String(viewer.userInfo.name ?? '').normalize('NFC');
    expect(mine.filter((r) => r.cells[3].normalize('NFC') !== viewerName).map((r) => r.srid), 'every My Complaints row is owned by the viewer').toEqual([]);
    expect(mine.map((r) => r.srid), 'My Complaints lists the complaint assigned to the viewer').toContain(srid);
    expect(mine.map((r) => r.srid), 'My Complaints does not list the complaint assigned to someone else').not.toContain(others);

    const allTab = page.getByRole('tab', { name: /All Complaints|PGR_INBOX_TAB_ALL/i }).first();
    const allUrl = await clickAndSearch(page, () => allTab.click());
    expect(allUrl, 'All Complaints searches without an assignee').not.toContain('assignee=');
    await page.locator('input[name="complaintNumber"]').fill(others);
    await runSearch(page);
    expect((await readInboxRows(page)).map((r) => r.srid), 'All Complaints finds the complaint assigned to someone else').toEqual([others]);
  });

  test('the pager moves between pages and changes the page size @CMS/11', {
    annotation: {
      type: 'description',
      description: `CMS/11: the employee can move across inbox pages and change how many rows a page shows.

Steps:
1. Open the inbox on All Complaints and set 10 rows per page; read the pager's "from-to of total". If the total is 20 or fewer, seed complaints through the API until it is over 20, and reload.
2. Click Next page; assert the search asks for offset 10, the pager reads 11-20, and the rows differ from page 1.
3. Click Previous page; assert the pager reads 1-10 again.
4. Set 20 rows per page; assert the search asks for limit 20, 20 rows show and the pager reads 1-20.`,
    },
    tag: ['@area:pgr', '@kind:functional', '@layer:ui', '@persona:employee'],
  }, async ({ page }) => {
    test.skip(!!setupSkip, setupSkip);
    test.setTimeout(240_000);
    await openInbox(page);
    await setRowsPerPage(page, 10);
    let range = await pagerRange(page);
    if (range.total <= 20) {
      const viewer = await getPersona('inbox-viewer');
      for (let i = range.total; i <= 20; i++) await seedComplaintAsCitizen({ serviceCode: serviceCodesFor(viewer)[0], description: `inbox paging seed ${i}` });
      await openInbox(page);
      await setRowsPerPage(page, 10);
      range = await pagerRange(page);
    }
    expect(range.from, 'page 1 starts at 1').toBe(1);
    expect(range.to, 'page 1 ends at 10').toBe(10);
    const page1 = (await readInboxRows(page)).map((r) => r.srid);
    expect(page1.length).toBe(10);

    const nextUrl = await clickAndSearch(page, () => page.locator('#pagination-next-page').click());
    expect(nextUrl, 'Next page asks for the second page').toContain('offset=10');
    expect(await pagerRange(page)).toMatchObject({ from: 11, to: 20, total: range.total });
    const page2 = (await readInboxRows(page)).map((r) => r.srid);
    expect(page2.length).toBeGreaterThan(0);
    expect(page2.filter((x) => page1.includes(x)), 'page 2 shows different complaints from page 1').toEqual([]);

    await clickAndSearch(page, () => page.locator('#pagination-previous-page').click());
    expect(await pagerRange(page)).toMatchObject({ from: 1, to: 10 });

    const sizeUrl = await setRowsPerPage(page, 20);
    expect(sizeUrl, '20 rows per page asks for 20').toContain('limit=20');
    expect((await readInboxRows(page)).length, '20 rows show').toBe(20);
    expect(await pagerRange(page)).toMatchObject({ from: 1, to: 20 });
  });

  test('a newly assigned complaint shows its owner and its complaint type\'s SLA days @CMS/42 @CMS/66', {
    annotation: {
      type: 'description',
      description: `CMS/42: each inbox row shows the complaint's locality, status, current owner and SLA days. CMS/66: SLA days remaining are counted from the complaint type's SLA.

Steps:
1. Seed a complaint through the API in a type the viewer's department owns and assign it to the LME.
2. Read the type's SLA hours from MDMS and the complaint's created time from PGR.
3. Open the inbox on All Complaints and search the complaint.
4. Assert the row's Locality and Current Status are filled, its Current Owner is the LME, and its SLA days equal the type's SLA in days less the time since filing (rounded either way).`,
    },
    tag: ['@area:pgr', '@kind:functional', '@layer:ui', '@persona:employee'],
  }, async ({ page }) => {
    test.skip(!!setupSkip, setupSkip);
    test.setTimeout(180_000);
    const viewer = await getPersona('inbox-viewer');
    const lme = await getPersona('lme');
    let id: string;
    try {
      id = await seedAssignedTo(viewer, lme, 'inbox owner-sla');
    } catch (err: any) {
      test.skip(true, `could not seed and assign a complaint on ${TENANT}: ${err?.message?.slice(0, 200)}`);
      return;
    }
    const service = await serviceAs(viewer, id);
    const slaHours = await slaHoursOf(viewer.token, service?.serviceCode);
    expect(slaHours, `MDMS must give SLA hours for ${service?.serviceCode}`).toBeTruthy();

    await openInbox(page);
    await page.locator('input[name="complaintNumber"]').fill(id);
    await runSearch(page);
    const rows = await readInboxCells(page);
    expect(rows.map((r) => r.srid), 'the search shows the complaint').toEqual([id]);
    const [, locality, status, owner, sla] = rows[0].cells;
    expect(locality.length, 'Locality is filled').toBeGreaterThan(0);
    expect(status.length, 'Current Status is filled').toBeGreaterThan(0);
    expect(owner.normalize('NFC'), 'Current Owner is the LME the complaint was assigned to').toBe(String(lme.userInfo.name ?? '').normalize('NFC'));
    const remaining = (slaHours! * 3_600_000 - (Date.now() - Number(service.auditDetails.createdTime))) / 86_400_000;
    expect([Math.floor(remaining), Math.ceil(remaining)], `SLA days must be the type's ${slaHours} h less the time since filing (${remaining.toFixed(2)} days)`).toContain(Number(sla));
  });
});
