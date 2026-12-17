/**
 * Configurator Edit Employee — what an admin can change on a saved employee,
 * and what stays locked.
 *
 * A sibling of employees.spec.ts. That file runs in serial mode, so one
 * failing test there skips every test after it; these cases change a saved
 * employee and are kept here so they report on their own.
 *
 * Each test seeds its own throwaway employee through HRMS (code PW_…) and
 * soft-deactivates it in afterAll. Department and designation codes come from
 * a real employee on the deployment; boundaries come from the deployment
 * profile. Nothing is hardcoded.
 */
import { test, expect, type Page } from '@playwright/test';
import { loadAuth, employeeSearch, type AuthInfo } from '../utils/manage/api';
import { testCode } from '../utils/manage/codes';
import { TENANT, ROOT_TENANT } from '../utils/env';
import { getMobileValidationRule, generateValidMobile, type MobileRule } from '../utils/mdms-mobile';
import { getProfile } from '../utils/profile';

const TENANT_CODE = ROOT_TENANT;
const LIST_PATH = '/configurator/manage/employees';
const HRMS_SEARCH = '/egov-hrms/employees/_search';
const HRMS_UPDATE = '/egov-hrms/employees/_update';

type Row = Record<string, unknown>;
interface HrmsEmployee extends Row {
  code?: string;
  isActive?: boolean;
  employeeStatus?: string;
  deactivationDetails?: Row[];
  user?: Row;
  jurisdictions?: Row[];
  assignments?: Row[];
}

let mobileRule: MobileRule;
/** A real department and designation, read from an employee on the deployment. */
let seedDept: string | undefined;
let seedDesig: string | undefined;
const createdCodes = new Set<string>();

function requestInfo(auth: AuthInfo, action = '_search'): Row {
  return { apiId: 'Rainmaker', ver: '1.0', ts: Date.now(), action, msgId: `${Date.now()}|en_IN`, authToken: auth.token, userInfo: auth.user || undefined };
}

async function postJson(auth: AuthInfo, pathWithQuery: string, body: Row): Promise<Row> {
  const res = await fetch(`${auth.baseUrl}${pathWithQuery}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auth.token}` },
    body: JSON.stringify(body),
  });
  let parsed: Row = {};
  try { parsed = (await res.json()) as Row; } catch { /* empty body */ }
  const errors = parsed.Errors as Array<{ code?: string; message?: string }> | undefined;
  if (!res.ok || errors?.length) {
    throw new Error(`POST ${pathWithQuery} failed (${res.status}): ${errors?.map((e) => `${e.code}:${e.message}`).join(', ') || 'no error body'}`);
  }
  return parsed;
}

async function readEmployee(auth: AuthInfo, code: string): Promise<HrmsEmployee> {
  const res = await postJson(auth, `${HRMS_SEARCH}?tenantId=${TENANT_CODE}&codes=${encodeURIComponent(code)}&limit=1&offset=0`, { RequestInfo: requestInfo(auth) });
  const emp = ((res.Employees as HrmsEmployee[]) || [])[0];
  expect(emp, `HRMS should return employee ${code}`).toBeTruthy();
  return emp;
}

const activeJurisdictions = (emp: HrmsEmployee) =>
  (emp.jurisdictions || []).filter((j) => j.isActive !== false).map((j) => String(j.boundary));

/** Seeds an employee with one jurisdiction at `boundary` and a current assignment. */
async function seedEmployee(auth: AuthInfo, code: string, boundary: { code: string; boundaryType: string }): Promise<string> {
  const hierarchy = getProfile().boundary.hierarchyType!;
  const mobile = generateValidMobile(mobileRule);
  createdCodes.add(code);
  await postJson(auth, `/egov-hrms/employees/_create?tenantId=${TENANT_CODE}`, {
    RequestInfo: requestInfo(auth, '_create'),
    Employees: [{
      tenantId: TENANT_CODE,
      code,
      employeeStatus: 'EMPLOYED',
      employeeType: 'PERMANENT',
      dateOfAppointment: Date.now() - 30 * 24 * 3600_000,
      user: {
        userName: code.toLowerCase().replace(/_/g, '.'),
        name: `PW Scope ${code.split('_').pop()}`,
        mobileNumber: mobile,
        type: 'EMPLOYEE',
        active: true,
        gender: 'MALE',
        dob: 631152000000,
        tenantId: TENANT_CODE,
        roles: [{ code: 'EMPLOYEE', name: 'Employee', tenantId: TENANT_CODE }],
      },
      jurisdictions: [{
        boundary: boundary.code, boundaryType: boundary.boundaryType,
        hierarchy, hierarchyType: hierarchy, tenantId: TENANT_CODE, isActive: true,
      }],
      assignments: [{
        department: seedDept, designation: seedDesig,
        fromDate: Date.now() - 30 * 24 * 3600_000, isCurrentAssignment: true,
      }],
    }],
  });
  return mobile;
}

async function openEdit(page: Page, code: string): Promise<void> {
  await page.goto(LIST_PATH);
  await page.locator('#main-content').getByPlaceholder(/search/i).first().fill(code);
  const row = page.getByRole('row').filter({ hasText: code });
  await expect(row).toBeVisible({ timeout: 20_000 });
  await row.getByRole('cell').first().click();
  await page.getByRole('button', { name: /^Edit$/i }).click();
  await expect(page.locator('input[name="code"]')).toHaveValue(code);
}

/** Clicks Save and waits for the HRMS update it sends; returns whether HRMS accepted it (2xx). */
async function save(page: Page): Promise<boolean> {
  const [update] = await Promise.all([
    page.waitForResponse((r) => r.request().method() === 'POST' && new URL(r.url()).pathname.endsWith(HRMS_UPDATE), { timeout: 30_000 }),
    page.getByRole('button', { name: /^Save$/i }).click(),
  ]);
  return update.ok();
}

/** Opens the select whose trigger shows `placeholder` (the last one, i.e. the newest row) and picks the option with code `value`. */
async function pickByValue(page: Page, placeholder: RegExp, value: string): Promise<void> {
  const trigger = page.getByRole('combobox').filter({ hasText: placeholder }).last();
  await expect(trigger).toBeEnabled({ timeout: 15_000 });
  await trigger.click();
  const option = page.locator(`[role="option"][data-value="${value}"]`);
  await expect(option, `${placeholder} should offer ${value}`).toBeVisible({ timeout: 10_000 });
  await option.click();
}

test.beforeAll(async () => {
  mobileRule = await getMobileValidationRule(TENANT);
  const auth = loadAuth();
  for (const e of await employeeSearch(auth, TENANT_CODE, { limit: 25 })) {
    const asg = (e.assignments as Row[] | undefined)?.find((a) => a.department && a.designation);
    if (asg) { seedDept = String(asg.department); seedDesig = String(asg.designation); break; }
  }
});

test.afterAll(async () => {
  if (!createdCodes.size) return;
  const auth = loadAuth();
  for (const code of createdCodes) {
    try {
      const emp = await readEmployee(auth, code);
      if (emp.isActive === false) continue;
      emp.employeeStatus = 'INACTIVE';
      emp.isActive = false;
      if (!emp.deactivationDetails?.length) {
        emp.deactivationDetails = [{ reasonForDeactivation: 'OTHERS', effectiveFrom: Date.now(), orderNo: 'PW-TEARDOWN', typeOfDeactivation: 'OTHERS', tenantId: TENANT_CODE, isActive: true }];
      }
      emp.reActivateEmployee = false;
      await postJson(auth, `${HRMS_UPDATE}?tenantId=${TENANT_CODE}`, { RequestInfo: requestInfo(auth, '_update'), Employees: [emp] });
    } catch (e) {
      console.warn(`[employee-edit] cleanup left ${code} behind: ${(e as Error).message}`);
    }
  }
});

test.describe('Configurator Edit Employee — scope changes and locked fields', () => {
  test.beforeEach(() => {
    test.skip(!seedDept || !seedDesig, `no employee on ${TENANT_CODE} has a department and designation to seed from`);
    test.skip(getProfile().boundary.leafPath.length < 2, `the ${TENANT_CODE} boundary profile has no two-level path to use as jurisdictions`);
  });

  test('an admin adds a jurisdiction to a saved employee and removes one @CMS/177', {
    annotation: {
      type: 'description',
      description: `CMS/177: an admin can edit a saved employee's jurisdictions, adding and removing them.

Steps:
1. Seed an employee with one jurisdiction at the profile's leaf boundary.
2. Edit: Add jurisdiction → the hierarchy, then each level down to the leaf's parent → Save. HRMS now lists both as active jurisdictions.
3. Edit: remove the first jurisdiction (the leaf) → Save. HRMS no longer lists the leaf as active; the parent stays.`,
    },
    tag: ['@persona:admin', '@area:configurator-manage', '@area:hrms', '@layer:ui', '@kind:functional'],
  }, async ({ page }, testInfo) => {
    const auth = loadAuth();
    const { hierarchyType, leafPath } = getProfile().boundary;
    const leaf = leafPath[leafPath.length - 1];
    const parent = leafPath[leafPath.length - 2];
    const code = testCode(testInfo, 'EMP_JUR');
    await seedEmployee(auth, code, leaf);

    await openEdit(page, code);
    await page.getByRole('button', { name: /^Add jurisdiction$/ }).click();
    await pickByValue(page, /Select hierarchy/i, hierarchyType!);
    // The row cascades one select per boundary level ("Select <level>..."), each
    // enabled once the level above is picked; the jurisdiction is the deepest pick.
    for (const node of leafPath.slice(0, -1)) {
      await pickByValue(page, new RegExp(`^Select ${node.boundaryType.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\.\\.\\.$`), node.code);
    }
    expect(await save(page), 'HRMS update after adding a jurisdiction').toBe(true);
    await expect.poll(async () => activeJurisdictions(await readEmployee(auth, code)).sort())
      .toEqual([leaf.code, parent.code].sort());

    await openEdit(page, code);
    await page.getByRole('button', { name: /^Remove jurisdiction 1$/ }).click();
    expect(await save(page), 'HRMS update after removing a jurisdiction').toBe(true);
    await expect.poll(async () => activeJurisdictions(await readEmployee(auth, code)))
      .toEqual([parent.code]);
  });

  test('an admin moves a saved employee to another department by making a new assignment current @CMS/177', {
    annotation: {
      type: 'description',
      description: `CMS/177: an admin can revoke an employee's department. HRMS never deletes a saved assignment, so the Configurator does it by making another assignment current, which closes the old one.

Steps:
1. Seed an employee with a current assignment in a real department.
2. Edit: Add assignment → a different department and its designation → mark it Current assignment → Save.
3. HRMS: the new department's assignment is the current one, and the old one is no longer current.`,
    },
    tag: ['@persona:admin', '@area:configurator-manage', '@area:hrms', '@layer:ui', '@kind:functional'],
  }, async ({ page }, testInfo) => {
    const auth = loadAuth();
    const { leafPath } = getProfile().boundary;
    const code = testCode(testInfo, 'EMP_DEPT');
    await seedEmployee(auth, code, leafPath[leafPath.length - 1]);

    await openEdit(page, code);
    await page.getByRole('button', { name: /^Add assignment$/ }).click();
    const deptTrigger = page.getByRole('combobox').filter({ hasText: /Select department/i }).last();
    await expect(deptTrigger).toBeEnabled({ timeout: 15_000 });
    await deptTrigger.click();
    const otherDept = page.locator(`[role="option"]:not([data-value="${seedDept}"])`).first();
    await expect(otherDept, `the department list should offer a department other than ${seedDept}`).toBeVisible();
    const newDept = (await otherDept.getAttribute('data-value')) ?? '';
    await otherDept.click();
    const desigTrigger = page.getByRole('combobox').filter({ hasText: /Select designation/i }).last();
    await expect(desigTrigger).toBeEnabled({ timeout: 15_000 });
    await desigTrigger.click();
    await page.locator('[role="option"]').first().click();
    await page.getByRole('radio', { name: /Current assignment/i }).last().check();
    expect(await save(page), 'HRMS update after adding the new current assignment').toBe(true);

    await expect.poll(async () => {
      const emp = await readEmployee(auth, code);
      return (emp.assignments || []).map((a) => `${a.department}:${a.isCurrentAssignment ? 'current' : 'closed'}`).sort();
    }, { message: `${newDept} should be the current assignment and ${seedDept} closed` })
      .toEqual([`${newDept}:current`, `${seedDept}:closed`].sort());
  });

  test('an admin changes a saved employee\'s mobile number to another that fits the MDMS rule @CMS/142', {
    annotation: {
      type: 'description',
      description: `CMS/142: employee update accepts a mobile number by the tenant's MDMS rule, not by a fixed 10-digit rule.

Steps:
1. Seed an employee. Build a second number from the MDMS mobile rule (its length is recorded on the test).
2. Edit: replace the mobile number with it; the field is not marked invalid → Save.
3. HRMS returns the new number for the employee.`,
    },
    tag: ['@persona:admin', '@area:configurator-manage', '@area:hrms', '@layer:ui', '@kind:functional'],
  }, async ({ page }, testInfo) => {
    const auth = loadAuth();
    const { leafPath } = getProfile().boundary;
    const code = testCode(testInfo, 'EMP_MOB');
    const first = await seedEmployee(auth, code, leafPath[leafPath.length - 1]);
    let next = generateValidMobile(mobileRule);
    while (next === first) next = generateValidMobile(mobileRule);
    test.info().annotations.push({ type: 'mobile-rule', description: `${TENANT}: ${mobileRule.pattern} (${mobileRule.minLength}-${mobileRule.maxLength} digits)` });

    await openEdit(page, code);
    const mobile = page.locator('input[name="user.mobileNumber"]');
    await expect(mobile).toHaveValue(first);
    await mobile.fill(next);
    await mobile.blur();
    await expect(mobile).not.toHaveAttribute('aria-invalid', 'true');
    expect(await save(page), 'HRMS update after the mobile change').toBe(true);
    await expect.poll(async () => String((await readEmployee(auth, code)).user?.mobileNumber)).toBe(next);
  });

  test('a saved employee can be edited but not deleted, and its code is locked @EN2.20/052', {
    annotation: {
      type: 'description',
      description: `EN2.20/052: saved employees can't be deleted; their unique code can't be edited, while their other details can.

Steps:
1. Seed an employee and find it in the employee list.
2. The list row offers no Delete action, and neither does its Show page (which offers Edit).
3. On Edit, the Employee Code field is disabled and the Name field is editable.`,
    },
    tag: ['@persona:admin', '@area:configurator-manage', '@area:hrms', '@layer:ui', '@kind:functional'],
  }, async ({ page }, testInfo) => {
    const auth = loadAuth();
    const { leafPath } = getProfile().boundary;
    const code = testCode(testInfo, 'EMP_NODEL');
    await seedEmployee(auth, code, leafPath[leafPath.length - 1]);

    await page.goto(LIST_PATH);
    await page.locator('#main-content').getByPlaceholder(/search/i).first().fill(code);
    const row = page.getByRole('row').filter({ hasText: code });
    await expect(row).toBeVisible({ timeout: 20_000 });
    await expect(row.getByRole('button', { name: /delete/i })).toHaveCount(0);

    await row.getByRole('cell').first().click();
    const edit = page.getByRole('button', { name: /^Edit$/i });
    await expect(edit).toBeVisible();
    await expect(page.locator('#main-content').getByRole('button', { name: /delete/i })).toHaveCount(0);

    await edit.click();
    await expect(page.locator('input[name="code"]')).toHaveValue(code);
    await expect(page.locator('input[name="code"]')).toBeDisabled();
    await expect(page.locator('input[name="user.name"]')).toBeEditable();
  });
});
