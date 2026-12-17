# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/employee-edit-jurisdiction-and-assignment.spec.ts >> Configurator Edit Employee — scope changes and locked fields >> an admin adds a jurisdiction to a saved employee and removes one @CMS/177
- Location: tests/admin/employee-edit-jurisdiction-and-assignment.spec.ts:173:7

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 1

  Array [
-   "KANYAKA_2",
+   "RIDZENE",
  ]

Call Log:
- Timeout 15000ms exceeded while waiting on the predicate
```

# Test source

```ts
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
  158 |       }
  159 |       emp.reActivateEmployee = false;
  160 |       await postJson(auth, `${HRMS_UPDATE}?tenantId=${TENANT_CODE}`, { RequestInfo: requestInfo(auth, '_update'), Employees: [emp] });
  161 |     } catch (e) {
  162 |       console.warn(`[employee-edit] cleanup left ${code} behind: ${(e as Error).message}`);
  163 |     }
  164 |   }
  165 | });
  166 | 
  167 | test.describe('Configurator Edit Employee — scope changes and locked fields', () => {
  168 |   test.beforeEach(() => {
  169 |     test.skip(!seedDept || !seedDesig, `no employee on ${TENANT_CODE} has a department and designation to seed from`);
  170 |     test.skip(getProfile().boundary.leafPath.length < 2, `the ${TENANT_CODE} boundary profile has no two-level path to use as jurisdictions`);
  171 |   });
  172 | 
  173 |   test('an admin adds a jurisdiction to a saved employee and removes one @CMS/177', {
  174 |     annotation: {
  175 |       type: 'description',
  176 |       description: `CMS/177: an admin can edit a saved employee's jurisdictions, adding and removing them.
  177 | 
  178 | Steps:
  179 | 1. Seed an employee with one jurisdiction at the profile's leaf boundary.
  180 | 2. Edit: Add jurisdiction → the hierarchy, then each level down to the leaf's parent → Save. HRMS now lists both as active jurisdictions.
  181 | 3. Edit: remove the first jurisdiction (the leaf) → Save. HRMS no longer lists the leaf as active; the parent stays.`,
  182 |     },
  183 |     tag: ['@persona:admin', '@area:configurator-manage', '@area:hrms', '@layer:ui', '@kind:functional'],
  184 |   }, async ({ page }, testInfo) => {
  185 |     const auth = loadAuth();
  186 |     const { hierarchyType, leafPath } = getProfile().boundary;
  187 |     const leaf = leafPath[leafPath.length - 1];
  188 |     const parent = leafPath[leafPath.length - 2];
  189 |     const code = testCode(testInfo, 'EMP_JUR');
  190 |     await seedEmployee(auth, code, leaf);
  191 | 
  192 |     await openEdit(page, code);
  193 |     await page.getByRole('button', { name: /^Add jurisdiction$/ }).click();
  194 |     await pickByValue(page, /Select hierarchy/i, hierarchyType!);
  195 |     // The row cascades one select per boundary level ("Select <level>..."), each
  196 |     // enabled once the level above is picked; the jurisdiction is the deepest pick.
  197 |     for (const node of leafPath.slice(0, -1)) {
  198 |       await pickByValue(page, new RegExp(`^Select ${node.boundaryType.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\.\\.\\.$`), node.code);
  199 |     }
  200 |     expect(await save(page), 'HRMS update after adding a jurisdiction').toBe(true);
  201 |     await expect.poll(async () => activeJurisdictions(await readEmployee(auth, code)).sort())
  202 |       .toEqual([leaf.code, parent.code].sort());
  203 | 
  204 |     await openEdit(page, code);
  205 |     await page.getByRole('button', { name: /^Remove jurisdiction 1$/ }).click();
  206 |     expect(await save(page), 'HRMS update after removing a jurisdiction').toBe(true);
> 207 |     await expect.poll(async () => activeJurisdictions(await readEmployee(auth, code)))
      |     ^ Error: expect(received).toEqual(expected) // deep equality
  208 |       .toEqual([parent.code]);
  209 |   });
  210 | 
  211 |   test('an admin moves a saved employee to another department by making a new assignment current @CMS/177', {
  212 |     annotation: {
  213 |       type: 'description',
  214 |       description: `CMS/177: an admin can revoke an employee's department. HRMS never deletes a saved assignment, so the Configurator does it by making another assignment current, which closes the old one.
  215 | 
  216 | Steps:
  217 | 1. Seed an employee with a current assignment in a real department.
  218 | 2. Edit: Add assignment → a different department and its designation → mark it Current assignment → Save.
  219 | 3. HRMS: the new department's assignment is the current one, and the old one is no longer current.`,
  220 |     },
  221 |     tag: ['@persona:admin', '@area:configurator-manage', '@area:hrms', '@layer:ui', '@kind:functional'],
  222 |   }, async ({ page }, testInfo) => {
  223 |     const auth = loadAuth();
  224 |     const { leafPath } = getProfile().boundary;
  225 |     const code = testCode(testInfo, 'EMP_DEPT');
  226 |     await seedEmployee(auth, code, leafPath[leafPath.length - 1]);
  227 | 
  228 |     await openEdit(page, code);
  229 |     await page.getByRole('button', { name: /^Add assignment$/ }).click();
  230 |     const deptTrigger = page.getByRole('combobox').filter({ hasText: /Select department/i }).last();
  231 |     await expect(deptTrigger).toBeEnabled({ timeout: 15_000 });
  232 |     await deptTrigger.click();
  233 |     const otherDept = page.locator(`[role="option"]:not([data-value="${seedDept}"])`).first();
  234 |     await expect(otherDept, `the department list should offer a department other than ${seedDept}`).toBeVisible();
  235 |     const newDept = (await otherDept.getAttribute('data-value')) ?? '';
  236 |     await otherDept.click();
  237 |     const desigTrigger = page.getByRole('combobox').filter({ hasText: /Select designation/i }).last();
  238 |     await expect(desigTrigger).toBeEnabled({ timeout: 15_000 });
  239 |     await desigTrigger.click();
  240 |     await page.locator('[role="option"]').first().click();
  241 |     await page.getByRole('radio', { name: /Current assignment/i }).last().check();
  242 |     expect(await save(page), 'HRMS update after adding the new current assignment').toBe(true);
  243 | 
  244 |     await expect.poll(async () => {
  245 |       const emp = await readEmployee(auth, code);
  246 |       return (emp.assignments || []).map((a) => `${a.department}:${a.isCurrentAssignment ? 'current' : 'closed'}`).sort();
  247 |     }, { message: `${newDept} should be the current assignment and ${seedDept} closed` })
  248 |       .toEqual([`${newDept}:current`, `${seedDept}:closed`].sort());
  249 |   });
  250 | 
  251 |   test('an admin changes a saved employee\'s mobile number to another that fits the MDMS rule @CMS/142', {
  252 |     annotation: {
  253 |       type: 'description',
  254 |       description: `CMS/142: employee update accepts a mobile number by the tenant's MDMS rule, not by a fixed 10-digit rule.
  255 | 
  256 | Steps:
  257 | 1. Seed an employee. Build a second number from the MDMS mobile rule (its length is recorded on the test).
  258 | 2. Edit: replace the mobile number with it; the field is not marked invalid → Save.
  259 | 3. HRMS returns the new number for the employee.`,
  260 |     },
  261 |     tag: ['@persona:admin', '@area:configurator-manage', '@area:hrms', '@layer:ui', '@kind:functional'],
  262 |   }, async ({ page }, testInfo) => {
  263 |     const auth = loadAuth();
  264 |     const { leafPath } = getProfile().boundary;
  265 |     const code = testCode(testInfo, 'EMP_MOB');
  266 |     const first = await seedEmployee(auth, code, leafPath[leafPath.length - 1]);
  267 |     let next = generateValidMobile(mobileRule);
  268 |     while (next === first) next = generateValidMobile(mobileRule);
  269 |     test.info().annotations.push({ type: 'mobile-rule', description: `${TENANT}: ${mobileRule.pattern} (${mobileRule.minLength}-${mobileRule.maxLength} digits)` });
  270 | 
  271 |     await openEdit(page, code);
  272 |     const mobile = page.locator('input[name="user.mobileNumber"]');
  273 |     await expect(mobile).toHaveValue(first);
  274 |     await mobile.fill(next);
  275 |     await mobile.blur();
  276 |     await expect(mobile).not.toHaveAttribute('aria-invalid', 'true');
  277 |     expect(await save(page), 'HRMS update after the mobile change').toBe(true);
  278 |     await expect.poll(async () => String((await readEmployee(auth, code)).user?.mobileNumber)).toBe(next);
  279 |   });
  280 | 
  281 |   test('a saved employee can be edited but not deleted, and its code is locked @EN2.20/052', {
  282 |     annotation: {
  283 |       type: 'description',
  284 |       description: `EN2.20/052: saved employees can't be deleted; their unique code can't be edited, while their other details can.
  285 | 
  286 | Steps:
  287 | 1. Seed an employee and find it in the employee list.
  288 | 2. The list row offers no Delete action, and neither does its Show page (which offers Edit).
  289 | 3. On Edit, the Employee Code field is disabled and the Name field is editable.`,
  290 |     },
  291 |     tag: ['@persona:admin', '@area:configurator-manage', '@area:hrms', '@layer:ui', '@kind:functional'],
  292 |   }, async ({ page }, testInfo) => {
  293 |     const auth = loadAuth();
  294 |     const { leafPath } = getProfile().boundary;
  295 |     const code = testCode(testInfo, 'EMP_NODEL');
  296 |     await seedEmployee(auth, code, leafPath[leafPath.length - 1]);
  297 | 
  298 |     await page.goto(LIST_PATH);
  299 |     await page.locator('#main-content').getByPlaceholder(/search/i).first().fill(code);
  300 |     const row = page.getByRole('row').filter({ hasText: code });
  301 |     await expect(row).toBeVisible({ timeout: 20_000 });
  302 |     await expect(row.getByRole('button', { name: /delete/i })).toHaveCount(0);
  303 | 
  304 |     await row.getByRole('cell').first().click();
  305 |     const edit = page.getByRole('button', { name: /^Edit$/i });
  306 |     await expect(edit).toBeVisible();
  307 |     await expect(page.locator('#main-content').getByRole('button', { name: /delete/i })).toHaveCount(0);
```