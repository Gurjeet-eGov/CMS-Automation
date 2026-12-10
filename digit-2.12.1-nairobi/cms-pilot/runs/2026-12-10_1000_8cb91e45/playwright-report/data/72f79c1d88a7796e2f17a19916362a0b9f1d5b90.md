# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/employee-mobile-validator-447.spec.ts >> admin employee create — mobile validator (MDMS rule) #447 #674 >> second valid mobile candidate clears aria-invalid — #674 fallback
- Location: tests/admin/employee-mobile-validator-447.spec.ts:78:7

# Error details

```
TimeoutError: page.waitForSelector: Timeout 20000ms exceeded.
Call log:
  - waiting for locator('input[name="user.mobileNumber"]') to be visible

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
  1  | /**
  2  |  * Admin — employee create form mobile validator (CCRS #447 + #459 + #471 cross-cut).
  3  |  *
  4  |  * Three tenant-aware mobile cases via the configurator Employee create form:
  5  |  *   - valid mobile from MDMS rule → valid (clears aria-invalid)
  6  |  *   - explicitly wrong-prefix / short input → invalid (help text + aria-invalid)
  7  |  *   - second valid candidate covers the PR #674 fallback path (trunk-zero,
  8  |  *     varying lengths, etc. — whatever the rule allows)
  9  |  *
  10 |  * Tenant-agnostic: the rule (pattern, errorMessage, allowedStartingDigits) is
  11 |  * fetched from MDMS via `getMobileValidationRule(TENANT)`; tests assert on
  12 |  * `rule.errorMessage` rather than literal Kenya copy.
  13 |  */
  14 | import { test, expect } from '../utils/session-test';
  15 | import { BASE_URL, TENANT } from '../utils/env';
  16 | import {
  17 |   getMobileValidationRule,
  18 |   generateValidMobile,
  19 |   generateInvalidMobile,
  20 |   type MobileRule,
  21 | } from '../utils/mdms-mobile';
  22 | 
  23 | const CREATE_URL = '/configurator/manage/employees/create';
  24 | const MOBILE_INPUT = 'input[name="user.mobileNumber"]';
  25 | 
  26 | let mobileRule: MobileRule;
  27 | let helpTextRe: RegExp;
  28 | 
  29 | test.beforeAll(async () => {
  30 |   mobileRule = await getMobileValidationRule(TENANT);
  31 |   // The form renders its error via the app's `useMobileValidator`, whose copy
  32 |   // is "Please enter a valid mobile number (<len> digits, starting with <d>)"
  33 |   // on every tenant — not the synthetic `mobileRule.errorMessage` the MDMS
  34 |   // helper builds ("…valid <len>-digit mobile number"). Assert on the stable
  35 |   // app substring so the check is tenant-agnostic and matches what renders.
  36 |   helpTextRe = /valid mobile number/i;
  37 | });
  38 | 
  39 | test.describe('admin employee create — mobile validator (MDMS rule) #447 #674', () => {
  40 |   test.beforeEach(async ({ page }) => {
  41 |     await page.goto(`${BASE_URL}${CREATE_URL}?cb=${Date.now()}`);
  42 |     await page.waitForLoadState('domcontentloaded');
> 43 |     await page.waitForSelector(MOBILE_INPUT, { timeout: 20_000 });
     |                ^ TimeoutError: page.waitForSelector: Timeout 20000ms exceeded.
  44 |   });
  45 | 
  46 |   test('valid mobile clears aria-invalid', { tag: ['@persona:admin'] }, async ({ page }) => {
  47 |     const validMobile = generateValidMobile(mobileRule);
  48 |     await page.waitForTimeout(2_000);
  49 |     const mobile = page.locator(MOBILE_INPUT);
  50 |     await mobile.focus();
  51 |     await page.waitForTimeout(800);
  52 |     await mobile.pressSequentially(validMobile, { delay: 180 });
  53 |     await page.waitForTimeout(1_500);
  54 |     await mobile.blur();
  55 |     await page.waitForTimeout(2_000);
  56 |     expect(['false', null]).toContain(await mobile.getAttribute('aria-invalid'));
  57 |     await expect(
  58 |       page.locator('[role="alert"]').filter({ hasText: helpTextRe }),
  59 |     ).toHaveCount(0);
  60 |   });
  61 | 
  62 |   test('invalid mobile surfaces help text and aria-invalid', { tag: ['@persona:admin'] }, async ({ page }) => {
  63 |     const invalidMobile = generateInvalidMobile(mobileRule, 'short');
  64 |     await page.waitForTimeout(2_000);
  65 |     const mobile = page.locator(MOBILE_INPUT);
  66 |     await mobile.focus();
  67 |     await page.waitForTimeout(800);
  68 |     await mobile.pressSequentially(invalidMobile, { delay: 180 });
  69 |     await page.waitForTimeout(1_500);
  70 |     await mobile.blur();
  71 |     await page.waitForTimeout(2_000);
  72 |     const submit = page.getByRole('button', { name: /^(Create|Save)$/ }).first();
  73 |     if (await submit.isVisible().catch(() => false)) await submit.click({ trial: false }).catch(() => {});
  74 |     await expect(page.getByText(helpTextRe).first()).toBeVisible();
  75 |     expect(await mobile.getAttribute('aria-invalid')).toBe('true');
  76 |   });
  77 | 
  78 |   test('second valid mobile candidate clears aria-invalid — #674 fallback', { tag: ['@persona:admin'] }, async ({ page }) => {
  79 |     // Catches a regression of PR #674 fallback handling. We generate a fresh
  80 |     // valid candidate from the rule — on tenants whose rule allows a leading
  81 |     // "0" trunk this naturally exercises the same path.
  82 |     const validMobile = generateValidMobile(mobileRule);
  83 |     await page.waitForTimeout(2_000);
  84 |     const mobile = page.locator(MOBILE_INPUT);
  85 |     await mobile.focus();
  86 |     await page.waitForTimeout(800);
  87 |     await mobile.pressSequentially(validMobile, { delay: 180 });
  88 |     await page.waitForTimeout(1_500);
  89 |     await mobile.blur();
  90 |     await page.waitForTimeout(2_000);
  91 |     expect(['false', null]).toContain(await mobile.getAttribute('aria-invalid'));
  92 |     await expect(
  93 |       page.locator('[role="alert"]').filter({ hasText: helpTextRe }),
  94 |     ).toHaveCount(0);
  95 |   });
  96 | });
  97 | 
```