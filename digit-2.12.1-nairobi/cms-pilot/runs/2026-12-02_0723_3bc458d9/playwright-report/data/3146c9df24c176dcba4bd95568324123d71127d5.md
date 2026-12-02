# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/complaints.spec.ts >> manage/complaints >> 1. file complaint — citizen, locality, required landmark
- Location: tests/admin/complaints.spec.ts:157:7

# Error details

```
TimeoutError: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('div').filter({ has: getByText(/Cascades from hierarchy/i) }).last().getByRole('combobox').first() to be visible

```

# Test source

```ts
  1134 |         description: `unfiltered recount skipped: ${total} complaints on ${CITY_TENANT} exceeds the ${SWEEP_LIMIT} sweep cap`,
  1135 |       });
  1136 |       return;
  1137 |     }
  1138 |     let recount = 0;
  1139 |     let swept = 0;
  1140 |     for (let offset = 0; offset < total; offset += SWEEP_PAGE) {
  1141 |       const page = await pgrSearch(auth, CITY_TENANT, { limit: SWEEP_PAGE, offset });
  1142 |       if (page.length === 0) break;
  1143 |       swept += page.length;
  1144 |       for (const w of page) {
  1145 |         const status = (w.service as Record<string, unknown> | undefined)?.applicationStatus;
  1146 |         if (status === QUEUE_STATUS) recount += 1;
  1147 |       }
  1148 |     }
  1149 |     expect(swept, 'the unfiltered sweep must reach every complaint _count reported').toBe(total);
  1150 |     expect(
  1151 |       recount,
  1152 |       `counting ${QUEUE_STATUS} by hand across all ${total} complaints must reproduce the ` +
  1153 |         'size the server reports for the filtered query',
  1154 |     ).toBe(queue);
  1155 |   });
  1156 | });
  1157 | 
  1158 | // --- Local helpers ---
  1159 | 
  1160 | /** Locate a radix Select trigger sitting in the same wrapper <div> as a
  1161 |  *  given field <Label> text. These cascade selects don't associate their
  1162 |  *  label via htmlFor, so getByLabel can't reach them — anchor on the label
  1163 |  *  text and take the combobox in the innermost enclosing div. */
  1164 | function triggerNearLabel(
  1165 |   page: import('@playwright/test').Page,
  1166 |   labelText: RegExp,
  1167 | ): import('@playwright/test').Locator {
  1168 |   return page
  1169 |     .locator('div')
  1170 |     .filter({ has: page.getByText(labelText) })
  1171 |     .filter({ has: page.getByRole('combobox') })
  1172 |     .last()
  1173 |     .getByRole('combobox')
  1174 |     .first();
  1175 | }
  1176 | 
  1177 | async function pickComplaintType(
  1178 |   page: import('@playwright/test').Page,
  1179 | ): Promise<void> {
  1180 |   // The complaint-type control is a Category → Sub-Type cascade — one radix
  1181 |   // Select per RAINMAKER-PGR.ComplaintHierarchy level. Pick the first option
  1182 |   // at each level until the deepest (terminal) level is chosen, which is what
  1183 |   // sets the form's serviceCode. Deeper levels are hidden once a branch is
  1184 |   // terminal, so a missing/disabled next level just ends the walk.
  1185 |   for (const lbl of [/^Category$/i, /^Sub-?Type$/i]) {
  1186 |     const sel = triggerNearLabel(page, lbl);
  1187 |     if (!(await sel.isVisible({ timeout: 8_000 }).catch(() => false))) break;
  1188 |     if (!(await sel.isEnabled().catch(() => false))) break;
  1189 |     await sel.click();
  1190 |     const opt = page.getByRole('option').first();
  1191 |     if (!(await opt.isVisible({ timeout: 5_000 }).catch(() => false))) {
  1192 |       await page.keyboard.press('Escape').catch(() => {});
  1193 |       break;
  1194 |     }
  1195 |     await opt.click();
  1196 |   }
  1197 | }
  1198 | 
  1199 | /** Escape regex metacharacters so a live boundary code can be used verbatim
  1200 |  *  inside a `getByRole('option', { name: new RegExp(...) })` match. */
  1201 | function escapeRegex(s: string): string {
  1202 |   return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  1203 | }
  1204 | 
  1205 | async function pickLocality(
  1206 |   page: import('@playwright/test').Page,
  1207 |   preferredCode?: string,
  1208 | ): Promise<{ pickedPreferred: boolean }> {
  1209 |   // LocalityPicker is three radix Selects in one grid — Hierarchy → Boundary
  1210 |   // Type → Boundary(locality). Only the last carries a "Locality" label
  1211 |   // (htmlFor); the first two expose no accessible label, so scope to the grid
  1212 |   // and drive them positionally. The default hierarchy can be one with no
  1213 |   // usable city boundaries (e.g. ADMIN 400s on this tenant while MAPUTO_ADMIN
  1214 |   // holds the real tree), so iterate hierarchy × boundary-type until the
  1215 |   // Boundary select actually offers options.
  1216 |   //
  1217 |   // RC6: picking the FIRST combo offering ANY option used to stop the walk
  1218 |   // even when that combo was the root-level tree — the app then (correctly)
  1219 |   // stamps address.tenantId = ROOT via resolveComplaintAddressTenant
  1220 |   // (dataProvider.ts:355-391), breaking the "address tenant = CITY" contract.
  1221 |   // So we walk the WHOLE combo space twice: pass 1 looks only for
  1222 |   // `preferredCode` (a boundary code known to live under the city tree);
  1223 |   // pass 2 — only if pass 1 found nothing anywhere — falls back to today's
  1224 |   // original "first combo, first option" behavior. Boundary options render
  1225 |   // the raw code (LocalityPicker.tsx: `{b.name ?? b.code}`; relationship
  1226 |   // nodes carry no name), so a code-regex match is reliable.
  1227 |   //
  1228 |   // Anchor on the picker's help text (unique) to scope to its 3 selects —
  1229 |   // the individual Hierarchy/Boundary-Type triggers carry no accessible label.
  1230 |   const localityGroup = page
  1231 |     .locator('div')
  1232 |     .filter({ has: page.getByText(/Cascades from hierarchy/i) })
  1233 |     .last();
> 1234 |   await localityGroup.getByRole('combobox').first().waitFor({ state: 'visible', timeout: 15_000 });
       |                                                     ^ TimeoutError: locator.waitFor: Timeout 15000ms exceeded.
  1235 |   const selects = localityGroup.getByRole('combobox');
  1236 |   const hierarchy = selects.nth(0);
  1237 |   const boundaryType = selects.nth(1);
  1238 |   const localityTrigger = selects.nth(2);
  1239 | 
  1240 |   const countOptions = async (trigger: import('@playwright/test').Locator): Promise<number> => {
  1241 |     if (!(await trigger.isEnabled().catch(() => false))) return 0;
  1242 |     await trigger.click();
  1243 |     const n = await page.getByRole('option').count();
  1244 |     if (n === 0) await page.keyboard.press('Escape').catch(() => {});
  1245 |     return n;
  1246 |   };
  1247 | 
  1248 |   // Walk every hierarchy x boundary-type combo, opening the locality select
  1249 |   // for each one. `onLocalityOpen` decides whether to pick an option for
  1250 |   // THIS combo (returning true stops the walk) or to back out (Escape) and
  1251 |   // let the walk continue to the next combo (returning false).
  1252 |   const walkCombos = async (
  1253 |     onLocalityOpen: () => Promise<boolean>,
  1254 |   ): Promise<boolean> => {
  1255 |     const hierN = await countOptions(hierarchy);
  1256 |     for (let h = 0; h < Math.max(hierN, 1); h++) {
  1257 |       if (hierN > 0) {
  1258 |         await page.getByRole('option').nth(h).click();
  1259 |       }
  1260 |       const typeN = await countOptions(boundaryType);
  1261 |       for (let t = 0; t < typeN; t++) {
  1262 |         await page.getByRole('option').nth(t).click();
  1263 |         if (await localityTrigger.isEnabled().catch(() => false)) {
  1264 |           await localityTrigger.click();
  1265 |           if (await onLocalityOpen()) return true;
  1266 |           await page.keyboard.press('Escape').catch(() => {});
  1267 |         }
  1268 |         // Re-open the type select for the next candidate.
  1269 |         if (t + 1 < typeN && (await boundaryType.isEnabled().catch(() => false))) {
  1270 |           await boundaryType.click();
  1271 |         }
  1272 |       }
  1273 |       // Re-open the hierarchy select for the next candidate.
  1274 |       if (h + 1 < hierN && (await hierarchy.isEnabled().catch(() => false))) {
  1275 |         await hierarchy.click();
  1276 |       }
  1277 |     }
  1278 |     return false;
  1279 |   };
  1280 | 
  1281 |   // Pass 1: across ALL combos, look ONLY for preferredCode.
  1282 |   if (preferredCode) {
  1283 |     const found = await walkCombos(async () => {
  1284 |       const options = page.getByRole('option');
  1285 |       if ((await options.count()) === 0) return false;
  1286 |       const pref = page.getByRole('option', { name: new RegExp(escapeRegex(preferredCode)) });
  1287 |       if (await pref.first().isVisible().catch(() => false)) {
  1288 |         await pref.first().click();
  1289 |         return true;
  1290 |       }
  1291 |       return false;
  1292 |     });
  1293 |     if (found) return { pickedPreferred: true };
  1294 |   }
  1295 | 
  1296 |   // Pass 2: preferredCode not reachable anywhere — fall back to the first
  1297 |   // combo that offers ANY option, picking its first option (original
  1298 |   // behavior, kept for flat/degenerate deployments).
  1299 |   const fellBack = await walkCombos(async () => {
  1300 |     const options = page.getByRole('option');
  1301 |     if ((await options.count()) === 0) return false;
  1302 |     await options.first().click();
  1303 |     return true;
  1304 |   });
  1305 |   if (fellBack) return { pickedPreferred: false };
  1306 | 
  1307 |   throw new Error('pickLocality: no hierarchy/type combination yielded a selectable boundary');
  1308 | }
  1309 | 
  1310 | async function pickWorkableComplaint(auth: AuthInfo): Promise<string | null> {
  1311 |   const wrappers = await pgrSearch(auth, CITY_TENANT, {
  1312 |     status: 'PENDINGFORASSIGNMENT',
  1313 |     limit: 50,
  1314 |   }).catch(() => []);
  1315 |   // Prefer a complaint filed under the deployment's SEED serviceCode: its
  1316 |   // department is one a PGR_LME employee actually holds, so an ASSIGN succeeds.
  1317 |   // A random PFA complaint is often an old test-junk type whose department no
  1318 |   // employee holds — ASSIGN then 400s (pgr-services NPEs on the mismatch).
  1319 |   const idOf = (w: { service?: unknown }) =>
  1320 |     (w.service as Record<string, unknown> | undefined)?.serviceRequestId as string | undefined;
  1321 |   const claim = (id: string | undefined): string | null => {
  1322 |     if (!id || consumedComplaints.has(id)) return null;
  1323 |     consumedComplaints.add(id);
  1324 |     return id;
  1325 |   };
  1326 | 
  1327 |   // Scavenge ONLY a complaint whose live WORKFLOW state agrees with pgr's.
  1328 |   //
  1329 |   // pgr-services' `applicationStatus` cannot be trusted on this deployment. The
  1330 |   // configurator's complaint edit submits `address.locality.code: null`; pgr
  1331 |   // answers 200 and publishes, then egov-persister rejects the row on a NOT NULL
  1332 |   // constraint and the shared transaction rolls the service row back too. The
  1333 |   // result is a "zombie": egov-workflow-v2 has advanced to PENDINGATLME while the
  1334 |   // pgr read model still reports PENDINGFORASSIGNMENT, permanently.
```