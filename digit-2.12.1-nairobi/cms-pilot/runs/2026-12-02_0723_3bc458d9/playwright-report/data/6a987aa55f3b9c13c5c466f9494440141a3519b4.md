# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: citizen/profile-photo-save-445.spec.ts >> citizen profile — photo save round-trip #445 (JPEG) >> upload JPEG photo, _update returns 2xx, no hard reload
- Location: tests/citizen/profile-photo-save-445.spec.ts:17:7

# Error details

```
Test timeout of 120000ms exceeded.
```

```
Error: locator.click: Test timeout of 120000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: /verify|login|submit|continue/i }).first()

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
  - generic [ref=e22]:
    - banner [ref=e23]:
      - heading "OTP Verification" [level=1] [ref=e24]
      - paragraph [ref=e25]: Enter the OTP sent to 198559670
    - generic [ref=e26]:
      - group "One-time password" [ref=e27]:
        - textbox [ref=e28]: "1"
        - textbox [ref=e29]: "2"
        - textbox [ref=e30]: "3"
        - textbox [ref=e31]: "4"
        - textbox [ref=e32]: "5"
        - textbox [active] [ref=e33]: "6"
      - button "Next" [ref=e34]
    - generic [ref=e36]: Resend another OTP 1:09
  - img "Powered by DIGIT" [ref=e38] [cursor=pointer]
```

# Test source

```ts
  1   | /**
  2   |  * Citizen profile — photo save round-trip (CCRS #445).
  3   |  *
  4   |  * Verifies that saving a JPEG profile photo works and does not result in 
  5   |  * backend validation failures.
  6   |  */
  7   | import path from 'node:path';
  8   | import { test, expect } from '../utils/session-test';
  9   | import { BASE_URL, generateCitizenPhone } from '../utils/env'; import { resolveCitizenOtp } from '../utils/otp';
  10  | 
  11  | const CITIZEN_LOGIN_URL = '/digit-ui/citizen/login';
  12  | const CITIZEN_PROFILE_URL = '/digit-ui/citizen/user/profile';
  13  | 
  14  | test.describe('citizen profile — photo save round-trip #445 (JPEG)', () => {
  15  |   test.use({ storageState: { cookies: [], origins: [] } });
  16  | 
  17  |   test('upload JPEG photo, _update returns 2xx, no hard reload', { tag: ['@persona:citizen'] }, async ({ page }) => {
  18  |     const mobile = generateCitizenPhone();
  19  | 
  20  |     page.on('console', (msg) => console.log(`[CONSOLE] ${msg.type()}: ${msg.text()}`));
  21  |     page.on('pageerror', (err) => console.log(`[PAGE ERROR]: ${err.stack || err.message}`));
  22  |     page.on('request', (req) => {
  23  |       if (req.url().includes('/filestore') || req.url().includes('/_update')) {
  24  |         console.log(`[REQUEST] ${req.method()} ${req.url()}`);
  25  |         console.log(`[REQUEST POST DATA]`, req.postDataJSON() || req.postData());
  26  |       }
  27  |     });
  28  |     page.on('response', async (res) => {
  29  |       if (res.url().includes('/filestore') || res.url().includes('/_update')) {
  30  |         console.log(`[RESPONSE] ${res.status()} ${res.url()}`);
  31  |         try {
  32  |           console.log(`[RESPONSE BODY]`, await res.json());
  33  |         } catch {
  34  |           try {
  35  |             console.log(`[RESPONSE TEXT]`, await res.text());
  36  |           } catch {}
  37  |         }
  38  |       }
  39  |     });
  40  | 
  41  |     // ============ OTP login ============
  42  |     await page.goto(`${BASE_URL}${CITIZEN_LOGIN_URL}?cb=${Date.now()}`);
  43  |     await page.waitForLoadState('domcontentloaded');
  44  |     await page.waitForTimeout(2_500);
  45  | 
  46  |     await page
  47  |       .locator('input[type="tel"], input[type="number"]')
  48  |       .first()
  49  |       .pressSequentially(mobile, { delay: 80 });
  50  |     const otpSentAt = Date.now(); await page.getByRole('button', { name: /get otp|continue|next/i }).first().click();
  51  |     await page.waitForTimeout(2_500);
  52  |     const otp = await resolveCitizenOtp(mobile, otpSentAt); // SMS sink, else FIXED_OTP
  53  |     const otpDigits = page.locator('input[autocomplete="one-time-code" i], input[maxlength="1"]');
  54  |     if ((await otpDigits.count()) >= 6) {
  55  |       for (let i = 0; i < otp.length; i++) await otpDigits.nth(i).fill(otp[i]);
  56  |     } else {
  57  |       await page.getByRole('textbox').first().fill(otp);
  58  |     }
> 59  |     await page.getByRole('button', { name: /verify|login|submit|continue/i }).first().click();
      |                                                                                       ^ Error: locator.click: Test timeout of 120000ms exceeded.
  60  |     await page.waitForURL(/\/digit-ui\/citizen(?!\/login)/, { timeout: 25_000 });
  61  |     await page.waitForTimeout(3_000);
  62  | 
  63  |     // ============ Open Edit Profile ============
  64  |     await page.goto(`${BASE_URL}${CITIZEN_PROFILE_URL}?cb=${Date.now()}`);
  65  |     await page.waitForLoadState('domcontentloaded');
  66  |     await page.waitForTimeout(3_500);
  67  | 
  68  |     const sidebar = page.locator('aside, [class*="sidebar" i], [class*="SideBar" i]').first();
  69  |     const sidebarImgsBefore = await sidebar.locator('img').count();
  70  | 
  71  |     // ============ Upload photo via Change photo button + filechooser ============
  72  |     const changePhotoBtn = page.getByRole('button', { name: /change photo/i });
  73  |     if (await changePhotoBtn.isVisible().catch(() => false)) {
  74  |       const fileChooserPromise = page.waitForEvent('filechooser', { timeout: 8_000 });
  75  |       await changePhotoBtn.click();
  76  |       const fileChooser = await fileChooserPromise.catch(() => null);
  77  |       if (fileChooser) {
  78  |         await fileChooser.setFiles(path.resolve(__dirname, '../fixtures/avatar.jpg'));
  79  |       } else {
  80  |         await page
  81  |           .locator('input[type="file"]')
  82  |           .first()
  83  |           .setInputFiles(path.resolve(__dirname, '../fixtures/avatar.jpg'));
  84  |       }
  85  |     } else {
  86  |       await page
  87  |         .locator('input[type="file"]')
  88  |         .first()
  89  |         .setInputFiles(path.resolve(__dirname, '../fixtures/avatar.jpg'));
  90  |     }
  91  |     await page.waitForTimeout(2_500);
  92  | 
  93  |     // ============ Save — assert /_update returns non-5xx ============
  94  |     const saveResponsePromise = page.waitForResponse(
  95  |       (r) =>
  96  |         /\/user\/profile\/_update|\/user\/_updatenovalidate|\/user\/users\/_update/.test(r.url()) &&
  97  |         r.status() < 500,
  98  |       { timeout: 20_000 },
  99  |     );
  100 |     await page.getByRole('button', { name: /^save$|update profile|^update$/i }).first().click();
  101 |     const saveResp = await saveResponsePromise.catch(() => null);
  102 |     expect(saveResp, '_update endpoint must be hit and respond non-5xx').not.toBeNull();
  103 |     expect(saveResp!.status(), 'profile save round-trip must succeed').toBeLessThan(400);
  104 |     await page.waitForTimeout(3_500);
  105 | 
  106 |     // ============ No hard reload — still on /user/profile ============
  107 |     expect(page.url(), 'no hard reload should have happened — still on profile').toMatch(
  108 |       /\/digit-ui\/citizen\/user\/profile/,
  109 |     );
  110 | 
  111 |     const sidebarImgsAfter = await sidebar.locator('img').count();
  112 |     test.info().annotations.push({
  113 |       type: 'observation',
  114 |       description: `sidebar <img> count before=${sidebarImgsBefore}, after=${sidebarImgsAfter}`,
  115 |     });
  116 |   });
  117 | });
  118 | 
```