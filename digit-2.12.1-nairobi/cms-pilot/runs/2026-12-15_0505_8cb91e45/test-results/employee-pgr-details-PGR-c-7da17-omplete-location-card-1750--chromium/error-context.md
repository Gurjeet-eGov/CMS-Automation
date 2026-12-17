# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: employee/pgr-details.spec.ts >> PGR complaint details — Flow 5 render slice >> Story 5.location — optional coordinates hide/show the complete location card (#1750)
- Location: tests/employee/pgr-details.spec.ts:302:7

# Error details

```
Error: No persona 'inbox-viewer' on nb: needs the GRO role AND jurisdiction covering the seed locality — the seed WARD itself in the HRMS jurisdiction list, or the SUPERVISOR role (jurisdiction=ALL); PGR matches jurisdiction EXACTLY against the complaint locality, a root-level jurisdiction covers nothing — AND an HRMS department that owns at least one complaint type (the inbox filters on the viewer's department too, so a department owning no service can never show a seeded complaint). Logged in and inspected: EMP010[roles=DIRECTOR|EMPLOYEE|PGR_LME depts=security_and_compliance jurisdictions=NAIROBI_CITY], EMP125[roles=CSR|EMPLOYEE|GRO depts=inclusivity_public_participation_and_customer_service jurisdictions=NAIROBI_CITY], EMP910[roles=CSR|GRO|PGR_LME|SUPERVISOR depts=security_and_compliance jurisdictions=NAIROBI_CITY], ADMIN[roles=ACCOUNT_ADMIN|CITIZEN|CSR|DGRO|EMPLOYEE|GRO|INTERNAL_MICROSERVICE_ROLE|LOC_ADMIN|MDMS_ADMIN|PGR_LME|SUPERUSER depts=DEPT_1|DEPT_3|CENTER jurisdictions=nb], EMP009[roles=DIRECTOR|EMPLOYEE|PGR_LME depts=security_and_compliance jurisdictions=NAIROBI_CITY], EMP011[roles=CHIEF_OFFICER|EMPLOYEE depts=security_and_compliance jurisdictions=NAIROBI_CITY]. Point the matching env var (EMPLOYEE_USER / GRO_USER / WARD_CSR_USER / PERSONA_CANDIDATES) at a real persona, or seed one — this is a deployment/seed gap, not an app bug.
```

# Test source

```ts
  397 |   }
  398 | }
  399 | 
  400 | function whyUnresolved(key: PersonaKey, tried: ResolvedPersona[], profile?: DeploymentProfile): string {
  401 |   const seen = tried.length
  402 |     // Jurisdictions are printed because two of the keys below are gated on them
  403 |     // — a reader told "needs a jurisdiction at the hierarchy root" cannot act on
  404 |     // that without seeing which jurisdictions the rejected candidates did hold.
  405 |     ? tried
  406 |         .map(
  407 |           (p) =>
  408 |             `${p.username}[roles=${p.roles.join('|') || 'none'} depts=${p.departments.join('|') || 'none'} ` +
  409 |             `jurisdictions=${p.jurisdictions.join('|') || 'none'}]`,
  410 |         )
  411 |         .join(', ')
  412 |     : 'nobody — no candidate credential logged in at all';
  413 |   const need: Record<PersonaKey, string> = {
  414 |     employee: 'the EMPLOYEE or SUPERUSER role',
  415 |     gro: 'the GRO role',
  416 |     'gro-with-department': 'the GRO role AND an HRMS department assignment',
  417 |     lme: 'the PGR_LME role',
  418 |     'ward-scoped-csr': 'the CSR role AND an HRMS jurisdiction below the hierarchy root',
  419 |     // Must state exactly what matches() checks, or the reader onboards the
  420 |     // wrong thing: it said "GRO (or PGR_LME)" when PGR_LME alone never
  421 |     // satisfies it, and omitted the department clause entirely.
  422 |     'inbox-viewer':
  423 |       'the GRO role AND jurisdiction covering the seed locality — the seed WARD itself in the HRMS jurisdiction list, or ' +
  424 |       'the SUPERVISOR role (jurisdiction=ALL); PGR matches jurisdiction EXACTLY against the complaint locality, a root-level ' +
  425 |       "jurisdiction covers nothing — AND an HRMS department that owns at least one complaint type (the inbox filters on the " +
  426 |       "viewer's department too, so a department owning no service can never show a seeded complaint)",
  427 |   };
  428 |   return (
  429 |     `No persona '${key}' on ${tenantsOf(profile).city}: needs ${need[key]}. Logged in and inspected: ${seen}. ` +
  430 |     'Point the matching env var (EMPLOYEE_USER / GRO_USER / WARD_CSR_USER / PERSONA_CANDIDATES) at a real ' +
  431 |     'persona, or seed one — this is a deployment/seed gap, not an app bug.'
  432 |   );
  433 | }
  434 | 
  435 | // ── public API ───────────────────────────────────────────────────────────────
  436 | 
  437 | const resolvedCache = new Map<PersonaKey, ResolvedPersona | null>();
  438 | const diagnostics = new Map<PersonaKey, string>();
  439 | 
  440 | export async function resolvePersona(key: PersonaKey, opts?: { profile?: DeploymentProfile }): Promise<ResolvedPersona | null> {
  441 |   if (resolvedCache.has(key)) return resolvedCache.get(key)!;
  442 |   const profile = opts?.profile ?? getProfile();
  443 | 
  444 |   const codes = (await employeesAtTenant(tenantsOf(profile))).map((e) => e.code).sort();
  445 |   const inspected: ResolvedPersona[] = [];
  446 |   let found: ResolvedPersona | null = null;
  447 | 
  448 |   // profile-setup already swept every candidate and recorded who satisfied this
  449 |   // key, so re-deriving it here means ONE login instead of the whole sweep.
  450 |   //
  451 |   // This matters far more than it looks. resolvedCache is per-process, and
  452 |   // Playwright starts a FRESH worker after every failing test — so without this
  453 |   // each failure throws the cache away and the next test re-tries every
  454 |   // candidate credential again. On a deployment with ~50 HRMS employees that is
  455 |   // ~50 auth calls per persona per test; the auth service starts refusing them,
  456 |   // which makes more tests fail, which spawns more workers. One real failure
  457 |   // snowballs into "no candidate credential logged in at all" everywhere. Seen
  458 |   // live on bomet: 23 failures became 46 that way.
  459 |   //
  460 |   // Passwords are deliberately absent from the profile, so match the recorded
  461 |   // username back to a candidate (which carries the credential) rather than
  462 |   // trusting the summary alone. If that one login fails — rotated password,
  463 |   // deactivated user — fall through to the full sweep below.
  464 |   const recorded = profile.personas?.resolved?.[key]?.username;
  465 |   if (recorded) {
  466 |     const candidate = candidateCredentials(codes, tenantsOf(profile)).find((c) => c.username === recorded);
  467 |     if (candidate) {
  468 |       const principal = await login(candidate);
  469 |       if (principal) {
  470 |         const persona = await toResolved(candidate, principal, tenantsOf(profile));
  471 |         if (await matches(key, persona, profile)) {
  472 |           resolvedCache.set(key, persona);
  473 |           return persona;
  474 |         }
  475 |       }
  476 |     }
  477 |   }
  478 | 
  479 |   for (const candidate of candidateCredentials(codes, tenantsOf(profile))) {
  480 |     const principal = await login(candidate);
  481 |     if (!principal) continue;
  482 |     const persona = await toResolved(candidate, principal, tenantsOf(profile));
  483 |     inspected.push(persona);
  484 |     if (await matches(key, persona, profile)) {
  485 |       found = persona;
  486 |       break;
  487 |     }
  488 |   }
  489 | 
  490 |   if (!found) diagnostics.set(key, whyUnresolved(key, inspected, profile));
  491 |   resolvedCache.set(key, found);
  492 |   return found;
  493 | }
  494 | 
  495 | export async function getPersona(key: PersonaKey, opts?: { profile?: DeploymentProfile }): Promise<ResolvedPersona> {
  496 |   const p = await resolvePersona(key, opts);
> 497 |   if (!p) throw new Error(diagnostics.get(key) ?? whyUnresolved(key, []));
      |                 ^ Error: No persona 'inbox-viewer' on nb: needs the GRO role AND jurisdiction covering the seed locality — the seed WARD itself in the HRMS jurisdiction list, or the SUPERVISOR role (jurisdiction=ALL); PGR matches jurisdiction EXACTLY against the complaint locality, a root-level jurisdiction covers nothing — AND an HRMS department that owns at least one complaint type (the inbox filters on the viewer's department too, so a department owning no service can never show a seeded complaint). Logged in and inspected: EMP010[roles=DIRECTOR|EMPLOYEE|PGR_LME depts=security_and_compliance jurisdictions=NAIROBI_CITY], EMP125[roles=CSR|EMPLOYEE|GRO depts=inclusivity_public_participation_and_customer_service jurisdictions=NAIROBI_CITY], EMP910[roles=CSR|GRO|PGR_LME|SUPERVISOR depts=security_and_compliance jurisdictions=NAIROBI_CITY], ADMIN[roles=ACCOUNT_ADMIN|CITIZEN|CSR|DGRO|EMPLOYEE|GRO|INTERNAL_MICROSERVICE_ROLE|LOC_ADMIN|MDMS_ADMIN|PGR_LME|SUPERUSER depts=DEPT_1|DEPT_3|CENTER jurisdictions=nb], EMP009[roles=DIRECTOR|EMPLOYEE|PGR_LME depts=security_and_compliance jurisdictions=NAIROBI_CITY], EMP011[roles=CHIEF_OFFICER|EMPLOYEE depts=security_and_compliance jurisdictions=NAIROBI_CITY]. Point the matching env var (EMPLOYEE_USER / GRO_USER / WARD_CSR_USER / PERSONA_CANDIDATES) at a real persona, or seed one — this is a deployment/seed gap, not an app bug.
  498 |   return p;
  499 | }
  500 | 
  501 | /** Why `key` could not be resolved. Empty until resolvePersona has tried. */
  502 | export function personaDiagnostic(key: PersonaKey, profile?: DeploymentProfile): string {
  503 |   return diagnostics.get(key) ?? '';
  504 | }
  505 | 
  506 | /**
  507 |  * The serviceCodes this persona's department(s) own, i.e. the complaints they can
  508 |  * actually SEE in their inbox.
  509 |  *
  510 |  * The PGR inbox scopes by the viewer's department as well as their jurisdiction,
  511 |  * so seeding an arbitrary serviceCode (e.g. the seed plan's, which is chosen for
  512 |  * ASSIGN-ability) can produce a complaint the viewer is structurally blind to.
  513 |  * That is exactly what happened on bomet: the inbox viewer's department is ENV
  514 |  * while the seed plan's RudeBehavior belongs to WATER_ENV, so the inbox showed
  515 |  * other rows but never the seeded ones. It passed on mz.maputo only because
  516 |  * EMP001 happens to hold the department that owns the seed's service.
  517 |  */
  518 | export function serviceCodesFor(p: ResolvedPersona, profile?: DeploymentProfile): string[] {
  519 |   const prof = profile ?? getProfile();
  520 |   return (prof.complaintTypes?.services ?? [])
  521 |     .filter((s) => p.departments.includes(s.department))
  522 |     .map((s) => s.serviceCode);
  523 | }
  524 | 
  525 | function redact(p: ResolvedPersona): PersonaSummary {
  526 |   // Passwords and tokens never reach disk — the profile is an artefact a run
  527 |   // uploads. `source` is enough to re-derive the credential at use time.
  528 |   return {
  529 |     username: p.username,
  530 |     tenant: p.tenant,
  531 |     uuid: p.uuid,
  532 |     roles: p.roles,
  533 |     departments: p.departments,
  534 |     jurisdictions: p.jurisdictions,
  535 |     source: p.source,
  536 |   };
  537 | }
  538 | 
  539 | /** Resolve every persona for the profile writer. Used by discoverProfile(). */
  540 | export async function resolvePersonasForProfile(profile: DeploymentProfile): Promise<{
  541 |   resolved: Record<string, PersonaSummary | null>;
  542 |   unresolvedDiagnostics: Record<string, string>;
  543 | }> {
  544 |   const resolved: Record<string, PersonaSummary | null> = {};
  545 |   const unresolvedDiagnostics: Record<string, string> = {};
  546 |   for (const key of PERSONA_KEYS) {
  547 |     const p = await resolvePersona(key, { profile });
  548 |     resolved[key] = p ? redact(p) : null;
  549 |     if (!p) unresolvedDiagnostics[key] = personaDiagnostic(key, profile);
  550 |   }
  551 |   return { resolved, unresolvedDiagnostics };
  552 | }
  553 | 
  554 | // ── filing ───────────────────────────────────────────────────────────────────
  555 | 
  556 | /** The whole of what pgr-services needs to accept a CREATE. */
  557 | export interface FilingTarget {
  558 |   serviceCode: string;
  559 |   localityCode: string;
  560 | }
  561 | 
  562 | /** Services in a stable order, SERVICE_CODE first when it exists. */
  563 | function orderedServices(profile: DeploymentProfile): DeploymentProfile['complaintTypes']['services'] {
  564 |   const preferred = process.env.SERVICE_CODE?.trim();
  565 |   return [...profile.complaintTypes.services].sort((a, b) => {
  566 |     if (a.serviceCode === preferred) return -1;
  567 |     if (b.serviceCode === preferred) return 1;
  568 |     return a.serviceCode.localeCompare(b.serviceCode);
  569 |   });
  570 | }
  571 | 
  572 | function localityFor(profile: DeploymentProfile): string | { error: string } {
  573 |   const localityCode = profile.pgr.seedLocalityCode ?? profile.boundary.leafCode;
  574 |   if (!localityCode) {
  575 |     return { error: `No locality on ${tenantsOf(profile).city}: boundary hierarchy ${profile.boundary.hierarchyType ?? '(none)'} yielded no leaf, so a complaint has nowhere to be filed.` };
  576 |   }
  577 |   return localityCode;
  578 | }
  579 | 
  580 | /**
  581 |  * What a CITIZEN needs in order to file — and nothing more.
  582 |  *
  583 |  * Deliberately weaker than resolveSeedPlan(). Filing is APPLY, which pgr-services
  584 |  * gates on a serviceCode and a locality; it neither knows nor cares whether an
  585 |  * employee exists who could later be ASSIGNed the result. Routing filing through
  586 |  * the full triple made every create- and REJECT-shaped test inherit ASSIGN's
  587 |  * prerequisites, so a deployment missing only an eligible assignee could not run
  588 |  * the tests that had nothing to do with assignment — the seed threw "Cannot seed
  589 |  * a complaint: No employee ... can be an assignee" and took a create test down
  590 |  * with a diagnosis about a feature it never touches.
  591 |  *
  592 |  * The seed plan is still CONSULTED, because when it does resolve its serviceCode
  593 |  * is strictly better: it is the one whose department an assignee actually holds,
  594 |  * so a complaint filed here can still be driven through ASSIGN by
  595 |  * driveToPendingAtLme(). We just no longer make it a preRequisite. When there is
  596 |  * no plan, any service in the catalogue can be filed against, and the first in
  597 |  * deterministic order is taken.
```