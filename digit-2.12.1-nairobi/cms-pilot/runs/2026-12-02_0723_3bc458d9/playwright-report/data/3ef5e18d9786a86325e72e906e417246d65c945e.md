# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/theme-applied.spec.ts >> MDMS ThemeConfig is fetched and applied as CSS variables
- Location: tests/admin/theme-applied.spec.ts:19:5

# Error details

```
Error: applyTheme() must overwrite the bundled default theme on :root with the MDMS ThemeConfig colours

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 1

  Object {
    "border": "#d6d5d4",
    "headerSidenav": "#003d1e",
    "primaryDark": "#003d1e",
-   "primaryMain": "#003d1e",
+   "primaryMain": "#fbe116",
    "textPrimary": "#1d2433",
  }

Call Log:
- Timeout 45000ms exceeded while waiting on the predicate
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
      - heading "Provide your mobile number" [level=1] [ref=e24]
      - paragraph [ref=e25]: All the communications regarding the application will be sent to this mobile number.
    - generic [ref=e26]:
      - generic [ref=e27]:
        - generic [ref=e28]: Mobile Number*
        - generic [ref=e29]:
          - generic [ref=e30]:
            - img [ref=e31]
            - text: "+254"
          - textbox "Mobile Number" [ref=e33]
        - paragraph [ref=e34]: Please enter a valid mobile number (9 digits, starting with 1, 7)
      - button "Next" [disabled]
  - img "Powered by DIGIT" [ref=e36] [cursor=pointer]
```

# Test source

```ts
  1   | import { test, expect } from '../utils/session-test';
  2   | import { BASE_URL } from '../utils/env';
  3   | 
  4   | /** The stock DIGIT orange shipped in `digit-ui-esbuild/src/theme/default.json`.
  5   |  *  `src/index.js` calls `applyTheme(defaultTheme)` SYNCHRONOUSLY at bundle load,
  6   |  *  so this is what `--color-primary-main` holds until the MDMS override lands. */
  7   | const STOCK_DIGIT_ORANGE = '#c84c0e';
  8   | 
  9   | /** Shape of the `common-masters.ThemeConfig` MDMS record we care about. */
  10  | interface ThemeConfigRecord {
  11  |   colors?: {
  12  |     primary?: { main?: string; dark?: string };
  13  |     digitv2?: Record<string, string>;
  14  |     text?: { primary?: string };
  15  |     border?: string;
  16  |   };
  17  | }
  18  | 
  19  | test('MDMS ThemeConfig is fetched and applied as CSS variables', {
  20  |   annotation: {
  21  |     type: 'description',
  22  |     description: `End-to-end check that the MDMS ThemeConfig actually reaches the browser as CSS custom properties on :root. The citizen login page is the simplest place to test — StoreService.digitInitData() fetches MDMS on load and calls window.Digit.applyTheme(themeConfig).
  23  | 
  24  | Two independent halves, so a green means both "fetched" and "applied":
  25  | 1. FETCHED — capture the /egov-mdms-service/v1/_search response the app itself makes and pull common-masters.ThemeConfig[0] out of it. That record IS the expectation; nothing is hardcoded.
  26  | 2. APPLIED — poll getComputedStyle(:root) until the five CSS custom properties EQUAL the colours in that record.
  27  | 
  28  | Steps:
  29  | 1. Attach a response listener for any /v1/_search that captures a body carrying MdmsRes['common-masters'].ThemeConfig[0]. (The MDMS context path is a globalConfig — egov-mdms-service on some deployments, mdms-v2 on others — so the body shape, not the path, identifies the call.)
  30  | 2. Navigate to /digit-ui/citizen/login.
  31  | 3. expect.poll until the ThemeConfig has been captured (proves it was fetched).
  32  | 4. Assert the captured record actually overrides the stock DIGIT orange — otherwise step 5 would be tautological.
  33  | 5. expect.poll getComputedStyle(:root) until --color-primary-main / --color-primary-dark / --color-digitv2-header-sidenav / --color-text-primary / --color-border all equal the captured values.
  34  | 
  35  | Why polling and not a fixed sleep: applyTheme() runs TWICE. src/index.js applies the bundled default synchronously at load; StoreService.digitInitData() overwrites it only after the MDMS round-trip resolves. Reading at a fixed offset races that round-trip — the previous version slept 8s and flipped between pass and fail on the same commit. expect.poll re-reads until the override lands (or fails honestly at the timeout).
  36  | 
  37  | Catches the most common theme regression — MDMS fetch fails or the applyTheme() call is gated wrong, and the default orange leaks through to a non-DIGIT-branded deployment.`,
  38  |   },
  39  |   tag: ['@area:configurator-manage', '@area:theme', '@kind:regression', '@layer:ui', '@persona:admin'] }, async ({ page }) => {
  40  |   test.setTimeout(90_000);
  41  | 
  42  |   // --- half 1: the app must FETCH a ThemeConfig ---
  43  |   // Pushed into an array rather than a `let` so TypeScript doesn't narrow the
  44  |   // capture to `null` (assignment happens inside the listener closure).
  45  |   const captured: ThemeConfigRecord[] = [];
  46  |   page.on('response', async (res) => {
  47  |     // The MDMS context path is a globalConfig (MDMS_V1_CONTEXT_PATH), so it is
  48  |     // `egov-mdms-service` on some deployments and `mdms-v2` on others — pinning
  49  |     // either literal is a deployment pin. Match the versioned search path and
  50  |     // let the MdmsRes body shape below do the actual identification.
  51  |     if (!/\/v1\/_search(\?|$)/.test(res.url())) return;
  52  |     try {
  53  |       const body = (await res.json()) as {
  54  |         MdmsRes?: { 'common-masters'?: { ThemeConfig?: ThemeConfigRecord[] } };
  55  |       };
  56  |       const cfg = body?.MdmsRes?.['common-masters']?.ThemeConfig?.[0];
  57  |       if (cfg) captured.push(cfg);
  58  |     } catch {
  59  |       // Non-JSON / aborted response — not the init call we're after.
  60  |     }
  61  |   });
  62  | 
  63  |   await page.goto(`${BASE_URL}/digit-ui/citizen/login`, { waitUntil: 'domcontentloaded' });
  64  | 
  65  |   await expect
  66  |     .poll(() => captured.length, {
  67  |       timeout: 45_000,
  68  |       message:
  69  |         'the citizen shell must fetch common-masters.ThemeConfig from the MDMS v1 _search on load',
  70  |     })
  71  |     .toBeGreaterThan(0);
  72  | 
  73  |   const colors = captured[0].colors ?? {};
  74  |   const expected = {
  75  |     primaryMain: colors.primary?.main ?? '',
  76  |     primaryDark: colors.primary?.dark ?? '',
  77  |     headerSidenav: colors.digitv2?.['header-sidenav'] ?? '',
  78  |     textPrimary: colors.text?.primary ?? '',
  79  |     border: colors.border ?? '',
  80  |   };
  81  |   console.log('MDMS ThemeConfig colours:', expected);
  82  | 
  83  |   // The MDMS record itself must be a real, complete override. Without this
  84  |   // guard the comparison below could "pass" against a half-empty record.
  85  |   const hexPattern = /^#[0-9a-f]{6}$/i;
  86  |   for (const [key, value] of Object.entries(expected)) {
  87  |     expect(value, `MDMS ThemeConfig must define a hex colour for ${key}`).toMatch(hexPattern);
  88  |   }
  89  |   expect(
  90  |     expected.primaryMain.toLowerCase(),
  91  |     'MDMS ThemeConfig still carries the stock DIGIT orange — this deployment has no branding override, so this test could not distinguish "applied" from "never applied"',
  92  |   ).not.toBe(STOCK_DIGIT_ORANGE);
  93  | 
  94  |   // --- half 2: the browser must APPLY it to :root ---
  95  |   // Polled, not slept on: index.js paints the bundled default synchronously and
  96  |   // digitInitData() overwrites it only once the MDMS promise resolves.
> 97  |   await expect
      |   ^ Error: applyTheme() must overwrite the bundled default theme on :root with the MDMS ThemeConfig colours
  98  |     .poll(
  99  |       () =>
  100 |         page.evaluate(() => {
  101 |           const style = getComputedStyle(document.documentElement);
  102 |           const read = (name: string) => style.getPropertyValue(name).trim().toLowerCase();
  103 |           return {
  104 |             primaryMain: read('--color-primary-main'),
  105 |             primaryDark: read('--color-primary-dark'),
  106 |             headerSidenav: read('--color-digitv2-header-sidenav'),
  107 |             textPrimary: read('--color-text-primary'),
  108 |             border: read('--color-border'),
  109 |           };
  110 |         }),
  111 |       {
  112 |         timeout: 45_000,
  113 |         message:
  114 |           'applyTheme() must overwrite the bundled default theme on :root with the MDMS ThemeConfig colours',
  115 |       },
  116 |     )
  117 |     .toEqual({
  118 |       primaryMain: expected.primaryMain.toLowerCase(),
  119 |       primaryDark: expected.primaryDark.toLowerCase(),
  120 |       headerSidenav: expected.headerSidenav.toLowerCase(),
  121 |       textPrimary: expected.textPrimary.toLowerCase(),
  122 |       border: expected.border.toLowerCase(),
  123 |     });
  124 | });
  125 | 
```