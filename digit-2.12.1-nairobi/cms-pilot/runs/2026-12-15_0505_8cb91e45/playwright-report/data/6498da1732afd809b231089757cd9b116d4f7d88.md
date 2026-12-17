# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/recently-shipped-fixes.spec.ts >> CCRS#42 — Complaint Type category labels >> API: every COMPLAINT_HIERARCHY.<categoryCode> row is labelled in every advertised locale
- Location: tests/admin/recently-shipped-fixes.spec.ts:335:7

# Error details

```
Error: COMPLAINT_HIERARCHY.WATERRELATEDISSUES missing in en_IN

expect(received).toBeTruthy()

Received: undefined
```

# Test source

```ts
  291 |     for (const code of codes) {
  292 |       const row = messages.find((m) => m.code === code);
  293 |       expect(row, `localization row missing for ${code}`).toBeTruthy();
  294 |       // Sentence-case (i.e. NOT identical to the upper-snake code).
  295 |       expect(row!.message.toUpperCase()).not.toBe(row!.message);
  296 |     }
  297 |   });
  298 | 
  299 |   test('API: ES_COMMON_TAKE_ACTION resolves to "Take Action"', {
  300 |     annotation: {
  301 |       type: 'description',
  302 |       description: `Anchored localization check for the Take Action button in the PGR detail page. ES_COMMON_TAKE_ACTION must resolve to text matching /Take Action/i in en_IN — pinned because this label is used in many test selectors.
  303 | 
  304 | Steps:
  305 | 1. POST /localization/messages/v1/_search?codes=ES_COMMON_TAKE_ACTION&tenantId=ke&locale=en_IN.
  306 | 2. Find the message with code ES_COMMON_TAKE_ACTION.
  307 | 3. Assert message matches /Take Action/i.
  308 | 
  309 | If this row goes missing or its copy changes, several PGR UI tests in this suite fail at selector time.`,
  310 |     },
  311 |     tag: ['@area:configurator-manage', '@ccrs:430', '@kind:regression', '@layer:api', '@persona:admin'] }, async () => {
  312 |     const r = await fetch(
  313 |       `${LOC_SEARCH}?codes=ES_COMMON_TAKE_ACTION&tenantId=${ROOT_TENANT}&locale=en_IN`,
  314 |       {
  315 |         method: 'POST',
  316 |         headers: { 'Content-Type': 'application/json' },
  317 |         body: JSON.stringify({ RequestInfo: { authToken: '' } }),
  318 |       },
  319 |     );
  320 |     const json = await r.json();
  321 |     const row = (json.messages ?? []).find(
  322 |       (m: { code: string }) => m.code === 'ES_COMMON_TAKE_ACTION',
  323 |     );
  324 |     expect(row?.message).toMatch(/Take Action/i);
  325 |   });
  326 | });
  327 | 
  328 | // Tier-3 / deployment-pinned: the sw_KE locale + the en_IN PGR action
  329 | // labels are seeded by the CCRS Kenya rollout. On a deployment without
  330 | // that seed these blocks will fail at the locale-presence assertion.
  331 | // TODO(Phase 7): add a skip-when-locale-not-seeded guard (probe
  332 | // /localization/messages with module=rainmaker-common,locale=sw_KE and
  333 | // short-circuit if rows === 0) instead of asserting unconditionally.
  334 | test.describe('CCRS#42 — Complaint Type category labels', () => {
  335 |   test('API: every COMPLAINT_HIERARCHY.<categoryCode> row is labelled in every advertised locale', {
  336 |     annotation: {
  337 |       type: 'description',
  338 |       description: `Catches CCRS#42 (Complaint Type dropdown blank rows). Every category node of RAINMAKER-PGR.ComplaintHierarchy must have a COMPLAINT_HIERARCHY.<CODE> localization row in every locale the deployment advertises. These category codes are the parentCode values of the leaf complaint types — they replaced the legacy menuPath grouping key (and the legacy SERVICEDEFS.<code> namespace). Pre-fix the configurator's complaint type seed didn't push these keys, so the citizen dropdown rendered blank group options.
  339 | 
  340 | Steps:
  341 | 1. Read RAINMAKER-PGR.ComplaintHierarchy from MDMS and keep the INTERIOR nodes — those carrying neither department nor slaHours. Leaves are complaint types, not categories.
  342 | 2. Drop the suite's own PW* leftovers (complaint-types.spec.ts creates and never removes them).
  343 | 3. Skip if the deployment has no category nodes at all.
  344 | 4. For each locale in LOCALES, POST /localization/messages/v1/_search in chunks of 40 codes and assert each code resolves to a non-empty message.
  345 | 
  346 | Deployment-agnostic by construction: it asserts on whatever hierarchy the tenant
  347 | actually has, in whatever locales it actually advertises. The previous version
  348 | pinned Kenya's five rollout codes (ADMINISTRATION, WATERRELATED, LANDRATES,
  349 | MOBILITYANDWORKS, FINANCEANDREVENUE) and the sw_KE locale, so it failed on the
  350 | first locale of any non-Kenya tenant — and its skip-guard probed sw_KE row counts,
  351 | which is unrelated to whether those codes exist.`,
  352 |     },
  353 |     tag: ['@area:configurator-manage', '@ccrs:42', '@kind:regression', '@layer:api', '@persona:admin'] }, async () => {
  354 |     // Complaint-type labels moved off the legacy SERVICEDEFS.* namespace to
  355 |     // key-based COMPLAINT_HIERARCHY.<categoryCode> (seeded for every node).
  356 |     //
  357 |     // The category codes are read from THIS deployment's own hierarchy, not
  358 |     // pinned to Kenya's rollout. The previous list (ADMINISTRATION, WATERRELATED,
  359 |     // LANDRATES, MOBILITYANDWORKS, FINANCEANDREVENUE) exists only on ke, so on any
  360 |     // other tenant this failed on the very first locale — and the since-removed
  361 |     // `swKeSeeded()` guard could not have saved it, because it probed whether the
  362 |     // sw_KE LOCALE had rows, which is unrelated to whether the Kenya HIERARCHY exists.
  363 |     const codes = await categoryCodes();
  364 |     test.skip(
  365 |       codes.length === 0,
  366 |       'deployment has no interior ComplaintHierarchy nodes to label',
  367 |     );
  368 |     // Only assert locales this deployment actually advertises — asserting sw_KE
  369 |     // on a non-Kenya tenant is the same pinning mistake in a different field.
  370 |     for (const locale of LOCALES) {
  371 |       // Codes go in the query string, so request them in chunks — a deployment
  372 |       // with a broad hierarchy would otherwise exceed nginx's request-line limit
  373 |       // and get back an HTML 414 that fails as an opaque JSON parse error.
  374 |       const messages: Array<{ code: string; message: string }> = [];
  375 |       for (let i = 0; i < codes.length; i += 40) {
  376 |         const chunk = codes.slice(i, i + 40);
  377 |         const r = await fetch(
  378 |           `${LOC_SEARCH}?codes=${chunk.join(',')}&tenantId=${ROOT_TENANT}&locale=${locale}`,
  379 |           {
  380 |             method: 'POST',
  381 |             headers: { 'Content-Type': 'application/json' },
  382 |             body: JSON.stringify({ RequestInfo: { authToken: '' } }),
  383 |           },
  384 |         );
  385 |         expect(r.ok, `localization _search failed for ${locale} (HTTP ${r.status})`).toBeTruthy();
  386 |         const json = await r.json();
  387 |         messages.push(...((json.messages ?? []) as Array<{ code: string; message: string }>));
  388 |       }
  389 |       for (const code of codes) {
  390 |         const row = messages.find((m) => m.code === code);
> 391 |         expect(row, `${code} missing in ${locale}`).toBeTruthy();
      |                                                     ^ Error: COMPLAINT_HIERARCHY.WATERRELATEDISSUES missing in en_IN
  392 |         expect(row!.message.length).toBeGreaterThan(0);
  393 |       }
  394 |     }
  395 |   });
  396 | });
  397 | 
  398 | /**
  399 |  * Row count for `module=rainmaker-common` at a given locale on this deployment.
  400 |  * Local to this block so the two tests below bracket the same regression from
  401 |  * the same read.
  402 |  */
  403 | async function commonRowCount(locale: string): Promise<number> {
  404 |   const r = await fetch(
  405 |     `${LOC_SEARCH}?module=rainmaker-common&locale=${encodeURIComponent(locale)}&tenantId=${ROOT_TENANT}`,
  406 |     {
  407 |       method: 'POST',
  408 |       headers: { 'Content-Type': 'application/json' },
  409 |       body: JSON.stringify({ RequestInfo: { authToken: '' } }),
  410 |     },
  411 |   );
  412 |   const json = await r.json();
  413 |   return (json.messages ?? []).length;
  414 | }
  415 | 
  416 | /**
  417 |  * The mangle CCRS#44 produced: `getLocale`/`updateResources` appended a
  418 |  * hardcoded `IN` region to whatever locale was already region-qualified, turning
  419 |  * `sw_KE` into `sw_KEIN`. The suffix is India's regardless of the locale, so the
  420 |  * same bug turns `en_IN` into `en_ININ` — which is what makes this checkable on
  421 |  * a single-locale Indian deployment too, rather than only on Kenya.
  422 |  */
  423 | const mangleLocale = (locale: string) => `${locale}IN`;
  424 | 
  425 | test.describe('CCRS#44 — locale region-append regression', () => {
  426 |   test('API: every locale this deployment advertises resolves rainmaker-common rows', {
  427 |     annotation: {
  428 |       type: 'description',
  429 |       description: `Catches CCRS#44 (locale region-append regression): the UI's getLocale/updateResources used to append a hardcoded 'IN' region, mangling 'sw_KE' into 'sw_KEIN'; the broken locale returned 0 messages, so every string in that language silently fell back to en_IN.
  430 | 
  431 | Asserted against the locales the deployment ITSELF advertises (profile-discovered, LOCALES) rather than the hardcoded sw_KE this used to pin. Pinning sw_KE meant the test self-skipped on every non-Kenya deployment — including \`pg\`, where the identical bug would mangle en_IN into en_ININ and break the only language the tenant has.
  432 | 
  433 | Steps:
  434 | 1. For each locale in LOCALES, POST /localization/messages/v1/_search?module=rainmaker-common&locale=<locale>&tenantId=<root>.
  435 | 2. Assert every advertised locale returns at least one row — a locale the deployment advertises but cannot resolve is the post-mangle symptom.
  436 | 3. Assert the richest advertised locale returns > 100 rows: far above the empty-result case, below any realistic count, so it cleanly separates "broken" from "working" without assuming how big the module is.`,
  437 |     },
  438 |     tag: ['@area:configurator-manage', '@ccrs:44', '@kind:regression', '@layer:api', '@persona:admin'] }, async () => {
  439 |     const counts: Record<string, number> = {};
  440 |     for (const locale of LOCALES) counts[locale] = await commonRowCount(locale);
  441 | 
  442 |     for (const locale of LOCALES) {
  443 |       expect(
  444 |         counts[locale],
  445 |         `${locale} is advertised by this deployment but resolves 0 rainmaker-common rows: ${JSON.stringify(counts)}`,
  446 |       ).toBeGreaterThan(0);
  447 |     }
  448 |     // Threshold applied to the richest locale only. Every advertised locale is
  449 |     // already within 25% of the richest (that is discoverLocales' own floor), so
  450 |     // a per-locale >100 would be asserting the seed's absolute size rather than
  451 |     // the regression — and would fail on a legitimately sparse secondary language.
  452 |     expect(
  453 |       Math.max(...Object.values(counts)),
  454 |       `no advertised locale carries a real rainmaker-common bundle: ${JSON.stringify(counts)}`,
  455 |     ).toBeGreaterThan(100);
  456 |   });
  457 | 
  458 |   test('API: the region-appended mangle of each advertised locale is empty — proves the dataset itself is clean', {
  459 |     annotation: {
  460 |       type: 'description',
  461 |       description: `Companion to the test above: confirms the mangled locale the UI used to send pre-fix ('<locale>' + 'IN' — sw_KE -> sw_KEIN, en_IN -> en_ININ) returns 0 rows. Proves the dataset itself contains no mangled rows, i.e. pre-fix the bug was strictly client-side rather than a stale upload — and that the mangle is genuinely destructive, which is what made the regression invisible as anything but "everything is in English".
  462 | 
  463 | Steps:
  464 | 1. For each locale in LOCALES, POST /localization/messages/v1/_search with locale=<locale>IN.
  465 | 2. Assert each returns exactly 0 messages.
  466 | 
  467 | Pairs with the test above to bracket the regression: the clean locale must resolve, the mangled one must not.`,
  468 |     },
  469 |     tag: ['@area:configurator-manage', '@ccrs:44', '@kind:edge-case', '@kind:regression', '@layer:api', '@persona:admin'] }, async () => {
  470 |     for (const locale of LOCALES) {
  471 |       const mangled = mangleLocale(locale);
  472 |       expect(
  473 |         await commonRowCount(mangled),
  474 |         `${mangled} must resolve nothing — a row set here would mean the mangled locale was actually uploaded`,
  475 |       ).toBe(0);
  476 |     }
  477 |   });
  478 | });
  479 | 
  480 | test.describe('CCRS#417 — Undo toast removed from configurator', () => {
  481 |   test('UI: no UndoToast container is mounted after navigating into the configurator', {
  482 |     annotation: {
  483 |       type: 'description',
  484 |       description: `Catches CCRS#417: the configurator used to render a global UndoToast inside <App>, but real rollback compensators are blocked on backend support, so the toast was misleading. Post-fix the UndoToast component is not mounted on any screen.
  485 | 
  486 | Steps:
  487 | 1. Open a fresh browser context with the auth.json storageState.
  488 | 2. Navigate to /configurator/manage; wait for domcontentloaded then 1.5s for SPA + toasts to render.
  489 | 3. Locate getByText(/Undo available for/i); assert count === 0.
  490 | 4. Locate getByRole('button', { name: /^Undo$/ }); assert count === 0.
  491 | 
```