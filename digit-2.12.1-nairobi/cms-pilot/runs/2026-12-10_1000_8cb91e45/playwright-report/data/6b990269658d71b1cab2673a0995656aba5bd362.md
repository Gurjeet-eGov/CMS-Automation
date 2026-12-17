# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: api/pgr-lifecycle.spec.ts >> PGR lifecycle — API only >> 4 — admin resolves complaint
- Location: tests/api/pgr-lifecycle.spec.ts:318:7

# Error details

```
TypeError: Cannot read properties of undefined (reading 'service')
```

# Test source

```ts
  1   | /**
  2   |  * PGR Lifecycle — API-only
  3   |  *
  4   |  * Tests the complete PGR complaint lifecycle using only API calls (no browser):
  5   |  *   1. Acquire admin + citizen tokens
  6   |  *   2. Citizen creates complaint
  7   |  *   3. Admin assigns complaint
  8   |  *   4. Admin resolves complaint
  9   |  *   5. Citizen verifies resolved status
  10  |  *
  11  |  * Run: npx playwright test tests/specs/pgr-lifecycle-api.spec.ts
  12  |  */
  13  | import { test, expect } from '../utils/session-test';
  14  | import { getDigitToken } from '../utils/auth';
  15  | import { getPrincipal } from '../utils/employee-ui';
  16  | import { resolvePersona, resolveSeedPlan } from '../utils/personas';
  17  | import {
  18  |   BASE_URL, TENANT, ROOT_TENANT,
  19  |   ADMIN_USER, ADMIN_PASS,
  20  |   DEFAULT_PASSWORD,
  21  |   GRO_USER, GRO_PASS, EMPLOYEE_USER, EMPLOYEE_PASS,
  22  |   SERVICE_CODE, LOCALITY_CODE,
  23  |   generateCitizenPhone,
  24  | } from '../utils/env'; import { resolveCitizenOtp } from '../utils/otp';
  25  | 
  26  | const CITIZEN_PHONE = generateCitizenPhone();
  27  | const CITIZEN_NAME = 'E2E API Citizen';
  28  | 
  29  | /** Fetch the full PGR service object (needed for _update calls). */
  30  | async function fetchComplaint(token: string, userInfo: Record<string, unknown>, serviceRequestId: string): Promise<any> {
  31  |   const resp = await fetch(
  32  |     `${BASE_URL}/pgr-services/v2/request/_search?tenantId=${TENANT}&serviceRequestId=${serviceRequestId}`,
  33  |     {
  34  |       method: 'POST',
  35  |       headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  36  |       body: JSON.stringify({ RequestInfo: { apiId: 'Rainmaker', authToken: token, userInfo } }),
  37  |     },
  38  |   );
  39  |   const data: any = await resp.json();
> 40  |   return data.ServiceWrappers[0].service;
      |                                  ^ TypeError: Cannot read properties of undefined (reading 'service')
  41  | }
  42  | 
  43  | /** Register a citizen via OTP flow and return token. */
  44  | async function registerCitizen(phone: string): Promise<{ token: string; userInfo: Record<string, unknown> }> {
  45  |   const otpSentAt = Date.now(); // send OTP; utils/otp.ts resolves it (SMS sink, else FIXED_OTP)
  46  |   await fetch(`${BASE_URL}/user-otp/v1/_send`, {
  47  |     method: 'POST',
  48  |     headers: { 'Content-Type': 'application/json' },
  49  |     body: JSON.stringify({
  50  |       otp: { mobileNumber: phone, tenantId: ROOT_TENANT, type: 'login', userType: 'CITIZEN' },
  51  |     }),
  52  |   });
  53  | 
  54  |   const otp = await resolveCitizenOtp(phone, otpSentAt); // try login first (citizen may already exist)
  55  |   let resp = await fetch(`${BASE_URL}/user/oauth/token`, {
  56  |     method: 'POST',
  57  |     headers: {
  58  |       'Content-Type': 'application/x-www-form-urlencoded',
  59  |       Authorization: 'Basic ZWdvdi11c2VyLWNsaWVudDo=',
  60  |     },
  61  |     body: new URLSearchParams({
  62  |       grant_type: 'password', username: phone, password: otp,
  63  |       tenantId: ROOT_TENANT, scope: 'read', userType: 'CITIZEN',
  64  |     }).toString(),
  65  |   });
  66  | 
  67  |   if (!resp.ok) {
  68  |     // Register with a valid password (DIGIT requires 8+ chars with upper/lower/digit/special).
  69  |     // The otpReference validates against the mock OTP service.
  70  |     // After registration, OAuth login uses the OTP as password for CITIZEN userType.
  71  |     await fetch(`${BASE_URL}/user/citizen/_create`, {
  72  |       method: 'POST',
  73  |       headers: { 'Content-Type': 'application/json' },
  74  |       body: JSON.stringify({
  75  |         RequestInfo: { apiId: 'Rainmaker' },
  76  |         user: {
  77  |           name: CITIZEN_NAME,
  78  |           userName: phone,
  79  |           mobileNumber: phone,
  80  |           password: DEFAULT_PASSWORD,
  81  |           tenantId: ROOT_TENANT,
  82  |           type: 'CITIZEN',
  83  |           roles: [{ code: 'CITIZEN', name: 'Citizen', tenantId: ROOT_TENANT }],
  84  |           otpReference: otp,
  85  |         },
  86  |       }),
  87  |     });
  88  | 
  89  |     resp = await fetch(`${BASE_URL}/user/oauth/token`, {
  90  |       method: 'POST',
  91  |       headers: {
  92  |         'Content-Type': 'application/x-www-form-urlencoded',
  93  |         Authorization: 'Basic ZWdvdi11c2VyLWNsaWVudDo=',
  94  |       },
  95  |       body: new URLSearchParams({
  96  |         grant_type: 'password', username: phone, password: otp,
  97  |         tenantId: ROOT_TENANT, scope: 'read', userType: 'CITIZEN',
  98  |       }).toString(),
  99  |     });
  100 |   }
  101 | 
  102 |   const data: any = await resp.json();
  103 |   return { token: data.access_token, userInfo: data.UserRequest };
  104 | }
  105 | 
  106 | test.describe.serial('PGR lifecycle — API only', () => {
  107 |   let adminToken: string;
  108 |   let adminUserInfo: Record<string, unknown>;
  109 |   // PGR workflow gates actions by role: ASSIGN needs GRO, RESOLVE needs PGR_LME.
  110 |   // ADMIN/SUPERUSER is authorized for neither, so each transition is driven by
  111 |   // the persona the deployment actually requires.
  112 |   let groToken: string;
  113 |   let groUserInfo: Record<string, unknown>;
  114 |   let lmeToken: string;
  115 |   let lmeUserInfo: Record<string, unknown>;
  116 |   let citizenToken: string;
  117 |   let citizenUserInfo: Record<string, unknown>;
  118 |   let serviceRequestId: string;
  119 | 
  120 |   test('1 — acquire admin and citizen tokens', {
  121 |     annotation: {
  122 |       type: 'description',
  123 |       description: `Token-acquisition step of the API-only PGR lifecycle. Logs the configured ADMIN user in (root tenant) and registers a brand-new citizen via the OTP/registration helper using a freshly-generated phone — so the lifecycle has both ends of the request/resolve flow.
  124 | 
  125 | Steps:
  126 | 1. Call getDigitToken with ROOT_TENANT, ADMIN_USER, ADMIN_PASS; assert the response contains an access_token.
  127 | 2. Stash adminToken + adminUserInfo for later steps.
  128 | 3. Call registerCitizen(CITIZEN_PHONE) which sends OTP, then either logs in or creates the citizen + retries login.
  129 | 4. Assert the citizen response has a token; stash citizenToken + citizenUserInfo.
  130 | 
  131 | First link in a serial chain — every later step skips if this fails.`,
  132 |     },
  133 |     tag: ['@area:pgr', '@kind:lifecycle', '@layer:api', '@persona:cross'] }, async () => {
  134 |     const adminResp = await getDigitToken({
  135 |       tenant: ROOT_TENANT,
  136 |       username: ADMIN_USER,
  137 |       password: ADMIN_PASS,
  138 |     });
  139 |     expect(adminResp.access_token).toBeTruthy();
  140 |     adminToken = adminResp.access_token;
```