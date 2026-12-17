# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: employee/reopen-limit-925.spec.ts >> Employee PGR reopen window is driven by MDMS REOPENSLA #925 >> blocks reopen and shows a toast once the configured window has elapsed
- Location: tests/employee/reopen-limit-925.spec.ts:187:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('button', { name: /ES_COMMON_TAKE_ACTION|Take Action/i })
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 15000ms
  - waiting for getByRole('button', { name: /ES_COMMON_TAKE_ACTION|Take Action/i })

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
        - generic "Phillip Ocharo Oigo" [ref=e17]: Hello, Director - Investigation & Information Analysis
      - generic [ref=e19]:
        - img [ref=e20]
        - text: 10 Dec 2026, 10:50 AM
      - button "English" [ref=e25] [cursor=pointer]:
        - text: English
        - img [ref=e26]
      - button "P" [ref=e30] [cursor=pointer]:
        - generic [ref=e31]: P
        - img [ref=e32]
  - generic [ref=e35]:
    - img [ref=e39] [cursor=pointer]
    - img [ref=e45] [cursor=pointer]
    - img [ref=e51] [cursor=pointer]
  - generic [ref=e57]:
    - list [ref=e58]:
      - listitem [ref=e59]:
        - link "Home" [ref=e60] [cursor=pointer]:
          - /url: /digit-ui/employee
        - generic [ref=e61]: /
      - listitem [ref=e62]:
        - generic [ref=e63]: Complaint Details
    - generic [ref=e64]:
      - banner [ref=e65]:
        - heading "Complaint Details" [level=1] [ref=e66]
        - generic [ref=e68]:
          - button "Download Application" [ref=e69]:
            - img [ref=e70]
            - text: Download Application
          - button "Print Application" [ref=e73]:
            - img [ref=e74]
            - text: Print Application
      - generic [ref=e79]:
        - generic [ref=e81]:
          - generic [ref=e82]:
            - generic [ref=e83]: Complaint No.
            - generic [ref=e84]: "12345"
          - generic [ref=e85]:
            - generic [ref=e86]: Complaint Type
            - generic [ref=e87]: NA
          - generic [ref=e88]:
            - generic [ref=e89]: Complaint Subtype
            - generic [ref=e90]: NA
          - generic [ref=e91]:
            - generic [ref=e92]: Filed Date
            - generic [ref=e93]: 10/12/2026
          - generic [ref=e94]:
            - generic [ref=e95]: Locality
            - generic [ref=e96]: Locality1
          - generic [ref=e97]:
            - generic [ref=e98]: Current Status
            - generic [ref=e99]: Resolved
          - generic [ref=e100]:
            - generic [ref=e101]: Landmark
            - generic [ref=e102]: Near school
          - generic [ref=e103]:
            - generic [ref=e104]: Pincode
            - generic [ref=e105]: "123456"
          - generic [ref=e106]:
            - generic [ref=e107]: Description
            - generic [ref=e108]: Streetlight not working
        - generic [ref=e111]: Complaint Timeline
```

# Test source

```ts
  78  |               },
  79  |             },
  80  |             workflow: { action: "RESOLVE" },
  81  |           },
  82  |         ],
  83  |       }),
  84  |     });
  85  |   });
  86  | 
  87  |   const reopenAction = {
  88  |     action: "REOPEN",
  89  |     roles: ["GRO", "CSR", "EMPLOYEE", "PGR_LME", "LME", "SUPERUSER", "PGR-ADMIN", "ADMIN"],
  90  |     nextState: "PENDINGFORASSIGNMENT",
  91  |   };
  92  | 
  93  |   await page.route("**/egov-workflow-v2/egov-wf/businessservice/_search*", async (route) => {
  94  |     await route.fulfill({
  95  |       contentType: "application/json",
  96  |       body: JSON.stringify({
  97  |         BusinessServices: [
  98  |           {
  99  |             tenantId: TENANT,
  100 |             businessService: "PGR",
  101 |             states: [
  102 |               {
  103 |                 uuid: "resolved-state-uuid",
  104 |                 state: "RESOLVED",
  105 |                 isStateUpdatable: false,
  106 |                 actions: [reopenAction],
  107 |               },
  108 |             ],
  109 |           },
  110 |         ],
  111 |       }),
  112 |     });
  113 |   });
  114 | 
  115 |   await page.route("**/egov-workflow-v2/egov-wf/process/_search*", async (route) => {
  116 |     await route.fulfill({
  117 |       contentType: "application/json",
  118 |       body: JSON.stringify({
  119 |         ProcessInstances: [
  120 |           {
  121 |             id: "wf-12345",
  122 |             tenantId: TENANT,
  123 |             businessId: COMPLAINT_ID,
  124 |             businessService: "PGR",
  125 |             action: "RESOLVE",
  126 |             state: {
  127 |               uuid: "resolved-state-uuid",
  128 |               state: "RESOLVED",
  129 |               isStateUpdatable: false,
  130 |               actions: [reopenAction],
  131 |             },
  132 |             nextActions: [reopenAction],
  133 |             timeline: [],
  134 |             auditDetails: {
  135 |               createdTime: lastModifiedTime - 3600 * 1000,
  136 |               lastModifiedTime,
  137 |             },
  138 |             assigner: { name: "Jane Doe", mobileNumber: "9800000001" },
  139 |           },
  140 |         ],
  141 |       }),
  142 |     });
  143 |   });
  144 | }
  145 | 
  146 | /** Opens the complaint details page as an employee and selects the Re-Open action. */
  147 | async function selectReopen(page: Page) {
  148 |   const tokenResponse = await loginViaApi(page, {
  149 |     tenant: TENANT,
  150 |     authTenant: EMPLOYEE_TENANT,
  151 |     username: EMPLOYEE_USER,
  152 |     password: EMPLOYEE_PASS,
  153 |     userType: "EMPLOYEE",
  154 |   });
  155 | 
  156 |   // loginViaApi seeds Digit.User too (session-storage.ts); kept as is — Digit.UserService.getUser() reads the
  157 |   // "Digit.User" SessionStorage envelope ({value, ttl, expiry}) — and the details page gates
  158 |   // its action bar on those roles. Without this the Take Action button never renders.
  159 |   await page.evaluate(
  160 |     ({ info, token }) => {
  161 |       sessionStorage.setItem(
  162 |         "Digit.User",
  163 |         JSON.stringify({
  164 |           value: { info, access_token: token },
  165 |           ttl: 86400,
  166 |           expiry: Date.now() + 86400 * 1000,
  167 |         })
  168 |       );
  169 |     },
  170 |     { info: tokenResponse.UserRequest ?? {}, token: tokenResponse.access_token }
  171 |   );
  172 | 
  173 |   await page.goto(`${BASE_URL}/digit-ui/employee/pgr/complaint-details/${COMPLAINT_ID}`);
  174 |   await page.waitForLoadState("networkidle");
  175 | 
  176 |   // Label is localisation-driven; an env without the key seeded renders the raw key.
  177 |   const takeActionButton = page.getByRole("button", { name: /ES_COMMON_TAKE_ACTION|Take Action/i });
> 178 |   await expect(takeActionButton).toBeVisible();
      |                                  ^ Error: expect(locator).toBeVisible() failed
  179 |   await takeActionButton.click();
  180 | 
  181 |   const reopenOption = page.locator(".header-dropdown-option").filter({ hasText: /Re-Open/i }).first();
  182 |   await expect(reopenOption).toBeVisible();
  183 |   await reopenOption.click();
  184 | }
  185 | 
  186 | test.describe("Employee PGR reopen window is driven by MDMS REOPENSLA #925", () => {
  187 |   test("blocks reopen and shows a toast once the configured window has elapsed", {
  188 |     tag: ['@area:pgr', '@kind:regression', '@layer:ui', '@persona:employee'] }, async ({ page }) => {
  189 |     test.setTimeout(60_000);
  190 | 
  191 |     // 6h window, complaint resolved 9h ago -> outside the window.
  192 |     const reopenSlaMs = 6 * 3600 * 1000;
  193 |     await stubReopenWindow(page, reopenSlaMs);
  194 |     await stubResolvedComplaint(page, reopenSlaMs * 1.5);
  195 | 
  196 |     await selectReopen(page);
  197 | 
  198 |     const toast = page.locator(".digit-toast-success.digit-error");
  199 |     await expect(toast).toBeVisible();
  200 |     expect(await toast.innerText()).toMatch(REOPEN_BLOCKED_MSG);
  201 | 
  202 |     const closeBtn = toast.locator(".digit-toast-close-btn");
  203 |     await expect(closeBtn).toBeVisible();
  204 |     await closeBtn.click();
  205 |     await expect(toast).not.toBeVisible();
  206 |   });
  207 | 
  208 |   test("allows reopen while still inside the configured window", {
  209 |     tag: ['@area:pgr', '@kind:regression', '@layer:ui', '@persona:employee'] }, async ({ page }) => {
  210 |     test.setTimeout(60_000);
  211 | 
  212 |     // 6h window, complaint resolved 2h ago -> inside the window, so reopen must proceed.
  213 |     // Under the previous hardcoded 3600000ms (1h) deadline this case was wrongly blocked.
  214 |     const reopenSlaMs = 6 * 3600 * 1000;
  215 |     await stubReopenWindow(page, reopenSlaMs);
  216 |     await stubResolvedComplaint(page, 2 * 3600 * 1000);
  217 | 
  218 |     await selectReopen(page);
  219 | 
  220 |     // Assert the reopen dialog actually opened. This has to be the positive assertion: the
  221 |     // blocked path returns early WITHOUT opening it, so a missing dialog is the real signal.
  222 |     // (Asserting "no toast" cannot work here — the page auto-dismisses toasts after 3s, so a
  223 |     // retrying toHaveCount(0) would simply wait out the toast and pass either way.)
  224 |     await expect(page.locator(".popup-module")).toBeVisible();
  225 |   });
  226 | });
  227 | 
```