# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: citizen/reopen-window-1252.spec.ts >> Citizen PGR reopen window is driven by MDMS REOPENSLA #1252 >> offers REOPEN while still inside the configured window
- Location: tests/citizen/reopen-window-1252.spec.ts:174:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('a[href*="/citizen/pgr/reopen/12345"]')
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 15000ms
  - waiting for locator('a[href*="/citizen/pgr/reopen/12345"]')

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
    - generic [ref=e49]:
      - generic [ref=e50] [cursor=pointer]:
        - img [ref=e51]
        - paragraph [ref=e54]: Back
      - generic [ref=e55]:
        - banner [ref=e56]:
          - heading "Complaint Summary" [level=1] [ref=e57]
          - generic [ref=e58]: RESOLVED
          - generic [ref=e61]:
            - button "Download Application" [ref=e62]:
              - img [ref=e63]
              - text: Download Application
            - button "Print Application" [ref=e66]:
              - img [ref=e67]
              - text: Print Application
        - generic [ref=e72]:
          - generic [ref=e73]:
            - heading "Complaint Details" [level=2] [ref=e74]
            - generic [ref=e75]:
              - generic [ref=e76]:
                - generic [ref=e77]: Complaint No.
                - generic [ref=e78]: "12345"
              - generic [ref=e79]:
                - generic [ref=e80]: Application Status
                - generic [ref=e81]: Resolved
              - generic [ref=e82]:
                - generic [ref=e83]: Complaint Type
                - generic [ref=e84]: Others
              - generic [ref=e85]:
                - generic [ref=e86]: Complaint Sub-Type
                - generic [ref=e87]: Street Lights
              - generic [ref=e88]:
                - generic [ref=e89]: Additional Details
                - generic [ref=e90]: Streetlight not working
              - generic [ref=e91]:
                - generic [ref=e92]: Filed Date
                - generic [ref=e93]: 10-Dec-2026
              - generic [ref=e94]:
                - generic [ref=e95]: Landmark
                - generic [ref=e96]: Near school
              - generic [ref=e97]:
                - generic [ref=e98]: Address
                - generic [ref=e99]: NA
          - heading "Activity timeline" [level=2] [ref=e101]
  - img "Powered by DIGIT" [ref=e103] [cursor=pointer]
```

# Test source

```ts
  85  |       }),
  86  |     });
  87  |   });
  88  | 
  89  |   const reopenAction = {
  90  |     action: "REOPEN",
  91  |     roles: ["CITIZEN", "CFC", "CSR", "PGR_VIEWER"],
  92  |     nextState: "PENDINGFORASSIGNMENT",
  93  |   };
  94  | 
  95  |   // RATE rides along on every stub as the control action — it is never gated by the reopen
  96  |   // window, so its link is the proof-of-render for the "hides REOPEN" case.
  97  |   const rateAction = {
  98  |     action: "RATE",
  99  |     roles: ["CITIZEN", "CFC", "CSR", "PGR_VIEWER"],
  100 |     nextState: "CLOSEDAFTERRESOLUTION",
  101 |   };
  102 | 
  103 |   const stateActions = [reopenAction, rateAction];
  104 | 
  105 |   await page.route("**/egov-workflow-v2/egov-wf/businessservice/_search*", async (route) => {
  106 |     await route.fulfill({
  107 |       contentType: "application/json",
  108 |       body: JSON.stringify({
  109 |         BusinessServices: [
  110 |           {
  111 |             tenantId: TENANT,
  112 |             businessService: "PGR",
  113 |             states: [
  114 |               {
  115 |                 uuid: "resolved-state-uuid",
  116 |                 state: "RESOLVED",
  117 |                 isStateUpdatable: false,
  118 |                 actions: stateActions,
  119 |               },
  120 |             ],
  121 |           },
  122 |         ],
  123 |       }),
  124 |     });
  125 |   });
  126 | 
  127 |   await page.route("**/egov-workflow-v2/egov-wf/process/_search*", async (route) => {
  128 |     await route.fulfill({
  129 |       contentType: "application/json",
  130 |       body: JSON.stringify({
  131 |         ProcessInstances: [
  132 |           {
  133 |             id: "wf-12345",
  134 |             tenantId: TENANT,
  135 |             businessId: COMPLAINT_ID,
  136 |             businessService: "PGR",
  137 |             action: "RESOLVE",
  138 |             state: {
  139 |               uuid: "resolved-state-uuid",
  140 |               state: "RESOLVED",
  141 |               // WorkflowService.getDetailsById maps each timeline entry's `status` from
  142 |               // state.applicationStatus (NOT state.state) — packages/libraries/.../WorkFlow.js.
  143 |               // Omit it and TimeLine.getCheckPoint falls through to its default case, so the
  144 |               // RESOLVED checkpoint — the only thing that renders the REOPEN link — never
  145 |               // mounts and every assertion below passes or fails for the wrong reason.
  146 |               applicationStatus: "RESOLVED",
  147 |               isStateUpdatable: false,
  148 |               actions: stateActions,
  149 |             },
  150 |             nextActions: stateActions,
  151 |             timeline: [],
  152 |             auditDetails: { createdTime: lastModifiedTime - 3600 * 1000, lastModifiedTime },
  153 |             assigner: { name: "Jane Doe", mobileNumber: "9800000001" },
  154 |           },
  155 |         ],
  156 |       }),
  157 |     });
  158 |   });
  159 | }
  160 | 
  161 | async function openComplaint(page: Page) {
  162 |   await citizenOtpLogin(page);
  163 |   await page.goto(`${BASE_URL}/digit-ui/citizen/pgr/complaints/${COMPLAINT_ID}`, {
  164 |     waitUntil: "domcontentloaded",
  165 |     timeout: 30_000,
  166 |   });
  167 |   await page.waitForLoadState("networkidle");
  168 |   // The timeline renders off the workflow response; wait for the resolved checkpoint before
  169 |   // asserting on REOPEN, so an absent link means "hidden" and not "not rendered yet".
  170 |   await expect(page.locator("body")).not.toContainText("Something went wrong");
  171 | }
  172 | 
  173 | test.describe("Citizen PGR reopen window is driven by MDMS REOPENSLA #1252", () => {
  174 |   test("offers REOPEN while still inside the configured window", {
  175 |     tag: ['@area:pgr', '@ccrs:1252', '@kind:regression', '@layer:ui', '@persona:citizen'] },
  176 |     async ({ page }) => {
  177 |       test.setTimeout(120_000);
  178 | 
  179 |       // 6h window, resolved 2h ago -> inside. A build that hardcodes 1h wrongly hides REOPEN.
  180 |       const reopenSlaMs = 6 * 3600 * 1000;
  181 |       await stubReopenWindow(page, reopenSlaMs);
  182 |       await stubResolvedComplaint(page, 2 * 3600 * 1000);
  183 | 
  184 |       await openComplaint(page);
> 185 |       await expect(reopenLink(page)).toBeVisible();
      |                                      ^ Error: expect(locator).toBeVisible() failed
  186 |     });
  187 | 
  188 |   test("hides REOPEN once the configured window has elapsed", {
  189 |     tag: ['@area:pgr', '@ccrs:1252', '@kind:regression', '@layer:ui', '@persona:citizen'] },
  190 |     async ({ page }) => {
  191 |       test.setTimeout(120_000);
  192 | 
  193 |       // 6h window, resolved 9h ago -> outside.
  194 |       const reopenSlaMs = 6 * 3600 * 1000;
  195 |       await stubReopenWindow(page, reopenSlaMs);
  196 |       await stubResolvedComplaint(page, reopenSlaMs * 1.5);
  197 | 
  198 |       await openComplaint(page);
  199 |       // The RESOLVED checkpoint must have rendered its action links — otherwise "no reopen
  200 |       // link" is vacuously true and this test would stay green even if the timeline never
  201 |       // mounted. RATE is on the same checkpoint and is never gated by the window.
  202 |       await expect(rateLink(page)).toBeVisible();
  203 |       await expect(reopenLink(page)).toHaveCount(0);
  204 |     });
  205 | 
  206 |   test("defers to the server and keeps REOPEN when REOPENSLA is absent", {
  207 |     tag: ['@area:pgr', '@ccrs:1252', '@kind:regression', '@layer:ui', '@persona:citizen'] },
  208 |     async ({ page }) => {
  209 |       test.setTimeout(120_000);
  210 | 
  211 |       // No usable REOPENSLA: the window is unknown, so the UI must NOT invent a deadline.
  212 |       // It leaves REOPEN available and lets pgr-services validateReOpen() decide — the
  213 |       // regression #925 was about was exactly a UI-side deadline nobody had configured.
  214 |       await page.route("**/mdms-v2/v1/_search*", async (route) => {
  215 |         const body = route.request().postDataJSON?.();
  216 |         const wantsUiConstants = body?.MdmsCriteria?.moduleDetails?.some(
  217 |           (m: any) =>
  218 |             m?.moduleName === "RAINMAKER-PGR" &&
  219 |             m?.masterDetails?.some((d: any) => d?.name === "UIConstants")
  220 |         );
  221 |         if (!wantsUiConstants) {
  222 |           await route.continue();
  223 |           return;
  224 |         }
  225 |         await route.fulfill({
  226 |           contentType: "application/json",
  227 |           body: JSON.stringify({ MdmsRes: { "RAINMAKER-PGR": { UIConstants: [] } } }),
  228 |         });
  229 |       });
  230 | 
  231 |       // Old enough that any hardcoded window would have hidden the action.
  232 |       await stubResolvedComplaint(page, 30 * 24 * 3600 * 1000);
  233 | 
  234 |       await openComplaint(page);
  235 |       await expect(reopenLink(page)).toBeVisible();
  236 |     });
  237 | });
  238 | 
```