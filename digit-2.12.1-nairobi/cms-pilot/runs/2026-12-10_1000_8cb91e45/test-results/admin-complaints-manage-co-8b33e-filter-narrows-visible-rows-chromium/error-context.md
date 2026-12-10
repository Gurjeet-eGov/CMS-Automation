# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/complaints.spec.ts >> manage/complaints >> 7. department filter narrows visible rows
- Location: tests/admin/complaints.spec.ts:584:7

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
  532 |     await expect(page.getByRole('row').nth(1)).toBeVisible({ timeout: 30_000 });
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
> 603 |     await expect(rows.nth(1)).toBeVisible({ timeout: 30_000 });
      |                               ^ Error: expect(locator).toBeVisible() failed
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
  633 |           },
  634 |           { timeout: 30_000, intervals: [800], message: 'complaints grid rows must settle' },
  635 |         )
  636 |         .toBe(true);
  637 |       return JSON.parse(prev) as string[];
  638 |     };
  639 | 
  640 |     const before = await settledDepartments();
  641 |     expect(before.length, 'need at least one complaint on page 1 to test narrowing').toBeGreaterThan(0);
  642 | 
  643 |     const filter = page.getByRole('combobox').filter({ hasText: /^Department$/ }).first();
  644 |     await expect(
  645 |       filter,
  646 |       'the complaints list must render a Department filter',
  647 |     ).toBeVisible({ timeout: 15_000 });
  648 |     await filter.click();
  649 | 
  650 |     // "All" is the clear-the-filter sentinel (ReferenceFilterInput maps it to
  651 |     // ''), so it is never a narrowing case — iterating it is a guaranteed
  652 |     // vacuous pass. Drop it.
  653 |     const choices = (await page.getByRole('option').allTextContents())
  654 |       .map((t) => t.trim())
  655 |       .filter(Boolean)
  656 |       .filter((t) => !/^all$/i.test(t));
  657 |     expect(choices.length, 'the departments reference list must offer at least one department')
  658 |       .toBeGreaterThan(0);
  659 | 
  660 |     const occurrences = (d: string) => before.filter((v) => v === d).length;
  661 |     const target = choices
  662 |       .slice()
  663 |       .sort((a, b) => occurrences(a) - occurrences(b) || a.localeCompare(b))[0];
  664 |     const expectedAfter = before.filter((v) => v === target);
  665 |     expect(
  666 |       expectedAfter.length,
  667 |       `every department option matches every row on page 1 (${JSON.stringify(before)}) — ` +
  668 |         'no option could narrow anything, so this deployment cannot prove the filter works',
  669 |     ).toBeLessThan(before.length);
  670 | 
  671 |     await page
  672 |       .getByRole('option', { name: new RegExp(`^${escapeRegex(target)}$`) })
  673 |       .first()
  674 |       .click();
  675 | 
  676 |     await expect
  677 |       .poll(readDepartments, {
  678 |         timeout: 30_000,
  679 |         intervals: [800],
  680 |         message:
  681 |           `selecting Department="${target}" must leave ONLY that department's rows. ` +
  682 |           `Page 1 held ${JSON.stringify(before)}, so the grid must narrow to ${JSON.stringify(expectedAfter)}. ` +
  683 |           'If the grid is byte-identical to the unfiltered one, the filter is not filtering — ' +
  684 |           'ComplaintList.tsx declares source="additionalDetail.department", react-hook-form (inside FilterLiveForm) ' +
  685 |           "NESTS that dotted path into params.filter as { additionalDetail: { department } }, while dataProvider.ts " +
  686 |           "getList() reads the FLAT key filter['additionalDetail.department'] and gets undefined, so the client-side " +
  687 |           'filter never runs. Do not weaken this assertion.',
  688 |       })
  689 |       .toEqual(expectedAfter);
  690 |   });
  691 | 
  692 |   test('8. show page renders address extras and a working geo link', {
  693 |     annotation: {
  694 |       type: 'description',
  695 |       description: `Confirms the complaint Show page renders the address-extras rows (Landmark, Street, Pincode) AND that the geo-link opens a maps URL containing the actual lat/lng. Skips if no complaint has non-zero coords.
  696 | 
  697 | Steps:
  698 | 1. pgrSearch limit 50; iterate looking for a complaint with non-zero geoLocation.
  699 | 2. test.skip if none.
  700 | 3. Navigate to /complaints/<id>/show.
  701 | 4. For each label in ['Landmark','Street','Pincode'], assert the LABEL is visible (values may be blank).
  702 | 5. Set up a popup waitForEvent; click the Map/Geo/Location link.
  703 | 6. Read popupUrl; assert it matches /google.com\\/maps/.
```