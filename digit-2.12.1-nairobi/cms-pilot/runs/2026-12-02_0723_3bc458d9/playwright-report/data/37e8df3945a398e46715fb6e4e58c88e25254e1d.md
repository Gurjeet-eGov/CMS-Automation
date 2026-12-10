# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/departments.spec.ts >> manage/departments >> 3. bulk import — happy path creates 5 rows
- Location: tests/admin/departments.spec.ts:292:7

# Error details

```
Test timeout of 120000ms exceeded.
```

```
Error: locator.setInputFiles: Test timeout of 120000ms exceeded.
Call log:
  - waiting for locator('input[type="file"]').first()

```

# Test source

```ts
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
  326 | 
  327 |     // Upload via the file input. The bulk import page renders a
  328 |     // dropzone backed by an <input type="file">.
  329 |     const fileInput = page.locator('input[type="file"]').first();
> 330 |     await fileInput.setInputFiles({
      |     ^ Error: locator.setInputFiles: Test timeout of 120000ms exceeded.
  331 |       name: 'departments.xlsx',
  332 |       mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  333 |       buffer,
  334 |     });
  335 | 
  336 |     // Preview should show 5 valid rows.
  337 |     await expect(page.getByText(/5\s*(valid|rows)/i).first()).toBeVisible({
  338 |       timeout: 30_000,
  339 |     });
  340 | 
  341 |     // Click "Create 5 departments" (label varies — match a flexible button).
  342 |     const createBtn = page.getByRole('button', {
  343 |       name: /Create\s+\d+\s+(department|row)s?/i,
  344 |     });
  345 |     await expect(createBtn).toBeVisible();
  346 |     await createBtn.click();
  347 | 
  348 |     // Complete screen — should report 5 created / 0 failed.
  349 |     // RC8: completion copy is "Created 5 departments" (number AFTER the
  350 |     // word), not "5 created" — accept either order.
  351 |     await expect(
  352 |       page.getByText(/(?:created\s+5|5\s+(?:created|success))/i).first(),
  353 |     ).toBeVisible({
  354 |       timeout: 60_000,
  355 |     });
  356 | 
  357 |     // Sanity-check via the API that all 5 codes landed and are active.
  358 |     const auth = loadAuth();
  359 |     const records = await searchByCodes(auth, codes);
  360 |     expect(records.length).toBe(5);
  361 |     for (const r of records) expect(r.isActive).not.toBe(false);
  362 |   });
  363 | 
  364 |   test('4. bulk import — duplicate code rejected client-side', {
  365 |     annotation: {
  366 |       type: 'description',
  367 |       description: `Bulk-import edge case: when an xlsx contains a row whose code already exists on the tenant, the duplicate row is flagged as Error/Invalid and the Create button reflects the reduced valid count (e.g. "Create 2 departments" instead of 3). Confirms client-side dedup happens BEFORE the create batch is sent.
  368 | 
  369 | Steps:
  370 | 1. Seed an existing department via mdmsCreate; track for cleanup.
  371 | 2. Generate 2 fresh codes; track for cleanup.
  372 | 3. Build xlsx with 1 dup row + 2 fresh rows.
  373 | 4. Navigate to /departments/bulk; upload.
  374 | 5. Assert /already\\s+exists|duplicate/i text is visible within 30s.
  375 | 6. Assert button matching /Create\\s+2\\s+(department|row)s?/i is visible (the dup is excluded from the count).
  376 | 
  377 | Catches a regression where the dup detection fails and all 3 rows would be sent — half of which would fail server-side.`,
  378 |     },
  379 |     tag: ['@area:configurator-manage', '@area:hrms', '@kind:edge-case', '@layer:ui', '@persona:admin'] }, async ({
  380 |     page,
  381 |   }, testInfo) => {
  382 |     // First, seed an existing record via the API so we know its code is
  383 |     // already on the tenant.
  384 |     const auth = loadAuth();
  385 |     const existingCode = testCode(testInfo, 'DEPT_EXIST');
  386 |     createdCodes.add(existingCode);
  387 |     // Department schema is additionalProperties:false — no `description` key
  388 |     // (the sibling configurator-mdms-fixes spec asserts that rejection).
  389 |     await mdmsCreate(auth, TENANT_CODE, SCHEMA, existingCode, {
  390 |       code: existingCode,
  391 |       name: 'PW Existing',
  392 |       active: true,
  393 |     });
  394 | 
  395 |     const newCodes = Array.from({ length: 2 }, (_, i) =>
  396 |       testCodeIndexed(testInfo, 'DEPT_DUP', i + 1),
  397 |     );
  398 |     newCodes.forEach((c) => createdCodes.add(c));
  399 | 
  400 |     // XLSX has 1 dup row + 2 fresh rows.
  401 |     const buffer = await buildDepartmentXlsx([
  402 |       { code: existingCode, name: 'PW Dup', description: 'dup row' },
  403 |       { code: newCodes[0], name: 'PW Dup1', description: 'fresh' },
  404 |       { code: newCodes[1], name: 'PW Dup2', description: 'fresh' },
  405 |     ]);
  406 | 
  407 |     await page.goto(`${LIST_PATH}/bulk`);
  408 |     await page.locator('input[type="file"]').first().setInputFiles({
  409 |       name: 'departments-dup.xlsx',
  410 |       mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  411 |       buffer,
  412 |     });
  413 | 
  414 |     // The duplicate row should be marked Error / Invalid; reason mentions
  415 |     // the code already exists.
  416 |     await expect(
  417 |       page.getByText(/already\s+exists|duplicate/i).first(),
  418 |     ).toBeVisible({ timeout: 30_000 });
  419 | 
  420 |     // 2 valid rows remain — the Create button text reflects that count.
  421 |     await expect(
  422 |       page.getByRole('button', { name: /Create\s+2\s+(department|row)s?/i }),
  423 |     ).toBeVisible();
  424 |   });
  425 | 
  426 |   test('5a. Show page renders "Related" reverse references (complaint-types + employees)', {
  427 |     annotation: {
  428 |       type: 'description',
  429 |       description: `Asserts the Department Show page renders the "Related" section with both "Complaint Categories" ("Complaint Types" before #2243) and "Employees" sub-lists. Both should render even when empty. Picks the first non-PW_ active department to probe — avoids depending on any specific seed code.
  430 | 
```