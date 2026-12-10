# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: citizen/pgr-home-layout-and-scroll.spec.ts >> citizen PGR regression — shipped fixes >> #441 — submit rating without "What was good?" boxes does not crash
- Location: tests/citizen/pgr-home-layout-and-scroll.spec.ts:125:7

# Error details

```
Error: seed: CMS-2026-860 not found on nb (HTTP 200) searching as 'EMP010' — likely ABAC scope: the caller's department/jurisdiction does not cover this complaint
```

# Test source

```ts
  1   | /**
  2   |  * Complaint seeding, driven off the discovered seed plan.
  3   |  *
  4   |  * Replaces the per-spec pattern of "log ADMIN in and hope it can ASSIGN". Two
  5   |  * facts force the shape of this file:
  6   |  *
  7   |  *  - APPLY is [CITIZEN, CSR] on every deployment, so a complaint is ALWAYS
  8   |  *    seeded as a citizen. Seeding as an employee is not a shortcut, it is a
  9   |  *    different code path that no citizen ever walks.
  10  |  *  - The ASSIGN actor and the assignee need not be the same person (on bomet
  11  |  *    they cannot be — see personas.ts), so ASSIGN takes the actor's token and
  12  |  *    the assignee's uuid from the plan rather than assuming one employee does
  13  |  *    both.
  14  |  *
  15  |  * Consequently the two halves of this file have DIFFERENT prerequisites, and
  16  |  * that separation is load-bearing: seedComplaintAsCitizen() needs only a
  17  |  * (service, locality), while driveToPendingAtLme()/driveToResolved()/
  18  |  * driveToClosedRated() need the full plan. Collapsing them made a deployment
  19  |  * with no eligible assignee unable to run tests that never assign anything.
  20  |  */
  21  | import { BASE_URL, TENANT } from './env';
  22  | import { getPersona, resolveFilingTarget, resolveSeedPlan } from './personas';
  23  | import { pgrCreate } from './launch-fixes/api';
  24  | import { provisionFreshCitizen, readProvisionedCitizen, type ProvisionedCitizen } from './citizen-provision';
  25  | 
  26  | interface CitizenIdentity {
  27  |   token: string;
  28  |   userInfo: Record<string, unknown>;
  29  |   name: string;
  30  |   mobile: string;
  31  | }
  32  | 
  33  | let citizenCache: CitizenIdentity | null = null;
  34  | /** srid -> the citizen that filed it; RATE is only open to the filer. */
  35  | const filedBy = new Map<string, CitizenIdentity>();
  36  | 
  37  | async function citizen(): Promise<CitizenIdentity> {
  38  |   if (citizenCache) return citizenCache;
  39  |   const fixture: ProvisionedCitizen = readProvisionedCitizen() ?? (await provisionFreshCitizen());
  40  |   citizenCache = {
  41  |     token: fixture.token,
  42  |     // pgr-services reads userInfo off RequestInfo, and citizen-fixture.json
  43  |     // stores only the identity — rebuild the minimum the persister needs.
  44  |     userInfo: { uuid: fixture.uuid, type: 'CITIZEN', tenantId: fixture.tenantId, userName: fixture.mobile, name: fixture.name, mobileNumber: fixture.mobile },
  45  |     name: fixture.name,
  46  |     mobile: fixture.mobile,
  47  |   };
  48  |   return citizenCache;
  49  | }
  50  | 
  51  | /**
  52  |  * The ASSIGN triple. Only the drive-to-* helpers may demand this.
  53  |  *
  54  |  * seedComplaintAsCitizen() deliberately does NOT: filing has no assignee, so
  55  |  * requiring one here would make a deployment that merely lacks an eligible
  56  |  * assignee unable to run create- or REJECT-shaped tests that never assign
  57  |  * anything. See resolveFilingTarget().
  58  |  */
  59  | async function plan(): Promise<Exclude<Awaited<ReturnType<typeof resolveSeedPlan>>, { error: string }>> {
  60  |   const p = await resolveSeedPlan();
  61  |   if ('error' in p) throw new Error(`Cannot drive this complaint through ASSIGN: ${p.error}`);
  62  |   return p;
  63  | }
  64  | 
  65  | /** What filing needs: a service and a locality, nothing about assignment. */
  66  | async function filingTarget(): Promise<{ serviceCode: string; localityCode: string }> {
  67  |   const t = await resolveFilingTarget();
  68  |   if ('error' in t) throw new Error(`Cannot file a complaint: ${t.error}`);
  69  |   return t;
  70  | }
  71  | 
  72  | async function fetchService(token: string, userInfo: Record<string, unknown>, srid: string): Promise<Record<string, unknown>> {
  73  |   const r = await fetch(`${BASE_URL}/pgr-services/v2/request/_search?tenantId=${encodeURIComponent(TENANT)}&serviceRequestId=${encodeURIComponent(srid)}`, {
  74  |     method: 'POST',
  75  |     headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  76  |     body: JSON.stringify({ RequestInfo: { apiId: 'Rainmaker', authToken: token, userInfo } }),
  77  |   });
  78  |   const j = (await r.json()) as any;
  79  |   const service = j?.ServiceWrappers?.[0]?.service;
  80  |   if (!service) {
  81  |     // Name the identity: under enforced ABAC an empty result usually means THIS
  82  |     // caller's scope filtered the complaint out, not that it doesn't exist.
  83  |     const who = (userInfo as { userName?: unknown })?.userName ?? 'unknown';
> 84  |     throw new Error(
      |           ^ Error: seed: CMS-2026-860 not found on nb (HTTP 200) searching as 'EMP010' — likely ABAC scope: the caller's department/jurisdiction does not cover this complaint
  85  |       `seed: ${srid} not found on ${TENANT} (HTTP ${r.status}) searching as '${String(who)}' — ` +
  86  |         `likely ABAC scope: the caller's department/jurisdiction does not cover this complaint`,
  87  |     );
  88  |   }
  89  |   return service;
  90  | }
  91  | 
  92  | /** POST a workflow transition and assert the state it must land in. */
  93  | async function transition(
  94  |   srid: string,
  95  |   token: string,
  96  |   userInfo: Record<string, unknown>,
  97  |   workflow: Record<string, unknown>,
  98  |   expectStatus: string,
  99  |   actorLabel: string,
  100 |   mutate?: (service: Record<string, unknown>) => void,
  101 | ): Promise<void> {
  102 |   const service = await fetchService(token, userInfo, srid);
  103 |   mutate?.(service);
  104 |   const r = await fetch(`${BASE_URL}/pgr-services/v2/request/_update?tenantId=${encodeURIComponent(TENANT)}`, {
  105 |     method: 'POST',
  106 |     headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  107 |     body: JSON.stringify({ RequestInfo: { apiId: 'Rainmaker', authToken: token, userInfo }, service, workflow }),
  108 |   });
  109 |   if (!r.ok) {
  110 |     throw new Error(`seed: ${String(workflow.action)} ${srid} as ${actorLabel} failed: HTTP ${r.status} ${(await r.text()).slice(0, 400)}`);
  111 |   }
  112 |   const status = ((await r.json()) as any)?.ServiceWrappers?.[0]?.service?.applicationStatus;
  113 |   if (status !== expectStatus) {
  114 |     throw new Error(`seed: ${String(workflow.action)} ${srid} as ${actorLabel} landed in ${status}, expected ${expectStatus}`);
  115 |   }
  116 | }
  117 | 
  118 | export async function seedComplaintAsCitizen(opts?: {
  119 |   serviceCode?: string;
  120 |   localityCode?: string;
  121 |   description?: string;
  122 |   geoLocation?: { latitude?: number; longitude?: number };
  123 |   /** Files already in FileStore to attach to the complaint. */
  124 |   documents?: Array<{ fileStoreId: string; documentType?: string }>;
  125 | }): Promise<{ srid: string; status: string }> {
  126 |   // Resolved only when the caller left something to resolve — a spec that pins
  127 |   // both is asking for one specific complaint and should not be gated on the
  128 |   // deployment's ability to produce a default one.
  129 |   const target =
  130 |     opts?.serviceCode && opts?.localityCode
  131 |       ? { serviceCode: opts.serviceCode, localityCode: opts.localityCode }
  132 |       : await filingTarget();
  133 |   const who = await citizen();
  134 |   const result = await pgrCreate({
  135 |     baseUrl: BASE_URL,
  136 |     auth: { token: who.token, userInfo: who.userInfo },
  137 |     tenantId: TENANT,
  138 |     serviceCode: opts?.serviceCode ?? target.serviceCode,
  139 |     localityCode: opts?.localityCode ?? target.localityCode,
  140 |     description: opts?.description ?? `seed complaint — ${new Date().toISOString()}`,
  141 |     citizenName: who.name,
  142 |     citizenPhone: who.mobile,
  143 |     geoLocation: opts?.geoLocation,
  144 |     documents: opts?.documents,
  145 |   });
  146 |   filedBy.set(result.serviceRequestId, who);
  147 |   return { srid: result.serviceRequestId, status: result.applicationStatus };
  148 | }
  149 | 
  150 | export async function driveToPendingAtLme(srid: string, assigneeUuid?: string): Promise<void> {
  151 |   const p = await plan();
  152 |   const assignee = assigneeUuid ?? p.assigneeUuid;
  153 |   await transition(
  154 |     srid,
  155 |     p.actor.token,
  156 |     p.actor.userInfo,
  157 |     { action: 'ASSIGN', assignes: [assignee], comments: 'seed assign' },
  158 |     'PENDINGATLME',
  159 |     `${p.actor.username} -> assignee ${assigneeUuid ? assignee : p.assigneeCode}`,
  160 |   );
  161 | }
  162 | 
  163 | export async function driveToResolved(srid: string): Promise<void> {
  164 |   // RESOLVE is role-gated (PGR_LME), not assignee-gated, so any credentialed
  165 |   // LME can close it out — which matters where the assignee's password is
  166 |   // unknown and only its uuid was ever needed.
  167 |   const lme = await getPersona('lme');
  168 |   await transition(srid, lme.token, lme.userInfo, { action: 'RESOLVE', comments: 'seed resolve' }, 'RESOLVED', lme.username);
  169 | }
  170 | 
  171 | export async function driveToClosedRated(srid: string, rating: number): Promise<void> {
  172 |   const who = filedBy.get(srid) ?? (await citizen());
  173 |   await transition(
  174 |     srid,
  175 |     who.token,
  176 |     who.userInfo,
  177 |     { action: 'RATE', comments: 'seed rating' },
  178 |     'CLOSEDAFTERRESOLUTION',
  179 |     `citizen ${who.mobile}`,
  180 |     (service) => {
  181 |       service.rating = rating;
  182 |     },
  183 |   );
  184 | }
```