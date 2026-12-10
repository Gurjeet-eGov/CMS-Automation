# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: specs/pgr-postal-code.spec.ts >> PGR Postal Code Validation (#478) >> postal code field is not required — form proceeds without it
- Location: tests/specs/pgr-postal-code.spec.ts:213:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('input[name="postalCode"]')
Expected: visible
Timeout: 30000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 30000ms
  - waiting for locator('input[name="postalCode"]')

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
        - generic "Test user" [ref=e17]: Hello, County Chief Officer
      - generic [ref=e19]:
        - img [ref=e20]
        - text: 10 Dec 2026, 10:54 AM
      - button "English" [ref=e25] [cursor=pointer]:
        - text: English
        - img [ref=e26]
      - button "T" [ref=e30] [cursor=pointer]:
        - generic [ref=e31]: T
        - img [ref=e32]
  - generic [ref=e35]:
    - img [ref=e39] [cursor=pointer]
    - img [ref=e45] [cursor=pointer]
    - img [ref=e50] [cursor=pointer]
    - img [ref=e56] [cursor=pointer]
  - generic [ref=e62]:
    - list [ref=e63]:
      - listitem [ref=e64]:
        - link "Home" [ref=e65] [cursor=pointer]:
          - /url: /digit-ui/employee
        - generic [ref=e66]: /
      - listitem [ref=e67]:
        - generic [ref=e68]: Create Complaint
    - generic [ref=e70]:
      - generic [ref=e71]:
        - banner [ref=e72]: Complainant Details
        - generic [ref=e74]:
          - banner [ref=e75]:
            - generic [ref=e77]: Received Channel
          - radiogroup "Received Channel" [ref=e80]:
            - radio "In Person" [checked] [ref=e81] [cursor=pointer]:
              - generic [ref=e82]:
                - img [ref=e83]
                - generic [ref=e86]: In Person
              - img [ref=e87]
            - radio "Email" [ref=e90] [cursor=pointer]:
              - generic [ref=e91]:
                - img [ref=e92]
                - generic [ref=e95]: Email
              - img [ref=e96]
            - radio "Letter" [ref=e98] [cursor=pointer]:
              - generic [ref=e99]:
                - img [ref=e100]
                - generic [ref=e104]: Letter
              - img [ref=e105]
            - radio "Green Line" [ref=e107] [cursor=pointer]:
              - generic [ref=e108]:
                - img [ref=e109]
                - generic [ref=e111]: Green Line
              - img [ref=e112]
        - generic [ref=e115]:
          - banner [ref=e116]:
            - generic [ref=e117]:
              - generic [ref=e118]: Complainant Phone No.
              - generic [ref=e119]: "*"
          - generic [ref=e125]:
            - button "+254"
            - textbox "Complainant Phone No." [ref=e126]:
              - /placeholder: ""
        - generic [ref=e128]:
          - banner [ref=e129]:
            - generic [ref=e130]:
              - generic [ref=e131]: Complainant Name
              - generic [ref=e132]: "*"
          - textbox "Complainant Name" [ref=e136]:
            - /placeholder: ""
        - generic [ref=e138]:
          - banner [ref=e139]:
            - generic [ref=e141]: Address (Optional)
          - textbox "Address (Optional)" [ref=e145]:
            - /placeholder: ""
        - separator [ref=e146]
        - banner [ref=e147]: Complaint Details
        - generic [ref=e149]:
          - banner [ref=e150]:
            - generic [ref=e151]:
              - generic [ref=e152]: Complaint Type
              - generic [ref=e153]: "*"
          - generic [ref=e155]:
            - generic [ref=e156]:
              - generic [ref=e157]: Complaint Type*
              - combobox "Complaint Type" [ref=e159]:
                - generic [ref=e160]: Select Complaint Type
                - img [ref=e161]
            - generic [ref=e163]:
              - text: Complaint Sub-Type
              - combobox "Complaint Sub-Type" [disabled] [ref=e165]:
                - generic [ref=e166]: Select the level above first
                - img [ref=e167]
        - separator [ref=e169]
        - banner [ref=e170]: Location Details
        - generic [ref=e172]:
          - banner [ref=e173]:
            - generic [ref=e175]: Pin Location (Optional)
          - generic [ref=e177]:
            - heading "Click and hold to drop the pin to complaint location. If you are not able to pin the location you can skip the continue for next step." [level=2] [ref=e178]
            - generic [ref=e180]:
              - generic [ref=e181]:
                - generic:
                  - generic [ref=e183]:
                    - generic:
                      - region "Map"
                  - generic:
                    - img
                  - button [ref=e200] [cursor=pointer]:
                    - img [ref=e201]
                  - generic:
                    - tooltip "Nairobi Expressway, Kilimani location, Kilimani ward, Kilimani division, Westlands, Nairobi, Nairobi County, 74434, Kenya":
                      - generic: Nairobi Expressway, Kilimani location, Kilimani ward, Kilimani division, Westlands, Nairobi, Nairobi County, 74434, Kenya
                - generic [ref=e205]:
                  - link "Leaflet" [ref=e206] [cursor=pointer]:
                    - /url: https://leafletjs.com
                    - img [ref=e207]
                    - text: Leaflet
                  - text: "|"
                  - link "OpenFreeMap" [ref=e211] [cursor=pointer]:
                    - /url: https://openfreemap.org
                  - link "© OpenMapTiles" [ref=e212] [cursor=pointer]:
                    - /url: https://www.openmaptiles.org/
                  - text: Data from
                  - link "OpenStreetMap" [ref=e213] [cursor=pointer]:
                    - /url: https://www.openstreetmap.org/copyright
              - generic [ref=e215]:
                - img [ref=e217] [cursor=pointer]
                - textbox "Search here" [ref=e219]: Nairobi Expressway, Kilimani location, Kilimani ward, Kilimani division, Westlands, Nairobi, Nairobi County, 74434, Kenya
                - img [ref=e221] [cursor=pointer]
              - generic "Select area" [ref=e223] [cursor=pointer]:
                - img [ref=e224]
              - generic "Use my current location" [ref=e227] [cursor=pointer]:
                - img [ref=e228]
        - generic [ref=e231]:
          - banner [ref=e232]:
            - generic [ref=e233]:
              - generic [ref=e234]: Complaint Location
              - generic [ref=e235]: "*"
          - generic [ref=e238]:
            - generic [ref=e239]: Subcounty*
            - combobox "Subcounty" [ref=e241]:
              - generic [ref=e242]: Select Subcounty
              - img [ref=e243]
        - generic [ref=e246]:
          - banner [ref=e247]:
            - generic [ref=e249]: Landmark (Optional)
          - textbox "Landmark (Optional)" [ref=e252]:
            - /placeholder: ""
        - separator [ref=e253]
        - banner [ref=e254]: Additional Details
        - generic [ref=e256]:
          - banner [ref=e257]:
            - generic [ref=e258]:
              - generic [ref=e259]: Description
              - generic [ref=e260]: "*"
          - textbox "Description" [ref=e263]:
            - /placeholder: ""
        - generic [ref=e265]:
          - banner [ref=e266]:
            - generic [ref=e268]: Upload complaint photos (Optional)
          - generic [ref=e271]:
            - button
            - 'button "Drag and drop files here or Choose files Accepted formats: JPG, PNG, PDF, DOC, DOCX, XLS, XLSX, MP4, MOV, AVI, MKV (max 5 MB per file)" [ref=e272] [cursor=pointer]':
              - img [ref=e274]
              - generic [ref=e277]: Drag and drop files here or
              - generic [ref=e278]: Choose files
              - paragraph [ref=e279]: "Accepted formats: JPG, PNG, PDF, DOC, DOCX, XLS, XLSX, MP4, MOV, AVI, MKV (max 5 MB per file)"
        - generic [ref=e281]:
          - banner
          - generic [ref=e284]:
            - generic [ref=e285]:
              - checkbox "Keep details confidential."
              - img [ref=e287] [cursor=pointer]
            - generic [ref=e290]: Keep details confidential.
      - generic [ref=e291]:
        - button "SUBMIT" [disabled]:
          - generic:
            - heading "SUBMIT" [level=2]
```

# Test source

```ts
  96  |  */
  97  | async function resolvePostalErrorText(page: Page): Promise<string> {
  98  |   const len = postalDigitLength(POSTAL_CODE_PATTERN);
  99  |   const key = len
  100 |     ? 'CS_COMPLAINT_POSTALCODE_INVALID_ERROR_LEN'
  101 |     : 'CS_COMPLAINT_POSTALCODE_INVALID_ERROR_GENERIC';
  102 |   const fallback = len
  103 |     ? `Please enter a valid ${len}-digit postal code`
  104 |     : 'Please enter a valid postal code';
  105 | 
  106 |   // The locale the employee SPA booted with — the same one t() reads. LOCALES[0]
  107 |   // (profile-discovered) is the floor for the case where the key is absent.
  108 |   const locale =
  109 |     (await page.evaluate(() => localStorage.getItem('Employee.locale')).catch(() => null)) ||
  110 |     LOCALES[0];
  111 | 
  112 |   // Search the root tenant first (localization is seeded state-wide), then the
  113 |   // city tenant for deployments that scope messages per city.
  114 |   for (const tenantId of Array.from(new Set([ROOT_TENANT, TENANT]))) {
  115 |     try {
  116 |       const url =
  117 |         `${BASE_URL}/localization/messages/v1/_search` +
  118 |         `?locale=${encodeURIComponent(locale)}&tenantId=${encodeURIComponent(tenantId)}` +
  119 |         `&module=rainmaker-pgr`;
  120 |       const res = await fetch(url, {
  121 |         method: 'POST',
  122 |         headers: { 'Content-Type': 'application/json' },
  123 |         body: JSON.stringify({ RequestInfo: { apiId: 'Rainmaker' } }),
  124 |       });
  125 |       if (!res.ok) continue;
  126 |       const body = (await res.json()) as { messages?: { code?: string; message?: string }[] };
  127 |       const hit = (body.messages || []).find(
  128 |         (m) => m.code === key && (m.message || '').trim(),
  129 |       );
  130 |       if (hit) {
  131 |         // Same {{length}} interpolation i18next performs for the LEN key.
  132 |         return (hit.message as string).trim().replace(/\{\{\s*length\s*\}\}/g, len ?? '');
  133 |       }
  134 |     } catch {
  135 |       // Try the next tenant; an unreachable localization service falls through
  136 |       // to the English fallback, which is what getPostalCodeErrorMessage
  137 |       // renders when the key can't resolve.
  138 |     }
  139 |   }
  140 |   return fallback;
  141 | }
  142 | 
  143 | /**
  144 |  * The postal field's OWN container — the nearest `*-label-field-pair` ancestor of
  145 |  * the input (`digit-label-field-pair` on the redesigned build, `label-field-pair`
  146 |  * on the legacy react-components build).
  147 |  *
  148 |  * Every assertion below is scoped to this so it cannot be satisfied by
  149 |  * absence-everywhere: a create-complaint form that renders no errors at all would
  150 |  * still fail the rejection cases, and the acceptance case measures THIS field
  151 |  * rather than the page.
  152 |  */
  153 | function postalFieldContainer(page: Page) {
  154 |   return page.locator('xpath=//input[@name="postalCode"]/ancestor::*[contains(@class,"label-field-pair")][1]');
  155 | }
  156 | 
  157 | /**
  158 |  * The postal validation error, scoped to the postal field.
  159 |  *
  160 |  * Two shapes, because the two UI builds place it differently:
  161 |  *  - redesigned (digit-ui-components): `div.digit-error-message` INSIDE the pair.
  162 |  *  - legacy (react-components FormComposerV2): `h2.card-label-error` rendered as
  163 |  *    the pair's immediate next sibling.
  164 |  */
  165 | function postalErrorLocator(page: Page, message: string) {
  166 |   const inside = postalFieldContainer(page).getByText(message, { exact: false });
  167 |   const sibling = page
  168 |     .locator(
  169 |       'xpath=//input[@name="postalCode"]/ancestor::*[contains(@class,"label-field-pair")][1]' +
  170 |         '/following-sibling::*[1][contains(@class,"card-label-error")]',
  171 |     )
  172 |     .filter({ hasText: message });
  173 |   return inside.or(sibling);
  174 | }
  175 | 
  176 | /**
  177 |  * Run the form's validation pass.
  178 |  *
  179 |  * The redesigned create-complaint form keeps Submit `disabled` until EVERY
  180 |  * `isMandatory` populator has a value (createComplaintForm.js submitDisabled →
  181 |  * FormComposerV2 isDisabled → SubmitBar `<button disabled>`), so clicking it is
  182 |  * impossible from a postal-only test — that is why these cases used to skip.
  183 |  * The button is not what validates, though: react-hook-form 6 defaults to
  184 |  * `mode: "onSubmit"` and validates on the form's SUBMIT EVENT. `requestSubmit()`
  185 |  * fires exactly that event and exercises the identical validation pass, with no
  186 |  * dependence on the button's enabled state.
  187 |  */
  188 | async function submitForm(page: Page): Promise<void> {
  189 |   await page.locator('form').first().evaluate((f: HTMLFormElement) => f.requestSubmit());
  190 | }
  191 | 
  192 | /** Log in, open the create-complaint form, and return its postal input. */
  193 | async function openCreateComplaint(page: Page) {
  194 |   await page.goto(CREATE_URL, { waitUntil: 'domcontentloaded', timeout: 30_000 });
  195 |   const postalInput = page.locator('input[name="postalCode"]');
> 196 |   await expect(postalInput).toBeVisible({ timeout: 30_000 });
      |                             ^ Error: expect(locator).toBeVisible() failed
  197 |   // The field's container must resolve, or every scoped assertion below would be
  198 |   // vacuously satisfied by a dead locator.
  199 |   await expect(postalFieldContainer(page)).toHaveCount(1);
  200 |   return postalInput;
  201 | }
  202 | 
  203 | test.describe('PGR Postal Code Validation (#478)', () => {
  204 |   test.beforeEach(async ({ page }) => {
  205 |     // loginEmployeeBrowser probes CITY→ROOT for whichever tenant accepts the
  206 |     // credentials: a real city employee (EMP001 on mz.maputo) authenticates at
  207 |     // the CITY tenant, ADMIN at the ROOT tenant. It injects the token into the
  208 |     // Employee.* sessionStorage keys and lands on /employee.
  209 |     const tok = await loginEmployeeBrowser(page, CITY_ADMIN_USER, CITY_ADMIN_PASS);
  210 |     expect(tok, `city admin ${CITY_ADMIN_USER} must authenticate (tried CITY + ROOT tenants)`).toBeTruthy();
  211 |   });
  212 | 
  213 |   test('postal code field is not required — form proceeds without it', {
  214 |     annotation: {
  215 |       type: 'description',
  216 |       description: `Confirms the employee Create Complaint form treats postal code as optional (CCRS#478). Many Kenyan addresses don't have a postal code at all, so making it required would block legitimate complaints; the form must let an employee leave it blank.
  217 | 
  218 | Steps:
  219 | 1. Log in via API as the city admin and seed the page session.
  220 | 2. Navigate to /digit-ui/employee/pgr/create-complaint and wait for hydration.
  221 | 3. Locate input[name="postalCode"] and clear it.
  222 | 4. Read the input's required attribute; assert it is null (not required).
  223 | 
  224 | Catches a regression where the field is incorrectly marked required, blocking complaints with no postal code.`,
  225 |     },
  226 |     tag: ['@area:pgr', '@ccrs:478', '@kind:regression', '@layer:ui', '@persona:cross'] }, async ({ page }) => {
  227 |     const postalInput = await openCreateComplaint(page);
  228 | 
  229 |     // Leave postal code empty — it should be optional
  230 |     // Fill only the postal code section and check no required-error appears
  231 |     // Clear the field to be sure
  232 |     await postalInput.click();
  233 |     await postalInput.fill('');
  234 | 
  235 |     // The field should NOT have a required attribute
  236 |     const required = await postalInput.getAttribute('required');
  237 |     expect(required).toBeNull();
  238 |   });
  239 | 
  240 |   test('valid postal code (deployment format) is accepted', {
  241 |     annotation: {
  242 |       type: 'description',
  243 |       description: `Positive case for CCRS#478: a well-formed postal code for this deployment (POSTAL_CODE_VALID — e.g. Kenya "00100" or Mozambique "0101-03") must NOT trigger a validation error. Pairs with the rejection cases to ensure the regex is correct in both directions.
  244 | 
  245 | This case used to be VACUOUS twice over: it asserted count 0 of a raw localization key that is never in the DOM (the UI renders t(key)), and it only blurred the field — react-hook-form validates on the SUBMIT event, so nothing had validated when the count was taken. Both defects are removed by (a) asserting on the localization-resolved message, scoped to the postal field's own container, and (b) proving the locator is live before trusting its absence: submit an invalid code first, watch the error appear, then correct the value and watch it clear.
  246 | 
  247 | Steps:
  248 | 1. Log in via API as the city admin.
  249 | 2. Navigate to /digit-ui/employee/pgr/create-complaint and wait for hydration.
  250 | 3. Resolve the expected error text from /localization/messages/v1/_search (module rainmaker-pgr, the SPA's own locale), falling back to the English getPostalCodeErrorMessage() text when unseeded.
  251 | 4. Fill an invalid code, dispatch form.requestSubmit(), assert the scoped postal error IS visible — this proves the assertion locator can match.
  252 | 5. Fill POSTAL_CODE_VALID verbatim, dispatch form.requestSubmit(), assert the scoped postal error clears (count = 0).
  253 | 
  254 | Catches a regression where the validator over-restricts and rejects valid codes.`,
  255 |     },
  256 |     tag: ['@area:pgr', '@ccrs:478', '@kind:regression', '@layer:ui', '@persona:cross'] }, async ({ page }) => {
  257 |     const postalInput = await openCreateComplaint(page);
  258 |     const expectedError = await resolvePostalErrorText(page);
  259 |     const postalError = postalErrorLocator(page, expectedError);
  260 | 
  261 |     // Arm the assertion: drive the field into the rejected state first, so the
  262 |     // count-0 below is a MEASURED transition rather than an absence that would
  263 |     // hold even with the postal validator ripped out.
  264 |     await postalInput.fill(INVALID_POSTAL_LONG);
  265 |     await submitForm(page);
  266 |     await expect(
  267 |       postalError.first(),
  268 |       `postal error "${expectedError}" must render for the rejected sample ${INVALID_POSTAL_LONG} — ` +
  269 |         'without it the count-0 assertion below would be vacuous',
  270 |     ).toBeVisible({ timeout: 15_000 });
  271 | 
  272 |     // Now the deployment's own valid sample must clear it. react-hook-form
  273 |     // re-validates on change after the first submit, and the second submit
  274 |     // forces the full pass regardless.
  275 |     await postalInput.fill(VALID_POSTAL);
  276 |     await submitForm(page);
  277 |     await expect(
  278 |       postalError,
  279 |       `valid postal code ${VALID_POSTAL} (pattern ${POSTAL_CODE_PATTERN}) must not raise a postal error`,
  280 |     ).toHaveCount(0);
  281 |   });
  282 | 
  283 |   test('postal error shows in real time while typing, without submit', {
  284 |     annotation: {
  285 |       type: 'description',
  286 |       description: `Real-time validation regression guard (PR #1315 follow-up): the postal error must appear AS THE USER TYPES an invalid value and clear the moment the value becomes valid — with NO submit dispatched at any point. react-hook-form 6 runs in its default mode:"onSubmit", so the field's own validate rule is submit-only; createComplaintForm.js's onFormValueChange re-checks isPostalCodeValid() on every keystroke and drives the error through the same guarded setError/clearErrors pattern the mobile field uses.
  287 | 
  288 | Steps:
  289 | 1. Log in via API as the city admin and open /digit-ui/employee/pgr/create-complaint.
  290 | 2. Resolve the expected error text (same dynamic, length-aware message as the citizen flows).
  291 | 3. Type an invalid sample into input[name="postalCode"] — do NOT submit.
  292 | 4. Assert the scoped, localized error is visible (and that the browser's native validation bubble is not the mechanism: the input must carry no pattern attribute).
  293 | 5. Replace the value with POSTAL_CODE_VALID — still no submit — and assert the error clears.
  294 | 6. Clear the field entirely and assert it stays error-free (optional field).
  295 | 
  296 | Catches: the field silently reverting to submit-only validation, the native pattern attribute sneaking back onto the input (browser bubble instead of the localized message), and an error that fails to clear once corrected.`,
```