# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/hardcoding.spec.ts >> hardcoding smoke >> 4. localization never falls back to a foreign tenant
- Location: tests/admin/hardcoding.spec.ts:195:7

# Error details

```
Error: no localization requests observed — this test would be vacuous

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0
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
        - generic [ref=e33]:
          - generic [ref=e34]: Username*
          - textbox "Enter username" [ref=e36]
        - generic [ref=e37]:
          - generic [ref=e38]: Password*
          - generic [ref=e40]:
            - textbox "Enter password" [ref=e41]
            - button "Show password" [ref=e42] [cursor=pointer]:
              - img [ref=e43]
        - generic [ref=e46]:
          - generic [ref=e47]:
            - text: Tenant Code
            - button "Tenant Code *" [ref=e48] [cursor=pointer]:
              - img [ref=e49]
            - generic [ref=e52]: "*"
          - generic [ref=e53]:
            - textbox "nb" [ref=e54]
            - paragraph [ref=e55]: Root tenant for authentication
        - button "Sign In" [ref=e57] [cursor=pointer]:
          - generic [ref=e58]: Sign In
    - paragraph [ref=e59]: Requires MDMS_ADMIN or SUPERUSER role
  - region "Notifications (F8)":
    - list
```

# Test source

```ts
  136 |       if (!tenantIdsIn(body).length) return;
  137 |       seen++;
  138 |       const foreign = foreignTenantIds(body);
  139 |       if (foreign.length) offending.push({ url: req.url(), tenants: foreign });
  140 |     });
  141 | 
  142 |     // Open the create form. We deliberately do NOT fill + submit — that would
  143 |     // create a real employee and pollute the tenant. The master-data fetches
  144 |     // the form issues on load are enough to prove tenant scoping.
  145 |     await page.goto('/configurator/manage/employees/create');
  146 |     await page.waitForLoadState('networkidle').catch(() => {});
  147 | 
  148 |     expect(seen, 'no tenant-bearing requests observed — this test would be vacuous').toBeGreaterThan(0);
  149 |     expect(
  150 |       offending,
  151 |       `Found ${offending.length} request(s) addressing a foreign tenant (expected ${ROOT_TENANT} or a descendant):\n` +
  152 |         offending.map((o) => `  ${o.url}: ${o.tenants.join(', ')}`).join('\n'),
  153 |     ).toEqual([]);
  154 |   });
  155 | 
  156 |   test('3. complaint create surface addresses only the configured tenant', {
  157 |     annotation: {
  158 |       type: 'description',
  159 |       description: `Sibling of test 2 for the complaint create surface: every tenantId in any request body issued by the complaint create page must be ROOT_TENANT or a descendant.
  160 | 
  161 | Steps:
  162 | 1. Attach a request listener over ALL requests carrying a body; record foreign tenantIds.
  163 | 2. Navigate to /configurator/manage/complaints/create.
  164 | 3. Wait for networkidle.
  165 | 4. Assert at least one tenant-bearing request was observed (non-vacuity guard).
  166 | 5. Assert offending === [].
  167 | 
  168 | Carried the same two defects as test 2 and is fixed the same way: it watched only /pgr-services/v2/request/_create, which never fires on page load, so it passed unconditionally; and it hunted the literal 'pg', which is this deployment's own tenant. The complaint form loads the complaint hierarchy and locality boundaries on mount, both tenant-scoped, giving real traffic to inspect without creating a complaint.`,
  169 |     },
  170 |     tag: ['@area:configurator-manage', '@kind:smoke', '@layer:ui', '@persona:admin'] }, async ({
  171 |     page,
  172 |   }) => {
  173 |     const offending: Array<{ url: string; tenants: string[] }> = [];
  174 |     let seen = 0;
  175 | 
  176 |     page.on('request', (req: Request) => {
  177 |       const body = req.postData() || '';
  178 |       if (!tenantIdsIn(body).length) return;
  179 |       seen++;
  180 |       const foreign = foreignTenantIds(body);
  181 |       if (foreign.length) offending.push({ url: req.url(), tenants: foreign });
  182 |     });
  183 | 
  184 |     await page.goto('/configurator/manage/complaints/create');
  185 |     await page.waitForLoadState('networkidle').catch(() => {});
  186 | 
  187 |     expect(seen, 'no tenant-bearing requests observed — this test would be vacuous').toBeGreaterThan(0);
  188 |     expect(
  189 |       offending,
  190 |       `Found ${offending.length} request(s) addressing a foreign tenant (expected ${ROOT_TENANT} or a descendant):\n` +
  191 |         offending.map((o) => `  ${o.url}: ${o.tenants.join(', ')}`).join('\n'),
  192 |     ).toEqual([]);
  193 |   });
  194 | 
  195 |   test('4. localization never falls back to a foreign tenant', {
  196 |     annotation: {
  197 |       type: 'description',
  198 |       description: `Network-intercept check across multiple high-traffic configurator pages: every /localization/messages/v1/_search XHR must carry a tenantId belonging to this deployment (ROOT_TENANT or a descendant), on either the query string or the JSON body. Localization fetches happen on virtually every page load, so a leaked default surfaces widely.
  199 | 
  200 | Steps:
  201 | 1. Attach a request listener on /localization/messages/v1/_search.
  202 | 2. For each request read tenantId from URL.searchParams, else from the JSON body; record any that is not ROOT_TENANT or a descendant.
  203 | 3. Walk three pages to warm the localization client: /configurator/manage, /configurator/manage/departments, /configurator/manage/complaints (waiting for networkidle each).
  204 | 4. Assert at least one localization request was observed (non-vacuity guard).
  205 | 5. Assert offending === [].
  206 | 
  207 | Previously asserted specifically that tenantId was not 'pg'. On this deployment 'pg' IS the configured tenant, so every correct localization fetch was scored as a leak and the test failed unconditionally — it could not pass no matter how the app behaved. Checking membership in the configured tenant tree instead is both correct here and stronger elsewhere: it catches any foreign tenant, not just the one literal.
  208 | 
  209 | Multi-page walk catches the case where localization defaults wrongly only in certain code paths (e.g. dropdowns vs. labels).`,
  210 |     },
  211 |     tag: ['@area:configurator-manage', '@kind:smoke', '@layer:ui', '@persona:admin'] }, async ({ page }) => {
  212 |     const offending: string[] = [];
  213 |     let seen = 0;
  214 | 
  215 |     page.on('request', (req: Request) => {
  216 |       const url = req.url();
  217 |       if (!/\/localization\/messages\/v1\/_search/.test(url)) return;
  218 |       // tenantId can ride either the query string or the JSON body.
  219 |       const qs = new URL(url).searchParams.get('tenantId');
  220 |       const tenants = qs ? [qs] : tenantIdsIn(req.postData() || '');
  221 |       if (!tenants.length) return;
  222 |       seen++;
  223 |       const foreign = tenants.filter((t) => !isOwnTenant(t));
  224 |       if (foreign.length) offending.push(`${url} -> ${foreign.join(', ')}`);
  225 |     });
  226 | 
  227 |     // Walk a few high-traffic pages so the localization client warms up
  228 |     // in every typical context.
  229 |     await page.goto('/configurator/manage');
  230 |     await page.waitForLoadState('networkidle').catch(() => {});
  231 |     await page.goto('/configurator/manage/departments');
  232 |     await page.waitForLoadState('networkidle').catch(() => {});
  233 |     await page.goto('/configurator/manage/complaints');
  234 |     await page.waitForLoadState('networkidle').catch(() => {});
  235 | 
> 236 |     expect(seen, 'no localization requests observed — this test would be vacuous').toBeGreaterThan(0);
      |                                                                                    ^ Error: no localization requests observed — this test would be vacuous
  237 |     expect(
  238 |       offending,
  239 |       `Localization addressed a foreign tenant (expected ${ROOT_TENANT} or a descendant) on:\n  ${offending.join('\n  ')}`,
  240 |     ).toEqual([]);
  241 |   });
  242 | });
  243 | 
```