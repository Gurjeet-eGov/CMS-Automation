# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/complaints.spec.ts >> manage/complaints >> 6. status filter fires as an XHR query param
- Location: tests/admin/complaints.spec.ts:451:7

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
  373 |       expect(text, `option ${i} should not be a UUID: ${text}`).not.toMatch(
  374 |         /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
  375 |       );
  376 |     }
  377 |   });
  378 | 
  379 |   test('4. source select offers only Web/Mobile/WhatsApp', {
  380 |     annotation: {
  381 |       type: 'description',
  382 |       description: `Locks down the Source dropdown allow-list: only Web, Mobile, and WhatsApp must appear. Catches CCRS-side regressions where IVR / Phone / Counter sneak back in (legacy India sources never available in Kenya).
  383 | 
  384 | Steps:
  385 | 1. pickWorkableComplaint(); test.skip if none.
  386 | 2. Navigate to /complaints/<id>/edit.
  387 | 3. Click Source select.
  388 | 4. Read all option text contents; trim; filter empty.
  389 | 5. Assert sorted options exactly equal ['Web','Mobile','WhatsApp'] sorted.
  390 | 6. For each banned ['IVR','Phone','Counter'], assert it's NOT in the list (belt-and-braces with a clear failure message).
  391 | 
  392 | Sorted exact comparison is strict — adding any new value (e.g. SMS) would fail; that's intentional and signals the team to update both this spec and the source allow-list.`,
  393 |     },
  394 |     tag: ['@area:configurator-manage', '@area:pgr', '@kind:regression', '@layer:ui', '@persona:admin'] }, async ({ page }) => {
  395 |     const target = await pickWorkableComplaint(loadAuth());
  396 |     if (!target) test.skip(true, 'No workable complaint to inspect');
  397 | 
  398 |     await page.goto(`${LIST_PATH}/${target}/edit`);
  399 | 
  400 |     const sourceSelect = page.getByLabel(/^Source$/i);
  401 |     await sourceSelect.click();
  402 | 
  403 |     const allowed = ['Web', 'Mobile', 'WhatsApp'];
  404 |     const options = await page.getByRole('option').allTextContents();
  405 |     const trimmed = options.map((o) => o.trim()).filter(Boolean);
  406 |     expect(trimmed.sort()).toEqual([...allowed].sort());
  407 |     // Belt-and-braces: if IVR ever sneaks back in we want a clear message.
  408 |     for (const banned of ['IVR', 'Phone', 'Counter']) {
  409 |       expect(trimmed).not.toContain(banned);
  410 |     }
  411 |   });
  412 | 
  413 |   test('5. list footer count matches /pgr-services/v2/request/_count', {
  414 |     annotation: {
  415 |       type: 'description',
  416 |       description: `Confirms the complaints list footer ("of N") reflects the live total returned by /pgr-services/v2/request/_count. Catches a regression where the UI shows a client-side-sliced count instead of the real total.
  417 | 
  418 | Steps:
  419 | 1. Navigate to /configurator/manage/complaints; wait networkidle.
  420 | 2. If a per-page selector is visible, click it and pick '10'; wait networkidle.
  421 | 3. pgrCount(auth, CITY_TENANT) — get the live API total.
  422 | 4. Locate footer text matching /of\\s+\\d+/i; read it.
  423 | 5. Parse the number after "of"; assert it equals apiCount.
  424 | 
  425 | Catches the bug class where pagination renders fine but the count number is wrong, misleading admins about queue depth.`,
  426 |     },
  427 |     tag: ['@area:configurator-manage', '@area:pgr', '@kind:regression', '@layer:ui', '@persona:admin'] }, async ({
  428 |     page,
  429 |   }) => {
  430 |     await page.goto(LIST_PATH);
  431 |     await page.waitForLoadState('networkidle').catch(() => {});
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
> 473 |     await expect(page.getByRole('row').nth(1)).toBeVisible({ timeout: 30_000 });
      |                                                ^ Error: expect(locator).toBeVisible() failed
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
```