# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/theme-editor.spec.ts >> edit page renders the flagship editor (tabs + preview)
- Location: tests/admin/theme-editor.spec.ts:113:5

# Error details

```
Error: tab "Brand & Surface" should render

expect(locator).toBeVisible() failed

Locator: getByRole('tab', { name: 'Brand & Surface' }).first()
Expected: visible
Timeout: 30000ms
Error: element(s) not found

Call log:
  - tab "Brand & Surface" should render with timeout 30000ms
  - waiting for getByRole('tab', { name: 'Brand & Surface' }).first()

```

# Page snapshot

```yaml
- generic [ref=e2]:
  - link "Skip to main content" [ref=e3] [cursor=pointer]:
    - /url: "#main-content"
  - generic [ref=e5]:
    - generic [ref=e6]:
      - img [ref=e9]
      - heading "DIGIT Complaints Management" [level=1] [ref=e13]
      - paragraph [ref=e14]: Admin Console
    - generic [ref=e15]:
      - heading "Sign In" [level=2] [ref=e16]
      - heading "Enter your credentials to continue" [level=3] [ref=e17]
      - generic [ref=e18]:
        - generic [ref=e19]:
          - text: Mode
          - generic [ref=e20]:
            - button "Onboarding" [ref=e21] [cursor=pointer]:
              - img [ref=e22]
              - generic [ref=e27]: Onboarding
            - button "Management" [ref=e28] [cursor=pointer]:
              - img [ref=e29]
              - generic [ref=e32]: Management
        - alert [ref=e33]:
          - img [ref=e34]
          - heading "Error" [level=5] [ref=e36]
          - generic [ref=e37]: You were signed out because you had not used the configurator for a while. Please log in again to continue.
        - generic [ref=e38]:
          - generic [ref=e39]: Username*
          - textbox "Enter username" [ref=e41]
        - generic [ref=e42]:
          - generic [ref=e43]: Password*
          - generic [ref=e45]:
            - textbox "Enter password" [ref=e46]
            - button "Show password" [ref=e47] [cursor=pointer]:
              - img [ref=e48]
        - generic [ref=e51]:
          - generic [ref=e52]:
            - text: Tenant Code
            - button "Tenant Code *" [ref=e53] [cursor=pointer]:
              - img [ref=e54]
            - generic [ref=e57]: "*"
          - generic [ref=e58]:
            - textbox "nb" [ref=e59]
            - paragraph [ref=e60]: Root tenant for authentication
        - button "Sign In" [ref=e62] [cursor=pointer]:
          - generic [ref=e63]: Sign In
    - paragraph [ref=e64]: Requires MDMS_ADMIN or SUPERUSER role
  - region "Notifications (F8)":
    - list
```

# Test source

```ts
  52  |     body: JSON.stringify({
  53  |       RequestInfo: {
  54  |         apiId: 'Rainmaker', ver: '1.0', ts: Date.now(),
  55  |         msgId: `${Date.now()}|en_IN`, authToken: t.access_token,
  56  |       },
  57  |       MdmsCriteria: criteria,
  58  |     }),
  59  |   });
  60  |   const body = (await resp.json()) as { mdms?: ThemeRecord[] };
  61  |   return body.mdms || [];
  62  | }
  63  | 
  64  | const recordIdOf = (r: ThemeRecord): string => String(r.uniqueIdentifier ?? r.id ?? '');
  65  | 
  66  | /**
  67  |  * The id the editor specs drive. Resolved once in beforeAll: explicit override,
  68  |  * else the tenant's single active ThemeConfig — i.e. exactly what the UI can load.
  69  |  */
  70  | let THEME_RECORD_ID = THEME_RECORD_ID_OVERRIDE || '';
  71  | 
  72  | test.beforeAll(async () => {
  73  |   if (THEME_RECORD_ID) return;
  74  |   const records = await searchThemeConfigs();
  75  |   const active = records.filter((r) => r.isActive !== false && r.data?.colors);
  76  |   expect(
  77  |     active.length,
  78  |     `no active common-masters.ThemeConfig record with a colors tree on ${ROOT_TENANT} — `
  79  |       + `found ${records.length} record(s): `
  80  |       + JSON.stringify(records.map((r) => ({ id: recordIdOf(r), isActive: r.isActive })))
  81  |       + '. Seed one, or set THEME_RECORD_ID.',
  82  |   ).toBeGreaterThan(0);
  83  |   THEME_RECORD_ID = recordIdOf(active[0]);
  84  | });
  85  | 
  86  | test('API smoke — ThemeConfig record exists on the expected tenant', {
  87  |   annotation: {
  88  |     type: 'description',
  89  |     description: `Pre-flight for the theme editor specs: the ThemeConfig record the editor specs drive (THEME_RECORD_ID, or the tenant's active record) must exist on the root tenant, be ACTIVE, and carry a colors tree. If this fails, the editor specs below have nothing to load and would fail with a less useful "page didn't render" error.
  90  | 
  91  | Asserting isActive matters: the configurator's dataProvider filters isActive on getOne, so an existing-but-deactivated record is unloadable in the UI. Checking existence alone reports a false green and pushes the real failure into the UI specs as an unexplained "tab not found".
  92  | 
  93  | Steps:
  94  | 1. MDMS _search for THEME_RECORD_ID on ROOT_TENANT (schemaCode 'common-masters.ThemeConfig').
  95  | 2. Assert exactly one record came back.
  96  | 3. Assert it is not isActive=false — i.e. the UI's getOne can actually load it.
  97  | 4. Assert data.colors is truthy.
  98  | 
  99  | Smoke-tier test — keeps the failure mode clear when the seed has been wiped or deactivated.`,
  100 |   },
  101 |   tag: ['@area:configurator-manage', '@area:theme', '@kind:smoke', '@layer:ui', '@persona:admin'] }, async () => {
  102 |   const records = await searchThemeConfigs([THEME_RECORD_ID]);
  103 |   expect(records.length, `${THEME_RECORD_ID} must exist on ${ROOT_TENANT}`).toBe(1);
  104 |   expect(
  105 |     records[0].isActive,
  106 |     `${THEME_RECORD_ID} exists on ${ROOT_TENANT} but is deactivated (isActive=false), so the `
  107 |       + `configurator's getOne filters it out and the edit page bounces back to the list. `
  108 |       + `Point THEME_RECORD_ID at the tenant's active theme record.`,
  109 |   ).not.toBe(false);
  110 |   expect(records[0].data?.colors, 'record should carry a colors tree').toBeTruthy();
  111 | });
  112 | 
  113 | test('edit page renders the flagship editor (tabs + preview)', {
  114 |   annotation: {
  115 |     type: 'description',
  116 |     description: `Catches regression on PR #4 (flagship theme editor). The /manage/theme-config/<id>/edit URL must render the dedicated editor — the v3 designer-1:1 token tabs plus a live preview. If the customEditor escape hatch on SchemaDescriptor regresses, the fallback would be the generic MdmsResourceEdit form (no tabs, no preview), which this test would catch.
  117 | 
  118 | Steps:
  119 | 1. setTimeout 90s; navigate to /configurator/manage/theme-config/kenya-green/edit (45s timeout).
  120 | 2. For each tab name in ['Brand & Surface', 'Text', 'Buttons', 'Inputs', 'Header & Sidebar', 'Status', 'Tables & Misc', 'Charts'] (the ThemeConfig descriptor's non-Identity groups), assert the matching role=tab is visible (within 30s).
  121 | 3. Assert at least one element with [data-token] (the live preview marker) is visible within 10s.
  122 | 
  123 | Uses the auth.setup.ts session — admin token replayed into sessionStorage by utils/session-test.ts.`,
  124 |   },
  125 |   tag: ['@area:configurator-manage', '@area:theme', '@kind:regression', '@layer:ui', '@persona:admin'] }, async ({ page }) => {
  126 |   test.setTimeout(90_000);
  127 | 
  128 |   // auth.setup's session is replayed into sessionStorage (utils/session-test.ts);
  129 |   // go straight to the edit URL.
  130 |   await page.goto(`/configurator/manage/theme-config/${THEME_RECORD_ID}/edit`, {
  131 |     waitUntil: 'domcontentloaded',
  132 |     timeout: 45_000,
  133 |   });
  134 | 
  135 |   // Tabs render — means customEditor hatch fired. These are the
  136 |   // ThemeConfig descriptor's field groups minus the "Identity" strip
  137 |   // (see schemaDescriptors/theme-config.ts). The old v1 tab set
  138 |   // ('Primary / Link', 'Grey', …) no longer exists — the editor is v3
  139 |   // designer-1:1 with flat tokens like colors.primary-1.
  140 |   const tabLabels = [
  141 |     'Brand & Surface',
  142 |     'Text',
  143 |     'Buttons',
  144 |     'Inputs',
  145 |     'Header & Sidebar',
  146 |     'Status',
  147 |     'Tables & Misc',
  148 |     'Charts',
  149 |   ];
  150 |   for (const label of tabLabels) {
  151 |     const tab = page.getByRole('tab', { name: label }).first();
> 152 |     await expect(tab, `tab "${label}" should render`).toBeVisible({ timeout: 30_000 });
      |                                                       ^ Error: tab "Brand & Surface" should render
  153 |   }
  154 | 
  155 |   // Preview widget present — something with data-token is the giveaway.
  156 |   const preview = page.locator('[data-token]').first();
  157 |   await expect(preview, 'live preview should render').toBeVisible({ timeout: 10_000 });
  158 | });
  159 | 
  160 | test('editing a brand token updates the preview live', {
  161 |   annotation: {
  162 |     type: 'description',
  163 |     description: `Round-trip test for the editor's live preview: changing a color token in the form must mutate the matching preview element's computed backgroundColor on the next render. We drive the "Chart 1" token (colors.chart-1) — in ThemePreview's V2_TO_V1_FALLBACK map, 'chart-1' -> ['digitv2.chart-1'] is the ONLY writer of that v1 path (unlike 'primary.main', which 'sidebar-selected-text' also writes later in Object.entries order, making that assertion record-dependent — green on some theme records, red on others, e.g. bomet's). Chart tokens fan into their own digitv2.chart-N slot with no other writer, so the assertion is deterministic for any theme record. Uses #FF1493 (hot pink) so it can't collide with any seed default. Reverts before exiting so the test is idempotent and never leaves MDMS dirty.
  164 | 
  165 | Steps:
  166 | 1. setTimeout 90s; navigate to the edit URL.
  167 | 2. Click the "Charts" tab.
  168 | 3. Locate the "Chart 1" row, find its <input type="text"> (the form-bound hex input); wait for visibility.
  169 | 4. Capture the originalHex.
  170 | 5. Fill TEST_HEX = '#FF1493' and blur.
  171 | 6. Locate the preview element [data-token~="colors.digitv2.chart-1"] (the first chart bar); assert visible.
  172 | 7. Use expect.poll on getComputedStyle(el).backgroundColor; assert it becomes 'rgb(255, 20, 147)' within 5s.
  173 | 8. Fill the input back to originalHex and blur.
  174 | 
  175 | Doesn't actually click Save — the revert keeps MDMS clean even if a stray click hits the save button.`,
  176 |   },
  177 |   tag: ['@area:configurator-manage', '@area:theme', '@kind:regression', '@layer:ui', '@persona:admin'] }, async ({ page }) => {
  178 |   test.setTimeout(90_000);
  179 | 
  180 |   await page.goto(`/configurator/manage/theme-config/${THEME_RECORD_ID}/edit`, {
  181 |     waitUntil: 'domcontentloaded',
  182 |     timeout: 45_000,
  183 |   });
  184 | 
  185 |   // Switch to the Charts tab so the input is visible.
  186 |   await page.getByRole('tab', { name: 'Charts' }).first().click({ timeout: 30_000 });
  187 | 
  188 |   // ColorInput renders a native <input type=color> + a text box. Target the
  189 |   // text box since that binds directly to the form value. The label text
  190 |   // comes from the theme-config descriptor (colors.chart-1, label "Chart 1").
  191 |   const chart1Row = page
  192 |     .locator('label', { hasText: /^Chart 1$/i })
  193 |     .first()
  194 |     .locator('..');
  195 |   const hexInput = chart1Row.locator('input[type="text"]').first();
  196 |   await expect(hexInput).toBeVisible({ timeout: 15_000 });
  197 | 
  198 |   const originalHex = (await hexInput.inputValue()) || '#006B3F';
  199 | 
  200 |   // A clearly-distinct test color — hot pink, won't collide with any
  201 |   // seed default.
  202 |   const TEST_HEX = '#FF1493';
  203 |   await hexInput.fill(TEST_HEX);
  204 |   await hexInput.blur();
  205 | 
  206 |   // Read the computed bg color off the first chart bar in the preview.
  207 |   // colors.digitv2.chart-1 is written ONLY by the chart-1 form field
  208 |   // (ThemePreview.tsx V2_TO_V1_FALLBACK) — no other token maps into it,
  209 |   // so this is deterministic regardless of the seed record's other tokens.
  210 |   const previewBar = page
  211 |     .locator('[data-token~="colors.digitv2.chart-1"]')
  212 |     .first();
  213 |   await expect(previewBar).toBeVisible();
  214 | 
  215 |   await expect
  216 |     .poll(
  217 |       async () =>
  218 |         previewBar.evaluate((el) => getComputedStyle(el as HTMLElement).backgroundColor),
  219 |       { timeout: 5_000 },
  220 |     )
  221 |     .toBe('rgb(255, 20, 147)');
  222 | 
  223 |   // Revert so the test is idempotent — we don't want to leave MDMS dirty
  224 |   // if the Save button gets accidentally clicked.
  225 |   await hexInput.fill(originalHex);
  226 |   await hexInput.blur();
  227 | });
  228 | 
```