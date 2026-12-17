# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/departments.spec.ts >> manage/departments >> 1. list renders with header columns and filters narrow to the expected rows
- Location: tests/admin/departments.spec.ts:73:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('table')
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 15000ms
  - waiting for getByRole('table')

```

# Test source

```ts
  13  |   loadAuth,
  14  |   mdmsCreate,
  15  |   mdmsSearch,
  16  |   type AuthInfo,
  17  |   type MdmsRecord,
  18  | } from '../utils/manage/api';
  19  | import { testCode, testCodeIndexed } from '../utils/manage/codes';
  20  | import { cleanupMdms } from '../utils/manage/teardown';
  21  | import { ROOT_TENANT } from '../utils/env';
  22  | import { expectRelatedListSettled } from '../utils/configurator-hooks';
  23  | 
  24  | // Root (state) tenant, sourced from env (ROOT_TENANT / DIGIT_TENANT) so the
  25  | // suite is deployment-portable — no hardcoded 'ke'.
  26  | const TENANT_CODE = ROOT_TENANT;
  27  | const SCHEMA = 'common-masters.Department';
  28  | const LIST_PATH = '/configurator/manage/departments';
  29  | 
  30  | const createdCodes = new Set<string>();
  31  | 
  32  | // Scratch records this suite (and every previous run) created are prefixed
  33  | // PW_ / *_PW* by utils/manage/codes. A long-lived deployment accumulates
  34  | // thousands of them, so "pick a real record" has to exclude them explicitly —
  35  | // the same pattern the rest of the suite uses.
  36  | const SCRATCH_CODE = /(^|_)PW[A-Z_]/i;
  37  | 
  38  | /** First active, non-scratch record — i.e. real tenant data, not our litter. */
  39  | function findRealRecord(records: MdmsRecord[]): MdmsRecord | undefined {
  40  |   return records.find(
  41  |     (r) =>
  42  |       r.isActive !== false &&
  43  |       !SCRATCH_CODE.test(String(r.uniqueIdentifier)) &&
  44  |       !SCRATCH_CODE.test(String((r.data as Record<string, unknown>)?.code ?? '')),
  45  |   );
  46  | }
  47  | 
  48  | // Default mode (not serial): workers=1 keeps file order, but a failure no longer
  49  | // cascade-skips the rest — each test self-seeds its own department code.
  50  | test.describe.configure({ mode: 'default' });
  51  | 
  52  | test.afterAll(async () => {
  53  |   if (createdCodes.size === 0) return;
  54  |   const auth = loadAuth();
  55  |   const result = await cleanupMdms(
  56  |     Array.from(createdCodes),
  57  |     SCHEMA,
  58  |     TENANT_CODE,
  59  |     auth,
  60  |   );
  61  |   // Surface failures so a flaky teardown shows up in CI logs but doesn't
  62  |   // fail the suite — the afterAll is best-effort cleanup, not a check.
  63  |   if (result.failed.length) {
  64  |     // eslint-disable-next-line no-console
  65  |     console.warn(
  66  |       `[departments] cleanup left ${result.failed.length} record(s) behind:`,
  67  |       result.failed,
  68  |     );
  69  |   }
  70  | });
  71  | 
  72  | test.describe('manage/departments', () => {
  73  |   test('1. list renders with header columns and filters narrow to the expected rows', {
  74  |     annotation: {
  75  |       type: 'description',
  76  |       description: `Asserts /manage/departments renders with the four expected columns (Code, Name, Status, Description) and that BOTH list filters actually narrow the rendered rows — not merely "don't increase the count".
  77  | 
  78  | Steps:
  79  | 1. Resolve a real active department via mdmsSearch(isActive:true), preferring a non-scratch (non-PW_) code. Skip only if the deployment has no active department at all.
  80  | 2. Navigate to /configurator/manage/departments.
  81  | 3. Assert role=table is visible and each of ['Code','Name','Status','Description'] renders as a columnheader.
  82  | 4. Count DATA rows (rows containing role=cell — excludes the header row); assert > 0.
  83  | 5. Search a term that cannot match: assert data rows go to EXACTLY 0 and the empty-state ("No records") renders.
  84  | 6. Search the real department's code: assert its row is present AND every rendered row matches the term; when the unfiltered list had more than one row, assert the count strictly dropped.
  85  | 7. Clear the search and assert the original row count is restored.
  86  | 8. Status filter → Active: assert the list is non-empty and EVERY row is marked Active.
  87  | 9. Status filter → Inactive: assert ZERO rows marked Active survive.
  88  | 
  89  | Every count read is an auto-retrying expect()/expect.poll() — the grid debounces filter changes (DigitList setFilters(..., undefined, true)), so a bare count() immediately after typing reads the PRE-filter list.
  90  | 
  91  | Prior version was vacuous: expect(filteredCount).toBeLessThanOrEqual(initialCount) can never fail (a narrowing filter cannot increase a count) and, thanks to the debounce race, filteredCount === initialCount anyway; expect(inactiveCount).toBeGreaterThanOrEqual(0) is a pure tautology. The Status branch was additionally dead code — getByLabel(/^Status$/i) never matches, because SelectFilterInput renders a Radix trigger with no associated <label>, so the whole if-block was skipped on every run.`,
  92  |     },
  93  |     tag: ['@area:configurator-manage', '@area:hrms', '@kind:regression', '@layer:ui', '@persona:admin'] }, async ({
  94  |     page,
  95  |   }) => {
  96  |     // Resolve the search term from live data rather than hardcoding a
  97  |     // deployment literal. isActive:true is load-bearing: this tenant carries
  98  |     // 147 department records of which only 3 are active, so an unfiltered page
  99  |     // is entirely soft-deleted scratch rows.
  100 |     const auth = loadAuth();
  101 |     const activeDepts = await mdmsSearch(auth, TENANT_CODE, SCHEMA, {
  102 |       limit: 200,
  103 |       isActive: true,
  104 |     });
  105 |     const probe = findRealRecord(activeDepts) ?? activeDepts[0];
  106 |     test.skip(!probe, 'No active department on this deployment to filter for');
  107 |     const probeCode = String(probe!.uniqueIdentifier);
  108 | 
  109 |     await page.goto(LIST_PATH);
  110 | 
  111 |     // Header columns — Code / Name / Status / Description.
  112 |     const table = page.getByRole('table');
> 113 |     await expect(table).toBeVisible();
      |                         ^ Error: expect(locator).toBeVisible() failed
  114 | 
  115 |     for (const header of ['Code', 'Name', 'Status', 'Description']) {
  116 |       await expect(
  117 |         page.getByRole('columnheader', { name: new RegExp(`^${header}$`, 'i') }),
  118 |       ).toBeVisible();
  119 |     }
  120 | 
  121 |     // DATA rows only. getByRole('row') also matches the header row (whose
  122 |     // children are columnheaders, not cells), which is what forced the old
  123 |     // `> 1` / `<= initial` fudge factors. Filtering on `has: cell` gives a
  124 |     // locator whose count is the real record count, so exact assertions work.
  125 |     const dataRows = page.getByRole('row').filter({ has: page.getByRole('cell') });
  126 |     await expect(dataRows.first()).toBeVisible();
  127 |     const initialCount = await dataRows.count();
  128 |     expect(initialCount, 'list should render at least one department').toBeGreaterThan(0);
  129 | 
  130 |     const search = page.getByPlaceholder(/search/i).first();
  131 |     await expect(search).toBeVisible();
  132 | 
  133 |     // --- Search that matches nothing must empty the table ---
  134 |     await search.fill('zzz_no_such_dept_string');
  135 |     // toHaveCount auto-retries, so this rides out the grid's debounce instead
  136 |     // of racing it.
  137 |     await expect(dataRows).toHaveCount(0);
  138 |     await expect(page.getByText(/no records/i).first()).toBeVisible();
  139 | 
  140 |     // --- Search for a real code must leave ONLY rows that match it ---
  141 |     await search.fill(probeCode);
  142 |     await expect(dataRows.filter({ hasText: probeCode }).first()).toBeVisible();
  143 |     await expect
  144 |       .poll(
  145 |         async () => {
  146 |           const texts = await dataRows.allTextContents();
  147 |           return (
  148 |             texts.length > 0 &&
  149 |             texts.every((t) => t.toLowerCase().includes(probeCode.toLowerCase()))
  150 |           );
  151 |         },
  152 |         { message: `every row left after searching "${probeCode}" should match it` },
  153 |       )
  154 |       .toBe(true);
  155 |     if (initialCount > 1) {
  156 |       // Strict narrowing — a code search cannot leave the full list behind.
  157 |       await expect
  158 |         .poll(() => dataRows.count(), { message: 'search should strictly narrow the list' })
  159 |         .toBeLessThan(initialCount);
  160 |     }
  161 | 
  162 |     // Reset search before the status filter so the two compose predictably.
  163 |     await search.fill('');
  164 |     await expect(dataRows).toHaveCount(initialCount);
  165 | 
  166 |     // --- Status filter ---
  167 |     // SelectFilterInput renders a Radix trigger whose only label is the
  168 |     // SelectValue placeholder, so there is no <label> to target and no
  169 |     // accessible name — getByLabel(/^Status$/i) matched nothing, which is why
  170 |     // the old assertions never ran. Match the trigger by the text it shows in
  171 |     // each of its states instead.
  172 |     const statusFilter = page
  173 |       .getByRole('combobox')
  174 |       .filter({ hasText: /^(Status|Active|Inactive)$/ })
  175 |       .first();
  176 |     await expect(statusFilter).toBeVisible();
  177 |     const rowsMarkedActive = dataRows.filter({
  178 |       has: page.getByRole('cell', { name: /^Active$/ }),
  179 |     });
  180 | 
  181 |     // Status = Active → non-empty, and every row is marked Active.
  182 |     await statusFilter.click();
  183 |     await page.getByRole('option', { name: /^Active$/i }).click();
  184 |     await expect(rowsMarkedActive.first()).toBeVisible();
  185 |     await expect
  186 |       .poll(
  187 |         async () => (await dataRows.count()) - (await rowsMarkedActive.count()),
  188 |         { message: 'Status=Active should leave no non-Active rows' },
  189 |       )
  190 |       .toBe(0);
  191 |     const activeCount = await dataRows.count();
  192 |     expect(activeCount).toBeGreaterThan(0);
  193 | 
  194 |     // Status = Inactive → not one of those Active rows survives. This is the
  195 |     // assertion the old `inactiveCount >= 0` tautology should have been.
  196 |     await statusFilter.click();
  197 |     await page.getByRole('option', { name: /^Inactive$/i }).click();
  198 |     await expect(rowsMarkedActive).toHaveCount(0);
  199 |   });
  200 | 
  201 |   test('2. single create → edit → deactivate round-trip', {
  202 |     annotation: {
  203 |       type: 'description',
  204 |       description: `Drives a full UI lifecycle on a Department record: create → show → edit name → deactivate (with DeactivationGuard banner check) → confirm row appears under the Inactive status filter. Catches regressions in any of the four CRUD-ish surfaces in one walk. The Department schema only allows {code, name, active} (additionalProperties:false), so the form has no Description field — the edit round-trip mutates the name instead.
  205 | 
  206 | Steps:
  207 | 1. Generate a unique code + name; track for cleanup.
  208 | 2. Create: navigate to /create; fill Name + Code (force PW_ value); click Create; wait for navigation back to LIST_PATH.
  209 | 3. Verify in list: search for code, click matching row.
  210 | 4. Show: assert the created name is visible.
  211 | 5. Edit: click Edit; change Name to "<name> edited"; Save; assert new name is visible.
  212 | 6. Deactivate: click Edit again; uncheck Active; assert a deactivation banner matching /depend|in use|will affect/i is visible within 10s; click Save.
  213 | 7. Back at the list, if Status filter exists, switch to Inactive; search for code; assert the row is visible.
```