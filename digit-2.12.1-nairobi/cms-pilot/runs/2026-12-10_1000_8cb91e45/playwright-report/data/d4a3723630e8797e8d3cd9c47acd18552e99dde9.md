# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/employee-create-tenant-459.spec.ts >> admin employee create — tenant + form-clears #459 #471 #476 >> fills the create form and submits — tenant correct + form clears
- Location: tests/admin/employee-create-tenant-459.spec.ts:35:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('input[name="user.name"]').first()
Expected: visible
Timeout: 25000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 25000ms
  - waiting for locator('input[name="user.name"]').first()

```

# Page snapshot

```yaml
- generic [ref=e2]:
  - link "Skip to main content" [ref=e3] [cursor=pointer]:
    - /url: "#main-content"
  - generic [ref=e5]:
    - generic [ref=e6]:
      - img [ref=e9]
      - heading "DIGIT Complaints Management" [level=1] [ref=e13]
      - paragraph [ref=e14]: Admin Console
    - generic [ref=e15]:
      - heading "Sign In" [level=2] [ref=e16]
      - heading "Enter your credentials to continue" [level=3] [ref=e17]
      - generic [ref=e18]:
        - generic [ref=e19]:
          - text: Mode
          - generic [ref=e20]:
            - button "Onboarding" [ref=e21] [cursor=pointer]:
              - img [ref=e22]
              - generic [ref=e27]: Onboarding
            - button "Management" [ref=e28] [cursor=pointer]:
              - img [ref=e29]
              - generic [ref=e32]: Management
        - alert [ref=e33]:
          - img [ref=e34]
          - heading "Error" [level=5] [ref=e36]
          - generic [ref=e37]: You were signed out because you had not used the configurator for a while. Please log in again to continue.
        - generic [ref=e38]:
          - generic [ref=e39]: Username*
          - textbox "Enter username" [ref=e41]
        - generic [ref=e42]:
          - generic [ref=e43]: Password*
          - generic [ref=e45]:
            - textbox "Enter password" [ref=e46]
            - button "Show password" [ref=e47] [cursor=pointer]:
              - img [ref=e48]
        - generic [ref=e51]:
          - generic [ref=e52]:
            - text: Tenant Code
            - button "Tenant Code *" [ref=e53] [cursor=pointer]:
              - img [ref=e54]
            - generic [ref=e57]: "*"
          - generic [ref=e58]:
            - textbox "nb" [ref=e59]
            - paragraph [ref=e60]: Root tenant for authentication
        - button "Sign In" [ref=e62] [cursor=pointer]:
          - generic [ref=e63]: Sign In
    - paragraph [ref=e64]: Requires MDMS_ADMIN or SUPERUSER role
  - region "Notifications (F8)":
    - list
```

# Test source

```ts
  1   | /**
  2   |  * Admin — employee create on the form's selected tenant (CCRS #459 + #471 + #476).
  3   |  *
  4   |  * Three claims about the post-submit state:
  5   |  *   #459 — employees/_search post-create returns tenantId matching the
  6   |  *          form's Tenant field (not the upstream default).
  7   |  *   #471 — form clears after successful create: URL leaves /create AND
  8   |  *          the form input unmounts.
  9   |  *   #476 (create half) — enrichCreateRequest path is NPE-free on null
  10  |  *          AuditDetails (proven by the 2xx + post-create state walk).
  11  |  */
  12  | import { test, expect } from '../utils/session-test';
  13  | import {
  14  |   BASE_URL,
  15  |   ROOT_TENANT,
  16  |   TENANT,
  17  |   ADMIN_USER,
  18  |   ADMIN_PASS,
  19  |   generateEmployeePhone,
  20  | } from '../utils/env';
  21  | 
  22  | const EMPLOYEES_URL = '/configurator/manage/employees';
  23  | 
  24  | /** Records this suite created on earlier runs and never cleaned up. Boundary
  25  |  *  hierarchies in particular are 48-to-1 junk on a long-lived deployment, so
  26  |  *  "pick the first option" reliably picks a hierarchy with no boundaries. */
  27  | const PW_JUNK = /(^|_)PW[A-Z_]/i;
  28  | 
  29  | /** Escape a live code so it can be matched verbatim inside a RegExp. */
  30  | function escapeRegex(s: string): string {
  31  |   return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  32  | }
  33  | 
  34  | test.describe('admin employee create — tenant + form-clears #459 #471 #476', () => {
  35  |   test('fills the create form and submits — tenant correct + form clears', {
  36  |     annotation: {
  37  |       type: 'description',
  38  |       description: `Drives the whole Create Employee form and then checks three post-submit claims.
  39  | 
  40  | #459 is the reason the Tenant field is DRIVEN rather than left at its default. EmployeeCreate.tsx seeds \`defaults.tenantId\` from the session tenant (the root, e.g. mz) and its \`transform()\` used to let that session value shadow the form value, so every create landed on the session tenant no matter what the operator picked. Asserting against the DEFAULT therefore proves nothing — root == session tenant, so the regression and the fix look identical. This test picks the CITY tenant (which is NOT the session tenant) and asserts the employee lands there.
  41  | 
  42  | Jurisdiction walk: the picker is Hierarchy + one cascading select PER HIERARCHY LEVEL (on MAPUTO_ADMIN: Município -> Distrito Municipal -> Bairro -> Quarteirão), each gated on its parent — NOT the "hierarchy / boundary type / boundary" triple an earlier version looked for. Those three comboboxes never existed, which is what actually blocked this test; the recorded reason ("root tenant has no boundary hierarchy at all") was wrong. boundaryHierarchyGetList unions the root tenant with its children, so the real hierarchy IS offered at the root and its boundaries resolve against the city tenant.
  43  | 
  44  | Steps:
  45  | 1. Open /manage/employees/create; fill name, code, mobile, dob, dateOfAppointment.
  46  | 2. Tenant -> the CITY tenant (deliberately not the session default).
  47  | 3. Roles -> PGR_LME via the typeahead.
  48  | 4. Assignment -> first department + designation, mark current assignment.
  49  | 5. Jurisdiction -> first non-PW_ hierarchy, then walk every enabled level picking the first option.
  50  | 6. Submit; assert /egov-hrms/employees/_create returned 2xx.
  51  | 7. #471 — URL leaves /create and the form input unmounts.
  52  | 8. #459 — employees/_search on the PICKED tenant returns the employee with that tenantId (and user.tenantId), proving the form value beat the session default.`,
  53  |     },
  54  |     tag: ['@persona:admin'] }, async ({ page }) => {
  55  |     test.setTimeout(180_000);
  56  | 
  57  |     // The tenant we DRIVE the form to. It must differ from the session tenant
  58  |     // (the root) for #459 to be a real claim rather than a restatement of the
  59  |     // form default — see the annotation above.
  60  |     const targetTenant = TENANT;
  61  |     const discriminating = targetTenant !== ROOT_TENANT;
  62  |     if (!discriminating) {
  63  |       test.info().annotations.push({
  64  |         type: 'note',
  65  |         description:
  66  |           `flat deployment: city tenant (${TENANT}) === root tenant (${ROOT_TENANT}), so the Tenant ` +
  67  |           'field is still driven but #459 cannot distinguish the form value from the session default here',
  68  |       });
  69  |     }
  70  | 
  71  |     const stamp = Date.now();
  72  |     const empCode = `INT_TEST_CSR_${stamp}`;
  73  |     // Mobile prefix from env (CITIZEN_PHONE_PREFIX) — no hardcoded Kenya '7'.
  74  |     const mobile = generateEmployeePhone();
  75  | 
  76  |     await page.goto(`${BASE_URL}${EMPLOYEES_URL}/create?cb=${stamp}`);
  77  |     await page.waitForLoadState('domcontentloaded');
> 78  |     await expect(page.locator('input[name="user.name"]').first()).toBeVisible({ timeout: 25_000 });
      |                                                                   ^ Error: expect(locator).toBeVisible() failed
  79  | 
  80  |     await page.locator('input[name="user.name"]').first().fill('Integration Test Employee');
  81  |     await page.locator('input[name="code"]').first().fill(empCode);
  82  |     await page.locator('input[name="user.mobileNumber"]').first().fill(mobile);
  83  | 
  84  |     // Native value setter for date inputs (ra-core onBlur).
  85  |     await page.evaluate(() => {
  86  |       const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
  87  |       const setDate = (name: string, val: string) => {
  88  |         const el = document.querySelector(`input[name="${name}"]`) as HTMLInputElement | null;
  89  |         if (!el) return;
  90  |         el.focus();
  91  |         setter.call(el, val);
  92  |         el.dispatchEvent(new Event('input', { bubbles: true }));
  93  |         el.dispatchEvent(new Event('change', { bubbles: true }));
  94  |         el.dispatchEvent(new Event('blur', { bubbles: true }));
  95  |       };
  96  |       setDate('user.dob', '1990-01-01');
  97  |       setDate('dateOfAppointment', '2024-01-01');
  98  |     });
  99  | 
  100 |     /** Options of whichever radix Select is currently open. */
  101 |     const openOptions = page.locator('[role="listbox"][data-state="open"] [role="option"]');
  102 | 
  103 |     // ---- Tenant — the point of #459 ----
  104 |     // The radix SelectTrigger carries no accessible name, so anchor on the
  105 |     // field's <Label> text and take the combobox in the innermost wrapper.
  106 |     const tenantCombo = page
  107 |       .locator('div')
  108 |       .filter({ has: page.getByText(/^Tenant$/) })
  109 |       .filter({ has: page.getByRole('combobox') })
  110 |       .last()
  111 |       .getByRole('combobox')
  112 |       .first();
  113 |     await expect(tenantCombo, 'the create form must offer a Tenant field').toBeVisible({
  114 |       timeout: 15_000,
  115 |     });
  116 |     await expect(
  117 |       tenantCombo,
  118 |       'the Tenant field must default to the session tenant — that default is exactly what #459 must not be mistaken for',
  119 |     ).toHaveText(ROOT_TENANT);
  120 |     await tenantCombo.click();
  121 |     const tenantOption = openOptions
  122 |       .filter({ hasText: new RegExp(`^${escapeRegex(targetTenant)}$`) })
  123 |       .first();
  124 |     await expect(
  125 |       tenantOption,
  126 |       `the Tenant dropdown must offer ${targetTenant}`,
  127 |     ).toBeVisible({ timeout: 15_000 });
  128 |     await tenantOption.click();
  129 |     await expect(tenantCombo, 'the Tenant field must hold the picked tenant').toHaveText(
  130 |       targetTenant,
  131 |     );
  132 | 
  133 |     // ---- Roles — typeahead ----
  134 |     const rolesCombo = page.locator('input[placeholder*="Search roles" i]');
  135 |     await expect(rolesCombo).toBeVisible({ timeout: 15_000 });
  136 |     await rolesCombo.click();
  137 |     await page.keyboard.type('PGR_LME', { delay: 60 });
  138 |     const roleOption = page.getByRole('option').filter({ hasText: /PGR_LME/i }).first();
  139 |     await expect(roleOption, 'PGR_LME must be offered by the roles typeahead').toBeVisible({
  140 |       timeout: 15_000,
  141 |     });
  142 |     await roleOption.click();
  143 | 
  144 |     // ---- Assignment ----
  145 |     await page.getByRole('button', { name: /^Add assignment$/i }).click();
  146 |     const deptCombo = page.getByRole('combobox').filter({ hasText: /Select department/i }).first();
  147 |     await expect(deptCombo).toBeVisible({ timeout: 15_000 });
  148 |     await deptCombo.click();
  149 |     await expect(openOptions.first()).toBeVisible({ timeout: 15_000 });
  150 |     await openOptions.first().click();
  151 |     const desigCombo = page.getByRole('combobox').filter({ hasText: /Select designation/i }).first();
  152 |     await expect(desigCombo).toBeVisible({ timeout: 15_000 });
  153 |     await desigCombo.click();
  154 |     await expect(openOptions.first()).toBeVisible({ timeout: 15_000 });
  155 |     await openOptions.first().click();
  156 | 
  157 |     // Current-assignment radio via native setter.
  158 |     await page.evaluate(() => {
  159 |       const radios = [...document.querySelectorAll('input[type="radio"]')];
  160 |       for (const r of radios) {
  161 |         const wrapper = r.closest('div,label,fieldset');
  162 |         if (wrapper && /current assignment/i.test(wrapper.textContent || '')) {
  163 |           const input = r as HTMLInputElement;
  164 |           const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'checked')!.set!;
  165 |           setter.call(input, true);
  166 |           input.dispatchEvent(new Event('input', { bubbles: true }));
  167 |           input.dispatchEvent(new Event('change', { bubbles: true }));
  168 |           input.dispatchEvent(new Event('click', { bubbles: true }));
  169 |           (wrapper as HTMLElement).click();
  170 |           return;
  171 |         }
  172 |       }
  173 |     });
  174 | 
  175 |     // ---- Jurisdiction — Hierarchy, then one gated select per hierarchy level ----
  176 |     await page.getByRole('button', { name: /^Add jurisdiction$/i }).click();
  177 |     const jurisdictionRow = page
  178 |       .locator('div')
```