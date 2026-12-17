# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/configurator-navigation.spec.ts >> Configurator home >> the home page counts equal the records behind them @CMS/86
- Location: tests/admin/configurator-navigation.spec.ts:126:7

# Error details

```
Error: the Users tile shows the 188 records the services hold

expect(received).toBe(expected) // Object.is equality

Expected: 188
Received: 100
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - link "Skip to main content" [ref=e3] [cursor=pointer]:
    - /url: "#main-content"
  - generic [ref=e4]:
    - complementary [ref=e5]:
      - generic [ref=e6]:
        - generic [ref=e7]:
          - img [ref=e9]
          - generic [ref=e13]:
            - paragraph [ref=e14]: DIGIT
            - paragraph [ref=e15]: Complaint Management System
          - button "Collapse sidebar" [ref=e16] [cursor=pointer]:
            - img [ref=e17]
        - generic [ref=e20]:
          - textbox "Search" [ref=e21]
          - img
      - navigation [ref=e22]:
        - generic [ref=e23]:
          - generic [ref=e25]: Main
          - button "Dashboard" [ref=e26] [cursor=pointer]:
            - img [ref=e28]
            - generic [ref=e33]: Dashboard
          - button "Public Dashboard" [ref=e34] [cursor=pointer]:
            - img [ref=e35]
            - generic [ref=e40]: Public Dashboard
        - button "Notifications" [ref=e42] [cursor=pointer]:
          - generic [ref=e43]:
            - generic [ref=e44]: Notifications
            - img [ref=e45]
        - button "Tenant Management" [ref=e48] [cursor=pointer]:
          - generic [ref=e49]:
            - generic [ref=e50]: Tenant Management
            - img [ref=e51]
        - button "Complaint Management" [ref=e54] [cursor=pointer]:
          - generic [ref=e55]:
            - generic [ref=e56]: Complaint Management
            - img [ref=e57]
        - button "People" [ref=e60] [cursor=pointer]:
          - generic [ref=e61]:
            - generic [ref=e62]: People
            - img [ref=e63]
        - button "System" [ref=e66] [cursor=pointer]:
          - generic [ref=e67]:
            - generic [ref=e68]: System
            - img [ref=e69]
        - button "Advanced" [ref=e72] [cursor=pointer]:
          - img [ref=e73]
          - generic [ref=e77]: Advanced
          - img [ref=e78]
      - link "Open complaint desk" [ref=e81] [cursor=pointer]:
        - /url: https://bometfeedbackhub.digit.org/admin-one/digit-ui/employee
        - img [ref=e82]
        - generic [ref=e85]: Open complaint desk
        - img [ref=e86]
      - link "Powered by DIGIT" [ref=e91] [cursor=pointer]:
        - /url: https://egov.org.in/digit/
        - generic [ref=e92]: Powered by
        - img "Powered by DIGIT" [ref=e93]
    - generic [ref=e94]:
      - banner [ref=e95]:
        - generic [ref=e96]:
          - generic [ref=e98]: Management Mode
          - generic [ref=e99]: custom
        - generic [ref=e100]:
          - button "Help" [ref=e101] [cursor=pointer]:
            - img
            - generic [ref=e102]: Help
          - combobox [ref=e103] [cursor=pointer]:
            - img [ref=e104]
            - generic: EN
            - img [ref=e107]
          - combobox [ref=e109] [cursor=pointer]:
            - generic [ref=e111]: Theme
            - img [ref=e112]
          - button "Account" [ref=e114] [cursor=pointer]: G
      - main [ref=e115]:
        - generic [ref=e116]:
          - heading "DIGIT Complaint Management Studio" [level=1] [ref=e117]
          - generic [ref=e118]:
            - generic [ref=e120]: Workspace links
            - generic [ref=e121]:
              - generic [ref=e122]:
                - generic [ref=e123]:
                  - paragraph [ref=e124]: Employee app
                  - paragraph [ref=e125]: Where your staff sign in and handle complaints
                  - paragraph [ref=e126]: https://bometfeedbackhub.digit.org/admin-one/digit-ui/employee
                - generic [ref=e127]:
                  - button "Copy" [ref=e128] [cursor=pointer]:
                    - img
                    - text: Copy
                  - link "Open" [ref=e129] [cursor=pointer]:
                    - /url: https://bometfeedbackhub.digit.org/admin-one/digit-ui/employee
                    - img
                    - text: Open
              - generic [ref=e130]:
                - generic [ref=e131]:
                  - paragraph [ref=e132]: Citizen app
                  - paragraph [ref=e133]: Share this with citizens to file and track complaints
                  - paragraph [ref=e134]: https://bometfeedbackhub.digit.org/admin-one/digit-ui/citizen
                - generic [ref=e135]:
                  - button "Copy" [ref=e136] [cursor=pointer]:
                    - img
                    - text: Copy
                  - link "Open" [ref=e137] [cursor=pointer]:
                    - /url: https://bometfeedbackhub.digit.org/admin-one/digit-ui/citizen
                    - img
                    - text: Open
          - generic [ref=e138]:
            - button "1 Tenants" [ref=e139] [cursor=pointer]:
              - generic [ref=e141]:
                - img [ref=e143]
                - generic [ref=e147]:
                  - paragraph [ref=e148]: "1"
                  - paragraph [ref=e149]: Tenants
            - button "3 Departments" [ref=e150] [cursor=pointer]:
              - generic [ref=e152]:
                - img [ref=e154]
                - generic [ref=e157]:
                  - paragraph [ref=e158]: "3"
                  - paragraph [ref=e159]: Departments
            - button "4 Designations" [ref=e160] [cursor=pointer]:
              - generic [ref=e162]:
                - img [ref=e164]
                - generic [ref=e167]:
                  - paragraph [ref=e168]: "4"
                  - paragraph [ref=e169]: Designations
            - button "8 Complaint Categories" [ref=e170] [cursor=pointer]:
              - generic [ref=e172]:
                - img [ref=e174]
                - generic [ref=e176]:
                  - paragraph [ref=e177]: "8"
                  - paragraph [ref=e178]: Complaint Categories
            - button "60 Employees" [ref=e179] [cursor=pointer]:
              - generic [ref=e181]:
                - img [ref=e183]
                - generic [ref=e188]:
                  - paragraph [ref=e189]: "60"
                  - paragraph [ref=e190]: Employees
            - button "80 Boundaries" [ref=e191] [cursor=pointer]:
              - generic [ref=e193]:
                - img [ref=e195]
                - generic [ref=e198]:
                  - paragraph [ref=e199]: "80"
                  - paragraph [ref=e200]: Boundaries
            - button "517 Complaints" [ref=e201] [cursor=pointer]:
              - generic [ref=e203]:
                - img [ref=e205]
                - generic [ref=e207]:
                  - paragraph [ref=e208]: "517"
                  - paragraph [ref=e209]: Complaints
            - button "4632 Localization Messages" [ref=e210] [cursor=pointer]:
              - generic [ref=e212]:
                - img [ref=e214]
                - generic [ref=e217]:
                  - paragraph [ref=e218]: "4632"
                  - paragraph [ref=e219]: Localization Messages
            - button "100 Users" [ref=e220] [cursor=pointer]:
              - generic [ref=e222]:
                - img [ref=e224]
                - generic [ref=e227]:
                  - paragraph [ref=e228]: "100"
                  - paragraph [ref=e229]: Users
            - button "27 Access Roles" [ref=e230] [cursor=pointer]:
              - generic [ref=e232]:
                - img [ref=e234]
                - generic [ref=e236]:
                  - paragraph [ref=e237]: "27"
                  - paragraph [ref=e238]: Access Roles
  - region "Notifications (F8)":
    - list
```

# Test source

```ts
  77  |   return read();
  78  | }
  79  | 
  80  | test.describe('Configurator home', () => {
  81  |   test('the left menu reaches every section and each entry opens its page @CMS/78', {
  82  |     annotation: {
  83  |       type: 'description',
  84  |       description: `CMS/78: once signed in, the admin can move across the master-data sections from the left menu: Notifications, Tenant Management, Complaint Management, People, System and Advanced.
  85  | 
  86  | Steps:
  87  | 1. Open the Configurator home as the admin.
  88  | 2. Open every section and sub-group in the menu: each section lists at least one page.
  89  | 3. Click every page entry: the address changes to that entry's page, the page shows content, and no error page or "not found" shows.`,
  90  |     },
  91  |     tag: ['@persona:admin', '@area:configurator-manage', '@layer:ui', '@kind:functional'],
  92  |   }, async ({ page }) => {
  93  |     test.setTimeout(8 * 60_000);
  94  |     await page.goto(HOME, { waitUntil: 'domcontentloaded' });
  95  |     await expect(page.locator(NAV).getByRole('button', { name: /^Dashboard$/ }).first(), 'the menu renders').toBeVisible({ timeout: 30_000 });
  96  | 
  97  |     const sections = await menu(page);
  98  |     test.info().annotations.push({ type: 'menu', description: JSON.stringify(sections) });
  99  |     const opened: string[] = [];
  100 |     const broken: string[] = [];
  101 |     for (const section of SECTIONS) {
  102 |       const entries = sections[section] ?? [];
  103 |       expect.soft(entries.length, `the ${section} section lists its entries`).toBeGreaterThan(0);
  104 |       for (const entry of entries) {
  105 |         const before = page.url();
  106 |         await expandAll(page); // a page change can close a group again
  107 |         await entryButton(page, entry).click({ timeout: 10_000 });
  108 |         const moved = await page.waitForURL((url) => url.toString() !== before, { timeout: 15_000 }).then(() => true, () => false);
  109 |         // Let the new page fetch and render before reading it; some pages keep polling, so cap the wait.
  110 |         await page.waitForLoadState('networkidle', { timeout: 5_000 }).catch(() => undefined);
  111 |         const main = page.locator('main');
  112 |         const shown = await expect(main).toContainText(/\S/, { timeout: 15_000 }).then(() => true, () => false);
  113 |         const text = shown ? await main.innerText() : '';
  114 |         if (!moved || !shown || /something went wrong|page not found|\b404\b/i.test(text)) {
  115 |           broken.push(`${section} › ${entry}: ${!moved ? 'address did not change' : !shown ? 'empty page' : text.slice(0, 80).replace(/\s+/g, ' ')}`);
  116 |         } else {
  117 |           opened.push(`${section} › ${entry} → ${new URL(page.url()).pathname}`);
  118 |         }
  119 |       }
  120 |     }
  121 |     test.info().annotations.push({ type: 'opened', description: opened.join('\n') });
  122 |     expect(opened.length, 'the menu opened pages').toBeGreaterThan(SECTIONS.length);
  123 |     expect(broken, 'every menu entry opens its page').toEqual([]);
  124 |   });
  125 | 
  126 |   test('the home page counts equal the records behind them @CMS/86', {
  127 |     annotation: {
  128 |       type: 'description',
  129 |       description: `CMS/86: the Configurator home shows counts that match the actual number of records of each kind.
  130 | 
  131 | Steps:
  132 | 1. Open the Configurator home as the admin and read each count tile.
  133 | 2. Count the same records through the services: tenants, departments, designations and access roles (active MDMS records); complaint categories (active complaint types in ComplaintHierarchy that carry a department); employees (HRMS); boundaries (every node of every boundary hierarchy, the suite's own PW_ scratch hierarchies left out); complaints (PGR); users (citizen accounts).
  134 | 3. Each tile equals its count. The Localization Messages tile is not checked: the page doesn't say which locales it counts.`,
  135 |     },
  136 |     tag: ['@persona:admin', '@area:configurator-manage', '@layer:ui', '@kind:functional'],
  137 |   }, async ({ page }) => {
  138 |     const auth = loadAuth();
  139 |     await page.goto(HOME, { waitUntil: 'domcontentloaded' });
  140 |     const labels = ['Tenants', 'Departments', 'Designations', 'Access Roles', 'Complaint Categories', 'Employees', 'Boundaries', 'Complaints', 'Users'];
  141 |     const shown = await tiles(page, labels);
  142 |     test.info().annotations.push({ type: 'tiles', description: JSON.stringify(shown) });
  143 | 
  144 |     const activeMdms = async (schema: string) => (await mdmsSearch(auth, TENANT, schema, { limit: 1000, isActive: true }))
  145 |       .filter((r) => (r.data as { active?: boolean }).active !== false).length;
  146 |     const hierarchy = (await mdmsSearch(auth, TENANT, 'RAINMAKER-PGR.ComplaintHierarchy', { limit: 1000, isActive: true }))
  147 |       .map((r) => r.data as { code: string; department?: string; active?: boolean }).filter((d) => d.active !== false);
  148 |     const definitions = (await post<{ BoundaryHierarchy?: Array<{ hierarchyType: string }> }>(auth, '/boundary-service/boundary-hierarchy-definition/_search',
  149 |       { BoundaryTypeHierarchySearchCriteria: { tenantId: TENANT, limit: 100, offset: 0 } })).BoundaryHierarchy ?? [];
  150 |     let boundaries = 0;
  151 |     const perHierarchy: string[] = [];
  152 |     // The suite's own boundary specs leave PW_ hierarchies behind (a hierarchy can't be deleted); they aren't the workspace's.
  153 |     for (const { hierarchyType } of definitions.filter((d) => !/^PW_/i.test(d.hierarchyType))) {
  154 |       const trees = (await post<{ TenantBoundary?: Array<{ boundary?: unknown[] }> }>(auth,
  155 |         `/boundary-service/boundary-relationships/_search?tenantId=${encodeURIComponent(TENANT)}&hierarchyType=${encodeURIComponent(hierarchyType)}&includeChildren=true`)).TenantBoundary ?? [];
  156 |       const walk = (node: { children?: unknown[] }): number => 1 + (node.children ?? []).reduce<number>((n, c) => n + walk(c as { children?: unknown[] }), 0);
  157 |       const nodes = trees.flatMap((t) => t.boundary ?? []).reduce<number>((n, root) => n + walk(root as { children?: unknown[] }), 0);
  158 |       perHierarchy.push(`${hierarchyType}=${nodes}`);
  159 |       boundaries += nodes;
  160 |     }
  161 |     test.info().annotations.push({ type: 'boundary hierarchies', description: perHierarchy.join(', ') });
  162 |     const citizens = (await post<{ user?: unknown[] }>(auth, '/user/_search', { tenantId: TENANT, roleCodes: ['CITIZEN'], pageSize: 5000, pageNumber: 0 })).user?.length ?? 0;
  163 | 
  164 |     const expected: Record<string, number> = {
  165 |       Tenants: await activeMdms('tenant.tenants'),
  166 |       Departments: await activeMdms('common-masters.Department'),
  167 |       Designations: await activeMdms('common-masters.Designation'),
  168 |       'Access Roles': await activeMdms('ACCESSCONTROL-ROLES.roles'),
  169 |       'Complaint Categories': hierarchy.filter((d) => d.department).length,
  170 |       Employees: (await employeeSearch(auth, TENANT, { limit: 1000 })).length,
  171 |       Boundaries: boundaries,
  172 |       Complaints: await pgrCount(auth, TENANT),
  173 |       Users: citizens,
  174 |     };
  175 |     test.info().annotations.push({ type: 'expected', description: JSON.stringify(expected) });
  176 |     for (const [label, count] of Object.entries(expected)) {
> 177 |       expect.soft(shown[label], `the ${label} tile shows the ${count} records the services hold`).toBe(count);
      |                                                                                                   ^ Error: the Users tile shows the 188 records the services hold
  178 |     }
  179 |   });
  180 | 
  181 |   test('the home page gives copyable links to the employee and citizen apps @EN2.20/037', {
  182 |     annotation: {
  183 |       type: 'description',
  184 |       description: `EN2.20/037 (the part after onboarding): the Configurator dashboard shows copyable links to the workspace's employee and citizen apps.
  185 | 
  186 | Steps:
  187 | 1. Open the Configurator home as the admin.
  188 | 2. For the employee app and the citizen app: the page shows the app's address for this workspace, its Open link points there, and Copy puts that address on the clipboard.`,
  189 |     },
  190 |     tag: ['@persona:admin', '@area:configurator-manage', '@layer:ui', '@kind:functional'],
  191 |   }, async ({ page }) => {
  192 |     await page.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(BASE_URL).origin });
  193 |     await page.goto(HOME, { waitUntil: 'domcontentloaded' });
  194 |     for (const surface of ['employee', 'citizen'] as const) {
  195 |       const address = `${BASE_URL}${surfacePath(surface)}`.replace(/\/$/, '');
  196 |       const row = page.locator('main div').filter({ hasText: address }).filter({ has: page.getByRole('button', { name: /^Copy$/ }) }).last();
  197 |       await expect(row, `the home page shows the ${surface} app's address`).toBeVisible({ timeout: 30_000 });
  198 |       const open = row.getByRole('link', { name: /^Open$/ });
  199 |       await expect(open, `the ${surface} app's Open link`).toHaveAttribute('href', new RegExp(`^${address.replace(/[.*+?^$()|[\]\\{}]/g, '\\$&')}/?$`));
  200 |       await row.getByRole('button', { name: /^Copy$/ }).click();
  201 |       await expect.poll(() => page.evaluate(() => navigator.clipboard.readText()), { message: `Copy puts the ${surface} app's address on the clipboard` })
  202 |         .toMatch(new RegExp(`^${address.replace(/[.*+?^$()|[\]\\{}]/g, '\\$&')}/?$`));
  203 |     }
  204 |   });
  205 | });
  206 | 
```