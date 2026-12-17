# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/complaints.spec.ts >> manage/complaints >> 13. PENDINGFORASSIGNMENT filter returns the expected queue size
- Location: tests/admin/complaints.spec.ts:1058:7

# Error details

```
Error: the unfiltered sweep must reach every complaint _count reported

expect(received).toBe(expected) // Object.is equality

Expected: 516
Received: 517
```

# Test source

```ts
  1054 |     const persisted = (respBody.ServiceWrappers?.[0]?.service as Record<string, unknown>)?.description;
  1055 |     expect(persisted).toBe(newDesc);
  1056 |   });
  1057 | 
  1058 |   test('13. PENDINGFORASSIGNMENT filter returns the expected queue size', {
  1059 |     annotation: {
  1060 |       type: 'description',
  1061 |       description: `API-level check that the PENDINGFORASSIGNMENT status filter returns a REAL, verifiable queue size — not merely a self-consistent one.
  1062 | 
  1063 | The previous version asserted count >= 0, wrappers.length <= count and wrappers.length <= 50. All three are tautologies (counts are always >= 0; 0 <= N always holds; 50 was the limit it had just passed), so despite the title nothing asserted a size and the test could not fail. Note pgrCount() returns 0 for any non-numeric body, so even a broken endpoint kept it green.
  1064 | 
  1065 | Steps:
  1066 | 1. total  = pgrCount(TENANT)                            — every complaint on the tenant.
  1067 | 2. queue  = pgrCount(TENANT, { status: PENDINGFORASSIGNMENT }).
  1068 | 3. Assert 0 < queue <= total. A non-empty queue is a real precondition of this suite: lifecycle.setup.ts seeds a PENDINGFORASSIGNMENT complaint every run and pickWorkableComplaint() consumes them, so an empty queue means the filter (or the seed) is broken.
  1069 | 4. Page the filtered search (the deployment caps one _search page at 200 rows regardless of limit) and assert the DISTINCT serviceRequestIds collected equal 'queue' exactly, every row PENDINGFORASSIGNMENT — the server must surface the whole queue, nothing else, nothing twice.
  1070 | 5. Assert the page size is honoured EXACTLY: pgrSearch(status, limit 25).length === min(25, queue).
  1071 | 6. Independent recount: sweep the UNFILTERED complaint list page by page and count PENDINGFORASSIGNMENT locally; assert it equals 'queue'. This is the only assertion here that cannot be satisfied by an internally-consistent-but-wrong server (skipped, with an annotation, on tenants too large to sweep).
  1072 | 
  1073 | Mutation-proven: flipping the status to a nonsense state drops 'queue' to 0 and step 3 fails; stubbing pgrSearch to [] fails step 4.`,
  1074 |     },
  1075 |     tag: ['@area:configurator-manage', '@area:pgr', '@kind:regression', '@layer:ui', '@persona:admin'] }, async () => {
  1076 |     const auth = loadAuth();
  1077 |     const QUEUE_STATUS = 'PENDINGFORASSIGNMENT';
  1078 |     const SWEEP_PAGE = 100;
  1079 |     // Above this, the unfiltered sweep costs more than it is worth; steps 3-5
  1080 |     // still carry the test.
  1081 |     const SWEEP_LIMIT = 2_000;
  1082 | 
  1083 |     const total = await pgrCount(auth, TENANT);
  1084 |     const queue = await pgrCount(auth, TENANT, { status: QUEUE_STATUS });
  1085 | 
  1086 |     expect(total, `tenant ${TENANT} must hold complaints to measure a queue against`)
  1087 |       .toBeGreaterThan(0);
  1088 |     expect(
  1089 |       queue,
  1090 |       `the ${QUEUE_STATUS} queue must be non-empty — lifecycle.setup.ts seeds one every run, ` +
  1091 |         'so 0 means either the status filter or the seed is broken',
  1092 |     ).toBeGreaterThan(0);
  1093 |     expect(queue, 'a filtered queue can never exceed the tenant total').toBeLessThanOrEqual(total);
  1094 | 
  1095 |     // The filtered search must surface the WHOLE queue and nothing but the
  1096 |     // queue. Paged, not one giant limit: the deployment caps a single _search
  1097 |     // page (bomet returns at most 200 rows however large the limit), so a
  1098 |     // one-shot fetch conflates "filter is broken" with "page cap reached".
  1099 |     // Distinct srids also catch overlapping pages, which rows.length never did.
  1100 |     const QUEUE_PAGE = 100;
  1101 |     const seenSrids = new Set<string>();
  1102 |     for (let offset = 0; offset < queue + QUEUE_PAGE; offset += QUEUE_PAGE) {
  1103 |       const page = await pgrSearch(auth, TENANT, {
  1104 |         status: QUEUE_STATUS,
  1105 |         limit: QUEUE_PAGE,
  1106 |         offset,
  1107 |       });
  1108 |       if (page.length === 0) break;
  1109 |       for (const w of page) {
  1110 |         const svc = w.service as Record<string, unknown> | undefined;
  1111 |         expect(
  1112 |           String(svc?.applicationStatus ?? ''),
  1113 |           `_search must return ONLY ${QUEUE_STATUS} complaints`,
  1114 |         ).toBe(QUEUE_STATUS);
  1115 |         const srid = String(svc?.serviceRequestId ?? '');
  1116 |         expect(srid, 'every returned record must carry a serviceRequestId').toBeTruthy();
  1117 |         seenSrids.add(srid);
  1118 |       }
  1119 |       if (page.length < QUEUE_PAGE) break;
  1120 |     }
  1121 |     expect(
  1122 |       seenSrids.size,
  1123 |       `paging the ${QUEUE_STATUS} filter must surface every complaint _count promised ` +
  1124 |         `(${queue}), each exactly once`,
  1125 |     ).toBe(queue);
  1126 | 
  1127 |     // Page size honoured exactly — not "at most".
  1128 |     const pageSize = 25;
  1129 |     const firstPage = await pgrSearch(auth, TENANT, { status: QUEUE_STATUS, limit: pageSize });
  1130 |     expect(firstPage.length, `limit=${pageSize} must yield exactly min(limit, queue) rows`).toBe(
  1131 |       Math.min(pageSize, queue),
  1132 |     );
  1133 | 
  1134 |     // Independent recount from the UNFILTERED list — the server's own filter is
  1135 |     // not allowed to be the only witness to its own size.
  1136 |     if (total > SWEEP_LIMIT) {
  1137 |       test.info().annotations.push({
  1138 |         type: 'note',
  1139 |         description: `unfiltered recount skipped: ${total} complaints on ${TENANT} exceeds the ${SWEEP_LIMIT} sweep cap`,
  1140 |       });
  1141 |       return;
  1142 |     }
  1143 |     let recount = 0;
  1144 |     let swept = 0;
  1145 |     for (let offset = 0; offset < total; offset += SWEEP_PAGE) {
  1146 |       const page = await pgrSearch(auth, TENANT, { limit: SWEEP_PAGE, offset });
  1147 |       if (page.length === 0) break;
  1148 |       swept += page.length;
  1149 |       for (const w of page) {
  1150 |         const status = (w.service as Record<string, unknown> | undefined)?.applicationStatus;
  1151 |         if (status === QUEUE_STATUS) recount += 1;
  1152 |       }
  1153 |     }
> 1154 |     expect(swept, 'the unfiltered sweep must reach every complaint _count reported').toBe(total);
       |                                                                                      ^ Error: the unfiltered sweep must reach every complaint _count reported
  1155 |     expect(
  1156 |       recount,
  1157 |       `counting ${QUEUE_STATUS} by hand across all ${total} complaints must reproduce the ` +
  1158 |         'size the server reports for the filtered query',
  1159 |     ).toBe(queue);
  1160 |   });
  1161 | });
  1162 | 
  1163 | // --- Local helpers ---
  1164 | 
  1165 | async function pickComplaintType(
  1166 |   page: import('@playwright/test').Page,
  1167 | ): Promise<void> {
  1168 |   // The complaint-type control is a Category → Sub-Type cascade — one radix
  1169 |   // Select per RAINMAKER-PGR.ComplaintHierarchy level. Pick the first option
  1170 |   // at each level until the deepest (terminal) level is chosen, which is what
  1171 |   // sets the form's serviceCode. Deeper levels are hidden once a branch is
  1172 |   // terminal, so a missing/disabled next level just ends the walk.
  1173 |   // Level labels are tenant data (RAINMAKER-PGR.ComplaintHierarchyDefinition:
  1174 |   // "Category", "Complaint Category", …), so find each level by its own empty
  1175 |   // placeholder instead: the next unpicked level is the first "Select…" trigger.
  1176 |   // Real waits: isVisible() ignores its timeout and answers at once, so on a
  1177 |   // slow MDMS load the walk used to stop before the levels or options rendered.
  1178 |   for (let level = 0; level < 4; level++) {
  1179 |     const sel = page.getByRole('combobox').filter({ hasText: /^Select…$/ }).first();
  1180 |     if (!(await sel.waitFor({ state: 'visible', timeout: 8_000 }).then(() => true, () => false))) break;
  1181 |     if (!(await expect(sel).toBeEnabled({ timeout: 8_000 }).then(() => true, () => false))) break;
  1182 |     await sel.click();
  1183 |     const opt = page.getByRole('option').first();
  1184 |     if (!(await opt.waitFor({ state: 'visible', timeout: 5_000 }).then(() => true, () => false))) {
  1185 |       await page.keyboard.press('Escape').catch(() => {});
  1186 |       break;
  1187 |     }
  1188 |     await opt.click();
  1189 |   }
  1190 | }
  1191 | 
  1192 | /** Escape regex metacharacters so a live boundary code can be used verbatim
  1193 |  *  inside a `getByRole('option', { name: new RegExp(...) })` match. */
  1194 | function escapeRegex(s: string): string {
  1195 |   return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  1196 | }
  1197 | 
  1198 | async function pickLocality(
  1199 |   page: import('@playwright/test').Page,
  1200 |   preferredCode?: string,
  1201 | ): Promise<void> {
  1202 |   // LocalityPicker is three radix Selects in one grid — Hierarchy → Boundary
  1203 |   // Type → Boundary(locality). Only the last carries a "Locality" label
  1204 |   // (htmlFor); the first two expose no accessible label, so scope to the grid
  1205 |   // (anchored on the picker's unique help text) and drive them positionally.
  1206 |   // The default hierarchy can be one with no usable boundaries, so walk
  1207 |   // hierarchy × boundary-type and stop at the first combo whose Boundary
  1208 |   // select offers `preferredCode` (any option when none is given). Options
  1209 |   // render the raw code (LocalityPicker.tsx: `{b.name ?? b.code}`), so a
  1210 |   // code-regex match is reliable.
  1211 |   //
  1212 |   // The picker is visible at once but stays disabled ("Loading…") until its
  1213 |   // data arrives: Hierarchy while boundary hierarchies load, Locality while
  1214 |   // boundaries load. Wait for "enabled", not "visible", or the walk sees no
  1215 |   // options and gives up before anything has loaded.
  1216 |   const localityGroup = page
  1217 |     .locator('div')
  1218 |     .filter({ has: page.getByText(/Cascades from hierarchy/i) })
  1219 |     .last();
  1220 |   const selects = localityGroup.getByRole('combobox');
  1221 |   const hierarchy = selects.nth(0);
  1222 |   const boundaryType = selects.nth(1);
  1223 |   const localityTrigger = selects.nth(2);
  1224 |   await expect(hierarchy).toBeEnabled({ timeout: 15_000 }).catch(() => {});
  1225 |   const wanted = preferredCode
  1226 |     ? page.getByRole('option', { name: new RegExp(escapeRegex(preferredCode)) }).first()
  1227 |     : page.getByRole('option').first();
  1228 | 
  1229 |   // An opened select renders its options a moment after the click.
  1230 |   const waitForList = () =>
  1231 |     page.getByRole('listbox').waitFor({ state: 'visible', timeout: 5_000 }).catch(() => {});
  1232 | 
  1233 |   const countOptions = async (trigger: import('@playwright/test').Locator): Promise<number> => {
  1234 |     if (!(await trigger.isEnabled().catch(() => false))) return 0;
  1235 |     await trigger.click();
  1236 |     await waitForList();
  1237 |     const n = await page.getByRole('option').count();
  1238 |     if (n === 0) await page.keyboard.press('Escape').catch(() => {});
  1239 |     return n;
  1240 |   };
  1241 | 
  1242 |   const hierN = await countOptions(hierarchy);
  1243 |   for (let h = 0; h < Math.max(hierN, 1); h++) {
  1244 |     if (hierN > 0) await page.getByRole('option').nth(h).click();
  1245 |     const typeN = await countOptions(boundaryType);
  1246 |     for (let t = 0; t < typeN; t++) {
  1247 |       await page.getByRole('option').nth(t).click();
  1248 |       await expect(localityTrigger).toBeEnabled({ timeout: 15_000 }).catch(() => {});
  1249 |       if (await localityTrigger.isEnabled().catch(() => false)) {
  1250 |         await localityTrigger.click();
  1251 |         await waitForList();
  1252 |         if (await wanted.isVisible().catch(() => false)) {
  1253 |           await wanted.click();
  1254 |           return;
```