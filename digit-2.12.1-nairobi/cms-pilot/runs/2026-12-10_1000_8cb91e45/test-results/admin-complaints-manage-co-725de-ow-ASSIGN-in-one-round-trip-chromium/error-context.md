# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/complaints.spec.ts >> manage/complaints >> 2. edit merges description + workflow ASSIGN in one round-trip
- Location: tests/admin/complaints.spec.ts:249:7

# Error details

```
TimeoutError: locator.waitFor: Timeout 20000ms exceeded.
Call log:
  - waiting for getByRole('combobox').filter({ hasText: /select action/i }).first() to be visible

```

# Test source

```ts
  192 |     );
  193 | 
  194 |     // LocalityPicker is three cascading selects. pickLocality does a first
  195 |     // pass across EVERY hierarchy x boundary-type combo looking ONLY for a
  196 |     // boundary matching the known-good code (liveBoundaryCode from a recent
  197 |     // complaint, or the env/profile LOCALITY_CODE floor); only if that comes
  198 |     // up empty everywhere does it fall back to the first combo with any
  199 |     // option (RC6 — the old single-combo-first behavior stamped ROOT tenant
  200 |     // whenever the default hierarchy's tree had no city boundaries).
  201 |     const preferredLocality = liveBoundaryCode || LOCALITY_CODE;
  202 |     const { pickedPreferred } = await pickLocality(page, preferredLocality);
  203 | 
  204 |     // Citizen mobile — valid for the deployment's MDMS mobile rule
  205 |     // (9 digits starting with 7/1). A raw 10-digit 7… fails that rule.
  206 |     const phone = generateCitizenPhone();
  207 |     await page.getByLabel(/^Mobile number/i).fill(phone);
  208 |     // Leave name blank intentionally — server should fall back to mobile.
  209 | 
  210 |     // Capture the create XHR so we can grab the SR id and the payload.
  211 |     const createReqPromise = page.waitForRequest((req) =>
  212 |       req.url().includes('/pgr-services/v2/request/_create') &&
  213 |       req.method() === 'POST',
  214 |     );
  215 | 
  216 |     await page.getByRole('button', { name: /^Create$/ }).click();
  217 | 
  218 |     const createReq = await createReqPromise;
  219 |     const reqBody = JSON.parse(createReq.postData() || '{}');
  220 |     const service = reqBody.service as Record<string, unknown>;
  221 | 
  222 |     // Citizen tenant must be the STATE tenant, not the city.
  223 |     expect((service.citizen as Record<string, unknown>)?.tenantId).toBe(TENANT_CODE);
  224 |     // Address tenant. When pickLocality found the known-good (city) boundary
  225 |     // in pass 1, the app must stamp CITY — that's the strict contract this
  226 |     // test guards. When pass 1 found nothing anywhere and pass 2 fell back to
  227 |     // whatever combo offered ANY option (e.g. a flat deployment or a
  228 |     // deployment whose only reachable tree is the root hierarchy), the address
  229 |     // tenant must be whichever tenant actually owns the picked boundary —
  230 |     // see resolveComplaintAddressTenant (dataProvider.ts:355-391). On a flat
  231 |     // deployment ROOT === CITY so both branches are equally strict there.
  232 |     const address = service.address as Record<string, unknown>;
  233 |     if (pickedPreferred) {
  234 |       expect(address?.tenantId).toBe(CITY_TENANT);
  235 |     } else {
  236 |       expect([TENANT_CODE, CITY_TENANT]).toContain(address?.tenantId);
  237 |     }
  238 |     expect(((address?.locality as Record<string, unknown>)?.code) ?? '').toBeTruthy();
  239 | 
  240 |     // Wait for the redirect to the Show page with a fresh <PREFIX>-PGR-* id
  241 |     // (Maputo: PG-PGR-…, Kenya: NCCG-PGR-…) — keep the SRID match prefix-agnostic.
  242 |     await page.waitForURL(/[A-Z]+-PGR-/, { timeout: 30_000 });
  243 |     const url = page.url();
  244 |     const match = url.match(/([A-Z]+-PGR-[^/?#]+)/);
  245 |     expect(match, `expected <PREFIX>-PGR id in url ${url}`).not.toBeNull();
  246 |     if (match) createdComplaints.add(match[1]);
  247 |   });
  248 | 
  249 |   test('2. edit merges description + workflow ASSIGN in one round-trip', {
  250 |     annotation: {
  251 |       type: 'description',
  252 |       description: `Confirms the configurator's complaint edit form merges field changes (description) AND workflow action (ASSIGN with assignee) into a single _update round-trip. Pre-fix description edits could be silently dropped when the workflow action was changed.
  253 | 
  254 | Steps:
  255 | 1. test.skip if !lmeAssigneeUuid (beforeAll picks first PGR_LME employee).
  256 | 2. pickWorkableComplaint() — uses test 1's complaint or finds a fresh PENDINGFORASSIGNMENT.
  257 | 3. Navigate to /complaints/<id>/edit.
  258 | 4. Fill Description with 'PW edited at <ts>'.
  259 | 5. Click Action select; pick ASSIGN option.
  260 | 6. If an Assignee select appears, click it and pick the first option (PGR_LME exists per beforeAll).
  261 | 7. Click Save.
  262 | 8. pgrSearch for the complaint; assert wrappers.length > 0.
  263 | 9. Assert service.description matches the new value.
  264 | 10. Assert service.applicationStatus === 'PENDINGATLME' (ASSIGN moved it forward).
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
> 292 |     await actionSelect.waitFor({ state: 'visible', timeout: 20_000 });
      |                        ^ TimeoutError: locator.waitFor: Timeout 20000ms exceeded.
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
  365 |     await actionSelect.click();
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
```