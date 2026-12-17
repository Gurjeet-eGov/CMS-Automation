# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: api/boundary-jurisdiction-496.spec.ts >> lifecycle — boundary jurisdiction filter for ward CSR #496 >> boundary-relationships API returns only the ward subtree
- Location: tests/api/boundary-jurisdiction-496.spec.ts:38:7

# Error details

```
Error: #496 — ward-scoped CSR jurisdiction filter not applied. CSR (CHALI) sees 79 boundaries including: ["RIDZENE","NHAQUENE","INGUANE","INGUIDE","INCASSANE","GUACHENE","CHAMISSAVA","ZIMPETO","NSALENE","MALHAZINE","MAGOANINE_C","MAGOANINE_B","MAGOANINE_A","LUIS_CABRAL","JARDIM","INHAGOIA_B","INHAGOIA_A","GEORGE_DIMITROV","BAGAMOIO","25_DE_JUNHO_B","25_DE_JUNHO_A","MAVALANE_B","MAVALANE_A","MAHOTAS","LAULANE","HULENE_B","HULENE_A","FPLM","FERROVIARIO","COSTA_DO_SOL","ALBAZINE","AEROPORTO_INTERNACIONAL_DE_MAPUTO","3_DE_FEVEREIRO","URBANIZACAO","POLANA_CANICO_B","POLANA_CANICO_A","MAXAQUENE_D","MAXAQUENE_C","MAXAQUENE_B","MAXAQUENE_A","MAFALALA","XIPAMANINE","UNIDADE_7","MUNHUANA","MINKADJUINE","MALANGA","CHAMANCULO_D","CHAMANCULO_C","CHAMANCULO_B","CHAMANCULO_A","AEROPORTO_B","AEROPORTO_A","SOMMERSCHIELD","POLANA_CIMENTO_B","POLANA_CIMENTO_A","MALHANGALENE_B","MALHANGALENE_A","COOP","CENTRAL_C","CENTRAL_B","CENTRAL_A","ALTO_MAE_B","ALTO_MAE_A"]

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 65

- Array []
+ Array [
+   "RIDZENE",
+   "NHAQUENE",
+   "INGUANE",
+   "INGUIDE",
+   "INCASSANE",
+   "GUACHENE",
+   "CHAMISSAVA",
+   "ZIMPETO",
+   "NSALENE",
+   "MALHAZINE",
+   "MAGOANINE_C",
+   "MAGOANINE_B",
+   "MAGOANINE_A",
+   "LUIS_CABRAL",
+   "JARDIM",
+   "INHAGOIA_B",
+   "INHAGOIA_A",
+   "GEORGE_DIMITROV",
+   "BAGAMOIO",
+   "25_DE_JUNHO_B",
+   "25_DE_JUNHO_A",
+   "MAVALANE_B",
+   "MAVALANE_A",
+   "MAHOTAS",
+   "LAULANE",
+   "HULENE_B",
+   "HULENE_A",
+   "FPLM",
+   "FERROVIARIO",
+   "COSTA_DO_SOL",
+   "ALBAZINE",
+   "AEROPORTO_INTERNACIONAL_DE_MAPUTO",
+   "3_DE_FEVEREIRO",
+   "URBANIZACAO",
+   "POLANA_CANICO_B",
+   "POLANA_CANICO_A",
+   "MAXAQUENE_D",
+   "MAXAQUENE_C",
+   "MAXAQUENE_B",
+   "MAXAQUENE_A",
+   "MAFALALA",
+   "XIPAMANINE",
+   "UNIDADE_7",
+   "MUNHUANA",
+   "MINKADJUINE",
+   "MALANGA",
+   "CHAMANCULO_D",
+   "CHAMANCULO_C",
+   "CHAMANCULO_B",
+   "CHAMANCULO_A",
+   "AEROPORTO_B",
+   "AEROPORTO_A",
+   "SOMMERSCHIELD",
+   "POLANA_CIMENTO_B",
+   "POLANA_CIMENTO_A",
+   "MALHANGALENE_B",
+   "MALHANGALENE_A",
+   "COOP",
+   "CENTRAL_C",
+   "CENTRAL_B",
+   "CENTRAL_A",
+   "ALTO_MAE_B",
+   "ALTO_MAE_A",
+ ]
```

# Test source

```ts
  32  | import { getPersona } from '../utils/personas';
  33  | import { getProfile } from '../utils/profile';
  34  | import { requires } from '../utils/capabilities';
  35  | import { fetchEmployees, fetchBoundaryTree, type BoundaryNode } from '../utils/probes';
  36  | 
  37  | test.describe('lifecycle — boundary jurisdiction filter for ward CSR #496', () => {
  38  |   test('boundary-relationships API returns only the ward subtree', { tag: ['@persona:employee'] }, async ({ request }) => {
  39  |     requires(test, 'personas.ward-scoped-csr');
  40  | 
  41  |     const profile = getProfile();
  42  |     const csr = await getPersona('ward-scoped-csr');
  43  | 
  44  |     // The persona only carries jurisdiction *codes* (personas.ts's
  45  |     // ResolvedPersona.jurisdictions is `string[]`) — re-read HRMS to recover
  46  |     // the boundaryType, filtering the same way personas.ts's isWardScopedCsr
  47  |     // chose this candidate: a jurisdiction row in the PGR hierarchy, below the
  48  |     // hierarchy root. An admin token reads HRMS here rather than the CSR's own
  49  |     // (HRMS employee search isn't guaranteed open to a CSR role).
  50  |     const admin = await getDigitToken({ tenant: ROOT_TENANT, username: ADMIN_USER, password: ADMIN_PASS });
  51  |     const employees = await fetchEmployees(TENANT, admin.access_token);
  52  |     const hrms = employees.find((e) => e.uuid === csr.uuid);
  53  |     const rootLevel = profile.boundary.levels[0];
  54  |     const ownJurisdiction = hrms?.jurisdictions.find(
  55  |       (j) => j.hierarchy === profile.boundary.hierarchyType && j.boundaryType !== rootLevel,
  56  |     );
  57  |     expect(
  58  |       ownJurisdiction,
  59  |       `persona 'ward-scoped-csr' (${csr.username}) resolved via isWardScopedCsr, but re-reading HRMS at ` +
  60  |         `${TENANT} found no jurisdiction matching hierarchy=${profile.boundary.hierarchyType} below root level ` +
  61  |         `'${rootLevel}' — HRMS may have changed between profile-setup and this spec running.`,
  62  |     ).toBeTruthy();
  63  |     const ownWard = ownJurisdiction!.boundary;
  64  |     const wardBoundaryType = ownJurisdiction!.boundaryType;
  65  | 
  66  |     // Ground truth for "every ward that exists" comes from an ADMIN read of the
  67  |     // full tree — the CSR's own response is exactly what's under test and can't
  68  |     // be trusted to enumerate the forbidden set without circularity.
  69  |     const tree = await fetchBoundaryTree(TENANT, profile.boundary.hierarchyType!, { authToken: admin.access_token });
  70  |     expect(
  71  |       tree,
  72  |       `boundary tree for ${profile.boundary.hierarchyType} at ${TENANT} must be readable to compute the forbidden ward set`,
  73  |     ).toBeTruthy();
  74  |     const forbiddenWards: string[] = [];
  75  |     const collectSiblings = (node: BoundaryNode): void => {
  76  |       if (node.boundaryType === wardBoundaryType && node.code !== ownWard) forbiddenWards.push(node.code);
  77  |       for (const child of node.children || []) collectSiblings(child);
  78  |     };
  79  |     collectSiblings(tree!);
  80  |     expect(
  81  |       forbiddenWards.length,
  82  |       `no '${wardBoundaryType}' boundaries besides ${ownWard} exist on ${TENANT} — nothing to exercise the ` +
  83  |         'jurisdiction filter against (need at least one sibling ward seeded)',
  84  |     ).toBeGreaterThan(0);
  85  | 
  86  |     // ============ Hit boundary-relationships as the CSR ============
  87  |     // `includeChildren=true` mirrors what the product actually sends — see
  88  |     // digit-ui-esbuild/packages/libraries/src/services/elements/Location.js and
  89  |     // products/pgr/src/hooks/pgr/useTenantBoundaries.js, which both pass it.
  90  |     // boundary-service defaults it to FALSE, which returns only the hierarchy's
  91  |     // ROOT node (for tenant `ke`, the county) and no descendants. Without it the
  92  |     // ward assertion below can never pass, and — worse — the two real #496
  93  |     // assertions (forbidden wards / bounded code count) pass VACUOUSLY against a
  94  |     // 1-element tree, so the spec silently stops guarding the regression it exists for.
  95  |     const boundaryResp = await request.post(
  96  |       `${BASE_URL}/boundary-service/boundary-relationships/_search?tenantId=${TENANT}&hierarchyType=${profile.boundary.hierarchyType}&includeChildren=true`,
  97  |       {
  98  |         headers: { 'Content-Type': 'application/json' },
  99  |         data: { RequestInfo: { authToken: csr.token } },
  100 |       },
  101 |     );
  102 |     expect(boundaryResp.ok()).toBeTruthy();
  103 |     const body = await boundaryResp.json();
  104 | 
  105 |     // Walk all nested `code` fields.
  106 |     const codes = new Set<string>();
  107 |     const collect = (node: unknown) => {
  108 |       if (!node || typeof node !== 'object') return;
  109 |       const obj = node as Record<string, unknown>;
  110 |       if (typeof obj.code === 'string') codes.add(obj.code);
  111 |       for (const v of Object.values(obj)) {
  112 |         if (Array.isArray(v)) v.forEach(collect);
  113 |         else if (v && typeof v === 'object') collect(v);
  114 |       }
  115 |     };
  116 |     collect(body);
  117 | 
  118 |     // Non-vacuity: an assertion about absence is meaningless against an empty
  119 |     // response — assert there is something here BEFORE asserting anything is
  120 |     // absent from it.
  121 |     expect(codes.size, 'response must include at least one boundary').toBeGreaterThan(0);
  122 |     expect(
  123 |       codes.has(ownWard),
  124 |       `CSR's own ward (${ownWard}) must be in the response`,
  125 |     ).toBe(true);
  126 | 
  127 |     // Forbidden wards — every OTHER ward on this deployment — MUST NOT appear.
  128 |     const offenders = forbiddenWards.filter((c) => codes.has(c));
  129 |     expect(
  130 |       offenders,
  131 |       `#496 — ward-scoped CSR jurisdiction filter not applied. CSR (${ownWard}) sees ${codes.size} boundaries including: ${JSON.stringify(offenders)}`,
> 132 |     ).toEqual([]);
      |       ^ Error: #496 — ward-scoped CSR jurisdiction filter not applied. CSR (CHALI) sees 79 boundaries including: ["RIDZENE","NHAQUENE","INGUANE","INGUIDE","INCASSANE","GUACHENE","CHAMISSAVA","ZIMPETO","NSALENE","MALHAZINE","MAGOANINE_C","MAGOANINE_B","MAGOANINE_A","LUIS_CABRAL","JARDIM","INHAGOIA_B","INHAGOIA_A","GEORGE_DIMITROV","BAGAMOIO","25_DE_JUNHO_B","25_DE_JUNHO_A","MAVALANE_B","MAVALANE_A","MAHOTAS","LAULANE","HULENE_B","HULENE_A","FPLM","FERROVIARIO","COSTA_DO_SOL","ALBAZINE","AEROPORTO_INTERNACIONAL_DE_MAPUTO","3_DE_FEVEREIRO","URBANIZACAO","POLANA_CANICO_B","POLANA_CANICO_A","MAXAQUENE_D","MAXAQUENE_C","MAXAQUENE_B","MAXAQUENE_A","MAFALALA","XIPAMANINE","UNIDADE_7","MUNHUANA","MINKADJUINE","MALANGA","CHAMANCULO_D","CHAMANCULO_C","CHAMANCULO_B","CHAMANCULO_A","AEROPORTO_B","AEROPORTO_A","SOMMERSCHIELD","POLANA_CIMENTO_B","POLANA_CIMENTO_A","MALHANGALENE_B","MALHANGALENE_A","COOP","CENTRAL_C","CENTRAL_B","CENTRAL_A","ALTO_MAE_B","ALTO_MAE_A"]
  133 | 
  134 |     // Total code count must be bounded — a CSR scoped to one leaf ward
  135 |     // shouldn't see the entire admin tree. Derived from the profile's own node
  136 |     // count rather than a hardcoded number, so this travels to any deployment's
  137 |     // tree size instead of assuming bomet's ~8-ward county.
  138 |     expect(
  139 |       codes.size,
  140 |       `#496 — a single-ward CSR must see fewer boundaries than the full ${profile.boundary.hierarchyType} tree ` +
  141 |         `(${profile.boundary.nodeCount} nodes); got ${codes.size}: ${JSON.stringify([...codes].slice(0, 10))}`,
  142 |     ).toBeLessThan(profile.boundary.nodeCount);
  143 |   });
  144 | });
  145 | 
```