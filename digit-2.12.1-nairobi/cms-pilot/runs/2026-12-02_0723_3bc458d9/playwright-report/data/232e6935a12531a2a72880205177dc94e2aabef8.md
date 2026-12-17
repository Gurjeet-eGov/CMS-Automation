# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: citizen/file-complaint-wizard.spec.ts >> Citizen file-complaint wizard >> walks 6 steps + submits + lands on /pgr/response with PGR ID
- Location: tests/citizen/file-complaint-wizard.spec.ts:417:7

# Error details

```
Error: a fresh complaint must use the configured coordinates only as its viewport, not as a selected pin

expect(locator).toHaveCount(expected) failed

Locator:  locator('.leaflet-container').first().locator('.leaflet-marker-icon')
Expected: 0
Received: 1
Timeout:  15000ms

Call log:
  - a fresh complaint must use the configured coordinates only as its viewport, not as a selected pin with timeout 15000ms
  - waiting for locator('.leaflet-container').first().locator('.leaflet-marker-icon')
    19 × locator resolved to 1 element
       - unexpected value "1"

```

# Page snapshot

```yaml
- generic [ref=e5]:
  - generic [ref=e7] [cursor=pointer]:
    - generic [ref=e8]:
      - img "Logo" [ref=e9]
      - heading [level=3]
    - generic [ref=e13]:
      - generic [ref=e14]: English
      - img [ref=e16]
  - generic [ref=e19]:
    - complementary [ref=e20]:
      - generic [ref=e21]:
        - generic [ref=e23]: E
        - generic [ref=e24]: E2E-Citizen-1796196248265
        - generic [ref=e25]: "748019311"
      - navigation "Sidebar navigation" [ref=e26]:
        - link "Citizen Complaint Resolution System" [ref=e27] [cursor=pointer]:
          - /url: /digit-ui/citizen/pgr-home
          - img [ref=e29]
          - generic [ref=e31]: Citizen Complaint Resolution System
        - link "Edit Profile" [ref=e32] [cursor=pointer]:
          - /url: /digit-ui/citizen/user/profile
          - img [ref=e33]
          - generic [ref=e36]: Edit Profile
        - button "Logout" [ref=e37] [cursor=pointer]:
          - img [ref=e38]
          - generic [ref=e41]: Logout
        - button "HELPLINE 0000000000" [ref=e42] [cursor=pointer]:
          - img [ref=e43]
          - generic [ref=e46]:
            - generic [ref=e47]: HELPLINE
            - generic [ref=e48]: "0000000000"
    - generic [ref=e50]:
      - generic [ref=e51]:
        - banner [ref=e52]:
          - heading "File a Complaint" [level=1] [ref=e53]
        - paragraph [ref=e54]: Provide details about your complaint
        - generic [ref=e55]:
          - generic [ref=e56]:
            - generic [ref=e57]: ✓
            - generic [ref=e58]:
              - generic [ref=e59]: Complaint
              - generic [ref=e60]: Tell us about the issue
          - generic [ref=e61]:
            - generic [ref=e62]: "2"
            - generic [ref=e63]:
              - generic [ref=e64]: Location
              - generic [ref=e65]: Where did it happen?
          - generic [ref=e66]:
            - generic [ref=e67]: "3"
            - generic [ref=e68]:
              - generic [ref=e69]: Details
              - generic [ref=e70]: Additional information
      - generic [ref=e72]:
        - generic [ref=e73]:
          - img [ref=e75]
          - generic [ref=e77]:
            - generic [ref=e78]: Pin the exact location
            - generic [ref=e79]: Drop a pin on the map or search for the location where the issue occurred.
        - generic [ref=e81]:
          - generic [ref=e83]:
            - generic [ref=e84]:
              - heading "Pin the complaint location" [level=3] [ref=e85]
              - paragraph [ref=e86]: Click and hold on the map to drop the pin on the exact spot.
            - generic [ref=e89]:
              - generic [ref=e90]:
                - generic:
                  - generic [ref=e92]:
                    - generic:
                      - region "Map"
                  - generic:
                    - img
                  - button [ref=e108] [cursor=pointer]:
                    - img [ref=e109]
                  - generic:
                    - tooltip "Nairobi Expressway, Kilimani location, Kilimani ward, Kilimani division, Westlands, Nairobi, Nairobi County, 40476, Kenya":
                      - generic: Nairobi Expressway, Kilimani location, Kilimani ward, Kilimani division, Westlands, Nairobi, Nairobi County, 40476, Kenya
                - generic [ref=e113]:
                  - link "Leaflet" [ref=e114] [cursor=pointer]:
                    - /url: https://leafletjs.com
                    - img [ref=e115]
                    - text: Leaflet
                  - text: "|"
                  - link "OpenFreeMap" [ref=e119] [cursor=pointer]:
                    - /url: https://openfreemap.org
                  - link "© OpenMapTiles" [ref=e120] [cursor=pointer]:
                    - /url: https://www.openmaptiles.org/
                  - text: Data from
                  - link "OpenStreetMap" [ref=e121] [cursor=pointer]:
                    - /url: https://www.openstreetmap.org/copyright
              - generic [ref=e123]:
                - img [ref=e125] [cursor=pointer]
                - textbox "Search here" [ref=e127]: Nairobi Expressway, Kilimani location, Kilimani ward, Kilimani division, Westlands, Nairobi, Nairobi County, 40476, Kenya
                - img [ref=e129] [cursor=pointer]
              - generic "Select area" [ref=e131] [cursor=pointer]:
                - img [ref=e132]
              - generic "Use my current location" [ref=e135] [cursor=pointer]:
                - img [ref=e136]
          - generic [ref=e139]:
            - generic [ref=e140]:
              - heading "Location details" [level=3] [ref=e141]
              - paragraph [ref=e142]: Add details so our team can quickly find the exact spot.
            - generic [ref=e143]:
              - generic [ref=e145]:
                - generic [ref=e146]: Subcounty*
                - combobox "Subcounty" [ref=e148]:
                  - generic [ref=e149]: Select Subcounty
                  - img [ref=e150]
              - generic [ref=e152]:
                - text: Landmark (Optional)
                - textbox "Landmark (Optional)" [ref=e153]:
                  - /placeholder: e.g. Near Jamia Mosque, Next to Central Market
              - generic [ref=e154]:
                - img [ref=e156]
                - generic [ref=e158]:
                  - generic [ref=e159]: Tip
                  - generic [ref=e160]: A landmark helps our team find the exact spot faster.
      - generic [ref=e161]:
        - button "Back" [ref=e162]:
          - generic [ref=e163]:
            - img [ref=e164]
            - generic [ref=e166]: Back
        - generic [ref=e167]:
          - button "Next" [disabled]:
            - generic:
              - generic: Next
              - img
  - img "Powered by DIGIT" [ref=e169] [cursor=pointer]
```

# Test source

```ts
  164 |     //
  165 |     // Handles two distinct wizard shapes detected at runtime via DOM:
  166 |     //
  167 |     //   • Flat (Ethiopia): wizard renders a single "Complaint Type" combobox.
  168 |     //     After picking one option the NEXT button enables — no further comboboxes
  169 |     //     appear. The loop below runs exactly once and exits.
  170 |     //
  171 |     //   • Hierarchical (Bomet ke): MDMS has ComplaintHierarchyDefinition with
  172 |     //     CATEGORY → SUB_TYPE levels. The wizard renders only the first combobox
  173 |     //     ("Complaint Type / Select a complaint type") initially; after the user
  174 |     //     picks a Category a second combobox (Sub-Type) slides in. Additional
  175 |     //     nesting levels follow the same pattern. The loop picks the first
  176 |     //     available option at each level until no new combobox appears.
  177 |     //
  178 |     // Safety limit of 8 levels covers every known deployment.
  179 |     await dropdowns.first().waitFor({ state: 'visible', timeout: 15_000 });
  180 |     await onAfterStep?.('Step 1 – initial render');
  181 | 
  182 |     for (let level = 0; level < 8; level++) {
  183 |       const combobox = dropdowns.nth(level);
  184 |       const visible = await combobox.isVisible({ timeout: level === 0 ? 5000 : 3000 }).catch(() => false);
  185 |       if (!visible) break;
  186 | 
  187 |       // On ke (CRS-based digit-ui) ALL hierarchy-level comboboxes render
  188 |       // immediately, but child levels are disabled until the parent is
  189 |       // selected. Wait up to 8 s for the element to become enabled (the
  190 |       // parent selection triggers an MDMS call that may take 2–4 s on ke).
  191 |       // Use expect().toBeEnabled() so Playwright actively polls the enabled
  192 |       // state rather than doing a one-shot check.
  193 |       await expect(combobox).toBeEnabled({ timeout: 8000 }).catch(() => {});
  194 |       const enabled = await combobox.isEnabled().catch(() => false);
  195 |       if (!enabled) {
  196 |         // Still disabled after 8 s — no further interactive levels exist
  197 |         // for this deployment at this point in the hierarchy.
  198 |         break;
  199 |       }
  200 | 
  201 |       // Skip comboboxes that already carry a real value (not a placeholder).
  202 |       // `innerText` on a button combobox includes the placeholder span text.
  203 |       // On ke the shadcn Select renders "Select…" (ellipsis, no space) as the
  204 |       // placeholder; on Ethiopia it renders "Select a complaint type". Match
  205 |       // both: /^Select/i covers "Select…", "Select a …", "Select the level…".
  206 |       const hasPlaceholder = await combobox.evaluate(
  207 |         (el) => /^Select/i.test((el as HTMLElement).innerText.trim()),
  208 |       ).catch(() => true);
  209 |       if (!hasPlaceholder) {
  210 |         // Already filled — move to the next level without interacting.
  211 |         continue;
  212 |       }
  213 | 
  214 |       // The ke CRS complaint-type picker (y2 component) renders a
  215 |       // <ul role="listbox"> populated from MDMS. On slow deployments the
  216 |       // options array is empty at first render; the listbox appears but has
  217 |       // no <li role="option"> children. Retry up to 3 times with increasing
  218 |       // waits so the MDMS response can arrive before we give up.
  219 |       //
  220 |       // Scope the option locator to the currently open listbox so we don't
  221 |       // accidentally match hidden options from a sibling dropdown (ke renders
  222 |       // all hierarchy levels in the DOM simultaneously, each with its own
  223 |       // listbox; an unscoped first() may pick from a closed, invisible one).
  224 |       let option = page.locator(
  225 |         '[role="listbox"][data-state="open"] [role="option"], [role="option"]:visible, .digit-dropdown-item:visible',
  226 |       ).first();
  227 |       let optionVisible = false;
  228 |       for (let attempt = 0; attempt < 3; attempt++) {
  229 |         await combobox.click();
  230 |         // Wait longer on ke (MDMS can take 2-4 s); start shorter for
  231 |         // Ethiopia which is typically faster.
  232 |         const waitMs = 1000 + attempt * 2000;
  233 |         await page.waitForTimeout(waitMs);
  234 |         option = page.locator(
  235 |           '[role="listbox"][data-state="open"] [role="option"], [role="option"]:visible, .digit-dropdown-item:visible',
  236 |         ).first();
  237 |         optionVisible = await option.isVisible({ timeout: 5000 }).catch(() => false);
  238 |         if (optionVisible) break;
  239 |         // Close the empty dropdown before retrying — click again to toggle off.
  240 |         await combobox.click();
  241 |         await page.waitForTimeout(500 + attempt * 500);
  242 |       }
  243 |       if (!optionVisible) break;
  244 |       await option.click();
  245 |       // After selecting a level, wait for the next combobox to become enabled
  246 |       // (ke renders subsequent levels disabled and enables them progressively).
  247 |       await page.waitForTimeout(1500);
  248 |       await onAfterStep?.(`Step 1 – after level-${level} selection`);
  249 |     }
  250 | 
  251 |     await clickNext();
  252 | 
  253 |     // ── Step 2: Pin Complaint Location (optional) ──────────────────
  254 |     await page.waitForTimeout(2500);
  255 |     await onAfterStep?.('Step 2 – Pin Location');
  256 | 
  257 |     const map = page.locator('.leaflet-container').first();
  258 |     const marker = map.locator('.leaflet-marker-icon');
  259 |     const mapNext = page.locator('button:visible').filter({ hasText: /^next$/i }).first();
  260 |     await expect(map, 'pin-location map must mount before its state is asserted').toBeVisible();
  261 |     await expect(
  262 |       marker,
  263 |       'a fresh complaint must use the configured coordinates only as its viewport, not as a selected pin',
> 264 |     ).toHaveCount(0);
      |       ^ Error: a fresh complaint must use the configured coordinates only as its viewport, not as a selected pin
  265 |     await expect(
  266 |       mapNext,
  267 |       'the exact map pin is optional; a citizen must be able to continue without one',
  268 |     ).toBeEnabled();
  269 | 
  270 |     if (exerciseOptionalPinClear) {
  271 |       // Make reverse geocoding deterministic and deliberately slow. The old
  272 |       // component accepted this response after Clear, patched the cleared
  273 |       // GeoLocationsPoint back into formData, and restored the marker.
  274 |       await page.route('https://nominatim.openstreetmap.org/reverse**', async (route) => {
  275 |         await new Promise((resolve) => setTimeout(resolve, 1200));
  276 |         await route.fulfill({
  277 |           status: 200,
  278 |           contentType: 'application/json',
  279 |           body: JSON.stringify({
  280 |             display_name: 'Playwright delayed reverse-geocode result',
  281 |             address: { postcode: '00100' },
  282 |           }),
  283 |         });
  284 |       });
  285 |       // Typing makes the clear control available immediately. Forward search
  286 |       // is irrelevant to this interaction, so keep it deterministic too.
  287 |       await page.route('https://nominatim.openstreetmap.org/search**', (route) =>
  288 |         route.fulfill({ status: 200, contentType: 'application/json', body: '[]' }),
  289 |       );
  290 | 
  291 |       const searchInput = page.locator('input[type="text"]').first();
  292 |       await expect(searchInput).toBeVisible();
  293 |       await searchInput.fill('pin selected only to be cleared');
  294 | 
  295 |       const bounds = await map.boundingBox();
  296 |       expect(bounds, 'Leaflet map must have a measurable click target').not.toBeNull();
  297 |       await map.click({
  298 |         position: {
  299 |           x: Math.max(20, Math.floor(bounds!.width * 0.62)),
  300 |           y: Math.max(20, Math.floor(bounds!.height * 0.58)),
  301 |         },
  302 |       });
  303 |       await expect(marker, 'clicking the map must create one explicit pin').toHaveCount(1);
  304 | 
  305 |       // A reverse geocode is still deliberately in flight. The loading status
  306 |       // must not intercept pointer input: the user can replace the pin and then
  307 |       // clear it without waiting for address enrichment (CCRS#1808).
  308 |       await map.click({
  309 |         position: {
  310 |           x: Math.max(20, Math.floor(bounds!.width * 0.38)),
  311 |           y: Math.max(20, Math.floor(bounds!.height * 0.42)),
  312 |         },
  313 |       });
  314 |       await expect(marker, 'a second real map click must replace the pin while geocoding is in flight').toHaveCount(1);
  315 | 
  316 |       // GeoLocations renders this icon-only control immediately after the
  317 |       // search input. Use a real pointer click so an input-blocking veil makes
  318 |       // this regression test fail instead of being bypassed programmatically.
  319 |       const clearControl = searchInput.locator('xpath=following-sibling::div[1]');
  320 |       await expect(clearControl, 'the map search field must expose its clear control').toHaveCount(1);
  321 |       await clearControl.click();
  322 | 
  323 |       await expect(marker, 'Clear must remove the explicitly selected pin').toHaveCount(0);
  324 |       await expect(mapNext, 'clearing an optional pin must not disable Next').toBeEnabled();
  325 | 
  326 |       // Wait beyond the delayed reverse response. It must be ignored rather
  327 |       // than resurrecting the marker/form value or rewriting session storage.
  328 |       await page.waitForTimeout(1600);
  329 |       await expect(marker, 'a stale reverse-geocode response must not restore a cleared pin').toHaveCount(0);
  330 |       await expect(mapNext).toBeEnabled();
  331 |       const savedMapLocation = await page.evaluate(() =>
  332 |         (window as any).Digit?.SessionStorage?.get?.('PGR_MAP_LOCATION') ?? null,
  333 |       );
  334 |       expect(savedMapLocation, 'Clear must remove the cross-complaint map cache').toBeNull();
  335 |     }
  336 | 
  337 |     await clickNext();
  338 | 
  339 |     if (exerciseOptionalPinClear) {
  340 |       // Re-entering the map step exercises the wizard restore path. The
  341 |       // cleared value must remain cleared after the component remounts.
  342 |       const back = page.locator('button:visible').filter({ hasText: /^BACK$/ }).first();
  343 |       await expect(back).toBeVisible();
  344 |       await back.click();
  345 |       await expect(map).toBeVisible();
  346 |       await expect(marker, 'Back navigation must not restore a cleared/session-cached pin').toHaveCount(0);
  347 |       await expect(mapNext).toBeEnabled();
  348 |       await clickNext();
  349 |     }
  350 | 
  351 |     if (assertPincodeToast) {
  352 |       // No "Pincode not serviceable" toast (CCRS#469 fix verified)
  353 |       const pincodeToast = page.locator(
  354 |         'text=/pincode.*not serv|CS_COMMON_PINCODE_NOT_SERVICABLE/i',
  355 |       );
  356 |       await expect(pincodeToast).toHaveCount(0);
  357 |     }
  358 | 
  359 |     // ── Step 3: Location Details — fill EVERY cascade level to the leaf ──
  360 |     // With no exact pin, every administrative-boundary level is selected
  361 |     // manually. If a caller did keep a pin, its boundary match may prefill
  362 |     // only as deep as the deployment has geometry; this same loop skips those
  363 |     // filled levels and continues to the real leaf.
  364 |     // Loop up to 8 levels (was 3 — Kenya's County→SubCounty→Ward) so any
```