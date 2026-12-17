# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/departments.spec.ts >> manage/departments — refresh, paging and record protection >> paging moves through the departments page by page with the server total @CMS/166
- Location: tests/admin/departments.spec.ts:715:7

# Error details

```
Error: page 2 must be fetched from the server (a search with offset 10), not cut from one big download

expect(received).toContain(expected) // indexOf

Expected value: "offset=10 limit=10"
Received array: ["offset=0 limit=1000"]
```

# Test source

```ts
  664 |   sheet.addRow(['code', 'name', 'description']);
  665 |   for (const r of rows) sheet.addRow([r.code, r.name, r.description]);
  666 |   const buf = await wb.xlsx.writeBuffer();
  667 |   return Buffer.from(buf as ArrayBuffer);
  668 | }
  669 | 
  670 | async function searchByCodes(
  671 |   auth: AuthInfo,
  672 |   codes: string[],
  673 | ): Promise<Array<{ uniqueIdentifier: string; isActive?: boolean }>> {
  674 |   const { mdmsSearch } = await import('../utils/manage/api');
  675 |   return mdmsSearch(auth, TENANT_CODE, SCHEMA, {
  676 |     uniqueIdentifiers: codes,
  677 |     limit: codes.length + 5,
  678 |   });
  679 | }
  680 | 
  681 | test.describe('manage/departments — refresh, paging and record protection', () => {
  682 |   test('Refresh shows a department created elsewhere without reloading the page @CMS/92', {
  683 |     annotation: {
  684 |       type: 'description',
  685 |       description: `CMS/92: on clicking Refresh, records created or edited elsewhere show in the list without a full page reload.
  686 | 
  687 | Steps:
  688 | 1. Open the departments list and search a fresh code: the list shows no records.
  689 | 2. Create a department with that code through the MDMS API, as another admin would.
  690 | 3. Mark the window, then click Refresh.
  691 | 4. The new row shows, and the window mark is still there, so the page was not reloaded.`,
  692 |     },
  693 |     tag: ['@persona:admin', '@area:configurator-manage', '@layer:ui', '@kind:functional'],
  694 |   }, async ({ page }, testInfo) => {
  695 |     const auth = loadAuth();
  696 |     const code = testCode(testInfo, 'DEPT_REFRESH');
  697 |     createdCodes.add(code);
  698 | 
  699 |     await page.goto(LIST_PATH);
  700 |     await expect(page.getByRole('table')).toBeVisible();
  701 |     await page.locator('#main-content').getByPlaceholder(/search/i).first().fill(code);
  702 |     await expect(page.getByText(/no records/i).first()).toBeVisible();
  703 | 
  704 |     await mdmsCreate(auth, TENANT_CODE, SCHEMA, code, { code, name: `PW Refresh ${code}`, active: true });
  705 |     await page.evaluate(() => { (window as unknown as { __cms92?: string }).__cms92 = 'same page'; });
  706 | 
  707 |     await page.getByRole('button', { name: /^Refresh$/ }).click();
  708 |     await expect(page.getByRole('row').filter({ hasText: code })).toBeVisible({ timeout: 15_000 });
  709 |     expect(
  710 |       await page.evaluate(() => (window as unknown as { __cms92?: string }).__cms92),
  711 |       'Refresh must update the list in place, not reload the page',
  712 |     ).toBe('same page');
  713 |   });
  714 | 
  715 |   test('paging moves through the departments page by page with the server total @CMS/166', {
  716 |     annotation: {
  717 |       type: 'description',
  718 |       description: `CMS/166: the master-data list pages through its records; each page is fetched from the server, navigation works, and the total count is right.
  719 | 
  720 | Steps:
  721 | 1. Read every department through the MDMS API for the total. With 10 or fewer, create scratch departments so there is a second page.
  722 | 2. Open the list (10 rows per page): it shows 10 rows and the range 1-10 of the API total.
  723 | 3. Click Next: a server search asks for offset 10; the page shows rows 11-20 of the same total, none of them from page 1.
  724 | 4. Click Previous: page 1's rows come back.
  725 | 5. Switch Rows per page to 25: the list shows 25 rows (or all of them, if fewer).`,
  726 |     },
  727 |     tag: ['@persona:admin', '@area:configurator-manage', '@layer:ui', '@kind:functional'],
  728 |   }, async ({ page }, testInfo) => {
  729 |     const auth = loadAuth();
  730 |     let total = (await mdmsSearch(auth, TENANT_CODE, SCHEMA, { limit: 1000 })).length;
  731 |     for (let i = 0; total <= 10; i++, total++) {
  732 |       const code = testCodeIndexed(testInfo, 'DEPT_PAGE', i);
  733 |       createdCodes.add(code);
  734 |       await mdmsCreate(auth, TENANT_CODE, SCHEMA, code, { code, name: `PW Page ${code}`, active: true });
  735 |     }
  736 | 
  737 |     await page.goto(LIST_PATH);
  738 |     const dataRows = page.getByRole('row').filter({ has: page.getByRole('cell') });
  739 |     const main = page.locator('#main-content');
  740 |     const range = (from: number, to: number) => new RegExp(`\\b${from}\\s*[-–]\\s*${to}\\D+${total}(?!\\d)`);
  741 |     const pageCodes = async () => (await dataRows.locator('td:first-child').allInnerTexts()).map((t) => t.trim());
  742 | 
  743 |     await expect(dataRows).toHaveCount(10);
  744 |     await expect(main).toContainText(range(1, 10));
  745 |     const page1 = await pageCodes();
  746 | 
  747 |     const searches: Array<Record<string, unknown>> = [];
  748 |     page.on('request', (r) => {
  749 |       if (r.method() === 'POST' && new URL(r.url()).pathname.endsWith('/mdms-v2/v2/_search')) {
  750 |         const criteria = (r.postDataJSON() as { MdmsCriteria?: Record<string, unknown> } | null)?.MdmsCriteria;
  751 |         if (criteria?.schemaCode === SCHEMA) searches.push(criteria);
  752 |       }
  753 |     });
  754 |     await page.getByRole('button', { name: /^Next$/ }).click();
  755 |     await expect(main).toContainText(range(11, Math.min(20, total)));
  756 |     // The range label can update a beat before the rows do, so poll the rows.
  757 |     await expect
  758 |       .poll(async () => { const codes = await pageCodes(); return codes.length > 0 && codes.every((c) => !page1.includes(c)); },
  759 |         { message: 'page 2 must list rows, none of them from page 1' })
  760 |       .toBe(true);
  761 |     expect.soft(
  762 |       searches.map((c) => `offset=${c.offset} limit=${c.limit}`),
  763 |       'page 2 must be fetched from the server (a search with offset 10), not cut from one big download',
> 764 |     ).toContain('offset=10 limit=10');
      |       ^ Error: page 2 must be fetched from the server (a search with offset 10), not cut from one big download
  765 | 
  766 |     await page.getByRole('button', { name: /^Previous$/ }).click();
  767 |     await expect(main).toContainText(range(1, 10));
  768 |     await expect.poll(pageCodes).toEqual(page1);
  769 | 
  770 |     await page.locator('#rows-per-page').selectOption('25');
  771 |     await expect(dataRows).toHaveCount(Math.min(25, total));
  772 |     await expect(main).toContainText(range(1, Math.min(25, total)));
  773 |   });
  774 | 
  775 |   test('a saved department can be edited but not deleted, and its code is locked @EN2.20/052', {
  776 |     annotation: {
  777 |       type: 'description',
  778 |       description: `EN2.20/052: saved departments can't be deleted; their unique code can't be edited, while their other values can.
  779 | 
  780 | Steps:
  781 | 1. Create a scratch department through the MDMS API, then find it in the list.
  782 | 2. The list row offers no Delete action (soft check, so the rest still runs).
  783 | 3. Its Show page offers Edit and no Delete.
  784 | 4. On Edit, the Code field is disabled and the Name field is editable.`,
  785 |     },
  786 |     tag: ['@persona:admin', '@area:configurator-manage', '@layer:ui', '@kind:functional'],
  787 |   }, async ({ page }, testInfo) => {
  788 |     const auth = loadAuth();
  789 |     const code = testCode(testInfo, 'DEPT_NODEL');
  790 |     createdCodes.add(code);
  791 |     await mdmsCreate(auth, TENANT_CODE, SCHEMA, code, { code, name: `PW NoDelete ${code}`, active: true });
  792 | 
  793 |     await page.goto(LIST_PATH);
  794 |     await page.locator('#main-content').getByPlaceholder(/search/i).first().fill(code);
  795 |     const row = page.getByRole('row').filter({ hasText: code });
  796 |     await expect(row).toBeVisible({ timeout: 15_000 });
  797 |     await expect.soft(
  798 |       row.getByRole('button', { name: /delete/i }),
  799 |       'a saved department must not offer Delete in the list',
  800 |     ).toHaveCount(0);
  801 | 
  802 |     await row.getByRole('cell').first().click();
  803 |     await expect(page).toHaveURL(new RegExp(`/departments/${code}/show`));
  804 |     const edit = page.getByRole('button', { name: /^Edit$/i });
  805 |     await expect(edit).toBeVisible();
  806 |     await expect(page.locator('#main-content').getByRole('button', { name: /delete/i })).toHaveCount(0);
  807 | 
  808 |     await edit.click();
  809 |     await expect(page.locator('input[name="code"]')).toBeDisabled();
  810 |     await expect(page.locator('input[name="code"]')).toHaveValue(code);
  811 |     await expect(page.locator('input[name="name"]')).toBeEditable();
  812 |   });
  813 | });
  814 | 
```