# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/complaint-types.spec.ts >> manage/complaint-types >> 4. department reference filter narrows the list
- Location: tests/admin/complaint-types.spec.ts:261:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('row').filter({ has: getByRole('cell') }).first()
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 15000ms
  - waiting for getByRole('row').filter({ has: getByRole('cell') }).first()

```

# Test source

```ts
  227 |       limit: 5,
  228 |     });
  229 |     expect(
  230 |       cityHit.length,
  231 |       `complaint-type created at ${TENANT_CODE} should be visible from ${CITY_TENANT}`,
  232 |     ).toBeGreaterThan(0);
  233 | 
  234 |     // --- Edit SLA ---
  235 |     await page.getByPlaceholder(/search/i).first().fill(code);
  236 |     await page.waitForLoadState('networkidle').catch(() => {});
  237 |     const row = page.getByRole('row').filter({ hasText: code });
  238 |     await expect(row).toBeVisible();
  239 |     await row.click();
  240 | 
  241 |     await page.getByRole('button', { name: /^Edit$/i }).click();
  242 |     const sla = page.getByLabel(/SLA/i);
  243 |     await sla.fill('72');
  244 |     await page.getByRole('button', { name: /^Save$/i }).click();
  245 | 
  246 |     // --- Verify SLA persisted via MDMS ---
  247 |     const afterEdit = await mdmsSearch(auth, TENANT_CODE, SCHEMA, {
  248 |       uniqueIdentifiers: [storedId(code)],
  249 |       limit: 5,
  250 |     });
  251 |     expect(afterEdit.length).toBeGreaterThan(0);
  252 |     expect((afterEdit[0].data as Record<string, unknown>).slaHours).toBe(72);
  253 |   });
  254 | 
  255 |   // NOTE: the former test 3 ("bulk import — happy path") was removed — there
  256 |   // is no /complaint-types/bulk route (App.tsx only wires bulk import for
  257 |   // employees, departments, designations, and localization). Complaint types
  258 |   // are created one at a time via the ComplaintTypeCreate form (test 2) or
  259 |   // seeded via MDMS directly (test 5).
  260 | 
  261 |   test('4. department reference filter narrows the list', {
  262 |     annotation: {
  263 |       type: 'description',
  264 |       description: `Validates the Department filter on the complaint-types list: picking a department must narrow the rendered rows to exactly the complaint types that reference it.
  265 | 
  266 | Steps:
  267 | 1. Via MDMS, find an active leaf complaint type carrying a \`department\` (preferring a non-scratch one), then resolve that department's display name from common-masters.Department. Skip only if the deployment has no such pairing at all.
  268 | 2. Navigate to /configurator/manage/complaint-hierarchy; count the unfiltered DATA rows (rows containing role=cell).
  269 | 3. Open the Department filter (a Radix combobox showing "Department" until a value is picked) and select the resolved department by name.
  270 | 4. Assert the known complaint type's row survives the filter.
  271 | 5. Assert EVERY rendered row references that department (label or code) — vacuously-true empty results are excluded by step 4.
  272 | 6. Assert the row count strictly dropped versus the unfiltered list.
  273 | 
  274 | All row reads are auto-retrying expect()/expect.poll() — the grid debounces filter changes, so a bare count() straight after selecting reads the PRE-filter list.
  275 | 
  276 | The filter itself did not exist before: ComplaintTypeList passed no \`filters\` to DigitList, so this test skipped unconditionally on "Department filter not present on this build". It is now declared alongside SearchFilterInput, mirroring DesignationList.`,
  277 |     },
  278 |     tag: ['@area:configurator-manage', '@area:pgr', '@kind:regression', '@layer:ui', '@persona:admin'] }, async ({ page }) => {
  279 |     // Resolve the department to filter by from live data — never a literal.
  280 |     const auth = loadAuth();
  281 |     const [types, depts] = await Promise.all([
  282 |       mdmsSearch(auth, TENANT_CODE, SCHEMA, { limit: 500, isActive: true }),
  283 |       mdmsSearch(auth, TENANT_CODE, DEPT_SCHEMA, { limit: 200, isActive: true }),
  284 |     ]);
  285 | 
  286 |     const deptOf = (r: MdmsRecord) => {
  287 |       const raw = (r.data as Record<string, unknown>)?.department;
  288 |       return Array.isArray(raw) ? (raw[0] as string | undefined) : (raw as string | undefined);
  289 |     };
  290 |     // ComplaintHierarchy junk left by previous runs is created ACTIVE, so
  291 |     // isActive alone doesn't separate it from real data here — the PW_ prefix
  292 |     // does. Prefer a real leaf; fall back to any leaf with a department.
  293 |     const leaves = types.filter((r) => deptOf(r));
  294 |     const leaf =
  295 |       leaves.find((r) => !SCRATCH_CODE.test(String(r.uniqueIdentifier))) ?? leaves[0];
  296 |     const deptCode = leaf ? deptOf(leaf) : undefined;
  297 |     const deptRecord = depts.find(
  298 |       (d) =>
  299 |         String(d.uniqueIdentifier) === deptCode ||
  300 |         String((d.data as Record<string, unknown>)?.code ?? '') === deptCode,
  301 |     );
  302 |     test.skip(
  303 |       !leaf || !deptRecord,
  304 |       'No active complaint type linked to an active department on this deployment',
  305 |     );
  306 | 
  307 |     // The list renders the department via EntityLink, which shows the
  308 |     // department NAME when it resolves and falls back to the raw code when it
  309 |     // does not — accept either.
  310 |     const deptName = String(
  311 |       (deptRecord!.data as Record<string, unknown>)?.name ?? deptRecord!.uniqueIdentifier,
  312 |     );
  313 |     // The list's "Service Code" column renders the record's `code` field, NOT its
  314 |     // MDMS uniqueIdentifier. Those differ for ComplaintHierarchy because mdms-v2
  315 |     // derives the identifier as `<hierarchyType>.<code>` (see storedId above):
  316 |     //   uniqueIdentifier "PGR.BurningOfGarbage"  vs  code "BurningOfGarbage"
  317 |     // Matching the row on the identifier therefore never finds it, and the test
  318 |     // failed as though the department filter had hidden a row it never rendered.
  319 |     const serviceCode = String(
  320 |       (leaf!.data as Record<string, unknown>)?.code ?? leaf!.uniqueIdentifier,
  321 |     );
  322 | 
  323 |     await page.goto(LIST_PATH);
  324 | 
  325 |     // DATA rows only — the header row holds columnheaders, not cells.
  326 |     const dataRows = page.getByRole('row').filter({ has: page.getByRole('cell') });
> 327 |     await expect(dataRows.first()).toBeVisible();
      |                                    ^ Error: expect(locator).toBeVisible() failed
  328 |     const unfilteredCount = await dataRows.count();
  329 |     expect(unfilteredCount).toBeGreaterThan(0);
  330 | 
  331 |     // ReferenceFilterInput renders a Radix trigger with no <label> and no
  332 |     // accessible name — its only label is the SelectValue placeholder, so match
  333 |     // on the text it displays (the placeholder before selection, the chosen
  334 |     // department's name after).
  335 |     const filter = page
  336 |       .getByRole('combobox')
  337 |       .filter({ hasText: new RegExp(`^(Department|${escapeRe(deptName)})$`) })
  338 |       .first();
  339 |     await expect(filter).toBeVisible();
  340 |     await filter.click();
  341 |     await page.getByRole('option', { name: new RegExp(`^${escapeRe(deptName)}$`) }).click();
  342 | 
  343 |     // The known complaint type must survive the filter — this also rules out a
  344 |     // vacuously-true "every row matches" over an empty result set.
  345 |     await expect(dataRows.filter({ hasText: serviceCode }).first()).toBeVisible();
  346 | 
  347 |     // ...and every row left must reference that department.
  348 |     const needle = deptName.toLowerCase();
  349 |     const codeNeedle = String(deptCode).toLowerCase();
  350 |     await expect
  351 |       .poll(
  352 |         async () => {
  353 |           const texts = await dataRows.allTextContents();
  354 |           return (
  355 |             texts.length > 0 &&
  356 |             texts.every((t) => {
  357 |               const lower = t.toLowerCase();
  358 |               return lower.includes(needle) || lower.includes(codeNeedle);
  359 |             })
  360 |           );
  361 |         },
  362 |         { message: `every row should reference department "${deptName}"` },
  363 |       )
  364 |       .toBe(true);
  365 | 
  366 |     // And the list genuinely shrank.
  367 |     await expect
  368 |       .poll(() => dataRows.count(), { message: 'department filter should narrow the list' })
  369 |       .toBeLessThan(unfilteredCount);
  370 |   });
  371 | 
  372 |   test('5. tenant parity — api create at root is visible at city tenant', {
  373 |     annotation: {
  374 |       type: 'description',
  375 |       description: `Pure-API check guarding TASKS.md §2.5: complaint types registered at root tenant must surface at city level via MDMS v2 inheritance. Skips the UI entirely so the test catches inheritance regressions even when the form is half-wired.
  376 | 
  377 | Steps:
  378 | 1. test.skip if !liveDeptCode.
  379 | 2. Generate a unique code; track for cleanup.
  380 | 3. mdmsCreate at TENANT_CODE (root) with a full ComplaintHierarchy leaf-row payload (code, hierarchyType, levelCode, parentCode, path, name, active, keywords, slaHours=24, department=liveDeptCode).
  381 | 4. In parallel: mdmsSearch at TENANT_CODE for [code] and mdmsSearch at CITY_TENANT for [code].
  382 | 5. Assert atRoot.length === 1.
  383 | 6. Assert atCity.length === 1 (proves inheritance).
  384 | 
  385 | If atRoot=1 but atCity=0, MDMS v2 inheritance is broken for this schema — a serious regression that breaks the whole "register once at root" model.`,
  386 |     },
  387 |     tag: ['@area:configurator-manage', '@area:pgr', '@kind:regression', '@layer:ui', '@persona:admin'] }, async ({
  388 |   }, testInfo) => {
  389 |     if (!liveDeptCode) test.skip(true, 'No active department seeded on tenant');
  390 | 
  391 |     // API-only check — guards the TASKS.md §2.5 requirement that types
  392 |     // registered at root surface at city level. Skips the UI entirely so
  393 |     // we catch inheritance regressions even if the form is half-wired.
  394 |     const auth = loadAuth();
  395 |     const code = testCode(testInfo, 'CT_PARITY');
  396 |     createdCodes.add(storedId(code));
  397 | 
  398 |     // Leaf-row shape for RAINMAKER-PGR.ComplaintHierarchy: `code` is the
  399 |     // serviceCode (verbatim) and the MDMS unique identifier; parentCode/path
  400 |     // place it under a category node; department/slaHours mark it as a leaf.
  401 |     await mdmsCreate(auth, TENANT_CODE, SCHEMA, code, {
  402 |       hierarchyType: HIERARCHY_TYPE,
  403 |       levelCode: LEAF_LEVEL_CODE,
  404 |       code,
  405 |       parentCode: LEAF_PARENT_CODE,
  406 |       name: 'PW Parity Type',
  407 |       order: 1,
  408 |       active: true,
  409 |       path: `${LEAF_PARENT_CODE}.${code}`,
  410 |       keywords: 'parity',
  411 |       slaHours: 24,
  412 |       department: liveDeptCode!,
  413 |     });
  414 | 
  415 |     const [atRoot, atCity] = await Promise.all([
  416 |       mdmsSearch(auth, TENANT_CODE, SCHEMA, {
  417 |         uniqueIdentifiers: [storedId(code)], limit: 5,
  418 |       }),
  419 |       mdmsSearch(auth, CITY_TENANT, SCHEMA, {
  420 |         uniqueIdentifiers: [storedId(code)], limit: 5,
  421 |       }),
  422 |     ]);
  423 |     expect(atRoot.length, `should exist at ${TENANT_CODE}`).toBe(1);
  424 |     expect(
  425 |       atCity.length,
  426 |       `should also be visible at ${CITY_TENANT} (inheritance)`,
  427 |     ).toBe(1);
```