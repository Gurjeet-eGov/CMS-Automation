# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/departments.spec.ts >> manage/departments >> 6. bulk export round-trip — downloaded xlsx parses
- Location: tests/admin/departments.spec.ts:604:7

# Error details

```
TimeoutError: page.waitForEvent: Timeout 30000ms exceeded while waiting for event "download"
=========================== logs ===========================
waiting for event "download"
============================================================
```

```
Error: locator.click: Test ended.
Call log:
  - waiting for getByRole('button', { name: /^Export$/i })

```

# Test source

```ts
  525 |       active: true,
  526 |     });
  527 |     // Track for cleanup — designation sits on its own schema so reuse
  528 |     // createdCodes is wrong; cleanup it directly in this test's teardown.
  529 |     test.info().annotations.push({ type: 'seed', description: `desig=${desigCode}` });
  530 | 
  531 |     await page.goto(`${LIST_PATH}/${encodeURIComponent(deptCode)}/show`);
  532 |     await page.getByRole('button', { name: /^Edit$/i }).click();
  533 |     await page.getByLabel(/^Active$/i).uncheck({ force: true });
  534 | 
  535 |     // Banner references the designation count (>= 1).
  536 |     await expect(
  537 |       page.getByText(/designation|depend|in use/i).first(),
  538 |     ).toBeVisible({ timeout: 10_000 });
  539 | 
  540 |     // Cancel — don't persist deactivation.
  541 |     await page.getByRole('button', { name: /^Cancel$/i }).click();
  542 | 
  543 |     // Cleanup the seeded designation inline — departments.afterAll only
  544 |     // handles the departments schema.
  545 |     await cleanupMdms([desigCode], 'common-masters.Designation', TENANT_CODE, auth);
  546 | 
  547 |     // Sanity — the employee probe hits HRMS; ensure HRMS is reachable at
  548 |     // all so a silent 500 here doesn't let the banner slip past in future.
  549 |     const employees = await employeeSearch(auth, TENANT_CODE, { limit: 1 });
  550 |     expect(Array.isArray(employees)).toBe(true);
  551 |   });
  552 | 
  553 |   test('5c. API update round-trip preserves auditDetails on a department', {
  554 |     annotation: {
  555 |       type: 'description',
  556 |       description: `Pure-API check that mdmsUpdate preserves the auditDetails block: lastModifiedTime should advance to >= the original createdTime. Ensures the data provider doesn't strip auditDetails (which would break list ordering by recency, related-row recency badges, etc).
  557 | 
  558 | Steps:
  559 | 1. Generate a unique code; track for cleanup.
  560 | 2. mdmsCreate a Department with name 'PW Audit <code>' (schema only allows {code, name, active}).
  561 | 3. mdmsSearch for [code]; capture pre record.
  562 | 4. Assert pre.auditDetails is truthy.
  563 | 5. Dynamically import mdmsUpdate; mutate pre.data.name to 'PW Audit Edited via API'.
  564 | 6. mdmsUpdate(auth, pre, true); capture updated.
  565 | 7. Assert updated.data.name === 'PW Audit Edited via API'.
  566 | 8. If both lastModifiedTime and createdTime are present, assert lastModifiedTime >= createdTime.
  567 | 
  568 | Pure-API — exercises the dataProvider logic the UI uses for save without going through the form. Uses the name field (not the dropped description) as the mutated field.`,
  569 |     },
  570 |     tag: ['@area:configurator-manage', '@area:hrms', '@kind:regression', '@layer:ui', '@persona:admin'] }, async ({}, testInfo) => {
  571 |     const auth = loadAuth();
  572 |     const code = testCode(testInfo, 'DEPT_AUDIT');
  573 |     createdCodes.add(code);
  574 | 
  575 |     // No `description` — Department schema is additionalProperties:false.
  576 |     await mdmsCreate(auth, TENANT_CODE, SCHEMA, code, {
  577 |       code,
  578 |       name: `PW Audit ${code}`,
  579 |       active: true,
  580 |     });
  581 | 
  582 |     // Fetch — bump the name via the UI-equivalent update path.
  583 |     const pre = (
  584 |       await mdmsSearch(auth, TENANT_CODE, SCHEMA, { uniqueIdentifiers: [code] })
  585 |     )[0];
  586 |     expect(pre).toBeTruthy();
  587 |     expect(pre.auditDetails).toBeTruthy();
  588 | 
  589 |     // Import on demand — keeps top-level imports tidy.
  590 |     const { mdmsUpdate } = await import('../utils/manage/api');
  591 |     pre.data = { ...pre.data, name: 'PW Audit Edited via API' };
  592 |     const updated = await mdmsUpdate(auth, pre, true);
  593 |     expect((updated.data as Record<string, unknown>).name).toBe(
  594 |       'PW Audit Edited via API',
  595 |     );
  596 |     // lastModifiedTime should advance (>= previous createdTime).
  597 |     const audit = updated.auditDetails as Record<string, number> | undefined;
  598 |     const preAudit = pre.auditDetails as Record<string, number> | undefined;
  599 |     if (audit?.lastModifiedTime && preAudit?.createdTime) {
  600 |       expect(audit.lastModifiedTime).toBeGreaterThanOrEqual(preAudit.createdTime);
  601 |     }
  602 |   });
  603 | 
  604 |   test('6. bulk export round-trip — downloaded xlsx parses', {
  605 |     annotation: {
  606 |       type: 'description',
  607 |       description: `Confirms the Export button on the Departments list produces a valid xlsx whose first sheet has the import template's header columns (code, name, description). Closes the import/export round-trip — same xlsx shape on both sides.
  608 | 
  609 | Steps:
  610 | 1. Navigate to /configurator/manage/departments.
  611 | 2. Set up a download promise; click Export button.
  612 | 3. Await download; get download.path(); assert truthy.
  613 | 4. Open the xlsx with ExcelJS; assert sheets[0] exists.
  614 | 5. Read first row; lowercase the strings; assert headers includes 'code', 'name', 'description'.
  615 | 6. Assert sheet.actualRowCount > 1 (at least header + one data row).
  616 | 
  617 | If a future build changes the export format (e.g. drops 'description'), the import flow would silently break — this test catches that.`,
  618 |     },
  619 |     tag: ['@area:configurator-manage', '@area:hrms', '@kind:regression', '@layer:ui', '@persona:admin'] }, async ({
  620 |     page,
  621 |   }) => {
  622 |     await page.goto(LIST_PATH);
  623 | 
  624 |     const downloadPromise = page.waitForEvent('download', { timeout: 30_000 });
> 625 |     await page.getByRole('button', { name: /^Export$/i }).click();
      |                                                           ^ Error: locator.click: Test ended.
  626 |     const download = await downloadPromise;
  627 | 
  628 |     const downloadPath = await download.path();
  629 |     expect(downloadPath).toBeTruthy();
  630 | 
  631 |     // Parse the xlsx and confirm the first sheet has a header row matching
  632 |     // the import template's column shape (code / name / description).
  633 |     const wb = new ExcelJS.Workbook();
  634 |     await wb.xlsx.readFile(downloadPath!);
  635 |     const sheet = wb.worksheets[0];
  636 |     expect(sheet, 'export should contain at least one sheet').toBeTruthy();
  637 |     const headerRow = sheet.getRow(1).values as Array<string | undefined>;
  638 |     const headers = headerRow
  639 |       .filter((v): v is string => typeof v === 'string')
  640 |       .map((h) => h.toLowerCase());
  641 | 
  642 |     expect(headers).toContain('code');
  643 |     expect(headers).toContain('name');
  644 |     // 'description' may be optional depending on tenant config but the
  645 |     // round-trip relies on it being present.
  646 |     expect(headers).toContain('description');
  647 | 
  648 |     // Sheet should have at least the rows we know exist on the tenant.
  649 |     expect(sheet.actualRowCount).toBeGreaterThan(1);
  650 |   });
  651 | });
  652 | 
  653 | // --- Helpers local to this spec ---
  654 | 
  655 | async function buildDepartmentXlsx(
  656 |   rows: Array<{ code: string; name: string; description: string }>,
  657 | ): Promise<Buffer> {
  658 |   const wb = new ExcelJS.Workbook();
  659 |   const sheet = wb.addWorksheet('Department');
  660 |   sheet.addRow(['code', 'name', 'description']);
  661 |   for (const r of rows) sheet.addRow([r.code, r.name, r.description]);
  662 |   const buf = await wb.xlsx.writeBuffer();
  663 |   return Buffer.from(buf as ArrayBuffer);
  664 | }
  665 | 
  666 | async function searchByCodes(
  667 |   auth: AuthInfo,
  668 |   codes: string[],
  669 | ): Promise<Array<{ uniqueIdentifier: string; isActive?: boolean }>> {
  670 |   const { mdmsSearch } = await import('../utils/manage/api');
  671 |   return mdmsSearch(auth, TENANT_CODE, SCHEMA, {
  672 |     uniqueIdentifiers: codes,
  673 |     limit: codes.length + 5,
  674 |   });
  675 | }
  676 | 
```