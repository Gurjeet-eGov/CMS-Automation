# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/localization-modules.spec.ts >> Configurator localization modules (#636) >> a department created in the Configurator gets its name in rainmaker-common @CMS/170
- Location: tests/admin/localization-modules.spec.ts:168:7

# Error details

```
Error: rainmaker-common should hold a message for the new department PW_5C2B26EF_DEPTLOC

expect(received).not.toEqual(expected) // deep equality

Expected: not []


Call Log:
- Timeout 30000ms exceeded while waiting on the predicate
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - link "Skip to main content" [ref=e3] [cursor=pointer]:
    - /url: "#main-content"
  - generic [ref=e4]:
    - complementary [ref=e5]:
      - generic [ref=e6]:
        - generic [ref=e7]:
          - img [ref=e9]
          - generic [ref=e13]:
            - paragraph [ref=e14]: DIGIT
            - paragraph [ref=e15]: Complaint Management System
          - button "Collapse sidebar" [ref=e16] [cursor=pointer]:
            - img [ref=e17]
        - generic [ref=e20]:
          - textbox "Search" [ref=e21]
          - img
      - navigation [ref=e22]:
        - generic [ref=e23]:
          - generic [ref=e25]: Main
          - button "Dashboard" [ref=e26] [cursor=pointer]:
            - img [ref=e27]
            - generic [ref=e32]: Dashboard
          - button "Public Dashboard" [ref=e33] [cursor=pointer]:
            - img [ref=e34]
            - generic [ref=e39]: Public Dashboard
        - button "Notifications" [ref=e41] [cursor=pointer]:
          - generic [ref=e42]:
            - generic [ref=e43]: Notifications
            - img [ref=e44]
        - generic [ref=e46]:
          - button "Tenant Management" [expanded] [ref=e47] [cursor=pointer]:
            - generic [ref=e48]:
              - generic [ref=e49]: Tenant Management
              - img [ref=e50]
          - button "Tenants" [ref=e52] [cursor=pointer]:
            - img [ref=e53]
            - generic [ref=e57]: Tenants
          - button "Branding" [ref=e58] [cursor=pointer]:
            - img [ref=e59]
            - generic [ref=e65]: Branding
          - button "Departments" [ref=e66] [cursor=pointer]:
            - img [ref=e68]
            - generic [ref=e71]: Departments
          - button "Designations" [ref=e72] [cursor=pointer]:
            - img [ref=e73]
            - generic [ref=e76]: Designations
          - button "Hierarchies" [ref=e77] [cursor=pointer]:
            - img [ref=e78]
            - generic [ref=e82]: Hierarchies
          - button "Map Configuration" [ref=e83] [cursor=pointer]:
            - img [ref=e84]
            - generic [ref=e86]: Map Configuration
        - button "Complaint Management" [ref=e88] [cursor=pointer]:
          - generic [ref=e89]:
            - generic [ref=e90]: Complaint Management
            - img [ref=e91]
        - button "People" [ref=e94] [cursor=pointer]:
          - generic [ref=e95]:
            - generic [ref=e96]: People
            - img [ref=e97]
        - button "System" [ref=e100] [cursor=pointer]:
          - generic [ref=e101]:
            - generic [ref=e102]: System
            - img [ref=e103]
        - button "Advanced" [ref=e106] [cursor=pointer]:
          - img [ref=e107]
          - generic [ref=e111]: Advanced
          - img [ref=e112]
      - link "Open complaint desk" [ref=e115] [cursor=pointer]:
        - /url: https://bometfeedbackhub.digit.org/admin-one/digit-ui/employee
        - img [ref=e116]
        - generic [ref=e119]: Open complaint desk
        - img [ref=e120]
      - link "Powered by DIGIT" [ref=e125] [cursor=pointer]:
        - /url: https://egov.org.in/digit/
        - generic [ref=e126]: Powered by
        - img "Powered by DIGIT" [ref=e127]
    - generic [ref=e128]:
      - banner [ref=e129]:
        - generic [ref=e130]:
          - generic [ref=e132]: Management Mode
          - generic [ref=e133]: custom
        - generic [ref=e134]:
          - button "Help" [ref=e135] [cursor=pointer]:
            - img
            - generic [ref=e136]: Help
          - combobox [ref=e137] [cursor=pointer]:
            - img [ref=e138]
            - generic: EN
            - img [ref=e141]
          - combobox [ref=e143] [cursor=pointer]:
            - generic [ref=e145]: Theme
            - img [ref=e146]
          - button "Account" [ref=e148] [cursor=pointer]: G
      - main [ref=e149]:
        - generic [ref=e150]:
          - generic [ref=e151]:
            - generic [ref=e153]:
              - heading "Departments" [level=1] [ref=e154]
              - generic [ref=e155]: "90"
            - generic [ref=e156]:
              - button "Export" [ref=e157] [cursor=pointer]:
                - img
                - text: Export
              - link "Bulk import" [ref=e158] [cursor=pointer]:
                - /url: /configurator/manage/departments/bulk
                - img
                - text: Bulk import
              - button "Refresh" [ref=e159] [cursor=pointer]:
                - img
                - generic [ref=e160]: Refresh
              - button "Create" [ref=e161] [cursor=pointer]:
                - img
                - generic [ref=e162]: Create
          - generic [ref=e163]:
            - generic [ref=e166]:
              - generic [ref=e167]:
                - img
                - textbox "Search..." [ref=e168]
              - combobox [ref=e169] [cursor=pointer]:
                - generic: Status
                - img [ref=e170]
              - combobox [ref=e172]
            - generic [ref=e173]:
              - table [ref=e175]:
                - rowgroup [ref=e176]:
                  - row "Code Name Status Description Actions" [ref=e177]:
                    - columnheader "Code" [ref=e178]:
                      - button "Code" [ref=e179] [cursor=pointer]:
                        - generic [ref=e180]: Code
                        - img [ref=e181]
                    - columnheader "Name" [ref=e183]:
                      - button "Name" [ref=e184] [cursor=pointer]:
                        - generic [ref=e185]: Name
                        - img [ref=e186]
                    - columnheader "Status" [ref=e189]:
                      - button "Status" [ref=e190] [cursor=pointer]:
                        - generic [ref=e191]: Status
                        - img [ref=e192]
                    - columnheader "Description" [ref=e195]:
                      - button "Description" [ref=e196] [cursor=pointer]:
                        - generic [ref=e197]: Description
                        - img [ref=e198]
                    - columnheader "Actions" [ref=e201]:
                      - generic [ref=e202]: Actions
                - rowgroup [ref=e203]:
                  - row "DEPT_PW_LEAK_1796659195255 pw leak probe Inactive -- Delete" [ref=e204] [cursor=pointer]:
                    - cell "DEPT_PW_LEAK_1796659195255" [ref=e205]:
                      - generic [ref=e206]: DEPT_PW_LEAK_1796659195255
                    - cell "pw leak probe" [ref=e207]:
                      - generic [ref=e208]:
                        - text: pw leak probe
                        - img [ref=e209]
                    - cell "Inactive" [ref=e212]:
                      - generic [ref=e214]: Inactive
                    - cell "--" [ref=e215]:
                      - generic [ref=e216]:
                        - generic [ref=e217]: "--"
                        - img [ref=e218]
                    - cell "Delete" [ref=e221]:
                      - button "Delete" [ref=e223]:
                        - img
                  - row "DEPT_PW_LEAK_1796806762284 pw leak probe Inactive -- Delete" [ref=e224] [cursor=pointer]:
                    - cell "DEPT_PW_LEAK_1796806762284" [ref=e225]:
                      - generic [ref=e226]: DEPT_PW_LEAK_1796806762284
                    - cell "pw leak probe" [ref=e227]:
                      - generic [ref=e228]:
                        - text: pw leak probe
                        - img [ref=e229]
                    - cell "Inactive" [ref=e232]:
                      - generic [ref=e234]: Inactive
                    - cell "--" [ref=e235]:
                      - generic [ref=e236]:
                        - generic [ref=e237]: "--"
                        - img [ref=e238]
                    - cell "Delete" [ref=e241]:
                      - button "Delete" [ref=e243]:
                        - img
                  - row "DEPT_PW_LEAK_1797415180680 pw leak probe Inactive -- Delete" [ref=e244] [cursor=pointer]:
                    - cell "DEPT_PW_LEAK_1797415180680" [ref=e245]:
                      - generic [ref=e246]: DEPT_PW_LEAK_1797415180680
                    - cell "pw leak probe" [ref=e247]:
                      - generic [ref=e248]:
                        - text: pw leak probe
                        - img [ref=e249]
                    - cell "Inactive" [ref=e252]:
                      - generic [ref=e254]: Inactive
                    - cell "--" [ref=e255]:
                      - generic [ref=e256]:
                        - generic [ref=e257]: "--"
                        - img [ref=e258]
                    - cell "Delete" [ref=e261]:
                      - button "Delete" [ref=e263]:
                        - img
                  - row "DEPT_PW_LEAK_1797492919146 pw leak probe Inactive -- Delete" [ref=e264] [cursor=pointer]:
                    - cell "DEPT_PW_LEAK_1797492919146" [ref=e265]:
                      - generic [ref=e266]: DEPT_PW_LEAK_1797492919146
                    - cell "pw leak probe" [ref=e267]:
                      - generic [ref=e268]:
                        - text: pw leak probe
                        - img [ref=e269]
                    - cell "Inactive" [ref=e272]:
                      - generic [ref=e274]: Inactive
                    - cell "--" [ref=e275]:
                      - generic [ref=e276]:
                        - generic [ref=e277]: "--"
                        - img [ref=e278]
                    - cell "Delete" [ref=e281]:
                      - button "Delete" [ref=e283]:
                        - img
                  - row "DEPT_PW_LEAK_1797499463689 pw leak probe Inactive -- Delete" [ref=e284] [cursor=pointer]:
                    - cell "DEPT_PW_LEAK_1797499463689" [ref=e285]:
                      - generic [ref=e286]: DEPT_PW_LEAK_1797499463689
                    - cell "pw leak probe" [ref=e287]:
                      - generic [ref=e288]:
                        - text: pw leak probe
                        - img [ref=e289]
                    - cell "Inactive" [ref=e292]:
                      - generic [ref=e294]: Inactive
                    - cell "--" [ref=e295]:
                      - generic [ref=e296]:
                        - generic [ref=e297]: "--"
                        - img [ref=e298]
                    - cell "Delete" [ref=e301]:
                      - button "Delete" [ref=e303]:
                        - img
                  - row "DEPT_PW_OK_1796659194598 pw test Inactive -- Delete" [ref=e304] [cursor=pointer]:
                    - cell "DEPT_PW_OK_1796659194598" [ref=e305]:
                      - generic [ref=e306]: DEPT_PW_OK_1796659194598
                    - cell "pw test" [ref=e307]:
                      - generic [ref=e308]:
                        - text: pw test
                        - img [ref=e309]
                    - cell "Inactive" [ref=e312]:
                      - generic [ref=e314]: Inactive
                    - cell "--" [ref=e315]:
                      - generic [ref=e316]:
                        - generic [ref=e317]: "--"
                        - img [ref=e318]
                    - cell "Delete" [ref=e321]:
                      - button "Delete" [ref=e323]:
                        - img
                  - row "DEPT_PW_OK_1796806761826 pw test Inactive -- Delete" [ref=e324] [cursor=pointer]:
                    - cell "DEPT_PW_OK_1796806761826" [ref=e325]:
                      - generic [ref=e326]: DEPT_PW_OK_1796806761826
                    - cell "pw test" [ref=e327]:
                      - generic [ref=e328]:
                        - text: pw test
                        - img [ref=e329]
                    - cell "Inactive" [ref=e332]:
                      - generic [ref=e334]: Inactive
                    - cell "--" [ref=e335]:
                      - generic [ref=e336]:
                        - generic [ref=e337]: "--"
                        - img [ref=e338]
                    - cell "Delete" [ref=e341]:
                      - button "Delete" [ref=e343]:
                        - img
                  - row "DEPT_PW_OK_1797415180262 pw test Inactive -- Delete" [ref=e344] [cursor=pointer]:
                    - cell "DEPT_PW_OK_1797415180262" [ref=e345]:
                      - generic [ref=e346]: DEPT_PW_OK_1797415180262
                    - cell "pw test" [ref=e347]:
                      - generic [ref=e348]:
                        - text: pw test
                        - img [ref=e349]
                    - cell "Inactive" [ref=e352]:
                      - generic [ref=e354]: Inactive
                    - cell "--" [ref=e355]:
                      - generic [ref=e356]:
                        - generic [ref=e357]: "--"
                        - img [ref=e358]
                    - cell "Delete" [ref=e361]:
                      - button "Delete" [ref=e363]:
                        - img
                  - row "DEPT_PW_OK_1797492918653 pw test Inactive -- Delete" [ref=e364] [cursor=pointer]:
                    - cell "DEPT_PW_OK_1797492918653" [ref=e365]:
                      - generic [ref=e366]: DEPT_PW_OK_1797492918653
                    - cell "pw test" [ref=e367]:
                      - generic [ref=e368]:
                        - text: pw test
                        - img [ref=e369]
                    - cell "Inactive" [ref=e372]:
                      - generic [ref=e374]: Inactive
                    - cell "--" [ref=e375]:
                      - generic [ref=e376]:
                        - generic [ref=e377]: "--"
                        - img [ref=e378]
                    - cell "Delete" [ref=e381]:
                      - button "Delete" [ref=e383]:
                        - img
                  - row "DEPT_PW_OK_1797499463432 pw test Inactive -- Delete" [ref=e384] [cursor=pointer]:
                    - cell "DEPT_PW_OK_1797499463432" [ref=e385]:
                      - generic [ref=e386]: DEPT_PW_OK_1797499463432
                    - cell "pw test" [ref=e387]:
                      - generic [ref=e388]:
                        - text: pw test
                        - img [ref=e389]
                    - cell "Inactive" [ref=e392]:
                      - generic [ref=e394]: Inactive
                    - cell "--" [ref=e395]:
                      - generic [ref=e396]:
                        - generic [ref=e397]: "--"
                        - img [ref=e398]
                    - cell "Delete" [ref=e401]:
                      - button "Delete" [ref=e403]:
                        - img
              - generic [ref=e404]:
                - generic [ref=e405]:
                  - paragraph [ref=e406]: Showing 1-10 of 90
                  - generic [ref=e407]:
                    - generic [ref=e408]: "Rows per page:"
                    - combobox "Rows per page:" [ref=e409]:
                      - option "10" [selected]
                      - option "25"
                      - option "50"
                      - option "100"
                - generic [ref=e410]:
                  - button "Previous" [disabled]:
                    - img
                    - generic: Previous
                  - generic [ref=e411]: Page 1 of 9
                  - button "Next" [ref=e412] [cursor=pointer]:
                    - generic [ref=e413]: Next
                    - img
  - region "Notifications (F8)":
    - list
```

# Test source

```ts
  94  |     const deptKeysInWrong = wrongMessages.filter((m) =>
  95  |       m.code.startsWith('COMMON_MASTERS_DEPARTMENT_'),
  96  |     );
  97  | 
  98  |     test.info().annotations.push({
  99  |       type: 'dept-keys-wrong-module',
  100 |       description: `Found ${deptKeysInWrong.length} COMMON_MASTERS_DEPARTMENT_* keys in ${WRONG_MODULE}`,
  101 |     });
  102 | 
  103 |     expect(
  104 |       deptKeysInWrong.length,
  105 |       `COMMON_MASTERS_DEPARTMENT_* keys found in "${WRONG_MODULE}" — ` +
  106 |         `these should be in "${CORRECT_MODULE}" instead (see #636)`,
  107 |     ).toBe(0);
  108 |   });
  109 | 
  110 |   test('designation localizations are in rainmaker-common, not rainmaker-common-masters', {
  111 |     tag: ['@area:configurator-manage', '@kind:regression', '@layer:ui', '@persona:admin'],
  112 |   }, async () => {
  113 |     // Search the correct module for designation keys
  114 |     const correctMessages = await searchLocalizations(accessToken, CORRECT_MODULE);
  115 |     const desigKeysInCorrect = correctMessages.filter((m) =>
  116 |       m.code.startsWith('COMMON_MASTERS_DESIGNATION_'),
  117 |     );
  118 | 
  119 |     test.info().annotations.push({
  120 |       type: 'desig-keys-correct-module',
  121 |       description: `Found ${desigKeysInCorrect.length} COMMON_MASTERS_DESIGNATION_* keys in ${CORRECT_MODULE}`,
  122 |     });
  123 | 
  124 |     expect(
  125 |       desigKeysInCorrect.length,
  126 |       `Expected COMMON_MASTERS_DESIGNATION_* keys in "${CORRECT_MODULE}" — ` +
  127 |         'these are seeded during tenant bootstrap',
  128 |     ).toBeGreaterThan(0);
  129 | 
  130 |     // Search the WRONG module — it should have zero designation keys
  131 |     const wrongMessages = await searchLocalizations(accessToken, WRONG_MODULE);
  132 |     const desigKeysInWrong = wrongMessages.filter((m) =>
  133 |       m.code.startsWith('COMMON_MASTERS_DESIGNATION_'),
  134 |     );
  135 | 
  136 |     test.info().annotations.push({
  137 |       type: 'desig-keys-wrong-module',
  138 |       description: `Found ${desigKeysInWrong.length} COMMON_MASTERS_DESIGNATION_* keys in ${WRONG_MODULE}`,
  139 |     });
  140 | 
  141 |     expect(
  142 |       desigKeysInWrong.length,
  143 |       `COMMON_MASTERS_DESIGNATION_* keys found in "${WRONG_MODULE}" — ` +
  144 |         `these should be in "${CORRECT_MODULE}" instead (see #636)`,
  145 |     ).toBe(0);
  146 |   });
  147 | 
  148 |   test('rainmaker-common-masters module has no localization data at all', {
  149 |     tag: ['@area:configurator-manage', '@kind:regression', '@layer:ui', '@persona:admin'],
  150 |   }, async () => {
  151 |     // This module should not exist in the localization system — any data here
  152 |     // indicates a bug in one of the localization builders.
  153 |     const wrongMessages = await searchLocalizations(accessToken, WRONG_MODULE);
  154 | 
  155 |     test.info().annotations.push({
  156 |       type: 'wrong-module-total',
  157 |       description: `Total keys in ${WRONG_MODULE}: ${wrongMessages.length}`,
  158 |     });
  159 | 
  160 |     expect(
  161 |       wrongMessages.length,
  162 |       `Module "${WRONG_MODULE}" should have no localization data — ` +
  163 |         `the UI loads "${CORRECT_MODULE}" via StateInfo.localizationModules. ` +
  164 |         `Found ${wrongMessages.length} orphaned keys.`,
  165 |     ).toBe(0);
  166 |   });
  167 | 
  168 |   test('a department created in the Configurator gets its name in rainmaker-common @CMS/170', {
  169 |     annotation: {
  170 |       type: 'description',
  171 |       description: `CMS/170: department and designation names created in the Configurator are written to the common localization module (rainmaker-common), so the CMS screens can show them.
  172 | 
  173 | Steps:
  174 | 1. Create a department in the Configurator UI with a fresh code and name.
  175 | 2. Within 30 s, rainmaker-common (en_IN) holds a message for it: a key ending in its code, or the message text equal to its name.
  176 | 3. The department is soft-deleted afterwards.`,
  177 |     },
  178 |     tag: ['@persona:admin', '@area:configurator-manage', '@area:localization', '@layer:ui', '@kind:functional'],
  179 |   }, async ({ page }, testInfo) => {
  180 |     const code = testCode(testInfo, 'DEPT_LOC');
  181 |     const name = `PW Loc ${code}`;
  182 |     try {
  183 |       await page.goto('/configurator/manage/departments/create');
  184 |       await page.getByLabel(/^Name/i).fill(name);
  185 |       const codeInput = page.getByLabel(/^Code/i);
  186 |       await codeInput.fill('');
  187 |       await codeInput.fill(code);
  188 |       const created = page.waitForResponse(
  189 |         (r) => r.request().method() === 'POST' && r.url().includes('/mdms-v2/v2/_create/common-masters.Department'),
  190 |       );
  191 |       await page.getByRole('button', { name: /^Create$/ }).click();
  192 |       expect((await created).ok(), 'the Configurator created the department').toBe(true);
  193 | 
> 194 |       await expect
      |       ^ Error: rainmaker-common should hold a message for the new department PW_5C2B26EF_DEPTLOC
  195 |         .poll(
  196 |           async () => (await searchLocalizations(accessToken, CORRECT_MODULE))
  197 |             .filter((m) => m.code.toUpperCase().endsWith(code.toUpperCase()) || m.message === name)
  198 |             .map((m) => m.code),
  199 |           { timeout: 30_000, intervals: [3_000], message: `rainmaker-common should hold a message for the new department ${code}` },
  200 |         )
  201 |         .not.toEqual([]);
  202 |     } finally {
  203 |       await cleanupMdms([code], 'common-masters.Department', ROOT_TENANT, loadAuth());
  204 |     }
  205 |   });
  206 | });
  207 | 
```