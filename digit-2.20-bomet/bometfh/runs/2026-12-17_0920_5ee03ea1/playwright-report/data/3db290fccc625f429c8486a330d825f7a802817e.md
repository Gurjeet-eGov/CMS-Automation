# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/employee-edit-jurisdiction-and-assignment.spec.ts >> Configurator Edit Employee — scope changes and locked fields >> an admin moves a saved employee to another department by making a new assignment current @CMS/177
- Location: tests/admin/employee-edit-jurisdiction-and-assignment.spec.ts:211:7

# Error details

```
Error: POST /egov-hrms/employees/_create?tenantId=adminone failed (400): INVALID_PWD_PATTERN:Password MUST HAVE: Atleast one digit, one upper case, one lower case, one special character (@#$%) and MUST NOT contain any spaces
```

# Test source

```ts
  1   | /**
  2   |  * Configurator Edit Employee — what an admin can change on a saved employee,
  3   |  * and what stays locked.
  4   |  *
  5   |  * A sibling of employees.spec.ts. That file runs in serial mode, so one
  6   |  * failing test there skips every test after it; these cases change a saved
  7   |  * employee and are kept here so they report on their own.
  8   |  *
  9   |  * Each test seeds its own throwaway employee through HRMS (code PW_…) and
  10  |  * soft-deactivates it in afterAll. Department and designation codes come from
  11  |  * a real employee on the deployment; boundaries come from the deployment
  12  |  * profile. Nothing is hardcoded.
  13  |  */
  14  | import { test, expect, type Page } from '@playwright/test';
  15  | import { loadAuth, employeeSearch, type AuthInfo } from '../utils/manage/api';
  16  | import { testCode } from '../utils/manage/codes';
  17  | import { TENANT, ROOT_TENANT } from '../utils/env';
  18  | import { getMobileValidationRule, generateValidMobile, type MobileRule } from '../utils/mdms-mobile';
  19  | import { getProfile } from '../utils/profile';
  20  | 
  21  | const TENANT_CODE = ROOT_TENANT;
  22  | const LIST_PATH = '/configurator/manage/employees';
  23  | const HRMS_SEARCH = '/egov-hrms/employees/_search';
  24  | const HRMS_UPDATE = '/egov-hrms/employees/_update';
  25  | 
  26  | type Row = Record<string, unknown>;
  27  | interface HrmsEmployee extends Row {
  28  |   code?: string;
  29  |   isActive?: boolean;
  30  |   employeeStatus?: string;
  31  |   deactivationDetails?: Row[];
  32  |   user?: Row;
  33  |   jurisdictions?: Row[];
  34  |   assignments?: Row[];
  35  | }
  36  | 
  37  | let mobileRule: MobileRule;
  38  | /** A real department and designation, read from an employee on the deployment. */
  39  | let seedDept: string | undefined;
  40  | let seedDesig: string | undefined;
  41  | const createdCodes = new Set<string>();
  42  | 
  43  | function requestInfo(auth: AuthInfo, action = '_search'): Row {
  44  |   return { apiId: 'Rainmaker', ver: '1.0', ts: Date.now(), action, msgId: `${Date.now()}|en_IN`, authToken: auth.token, userInfo: auth.user || undefined };
  45  | }
  46  | 
  47  | async function postJson(auth: AuthInfo, pathWithQuery: string, body: Row): Promise<Row> {
  48  |   const res = await fetch(`${auth.baseUrl}${pathWithQuery}`, {
  49  |     method: 'POST',
  50  |     headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auth.token}` },
  51  |     body: JSON.stringify(body),
  52  |   });
  53  |   let parsed: Row = {};
  54  |   try { parsed = (await res.json()) as Row; } catch { /* empty body */ }
  55  |   const errors = parsed.Errors as Array<{ code?: string; message?: string }> | undefined;
  56  |   if (!res.ok || errors?.length) {
> 57  |     throw new Error(`POST ${pathWithQuery} failed (${res.status}): ${errors?.map((e) => `${e.code}:${e.message}`).join(', ') || 'no error body'}`);
      |           ^ Error: POST /egov-hrms/employees/_create?tenantId=adminone failed (400): INVALID_PWD_PATTERN:Password MUST HAVE: Atleast one digit, one upper case, one lower case, one special character (@#$%) and MUST NOT contain any spaces
  58  |   }
  59  |   return parsed;
  60  | }
  61  | 
  62  | async function readEmployee(auth: AuthInfo, code: string): Promise<HrmsEmployee> {
  63  |   const res = await postJson(auth, `${HRMS_SEARCH}?tenantId=${TENANT_CODE}&codes=${encodeURIComponent(code)}&limit=1&offset=0`, { RequestInfo: requestInfo(auth) });
  64  |   const emp = ((res.Employees as HrmsEmployee[]) || [])[0];
  65  |   expect(emp, `HRMS should return employee ${code}`).toBeTruthy();
  66  |   return emp;
  67  | }
  68  | 
  69  | const activeJurisdictions = (emp: HrmsEmployee) =>
  70  |   (emp.jurisdictions || []).filter((j) => j.isActive !== false).map((j) => String(j.boundary));
  71  | 
  72  | /** Seeds an employee with one jurisdiction at `boundary` and a current assignment. */
  73  | async function seedEmployee(auth: AuthInfo, code: string, boundary: { code: string; boundaryType: string }): Promise<string> {
  74  |   const hierarchy = getProfile().boundary.hierarchyType!;
  75  |   const mobile = generateValidMobile(mobileRule);
  76  |   createdCodes.add(code);
  77  |   await postJson(auth, `/egov-hrms/employees/_create?tenantId=${TENANT_CODE}`, {
  78  |     RequestInfo: requestInfo(auth, '_create'),
  79  |     Employees: [{
  80  |       tenantId: TENANT_CODE,
  81  |       code,
  82  |       employeeStatus: 'EMPLOYED',
  83  |       employeeType: 'PERMANENT',
  84  |       dateOfAppointment: Date.now() - 30 * 24 * 3600_000,
  85  |       user: {
  86  |         userName: code.toLowerCase().replace(/_/g, '.'),
  87  |         name: `PW Scope ${code.split('_').pop()}`,
  88  |         mobileNumber: mobile,
  89  |         type: 'EMPLOYEE',
  90  |         active: true,
  91  |         gender: 'MALE',
  92  |         dob: 631152000000,
  93  |         tenantId: TENANT_CODE,
  94  |         roles: [{ code: 'EMPLOYEE', name: 'Employee', tenantId: TENANT_CODE }],
  95  |       },
  96  |       jurisdictions: [{
  97  |         boundary: boundary.code, boundaryType: boundary.boundaryType,
  98  |         hierarchy, hierarchyType: hierarchy, tenantId: TENANT_CODE, isActive: true,
  99  |       }],
  100 |       assignments: [{
  101 |         department: seedDept, designation: seedDesig,
  102 |         fromDate: Date.now() - 30 * 24 * 3600_000, isCurrentAssignment: true,
  103 |       }],
  104 |     }],
  105 |   });
  106 |   return mobile;
  107 | }
  108 | 
  109 | async function openEdit(page: Page, code: string): Promise<void> {
  110 |   await page.goto(LIST_PATH);
  111 |   await page.locator('#main-content').getByPlaceholder(/search/i).first().fill(code);
  112 |   const row = page.getByRole('row').filter({ hasText: code });
  113 |   await expect(row).toBeVisible({ timeout: 20_000 });
  114 |   await row.getByRole('cell').first().click();
  115 |   await page.getByRole('button', { name: /^Edit$/i }).click();
  116 |   await expect(page.locator('input[name="code"]')).toHaveValue(code);
  117 | }
  118 | 
  119 | /** Clicks Save and waits for the HRMS update it sends; returns whether HRMS accepted it (2xx). */
  120 | async function save(page: Page): Promise<boolean> {
  121 |   const [update] = await Promise.all([
  122 |     page.waitForResponse((r) => r.request().method() === 'POST' && new URL(r.url()).pathname.endsWith(HRMS_UPDATE), { timeout: 30_000 }),
  123 |     page.getByRole('button', { name: /^Save$/i }).click(),
  124 |   ]);
  125 |   return update.ok();
  126 | }
  127 | 
  128 | /** Opens the select whose trigger shows `placeholder` (the last one, i.e. the newest row) and picks the option with code `value`. */
  129 | async function pickByValue(page: Page, placeholder: RegExp, value: string): Promise<void> {
  130 |   const trigger = page.getByRole('combobox').filter({ hasText: placeholder }).last();
  131 |   await expect(trigger).toBeEnabled({ timeout: 15_000 });
  132 |   await trigger.click();
  133 |   const option = page.locator(`[role="option"][data-value="${value}"]`);
  134 |   await expect(option, `${placeholder} should offer ${value}`).toBeVisible({ timeout: 10_000 });
  135 |   await option.click();
  136 | }
  137 | 
  138 | test.beforeAll(async () => {
  139 |   mobileRule = await getMobileValidationRule(TENANT);
  140 |   const auth = loadAuth();
  141 |   for (const e of await employeeSearch(auth, TENANT_CODE, { limit: 25 })) {
  142 |     const asg = (e.assignments as Row[] | undefined)?.find((a) => a.department && a.designation);
  143 |     if (asg) { seedDept = String(asg.department); seedDesig = String(asg.designation); break; }
  144 |   }
  145 | });
  146 | 
  147 | test.afterAll(async () => {
  148 |   if (!createdCodes.size) return;
  149 |   const auth = loadAuth();
  150 |   for (const code of createdCodes) {
  151 |     try {
  152 |       const emp = await readEmployee(auth, code);
  153 |       if (emp.isActive === false) continue;
  154 |       emp.employeeStatus = 'INACTIVE';
  155 |       emp.isActive = false;
  156 |       if (!emp.deactivationDetails?.length) {
  157 |         emp.deactivationDetails = [{ reasonForDeactivation: 'OTHERS', effectiveFrom: Date.now(), orderNo: 'PW-TEARDOWN', typeOfDeactivation: 'OTHERS', tenantId: TENANT_CODE, isActive: true }];
```