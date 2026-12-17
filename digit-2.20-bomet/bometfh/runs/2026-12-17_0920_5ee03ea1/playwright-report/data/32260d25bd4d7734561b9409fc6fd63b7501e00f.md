# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/designations.spec.ts >> manage/designations — record protection >> a saved designation can be edited but not deleted, and its code is locked @EN2.20/052
- Location: tests/admin/designations.spec.ts:660:7

# Error details

```
Error: a saved designation must not offer Delete in the list

expect(locator).toHaveCount(expected) failed

Locator:  getByRole('row').filter({ hasText: 'PW_29CFEBFB_DESIGNODEL' }).getByRole('button', { name: /delete/i })
Expected: 0
Received: 1
Timeout:  15000ms

Call log:
  - a saved designation must not offer Delete in the list with timeout 15000ms
  - waiting for getByRole('row').filter({ hasText: 'PW_29CFEBFB_DESIGNODEL' }).getByRole('button', { name: /delete/i })
    19 × locator resolved to 1 element
       - unexpected value "1"

```

# Test source

```ts
  587 |     .toString(36)
  588 |     .toUpperCase();
  589 | }
  590 | 
  591 | /**
  592 |  * Pick one or more department chips from the combobox. Types the code,
  593 |  * waits for the option, clicks it. Repeats per code.
  594 |  */
  595 | async function pickDepartmentChips(
  596 |   page: import('@playwright/test').Page,
  597 |   codes: string[],
  598 | ): Promise<void> {
  599 |   // The Departments control is a role=combobox input carrying the
  600 |   // "Search departments…" placeholder (DepartmentChipInput). A bare
  601 |   // getByRole('combobox').first() wrongly matched the header language
  602 |   // switcher (also role=combobox), so target the placeholder directly and
  603 |   // fall back to the labeled control.
  604 |   const byPlaceholder = page.getByPlaceholder(/search departments/i);
  605 |   const input = (await byPlaceholder.count())
  606 |     ? byPlaceholder.first()
  607 |     : page.getByLabel(/^Departments?/i);
  608 | 
  609 |   for (const code of codes) {
  610 |     await input.click();
  611 |     await input.fill(code);
  612 |     // The listbox option matches code text exactly. Wait for it to render
  613 |     // (the departments reference list can still be fetching right after an
  614 |     // edit-form mount) before clicking, else the click races an empty list.
  615 |     const option = page.getByRole('option', { name: new RegExp(code) }).first();
  616 |     await option.waitFor({ state: 'visible', timeout: 15_000 });
  617 |     await option.click();
  618 |     // Confirm the chip actually landed — each selected chip renders a
  619 |     // remove button labelled `remove <code>` — before moving on. Guards
  620 |     // against a silently-dropped selection (the add-then-Save race).
  621 |     await expect(
  622 |       page.getByRole('button', { name: `remove ${code}` }),
  623 |     ).toBeVisible({ timeout: 10_000 });
  624 |     // Clear the input ready for the next pick.
  625 |     await input.fill('');
  626 |   }
  627 | }
  628 | 
  629 | async function removeDepartmentChip(
  630 |   page: import('@playwright/test').Page,
  631 |   code: string,
  632 | ): Promise<void> {
  633 |   // Each selected chip renders a remove button labelled `remove <code>`
  634 |   // (DepartmentChipInput uses an <X> lucide icon + aria-label, NOT a "×"
  635 |   // text glyph — so a text-based fallback never matches). Target the
  636 |   // accessible name directly and wait for the chip to actually disappear.
  637 |   const removeBtn = page.getByRole('button', { name: `remove ${code}` });
  638 |   await removeBtn.click();
  639 |   await expect(removeBtn).toHaveCount(0, { timeout: 10_000 });
  640 | }
  641 | 
  642 | async function buildDesignationXlsx(
  643 |   rows: Array<{
  644 |     code: string; name: string; description: string; department: string;
  645 |   }>,
  646 | ): Promise<Buffer> {
  647 |   const wb = new ExcelJS.Workbook();
  648 |   const sheet = wb.addWorksheet('Designation');
  649 |   sheet.addRow(['code', 'name', 'description', 'department']);
  650 |   for (const r of rows) sheet.addRow([r.code, r.name, r.description, r.department]);
  651 |   const buf = await wb.xlsx.writeBuffer();
  652 |   return Buffer.from(buf as ArrayBuffer);
  653 | }
  654 | 
  655 | // Silence unused import warnings for AuthInfo / MdmsRecord which surface
  656 | // when the file is read in isolation but matter for type stability.
  657 | export type _Reexport = AuthInfo | MdmsRecord;
  658 | 
  659 | test.describe('manage/designations — record protection', () => {
  660 |   test('a saved designation can be edited but not deleted, and its code is locked @EN2.20/052', {
  661 |     annotation: {
  662 |       type: 'description',
  663 |       description: `EN2.20/052: saved designations can't be deleted; their unique code can't be edited, while their other values can.
  664 | 
  665 | Steps:
  666 | 1. Create a scratch designation (in a seeded scratch department) through the MDMS API, then find it in the list.
  667 | 2. The list row offers no Delete action (soft check, so the rest still runs).
  668 | 3. Its Show page offers Edit and no Delete.
  669 | 4. On Edit, the Code field is disabled and the Name field is editable.`,
  670 |     },
  671 |     tag: ['@persona:admin', '@area:configurator-manage', '@layer:ui', '@kind:functional'],
  672 |   }, async ({ page }, testInfo) => {
  673 |     const auth = loadAuth();
  674 |     const code = testCode(testInfo, 'DESIG_NODEL');
  675 |     createdDesigCodes.add(code);
  676 |     await mdmsCreate(auth, TENANT_CODE, DESIG_SCHEMA, code, {
  677 |       code, name: `PW NoDelete ${code}`, active: true, department: [DEPT_A], description: 'record protection check',
  678 |     });
  679 | 
  680 |     await page.goto(LIST_PATH);
  681 |     await page.locator('#main-content').getByPlaceholder(/search/i).first().fill(code);
  682 |     const row = page.getByRole('row').filter({ hasText: code });
  683 |     await expect(row).toBeVisible({ timeout: 15_000 });
  684 |     await expect.soft(
  685 |       row.getByRole('button', { name: /delete/i }),
  686 |       'a saved designation must not offer Delete in the list',
> 687 |     ).toHaveCount(0);
      |       ^ Error: a saved designation must not offer Delete in the list
  688 | 
  689 |     await row.getByRole('cell').first().click();
  690 |     await expect(page).toHaveURL(new RegExp(`/designations/${code}/show`));
  691 |     const edit = page.getByRole('button', { name: /^Edit$/i });
  692 |     await expect(edit).toBeVisible();
  693 |     await expect(page.locator('#main-content').getByRole('button', { name: /delete/i })).toHaveCount(0);
  694 | 
  695 |     await edit.click();
  696 |     await expect(page.locator('input[name="code"]')).toBeDisabled();
  697 |     await expect(page.locator('input[name="code"]')).toHaveValue(code);
  698 |     await expect(page.locator('input[name="name"]')).toBeEditable();
  699 |   });
  700 | });
  701 | 
```