# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/tenants.spec.ts >> manage/tenants >> 1. list renders expected columns and at least one row
- Location: tests/admin/tenants.spec.ts:61:7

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
  1   | /**
  2   |  * Tenant management — READ-ONLY surface.
  3   |  *
  4   |  * TenantList.tsx / TenantShow.tsx expose only List + Show. There is no
  5   |  * Create / Edit / Delete UI — tenant rows are seeded via the city-setup
  6   |  * flow (mdms-v2 _create for schema `tenant.tenants`) and mutated out of
  7   |  * band. Accordingly, this spec:
  8   |  *  - asserts the list grid renders the expected columns
  9   |  *  - asserts API-level search returns records with the shape the UI reads
  10  |  *    (`code`, `name`, `city.name`, `city.districtName`)
  11  |  *  - asserts that Show renders those fields for a known-good tenant
  12  |  *  - surfaces a known QUIRK: the `ke.nairobi` row was seeded with a
  13  |  *    slimmed-down `city` object missing `districtName` — the list column
  14  |  *    for that row renders empty. We assert the data provider doesn't
  15  |  *    crash on it, not that the value is filled.
  16  |  *
  17  |  * A single create probe (soft-deleted in afterAll) stress-tests that the
  18  |  * UI list picks up a freshly-inserted MDMS row without a hard reload.
  19  |  */
  20  | import { test, expect } from '../utils/session-test';
  21  | import {
  22  |   loadAuth,
  23  |   mdmsCreate,
  24  |   mdmsSearch,
  25  |   type MdmsRecord,
  26  | } from '../utils/manage/api';
  27  | import { testCode } from '../utils/manage/codes';
  28  | import { cleanupMdms } from '../utils/manage/teardown';
  29  | import { ROOT_TENANT, CITY_TENANT } from '../utils/env';
  30  | 
  31  | // Root (state) tenant from env — no hardcoded 'ke'. CITY_TENANT is a real
  32  | // city tenant known to exist in the list (from env), so the search test isn't
  33  | // pinned to any particular city.
  34  | const TENANT_CODE = ROOT_TENANT;
  35  | const SCHEMA = 'tenant.tenants';
  36  | const LIST_PATH = '/configurator/manage/tenants';
  37  | 
  38  | const createdCodes = new Set<string>();
  39  | 
  40  | test.describe.configure({ mode: 'serial' });
  41  | 
  42  | test.afterAll(async () => {
  43  |   if (createdCodes.size === 0) return;
  44  |   const auth = loadAuth();
  45  |   const result = await cleanupMdms(
  46  |     Array.from(createdCodes),
  47  |     SCHEMA,
  48  |     TENANT_CODE,
  49  |     auth,
  50  |   );
  51  |   if (result.failed.length) {
  52  |     // eslint-disable-next-line no-console
  53  |     console.warn(
  54  |       `[tenants] cleanup left ${result.failed.length} record(s) behind:`,
  55  |       result.failed,
  56  |     );
  57  |   }
  58  | });
  59  | 
  60  | test.describe('manage/tenants', () => {
  61  |   test('1. list renders expected columns and at least one row', {
  62  |     annotation: {
  63  |       type: 'description',
  64  |       description: `Asserts the read-only Tenants list page renders the four expected column headers (Code, Name, City, District) and has at least one populated row. Tenants are seeded out-of-band via city-setup, so the UI surface is List + Show only — no Create/Edit/Delete buttons to assert.
  65  | 
  66  | Steps:
  67  | 1. Navigate to /configurator/manage/tenants.
  68  | 2. Assert role=table is visible.
  69  | 3. For each header in ['Code','Name','City','District'], assert role=columnheader matches.
  70  | 4. Read row count via getByRole('row'); assert > 1 (header + at least one data row).
  71  | 
  72  | Catches a regression where TenantList.tsx loses a column or the data provider returns no records at all.`,
  73  |     },
  74  |     tag: ['@area:configurator-manage', '@kind:regression', '@layer:ui', '@persona:admin'] }, async ({ page }) => {
  75  |     await page.goto(LIST_PATH);
  76  | 
  77  |     const table = page.getByRole('table');
> 78  |     await expect(table).toBeVisible();
      |                         ^ Error: expect(locator).toBeVisible() failed
  79  | 
  80  |     // Columns per TenantList.tsx: Code / Name / City / District.
  81  |     for (const header of ['Code', 'Name', 'City', 'District']) {
  82  |       await expect(
  83  |         page.getByRole('columnheader', { name: new RegExp(`^${header}$`, 'i') }),
  84  |       ).toBeVisible();
  85  |     }
  86  | 
  87  |     // Seeded `ke` tenant has at minimum ke.nairobi + sibling city rows.
  88  |     const dataRows = page.getByRole('row');
  89  |     const rowCount = await dataRows.count();
  90  |     expect(rowCount).toBeGreaterThan(1); // header + >=1 tenant
  91  |   });
  92  | 
  93  |   test('2. search filter narrows to a known tenant code', {
  94  |     annotation: {
  95  |       type: 'description',
  96  |       description: `End-to-end search-filter test on the tenants list: typing a REAL tenant code (discovered live over MDMS) must drop every non-matching row from the grid while keeping the matching one; typing a nonsense code must drop the grid to zero data rows.
  97  | 
  98  | Steps:
  99  | 1. mdmsSearch tenant.tenants; pick an active, non-suite-artifact code (prefer CITY_TENANT).
  100 | 2. Navigate to /configurator/manage/tenants; wait for the grid to render data rows.
  101 | 3. Record how many rendered rows do NOT contain the target code (the narrowing we are about to observe). Skip only if the deployment has a single tenant, where narrowing is unobservable.
  102 | 4. Fill the search input with the target code.
  103 | 5. Poll (the grid debounces) until zero rendered rows lack the target code.
  104 | 6. Assert at least one row containing the target code is still rendered — so an empty grid can't pass step 5.
  105 | 7. Clear and type a nonsense code; poll until the grid holds zero data rows.
  106 | 
  107 | Previously this asserted \`rows.filter({hasText:'zzz_no_such_tenant_xyz'}).count() === 0\` — a literal no tenant row could ever contain, so the assertion held whether or not the search input did anything at all (deleting the fill left it green). Both halves are now mutation-sensitive.`,
  108 |     },
  109 |     tag: ['@area:configurator-manage', '@kind:regression', '@layer:ui', '@persona:admin'] }, async ({ page }) => {
  110 |     // Discover a real code live rather than pinning a deployment literal.
  111 |     // Prefer the configured CITY_TENANT; otherwise any active city-level code.
  112 |     // The ROOT code is deliberately excluded as a target: it is a prefix of
  113 |     // every city code, so searching for it matches every row and could never
  114 |     // demonstrate narrowing.
  115 |     const auth = loadAuth();
  116 |     const active = (await mdmsSearch(auth, TENANT_CODE, SCHEMA, { limit: 200 }))
  117 |       .filter((r) => r.isActive !== false)
  118 |       .map((r) => r.uniqueIdentifier)
  119 |       .filter((c) => c !== TENANT_CODE);
  120 |     const target = active.includes(CITY_TENANT) ? CITY_TENANT : active[0];
  121 |     expect(target, 'deployment must expose at least one active city tenant').toBeTruthy();
  122 | 
  123 |     await page.goto(LIST_PATH);
  124 | 
  125 |     // Header rows carry role=columnheader, data rows carry role=cell.
  126 |     const dataRows = page.getByRole('row').filter({ has: page.getByRole('cell') });
  127 |     await expect.poll(() => dataRows.count(), { timeout: 30_000 }).toBeGreaterThan(0);
  128 | 
  129 |     const nonMatching = dataRows.filter({ hasNotText: target });
  130 |     const nonMatchingBefore = await nonMatching.count();
  131 |     test.skip(
  132 |       nonMatchingBefore === 0,
  133 |       `every rendered tenant row already matches ${target} — narrowing is unobservable on a single-tenant deployment`,
  134 |     );
  135 | 
  136 |     const search = page.getByPlaceholder(/search/i).first();
  137 |     await expect(search).toBeVisible();
  138 |     await search.fill(target);
  139 | 
  140 |     // DigitList.handleSearchChange calls setFilters(..., undefined, true) —
  141 |     // a DEBOUNCED refetch. Typing fires no navigation either, so the page's
  142 |     // load state is already 'networkidle' and waitForLoadState() returns in
  143 |     // ~0.2 ms, long before React has dispatched the new query. Poll instead.
  144 |     await expect
  145 |       .poll(() => nonMatching.count(), { timeout: 30_000 })
  146 |       .toBe(0);
  147 |     // ...and the grid must not have simply emptied itself.
  148 |     expect(
  149 |       await dataRows.filter({ hasText: target }).count(),
  150 |       `searching for ${target} should keep its own row`,
  151 |     ).toBeGreaterThan(0);
  152 | 
  153 |     // A nonsense code should drop us to empty-state (zero data rows).
  154 |     await search.fill('');
  155 |     await search.fill('zzz_no_such_tenant_xyz');
  156 |     await expect.poll(() => dataRows.count(), { timeout: 30_000 }).toBe(0);
  157 |   });
  158 | 
  159 |   test('3. show page renders Code / Name / City / District for a known tenant', {
  160 |     annotation: {
  161 |       type: 'description',
  162 |       description: `Asserts the TenantShow page renders the expected LabelFieldPair labels (Code, Name, City, District) and the tenant's actual code value. Picks a tenant with a fleshed-out city.districtName so the District field is non-empty (skips if no such tenant exists on the deployment).
  163 | 
  164 | Steps:
  165 | 1. mdmsSearch all tenants (limit 200) at the configured TENANT_CODE.
  166 | 2. Find the first tenant whose data.city.districtName is a non-empty string.
  167 | 3. test.skip with reason if none found.
  168 | 4. Navigate to /configurator/manage/tenants/<code>/show.
  169 | 5. Assert each of /^Code$/, /^Name$/, /^City$/, /^District$/ labels is visible.
  170 | 6. Assert the tenant code itself appears somewhere on the page.
  171 | 
  172 | Skips gracefully on deployments missing a fleshed-out tenant — better than failing on environment dependency.`,
  173 |     },
  174 |     tag: ['@area:configurator-manage', '@kind:regression', '@layer:ui', '@persona:admin'] }, async ({
  175 |     page,
  176 |   }) => {
  177 |     // Pick a tenant that has a fleshed-out `city` block (ke.nakuru is
  178 |     // seeded with districtName in the default `ke` dataset).
```