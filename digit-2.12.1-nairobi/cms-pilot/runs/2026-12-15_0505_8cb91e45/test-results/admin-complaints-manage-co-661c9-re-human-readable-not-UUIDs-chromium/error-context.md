# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/complaints.spec.ts >> manage/complaints >> 3. workflow dropdown labels are human-readable, not UUIDs
- Location: tests/admin/complaints.spec.ts:342:7

# Error details

```
Test timeout of 120000ms exceeded.
```

```
Error: locator.click: Test timeout of 120000ms exceeded.
Call log:
  - waiting for getByLabel(/^Action$/i).or(getByLabel(/^Workflow/i)).first()

```

# Test source

```ts
  265 | 
  266 | Catches a regression where description doesn't ride along with the workflow transition.`,
  267 |     },
  268 |     tag: ['@area:configurator-manage', '@area:pgr', '@kind:regression', '@layer:ui', '@persona:admin'] }, async ({
  269 |     page,
  270 |   }) => {
  271 |     if (!lmeAssigneeUuid) {
  272 |       test.skip(true, 'No HRMS employee with PGR_LME role on tenant — ASSIGN cannot be exercised');
  273 |     }
  274 | 
  275 |     // Use the complaint from test 1 if available; otherwise pick the most
  276 |     // recent PENDINGFORASSIGNMENT one.
  277 |     const auth = loadAuth();
  278 |     const target = await pickWorkableComplaint(auth);
  279 |     if (!target) test.skip(true, 'No workable complaint to assign');
  280 | 
  281 |     await page.goto(`${LIST_PATH}/${target}/edit`);
  282 | 
  283 |     const newDesc = `PW edited at ${Date.now()}`;
  284 | 
  285 |     // Pick ASSIGN action FIRST — choosing an action calls setValue() on
  286 |     // assignee/rating and re-renders the Workflow section; the assignee/cascade
  287 |     // widgets can reset sibling inputs on mount, so fill the description LAST
  288 |     // (right before Save) to guarantee its value is what gets submitted.
  289 |     // These custom selects have NO <label> association, so getByLabel never
  290 |     // matches them — locate by the combobox's own visible text instead.
  291 |     const actionSelect = page.getByRole('combobox').filter({ hasText: /select action/i }).first();
  292 |     await actionSelect.waitFor({ state: 'visible', timeout: 20_000 });
  293 |     await actionSelect.scrollIntoViewIfNeeded().catch(() => {});
  294 |     // force: the trigger is visible but Playwright's actionability check can hang
  295 |     // on this custom select (overlay/pointer-events during the record load).
  296 |     await actionSelect.click({ timeout: 20_000, force: true });
  297 |     await chooseAssignAction(page);
  298 | 
  299 |     // The assignee picker may render only after ASSIGN is chosen.
  300 |     // These custom selects render WITHOUT a <label> association, so getByLabel
  301 |     // never matches them — locate by role + accessible name (same pattern the
  302 |     // Status/Department filters needed).
  303 |     const assigneeSelect = page.getByRole('combobox').filter({ hasText: /select employee/i }).first();
  304 |     if (await assigneeSelect.isVisible().catch(() => false)) {
  305 |       await assigneeSelect.click();
  306 |       // Click the first available employee option — we already validated
  307 |       // a PGR_LME exists in beforeAll, so there will be options.
  308 |       // Pick the department-valid assignee resolved in beforeAll. The dropdown is
  309 |       // not department-filtered yet (product gap), so 'first option' can be a
  310 |       // employee whose department pgr-services will reject with a 400.
  311 |       const wanted = lmeAssigneeName
  312 |         ? page.getByRole('option', { name: new RegExp(lmeAssigneeName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') }).first()
  313 |         : null;
  314 |       if (wanted && await wanted.count() > 0) await wanted.click();
  315 |       else await page.getByRole('option').first().click();
  316 |     }
  317 | 
  318 |     const desc = page.getByLabel(/^Description/i);
  319 |     await desc.fill('');
  320 |     await desc.fill(newDesc);
  321 |     await desc.blur();
  322 | 
  323 |     // Wait for the _update to actually complete before searching — otherwise the
  324 |     // assertion races the XHR and reads the pre-edit description.
  325 |     const [updResp] = await Promise.all([
  326 |       page.waitForResponse(
  327 |         (r) => r.url().includes('/pgr-services/v2/request/_update') && r.request().method() === 'POST',
  328 |         { timeout: 30_000 },
  329 |       ),
  330 |       page.getByRole('button', { name: /^Save$/i }).click(),
  331 |     ]);
  332 |     expect(updResp.status(), 'PGR _update should succeed').toBe(200);
  333 |     // Assert on the _update RESPONSE (the write's source of truth) rather than a
  334 |     // fresh _search — pgr-services' search index lags the write by a beat, so an
  335 |     // immediate re-search reads the pre-edit value and the test flakes.
  336 |     const updBody = await updResp.json();
  337 |     const svc = (updBody.ServiceWrappers?.[0]?.service ?? {}) as Record<string, unknown>;
  338 |     expect(svc.description, 'edited description merged into the ASSIGN _update').toBe(newDesc);
  339 |     expect(svc.applicationStatus, 'ASSIGN moved it to PENDINGATLME').toBe('PENDINGATLME');
  340 |   });
  341 | 
  342 |   test('3. workflow dropdown labels are human-readable, not UUIDs', {
  343 |     annotation: {
  344 |       type: 'description',
  345 |       description: `UI hygiene: every option in the workflow Action dropdown must be a human-readable label, NOT a 36-character UUID. Catches a regression where the dataProvider stops mapping action UUIDs to their localized labels.
  346 | 
  347 | Steps:
  348 | 1. pickWorkableComplaint(); test.skip if none.
  349 | 2. Navigate to /complaints/<id>/edit.
  350 | 3. Click the Action select.
  351 | 4. Read all option labels; assert count > 0.
  352 | 5. For each option, assert the label does NOT match the UUID regex /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.
  353 | 
  354 | If ANY option label is a UUID, the dropdown is unusable for an admin who isn't memorizing workflow state IDs.`,
  355 |     },
  356 |     tag: ['@area:configurator-manage', '@area:pgr', '@kind:regression', '@layer:ui', '@persona:admin'] }, async ({
  357 |     page,
  358 |   }) => {
  359 |     const target = await pickWorkableComplaint(loadAuth());
  360 |     if (!target) test.skip(true, 'No workable complaint to inspect');
  361 | 
  362 |     await page.goto(`${LIST_PATH}/${target}/edit`);
  363 | 
  364 |     const actionSelect = page.getByLabel(/^Action$/i).or(page.getByLabel(/^Workflow/i)).first();
> 365 |     await actionSelect.click();
      |                        ^ Error: locator.click: Test timeout of 120000ms exceeded.
  366 |     const options = page.getByRole('option');
  367 |     const count = await options.count();
  368 |     expect(count).toBeGreaterThan(0);
  369 | 
  370 |     // No option label should be a 36-char UUID.
  371 |     for (let i = 0; i < count; i++) {
  372 |       const text = (await options.nth(i).textContent())?.trim() || '';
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
```