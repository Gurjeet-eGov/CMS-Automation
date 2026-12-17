# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: citizen/citizen-landing-dispatch.spec.ts >> Citizen landing dispatch >> smoke: lands on a usable citizen page
- Location: tests/citizen/citizen-landing-dispatch.spec.ts:120:7

# Error details

```
Error: expect(received).not.toBe(expected) // Object.is equality

Expected: not "unknown"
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
      - navigation "Sidebar navigation" [ref=e21]:
        - link "Citizen Complaint Resolution System" [ref=e22] [cursor=pointer]:
          - /url: /digit-ui/citizen/pgr-home
          - img [ref=e24]
          - generic [ref=e26]: Citizen Complaint Resolution System
        - button "Login" [ref=e27] [cursor=pointer]:
          - img [ref=e28]
          - generic [ref=e31]: Login
        - button "HELPLINE 0000000000" [ref=e32] [cursor=pointer]:
          - img [ref=e33]
          - generic [ref=e36]:
            - generic [ref=e37]: HELPLINE
            - generic [ref=e38]: "0000000000"
    - generic [ref=e40]:
      - img "Citizen Complaint Resolution System" [ref=e42]
      - generic [ref=e43]:
        - heading "Citizen Complaint Resolution System" [level=2] [ref=e44]
        - list [ref=e45]:
          - listitem [ref=e46]:
            - link "File a Complaint" [ref=e47] [cursor=pointer]:
              - /url: /digit-ui/citizen/pgr/create-complaint/complaint-type
              - generic [ref=e48]:
                - generic [ref=e49]: File a Complaint
                - img [ref=e50]
          - listitem [ref=e52]:
            - link "My Complaints" [ref=e53] [cursor=pointer]:
              - /url: /digit-ui/citizen/pgr/complaints
              - generic [ref=e54]:
                - generic [ref=e55]: My Complaints
                - img [ref=e56]
  - img "Powered by DIGIT" [ref=e59] [cursor=pointer]
```

# Test source

```ts
  37  | type CitizenLanding = 'language-selection' | 'home' | 'login' | 'unknown';
  38  | 
  39  | class CitizenLandingPage {
  40  |   readonly page: Page;
  41  |   readonly continueButton: Locator;
  42  |   readonly chooseLanguageHeading: Locator;
  43  |   readonly allServicesMarker: Locator;
  44  |   readonly loginMobileInput: Locator;
  45  |   readonly languageOptions: Locator;
  46  | 
  47  |   constructor(page: Page) {
  48  |     this.page = page;
  49  |     this.continueButton = page
  50  |       .locator('button:has-text("Continue"), button:has-text("CONTINUE"), button:has-text("CORE_COMMON_CONTINUE")')
  51  |       .first();
  52  |     this.chooseLanguageHeading = page
  53  |       .getByText(/Choose language|CS_COMMON_CHOOSE_LANGUAGE/i)
  54  |       .first();
  55  |     this.allServicesMarker = page
  56  |       .getByText(/All Services|ACTION_TEST_ALL_SERVICES_HEADER/i)
  57  |       .first();
  58  |     this.loginMobileInput = page.locator('input[name="mobileNumber"]').first();
  59  |     // RadioButtons renders one `input.radio-btn[type=radio]` per configured
  60  |     // language (react-components/src/atoms/RadioButtons.js).
  61  |     this.languageOptions = page.locator('input[type="radio"]');
  62  |   }
  63  | 
  64  |   async goto() {
  65  |     await this.page.goto(`${BASE_URL}/digit-ui/citizen`, { waitUntil: 'domcontentloaded' });
  66  |   }
  67  | 
  68  |   async detectLanding(timeout = 15_000): Promise<CitizenLanding> {
  69  |     // NOTE: continueButton alone is NOT enough to detect language-selection —
  70  |     // the login page also has a button labelled "Continue".  Only the URL
  71  |     // match or the dedicated "Choose Language" heading reliably identify
  72  |     // the select-language surface.
  73  |     return Promise.race<CitizenLanding>([
  74  |       this.page
  75  |         .waitForURL(/\/citizen\/select-language/, { timeout })
  76  |         .then(() => 'language-selection' as const),
  77  |       this.chooseLanguageHeading
  78  |         .waitFor({ state: 'visible', timeout })
  79  |         .then(() => 'language-selection' as const),
  80  |       this.page
  81  |         .waitForURL(/\/citizen\/login/, { timeout })
  82  |         .then(() => 'login' as const),
  83  |       this.loginMobileInput
  84  |         .waitFor({ state: 'visible', timeout })
  85  |         .then(() => 'login' as const),
  86  |       this.allServicesMarker
  87  |         .waitFor({ state: 'visible', timeout })
  88  |         .then(() => 'home' as const),
  89  |     ]).catch(() => 'unknown' as const);
  90  |   }
  91  | }
  92  | 
  93  | /**
  94  |  * The branch THIS deployment's own boot config selects.
  95  |  *
  96  |  * Read lazily (not at module scope) so a `--list` / lint pass with no
  97  |  * deployment-profile.json on disk still collects the file.
  98  |  */
  99  | function expectedLanding(): { branch: 'home' | 'language-selection'; why: string } {
  100 |   const stateTenantId = getProfile().globalConfigs.stateTenantId;
  101 |   return stateTenantId
  102 |     ? {
  103 |         branch: 'home',
  104 |         why: `globalConfigs.stateTenantId='${stateTenantId}' resolves a citizen tenant on load, so Home/index.js takes the redirectURL branch`,
  105 |       }
  106 |     : {
  107 |         branch: 'language-selection',
  108 |         why: 'globalConfigs carries no STATE_LEVEL_TENANT_ID, so Home/index.js resolves no tenant and pushes /citizen/select-language',
  109 |       };
  110 | }
  111 | 
  112 | // ── Spec ─────────────────────────────────────────────────────────────────────
  113 | 
  114 | test.describe('Citizen landing dispatch', () => {
  115 |   // Start each test from a clean storage state so per-deployment defaults
  116 |   // (tenant from globalConfigs) drive the landing — not session leftovers
  117 |   // from earlier tests.
  118 |   test.use({ storageState: { cookies: [], origins: [] } });
  119 | 
  120 |   test('smoke: lands on a usable citizen page', {
  121 |     annotation: {
  122 |       type: 'description',
  123 |       description: `Smoke check that the citizen landing page loads without fatal errors, regardless of dispatch branch (language-selection or home). Catches crashes in the dispatch logic itself, independent of which branch this deployment is configured for.
  124 | 
  125 | Steps:
  126 | 1. Navigate to /digit-ui/citizen with clean storage.
  127 | 2. Wait up to 15s for one of: language-selection page, home page, or login page.
  128 | 3. Assert that mode is not 'unknown' (i.e., the page loaded).
  129 | 
  130 | Pairs with the dispatch-correctness test below, which asserts WHICH branch fired.`,
  131 |     },
  132 |     tag: ['@area:pgr', '@kind:smoke', '@layer:ui', '@persona:citizen'] }, async ({ page }) => {
  133 |     const landing = new CitizenLandingPage(page);
  134 |     await landing.goto();
  135 |     const mode = await landing.detectLanding();
  136 |     test.info().annotations.push({ type: 'landing-mode', description: mode });
> 137 |     expect(mode).not.toBe('unknown');
      |                      ^ Error: expect(received).not.toBe(expected) // Object.is equality
  138 |   });
  139 | 
  140 |   test('dispatch: lands on the branch globalConfigs selects, and that branch works', {
  141 |     annotation: {
  142 |       type: 'description',
  143 |       description: `Asserts the citizen landing dispatch took the branch this deployment's own boot config selects, then exercises that branch. The expectation is derived from deployment-profile.json (globalConfigs.stateTenantId) rather than from whatever rendered, so a deployment that lost its STATE_LEVEL_TENANT_ID fails here instead of quietly serving select-language to every citizen.
  144 | 
  145 | Steps:
  146 | 1. Compute expected branch: stateTenantId present -> 'home', absent -> 'language-selection' (Home/index.js:48-55).
  147 | 2. Navigate to /digit-ui/citizen with clean storage; detect the landing surface.
  148 | 3. Assert detected === expected. No skip: both branches are testable.
  149 | 4a. 'home': assert the All Services marker and the File-a-Complaint entry are visible.
  150 | 4b. 'language-selection': assert the Choose Language heading / Continue button renders, assert at least one language radio option is rendered (count comes from stateInfo.languages — no language name is pinned), then click Continue and assert it routes onward to login / city-select / home.
  151 | 
  152 | Never skips — the branch is a function of the profile, and both branches have assertions.`,
  153 |     },
  154 |     tag: ['@area:pgr', '@kind:regression', '@layer:ui', '@persona:citizen'] }, async ({ page }) => {
  155 |     const { branch, why } = expectedLanding();
  156 |     test.info().annotations.push({ type: 'expected-landing', description: `${branch} — ${why}` });
  157 | 
  158 |     const landing = new CitizenLandingPage(page);
  159 |     await landing.goto();
  160 |     const mode = await landing.detectLanding();
  161 | 
  162 |     expect(
  163 |       mode,
  164 |       `citizen landing dispatched to '${mode}' but this deployment is configured for '${branch}': ${why}`,
  165 |     ).toBe(branch);
  166 | 
  167 |     if (branch === 'home') {
  168 |       await expect(landing.allServicesMarker).toBeVisible();
  169 |       await expect(page.getByText(/File a Complaint|HOME_FILE_COMPLAINT|RAINMAKER-PGR/i).first()).toBeVisible();
  170 |       return;
  171 |     }
  172 | 
  173 |     await expect(landing.chooseLanguageHeading.or(landing.continueButton)).toBeVisible();
  174 |     // The radio list is built from stateInfo.languages. Assert it is non-empty
  175 |     // rather than pinning a language name — 'ENGLISH' is one deployment's data,
  176 |     // not the contract.
  177 |     expect(
  178 |       await landing.languageOptions.count(),
  179 |       'select-language rendered no language options — stateInfo.languages is empty',
  180 |     ).toBeGreaterThan(0);
  181 | 
  182 |     await landing.continueButton.click();
  183 |     // Citizen LanguageSelection.onSubmit pushes /citizen/login. Older/compact
  184 |     // builds may land on city-select or all-services instead; accept any
  185 |     // citizen sub-path except the bare language-selection page itself.
  186 |     await page.waitForURL(
  187 |       /\/(citizen\/(login|select-city|home|all-services)|user\/login)/,
  188 |       { timeout: 15_000 },
  189 |     );
  190 |   });
  191 | });
  192 | 
```