# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/complaints.spec.ts >> manage/complaints >> 6b. From-date filter fires as a fromDate XHR query param
- Location: tests/admin/complaints.spec.ts:515:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('row').nth(1)
Expected: visible
Timeout: 30000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 30000ms
  - waiting for getByRole('row').nth(1)

```

# Test source

```ts
  432 | 
  433 |     // The footer "of N" reflects the live TOTAL regardless of page size, so we
  434 |     // don't touch the per-page selector (its option widget varies by build and
  435 |     // isn't needed to validate the count).
  436 | 
  437 |     // Live count via the API.
  438 |     const auth = loadAuth();
  439 |     const apiCount = await pgrCount(auth, CITY_TENANT);
  440 | 
  441 |     // Look for the footer count display ("of N", "Showing 1-10 of N", etc.).
  442 |     const footer = page.locator('body').getByText(/of\s+\d+/i).first();
  443 |     const footerText = (await footer.textContent()) || '';
  444 |     const match = footerText.match(/of\s+(\d+)/i);
  445 |     expect(match, `expected list footer to show "of N", got "${footerText}"`).not.toBeNull();
  446 |     const uiCount = match ? Number(match[1]) : -1;
  447 | 
  448 |     expect(uiCount).toBe(apiCount);
  449 |   });
  450 | 
  451 |   test('6. status filter fires as an XHR query param', {
  452 |     annotation: {
  453 |       type: 'description',
  454 |       description: `Validates server-side status filtering on the complaints list: changing the Status filter to "Pending Assignment" must produce a /pgr-services/v2/request/_search XHR carrying applicationStatus=PENDINGFORASSIGNMENT.
  455 | 
  456 | Steps:
  457 | 1. Navigate to /complaints; wait for the first data row.
  458 | 2. Attach a request listener capturing _search URLs into 'seen'.
  459 | 3. Locate the Status filter (radix combobox — matched by its trigger TEXT, see below); assert it is visible.
  460 | 4. Click it and pick the option whose id is PENDINGFORASSIGNMENT (label "Pending Assignment").
  461 | 5. expect.poll until a _search URL carrying applicationStatus= is observed, then assert the value is PENDINGFORASSIGNMENT.
  462 | 
  463 | Two selector notes, both learned the hard way:
  464 | - The radix SelectTrigger has NO accessible name, so getByRole('combobox', { name: /^Status$/ }) matches NOTHING. That silently drove this test into test.skip() for its whole life. Match on trigger text instead.
  465 | - waitForLoadState('networkidle') resolves in ~0.2ms after an SPA click (no navigation occurs), so it cannot be used to wait for the refire. Poll the captured URLs instead.
  466 | 
  467 | The From/To date half of this test now lives in test 6b — it is a genuinely separate contract and it is currently broken app-side, so bundling the two hid a working assertion behind a failing one.
  468 | 
  469 | Catches a regression where the status filter renders but only updates local state instead of triggering a server search.`,
  470 |     },
  471 |     tag: ['@area:configurator-manage', '@area:pgr', '@kind:regression', '@layer:ui', '@persona:admin'] }, async ({ page }) => {
  472 |     await page.goto(LIST_PATH);
  473 |     await expect(page.getByRole('row').nth(1)).toBeVisible({ timeout: 30_000 });
  474 | 
  475 |     const seen: string[] = [];
  476 |     page.on('request', (req: Request) => {
  477 |       const url = req.url();
  478 |       if (/\/pgr-services\/v2\/request\/_search/.test(url)) seen.push(url);
  479 |     });
  480 | 
  481 |     const statusFilter = page.getByRole('combobox').filter({ hasText: /^Status$/ }).first();
  482 |     await expect(
  483 |       statusFilter,
  484 |       'the complaints list must render a Status filter',
  485 |     ).toBeVisible({ timeout: 15_000 });
  486 |     await statusFilter.click();
  487 | 
  488 |     // The option LABEL is the human name ("Pending Assignment"); the id it sets
  489 |     // is PENDINGFORASSIGNMENT. Anchor on the label, assert on the emitted param.
  490 |     const pendingOption = page
  491 |       .getByRole('option')
  492 |       .filter({ hasText: /^Pending Assignment$/i })
  493 |       .first();
  494 |     await expect(
  495 |       pendingOption,
  496 |       'the Status filter must offer the PENDINGFORASSIGNMENT state',
  497 |     ).toBeVisible({ timeout: 15_000 });
  498 |     await pendingOption.click();
  499 | 
  500 |     await expect
  501 |       .poll(() => seen.filter((u) => /[?&]applicationStatus=/.test(u)).length, {
  502 |         timeout: 25_000,
  503 |         message:
  504 |           'changing Status must refire /pgr-services/v2/request/_search with an applicationStatus= query param',
  505 |       })
  506 |       .toBeGreaterThan(0);
  507 | 
  508 |     const filtered = seen.filter((u) => /[?&]applicationStatus=/.test(u));
  509 |     expect(
  510 |       filtered[filtered.length - 1],
  511 |       'the emitted applicationStatus must be the state the operator picked',
  512 |     ).toMatch(/[?&]applicationStatus=PENDINGFORASSIGNMENT(&|$)/);
  513 |   });
  514 | 
  515 |   test('6b. From-date filter fires as a fromDate XHR query param', {
  516 |     annotation: {
  517 |       type: 'description',
  518 |       description: `Validates server-side DATE filtering on the complaints list: adding the "From" filter and setting it to 7 days ago must produce a /pgr-services/v2/request/_search XHR carrying a fromDate= query param.
  519 | 
  520 | Steps:
  521 | 1. Navigate to /complaints; wait for the first data row.
  522 | 2. Click "Add filter" and choose "From" (fromDate is NOT alwaysOn in ComplaintList.tsx, so it only exists once added — this is why the old bundled test never exercised it).
  523 | 3. Attach a request listener capturing _search URLs.
  524 | 4. Fill the date input with ISO(now - 7d). DateFilterInput DOES associate its <label htmlFor>, so getByLabel(/^From$/) reaches it once shown.
  525 | 5. expect.poll until _search refires at all (proves the filter form reacted).
  526 | 6. Assert one of the refired URLs carries fromDate=.
  527 | 
  528 | Split out of test 6 deliberately: the status half passes and the date half does not, and a single bundled test would have masked the working half behind the broken one. Do NOT relax step 6 to make this green — see the failure message for the mechanism.`,
  529 |     },
  530 |     tag: ['@area:configurator-manage', '@area:pgr', '@kind:regression', '@layer:ui', '@persona:admin'] }, async ({ page }) => {
  531 |     await page.goto(LIST_PATH);
> 532 |     await expect(page.getByRole('row').nth(1)).toBeVisible({ timeout: 30_000 });
      |                                                ^ Error: expect(locator).toBeVisible() failed
  533 | 
  534 |     // fromDate is not alwaysOn — surface it through the Add-filter popover.
  535 |     const addFilter = page.getByRole('button', { name: /^Add filter$/i }).first();
  536 |     await expect(
  537 |       addFilter,
  538 |       'the complaints list must offer an "Add filter" control for the non-alwaysOn filters',
  539 |     ).toBeVisible({ timeout: 15_000 });
  540 |     await addFilter.click();
  541 |     const fromEntry = page
  542 |       .locator('[data-radix-popper-content-wrapper]')
  543 |       .getByRole('button', { name: /^From$/ })
  544 |       .first();
  545 |     await expect(
  546 |       fromEntry,
  547 |       'the Add-filter menu must offer the "From" date filter',
  548 |     ).toBeVisible({ timeout: 15_000 });
  549 |     await fromEntry.click();
  550 | 
  551 |     const fromInput = page.getByLabel(/^From$/i).first();
  552 |     await expect(fromInput, 'the From date input must mount once added').toBeVisible({
  553 |       timeout: 15_000,
  554 |     });
  555 | 
  556 |     const seen: string[] = [];
  557 |     page.on('request', (req: Request) => {
  558 |       const url = req.url();
  559 |       if (/\/pgr-services\/v2\/request\/_search/.test(url)) seen.push(url);
  560 |     });
  561 | 
  562 |     const iso = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  563 |     await fromInput.fill(iso);
  564 | 
  565 |     // The grid debounces (DigitList setFilters(..., undefined, true)), so never
  566 |     // read immediately — poll until the refire lands.
  567 |     await expect
  568 |       .poll(() => seen.length, {
  569 |         timeout: 25_000,
  570 |         message: 'setting the From date must refire /pgr-services/v2/request/_search',
  571 |       })
  572 |       .toBeGreaterThan(0);
  573 | 
  574 |     expect(
  575 |       seen.some((u) => /[?&]fromDate=/.test(u)),
  576 |       `the From date must reach pgr-services as a fromDate= query param, but no refired _search carried one. ` +
  577 |         `Observed: ${JSON.stringify(seen)}. ` +
  578 |         `APP BUG — DateFilterInput drives an <input type="date">, so react-hook-form stores fromDate as the STRING "${iso}", ` +
  579 |         `while dataProvider.ts getList() gates on \`typeof filter.fromDate === 'number'\` and therefore drops it. ` +
  580 |         `Do not weaken this assertion; parse the date input to epoch-ms (or widen the type guard) in the provider.`,
  581 |     ).toBe(true);
  582 |   });
  583 | 
  584 |   test('7. department filter narrows visible rows', {
  585 |     annotation: {
  586 |       type: 'description',
  587 |       description: `Validates the Department filter on the complaints list actually NARROWS the grid: after picking a department, the rows still on screen must be exactly the rows that already carried that department.
  588 | 
  589 | Steps:
  590 | 1. Navigate to /complaints; wait for rows and let them settle (the grid debounces).
  591 | 2. Read the Department column of every visible row -> deptsBefore.
  592 | 3. Open the Department filter and read its options, dropping "All" (that option CLEARS the filter — selecting it can never narrow anything, so iterating it would guarantee a vacuous pass).
  593 | 4. Pick the department with the FEWEST rows on the current page — that maximises the observable narrowing. Skip if it would not narrow at all (a real data gap, not a pass).
  594 | 5. expect.poll the Department column until it equals exactly the subset of deptsBefore that carried the picked department.
  595 | 
  596 | Selector note: the radix SelectTrigger has NO accessible name, so getByRole('combobox', { name: /^Department/ }) matched nothing and this test skipped itself for its whole life.
  597 | 
  598 | The assertion is an exact array equality against a pre-filter measurement — it cannot pass unless the filter genuinely removed the non-matching rows.`,
  599 |     },
  600 |     tag: ['@area:configurator-manage', '@area:pgr', '@kind:regression', '@layer:ui', '@persona:admin'] }, async ({ page }) => {
  601 |     await page.goto(LIST_PATH);
  602 |     const rows = page.getByRole('row');
  603 |     await expect(rows.nth(1)).toBeVisible({ timeout: 30_000 });
  604 | 
  605 |     const headers = (await rows.nth(0).getByRole('columnheader').allTextContents()).map((h) =>
  606 |       h.trim(),
  607 |     );
  608 |     const deptCol = headers.findIndex((h) => /^department$/i.test(h));
  609 |     expect(deptCol, `complaints grid must render a Department column, got ${JSON.stringify(headers)}`)
  610 |       .toBeGreaterThanOrEqual(0);
  611 | 
  612 |     /** The Department cell of every DATA row, top to bottom. */
  613 |     const readDepartments = async (): Promise<string[]> => {
  614 |       const n = await rows.count();
  615 |       const out: string[] = [];
  616 |       for (let i = 1; i < n; i++) {
  617 |         out.push(((await rows.nth(i).getByRole('cell').nth(deptCol).textContent()) || '').trim());
  618 |       }
  619 |       return out;
  620 |     };
  621 | 
  622 |     /** Read until two consecutive reads agree — the grid debounces its refetch,
  623 |      *  so a single immediate read regularly catches a half-rendered page. */
  624 |     const settledDepartments = async (): Promise<string[]> => {
  625 |       let prev = '';
  626 |       await expect
  627 |         .poll(
  628 |           async () => {
  629 |             const cur = JSON.stringify(await readDepartments());
  630 |             const stable = cur === prev && cur !== '[]';
  631 |             prev = cur;
  632 |             return stable;
```