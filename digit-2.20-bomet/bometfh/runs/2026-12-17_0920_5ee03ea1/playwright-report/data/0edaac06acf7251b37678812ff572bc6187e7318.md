# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/complaint-types.spec.ts >> manage/complaint-types >> 4. department reference filter narrows the list
- Location: tests/admin/complaint-types.spec.ts:251:7

# Error details

```
Error: department filter should narrow the list

expect(received).toBeLessThan(expected)

Expected: < 10
Received:   10

Call Log:
- Timeout 15000ms exceeded while waiting on the predicate
```

# Test source

```ts
  257 | 1. Via MDMS, find an active leaf complaint type carrying a \`department\` (preferring a non-scratch one), then resolve that department's display name from common-masters.Department. Skip only if the deployment has no such pairing at all.
  258 | 2. Navigate to /configurator/manage/complaint-hierarchy; count the unfiltered DATA rows (rows containing role=cell).
  259 | 3. Open the Department filter (a Radix combobox showing "Department" until a value is picked) and select the resolved department by name.
  260 | 4. Assert the known complaint type's row survives the filter.
  261 | 5. Assert EVERY rendered row references that department (label or code) — vacuously-true empty results are excluded by step 4.
  262 | 6. Assert the row count strictly dropped versus the unfiltered list.
  263 | 
  264 | All row reads are auto-retrying expect()/expect.poll() — the grid debounces filter changes, so a bare count() straight after selecting reads the PRE-filter list.
  265 | 
  266 | The filter itself did not exist before: ComplaintTypeList passed no \`filters\` to DigitList, so this test skipped unconditionally on "Department filter not present on this build". It is now declared alongside SearchFilterInput, mirroring DesignationList.`,
  267 |     },
  268 |     tag: ['@area:configurator-manage', '@area:pgr', '@kind:regression', '@layer:ui', '@persona:admin'] }, async ({ page }) => {
  269 |     // Resolve the department to filter by from live data — never a literal.
  270 |     const auth = loadAuth();
  271 |     const [types, depts] = await Promise.all([
  272 |       mdmsSearch(auth, TENANT_CODE, SCHEMA, { limit: 500, isActive: true }),
  273 |       mdmsSearch(auth, TENANT_CODE, DEPT_SCHEMA, { limit: 200, isActive: true }),
  274 |     ]);
  275 | 
  276 |     const deptOf = (r: MdmsRecord) => {
  277 |       const raw = (r.data as Record<string, unknown>)?.department;
  278 |       return Array.isArray(raw) ? (raw[0] as string | undefined) : (raw as string | undefined);
  279 |     };
  280 |     // ComplaintHierarchy junk left by previous runs is created ACTIVE, so
  281 |     // isActive alone doesn't separate it from real data here — the PW_ prefix
  282 |     // does. Prefer a real leaf; fall back to any leaf with a department.
  283 |     const leaves = types.filter((r) => deptOf(r));
  284 |     const leaf =
  285 |       leaves.find((r) => !SCRATCH_CODE.test(String(r.uniqueIdentifier))) ?? leaves[0];
  286 |     const deptCode = leaf ? deptOf(leaf) : undefined;
  287 |     const deptRecord = depts.find(
  288 |       (d) =>
  289 |         String(d.uniqueIdentifier) === deptCode ||
  290 |         String((d.data as Record<string, unknown>)?.code ?? '') === deptCode,
  291 |     );
  292 |     test.skip(
  293 |       !leaf || !deptRecord,
  294 |       'No active complaint type linked to an active department on this deployment',
  295 |     );
  296 | 
  297 |     // The list renders the department via EntityLink, which shows the
  298 |     // department NAME when it resolves and falls back to the raw code when it
  299 |     // does not — accept either.
  300 |     const deptName = String(
  301 |       (deptRecord!.data as Record<string, unknown>)?.name ?? deptRecord!.uniqueIdentifier,
  302 |     );
  303 |     // The list's "Service Code" column renders the record's `code` field, NOT its
  304 |     // MDMS uniqueIdentifier. Those differ for ComplaintHierarchy because mdms-v2
  305 |     // derives the identifier as `<hierarchyType>.<code>` (see storedId above):
  306 |     //   uniqueIdentifier "PGR.BurningOfGarbage"  vs  code "BurningOfGarbage"
  307 |     // Matching the row on the identifier therefore never finds it, and the test
  308 |     // failed as though the department filter had hidden a row it never rendered.
  309 |     const serviceCode = String(
  310 |       (leaf!.data as Record<string, unknown>)?.code ?? leaf!.uniqueIdentifier,
  311 |     );
  312 | 
  313 |     await page.goto(LIST_PATH);
  314 | 
  315 |     // DATA rows only — the header row holds columnheaders, not cells.
  316 |     const dataRows = page.getByRole('row').filter({ has: page.getByRole('cell') });
  317 |     await expect(dataRows.first()).toBeVisible();
  318 |     const unfilteredCount = await dataRows.count();
  319 |     expect(unfilteredCount).toBeGreaterThan(0);
  320 | 
  321 |     // ReferenceFilterInput renders a Radix trigger with no <label> and no
  322 |     // accessible name — its only label is the SelectValue placeholder, so match
  323 |     // on the text it displays (the placeholder before selection, the chosen
  324 |     // department's name after).
  325 |     const filter = page
  326 |       .getByRole('combobox')
  327 |       .filter({ hasText: new RegExp(`^(Department|${escapeRe(deptName)})$`) })
  328 |       .first();
  329 |     await expect(filter).toBeVisible();
  330 |     await filter.click();
  331 |     await page.getByRole('option', { name: new RegExp(`^${escapeRe(deptName)}$`) }).click();
  332 | 
  333 |     // The known complaint type must survive the filter — this also rules out a
  334 |     // vacuously-true "every row matches" over an empty result set.
  335 |     await expect(dataRows.filter({ hasText: serviceCode }).first()).toBeVisible();
  336 | 
  337 |     // ...and every row left must reference that department.
  338 |     const needle = deptName.toLowerCase();
  339 |     const codeNeedle = String(deptCode).toLowerCase();
  340 |     await expect
  341 |       .poll(
  342 |         async () => {
  343 |           const texts = await dataRows.allTextContents();
  344 |           return (
  345 |             texts.length > 0 &&
  346 |             texts.every((t) => {
  347 |               const lower = t.toLowerCase();
  348 |               return lower.includes(needle) || lower.includes(codeNeedle);
  349 |             })
  350 |           );
  351 |         },
  352 |         { message: `every row should reference department "${deptName}"` },
  353 |       )
  354 |       .toBe(true);
  355 | 
  356 |     // And the list genuinely shrank.
> 357 |     await expect
      |     ^ Error: department filter should narrow the list
  358 |       .poll(() => dataRows.count(), { message: 'department filter should narrow the list' })
  359 |       .toBeLessThan(unfilteredCount);
  360 |   });
  361 | });
  362 | 
```