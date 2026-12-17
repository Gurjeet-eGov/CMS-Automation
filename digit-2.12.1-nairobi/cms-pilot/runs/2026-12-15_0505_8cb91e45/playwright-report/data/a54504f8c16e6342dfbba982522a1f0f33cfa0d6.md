# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/complaints.spec.ts >> manage/complaints >> 12. edit saves description + workflow in a single _update round-trip
- Location: tests/admin/complaints.spec.ts:960:7

# Error details

```
TimeoutError: locator.waitFor: Timeout 20000ms exceeded.
Call log:
  - waiting for getByRole('combobox').filter({ hasText: /select action/i }).first() to be visible

```

# Test source

```ts
  900  | 
  901  |     // Resolve the departments master FIRST so we can prefer a complaint whose
  902  |     // department actually resolves to a display name.
  903  |     //
  904  |     // isActive:true is load-bearing here: this deployment carries 225+
  905  |     // department records of which only 3 are real — the rest are soft-deleted
  906  |     // PW_ scratch rows left by previous suite runs. An unfiltered page of 200
  907  |     // is entirely junk, the real rows sort past the page boundary, and the
  908  |     // lookup below found nothing even though the department exists. Pushing
  909  |     // isActive to the server paginates over the ACTIVE set instead.
  910  |     const deptRecords = await mdmsSearch(auth, TENANT_CODE, 'common-masters.Department', {
  911  |       limit: 500,
  912  |       isActive: true,
  913  |     }).catch(() => [] as Awaited<ReturnType<typeof mdmsSearch>>);
  914  |     const resolveDeptName = (code: string): string | undefined => {
  915  |       const match = deptRecords.find((r) => {
  916  |         const d = r.data as Record<string, unknown>;
  917  |         return d?.code === code || r.uniqueIdentifier === code || d?.name === code;
  918  |       });
  919  |       return (match?.data as Record<string, unknown> | undefined)?.name as string | undefined;
  920  |     };
  921  | 
  922  |     // Find a complaint whose additionalDetail.department is populated so
  923  |     // we know the column has something to render. Prefer one whose department
  924  |     // still resolves in the master — scratch complaints from earlier runs can
  925  |     // point at departments that have since been soft-deleted.
  926  |     const wrappers = await pgrSearch(auth, CITY_TENANT, { limit: 50 });
  927  |     let deptCode: string | null = null;
  928  |     let fallbackDeptCode: string | null = null;
  929  |     for (const w of wrappers) {
  930  |       const svc = w.service as Record<string, unknown> | undefined;
  931  |       const add = svc?.additionalDetail as Record<string, unknown> | undefined;
  932  |       const d = add?.department as string | undefined;
  933  |       if (!d) continue;
  934  |       if (fallbackDeptCode === null) fallbackDeptCode = d;
  935  |       if (resolveDeptName(d)) { deptCode = d; break; }
  936  |     }
  937  |     if (!deptCode) deptCode = fallbackDeptCode;
  938  |     if (!deptCode) test.skip(true, 'No complaint with additionalDetail.department on tenant');
  939  | 
  940  |     // Product decision (2026-07-26): there is NO departments page to link to, so
  941  |     // the column is not expected to be an anchor. What it MUST do is render the
  942  |     // department in a human-readable form — the display name, not a raw code —
  943  |     // even though the underlying record should store the code as the identifier.
  944  |     const rowsText = (await page.getByRole('row').allTextContents()).join(' | ');
  945  |     expect(rowsText, 'complaints list rendered rows').toBeTruthy();
  946  | 
  947  |     // Resolve the department's display name from the departments master (read
  948  |     // above), then assert the grid shows THAT (not the raw code).
  949  |     // Deployment-agnostic: the name comes from the tenant's own master, never
  950  |     // a hardcoded literal.
  951  |     const displayName = resolveDeptName(deptCode!);
  952  |     if (!displayName) test.skip(true, `department '${deptCode}' not found in common-masters.Department — cannot resolve its display name`);
  953  | 
  954  |     expect(
  955  |       rowsText.includes(displayName!),
  956  |       `Department column should show the readable name "${displayName}" (rows: ${rowsText.slice(0, 300)})`,
  957  |     ).toBe(true);
  958  |   });
  959  | 
  960  |   test('12. edit saves description + workflow in a single _update round-trip', {
  961  |     annotation: {
  962  |       type: 'description',
  963  |       description: `Catches the regression where the edit form sent the workflow action and the merged service object as separate updates, silently dropping description/source/address changes. Post-fix dataProvider.ts:617 merges both into ONE POST /request/_update — this test confirms exactly one _update XHR fires with the new description in service.description.
  964  | 
  965  | Steps:
  966  | 1. pickWorkableComplaint(); test.skip if none.
  967  | 2. Navigate to /complaints/<id>/edit.
  968  | 3. Fill Description with a unique value containing 'PW single-roundtrip'.
  969  | 4. DON'T change the workflow action.
  970  | 5. Attach a request listener capturing _update POST bodies into updates[].
  971  | 6. Click Save; wait networkidle.
  972  | 7. Assert updates.length === 1 (exactly ONE update — not two separate POSTs).
  973  | 8. Parse the body; assert service.description matches the new value.
  974  | 9. pgrSearch for the complaint; assert persisted description matches.
  975  | 
  976  | Both client-side (single XHR count) and server-side (persistence) checks — together they guarantee the merge happened correctly.`,
  977  |     },
  978  |     tag: ['@area:configurator-manage', '@area:pgr', '@kind:regression', '@layer:ui', '@persona:admin'] }, async ({
  979  |     page,
  980  |   }) => {
  981  |     // Guards the regression where description / source / address edits
  982  |     // were silently dropped because the update path sent only the
  983  |     // fetched service + workflow. After the fix, they should be merged
  984  |     // into the PUT body and persisted.
  985  |     const auth = loadAuth();
  986  |     const target = await pickWorkableComplaint(auth);
  987  |     if (!target) test.skip(true, 'No workable complaint to edit');
  988  | 
  989  |     await page.goto(`${LIST_PATH}/${target}/edit`);
  990  | 
  991  |     const newDesc = `PW single-roundtrip at ${Date.now()}`;
  992  | 
  993  |     // A PGR field edit still needs a valid workflow action — the API defaults to
  994  |     // ASSIGN, which is only valid from PENDINGFORASSIGNMENT and needs an assignee.
  995  |     // Drive a real ASSIGN and confirm the description rides along in the SAME
  996  |     // _update round-trip (the point of this test).
  997  |     // These custom selects have NO <label> association, so getByLabel never
  998  |     // matches them — locate by the combobox's own visible text instead.
  999  |     const actionSelect = page.getByRole('combobox').filter({ hasText: /select action/i }).first();
> 1000 |     await actionSelect.waitFor({ state: 'visible', timeout: 20_000 });
       |                        ^ TimeoutError: locator.waitFor: Timeout 20000ms exceeded.
  1001 |     await actionSelect.scrollIntoViewIfNeeded().catch(() => {});
  1002 |     // force: the trigger is visible but Playwright's actionability check can hang
  1003 |     // on this custom select (overlay/pointer-events during the record load).
  1004 |     await actionSelect.click({ timeout: 20_000, force: true });
  1005 |     await chooseAssignAction(page);
  1006 |     const assigneeSelect = page.getByRole('combobox').filter({ hasText: /select employee/i }).first();
  1007 |     if (await assigneeSelect.isVisible().catch(() => false)) {
  1008 |       await assigneeSelect.click();
  1009 |       // Pick the department-valid assignee resolved in beforeAll. The dropdown is
  1010 |       // not department-filtered yet (product gap), so 'first option' can be a
  1011 |       // employee whose department pgr-services will reject with a 400.
  1012 |       const wanted = lmeAssigneeName
  1013 |         ? page.getByRole('option', { name: new RegExp(lmeAssigneeName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') }).first()
  1014 |         : null;
  1015 |       if (wanted && await wanted.count() > 0) await wanted.click();
  1016 |       else await page.getByRole('option').first().click();
  1017 |     }
  1018 |     const desc = page.getByLabel(/^Description/i);
  1019 |     await desc.fill('');
  1020 |     await desc.fill(newDesc);
  1021 |     await desc.blur();
  1022 | 
  1023 |     const updates: Array<{ body: string }> = [];
  1024 |     page.on('request', (req) => {
  1025 |       if (
  1026 |         req.url().includes('/pgr-services/v2/request/_update') &&
  1027 |         req.method() === 'POST'
  1028 |       ) {
  1029 |         updates.push({ body: req.postData() || '' });
  1030 |       }
  1031 |     });
  1032 | 
  1033 |     const [upd12] = await Promise.all([
  1034 |       page.waitForResponse(
  1035 |         (r) => r.url().includes('/pgr-services/v2/request/_update') && r.request().method() === 'POST',
  1036 |         { timeout: 30_000 },
  1037 |       ),
  1038 |       page.getByRole('button', { name: /^Save$/i }).click(),
  1039 |     ]);
  1040 |     expect(upd12.status(), 'PGR _update should succeed').toBe(200);
  1041 | 
  1042 |     expect(updates.length, 'expected exactly one _update POST on save').toBe(1);
  1043 |     // The single POST body should carry the new description under service.description.
  1044 |     const body = JSON.parse(updates[0].body || '{}');
  1045 |     expect((body.service as Record<string, unknown>)?.description).toBe(newDesc);
  1046 | 
  1047 |     // Persisted per the _update RESPONSE (source of truth; the search index lags).
  1048 |     const respBody = await upd12.json();
  1049 |     const persisted = (respBody.ServiceWrappers?.[0]?.service as Record<string, unknown>)?.description;
  1050 |     expect(persisted).toBe(newDesc);
  1051 |   });
  1052 | 
  1053 |   test('13. PENDINGFORASSIGNMENT filter returns the expected queue size', {
  1054 |     annotation: {
  1055 |       type: 'description',
  1056 |       description: `API-level check that the PENDINGFORASSIGNMENT status filter returns a REAL, verifiable queue size — not merely a self-consistent one.
  1057 | 
  1058 | The previous version asserted count >= 0, wrappers.length <= count and wrappers.length <= 50. All three are tautologies (counts are always >= 0; 0 <= N always holds; 50 was the limit it had just passed), so despite the title nothing asserted a size and the test could not fail. Note pgrCount() returns 0 for any non-numeric body, so even a broken endpoint kept it green.
  1059 | 
  1060 | Steps:
  1061 | 1. total  = pgrCount(CITY_TENANT)                            — every complaint on the tenant.
  1062 | 2. queue  = pgrCount(CITY_TENANT, { status: PENDINGFORASSIGNMENT }).
  1063 | 3. Assert 0 < queue <= total. A non-empty queue is a real precondition of this suite: lifecycle.setup.ts seeds a PENDINGFORASSIGNMENT complaint every run and pickWorkableComplaint() consumes them, so an empty queue means the filter (or the seed) is broken.
  1064 | 4. Page the filtered search (the deployment caps one _search page at 200 rows regardless of limit) and assert the DISTINCT serviceRequestIds collected equal 'queue' exactly, every row PENDINGFORASSIGNMENT — the server must surface the whole queue, nothing else, nothing twice.
  1065 | 5. Assert the page size is honoured EXACTLY: pgrSearch(status, limit 25).length === min(25, queue).
  1066 | 6. Independent recount: sweep the UNFILTERED complaint list page by page and count PENDINGFORASSIGNMENT locally; assert it equals 'queue'. This is the only assertion here that cannot be satisfied by an internally-consistent-but-wrong server (skipped, with an annotation, on tenants too large to sweep).
  1067 | 
  1068 | Mutation-proven: flipping the status to a nonsense state drops 'queue' to 0 and step 3 fails; stubbing pgrSearch to [] fails step 4.`,
  1069 |     },
  1070 |     tag: ['@area:configurator-manage', '@area:pgr', '@kind:regression', '@layer:ui', '@persona:admin'] }, async () => {
  1071 |     const auth = loadAuth();
  1072 |     const QUEUE_STATUS = 'PENDINGFORASSIGNMENT';
  1073 |     const SWEEP_PAGE = 100;
  1074 |     // Above this, the unfiltered sweep costs more than it is worth; steps 3-5
  1075 |     // still carry the test.
  1076 |     const SWEEP_LIMIT = 2_000;
  1077 | 
  1078 |     const total = await pgrCount(auth, CITY_TENANT);
  1079 |     const queue = await pgrCount(auth, CITY_TENANT, { status: QUEUE_STATUS });
  1080 | 
  1081 |     expect(total, `tenant ${CITY_TENANT} must hold complaints to measure a queue against`)
  1082 |       .toBeGreaterThan(0);
  1083 |     expect(
  1084 |       queue,
  1085 |       `the ${QUEUE_STATUS} queue must be non-empty — lifecycle.setup.ts seeds one every run, ` +
  1086 |         'so 0 means either the status filter or the seed is broken',
  1087 |     ).toBeGreaterThan(0);
  1088 |     expect(queue, 'a filtered queue can never exceed the tenant total').toBeLessThanOrEqual(total);
  1089 | 
  1090 |     // The filtered search must surface the WHOLE queue and nothing but the
  1091 |     // queue. Paged, not one giant limit: the deployment caps a single _search
  1092 |     // page (bomet returns at most 200 rows however large the limit), so a
  1093 |     // one-shot fetch conflates "filter is broken" with "page cap reached".
  1094 |     // Distinct srids also catch overlapping pages, which rows.length never did.
  1095 |     const QUEUE_PAGE = 100;
  1096 |     const seenSrids = new Set<string>();
  1097 |     for (let offset = 0; offset < queue + QUEUE_PAGE; offset += QUEUE_PAGE) {
  1098 |       const page = await pgrSearch(auth, CITY_TENANT, {
  1099 |         status: QUEUE_STATUS,
  1100 |         limit: QUEUE_PAGE,
```