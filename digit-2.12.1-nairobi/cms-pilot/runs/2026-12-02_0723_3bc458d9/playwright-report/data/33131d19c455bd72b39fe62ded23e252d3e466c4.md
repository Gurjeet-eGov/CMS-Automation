# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: employee/pgr-inbox-sort-922.spec.ts >> employee inbox-v2 — column header sort (issue #922) >> the sort icon toggles direction across repeated clicks, instead of staying on one arrow @p0
- Location: tests/employee/pgr-inbox-sort-922.spec.ts:204:7

# Error details

```
TimeoutError: locator.waitFor: Timeout 20000ms exceeded.
Call log:
  - waiting for locator('[role="row"]').first() to be visible

```

# Page snapshot

```yaml
- generic [ref=e5]:
  - generic [ref=e6]:
    - generic [ref=e7]:
      - img "Logo" [ref=e9] [cursor=pointer]
      - generic [ref=e10]: NAIROBI CITY COUNTY GOVERNMENT
    - generic [ref=e11]:
      - generic [ref=e13]:
        - img [ref=e14]
        - generic "Phillip Ocharo Oigo" [ref=e17]: Hello, Director - Investigation & Information Analysis
      - generic [ref=e19]:
        - img [ref=e20]
        - text: 2 Dec 2026, 8:12 AM
      - button "English" [ref=e25] [cursor=pointer]:
        - text: English
        - img [ref=e26]
      - button "P" [ref=e30] [cursor=pointer]:
        - generic [ref=e31]: P
        - img [ref=e32]
  - generic [ref=e35]:
    - img [ref=e39] [cursor=pointer]
    - img [ref=e45] [cursor=pointer]
    - img [ref=e51] [cursor=pointer]
  - generic [ref=e57]:
    - list [ref=e58]:
      - listitem [ref=e59]:
        - link "Home" [ref=e60] [cursor=pointer]:
          - /url: /digit-ui/employee
        - generic [ref=e61]: /
      - listitem [ref=e62]:
        - generic [ref=e63]: Inbox
    - generic [ref=e64]:
      - banner [ref=e65]:
        - heading "Search Citizen Complaint" [level=1] [ref=e66]
      - generic [ref=e69]:
        - generic [ref=e73]: Citizen Complaint Resolution System
        - generic [ref=e79]:
          - generic [ref=e80]:
            - banner [ref=e81]:
              - generic [ref=e83]: Complaint No
            - textbox [ref=e86]
          - generic [ref=e87]:
            - banner [ref=e88]:
              - generic [ref=e90]: Mobile No
            - generic [ref=e92]:
              - button "+254"
              - textbox [ref=e93]
          - generic [ref=e94]:
            - banner [ref=e95]:
              - generic [ref=e97]: Date Range
            - generic [ref=e99]:
              - textbox [ref=e100]
              - img [ref=e101] [cursor=pointer]
          - generic [ref=e104]:
            - button "Search" [ref=e105] [cursor=pointer]:
              - heading "Search" [level=2] [ref=e107]
            - button "CLEAR SEARCH" [ref=e108] [cursor=pointer]:
              - heading "CLEAR SEARCH" [level=2] [ref=e110]
        - generic [ref=e113]:
          - generic [ref=e115]:
            - img [ref=e116]
            - generic [ref=e119]: Filter
          - generic [ref=e120]:
            - generic [ref=e121]:
              - banner [ref=e122]:
                - generic [ref=e124]: Complaint Subtype
              - generic [ref=e126]:
                - textbox [ref=e127]
                - img [ref=e128] [cursor=pointer]
            - generic [ref=e133]:
              - generic [ref=e134]: Subcounty*
              - combobox "Subcounty" [ref=e136]:
                - generic [ref=e137]: Select Subcounty
                - img [ref=e138]
            - generic [ref=e140]:
              - banner [ref=e141]:
                - generic [ref=e143]: Status
              - button "animation" [ref=e147]:
                - img [ref=e148]
          - generic [ref=e170]:
            - button "Apply" [ref=e171] [cursor=pointer]:
              - heading "Apply" [level=2] [ref=e173]
            - button "Clear All" [ref=e174] [cursor=pointer]:
              - heading "Clear All" [level=2] [ref=e176]
        - tablist [ref=e178]:
          - tab "My Complaints" [ref=e179] [cursor=pointer]:
            - generic [ref=e180]: My Complaints
          - tab "All Complaints" [selected] [ref=e181] [cursor=pointer]:
            - generic [ref=e182]: All Complaints
```

# Test source

```ts
  27  |  *     onClick={} crash)
  28  |  *   - "Current Owner", which has no pgr-services sort-by equivalent, shows
  29  |  *     no sort icon and isn't clickable
  30  |  *
  31  |  * Deployment-portable: seeds two fresh complaints in two different
  32  |  * ward-level boundaries (so there's always ≥2 distinct localities to sort
  33  |  * between, even on an otherwise-empty tenant) and self-skips with a clear
  34  |  * reason when the deployment can't support the scenario (e.g. ADMIN login
  35  |  * fails, or the tenant has fewer than 2 ward-level boundaries).
  36  |  */
  37  | import { test, expect, type Page } from '../utils/session-test';
  38  | import { pgrCreate, resolveServiceCode } from '../utils/launch-fixes/api';
  39  | import {
  40  |   BASE_URL, TENANT, SERVICE_CODE, ADMIN_USER, ADMIN_PASS,
  41  |   EMPLOYEE_USER, EMPLOYEE_PASS, generateCitizenPhone,
  42  | } from '../utils/env';
  43  | import {
  44  |   getPrincipal, loginEmployeeBrowser, readInboxRows, fetchService, showAllInboxRows,
  45  |   type Principal,
  46  | } from '../utils/employee-ui';
  47  | import { getProfile } from '../utils/profile';
  48  | import { fetchBoundaryTree, type BoundaryNode } from '../utils/probes';
  49  | 
  50  | const INBOX_URL = `${BASE_URL}/digit-ui/employee/pgr/inbox-v2`;
  51  | const SEARCH_RE = /pgr-services\/v2\/request\/_search/;
  52  | 
  53  | let admin: Principal | null = null;
  54  | let seedSkip = '';
  55  | 
  56  | /** Distinct LEAF boundary codes (the level PGR files complaints against) for the
  57  |  *  tenant — NOT the single "preferred" code resolveLocalityCode returns, since
  58  |  *  this spec needs at least two genuinely different codes to seed complaints into
  59  |  *  and prove the sort actually reorders.
  60  |  *
  61  |  *  Reads the deployment's OWN PGR boundary hierarchy from the profile
  62  |  *  (MAPUTO_ADMIN on maputo, REVENUE/ADMIN elsewhere) instead of the old
  63  |  *  hardcoded `REVENUE` — which is simply the wrong tree on most deployments, so
  64  |  *  the flat `/boundary/_search` it hit returned codes that either don't exist as
  65  |  *  PGR localities or never surface in the employee's inbox, collapsing the inbox
  66  |  *  to a single distinct locality and failing the sort assertion. Walks the
  67  |  *  boundary-relationships tree and keeps only the leaves. */
  68  | async function fetchWardCodes(token: string): Promise<string[]> {
  69  |   const hierarchyType = getProfile().boundary.hierarchyType;
  70  |   if (!hierarchyType) return [];
  71  |   const root = await fetchBoundaryTree(TENANT, hierarchyType, { authToken: token });
  72  |   if (!root) return [];
  73  |   const leaves: string[] = [];
  74  |   const walk = (n: BoundaryNode): void => {
  75  |     if (!n.children || n.children.length === 0) {
  76  |       if (n.code && !n.code.startsWith('ZZ_') && n.code !== 'WARD_ORD') leaves.push(n.code);
  77  |       return;
  78  |     }
  79  |     n.children.forEach(walk);
  80  |   };
  81  |   walk(root);
  82  |   // Sorted ascending so the caller seeds into the lexicographically SMALLEST
  83  |   // leaves. That matters: an established tenant's inbox is dominated by one
  84  |   // heavily-used locality (161 of 200 complaints at alto_mae_a_q1 here), which
  85  |   // sorts to the top of an ASC page and would fill the whole first page with a
  86  |   // single locality — failing the "≥2 distinct localities visible" guard even
  87  |   // though the sort worked. Seeding into codes that sort BEFORE that block
  88  |   // guarantees the seeded localities appear on the first ASC page.
  89  |   return [...new Set(leaves)].sort();
  90  | }
  91  | 
  92  | test.beforeAll(async () => {
  93  |   admin = await getPrincipal(ADMIN_USER, ADMIN_PASS);
  94  |   if (!admin) { seedSkip = `ADMIN (${ADMIN_USER}) login failed — cannot seed complaints`; return; }
  95  |   try {
  96  |     const serviceCode = await resolveServiceCode(BASE_URL, admin.token, TENANT, SERVICE_CODE);
  97  |     const wards = await fetchWardCodes(admin.token);
  98  |     if (wards.length < 2) {
  99  |       seedSkip = 'deployment has fewer than 2 ward-level boundaries — nothing to sort between';
  100 |       return;
  101 |     }
  102 |     const [localityA, localityB] = wards;
  103 |     for (const loc of [localityA, localityB, localityA]) {
  104 |       await pgrCreate({
  105 |         baseUrl: BASE_URL,
  106 |         auth: { token: admin.token, userInfo: admin.userInfo },
  107 |         tenantId: TENANT,
  108 |         serviceCode,
  109 |         localityCode: loc,
  110 |         description: `inbox-sort-922 seed ${loc} ${Date.now()}`,
  111 |         citizenName: 'Inbox Sort Seed',
  112 |         citizenPhone: generateCitizenPhone(),
  113 |       });
  114 |     }
  115 |   } catch (err: any) {
  116 |     seedSkip = `seed failed: ${err?.message?.slice(0, 200)}`;
  117 |   }
  118 | });
  119 | 
  120 | async function openInbox(page: Page): Promise<void> {
  121 |   const ok = await loginEmployeeBrowser(page, EMPLOYEE_USER, EMPLOYEE_PASS);
  122 |   test.skip(!ok, `employee ${EMPLOYEE_USER} login failed on this deployment`);
  123 |   await Promise.all([
  124 |     page.waitForResponse((r) => SEARCH_RE.test(r.url()) && r.request().method() === 'POST', { timeout: 30_000 }).catch(() => null),
  125 |     page.goto(INBOX_URL, { waitUntil: 'domcontentloaded', timeout: 30_000 }),
  126 |   ]);
> 127 |   await page.locator('[role="row"]').first().waitFor({ state: 'visible', timeout: 20_000 });
      |                                              ^ TimeoutError: locator.waitFor: Timeout 20000ms exceeded.
  128 |   await page.waitForTimeout(1_500);
  129 | }
  130 | 
  131 | // showAllRows lived here too (a copy of inbox-filters.spec.ts's); both now use
  132 | // showAllInboxRows from utils/employee-ui.ts.
  133 | 
  134 | /** Click a column header by its visible label and wait for the resulting
  135 |  *  server-side sort request, returning its decoded URL. */
  136 | async function clickSortHeader(page: Page, label: RegExp): Promise<string> {
  137 |   const [resp] = await Promise.all([
  138 |     page.waitForResponse((r) => SEARCH_RE.test(r.url()) && r.request().method() === 'POST', { timeout: 20_000 }),
  139 |     page.locator('[role="columnheader"]', { hasText: label }).first().click(),
  140 |   ]);
  141 |   await page.waitForTimeout(1_500);
  142 |   return decodeURIComponent(resp.url());
  143 | }
  144 | 
  145 | /** Independently re-verify row order via the PGR API — NOT the localized
  146 |  *  display text the inbox renders for locality (issue #922 investigation
  147 |  *  found the display name and the raw sort key don't share an
  148 |  *  alphabet-friendly order). */
  149 | async function localityCodesInOrder(page: Page, principal: Principal): Promise<string[]> {
  150 |   const rows = await readInboxRows(page);
  151 |   const codes: string[] = [];
  152 |   for (const row of rows) {
  153 |     const service: any = await fetchService(principal, row.srid);
  154 |     codes.push(service?.address?.locality?.code || '');
  155 |   }
  156 |   return codes;
  157 | }
  158 | 
  159 | const isNonDecreasing = (xs: string[]) => xs.every((x, i) => i === 0 || xs[i - 1] <= x);
  160 | const isNonIncreasing = (xs: string[]) => xs.every((x, i) => i === 0 || xs[i - 1] >= x);
  161 | 
  162 | test.describe('employee inbox-v2 — column header sort (issue #922)', () => {
  163 |   test.use({ storageState: { cookies: [], origins: [] } });
  164 | 
  165 |   test('clicking Locality sorts ascending server-side, by the raw code, with no page error @p0', {
  166 |     tag: ['@area:pgr', '@kind:regression', '@layer:ui', '@persona:employee'] }, async ({ page }) => {
  167 |     test.skip(!!seedSkip, seedSkip);
  168 |     const errors: string[] = [];
  169 |     page.on('pageerror', (e) => errors.push(e.message));
  170 | 
  171 |     await openInbox(page);
  172 |     await showAllInboxRows(page);
  173 | 
  174 |     const url = await clickSortHeader(page, /Locality/i);
  175 |     expect(url).toContain('sortBy=locality');
  176 |     expect(url).toContain('sortOrder=ASC');
  177 | 
  178 |     const codes = await localityCodesInOrder(page, admin!);
  179 |     expect(codes.length, 'inbox has rows to check').toBeGreaterThan(0);
  180 |     expect(new Set(codes).size, 'at least two distinct localities are visible (otherwise this proves nothing)').toBeGreaterThan(1);
  181 |     expect(isNonDecreasing(codes), `locality codes are ASC-sorted: ${codes.join(', ')}`).toBeTruthy();
  182 | 
  183 |     expect(errors, 'no page errors after sorting').toEqual([]);
  184 |   });
  185 | 
  186 |   test('clicking Locality again toggles to descending, in both the request and the row order @p0', {
  187 |     tag: ['@area:pgr', '@kind:regression', '@layer:ui', '@persona:employee'] }, async ({ page }) => {
  188 |     test.skip(!!seedSkip, seedSkip);
  189 |     const errors: string[] = [];
  190 |     page.on('pageerror', (e) => errors.push(e.message));
  191 | 
  192 |     await openInbox(page);
  193 |     await showAllInboxRows(page);
  194 |     await clickSortHeader(page, /Locality/i); // 1st click -> ASC
  195 |     const url = await clickSortHeader(page, /Locality/i); // 2nd click -> DESC
  196 |     expect(url).toContain('sortBy=locality');
  197 |     expect(url).toContain('sortOrder=DESC');
  198 | 
  199 |     const codes = await localityCodesInOrder(page, admin!);
  200 |     expect(isNonIncreasing(codes), `locality codes are DESC-sorted after the second click: ${codes.join(', ')}`).toBeTruthy();
  201 |     expect(errors, 'no page errors after two sort clicks').toEqual([]);
  202 |   });
  203 | 
  204 |   test('the sort icon toggles direction across repeated clicks, instead of staying on one arrow @p0', {
  205 |     tag: ['@area:pgr', '@kind:regression', '@layer:ui', '@persona:employee'] }, async ({ page }) => {
  206 |     test.skip(!!seedSkip, seedSkip);
  207 |     await openInbox(page);
  208 | 
  209 |     const header = page.locator('[role="columnheader"]', { hasText: /Locality/i }).first();
  210 |     const iconClass = () => header.locator('.__rdt_custom_sort_icon__').getAttribute('class');
  211 | 
  212 |     await header.click();
  213 |     await page.waitForTimeout(1_500);
  214 |     const afterClick1 = await iconClass();
  215 | 
  216 |     await header.click();
  217 |     await page.waitForTimeout(1_500);
  218 |     const afterClick2 = await iconClass();
  219 | 
  220 |     await header.click();
  221 |     await page.waitForTimeout(1_500);
  222 |     const afterClick3 = await iconClass();
  223 | 
  224 |     expect(afterClick1).toContain('asc');
  225 |     expect(afterClick2).toContain('desc');
  226 |     expect(afterClick3).toContain('asc');
  227 |     expect(afterClick1).not.toBe(afterClick2);
```