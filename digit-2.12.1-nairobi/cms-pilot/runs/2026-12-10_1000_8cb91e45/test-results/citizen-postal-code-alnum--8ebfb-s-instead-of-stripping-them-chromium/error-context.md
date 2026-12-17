# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: citizen/postal-code-alnum-input.spec.ts >> Citizen v2 postal-code input — alnum/dash regression (PR #1315) >> postal-code field retains alnum + dash characters instead of stripping them
- Location: tests/citizen/postal-code-alnum-input.spec.ts:85:7

# Error details

```
Test timeout of 120000ms exceeded.
```

```
Error: locator.click: Test timeout of 120000ms exceeded.
Call log:
  - waiting for locator('button:visible').filter({ hasText: /^next$/i }).first()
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
    178 × waiting for element to be visible, enabled and stable
        - element is not enabled
      - retrying click action
        - waiting 500ms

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
        - generic [ref=e24]: E2E-Citizen-1796896836959
        - generic [ref=e25]: "732487674"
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
                    - tooltip "Nairobi Expressway, Kilimani location, Kilimani ward, Kilimani division, Westlands, Nairobi, Nairobi County, 74434, Kenya":
                      - generic: Nairobi Expressway, Kilimani location, Kilimani ward, Kilimani division, Westlands, Nairobi, Nairobi County, 74434, Kenya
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
                - textbox "Search here" [ref=e127]: Nairobi Expressway, Kilimani location, Kilimani ward, Kilimani division, Westlands, Nairobi, Nairobi County, 74434, Kenya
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
  1   | /**
  2   |  * Citizen v2 wizard — postal-code input accepts alnum/dash characters.
  3   |  *
  4   |  * Regression guard for a review comment on PR #1315 (CCRS#722 postal-code
  5   |  * consolidation): CreatePGRFlowV2.tsx's Step2Location postal-code `Input`
  6   |  * used to hard-strip every non-digit keystroke (`replace(/\D/g, "")`) and
  7   |  * cap the value at `maxLength={7}`, while the field's validation was wired
  8   |  * to the shared `isPostalCodeValid()`/`getPostalCodeErrorMessage()`
  9   |  * helpers (utils/postalCode.js) — which validate the FULL configured
  10  |  * `CORE_POSTAL_CONFIGS.postalCodePattern`, including alnum shapes like the
  11  |  * UK example documented in local-setup/ansible/inventory/host_vars/_example.yml
  12  |  * (`^[A-Z]{1,2}[0-9R][0-9A-Z]? ?[0-9][A-Z-[CIKMOV]]{2}$`, e.g. "SW1A 1AA")
  13  |  * and dash-suffixed shapes like the US example
  14  |  * (`^[0-9]{5}(-[0-9]{4})?$`, e.g. "12345-6789").
  15  |  *
  16  |  * Before the fix: every letter/dash typed into the field was silently
  17  |  * dropped and the value truncated at 7 characters, so an alnum or
  18  |  * dash-suffixed postal code could never be entered — the field was
  19  |  * permanently unfillable on such a tenant, regardless of what the
  20  |  * validator itself accepted.
  21  |  *
  22  |  * This spec is deployment-pattern-agnostic: it asserts the DOM input
  23  |  * preserves whatever the citizen typed (letters, digits, space, dash)
  24  |  * verbatim, which the fix guarantees unconditionally — independent of
  25  |  * which `postalCodePattern` the current tenant happens to have configured.
  26  |  */
  27  | import { test, expect, type Page } from '../utils/session-test';
  28  | import { citizenOtpLogin } from '../utils/citizen-login';
  29  | import { BASE_URL, ROOT_TENANT, LOCALES } from '../utils/env';
  30  | import { fetchLocalizedMessage } from '../utils/probes';
  31  | 
  32  | test.describe('Citizen v2 postal-code input — alnum/dash regression (PR #1315)', () => {
  33  |   test.slow();
  34  | 
  35  |   /**
  36  |    * Navigate from the wizard's landing step through Step 1 (Complaint
  37  |    * Details) and Step 2 (Pin Location) to Step 3 (Location Details), where
  38  |    * the postal-code input lives. Mirrors the same generic, hierarchy-depth-
  39  |    * agnostic walk used by file-complaint-wizard.spec.ts and
  40  |    * wizard-pin-and-boundary-cascade.spec.ts.
  41  |    */
  42  |   async function reachLocationDetailsStep(page: Page): Promise<void> {
  43  |     const clickNext = async () => {
  44  |       const btn = page.locator('button:visible').filter({ hasText: /^next$/i }).first();
  45  |       await btn.waitFor({ state: 'visible', timeout: 10_000 });
  46  |       await btn.scrollIntoViewIfNeeded();
> 47  |       await btn.click();
      |                 ^ Error: locator.click: Test timeout of 120000ms exceeded.
  48  |       await page.waitForTimeout(2500);
  49  |     };
  50  | 
  51  |     const dropdowns = page.locator(
  52  |       'button[role="combobox"], input.digit-dropdown-employee-select-wrap--elipses',
  53  |     );
  54  | 
  55  |     // ── Step 1: Complaint Details — walk every hierarchy level ──────
  56  |     await dropdowns.first().waitFor({ state: 'visible', timeout: 15_000 });
  57  |     for (let level = 0; level < 8; level++) {
  58  |       const combobox = dropdowns.nth(level);
  59  |       const visible = await combobox
  60  |         .isVisible({ timeout: level === 0 ? 5000 : 3000 })
  61  |         .catch(() => false);
  62  |       if (!visible) break;
  63  |       await expect(combobox).toBeEnabled({ timeout: 8000 }).catch(() => {});
  64  |       if (!(await combobox.isEnabled().catch(() => false))) break;
  65  |       const hasPlaceholder = await combobox
  66  |         .evaluate((el) => /^Select/i.test((el as HTMLElement).innerText.trim()))
  67  |         .catch(() => true);
  68  |       if (!hasPlaceholder) continue;
  69  |       await combobox.click();
  70  |       await page.waitForTimeout(800);
  71  |       const option = page
  72  |         .locator('[role="listbox"][data-state="open"] [role="option"], [role="option"]:visible, .digit-dropdown-item:visible')
  73  |         .first();
  74  |       if (!(await option.isVisible({ timeout: 5000 }).catch(() => false))) break;
  75  |       await option.click();
  76  |       await page.waitForTimeout(1500);
  77  |     }
  78  |     await clickNext();
  79  | 
  80  |     // ── Step 2: optional Pin Location — continue without a pin ──────
  81  |     await page.waitForTimeout(2500);
  82  |     await clickNext();
  83  |   }
  84  | 
  85  |   test('postal-code field retains alnum + dash characters instead of stripping them', {
  86  |     annotation: {
  87  |       type: 'description',
  88  |       description: `Confirms the Step2Location postal-code Input no longer digit-filters keystrokes or caps length at 7 — the fix that landed on PR #1315 after a review comment flagged the field as permanently unfillable on alnum/dash-postal-code tenants.
  89  | 
  90  | Steps:
  91  | 1. OTP-login as the provisioned citizen.
  92  | 2. Navigate to /digit-ui/citizen/pgr/create-complaint/complaint-type and walk Steps 1-2 (complaint type, then continue without the optional pin).
  93  | 3. On Step 3 (Location Details), locate #postal-code and type an alnum probe with a space ("SW1A 1AA", the UK example from _example.yml).
  94  | 4. Assert the input's value is exactly "SW1A 1AA" — not stripped to only its digits ("11").
  95  | 5. Clear and type a dash-suffixed 10-char probe ("12345-6789", the US example from _example.yml).
  96  | 6. Assert the input's value is exactly "12345-6789" — not truncated at 7 chars nor stripped of the dash.
  97  | 
  98  | Catches a regression where the field silently mangles input before the shared isPostalCodeValid()/getPostalCodeErrorMessage() validators ever see it.`,
  99  |     },
  100 |     tag: ['@area:pgr', '@ccrs:722', '@kind:regression', '@layer:ui', '@persona:citizen', '@pr:1315'] }, async ({ page }) => {
  101 |     test.setTimeout(120_000);
  102 | 
  103 |     await citizenOtpLogin(page);
  104 | 
  105 |     await page.goto(`${BASE_URL}/digit-ui/citizen/pgr/create-complaint/complaint-type`, {
  106 |       waitUntil: 'domcontentloaded',
  107 |       timeout: 30_000,
  108 |     });
  109 |     await page.waitForTimeout(5000);
  110 | 
  111 |     await reachLocationDetailsStep(page);
  112 | 
  113 |     const postalInput = page.locator('#postal-code');
  114 |     await expect(postalInput).toBeVisible({ timeout: 15_000 });
  115 | 
  116 |     // UK-style probe: letters + digits + a space. Pre-fix, every non-digit
  117 |     // keystroke was stripped (replace(/\D/g, "")), so this would have
  118 |     // collapsed to "11".
  119 |     const ukProbe = 'SW1A 1AA';
  120 |     await postalInput.click();
  121 |     await postalInput.fill('');
  122 |     await postalInput.pressSequentially(ukProbe, { delay: 50 });
  123 |     await expect(postalInput).toHaveValue(ukProbe);
  124 | 
  125 |     // US-style probe: 10 characters including a dash. Pre-fix, maxLength={7}
  126 |     // would have truncated this and the dash would have been stripped.
  127 |     const usProbe = '12345-6789';
  128 |     await postalInput.fill('');
  129 |     await postalInput.pressSequentially(usProbe, { delay: 50 });
  130 |     await expect(postalInput).toHaveValue(usProbe);
  131 |   });
  132 | 
  133 |   test('invalid postal code renders the error the tenant\'s own pattern implies', {
  134 |     annotation: {
  135 |       type: 'description',
  136 |       description: `Proves the actual #722 deliverable end-to-end on ANY deployment: the visible error is the one utils/postalCode.js's own contract selects for this tenant's configured postalCodePattern, rendered through the real i18next pipeline.
  137 | 
  138 | The app has two branches and this exercises whichever one applies here:
  139 |   • plain ^[0-9]{N}$ pattern -> CS_COMPLAINT_POSTALCODE_INVALID_ERROR_LEN with a {{length}} interpolation (the only interpolated key in rainmaker-pgr).
  140 |   • anything else (India's ^[1-9][0-9]{5}$, MZ's dash shape, UK alnum) -> CS_COMPLAINT_POSTALCODE_INVALID_ERROR_GENERIC, no count.
  141 | 
  142 | Steps:
  143 | 1. OTP-login as the provisioned citizen and walk to Step 3 (Location Details).
  144 | 2. Read the tenant's effective postalCodePattern from the page (same resolution order as utils/postalCode.js).
  145 | 3. Derive the app's own branch from it, and derive an invalid probe value the pattern is guaranteed to reject.
  146 | 4. Ask the localization service whether the branch's key is seeded here, so the expected copy is the seeded translation where there is one and the code's English fallback where there is not.
  147 | 5. Type the probe and assert that exact copy is visible, and that no raw CS_COMPLAINT_POSTALCODE_* key leaked to the citizen.
```