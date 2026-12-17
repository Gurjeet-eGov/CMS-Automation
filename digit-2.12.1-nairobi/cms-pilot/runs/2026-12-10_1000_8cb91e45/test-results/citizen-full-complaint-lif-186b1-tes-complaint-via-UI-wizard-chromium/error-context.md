# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: citizen/full-complaint-lifecycle-ui.spec.ts >> PGR lifecycle — UI only >> 2 — citizen creates complaint via UI wizard
- Location: tests/citizen/full-complaint-lifecycle-ui.spec.ts:155:7

# Error details

```
Test timeout of 180000ms exceeded.
```

```
Error: locator.click: Test timeout of 180000ms exceeded.
Call log:
  - waiting for locator('button[type="button"], button[type="submit"]').filter({ hasText: /NEXT/i }).first()
    - locator resolved to <button disabled type="button" class="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 select-none bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/95 shadow-sm h-10 px-4 text-sm">…</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
      - waiting 100ms
    284 × waiting for element to be visible, enabled and stable
        - element is not enabled
      - retrying click action
        - waiting 500ms

```

# Page snapshot

```yaml
- generic [ref=e4]:
  - generic [ref=e6]:
    - generic [ref=e8]:
      - generic [ref=e11]: Are you still there?
      - img [ref=e13] [cursor=pointer]
    - generic [ref=e17]:
      - alert [ref=e18]: You have not used CMS for a while. For your security you will be signed out soon. Anything you have not saved will be lost.
      - generic [ref=e19]:
        - text: Signing out in
        - strong [ref=e20]: 0:34
    - generic [ref=e22]:
      - button "Sign out now" [ref=e23] [cursor=pointer]:
        - heading "Sign out now" [level=2] [ref=e25]
      - button "Stay signed in" [ref=e26] [cursor=pointer]:
        - heading "Stay signed in" [level=2] [ref=e28]
  - generic [ref=e29]:
    - generic [ref=e31] [cursor=pointer]:
      - generic [ref=e32]:
        - img "Logo" [ref=e33]
        - heading [level=3]
      - generic [ref=e37]:
        - generic [ref=e38]: English
        - img [ref=e40]
    - generic [ref=e43]:
      - complementary [ref=e44]:
        - generic [ref=e45]:
          - generic [ref=e47]: T
          - generic [ref=e48]: Test Citizen 198615966
          - generic [ref=e49]: "198615966"
        - navigation "Sidebar navigation" [ref=e50]:
          - link "Citizen Complaint Resolution System" [ref=e51] [cursor=pointer]:
            - /url: /digit-ui/citizen/pgr-home
            - img [ref=e53]
            - generic [ref=e55]: Citizen Complaint Resolution System
          - link "Edit Profile" [ref=e56] [cursor=pointer]:
            - /url: /digit-ui/citizen/user/profile
            - img [ref=e57]
            - generic [ref=e60]: Edit Profile
          - button "Logout" [ref=e61] [cursor=pointer]:
            - img [ref=e62]
            - generic [ref=e65]: Logout
          - button "HELPLINE 0000000000" [ref=e66] [cursor=pointer]:
            - img [ref=e67]
            - generic [ref=e70]:
              - generic [ref=e71]: HELPLINE
              - generic [ref=e72]: "0000000000"
      - generic [ref=e74]:
        - generic [ref=e75]:
          - banner [ref=e76]:
            - heading "File a Complaint" [level=1] [ref=e77]
          - paragraph [ref=e78]: Provide details about your complaint
          - generic [ref=e79]:
            - generic [ref=e80]:
              - generic [ref=e81]: ✓
              - generic [ref=e82]:
                - generic [ref=e83]: Complaint
                - generic [ref=e84]: Tell us about the issue
            - generic [ref=e85]:
              - generic [ref=e86]: "2"
              - generic [ref=e87]:
                - generic [ref=e88]: Location
                - generic [ref=e89]: Where did it happen?
            - generic [ref=e90]:
              - generic [ref=e91]: "3"
              - generic [ref=e92]:
                - generic [ref=e93]: Details
                - generic [ref=e94]: Additional information
        - generic [ref=e96]:
          - generic [ref=e97]:
            - img [ref=e99]
            - generic [ref=e101]:
              - generic [ref=e102]: Pin the exact location
              - generic [ref=e103]: Drop a pin on the map or search for the location where the issue occurred.
          - generic [ref=e105]:
            - generic [ref=e107]:
              - generic [ref=e108]:
                - heading "Pin the complaint location" [level=3] [ref=e109]
                - paragraph [ref=e110]: Click and hold on the map to drop the pin on the exact spot.
              - generic [ref=e113]:
                - generic [ref=e114]:
                  - generic:
                    - generic [ref=e116]:
                      - generic:
                        - region "Map"
                    - generic:
                      - img
                    - button [ref=e132] [cursor=pointer]:
                      - img [ref=e133]
                    - generic:
                      - tooltip "Nairobi Expressway, Kilimani location, Kilimani ward, Kilimani division, Westlands, Nairobi, Nairobi County, 74434, Kenya":
                        - generic: Nairobi Expressway, Kilimani location, Kilimani ward, Kilimani division, Westlands, Nairobi, Nairobi County, 74434, Kenya
                  - generic [ref=e137]:
                    - link "Leaflet" [ref=e138] [cursor=pointer]:
                      - /url: https://leafletjs.com
                      - img [ref=e139]
                      - text: Leaflet
                    - text: "|"
                    - link "OpenFreeMap" [ref=e143] [cursor=pointer]:
                      - /url: https://openfreemap.org
                    - link "© OpenMapTiles" [ref=e144] [cursor=pointer]:
                      - /url: https://www.openmaptiles.org/
                    - text: Data from
                    - link "OpenStreetMap" [ref=e145] [cursor=pointer]:
                      - /url: https://www.openstreetmap.org/copyright
                - generic [ref=e147]:
                  - img [ref=e149] [cursor=pointer]
                  - textbox "Search here" [ref=e151]: Nairobi Expressway, Kilimani location, Kilimani ward, Kilimani division, Westlands, Nairobi, Nairobi County, 74434, Kenya
                  - img [ref=e153] [cursor=pointer]
                - generic "Select area" [ref=e155] [cursor=pointer]:
                  - img [ref=e156]
                - generic "Use my current location" [ref=e159] [cursor=pointer]:
                  - img [ref=e160]
            - generic [ref=e163]:
              - generic [ref=e164]:
                - heading "Location details" [level=3] [ref=e165]
                - paragraph [ref=e166]: Add details so our team can quickly find the exact spot.
              - generic [ref=e167]:
                - generic [ref=e169]:
                  - generic [ref=e170]: Subcounty*
                  - combobox "Subcounty" [ref=e172]:
                    - generic [ref=e173]: Select Subcounty
                    - img [ref=e174]
                - generic [ref=e176]:
                  - text: Landmark (Optional)
                  - textbox "Landmark (Optional)" [ref=e177]:
                    - /placeholder: e.g. Near Jamia Mosque, Next to Central Market
                - generic [ref=e178]:
                  - img [ref=e180]
                  - generic [ref=e182]:
                    - generic [ref=e183]: Tip
                    - generic [ref=e184]: A landmark helps our team find the exact spot faster.
        - generic [ref=e185]:
          - button "Back" [ref=e186]:
            - generic [ref=e187]:
              - img [ref=e188]
              - generic [ref=e190]: Back
          - generic [ref=e191]:
            - button "Next" [disabled]:
              - generic:
                - generic: Next
                - img
    - img "Powered by DIGIT" [ref=e193] [cursor=pointer]
```

# Test source

```ts
  111 |     `${BASE_URL}/pgr-services/v2/request/_search?tenantId=${TENANT}&serviceRequestId=${serviceRequestId}`,
  112 |     {
  113 |       method: 'POST',
  114 |       headers: { Authorization: `Bearer ${tokenResp.access_token}`, 'Content-Type': 'application/json' },
  115 |       body: JSON.stringify({ RequestInfo: { apiId: 'Rainmaker', authToken: tokenResp.access_token, userInfo: tokenResp.UserRequest } }),
  116 |     },
  117 |   );
  118 |   const data: any = await resp.json();
  119 |   return data.ServiceWrappers[0].service.applicationStatus;
  120 | }
  121 | 
  122 | test.describe.serial('PGR lifecycle — UI only', () => {
  123 |   test.slow();
  124 | 
  125 |   let serviceRequestId: string;
  126 |   let citizenLoggedIn = false;
  127 |   let complaintCreated = false;
  128 | 
  129 |   // ─── 1. Citizen logs in via UI (OTP flow) ───────────────────────────
  130 | 
  131 |   test('1 — citizen logs in via UI with fixed OTP', {
  132 |     annotation: {
  133 |       type: 'description',
  134 |       description: `Drives the citizen OTP login flow through the actual login form (no API shortcut). Confirms the auto-register-on-first-login behavior works end-to-end: a brand-new phone number can sign in with the mock OTP "123456" and walk straight into the citizen home page with a Citizen.token in sessionStorage.
  135 | 
  136 | Steps:
  137 | 1. citizenOtpLogin(page, CITIZEN_PHONE) — UI helper that drives the phone form, OTP form, and language/city pickers.
  138 | 2. Read sessionStorage 'Citizen.token'; assert it's truthy.
  139 | 3. Set citizenLoggedIn flag, snap screenshot 01-citizen-logged-in.
  140 | 
  141 | First link in a 6-step UI lifecycle. Marked test.slow() at the describe level — UI flow with multiple page hydrations.`,
  142 |     },
  143 |     tag: ['@area:pgr', '@kind:lifecycle', '@layer:ui', '@persona:cross'] }, async ({ page }) => {
  144 |     await citizenOtpLogin(page, CITIZEN_PHONE);
  145 | 
  146 |     const token = await page.evaluate(() => sessionStorage.getItem('Citizen.token'));
  147 |     expect(token).toBeTruthy();
  148 |     citizenLoggedIn = true;
  149 |     await snap(page, '01-citizen-logged-in');
  150 |     console.log(`Citizen ${CITIZEN_PHONE} logged in via UI, URL: ${page.url()}`);
  151 |   });
  152 | 
  153 |   // ─── 2. Citizen creates complaint via UI wizard ─────────────────────
  154 | 
  155 |   test('2 — citizen creates complaint via UI wizard', {
  156 |     annotation: {
  157 |       type: 'description',
  158 |       description: `Drives the full citizen file-complaint wizard through the UI and captures the resulting serviceRequestId both via response interception and a fallback regex on the response page. Heavy spec — exercises type/subtype dropdowns, geolocation skip, address selection (radios for <5 localities, dropdowns for 5+), description, and final submit.
  159 | 
  160 | Steps:
  161 | 1. test.skip if citizen wasn't logged in.
  162 | 2. setTimeout 180s; re-login via UI.
  163 | 3. Install a route handler on /pgr-services/v2/request/_create to capture the response body's serviceRequestId.
  164 | 4. Navigate to /digit-ui/citizen/pgr/create-complaint and wait 8s for hydration.
  165 | 5. Step 0: select complaint type (and subtype if a second dropdown appears) → NEXT.
  166 | 6. Step 1: skip geolocation → NEXT.
  167 | 7. Step 2: skip location details → NEXT.
  168 | 8. Step 3: select address — try city radios first, then locality radios or dropdown depending on count; throw if no locality option appears.
  169 | 9. Step 4: fill description textarea with an ISO timestamp; NEXT.
  170 | 10. Step 5: click SUBMIT, wait for /pgr/response URL, snap final screenshot.
  171 | 11. Pull serviceRequestId from the captured response or fall back to scraping the response page.
  172 | 12. Assert serviceRequestId is truthy; set complaintCreated.
  173 | 
  174 | Long timeout (180s) because of multiple boundary lookups and DOM settles. Catches a regression where the boundary mismatch leaves locality dropdowns empty (CCRS#477).`,
  175 |     },
  176 |     tag: ['@area:pgr', '@kind:lifecycle', '@layer:ui', '@persona:cross'] }, async ({ page }) => {
  177 |     test.skip(!citizenLoggedIn, 'citizen not logged in');
  178 |     test.setTimeout(180_000);
  179 | 
  180 |     // Login again (fresh page context)
  181 |     await citizenOtpLogin(page, CITIZEN_PHONE);
  182 |     const token = await page.evaluate(() => sessionStorage.getItem('Citizen.token'));
  183 |     expect(token).toBeTruthy();
  184 | 
  185 |     // Intercept PGR _create to capture serviceRequestId
  186 |     let capturedId: string | null = null;
  187 |     await page.route('**/pgr-services/v2/request/_create**', async (route) => {
  188 |       const response = await route.fetch();
  189 |       const body = await response.json();
  190 |       try { capturedId = body?.ServiceWrappers?.[0]?.service?.serviceRequestId ?? null; } catch {}
  191 |       await route.fulfill({ response });
  192 |     });
  193 | 
  194 |     page.on('console', (msg) => { if (msg.type() === 'error') console.log(`[CONSOLE ERROR] ${msg.text()}`); });
  195 |     page.on('pageerror', (err) => console.log(`[PAGE ERROR] ${err.message}`));
  196 | 
  197 |     // Navigate to complaint creation wizard
  198 |     await page.goto(`${BASE_URL}/digit-ui/citizen/pgr/create-complaint`, {
  199 |       waitUntil: 'domcontentloaded',
  200 |       timeout: 30_000,
  201 |     });
  202 |     await page.waitForTimeout(8000);
  203 | 
  204 |     // Helper: click NEXT or SUBMIT
  205 |     const clickNextOrSubmit = async (label = 'NEXT') => {
  206 |       const btn = page.locator('button[type="button"], button[type="submit"]')
  207 |         .filter({ hasText: new RegExp(label, 'i') }).first();
  208 |       await btn.waitFor({ state: 'visible', timeout: 10_000 });
  209 |       await btn.scrollIntoViewIfNeeded();
  210 |       await page.waitForTimeout(300);
> 211 |       await btn.click();
      |                 ^ Error: locator.click: Test timeout of 180000ms exceeded.
  212 |       await page.waitForTimeout(5000);
  213 |     };
  214 | 
  215 |     // Cross-build dropdown locator. The modern digit-ui (CreatePGRFlowV2)
  216 |     // renders each hierarchy level as a shadcn <button role="combobox">;
  217 |     // older builds used input.digit-dropdown-employee-select-wrap--elipses.
  218 |     // Matching only the legacy input made this spec time out on the v2 build
  219 |     // (the wizard was never touched, so NEXT stayed disabled). Match both.
  220 |     const wizardDropdowns = page.locator(
  221 |       'button[role="combobox"], input.digit-dropdown-employee-select-wrap--elipses',
  222 |     );
  223 |     const optionLocator = () =>
  224 |       page.locator(
  225 |         '[role="listbox"][data-state="open"] [role="option"], [role="option"]:visible, .digit-dropdown-item:visible',
  226 |       );
  227 | 
  228 |     // Helper: select dropdown option
  229 |     const selectDropdownOption = async (index: number) => {
  230 |       const dropdown = wizardDropdowns.nth(index);
  231 |       await dropdown.waitFor({ state: 'visible', timeout: 10_000 });
  232 |       await dropdown.click();
  233 |       await page.waitForTimeout(1000);
  234 |       const items = optionLocator();
  235 |       const count = await items.count();
  236 |       console.log(`Dropdown ${index}: ${count} items`);
  237 |       await items.first().click();
  238 |       await page.waitForTimeout(500);
  239 |     };
  240 | 
  241 |     // Walk a depth-agnostic dropdown cascade. Used for both the complaint-type
  242 |     // levels and the boundary levels: depth is tenant-defined (complaint types
  243 |     // are 2 levels on mz.maputo vs 4 on ke; boundaries are 4 on MAPUTO_ADMIN —
  244 |     // Município > Distrito Municipal > Bairro > Quarteirão), each child renders
  245 |     // disabled until the parent's lookup lands, and every level carrying options
  246 |     // is mandatory — so NEXT only enables once the deepest is picked.
  247 |     const walkCascade = async (firstLevelTimeout = 10_000) => {
  248 |       for (let level = 0; level < 8; level++) {
  249 |         const combobox = wizardDropdowns.nth(level);
  250 |         const visible = await combobox
  251 |           .isVisible({ timeout: level === 0 ? firstLevelTimeout : 3000 })
  252 |           .catch(() => false);
  253 |         if (!visible) break;
  254 |         await expect(combobox).toBeEnabled({ timeout: 8000 }).catch(() => {});
  255 |         if (!(await combobox.isEnabled().catch(() => false))) break;
  256 |         // "Is this level still unselected?" — asked differently per build,
  257 |         // because the two builds keep the answer in different places. The v2
  258 |         // combobox is a <button> whose innerText is the chosen label (or
  259 |         // "Select ..."), but the legacy control is an <input>, and innerText is
  260 |         // ALWAYS "" on an <input> — so a single innerText test silently reports
  261 |         // every legacy dropdown as already-selected, skips the click, and
  262 |         // leaves NEXT disabled until the step times out. Read `value` there.
  263 |         const hasPlaceholder = await combobox
  264 |           .evaluate((el) => {
  265 |             if (el instanceof HTMLInputElement) {
  266 |               const chosen = el.value.trim();
  267 |               return !chosen || /^Select/i.test(chosen);
  268 |             }
  269 |             return /^Select/i.test((el as HTMLElement).innerText.trim());
  270 |           })
  271 |           .catch(() => true);
  272 |         if (!hasPlaceholder) continue;
  273 |         await selectDropdownOption(level);
  274 |         await page.waitForTimeout(1500);
  275 |       }
  276 |     };
  277 | 
  278 |     // Step 0: Select complaint type.
  279 |     console.log('Step 0: Selecting complaint type...');
  280 |     await walkCascade();
  281 |     await snap(page, '02a-complaint-type');
  282 |     await clickNextOrSubmit('NEXT');
  283 | 
  284 |     // Step 1: Geolocation — skip
  285 |     console.log('Step 1: Geolocation — skipping...');
  286 |     await clickNextOrSubmit('NEXT');
  287 | 
  288 |     // Step 2: Location details — the boundary cascade lives here and its top
  289 |     // level is required (rendered with a `*`), so this step cannot be skipped:
  290 |     // clicking NEXT blind leaves the button disabled until the test times out.
  291 |     console.log('Step 2: Location details — walking boundary cascade...');
  292 |     await page.waitForTimeout(3000);
  293 |     await walkCascade(5000);
  294 |     await snap(page, '02a1-location-details');
  295 |     await clickNextOrSubmit('NEXT');
  296 | 
  297 |     // Step 3: Address — handle radio buttons (city) + locality
  298 |     console.log('Step 3: Selecting address...');
  299 |     await page.waitForTimeout(2000);
  300 | 
  301 |     const radioButtons = page.locator('input[type="radio"]');
  302 |     // Cross-build: v2 renders boundary levels as shadcn button comboboxes.
  303 |     const boundaryDropdowns = page.locator(
  304 |       'button[role="combobox"], input[class*="select-wrap--elipses"]',
  305 |     );
  306 | 
  307 |     if (await radioButtons.first().isVisible({ timeout: 5000 }).catch(() => false)) {
  308 |       const radioCount = await radioButtons.count();
  309 |       console.log(`${radioCount} radio buttons found — selecting last (city-level)`);
  310 |       await radioButtons.last().click();
  311 | 
```