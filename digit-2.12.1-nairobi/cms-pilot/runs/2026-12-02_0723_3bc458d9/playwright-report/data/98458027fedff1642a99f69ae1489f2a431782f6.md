# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: citizen/wizard-pin-and-boundary-cascade.spec.ts >> 06-citizen-pin-and-cascade — PR #74 regression >> pin step + locality cascade no longer trap the citizen
- Location: tests/citizen/wizard-pin-and-boundary-cascade.spec.ts:28:7

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('.leaflet-container').first().locator('.leaflet-marker-icon')
Expected: 0
Received: 1
Timeout:  15000ms

Call log:
  - Expect "toHaveCount" with timeout 15000ms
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
  30  |       type: 'description',
  31  |       description: `Catches the two pre-fix traps in the citizen wizard. CCRS#469: picking a pin would leak its reverse-geocoded pincode onto formData.postalCode, and stale validation would re-fire on step advance ("Pincode not serviceable"). CCRS#477: the cascade rendered every level immediately, so a citizen could pick a Ward without picking County → Sub-County. Every level still renders from the start, but picking the deepest level fills the levels above it from the boundary tree, and the pincode toast is gone.
  32  | 
  33  | Steps:
  34  | 1. test.slow(); setTimeout 180s.
  35  | 2. Attach pageerror listener (only catches uncaught throws — bundle has noisy console.error from PropTypes etc).
  36  | 3. citizenOtpLogin (provisioned citizen); assert Citizen.token persisted.
  37  | 4. Navigate to /pgr/create-complaint/complaint-type, wait 6s for hydration.
  38  | 5. Step 1: open type dropdown → pick first item; if a subtype dropdown appears, pick its first item too. NEXT.
  39  | 6. Step 2: Pin Location — assert the optional map starts with no marker and NEXT is enabled.
  40  | 7. Assert no "pincode not serviceable" toast appeared after step 2.
  41  | 8. Step 3 Location Details (cascade): assert more than 1 cascade dropdown initially — every level renders from the start.
  42  | 9. Pick the deepest level first; assert every level above it now shows a value (its own ancestors).
  43  | 10. Assert pageErrors === [].
  44  | 
  45  | The cascade dropdowns use button[role="combobox"] on modern digit-ui (Ethiopia) or
  46  | input[class*="select-wrap--elipses"] on older builds — the locator covers both.
  47  | The dropdowns are scoped to the cascade's own .pgr-boundary-cascade container, so the complaint-type dropdowns on the (hidden, still mounted) first step don't count. The total depth is NOT pinned — it varies by tenant boundary tree (2 levels on some deployments, 4 on mz.maputo) — only "every level from the start, and a deep pick fills its ancestors" is asserted.`,
  48  |     },
  49  |     tag: ['@area:pgr', '@ccrs:74', '@kind:regression', '@layer:ui', '@persona:citizen', '@pr:74'] }, async ({ page }) => {
  50  |     test.setTimeout(180_000);
  51  | 
  52  |     // We watch for *uncaught* JS errors only. The bundle produces a long
  53  |     // trail of pre-existing PropTypes / list-key / clip-path warnings via
  54  |     // console.error that have nothing to do with this PR — assert on
  55  |     // pageerror instead so our signal isn't drowned in noise.
  56  |     const pageErrors: string[] = [];
  57  |     page.on('pageerror', (err) => pageErrors.push(err.message));
  58  | 
  59  |     // Use the provisioned citizen (citizen-fixture.json, mobile 744928150)
  60  |     // so login succeeds on every deployment without re-registering.
  61  |     await citizenOtpLogin(page);
  62  |     const token = await page.evaluate(() => sessionStorage.getItem('Citizen.token'));
  63  |     expect(token, 'OTP login should persist Citizen.token').toBeTruthy();
  64  | 
  65  |     await page.goto(`${BASE_URL}/digit-ui/citizen/pgr/create-complaint/complaint-type`, {
  66  |       waitUntil: 'domcontentloaded',
  67  |       timeout: 30_000,
  68  |     });
  69  |     await page.waitForTimeout(6000);
  70  | 
  71  |     const clickNext = async () => {
  72  |       const btn = page.locator('button:visible').filter({ hasText: /^next$/i }).first();
  73  |       await btn.waitFor({ state: 'visible', timeout: 10_000 });
  74  |       await btn.scrollIntoViewIfNeeded();
  75  |       await btn.click();
  76  |       await page.waitForTimeout(2500);
  77  |     };
  78  | 
  79  |     // Cross-build dropdown locator: modern digit-ui (Ethiopia) uses
  80  |     // button[role="combobox"]; older builds used input.digit-dropdown-*.
  81  |     const dropdowns = page.locator(
  82  |       'button[role="combobox"], input.digit-dropdown-employee-select-wrap--elipses',
  83  |     );
  84  |     // Cascade-specific: matches both modern button comboboxes and older inputs,
  85  |     // inside the cascade only (earlier steps stay mounted while hidden).
  86  |     const cascadeDropdowns = page
  87  |       .locator('.pgr-boundary-cascade')
  88  |       .locator('button[role="combobox"], input[class*="select-wrap--elipses"]');
  89  |     // ── Step 1: Complaint Details — walk EVERY hierarchy level ──────
  90  |     // The complaint-type hierarchy depth is tenant-defined (MDMS
  91  |     // RAINMAKER-PGR.ComplaintHierarchyDefinition): 2 levels on mz.maputo
  92  |     // (CATEGORY → SUB_TYPE) but 4 on ke (AUTHORITY_TYPE → MAIN_CATEGORY →
  93  |     // SECTOR → SUB_TYPE). EVERY level with options is mandatory, so NEXT
  94  |     // stays disabled until the deepest one is picked. Assuming a fixed
  95  |     // Type+Subtype pair left SECTOR/SUB_TYPE unset on ke and the test hung
  96  |     // on a permanently-disabled NEXT. Walk until no enabled, unset level
  97  |     // remains; safety limit of 8 covers every known deployment.
  98  |     await dropdowns.first().waitFor({ state: 'visible', timeout: 15_000 });
  99  |     for (let level = 0; level < 8; level++) {
  100 |       const combobox = dropdowns.nth(level);
  101 |       const visible = await combobox
  102 |         .isVisible({ timeout: level === 0 ? 5000 : 3000 })
  103 |         .catch(() => false);
  104 |       if (!visible) break;
  105 |       // Child levels render disabled until the parent's MDMS lookup lands.
  106 |       await expect(combobox).toBeEnabled({ timeout: 8000 }).catch(() => {});
  107 |       if (!(await combobox.isEnabled().catch(() => false))) break;
  108 |       // Skip any level the app already auto-filled.
  109 |       const hasPlaceholder = await combobox
  110 |         .evaluate((el) => /^Select/i.test((el as HTMLElement).innerText.trim()))
  111 |         .catch(() => true);
  112 |       if (!hasPlaceholder) continue;
  113 |       await combobox.click();
  114 |       await page.waitForTimeout(800);
  115 |       const option = page
  116 |         .locator('[role="listbox"][data-state="open"] [role="option"], [role="option"]:visible, .digit-dropdown-item:visible')
  117 |         .first();
  118 |       if (!(await option.isVisible({ timeout: 5000 }).catch(() => false))) break;
  119 |       await option.click();
  120 |       await page.waitForTimeout(1500);
  121 |     }
  122 |     await clickNext();
  123 | 
  124 |     // ── Step 2: optional Pin Location — continue without a pin. ─────
  125 |     // The configured centre is only a viewport. It must not create a marker,
  126 |     // reverse-geocoded postal code, or mandatory-value gate.
  127 |     await page.waitForTimeout(2500);
  128 |     const map = page.locator('.leaflet-container').first();
  129 |     await expect(map).toBeVisible();
> 130 |     await expect(map.locator('.leaflet-marker-icon')).toHaveCount(0);
      |                                                       ^ Error: expect(locator).toHaveCount(expected) failed
  131 |     await expect(page.locator('button:visible').filter({ hasText: /^next$/i }).first()).toBeEnabled();
  132 |     await clickNext();
  133 | 
  134 |     // ── Assert no pincode toast appeared after pin step ──────────────
  135 |     const pincodeToast = page.locator('text=/pincode.*not serv|CS_COMMON_PINCODE_NOT_SERVICABLE/i');
  136 |     await expect(pincodeToast).toHaveCount(0);
  137 | 
  138 |     // ── Step 3: Location Details (boundary cascade) ──────────────────
  139 |     // Every level renders from the start so a citizen can search for their
  140 |     // ward directly. What CCRS#477 needs is that a ward never stands without
  141 |     // its own County → Sub-County: picking the deepest level fills them.
  142 |     await page.waitForTimeout(3000);
  143 | 
  144 |     const initialCount = await cascadeDropdowns.count();
  145 |     expect(
  146 |       initialCount,
  147 |       `Expected every cascade level to render from the start; got ${initialCount}.`,
  148 |     ).toBeGreaterThan(1);
  149 | 
  150 |     // Pick the deepest level that lists from the start. On a very large tree
  151 |     // (Maputo's quarteirões) the lowest level waits, disabled, for its parent.
  152 |     let deepestIndex = initialCount - 1;
  153 |     while (deepestIndex > 0 && !(await cascadeDropdowns.nth(deepestIndex).isEnabled())) deepestIndex--;
  154 |     const deepest = cascadeDropdowns.nth(deepestIndex);
  155 |     await expect(deepest).toBeEnabled({ timeout: 6000 });
  156 |     await deepest.click();
  157 |     await page.waitForTimeout(800);
  158 |     await page.locator('[role="listbox"][data-state="open"] [role="option"], [role="option"]:visible, .digit-dropdown-item:visible').first().click();
  159 |     await page.waitForTimeout(1500);
  160 | 
  161 |     // Every level above it now holds that place's own ancestors. Use /^Select/i
  162 |     // (no trailing space) to also match "Select…" (ke shadcn placeholder).
  163 |     for (let i = 0; i < deepestIndex; i++) {
  164 |       const text = await cascadeDropdowns.nth(i).evaluate((el) => (el as HTMLElement).innerText.trim());
  165 |       expect(text, `Cascade level ${i + 1} should be filled by the deepest pick`).not.toMatch(/^Select/i);
  166 |     }
  167 | 
  168 |     expect(pageErrors, 'no uncaught errors during the wizard').toEqual([]);
  169 |   });
  170 | });
  171 | 
```