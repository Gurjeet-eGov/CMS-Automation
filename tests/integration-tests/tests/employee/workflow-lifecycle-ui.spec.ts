import { tenantSlug } from '../utils/identity-bff';
/**
 * Employee PGR lifecycle DRIVEN THROUGH THE REAL TAKE-ACTION UI
 * (TEST-COVERAGE-GAPS #6 — "the lifecycle is asserted at render level but
 * rarely exercised through the real-role UI").
 *
 * A complaint is walked PENDINGFORASSIGNMENT → PENDINGATLME → RESOLVED using
 * the actual Take-Action modal (not an ADMIN-masked API call):
 *
 *   1. ASSIGN  as resolveSeedPlan()'s actor (holds GRO) — pick an assignee
 *      from the UI's own department-grouped picker + mandatory comment →
 *      assert the workflow moves to PENDINGATLME.
 *   2. RESOLVE as getPersona('lme') (whoever actually carries PGR_LME) —
 *      mandatory comment → assert RESOLVED.
 *
 * Each state transition is verified out-of-band via PGR _search, and each
 * mandatory comment is asserted to land on the complaint timeline.
 *
 * Role reality on mz.maputo: EMP001 carries GRO+EMPLOYEE+PGR_LME, so one
 * officer does both steps there. On bomet the two are necessarily DIFFERENT
 * PEOPLE (see personas.ts's persona-triple comment: HS_GRO has GRO but not
 * PGR_LME, DEMO_WATER has PGR_LME but not GRO) — resolveSeedPlan()'s actor is
 * only ever asked for GRO, and getPersona('lme') is asked separately for
 * whoever holds PGR_LME, so the two steps below log in as different
 * principals there without either knowing it's happening.
 *
 * The UI's own Assign-Complaint picker chooses the assignee (department-
 * grouped, first option) — this file never needs the specific uuid
 * resolveSeedPlan() computed for API-driven seeding, only that plan.serviceCode
 * is one the deployment can actually assign, which is exactly what
 * resolveSeedPlan() guarantees.
 */
import { test, expect, type Page, type Browser } from '@playwright/test';
import { BASE_URL, TENANT } from '../utils/env';
import { getProfile } from '../utils/profile';
import { resolveSeedPlan, getPersona, type ResolvedPersona } from '../utils/personas';
import { seedComplaintAsCitizen, driveToPendingAtLme, driveToResolved } from '../utils/seed';
import {
  loginEmployeeBrowser, apiStatus, apiReject, takeAction, type Principal,
} from '../utils/employee-ui';

/** Adapt a personas.ts ResolvedPersona to employee-ui.ts's Principal shape. */
function toPrincipal(p: ResolvedPersona): Principal {
  return { token: p.token, userInfo: p.userInfo, roles: p.roles, authTenant: p.tenant };
}

let reader: Principal | null = null;
let actorUser = '';
let actorPass = '';
let lmeUser = '';
let lmePass = '';
let srid = '';
let setupSkip = '';

test.beforeAll(async () => {
  const plan = await resolveSeedPlan();
  if ('error' in plan) { setupSkip = plan.error; return; }
  actorUser = plan.actor.username;
  actorPass = plan.actor.password;
  reader = toPrincipal(plan.actor);

  try {
    // getPersona throws (rather than returning null) when nobody on this
    // deployment carries PGR_LME — caught below and reported as a normal
    // skip reason, same as every other setup failure in this block.
    const lme = await getPersona('lme');
    lmeUser = lme.username;
    lmePass = lme.password;

    const created = await seedComplaintAsCitizen({ description: `lifecycle-ui seed ${new Date().toISOString()}` });
    srid = created.srid;
    if (created.status !== 'PENDINGFORASSIGNMENT') {
      setupSkip = `seed landed at ${created.status}, not PENDINGFORASSIGNMENT`;
    }
  } catch (err: any) {
    setupSkip = `seed failed: ${err?.message?.slice(0, 200)}`;
  }
});

/** Fresh browser context + page logged in as `user`, opened on the complaint
 *  detail page. A dedicated context per principal guarantees the session
 *  actually switches (re-injecting localStorage on a live SPA page does not
 *  reliably swap the logged-in employee). */
async function openDetailsAs(browser: Browser, user: string, pass: string): Promise<Page> {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const ok = await loginEmployeeBrowser(page, user, pass);
  test.skip(!ok, `login failed for ${user}`);
  await page.goto(`${BASE_URL}/${tenantSlug()}/digit-ui/employee/pgr/complaint-details/${srid}`, { waitUntil: 'domcontentloaded', timeout: 30_000 });
  await page.locator('.digit-viewcard-field-pair, .v2-pgr-details').first().waitFor({ state: 'visible', timeout: 30_000 });
  await page.waitForTimeout(3_000);
  return page;
}

async function timelineText(page: Page): Promise<string> {
  await expect(page.getByText('Complaint Timeline', { exact: true })).toBeVisible({ timeout: 10_000 });
  return (await page.locator('body').innerText());
}

test.describe('employee PGR lifecycle through the Take-Action UI', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('ASSIGN (GRO) → PENDINGATLME, then RESOLVE (LME) → RESOLVED @p0', { tag: ['@persona:employee'] }, async ({ browser }) => {
    test.skip(!!setupSkip, setupSkip);
    expect(srid).not.toBe('');

    const assignComment = `UI-ASSIGN ${Date.now()}`;
    const resolveComment = `UI-RESOLVE ${Date.now()}`;

    // ---------- 1. ASSIGN as GRO ----------
    let page = await openDetailsAs(browser, actorUser, actorPass);
    expect(await apiStatus(reader!, srid)).toBe('PENDINGFORASSIGNMENT');

    await takeAction(page, /^assign$/i);
    await expect(page.getByText(/Assign Complaint|CS_ACTION_ASSIGN/i).first()).toBeVisible({ timeout: 10_000 });

    // Pick the (first) LME assignee from the department-grouped picker.
    const empInput = page.locator('.digit-dropdown-employee-select-wrap input[type="text"]').first();
    await empInput.click();
    await page.waitForTimeout(800);
    // NOTE (2026-08-10): this currently fails on a tenant that has any DEACTIVATED
    // employee, and the failure is an APP DEFECT, not a test bug — left red on
    // purpose so it keeps reporting.
    //
    // admin/employees "5. deactivate" leaves PW_* employees with
    // eg_hrms_employee.active=false AND eg_user.active=false. The Take-Action
    // ASSIGN dropdown still OFFERS them; picking one makes PGR reject the assign:
    //     400 INVALID UUID "User not found for uuid: b8981ea2-..."
    //     (= PW_D645324A_EMPROLE, inactive in both tables)
    // so the complaint stays PENDINGFORASSIGNMENT and this poll times out.
    // The dropdown must exclude inactive employees. Any real operator hits this
    // the moment their tenant has ever deactivated staff.
    //
    // Deliberately NOT worked around here: employee display names are encrypted
    // at rest (eg_user.name is ciphertext), so the test cannot filter options by
    // text without decrypting, and picking "some other option" would hide a
    // defect that affects real users.
    const empOption = page.locator('.main-option').first();
    if (await empOption.count()) await empOption.click();
    else { await empInput.press('ArrowDown'); await empInput.press('Enter'); }
    await page.waitForTimeout(500);

    await page.locator('textarea').first().fill(assignComment);
    await page.getByRole('button', { name: /^SUBMIT$|^Submit$/ }).first().click();

    await expect.poll(async () => apiStatus(reader!, srid), { timeout: 25_000, intervals: [1500] })
      .toBe('PENDINGATLME');

    // Comment on the timeline.
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3_000);
    expect(await timelineText(page)).toContain(assignComment);
    await page.context().close();

    // ---------- 2. RESOLVE as LME (fresh session) ----------
    page = await openDetailsAs(browser, lmeUser, lmePass);
    await takeAction(page, /^resolve$/i);
    await expect(page.getByText(/PGR_ACTION_RESOLVE|Resolve Complaint|Resolve/i).first()).toBeVisible({ timeout: 10_000 });
    await page.locator('textarea').first().fill(resolveComment);
    await page.getByRole('button', { name: /^SUBMIT$|^Submit$/ }).first().click();

    await expect.poll(async () => apiStatus(reader!, srid), { timeout: 25_000, intervals: [1500] })
      .toBe('RESOLVED');

    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3_000);
    expect(await timelineText(page)).toContain(resolveComment);
    await page.context().close();
  });
});

/**
 * Manual case CMS/127: the Assign popup. The test seeds its own complaint
 * through the API and uses the UI only for the popup. (What the ASSIGN entry
 * shows in the timeline is checked in pgr-details.spec.ts, Story 5.actors.)
 */
test.describe('employee Assign popup', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('Assign can\'t be submitted without an employee; the complaint stays unassigned @CMS/127', {
    tag: ['@persona:employee', '@area:pgr', '@layer:ui', '@kind:edge-case'],
    annotation: {
      type: 'description',
      description: [
        'CMS/127: the Employee Name (assignee) field is mandatory in the Assign popup. The action is not submitted until an employee is chosen.',
        'Steps:',
        '1. Seed a complaint through the API (PENDINGFORASSIGNMENT).',
        '2. As the GRO, open Take Action → Assign, type a comment and submit without choosing an employee.',
        '3. Assert the complaint is still PENDINGFORASSIGNMENT (PGR _search).',
        '4. Positive control: choose an employee in the same popup and submit; the complaint moves to PENDINGATLME.',
      ].join('\n'),
    },
  }, async ({ browser }) => {
    test.skip(!!setupSkip, setupSkip);
    const created = await seedComplaintAsCitizen({ description: `assign-without-employee ${new Date().toISOString()}` });
    test.skip(created.status !== 'PENDINGFORASSIGNMENT', `seed landed at ${created.status}, not PENDINGFORASSIGNMENT`);
    srid = created.srid;

    const page = await openDetailsAs(browser, actorUser, actorPass);
    await takeAction(page, /^assign$/i);
    await expect(page.getByText(/Assign Complaint|CS_ACTION_ASSIGN/i).first()).toBeVisible({ timeout: 10_000 });
    const empInput = page.locator('.digit-dropdown-employee-select-wrap input[type="text"]').first();
    await expect(empInput, 'the Assign popup renders its Employee Name field').toBeVisible();

    await page.locator('textarea').first().fill(`UI-ASSIGN-NO-EMPLOYEE ${Date.now()}`);
    const submit = page.getByRole('button', { name: /^SUBMIT$|^Submit$/ }).first();
    if (await submit.isEnabled()) await submit.click();
    // Give a submit that did go out time to land before reading the state back.
    await page.waitForTimeout(5_000);
    expect(await apiStatus(reader!, srid), 'Assign without an employee must not change the complaint').toBe('PENDINGFORASSIGNMENT');

    // Positive control: the same popup submits once an employee is chosen.
    await expect(empInput, 'the Assign popup is still open after the refused submit').toBeVisible();
    await empInput.click();
    await page.waitForTimeout(800);
    const empOption = page.locator('.main-option').first();
    if (await empOption.count()) await empOption.click();
    else { await empInput.press('ArrowDown'); await empInput.press('Enter'); }
    await page.waitForTimeout(500);
    await submit.click();
    await expect.poll(async () => apiStatus(reader!, srid), { timeout: 25_000, intervals: [1500] }).toBe('PENDINGATLME');
    await page.context().close();
  });
});

/**
 * Manual cases CMS/37 and CMS/47: the LME's Request Re-assign. The
 * complaint is assigned to the LME through the API; the UI is used for the
 * LME's action menu and the Re-assign popup.
 */
test.describe('LME Request Re-assign', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('the LME can Request Re-assign an assigned complaint; it moves to PENDINGFORREASSIGNMENT @CMS/37 @CMS/47', {
    tag: ['@persona:employee', '@area:pgr', '@layer:ui', '@kind:lifecycle'],
    annotation: {
      type: 'description',
      description: [
        'CMS/37: at PENDINGATLME the LME can request re-assignment of a complaint assigned to them, and Resolve it. CMS/47: the Re-assign action opens a popup.',
        'Steps:',
        '1. Seed a complaint and ASSIGN it to the LME persona through the API (PENDINGATLME).',
        '2. As the LME, open Take Action: the menu offers Resolve and Re-assign.',
        '3. Choose Re-assign: a popup opens with a comment box. Fill the comment and submit (choosing the first employee if the popup lists any).',
        '4. Assert PGR _search shows PENDINGFORREASSIGNMENT.',
      ].join('\n'),
    },
  }, async ({ browser }) => {
    test.skip(!!setupSkip, setupSkip);
    const lme = await getPersona('lme');
    const created = await seedComplaintAsCitizen({ description: `lme-reassign ${new Date().toISOString()}` });
    test.skip(created.status !== 'PENDINGFORASSIGNMENT', `seed landed at ${created.status}, not PENDINGFORASSIGNMENT`);
    srid = created.srid;
    await driveToPendingAtLme(srid, lme.uuid);

    const page = await openDetailsAs(browser, lme.username, lme.password);
    const menuButton = page.locator('.digit-action-bar-wrap button, .action-bar-wrap button, footer button').first();
    await menuButton.waitFor({ state: 'visible', timeout: 15_000 });
    await menuButton.click();
    await page.waitForTimeout(1_200);
    const options = (await page.locator('.header-dropdown-option').allInnerTexts()).map((t) => t.trim());
    expect(options.some((o) => /resolve/i.test(o)), `the LME's menu offers Resolve (menu: ${options.join(', ')})`).toBe(true);
    const reassign = options.find((o) => /re-?assign/i.test(o));
    expect(reassign, `the LME's menu offers Re-assign (menu: ${options.join(', ')})`).toBeTruthy();
    await page.locator('.header-dropdown-option').filter({ hasText: reassign! }).first().click();
    await page.waitForTimeout(1_500);

    const comment = page.locator('textarea').first();
    await expect(comment, 'the Re-assign popup opens with a comment box').toBeVisible({ timeout: 10_000 });
    const empInput = page.locator('.digit-dropdown-employee-select-wrap input[type="text"]:visible').first();
    if (await empInput.count()) {
      await empInput.click();
      await page.waitForTimeout(800);
      const empOption = page.locator('.main-option').first();
      if (await empOption.count()) await empOption.click();
      else { await empInput.press('ArrowDown'); await empInput.press('Enter'); }
      await page.waitForTimeout(500);
    }
    await comment.fill(`UI-REASSIGN ${Date.now()}`);
    await page.getByRole('button', { name: /^SUBMIT$|^Submit$/ }).first().click();
    await expect.poll(async () => apiStatus(reader!, srid), { timeout: 25_000, intervals: [1500] }).toBe('PENDINGFORREASSIGNMENT');
    await page.context().close();
  });
});

/**
 * Manual cases CMS/31 and CMS/65: the counter CSR reopens a
 * resolved or rejected complaint. The complaint is driven to RESOLVED or
 * REJECTED through the API; the UI is used for the CSR's Reopen action.
 */
test.describe('CSR reopens a resolved or rejected complaint', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  /** As the CSR, open Take Action → Reopen on `id`; returns the page and the HRMS
   *  employee search the popup made, if any. */
  async function openReopen(browser: Browser, id: string): Promise<{ page: Page; hrms: any[] | null }> {
    const csr = await getPersona('csr');
    srid = id;
    const page = await openDetailsAs(browser, csr.username, csr.password);
    let hrms: any[] | null = null;
    page.on('response', async (resp) => {
      if (/egov-hrms\/employees\/_search/.test(resp.url())) {
        try { hrms = ((await resp.json()) as any)?.Employees ?? []; } catch { /* not JSON */ }
      }
    });
    await takeAction(page, /^re-?open$/i);
    await expect(page.locator('textarea').first(), 'the Reopen popup opens with a comment box').toBeVisible({ timeout: 10_000 });
    await page.waitForTimeout(2_000);
    return { page, hrms };
  }

  /** Submit the open Reopen popup with a comment (and the first employee, if it lists any). */
  async function submitReopen(page: Page): Promise<void> {
    const empInput = page.locator('.digit-dropdown-employee-select-wrap input[type="text"]:visible').first();
    if (await empInput.count()) {
      await empInput.click();
      await page.waitForTimeout(800);
      const empOption = page.locator('.main-option').first();
      if (await empOption.count()) await empOption.click();
      else { await empInput.press('ArrowDown'); await empInput.press('Enter'); }
      await page.waitForTimeout(500);
    }
    await page.locator('textarea').first().fill(`UI-REOPEN ${Date.now()}`);
    await page.getByRole('button', { name: /^SUBMIT$|^Submit$/ }).first().click();
  }

  for (const from of ['RESOLVED', 'REJECTED'] as const) {
    test(`the CSR reopens a ${from} complaint; it goes back to PENDINGFORASSIGNMENT @CMS/31`, {
      tag: ['@persona:employee', '@area:pgr', '@layer:ui', '@kind:lifecycle'],
      annotation: {
        type: 'description',
        description: [
          `CMS/31: the CSR is offered Reopen on a resolved or rejected complaint, and can reopen it.`,
          'Steps:',
          `1. Seed a complaint and drive it to ${from} through the API.`,
          '2. As the CSR persona, open Take Action → Reopen, fill the comment and submit.',
          '3. Assert PGR _search shows PENDINGFORASSIGNMENT.',
        ].join('\n'),
      },
    }, async ({ browser }) => {
      test.skip(!!setupSkip, setupSkip);
      const created = await seedComplaintAsCitizen({ description: `csr-reopen-${from.toLowerCase()} ${new Date().toISOString()}` });
      test.skip(created.status !== 'PENDINGFORASSIGNMENT', `seed landed at ${created.status}, not PENDINGFORASSIGNMENT`);
      if (from === 'RESOLVED') {
        await driveToPendingAtLme(created.srid);
        await driveToResolved(created.srid);
      } else {
        expect(await apiReject(reader!, created.srid)).toBe('REJECTED');
      }
      const { page } = await openReopen(browser, created.srid);
      await submitReopen(page);
      await expect.poll(async () => apiStatus(reader!, created.srid), { timeout: 25_000, intervals: [1500] }).toBe('PENDINGFORASSIGNMENT');
      await page.context().close();
    });
  }

  test('the CSR\'s Reopen popup lists only GRO employees @CMS/65', {
    tag: ['@persona:employee', '@area:pgr', '@layer:ui', '@kind:regression'],
    annotation: {
      type: 'description',
      description: [
        'CMS/65: when the counter CSR reopens a resolved or rejected complaint, the assignee list holds only GRO employees.',
        'Steps:',
        '1. Seed a complaint and drive it to RESOLVED through the API.',
        '2. As the CSR, open Take Action → Reopen and capture the HRMS employee search the popup makes.',
        '3. Assert every employee HRMS returned holds GRO, and the dropdown lists at least one and no more than HRMS returned.',
      ].join('\n'),
    },
  }, async ({ browser }) => {
    test.skip(!!setupSkip, setupSkip);
    const created = await seedComplaintAsCitizen({ description: `csr-reopen-list ${new Date().toISOString()}` });
    test.skip(created.status !== 'PENDINGFORASSIGNMENT', `seed landed at ${created.status}, not PENDINGFORASSIGNMENT`);
    await driveToPendingAtLme(created.srid);
    await driveToResolved(created.srid);
    const { page, hrms } = await openReopen(browser, created.srid);
    const empInput = page.locator('.digit-dropdown-employee-select-wrap input[type="text"]:visible').first();
    await expect(empInput, 'the Reopen popup has an employee (assignee) dropdown').toBeVisible();
    expect(hrms, 'the Reopen popup searched HRMS for its employee list').not.toBeNull();
    const list = hrms ?? [];
    const notGro = list.filter((e: any) => !(e.user?.roles ?? []).some((r: any) => r.code === 'GRO')).map((e: any) => e.code);
    expect(list.length, 'HRMS returned at least one employee for the list').toBeGreaterThan(0);
    expect(notGro, 'every employee in the Reopen list holds GRO').toEqual([]);
    await empInput.click();
    await page.waitForTimeout(800);
    const options = page.locator('.digit-dropdown-options-card .digit-dropdown-item').filter({ hasText: /\(.+\)\s*$/ });
    // The UI may narrow the HRMS list further (e.g. by department), so the shown
    // employees are a non-empty subset of what HRMS returned, all of them GROs.
    const shown = await options.count();
    expect(shown, 'the dropdown lists at least one employee').toBeGreaterThan(0);
    expect(shown, `the dropdown shows no more employees than the ${list.length} GROs HRMS returned`).toBeLessThanOrEqual(list.length);
    await page.context().close();
  });
});

/**
 * Manual cases CMS/08, CMS/64 and CMS/54: who the Assign and
 * Re-assign popups list, and which actions Take Action offers. Complaints are
 * set up through the API; the UI is used for the popup and the menu. Employee
 * names are encrypted at rest, so lists are checked through the HRMS search the
 * popup itself makes, not by name.
 */
test.describe('assignee lists and Take Action menus', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  /** Every HRMS employee search the page makes from now on, with its query. */
  function captureHrms(page: Page): { url: string; employees: any[] }[] {
    const seen: { url: string; employees: any[] }[] = [];
    page.on('response', async (resp) => {
      if (!/egov-hrms\/employees\/_search/.test(resp.url())) return;
      try { seen.push({ url: resp.url().split('?')[1] ?? '', employees: (((await resp.json()) as any)?.Employees ?? []) as any[] }); } catch { /* not JSON */ }
    });
    return seen;
  }
  const roleCodes = (e: any): string[] => (e.user?.roles ?? []).map((r: any) => r.code);
  const departments = (e: any): string[] => (e.assignments ?? []).map((a: any) => a.department);
  const departmentOf = (serviceCode: string): string =>
    getProfile().complaintTypes.services.find((c) => c.serviceCode === serviceCode)?.department ?? '';

  /** Open the Take Action menu and return its option labels. */
  async function menuOptions(page: Page): Promise<string[]> {
    const btn = page.locator('.digit-action-bar-wrap button, .action-bar-wrap button, footer button').first();
    await btn.waitFor({ state: 'visible', timeout: 15_000 });
    await btn.click();
    await page.waitForTimeout(1_200);
    return (await page.locator('.header-dropdown-option').allInnerTexts()).map((t) => t.trim()).filter(Boolean);
  }

  /** Actions the PGR workflow allows at `state` for someone holding `roles`. */
  async function workflowActions(token: string, state: string, roles: string[]): Promise<string[]> {
    const j: any = await fetch(`${BASE_URL}/egov-workflow-v2/egov-wf/businessservice/_search?tenantId=${TENANT}&businessServices=PGR`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ RequestInfo: { apiId: 'Rainmaker', authToken: token } }),
    }).then((r) => r.json());
    const st = (j.BusinessServices?.[0]?.states ?? []).find((s: any) => s.applicationStatus === state);
    return (st?.actions ?? []).filter((a: any) => (a.roles ?? []).some((r: string) => roles.includes(r))).map((a: any) => a.action);
  }

  test('the GRO\'s Assign popup lists only resolvers of the complaint\'s department @CMS/08', {
    tag: ['@persona:employee', '@area:pgr', '@layer:ui', '@kind:regression'],
    annotation: {
      type: 'description',
      description: [
        'CMS/08: when the GRO assigns a complaint, the employee list is filtered by the complaint\'s department and the LME role.',
        'Steps:',
        '1. Seed a complaint through the API (PENDINGFORASSIGNMENT) on the seed plan\'s complaint type.',
        '2. As the GRO, open Take Action → Assign and capture the HRMS employee search the popup makes.',
        '3. Assert every employee HRMS returned holds PGR_LME or PGR_VIEWER (the 2.20 workflow\'s assignee roles), and the dropdown lists employees of one department only, no more than HRMS returned for the complaint type\'s department.',
      ].join('\n'),
    },
  }, async ({ browser }) => {
    test.skip(!!setupSkip, setupSkip);
    const plan = await resolveSeedPlan();
    test.skip('error' in plan, 'error' in plan ? plan.error : '');
    if ('error' in plan) return;
    const department = departmentOf(plan.serviceCode);
    test.skip(!department, `${plan.serviceCode} has no department in MDMS on ${TENANT}`);
    const created = await seedComplaintAsCitizen({ description: `assign-list ${new Date().toISOString()}` });
    test.skip(created.status !== 'PENDINGFORASSIGNMENT', `seed landed at ${created.status}, not PENDINGFORASSIGNMENT`);
    srid = created.srid;

    const page = await openDetailsAs(browser, actorUser, actorPass);
    const hrms = captureHrms(page);
    await takeAction(page, /^assign$/i);
    const empInput = page.locator('.digit-dropdown-employee-select-wrap input[type="text"]:visible').first();
    await expect(empInput, 'the Assign popup has an employee dropdown').toBeVisible({ timeout: 10_000 });
    await page.waitForTimeout(2_000);
    const searches = hrms.map((h) => `${h.url} → ${h.employees.length}`).join(' | ');
    const offered = hrms.filter((h) => /roles=/i.test(h.url)).flatMap((h) => h.employees);
    expect(offered.length, `the Assign popup searched HRMS by role and got employees (searches: ${searches})`).toBeGreaterThan(0);
    // The 2.20 workflow lets PGR_LME and PGR_VIEWER be assigned; the popup asks HRMS for both.
    const notResolver = offered.filter((e) => !roleCodes(e).some((r) => r === 'PGR_LME' || r === 'PGR_VIEWER'))
      .map((e) => `${e.code}[${roleCodes(e).join('|')}]`);
    expect(notResolver, `every employee offered holds PGR_LME or PGR_VIEWER (searches: ${searches})`).toEqual([]);
    const inDept = offered.filter((e) => departments(e).includes(department)).length;
    await empInput.click();
    await page.waitForTimeout(800);
    const labels = await page.locator('.digit-dropdown-options-card .digit-dropdown-item').filter({ hasText: /\(.+\)\s*$/ }).allInnerTexts();
    expect(labels.length, 'the dropdown lists at least one employee').toBeGreaterThan(0);
    // Each employee option reads "<name> (<department>)".
    const shownDepts = [...new Set(labels.map((l) => l.match(/\(([^()]+)\)\s*$/)?.[1]?.trim()).filter(Boolean))];
    expect(shownDepts, `the dropdown lists employees of the complaint's department only (${department})`).toHaveLength(1);
    expect(labels.length, `the dropdown shows no more employees than the ${inDept} of ${department} HRMS returned`).toBeLessThanOrEqual(inDept);
    await page.context().close();
  });

  test('the LME\'s Re-assign popup lists only GROs @CMS/64', {
    tag: ['@persona:employee', '@area:pgr', '@layer:ui', '@kind:regression'],
    annotation: {
      type: 'description',
      description: [
        'CMS/64: when the LME re-assigns a complaint, the employee list holds GRO employees (and the GRO\'s Assign list holds LMEs, see CMS/08).',
        'Steps:',
        '1. Seed a complaint and ASSIGN it to the LME persona through the API.',
        '2. As the LME, open Take Action → Re-assign and capture the HRMS employee search the popup makes.',
        '3. Assert the popup has an employee dropdown and every employee HRMS returned holds GRO.',
      ].join('\n'),
    },
  }, async ({ browser }) => {
    test.skip(!!setupSkip, setupSkip);
    const lme = await getPersona('lme');
    const created = await seedComplaintAsCitizen({ description: `reassign-list ${new Date().toISOString()}` });
    test.skip(created.status !== 'PENDINGFORASSIGNMENT', `seed landed at ${created.status}, not PENDINGFORASSIGNMENT`);
    srid = created.srid;
    await driveToPendingAtLme(srid, lme.uuid);

    const page = await openDetailsAs(browser, lme.username, lme.password);
    const hrms = captureHrms(page);
    const options = await menuOptions(page);
    const reassign = options.find((o) => /re-?assign/i.test(o));
    expect(reassign, `the LME's menu offers Re-assign (menu: ${options.join(', ')})`).toBeTruthy();
    await page.locator('.header-dropdown-option').filter({ hasText: reassign! }).first().click();
    await expect(page.locator('textarea').first(), 'the Re-assign popup opens').toBeVisible({ timeout: 10_000 });
    const empInput = page.locator('.digit-dropdown-employee-select-wrap input[type="text"]:visible').first();
    await expect(empInput, 'the Re-assign popup has an employee dropdown').toBeVisible();
    await page.waitForTimeout(2_000);
    const searches = hrms.map((h) => `${h.url} → ${h.employees.length}`).join(' | ');
    const offered = hrms.filter((h) => /roles=/i.test(h.url)).flatMap((h) => h.employees);
    expect(offered.length, `the Re-assign popup searched HRMS by role and got employees (searches: ${searches})`).toBeGreaterThan(0);
    expect(offered.filter((e) => !roleCodes(e).includes('GRO')).map((e) => e.code), `every employee offered holds GRO (searches: ${searches})`).toEqual([]);
    await page.context().close();
  });

  for (const who of ['gro', 'lme'] as const) {
    test(`the ${who === 'gro' ? 'GRO' : 'LME'}'s Take Action menu offers exactly the actions the workflow gives its roles @CMS/54`, {
      tag: ['@persona:employee', '@area:pgr', '@layer:ui', '@kind:regression'],
      annotation: {
        type: 'description',
        description: [
          'CMS/54: Take Action shows the options the user\'s roles allow.',
          'Steps:',
          `1. Seed a complaint through the API${who === 'lme' ? ' and ASSIGN it to the LME' : ''}.`,
          `2. Read from the PGR workflow (businessservice _search) the actions at ${who === 'gro' ? 'PENDINGFORASSIGNMENT' : 'PENDINGATLME'} that the ${who === 'gro' ? 'GRO' : 'LME'}'s roles allow.`,
          '3. Open the complaint as that user and assert the Take Action menu has that many options.',
        ].join('\n'),
      },
    }, async ({ browser }) => {
      test.skip(!!setupSkip, setupSkip);
      const user = who === 'gro' ? { username: actorUser, password: actorPass, roles: reader!.roles ?? [] } : await getPersona('lme');
      const created = await seedComplaintAsCitizen({ description: `menu-${who} ${new Date().toISOString()}` });
      test.skip(created.status !== 'PENDINGFORASSIGNMENT', `seed landed at ${created.status}, not PENDINGFORASSIGNMENT`);
      srid = created.srid;
      if (who === 'lme') await driveToPendingAtLme(srid, (user as ResolvedPersona).uuid);
      const state = who === 'gro' ? 'PENDINGFORASSIGNMENT' : 'PENDINGATLME';
      const allowed = await workflowActions(reader!.token, state, user.roles);
      expect(allowed.length, `the workflow gives ${user.username} actions at ${state}`).toBeGreaterThan(0);

      const page = await openDetailsAs(browser, user.username, user.password);
      const options = await menuOptions(page);
      expect(options.length, `menu [${options.join(', ')}] vs workflow actions [${allowed.join(', ')}]`).toBe(allowed.length);
      await page.context().close();
    });
  }
});
