# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/departments.spec.ts >> manage/departments >> 5a. Show page renders "Related" reverse references (complaint-types + employees)
- Location: tests/admin/departments.spec.ts:426:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText(/^Related$/i).first()
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 15000ms
  - waiting for getByText(/^Related$/i).first()

```

# Test source

```ts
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
  431 | Steps:
  432 | 1. mdmsSearch for active departments (limit 20).
  433 | 2. Pick the first record where isActive !== false AND uniqueIdentifier doesn't start with 'PW_'.
  434 | 3. test.skip if no such record.
  435 | 4. Navigate to /departments/<code>/show.
  436 | 5. Assert text /^Related$/i is visible.
  437 | 6. Assert the complaint-categories list settles: its reverse-ref-complaint-hierarchy hook reaches data-state empty|loaded (a failed lookup reports "error" and fails). Builds without the hook: "Complaint Categories" / "No complaint categories found" (older: "Complaint Types" / "No complaint types found") is visible.
  438 | 7. Same for the employees list (reverse-ref-employees; fallback "Employees" / "No employees found").
  439 | 
  440 | Doesn't assert what's INSIDE the related lists — that depends on tenant content. Only that the section structure renders and each lookup succeeded.`,
  441 |     },
  442 |     tag: ['@area:configurator-manage', '@area:hrms', '@kind:regression', '@layer:ui', '@persona:admin'] }, async ({
  443 |     page,
  444 |   }) => {
  445 |     // Probe whichever real (non-scratch) department the deployment seeded —
  446 |     // avoids depending on any specific code.
  447 |     //
  448 |     // This used to page the schema unfiltered (`{ limit: 20 }`). On a
  449 |     // deployment polluted with soft-deleted PW_ scratch departments (measured
  450 |     // 147 rows, only 3 active) the first 20 rows are ALL inactive, so the
  451 |     // find() returned undefined and the test skipped permanently — the data
  452 |     // was present, just unreachable behind a page of junk. Push isActive to
  453 |     // the server so pagination runs over the ACTIVE set.
  454 |     const auth = loadAuth();
  455 |     const deptCandidates = await mdmsSearch(auth, TENANT_CODE, SCHEMA, {
  456 |       limit: 200,
  457 |       isActive: true,
  458 |     });
  459 |     const realDept = findRealRecord(deptCandidates);
  460 |     test.skip(!realDept, 'No seeded department to probe reverse references on');
  461 | 
  462 |     await page.goto(`${LIST_PATH}/${encodeURIComponent(realDept!.uniqueIdentifier)}/show`);
  463 | 
  464 |     // The "Related" section and both of its sub-lists.
  465 |     //
  466 |     // ReverseReferenceList renders EITHER "<Label>" + a count badge (when the
  467 |     // reverse lookup found rows) OR the sentence "No <label> found" (when it
  468 |     // didn't) — it never renders the bare label in the empty case. The old
  469 |     // assertion anchored on /^Employees$/i, which therefore could not match a
  470 |     // department with no employees assigned to it; it was unreachable rather
  471 |     // than wrong about the feature. Accept either rendering, which is what
  472 |     // "the section structure renders even when empty" actually means.
  473 |     //
  474 |     // Each list is found by its reverse-ref-<resource> hook (#2352), which also
  475 |     // reports data-state — so a failed lookup, which shows the same "No …
  476 |     // found" copy, fails instead of passing as empty. Builds without the hook
  477 |     // fall back to the label; #2243 renamed "Complaint Types" → "Complaint
  478 |     // Categories", so the fallback accepts both.
> 479 |     await expect(page.getByText(/^Related$/i).first()).toBeVisible();
      |                                                        ^ Error: expect(locator).toBeVisible() failed
  480 |     await expectRelatedListSettled(
  481 |       page,
  482 |       'complaint-hierarchy',
  483 |       page.getByText(/^(Complaint (Types|Categories)|No complaint (types|categories) found)$/i),
  484 |     );
  485 |     await expectRelatedListSettled(page, 'employees', page.getByText(/^(Employees|No employees found)$/i));
  486 |   });
  487 | 
  488 |   test('5b. deactivation guard probes designation + employee APIs', {
  489 |     annotation: {
  490 |       type: 'description',
  491 |       description: `Confirms the DeactivationGuard's two probes fire when an admin tries to deactivate a department: (1) it counts designations referencing the department (visible in the banner), and (2) it can reach HRMS to count employees. Seeds a designation linked to a fresh dept so the count is at least 1.
  492 | 
  493 | Steps:
  494 | 1. Generate dept code + designation code; track dept for cleanup.
  495 | 2. mdmsCreate a fresh Department; mdmsCreate a Designation linked to it.
  496 | 3. Annotate the test with the seed designation code.
  497 | 4. Navigate to /departments/<deptCode>/show; click Edit; uncheck Active.
  498 | 5. Assert a banner matching /designation|depend|in use/i is visible within 10s.
  499 | 6. Click Cancel — don't actually persist deactivation.
  500 | 7. cleanupMdms the seeded designation inline (it's on a separate schema not handled by afterAll).
  501 | 8. Sanity: employeeSearch with limit 1 — assert response is an array (HRMS reachable).
  502 | 
  503 | Tests both halves of the guard's data dependencies in one walk.`,
  504 |     },
  505 |     tag: ['@area:configurator-manage', '@area:hrms', '@kind:regression', '@layer:ui', '@persona:admin'] }, async ({
  506 |     page,
  507 |   }, testInfo) => {
  508 |     // Seed a department with a designation linked to it, so the guard's
  509 |     // "designations referencing this department" probe returns >= 1.
  510 |     const auth = loadAuth();
  511 |     const deptCode = testCode(testInfo, 'DEPT_GUARD');
  512 |     createdCodes.add(deptCode);
  513 |     // No `description` — Department schema is additionalProperties:false.
  514 |     await mdmsCreate(auth, TENANT_CODE, SCHEMA, deptCode, {
  515 |       code: deptCode,
  516 |       name: `PW Guard Dept ${deptCode}`,
  517 |       active: true,
  518 |     });
  519 |     const desigCode = testCode(testInfo, 'DEPT_GUARD_DESIG');
  520 |     await mdmsCreate(auth, TENANT_CODE, 'common-masters.Designation', desigCode, {
  521 |       code: desigCode,
  522 |       name: `PW Guard Desig ${desigCode}`,
  523 |       description: 'For guard probe',
  524 |       department: [deptCode],
  525 |       active: true,
  526 |     });
  527 |     // Track for cleanup — designation sits on its own schema so reuse
  528 |     // createdCodes is wrong; cleanup it directly in this test's teardown.
  529 |     test.info().annotations.push({ type: 'seed', description: `desig=${desigCode}` });
  530 | 
  531 |     await page.goto(`${LIST_PATH}/${encodeURIComponent(deptCode)}/show`);
  532 |     await page.getByRole('button', { name: /^Edit$/i }).click();
  533 |     await page.getByLabel(/^Active$/i).uncheck({ force: true });
  534 | 
  535 |     // Banner references the designation count (>= 1).
  536 |     await expect(
  537 |       page.getByText(/designation|depend|in use/i).first(),
  538 |     ).toBeVisible({ timeout: 10_000 });
  539 | 
  540 |     // Cancel — don't persist deactivation.
  541 |     await page.getByRole('button', { name: /^Cancel$/i }).click();
  542 | 
  543 |     // Cleanup the seeded designation inline — departments.afterAll only
  544 |     // handles the departments schema.
  545 |     await cleanupMdms([desigCode], 'common-masters.Designation', TENANT_CODE, auth);
  546 | 
  547 |     // Sanity — the employee probe hits HRMS; ensure HRMS is reachable at
  548 |     // all so a silent 500 here doesn't let the banner slip past in future.
  549 |     const employees = await employeeSearch(auth, TENANT_CODE, { limit: 1 });
  550 |     expect(Array.isArray(employees)).toBe(true);
  551 |   });
  552 | 
  553 |   test('5c. API update round-trip preserves auditDetails on a department', {
  554 |     annotation: {
  555 |       type: 'description',
  556 |       description: `Pure-API check that mdmsUpdate preserves the auditDetails block: lastModifiedTime should advance to >= the original createdTime. Ensures the data provider doesn't strip auditDetails (which would break list ordering by recency, related-row recency badges, etc).
  557 | 
  558 | Steps:
  559 | 1. Generate a unique code; track for cleanup.
  560 | 2. mdmsCreate a Department with name 'PW Audit <code>' (schema only allows {code, name, active}).
  561 | 3. mdmsSearch for [code]; capture pre record.
  562 | 4. Assert pre.auditDetails is truthy.
  563 | 5. Dynamically import mdmsUpdate; mutate pre.data.name to 'PW Audit Edited via API'.
  564 | 6. mdmsUpdate(auth, pre, true); capture updated.
  565 | 7. Assert updated.data.name === 'PW Audit Edited via API'.
  566 | 8. If both lastModifiedTime and createdTime are present, assert lastModifiedTime >= createdTime.
  567 | 
  568 | Pure-API — exercises the dataProvider logic the UI uses for save without going through the form. Uses the name field (not the dropped description) as the mutated field.`,
  569 |     },
  570 |     tag: ['@area:configurator-manage', '@area:hrms', '@kind:regression', '@layer:ui', '@persona:admin'] }, async ({}, testInfo) => {
  571 |     const auth = loadAuth();
  572 |     const code = testCode(testInfo, 'DEPT_AUDIT');
  573 |     createdCodes.add(code);
  574 | 
  575 |     // No `description` — Department schema is additionalProperties:false.
  576 |     await mdmsCreate(auth, TENANT_CODE, SCHEMA, code, {
  577 |       code,
  578 |       name: `PW Audit ${code}`,
  579 |       active: true,
```