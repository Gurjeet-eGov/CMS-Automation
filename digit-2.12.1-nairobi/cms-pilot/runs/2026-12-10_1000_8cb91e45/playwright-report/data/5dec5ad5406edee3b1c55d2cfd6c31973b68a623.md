# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: citizen/pgr-home-layout-and-scroll.spec.ts >> citizen PGR regression — shipped fixes >> #422 — navigating into Create New Complaint lands at top of page
- Location: tests/citizen/pgr-home-layout-and-scroll.spec.ts:73:7

# Error details

```
Error: expect(received).toBeGreaterThan(expected)

Expected: > 100
Received:   4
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
      - img "Citizen Complaint Resolution System" [ref=e52]
      - generic [ref=e53]:
        - heading "Citizen Complaint Resolution System" [level=2] [ref=e54]
        - list [ref=e55]:
          - listitem [ref=e56]:
            - link "File a Complaint" [ref=e57] [cursor=pointer]:
              - /url: /digit-ui/citizen/pgr/create-complaint/complaint-type
              - generic [ref=e58]:
                - generic [ref=e59]: File a Complaint
                - img [ref=e60]
          - listitem [ref=e62]:
            - link "My Complaints" [ref=e63] [cursor=pointer]:
              - /url: /digit-ui/citizen/pgr/complaints
              - generic [ref=e64]:
                - generic [ref=e65]: My Complaints
                - img [ref=e66]
  - img "Powered by DIGIT" [ref=e69] [cursor=pointer]
```

# Test source

```ts
  4   |  *
  5   |  * - #421 — landing page ServicesSection top padding must equal side padding.
  6   |  * - #422 — navigating into Create New Complaint must not leave the user
  7   |  *          scrolled to the middle of the page (the old `history.listen`
  8   |  *          handler leaked across renders and fired before mount).
  9   |  * - #441 — rating submit without any "What was good?" checkbox must not
  10  |  *          crash the UI. Exercised end-to-end: the seed-plan helpers
  11  |  *          (tests/utils/seed.ts) file a complaint as the provisioned citizen
  12  |  *          and drive it to RESOLVED, so the throwaway complaint this test
  13  |  *          submits a rating for is created per run and owned by us.
  14  |  */
  15  | import { test, expect } from '../utils/session-test';
  16  | import { citizenOtpLogin } from '../utils/citizen-login';
  17  | import { seedComplaintAsCitizen, driveToPendingAtLme, driveToResolved } from '../utils/seed';
  18  | import { BASE_URL } from '../utils/env';
  19  | 
  20  | test.describe('citizen PGR regression — shipped fixes', () => {
  21  |   test('#421 — landing ServicesSection top padding matches side padding', {
  22  |     annotation: {
  23  |       type: 'description',
  24  |       description: `Catches CCRS#421: the landing page's ServicesSection top padding got pushed off — the override CSS in /digit-ui/vendor/overrides.css fixes it back to 15px on all four sides. Test verifies the override rule is present and served correctly from overrides.css. If overrides.css stops being served or the rule is removed, this test catches it.
  25  | 
  26  | Steps:
  27  | 1. citizenOtpLogin as the provisioned citizen.
  28  | 2. GET /digit-ui/vendor/overrides.css; assert HTTP 200.
  29  | 3. Assert the response body contains ".HomePageWrapper .ServicesSection" and "padding: 15px".
  30  | 
  31  | On builds where the DOM renders .HomePageWrapper/.ServicesSection, computed-style could also be checked; on v2/compact builds the rule is verified at the CSS-file level instead (the cascade still applies the rule when the elements exist).
  32  | 
  33  | Catches both regressions — override removed AND override not served.`,
  34  |     },
  35  |     tag: ['@area:pgr', '@ccrs:421', '@kind:regression', '@layer:ui', '@persona:citizen'] }, async ({ page }) => {
  36  |     // The CSS override lives in /digit-ui/vendor/overrides.css and is
  37  |     // loaded by public/index.html after the vendor digit-ui-css bundle.
  38  |     // If either the file stops being served or the rule is removed,
  39  |     // this test catches it.
  40  |     await citizenOtpLogin(page);
  41  | 
  42  |     // Verify the CSS override file is served and contains the padding rule.
  43  |     const resp = await page.request.get(`${BASE_URL}/digit-ui/vendor/overrides.css`);
  44  |     expect(resp.status(), 'overrides.css must be served (HTTP 200)').toBe(200);
  45  | 
  46  |     const cssText = await resp.text();
  47  |     expect(cssText, 'overrides.css must contain .HomePageWrapper .ServicesSection selector').toContain(
  48  |       '.HomePageWrapper .ServicesSection',
  49  |     );
  50  |     expect(cssText, 'overrides.css must contain 15px padding rule for ServicesSection').toMatch(
  51  |       /\.HomePageWrapper\s+\.ServicesSection\s*\{[^}]*padding:\s*15px/,
  52  |     );
  53  | 
  54  |     // Additionally: if the element is present in the current DOM, verify
  55  |     // the computed style too (works on builds that render this structure).
  56  |     const services = page.locator('.HomePageWrapper .ServicesSection').first();
  57  |     const isVisible = await services.isVisible().catch(() => false);
  58  |     if (isVisible) {
  59  |       const padding = await services.evaluate((el) => {
  60  |         const cs = getComputedStyle(el as HTMLElement);
  61  |         return {
  62  |           top: cs.paddingTop,
  63  |           left: cs.paddingLeft,
  64  |           right: cs.paddingRight,
  65  |         };
  66  |       });
  67  |       expect(padding.top).toBe('15px');
  68  |       expect(padding.left).toBe('15px');
  69  |       expect(padding.right).toBe('15px');
  70  |     }
  71  |   });
  72  | 
  73  |   test('#422 — navigating into Create New Complaint lands at top of page', {
  74  |     annotation: {
  75  |       type: 'description',
  76  |       description: `Catches CCRS#422: clicking "File a Complaint" used to leave the citizen mid-page-scrolled because a leaked history.listen handler fired before mount. The test scrolls home down 600px (when the layout permits window-level scroll), clicks the link, and asserts scrollY === 0 on the destination page.
  77  | 
  78  | Steps:
  79  | 1. citizenOtpLogin as the provisioned citizen.
  80  | 2. window.scrollTo(0, 600); read scrollY before.
  81  | 3. If scrollY > 0 (window-scroll layout): assert > 100 (home was actually scrolled).
  82  |    If scrollY === 0 (inner-scroll / compact layout): skip the before-scroll precondition.
  83  | 4. Locate the first link/role=link matching /File a Complaint/i; click it (within 10s).
  84  | 5. Wait for URL matching /pgr|complaint/i within 15s; wait for domcontentloaded; settle 500ms.
  85  | 6. Read scrollY after; assert === 0.
  86  | 
  87  | Verified 2026-04-30: entry is now a plain anchor (no longer a CardBasedOptions / .digit-card); the looser locator handles both old and new layouts.
  88  | Verified 2026-06-29: on compact/v2 builds (Ethiopia), the layout uses an inner-scroll flex container — window.scrollY stays 0 throughout. The "before" precondition is skipped on those builds; the post-navigation scrollY === 0 assertion still holds.`,
  89  |     },
  90  |     tag: ['@area:pgr', '@ccrs:422', '@kind:regression', '@layer:ui', '@persona:citizen'] }, async ({ page }) => {
  91  |     await citizenOtpLogin(page);
  92  | 
  93  |     // Scroll the home page down so we can observe the reset on navigation.
  94  |     await page.evaluate(() => window.scrollTo(0, 600));
  95  |     const before = await page.evaluate(() => window.scrollY);
  96  | 
  97  |     // On compact / inner-scroll builds (e.g. Ethiopia v2) the window never
  98  |     // scrolls — the content is constrained in a flex container that fits the
  99  |     // viewport. In that case `before` stays 0 and we can't verify the
  100 |     // scroll-before precondition, but the post-navigation assertion still
  101 |     // guards against the #422 regression (a leaked listener would push
  102 |     // scrollY > 0 on navigation even on compact layouts).
  103 |     if (before > 0) {
> 104 |       expect(before).toBeGreaterThan(100);
      |                      ^ Error: expect(received).toBeGreaterThan(expected)
  105 |     }
  106 | 
  107 |     // Click the "File a Complaint" link on /all-services. The earlier
  108 |     // CardBasedOptions / .digit-card layout no longer renders on this
  109 |     // build — the entry point is now a plain anchor (verified
  110 |     // 2026-04-30 walk).
  111 |     const fileLink = page
  112 |       .locator('a, [role="link"]')
  113 |       .filter({ hasText: /File a Complaint/i })
  114 |       .first();
  115 |     await fileLink.click({ timeout: 10_000 });
  116 | 
  117 |     await page.waitForURL(/pgr|complaint/i, { timeout: 15_000 });
  118 |     await page.waitForLoadState('domcontentloaded');
  119 |     await page.waitForTimeout(500);
  120 | 
  121 |     const after = await page.evaluate(() => window.scrollY);
  122 |     expect(after).toBe(0);
  123 |   });
  124 | 
  125 |   test(
  126 |     '#441 — submit rating without "What was good?" boxes does not crash', {
  127 |       annotation: {
  128 |         type: 'description',
  129 |         description: `Catches CCRS#441: submitting the complaint rating with ZERO "What was good?" checkboxes ticked used to throw ("Cannot read properties of undefined (reading 'join')") inside SelectRating's submit handler, tripping the error boundary and leaving the citizen on a blank page. Fixed in both builds that ship this page — the Array.isArray guard at packages/modules/pgr/src/pages/citizen/Rating/SelectRating.js:26, and the v2 product overlay (products/pgr/.../SelectRating.js) which builds the selections array from local state so it can never be undefined. This test drives the real form with no checkbox touched and asserts nothing throws and the SPA advances; it is build-agnostic by design, since a rewrite of this page is exactly where the bug could come back.
  130 | 
  131 | Steps:
  132 | 1. setTimeout 180s; attach a pageerror listener BEFORE anything navigates.
  133 | 2. Seed a throwaway complaint via seedComplaintAsCitizen -> driveToPendingAtLme -> driveToResolved (tests/utils/seed.ts; RESOLVE is PGR_LME-role-gated, not assignee-gated).
  134 | 3. citizenOtpLogin as the provisioned citizen (the same identity seed.ts filed as — RATE is only open to the filer) and navigate to /digit-ui/citizen/pgr/rate/{srid}.
  135 | 4. Wait for the 5-star row (legacy svg.rating-star or the v2 overlay's role=radio StarRow); click the 4th star so rating > 0 — the submit handler no-ops below that.
  136 | 5. Submit WITHOUT ticking any of the four "What was good?" checkboxes; assert none is checked first, so a build that pre-ticks one cannot make this pass vacuously.
  137 | 6. Assert the SPA advanced to the PGR /response route (SelectRating pushes \`\${parentRoute}/response\` only after the previously-crashing line).
  138 | 7. Assert no uncaught pageerror matching /Cannot read properties of undefined|of undefined \\(reading|is not a function/ and that the error boundary ("Something went wrong") did not render.
  139 | 
  140 | Unlike rate-resolved-complaint.spec.ts this test DOES submit — the complaint is seeded per run and going to CLOSEDAFTERRESOLUTION is harmless.`,
  141 |       },
  142 |       tag: ['@area:pgr', '@ccrs:441', '@kind:regression', '@layer:ui', '@persona:citizen'] }, async ({ page }) => {
  143 |       test.setTimeout(180_000);
  144 | 
  145 |       // Attached before any navigation so a crash during mount is captured too.
  146 |       const pageErrors: string[] = [];
  147 |       page.on('pageerror', (err) => pageErrors.push(err.message));
  148 | 
  149 |       const { srid } = await seedComplaintAsCitizen({
  150 |         description: 'PW #441 — rating submitted with no feedback boxes',
  151 |       });
  152 |       await driveToPendingAtLme(srid);
  153 |       await driveToResolved(srid);
  154 | 
  155 |       await citizenOtpLogin(page);
  156 |       await page.goto(`${BASE_URL}/digit-ui/citizen/pgr/rate/${srid}`, {
  157 |         waitUntil: 'domcontentloaded',
  158 |         timeout: 30_000,
  159 |       });
  160 | 
  161 |       // Two builds ship the 5-star row: the legacy digit-ui-react-components <Rating>
  162 |       // (svg.rating-star) and the v2 product overlay's <StarRow>
  163 |       // (button.v2-rating-star, role=radio in an aria-label="rating"
  164 |       // radiogroup). Match either — the union dedupes, so the count stays 5.
  165 |       const stars = page.locator(
  166 |         '.rating-star, .v2-rating-star, [role="radiogroup"][aria-label="rating"] [role="radio"]',
  167 |       );
  168 |       await expect(stars.first()).toBeVisible({ timeout: 60_000 });
  169 |       await expect(stars).toHaveCount(5);
  170 | 
  171 |       // Rating must be > 0 or submit takes the error branch and never reaches
  172 |       // the line under test. Star N is index N-1.
  173 |       await stars.nth(3).click();
  174 | 
  175 |       // The whole point of #441: not one checkbox is touched. Assert that is
  176 |       // actually the state we are submitting in — a build that pre-ticked one
  177 |       // would otherwise make this test pass without exercising the bug.
  178 |       const feedbackBoxes = page.locator('input[type="checkbox"]');
  179 |       const checkedCount = await feedbackBoxes.evaluateAll(
  180 |         (els) => els.filter((el) => (el as HTMLInputElement).checked).length,
  181 |       );
  182 |       expect(checkedCount, 'no "What was good?" checkbox may be ticked — that is the regression under test').toBe(0);
  183 | 
  184 |       // Legacy build labels the button CS_COMMONS_NEXT ("Next") and gives it
  185 |       // type=submit; the v2 overlay labels it CS_COMMON_SUBMIT ("Submit") with
  186 |       // type=button and an onClick. Match by accessible name so both work —
  187 |       // the sidebar's only other buttons are Logout and HELPLINE.
  188 |       const submit = page
  189 |         .getByRole('button', { name: /submit|next|CS_COMMON_SUBMIT|CS_COMMONS_NEXT/i })
  190 |         .first();
  191 | 
  192 |       // The form is interactive before its data is: useComplaintDetails()
  193 |       // chains MDMS getServiceDefs -> PGR search -> boundary ancestors, and
  194 |       // until it lands `complaintDetails?.service` is undefined and the submit
  195 |       // handler no-ops into the "pick a rating" alert. Retry rather than sleep
  196 |       // a magic number — a submit that took has already changed the URL, so
  197 |       // the loop stops on the first one that works.
  198 |       const RESPONSE_ROUTE = /\/citizen\/pgr\/response/;
  199 |       let advanced = RESPONSE_ROUTE.test(page.url());
  200 |       for (let attempt = 0; attempt < 10 && !advanced; attempt++) {
  201 |         await submit.click({ timeout: 10_000 }).catch(() => {});
  202 |         advanced = await page
  203 |           .waitForURL(RESPONSE_ROUTE, { timeout: 8_000 })
  204 |           .then(() => true)
```