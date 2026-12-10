# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/departments.spec.ts >> manage/departments >> 2. single create → edit → deactivate round-trip
- Location: tests/admin/departments.spec.ts:201:7

# Error details

```
Test timeout of 120000ms exceeded.
```

```
Error: locator.fill: Test timeout of 120000ms exceeded.
Call log:
  - waiting for getByLabel(/^Name/i)

```

# Test source

```ts
  125 |     const dataRows = page.getByRole('row').filter({ has: page.getByRole('cell') });
  126 |     await expect(dataRows.first()).toBeVisible();
  127 |     const initialCount = await dataRows.count();
  128 |     expect(initialCount, 'list should render at least one department').toBeGreaterThan(0);
  129 | 
  130 |     const search = page.getByPlaceholder(/search/i).first();
  131 |     await expect(search).toBeVisible();
  132 | 
  133 |     // --- Search that matches nothing must empty the table ---
  134 |     await search.fill('zzz_no_such_dept_string');
  135 |     // toHaveCount auto-retries, so this rides out the grid's debounce instead
  136 |     // of racing it.
  137 |     await expect(dataRows).toHaveCount(0);
  138 |     await expect(page.getByText(/no records/i).first()).toBeVisible();
  139 | 
  140 |     // --- Search for a real code must leave ONLY rows that match it ---
  141 |     await search.fill(probeCode);
  142 |     await expect(dataRows.filter({ hasText: probeCode }).first()).toBeVisible();
  143 |     await expect
  144 |       .poll(
  145 |         async () => {
  146 |           const texts = await dataRows.allTextContents();
  147 |           return (
  148 |             texts.length > 0 &&
  149 |             texts.every((t) => t.toLowerCase().includes(probeCode.toLowerCase()))
  150 |           );
  151 |         },
  152 |         { message: `every row left after searching "${probeCode}" should match it` },
  153 |       )
  154 |       .toBe(true);
  155 |     if (initialCount > 1) {
  156 |       // Strict narrowing — a code search cannot leave the full list behind.
  157 |       await expect
  158 |         .poll(() => dataRows.count(), { message: 'search should strictly narrow the list' })
  159 |         .toBeLessThan(initialCount);
  160 |     }
  161 | 
  162 |     // Reset search before the status filter so the two compose predictably.
  163 |     await search.fill('');
  164 |     await expect(dataRows).toHaveCount(initialCount);
  165 | 
  166 |     // --- Status filter ---
  167 |     // SelectFilterInput renders a Radix trigger whose only label is the
  168 |     // SelectValue placeholder, so there is no <label> to target and no
  169 |     // accessible name — getByLabel(/^Status$/i) matched nothing, which is why
  170 |     // the old assertions never ran. Match the trigger by the text it shows in
  171 |     // each of its states instead.
  172 |     const statusFilter = page
  173 |       .getByRole('combobox')
  174 |       .filter({ hasText: /^(Status|Active|Inactive)$/ })
  175 |       .first();
  176 |     await expect(statusFilter).toBeVisible();
  177 |     const rowsMarkedActive = dataRows.filter({
  178 |       has: page.getByRole('cell', { name: /^Active$/ }),
  179 |     });
  180 | 
  181 |     // Status = Active → non-empty, and every row is marked Active.
  182 |     await statusFilter.click();
  183 |     await page.getByRole('option', { name: /^Active$/i }).click();
  184 |     await expect(rowsMarkedActive.first()).toBeVisible();
  185 |     await expect
  186 |       .poll(
  187 |         async () => (await dataRows.count()) - (await rowsMarkedActive.count()),
  188 |         { message: 'Status=Active should leave no non-Active rows' },
  189 |       )
  190 |       .toBe(0);
  191 |     const activeCount = await dataRows.count();
  192 |     expect(activeCount).toBeGreaterThan(0);
  193 | 
  194 |     // Status = Inactive → not one of those Active rows survives. This is the
  195 |     // assertion the old `inactiveCount >= 0` tautology should have been.
  196 |     await statusFilter.click();
  197 |     await page.getByRole('option', { name: /^Inactive$/i }).click();
  198 |     await expect(rowsMarkedActive).toHaveCount(0);
  199 |   });
  200 | 
  201 |   test('2. single create → edit → deactivate round-trip', {
  202 |     annotation: {
  203 |       type: 'description',
  204 |       description: `Drives a full UI lifecycle on a Department record: create → show → edit name → deactivate (with DeactivationGuard banner check) → confirm row appears under the Inactive status filter. Catches regressions in any of the four CRUD-ish surfaces in one walk. The Department schema only allows {code, name, active} (additionalProperties:false), so the form has no Description field — the edit round-trip mutates the name instead.
  205 | 
  206 | Steps:
  207 | 1. Generate a unique code + name; track for cleanup.
  208 | 2. Create: navigate to /create; fill Name + Code (force PW_ value); click Create; wait for navigation back to LIST_PATH.
  209 | 3. Verify in list: search for code, click matching row.
  210 | 4. Show: assert the created name is visible.
  211 | 5. Edit: click Edit; change Name to "<name> edited"; Save; assert new name is visible.
  212 | 6. Deactivate: click Edit again; uncheck Active; assert a deactivation banner matching /depend|in use|will affect/i is visible within 10s; click Save.
  213 | 7. Back at the list, if Status filter exists, switch to Inactive; search for code; assert the row is visible.
  214 | 
  215 | Guard banner check is loose because exact wording depends on dependency type and may include 0-count designations.`,
  216 |     },
  217 |     tag: ['@area:configurator-manage', '@area:hrms', '@kind:regression', '@layer:ui', '@persona:admin'] }, async ({ page }, testInfo) => {
  218 |     const code = testCode(testInfo, 'DEPT_RT');
  219 |     const name = `PW Roundtrip ${code}`;
  220 |     createdCodes.add(code);
  221 | 
  222 |     // --- Create ---
  223 |     await page.goto(`${LIST_PATH}/create`);
  224 | 
> 225 |     await page.getByLabel(/^Name/i).fill(name);
      |                                     ^ Error: locator.fill: Test timeout of 120000ms exceeded.
  226 |     // Code may be auto-derived from name; force it to our PW_ value.
  227 |     const codeInput = page.getByLabel(/^Code/i);
  228 |     await codeInput.fill('');
  229 |     await codeInput.fill(code);
  230 |     // No Description field — the Department schema only allows {code, name,
  231 |     // active} (additionalProperties:false), so the form dropped it.
  232 | 
  233 |     await Promise.all([
  234 |       page.waitForURL(LIST_PATH, { timeout: 30_000 }),
  235 |       page.getByRole('button', { name: /^Create$/ }).click(),
  236 |     ]);
  237 | 
  238 |     // --- Verify in list, then open Show ---
  239 |     await page.getByPlaceholder(/search/i).first().fill(code);
  240 |     await page.waitForLoadState('networkidle').catch(() => {});
  241 |     const row = page.getByRole('row').filter({ hasText: code });
  242 |     await expect(row).toBeVisible();
  243 |     await row.click();
  244 | 
  245 |     // Show page — verify the name we created. The list row that led us here
  246 |     // stays mounted, so the name can resolve to >1 node; assert on the first.
  247 |     await expect(page.getByText(name).first()).toBeVisible();
  248 | 
  249 |     // --- Edit the name (the only editable free-text field) ---
  250 |     const editedName = `${name} edited`;
  251 |     await page.getByRole('button', { name: /^Edit$/i }).click();
  252 |     const nameInput = page.getByLabel(/^Name/i);
  253 |     await nameInput.fill(editedName);
  254 | 
  255 |     await page.getByRole('button', { name: /^Save$/i }).click();
  256 |     await expect(page.getByText(editedName).first()).toBeVisible();
  257 | 
  258 |     // After Save the edit form returns to the LIST (DigitEdit redirect default),
  259 |     // so reopen the record's Show page before the deactivate edit — otherwise the
  260 |     // top-level "Edit" button doesn't exist on the list and the click hangs.
  261 |     await page.getByPlaceholder(/search/i).first().fill(code);
  262 |     await page.waitForLoadState('networkidle').catch(() => {});
  263 |     await page.getByRole('row').filter({ hasText: code }).first().click();
  264 | 
  265 |     // --- Deactivate ---
  266 |     await page.getByRole('button', { name: /^Edit$/i }).click();
  267 |     const activeCheckbox = page.getByLabel(/^Active$/i);
  268 |     await activeCheckbox.uncheck({ force: true });
  269 |     // DeactivationGuard banner should appear with dependency counts.
  270 |     // We assert presence loosely — exact wording depends on dependency
  271 |     // type and may include 0-count designations.
  272 |     await expect(
  273 |       page.getByText(/depend|in use|will affect/i).first(),
  274 |     ).toBeVisible({ timeout: 10_000 });
  275 | 
  276 |     await page.getByRole('button', { name: /^Save$/i }).click();
  277 | 
  278 |     // Back to list — switch the status filter to Inactive and verify the
  279 |     // row appears there (and not in Active).
  280 |     await page.goto(LIST_PATH);
  281 |     const statusFilter = page.getByLabel(/^Status$/i);
  282 |     if (await statusFilter.isVisible().catch(() => false)) {
  283 |       await statusFilter.click();
  284 |       await page.getByRole('option', { name: /Inactive/i }).click();
  285 |       await page.waitForLoadState('networkidle').catch(() => {});
  286 |       await page.getByPlaceholder(/search/i).first().fill(code);
  287 |       await page.waitForLoadState('networkidle').catch(() => {});
  288 |       await expect(page.getByRole('row').filter({ hasText: code })).toBeVisible();
  289 |     }
  290 |   });
  291 | 
  292 |   test('3. bulk import — happy path creates 5 rows', {
  293 |     annotation: {
  294 |       type: 'description',
  295 |       description: `Drives the Department bulk-import flow: build a 5-row xlsx, upload via the dropzone, verify "5 valid" preview, click Create, verify "5 created", then sanity-check via API that all 5 codes exist and are active.
  296 | 
  297 | Steps:
  298 | 1. Generate 5 unique codes via testCodeIndexed; track all for cleanup.
  299 | 2. Navigate to /departments/bulk.
  300 | 3. Build xlsx via buildDepartmentXlsx (single 'Department' sheet, columns code/name/description).
  301 | 4. Upload via input[type="file"]; setInputFiles with the buffer + xlsx mime type.
  302 | 5. Wait for /5\\s*(valid|rows)/i within 30s.
  303 | 6. Click button matching /Create\\s+\\d+\\s+(department|row)s?/i.
  304 | 7. Wait for /5\\s*(created|success)/i within 60s.
  305 | 8. searchByCodes(codes) via API; assert all 5 returned with isActive !== false.
  306 | 
  307 | Loose regex on "department|row" tolerates UI label changes between Create-N-departments and Create-N-rows variants.`,
  308 |     },
  309 |     tag: ['@area:configurator-manage', '@area:hrms', '@kind:happy-path', '@layer:ui', '@persona:admin'] }, async ({ page }, testInfo) => {
  310 |     const codes = Array.from({ length: 5 }, (_, i) =>
  311 |       testCodeIndexed(testInfo, 'DEPT_BULK', i + 1),
  312 |     );
  313 |     codes.forEach((c) => createdCodes.add(c));
  314 | 
  315 |     await page.goto(`${LIST_PATH}/bulk`);
  316 | 
  317 |     // Build the upload XLSX in-memory matching the export template's
  318 |     // single 'Department' sheet with code/name/description headers.
  319 |     const buffer = await buildDepartmentXlsx(
  320 |       codes.map((c, i) => ({
  321 |         code: c,
  322 |         name: `PW Dept ${i + 1}`,
  323 |         description: 'Bulk import smoke',
  324 |       })),
  325 |     );
```