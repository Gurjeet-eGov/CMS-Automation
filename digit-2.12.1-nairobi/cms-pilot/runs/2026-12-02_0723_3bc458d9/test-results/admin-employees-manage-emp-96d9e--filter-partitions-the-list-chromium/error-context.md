# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/employees.spec.ts >> manage/employees >> 1. list renders; search narrows to the matching row; Status filter partitions the list
- Location: tests/admin/employees.spec.ts:212:7

# Error details

```
Error: POST /egov-hrms/employees/_search?tenantId=nb&limit=500&offset=0 failed (401): InvalidAccessTokenException:InvalidAccessTokenException
```

# Test source

```ts
  96  | /**
  97  |  * Obtain a FRESH, fully-resolved API token via a direct OAuth password grant
  98  |  * (ADMIN@ROOT_TENANT). Use this — not loadAuth() — for API assertions/teardown
  99  |  * that hit RBAC-ENFORCED endpoints (e.g. /user/_search, /user/users/_*).
  100 |  *
  101 |  * Why: the configurator storageState token (loadAuth) resolves to INSUFFICIENT
  102 |  * roles on a fail-closed gateway. The k8s Spring gateway RBAC-checks /user/_search
  103 |  * against the token's *resolved* roles and returns 401 ("not authorized"), so the
  104 |  * `create — citizen user` verify step fails on k3s while passing on Compose (whose
  105 |  * Kong treats /user/_search as auth-optional). A password-grant login resolves the
  106 |  * operator's real roles (SUPERUSER/EMPLOYEE — both granted /user/_search), so the
  107 |  * check passes on BOTH stacks. The UI create flow still uses the configurator
  108 |  * session; only the API verify/teardown uses this token. Refs #1160.
  109 |  */
  110 | export async function apiAuth(): Promise<AuthInfo> {
  111 |   // One admin family and one tenant chain, from env.ts (env var -> profile -> floor).
  112 |   const baseUrl = BASE_URL;
  113 |   const rootTenant = ROOT_TENANT;
  114 |   const body = new URLSearchParams({
  115 |     username: ADMIN_USER,
  116 |     password: ADMIN_PASS,
  117 |     grant_type: 'password',
  118 |     scope: 'read',
  119 |     tenantId: rootTenant,
  120 |     userType: 'EMPLOYEE',
  121 |   });
  122 |   const res = await fetch(`${baseUrl}/user/oauth/token`, {
  123 |     method: 'POST',
  124 |     headers: {
  125 |       'Content-Type': 'application/x-www-form-urlencoded',
  126 |       // egov-user-client:(no secret) — the stock DIGIT OAuth basic header
  127 |       Authorization: 'Basic ZWdvdi11c2VyLWNsaWVudDo=',
  128 |     },
  129 |     body,
  130 |   });
  131 |   if (!res.ok) throw new Error(`apiAuth OAuth login failed (${res.status}): ${await res.text()}`);
  132 |   const j = (await res.json()) as { access_token: string; UserRequest?: Record<string, unknown> };
  133 |   return { token: j.access_token, user: j.UserRequest || null, tenant: rootTenant, baseUrl };
  134 | }
  135 | 
  136 | export function buildRequestInfo(auth: AuthInfo, action?: string): Record<string, unknown> {
  137 |   return {
  138 |     apiId: 'Rainmaker',
  139 |     ver: '1.0',
  140 |     ts: Date.now(),
  141 |     action,
  142 |     msgId: `${Date.now()}|en_IN`,
  143 |     authToken: auth.token,
  144 |     // The configurator storageState stores roles as bare code strings; services
  145 |     // deserialize RequestInfo.userInfo.roles into Role objects. Compose's Kong
  146 |     // re-resolves userInfo from the token so string roles are tolerated, but the
  147 |     // stock k8s gateway forwards the body verbatim → mdms/tenant/user 500
  148 |     // ("Cannot construct Role from String"). Expand to Role objects so the harness
  149 |     // sends a well-formed request to either gateway.
  150 |     userInfo: auth.user
  151 |       ? {
  152 |           ...auth.user,
  153 |           roles: (Array.isArray((auth.user as { roles?: unknown }).roles)
  154 |             ? ((auth.user as { roles: unknown[] }).roles)
  155 |             : []
  156 |           ).map((r) =>
  157 |             typeof r === 'string'
  158 |               ? { code: r, name: r, tenantId: (auth.user as { tenantId?: string }).tenantId }
  159 |               : r,
  160 |           ),
  161 |         }
  162 |       : undefined,
  163 |   };
  164 | }
  165 | 
  166 | interface ApiError { code?: string; message?: string }
  167 | 
  168 | async function postJson<T>(
  169 |   auth: AuthInfo,
  170 |   pathWithQuery: string,
  171 |   body: Record<string, unknown>,
  172 | ): Promise<T> {
  173 |   const url = `${auth.baseUrl}${pathWithQuery}`;
  174 |   const res = await fetch(url, {
  175 |     method: 'POST',
  176 |     headers: {
  177 |       'Content-Type': 'application/json',
  178 |       Authorization: `Bearer ${auth.token}`,
  179 |     },
  180 |     body: JSON.stringify(body),
  181 |   });
  182 | 
  183 |   // The configurator expects JSON for every endpoint we call.
  184 |   let parsed: Record<string, unknown> = {};
  185 |   try {
  186 |     parsed = (await res.json()) as Record<string, unknown>;
  187 |   } catch {
  188 |     // Fall through — empty bodies are fine for some 204-ish paths.
  189 |   }
  190 | 
  191 |   if (!res.ok || (parsed.Errors as ApiError[] | undefined)?.length) {
  192 |     const errors = (parsed.Errors as ApiError[]) || [
  193 |       { code: `HTTP_${res.status}`, message: (parsed.message as string) || res.statusText },
  194 |     ];
  195 |     const summary = errors.map((e) => `${e.code || '??'}:${e.message || ''}`).join(', ');
> 196 |     throw new Error(`POST ${pathWithQuery} failed (${res.status}): ${summary}`);
      |           ^ Error: POST /egov-hrms/employees/_search?tenantId=nb&limit=500&offset=0 failed (401): InvalidAccessTokenException:InvalidAccessTokenException
  197 |   }
  198 | 
  199 |   return parsed as T;
  200 | }
  201 | 
  202 | // --- MDMS v2 ---
  203 | 
  204 | export async function mdmsSearch(
  205 |   auth: AuthInfo,
  206 |   tenantId: string,
  207 |   schemaCode: string,
  208 |   options?: {
  209 |     limit?: number;
  210 |     offset?: number;
  211 |     uniqueIdentifiers?: string[];
  212 |     isActive?: boolean;
  213 |   },
  214 | ): Promise<MdmsRecord[]> {
  215 |   const criteria: Record<string, unknown> = {
  216 |     tenantId,
  217 |     schemaCode,
  218 |     limit: options?.limit ?? 100,
  219 |     offset: options?.offset ?? 0,
  220 |   };
  221 |   if (options?.uniqueIdentifiers?.length) {
  222 |     criteria.uniqueIdentifiers = options.uniqueIdentifiers;
  223 |   }
  224 |   // Push isActive to the SERVER so limit/offset paginate over the FILTERED set
  225 |   // — same contract the configurator's DigitApiClient.mdmsSearch uses. Without
  226 |   // it, a tenant polluted with soft-deleted rows (e.g. thousands of PW_ test
  227 |   // leftovers) spends the whole page on inactive records and a caller doing
  228 |   // `.find(r => r.isActive !== false)` over the page gets nothing, even though
  229 |   // the active rows exist. Optional — omitting it preserves the legacy
  230 |   // unfiltered behaviour for existing call sites.
  231 |   if (options?.isActive !== undefined) {
  232 |     criteria.isActive = options.isActive;
  233 |   }
  234 |   const data = await postJson<{ mdms?: MdmsRecord[] }>(
  235 |     auth,
  236 |     '/mdms-v2/v2/_search',
  237 |     { RequestInfo: buildRequestInfo(auth), MdmsCriteria: criteria },
  238 |   );
  239 |   return data.mdms || [];
  240 | }
  241 | 
  242 | export async function mdmsCreate(
  243 |   auth: AuthInfo,
  244 |   tenantId: string,
  245 |   schemaCode: string,
  246 |   uniqueIdentifier: string,
  247 |   recordData: Record<string, unknown>,
  248 | ): Promise<MdmsRecord> {
  249 |   const data = await postJson<{ mdms?: MdmsRecord[] }>(
  250 |     auth,
  251 |     `/mdms-v2/v2/_create/${schemaCode}`,
  252 |     {
  253 |       RequestInfo: buildRequestInfo(auth),
  254 |       Mdms: {
  255 |         tenantId,
  256 |         schemaCode,
  257 |         uniqueIdentifier,
  258 |         data: recordData,
  259 |         isActive: true,
  260 |       },
  261 |     },
  262 |   );
  263 |   return (data.mdms || [])[0] as MdmsRecord;
  264 | }
  265 | 
  266 | export async function mdmsUpdate(
  267 |   auth: AuthInfo,
  268 |   record: MdmsRecord,
  269 |   isActive: boolean,
  270 | ): Promise<MdmsRecord> {
  271 |   const data = await postJson<{ mdms?: MdmsRecord[] }>(
  272 |     auth,
  273 |     `/mdms-v2/v2/_update/${record.schemaCode}`,
  274 |     {
  275 |       RequestInfo: buildRequestInfo(auth),
  276 |       Mdms: {
  277 |         tenantId: record.tenantId,
  278 |         schemaCode: record.schemaCode,
  279 |         uniqueIdentifier: record.uniqueIdentifier,
  280 |         id: record.id,
  281 |         data: record.data,
  282 |         auditDetails: record.auditDetails,
  283 |         isActive,
  284 |       },
  285 |     },
  286 |   );
  287 |   return (data.mdms || [])[0] as MdmsRecord;
  288 | }
  289 | 
  290 | // --- PGR ---
  291 | 
  292 | export interface PgrSearchOptions {
  293 |   serviceRequestId?: string;
  294 |   status?: string;
  295 |   limit?: number;
  296 |   offset?: number;
```