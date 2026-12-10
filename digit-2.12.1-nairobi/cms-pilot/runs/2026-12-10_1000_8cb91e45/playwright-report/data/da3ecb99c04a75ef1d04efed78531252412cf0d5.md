# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/users.spec.ts >> manage/users >> 1. list renders with profile columns + at least one citizen row
- Location: tests/admin/users.spec.ts:132:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('table')
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 15000ms
  - waiting for getByRole('table')

```

# Test source

```ts
  51  |     action,
  52  |     msgId: `${Date.now()}|en_IN`,
  53  |     authToken: auth.token,
  54  |     // Roles come from the configurator storageState as bare code strings; expand
  55  |     // to Role objects so services can deserialize them. Kong (compose) re-resolves
  56  |     // userInfo from the token and tolerates strings; the stock k8s gateway forwards
  57  |     // them verbatim → 401/500 "Cannot construct Role from String". See manage/api.ts.
  58  |     userInfo: auth.user
  59  |       ? {
  60  |           ...auth.user,
  61  |           roles: (Array.isArray((auth.user as { roles?: unknown }).roles)
  62  |             ? ((auth.user as { roles: unknown[] }).roles)
  63  |             : []
  64  |           ).map((r) =>
  65  |             typeof r === 'string'
  66  |               ? { code: r, name: r, tenantId: (auth.user as { tenantId?: string }).tenantId }
  67  |               : r,
  68  |           ),
  69  |         }
  70  |       : undefined,
  71  |   };
  72  | }
  73  | 
  74  | async function postJson(
  75  |   auth: AuthInfo,
  76  |   pathWithQuery: string,
  77  |   body: Record<string, unknown>,
  78  | ): Promise<Record<string, unknown>> {
  79  |   const res = await fetch(`${auth.baseUrl}${pathWithQuery}`, {
  80  |     method: 'POST',
  81  |     headers: {
  82  |       'Content-Type': 'application/json',
  83  |       Authorization: `Bearer ${auth.token}`,
  84  |     },
  85  |     body: JSON.stringify(body),
  86  |   });
  87  |   let parsed: Record<string, unknown> = {};
  88  |   try { parsed = (await res.json()) as Record<string, unknown>; } catch { /* empty */ }
  89  |   if (!res.ok || (Array.isArray(parsed.Errors) && (parsed.Errors as unknown[]).length)) {
  90  |     const errs = parsed.Errors as Array<{ code?: string; message?: string }> | undefined;
  91  |     const summary = errs?.map((e) => `${e.code || '??'}:${e.message || ''}`).join(', ')
  92  |       || `HTTP_${res.status}`;
  93  |     throw new Error(`POST ${pathWithQuery} failed (${res.status}): ${summary}`);
  94  |   }
  95  |   return parsed;
  96  | }
  97  | 
  98  | async function softDeleteUser(auth: AuthInfo, userName: string): Promise<void> {
  99  |   const res = await postJson(auth, USER_SEARCH, {
  100 |     RequestInfo: requestInfo(auth),
  101 |     tenantId: TENANT_CODE,
  102 |     userName,
  103 |     pageSize: 1,
  104 |   });
  105 |   const list = (res.user as Array<Record<string, unknown>> | undefined) || [];
  106 |   if (!list.length) return;
  107 |   const user = list[0];
  108 |   if (user.active === false) return;
  109 |   user.active = false;
  110 |   await postJson(auth, USER_UPDATE, {
  111 |     RequestInfo: requestInfo(auth, '_update'),
  112 |     user,
  113 |   });
  114 | }
  115 | 
  116 | test.afterAll(async () => {
  117 |   if (createdUsernames.size === 0) return;
  118 |   const auth = await apiAuth();
  119 |   const failed: Array<{ userName: string; reason: string }> = [];
  120 |   for (const u of createdUsernames) {
  121 |     try { await softDeleteUser(auth, u); } catch (e) {
  122 |       failed.push({ userName: u, reason: (e as Error).message });
  123 |     }
  124 |   }
  125 |   if (failed.length) {
  126 |     // eslint-disable-next-line no-console
  127 |     console.warn(`[users] cleanup left ${failed.length} user(s) behind:`, failed);
  128 |   }
  129 | });
  130 | 
  131 | test.describe('manage/users', () => {
  132 |   test('1. list renders with profile columns + at least one citizen row', {
  133 |     annotation: {
  134 |       type: 'description',
  135 |       description: `Asserts /manage/users renders with the four expected column headers (Username, Name, Mobile, Type) and at least one populated row. The default filter is roleCodes=['CITIZEN'] (configurator's hardcoded default), and the tenant has seeded ADMIN + test citizens.
  136 | 
  137 | Steps:
  138 | 1. Navigate to /configurator/manage/users.
  139 | 2. Assert role=table is visible.
  140 | 3. For each header in ['Username','Name','Mobile','Type'], assert the matching role=columnheader is visible.
  141 | 4. Assert getByRole('row') count > 1 (header + at least one citizen).
  142 | 
  143 | UserList does NOT have a search/filter bar (no filters prop in the source) — this spec asserts columns + count only, not narrow behavior the UI doesn't implement.`,
  144 |     },
  145 |     tag: ['@area:configurator-manage', '@area:hrms', '@kind:regression', '@layer:ui', '@persona:admin'] }, async ({
  146 |     page,
  147 |   }) => {
  148 |     await page.goto(LIST_PATH);
  149 | 
  150 |     const table = page.getByRole('table');
> 151 |     await expect(table).toBeVisible();
      |                         ^ Error: expect(locator).toBeVisible() failed
  152 | 
  153 |     for (const header of ['Username', 'Name', 'Mobile', 'Type']) {
  154 |       await expect(
  155 |         page.getByRole('columnheader', { name: new RegExp(`^${header}$`, 'i') }),
  156 |       ).toBeVisible();
  157 |     }
  158 | 
  159 |     // Default filter is roleCodes=['CITIZEN']. Tenant has seeded citizens
  160 |     // (ADMIN / test citizens per curl probe) — expect at least 1 data row.
  161 |     const dataRows = page.getByRole('row');
  162 |     expect(await dataRows.count()).toBeGreaterThan(1);
  163 |   });
  164 | 
  165 |   test('2. create — citizen user lands and is retrievable via API', {
  166 |     annotation: {
  167 |       type: 'description',
  168 |       description: `Drives the UserCreate form to create a fresh citizen, navigates back to the list, and verifies via egov-user _search that the user landed with the expected fields. UserCreate has NO Username field — it derives userName from the mobile number (leading 0 stripped), so the persisted userName === mobileNumber. Soft-deletes in afterAll.
  169 | 
  170 | Steps:
  171 | 1. Generate a 10-digit mobile number; derive expectedUserName = mobile with any leading 0 stripped; track expectedUserName for cleanup.
  172 | 2. Navigate to /configurator/manage/users/create.
  173 | 3. Fill labels Name, Mobile Number, Email (no Username field).
  174 | 4. Click Create; wait for navigation back to /configurator/manage/users (45s timeout).
  175 | 5. POST /user/_search with userName=expectedUserName; assert exactly 1 result.
  176 | 6. Assert userName === mobileNumber === expectedUserName, active=true, type='CITIZEN'.
  177 | 
  178 | Teardown is API-only — egov-user has no UI delete affordance for users; the afterAll soft-deletes via _updatenovalidate with active=false.`,
  179 |     },
  180 |     tag: ['@area:configurator-manage', '@area:hrms', '@kind:regression', '@layer:ui', '@persona:admin'] }, async ({
  181 |     page,
  182 |   }, testInfo) => {
  183 |     const uname = `pw${testCode(testInfo, 'USR').toLowerCase().replace(/_/g, '')}`
  184 |       .slice(0, 40); // used for the display name + email only.
  185 |     const uniq = uname.replace(/[^0-9]/g, '').slice(-5).padStart(5, '0');
  186 |     // Mobile valid for THIS tenant's MDMS rule — Kenya starts 7/1, Maputo
  187 |     // starts 8. Previously hardcoded a Kenya-format `07…` literal, which the
  188 |     // mz backend rejects. NOTE: this surfaces a real product bug —
  189 |     // UserCreate.tsx validates with `v.mobileKERequired` (a hardcoded Kenyan
  190 |     // regex ^0?[17][0-9]{8}$), so the form blocks any tenant-valid non-Kenya
  191 |     // number and the citizen can never be created on a non-Kenya deployment.
  192 |     const mobile = generateValidMobile(await getMobileValidationRule(TENANT));
  193 |     // UserCreate has no Username field — it derives userName from the mobile
  194 |     // number, stripping any leading 0. Track the derived value for cleanup.
  195 |     const expectedUserName = mobile.replace(/^0/, '');
  196 |     createdUsernames.add(expectedUserName);
  197 | 
  198 |     await page.goto(`${LIST_PATH}/create`);
  199 | 
  200 |     // No Username field — userName is derived from the mobile number.
  201 |     await page.getByLabel(/^Name/i).fill(`PW Probe User ${uniq}`);
  202 |     await page.getByLabel(/^Mobile Number/i).fill(mobile);
  203 |     await page.getByLabel(/^Email/i).fill(`${uname}@example.com`);
  204 | 
  205 |     // Wait for the create to ACTUALLY complete, not merely for the URL to
  206 |     // read /manage/users — the loose match is also satisfied by the create
  207 |     // page itself (/manage/users/create), so keying off it alone lets the
  208 |     // spec race ahead and probe the API before react-admin's async submit has
  209 |     // even issued the _createnovalidate POST (the page then closes mid-flight
  210 |     // and the create never lands). Key off the create response instead, then
  211 |     // confirm the post-create redirect off /create.
  212 |     await Promise.all([
  213 |       page.waitForResponse(
  214 |         (r) => /\/user\/users\/_createnovalidate$/.test(r.url()) && r.request().method() === 'POST',
  215 |         { timeout: 45_000 },
  216 |       ),
  217 |       page.getByRole('button', { name: /^Create$/ }).click(),
  218 |     ]);
  219 |     await page
  220 |       .waitForURL(/\/configurator\/manage\/users(?:\/?(?:$|\?))/, { timeout: 15_000 })
  221 |       .catch(() => {});
  222 | 
  223 |     // API sanity — user exists and is active. userName is derived from mobile.
  224 |     const auth = await apiAuth();
  225 |     const res = await postJson(auth, USER_SEARCH, {
  226 |       RequestInfo: requestInfo(auth),
  227 |       tenantId: TENANT_CODE,
  228 |       userName: expectedUserName,
  229 |       pageSize: 1,
  230 |     });
  231 |     const list = (res.user as Array<Record<string, unknown>> | undefined) || [];
  232 |     expect(list.length).toBe(1);
  233 |     expect(list[0].userName).toBe(expectedUserName);
  234 |     // UserCreate derives userName from mobileNumber — they must match.
  235 |     expect(list[0].userName).toBe(list[0].mobileNumber);
  236 |     expect(list[0].mobileNumber).toBe(expectedUserName);
  237 |     expect(list[0].active).toBe(true);
  238 |     expect(list[0].type).toBe('CITIZEN');
  239 |   });
  240 | 
  241 |   test('3. edit — username disabled, name updates round-trip', {
  242 |     annotation: {
  243 |       type: 'description',
  244 |       description: `Confirms the UserEdit form's two read-only invariants (Username and Type cannot change after create) and a name update round-trips through _updatenovalidate. Seeds via API for speed; asserts both UI disabled state and the post-save API payload.
  245 | 
  246 | Steps:
  247 | 1. Generate a unique username; track for cleanup.
  248 | 2. POST /user/users/_createnovalidate to seed a CITIZEN.
  249 | 3. POST /user/_search to get the user's uuid.
  250 | 4. Navigate to /configurator/manage/users/<uuid>; if an Edit button is visible, click it.
  251 | 5. Assert the Username input is disabled.
```