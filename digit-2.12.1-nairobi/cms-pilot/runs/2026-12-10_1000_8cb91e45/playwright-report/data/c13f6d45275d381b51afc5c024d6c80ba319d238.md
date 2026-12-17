# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/localization.spec.ts >> manage/localization >> 2. upsert + cache-bust round-trip — value lands after bust, not before
- Location: tests/admin/localization.spec.ts:103:7

# Error details

```
Error: _upsert failed: InvalidAccessTokenException
```

# Test source

```ts
  413 |       );
  414 |       return Array.from(new Set(cells.filter(Boolean)));
  415 |     };
  416 | 
  417 |     const before = await modulesOnPage();
  418 |     expect(before.length, 'unfiltered grid should render module values').toBeGreaterThan(0);
  419 | 
  420 |     // ModuleSelector's caption is a bare <span>Module:</span>, NOT a <label for>,
  421 |     // so getByLabel(/^Module/i) matched nothing and this test used to self-skip.
  422 |     // The Radix SelectTrigger is exposed as role=combobox and renders its current
  423 |     // value ("All modules" while unfiltered) — match on that.
  424 |     const moduleFilter = page.getByRole('combobox').filter({ hasText: /module/i }).first();
  425 |     await expect(moduleFilter).toBeVisible();
  426 |     await moduleFilter.click();
  427 | 
  428 |     // MODULE_OPTIONS mixes bare codes ("rainmaker-pgr") with decorated labels
  429 |     // ("Configurator UI (configurator-ui)") and an "All modules" sentinel.
  430 |     // Keep only bare codes we aren't already looking at — picking the sentinel
  431 |     // filters nothing and would make this test vacuous.
  432 |     const candidates = (await page.getByRole('option').allTextContents())
  433 |       .map((t) => t.trim())
  434 |       .filter((t) => /^[a-z0-9][a-z0-9-]*$/i.test(t) && !before.includes(t));
  435 | 
  436 |     const auth = loadAuth();
  437 |     let target = '';
  438 |     for (const candidate of candidates) {
  439 |       if ((await locSearch(auth, TENANT_CODE, 'en_IN', candidate)).length > 0) {
  440 |         target = candidate;
  441 |         break;
  442 |       }
  443 |     }
  444 |     // Data gap, not an app bug: a deployment seeded with a single module has no
  445 |     // second module to switch to.
  446 |     test.skip(
  447 |       !target,
  448 |       `no second populated module on this deployment (grid already showing ${JSON.stringify(before)})`,
  449 |     );
  450 | 
  451 |     await page.getByRole('option', { name: target, exact: true }).click();
  452 | 
  453 |     // setFilters(..., undefined, true) debounces, and selecting an option in an
  454 |     // SPA fires no navigation — waitForLoadState('networkidle') would return in
  455 |     // ~0.2 ms, before React had dispatched the refetch. Poll the rendered column.
  456 |     await expect.poll(modulesOnPage, { timeout: 60_000 }).toEqual([target]);
  457 |     expect(
  458 |       await dataRows.count(),
  459 |       'filtered grid should still render rows',
  460 |     ).toBeGreaterThan(0);
  461 |   });
  462 | });
  463 | 
  464 | // --- Local helpers — inline so we don't widen helpers/api.ts for a single
  465 | // page's contract. Kept symmetric with DigitApiClient.localization*. ---
  466 | 
  467 | interface LocMessage { code: string; message: string; module: string; locale?: string }
  468 | 
  469 | async function locSearch(
  470 |   auth: AuthInfo,
  471 |   tenantId: string,
  472 |   locale: string,
  473 |   module?: string,
  474 | ): Promise<LocMessage[]> {
  475 |   const params = new URLSearchParams({ tenantId, locale });
  476 |   if (module) params.append('module', module);
  477 |   const url = `${auth.baseUrl}/localization/messages/v1/_search?${params.toString()}`;
  478 |   const res = await fetch(url, {
  479 |     method: 'POST',
  480 |     headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auth.token}` },
  481 |     body: JSON.stringify({
  482 |       RequestInfo: {
  483 |         apiId: 'Rainmaker', ver: '1.0', ts: Date.now(),
  484 |         msgId: `${Date.now()}|en_IN`, authToken: auth.token,
  485 |       },
  486 |     }),
  487 |   });
  488 |   const data = await res.json() as { messages?: LocMessage[] };
  489 |   return data.messages || [];
  490 | }
  491 | 
  492 | async function locUpsert(
  493 |   auth: AuthInfo,
  494 |   tenantId: string,
  495 |   locale: string,
  496 |   messages: LocMessage[],
  497 | ): Promise<LocMessage[]> {
  498 |   const url = `${auth.baseUrl}/localization/messages/v1/_upsert?tenantId=${tenantId}&locale=${locale}`;
  499 |   const res = await fetch(url, {
  500 |     method: 'POST',
  501 |     headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auth.token}` },
  502 |     body: JSON.stringify({
  503 |       RequestInfo: {
  504 |         apiId: 'Rainmaker', ver: '1.0', ts: Date.now(),
  505 |         msgId: `${Date.now()}|en_IN`, authToken: auth.token,
  506 |       },
  507 |       tenantId,
  508 |       messages: messages.map((m) => ({ ...m, locale })),
  509 |     }),
  510 |   });
  511 |   const data = await res.json() as { messages?: LocMessage[]; Errors?: Array<{ code?: string; message?: string }> };
  512 |   if (data.Errors?.length) {
> 513 |     throw new Error(`_upsert failed: ${data.Errors.map((e) => e.code).join(', ')}`);
      |           ^ Error: _upsert failed: InvalidAccessTokenException
  514 |   }
  515 |   return data.messages || [];
  516 | }
  517 | 
  518 | async function locDelete(
  519 |   auth: AuthInfo,
  520 |   tenantId: string,
  521 |   locale: string,
  522 |   messages: Array<{ code: string; module: string }>,
  523 | ): Promise<boolean> {
  524 |   const url = `${auth.baseUrl}/localization/messages/v1/_delete`;
  525 |   const res = await fetch(url, {
  526 |     method: 'POST',
  527 |     headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auth.token}` },
  528 |     body: JSON.stringify({
  529 |       RequestInfo: {
  530 |         apiId: 'Rainmaker', ver: '1.0', ts: Date.now(),
  531 |         msgId: `${Date.now()}|en_IN`, authToken: auth.token,
  532 |       },
  533 |       tenantId,
  534 |       messages: messages.map((m) => ({ ...m, locale })),
  535 |     }),
  536 |   });
  537 |   const data = await res.json() as { successful?: boolean };
  538 |   return data.successful === true;
  539 | }
  540 | 
  541 | async function locCacheBust(auth: AuthInfo): Promise<void> {
  542 |   const url = `${auth.baseUrl}/localization/messages/cache-bust`;
  543 |   await fetch(url, {
  544 |     method: 'POST',
  545 |     headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auth.token}` },
  546 |     body: JSON.stringify({
  547 |       RequestInfo: {
  548 |         apiId: 'Rainmaker', ver: '1.0', ts: Date.now(),
  549 |         msgId: `${Date.now()}|en_IN`, authToken: auth.token,
  550 |       },
  551 |     }),
  552 |   });
  553 | }
  554 | 
```