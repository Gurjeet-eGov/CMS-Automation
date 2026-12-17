# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/employees.spec.ts >> manage/employees >> 5. deactivate — INACTIVE + deactivation reason applied
- Location: tests/admin/employees.spec.ts:804:7

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: "INACTIVE"
Received: "EMPLOYED"
```

# Test source

```ts
  796 | 
  797 |     // TODO: role-removal cleanup — afterAll soft-deactivates the employee,
  798 |     // which cascades active=false onto the user, so the CITIZEN role is
  799 |     // effectively quarantined. A dedicated "remove role via HRMS _update"
  800 |     // helper should land in helpers/teardown.ts so we can revert role adds
  801 |     // on long-lived employees without nuking the whole record.
  802 |   });
  803 | 
  804 |   test('5. deactivate — INACTIVE + deactivation reason applied', {
  805 |     annotation: {
  806 |       type: 'description',
  807 |       description: `End-to-end deactivation flow through the EmployeeEdit form: flip Status to Inactive, the DeactivationReasonSection mounts (sourced from MDMS deactivation-reasons), pick a reason, save. HRMS persists employeeStatus=INACTIVE, isActive=false, and a non-empty deactivationDetails array.
  808 | 
  809 | Steps:
  810 | 1. Generate a unique code; track for cleanup.
  811 | 2. API-seed a fresh employee (faster than UI create).
  812 | 3. Navigate to LIST_PATH; search; click row; click Edit.
  813 | 4. Click Status select; pick Inactive option.
  814 | 5. Wait for Reason for deactivation dropdown to mount within 10s.
  815 | 6. Click it; pick first option matching ORDERBYCOMMISSIONER or OTHERS (MDMS-seeded values).
  816 | 7. Click Save; wait 2s.
  817 | 8. POST /egov-hrms/employees/_search; assert employeeStatus === 'INACTIVE', isActive === false, deactivationDetails is a non-empty array.
  818 | 
  819 | The MDMS reason source is asserted indirectly — if the dropdown has no options the click would fail, surfacing the upstream gap.`,
  820 |     },
  821 |     tag: ['@area:configurator-manage', '@area:hrms', '@kind:regression', '@layer:ui', '@persona:admin'] }, async ({
  822 |     page,
  823 |   }, testInfo) => {
  824 |     test.skip(
  825 |       !seedFksResolved && !process.env.SEED_DEPT,
  826 |       'no existing employee to derive live HRMS FKs from — set SEED_* env vars',
  827 |     );
  828 |     const code = testCode(testInfo, 'EMP_DEACT');
  829 |     const uniq = code.split('_').pop() || '22222';
  830 |     const mobile = generateValidMobile(mobileRule);
  831 |     createdCodes.add(code);
  832 | 
  833 |     // Create via API (faster than clicking through) then flip via UI.
  834 |     const auth = loadAuth();
  835 |     const createPayload = {
  836 |       RequestInfo: requestInfo(auth, '_create'),
  837 |       Employees: [{
  838 |         tenantId: TENANT_CODE,
  839 |         code,
  840 |         employeeStatus: 'EMPLOYED',
  841 |         employeeType: 'PERMANENT',
  842 |         dateOfAppointment: Date.now() - 30 * 24 * 3600_000,
  843 |         user: {
  844 |           userName: code.toLowerCase().replace(/_/g, '.'),
  845 |           name: `PW Deact ${uniq}`,
  846 |           mobileNumber: mobile,
  847 |           type: 'EMPLOYEE',
  848 |           active: true,
  849 |           gender: 'MALE',
  850 |           dob: 631152000000,
  851 |           password: 'eGov@123',
  852 |           tenantId: TENANT_CODE,
  853 |           roles: [{ code: 'EMPLOYEE', name: 'Employee', tenantId: TENANT_CODE }],
  854 |         },
  855 |         jurisdictions: [{
  856 |           boundary: SEED_BOUNDARY, boundaryType: SEED_BOUNDARY_TYPE,
  857 |           hierarchy: SEED_HIERARCHY, hierarchyType: SEED_HIERARCHY,
  858 |           tenantId: TENANT_CODE, isActive: true,
  859 |         }],
  860 |         assignments: [{
  861 |           department: SEED_DEPT, designation: SEED_DESIG,
  862 |           fromDate: Date.now() - 30 * 24 * 3600_000,
  863 |           isCurrentAssignment: true,
  864 |         }],
  865 |       }],
  866 |     };
  867 |     await postJson(auth, '/egov-hrms/employees/_create?tenantId=' + TENANT_CODE, createPayload);
  868 | 
  869 |     // Edit via UI → flip Status to Inactive → reason renders → save.
  870 |     await page.goto(LIST_PATH);
  871 |     await page.locator('#main-content').getByPlaceholder(/search/i).first().fill(code);
  872 |     await page.waitForLoadState('networkidle').catch(() => {});
  873 |     await page.getByRole('row').filter({ hasText: code }).click();
  874 |     await page.getByRole('button', { name: /^Edit$/i }).click();
  875 | 
  876 |     const statusSelect = page.getByLabel(/^Status$/i);
  877 |     await statusSelect.click();
  878 |     await page.getByRole('option', { name: /Inactive/i }).click();
  879 | 
  880 |     // DeactivationReasonSection mounts — its "Reason for deactivation"
  881 |     // dropdown sources from the `deactivation-reasons` MDMS collection.
  882 |     const reasonSelect = page.getByLabel(/Reason for deactivation/i);
  883 |     await expect(reasonSelect).toBeVisible({ timeout: 10_000 });
  884 |     await reasonSelect.click();
  885 |     // MDMS on tenant holds at minimum ORDERBYCOMMISSIONER + OTHERS.
  886 |     const reasonOption = page.getByRole('option', { name: /ORDERBYCOMMISSIONER|OTHERS/ }).first();
  887 |     await reasonOption.click();
  888 | 
  889 |     await page.getByRole('button', { name: /^Save$/i }).click();
  890 |     await page.waitForTimeout(2000);
  891 | 
  892 |     const direct = await postJson(auth,
  893 |       `${HRMS_SEARCH}?tenantId=${TENANT_CODE}&codes=${encodeURIComponent(code)}&limit=1&offset=0`,
  894 |       { RequestInfo: requestInfo(auth) });
  895 |     const emp = ((direct.Employees as HrmsEmployee[]) || [])[0];
> 896 |     expect(emp.employeeStatus).toBe('INACTIVE');
      |                                ^ Error: expect(received).toBe(expected) // Object.is equality
  897 |     expect(emp.isActive).toBe(false);
  898 |     expect(Array.isArray(emp.deactivationDetails)).toBe(true);
  899 |     expect((emp.deactivationDetails as unknown[]).length).toBeGreaterThan(0);
  900 |   });
  901 | 
  902 |   test('7. bulk import — 3 valid + 2 invalid rows, create 3 lands', {
  903 |     annotation: {
  904 |       type: 'description',
  905 |       description: `Bulk-import end-to-end with mixed validity: 3 well-formed rows + 2 deliberately broken rows (short mobile; unknown department + unknown role). Confirms the preview marks 2 errors, the Create button shows "3" (not 5), and HRMS lands all 3 valid employees. Also exercises the invitations CSV download.
  906 | 
  907 | Steps:
  908 | 1. Generate 3 valid + 2 invalid codes; track only valid for cleanup.
  909 | 2. Navigate to /employees/bulk.
  910 | 3. Wait for the Departments label (means reference-counts loaded — closed vocabularies ready).
  911 | 4. Build xlsx via buildEmployeeXlsx with 5 rows (3 valid, 2 invalid by design).
  912 | 5. setInputFiles with the buffer.
  913 | 6. Assert preview shows /2.*error|error.*2/i (order-independent error count).
  914 | 7. Assert button matching /Create\\s+3\\s+(employee|row)s?/i is visible.
  915 | 8. Click Create; wait for /3\\s*(created|success)/i within 90s.
  916 | 9. For each valid code, POST HRMS _search; assert exactly 1 result, isActive !== false.
  917 | 10. Click "Download invitations CSV" (it replaced the credentials CSV in the invite model) and confirm the download path is non-empty.
  918 | 
  919 | The xlsx sheet name is 'Employee' to match excelParser.ts's allow-list (Employee/Employees/EmployeeMaster/HRMS/employee).
  920 | 
  921 | No \`jurisdictions\` column is populated: EmployeeBulkImport.tsx treats it as
  922 | fully optional (parse-time: a warning, not a blocking error; validateRow:
  923 | skipped entirely when falsy) — and on this deployment the ROOT tenant (where
  924 | this spec manages employees) has zero boundary-hierarchy nodes at all,
  925 | so ANY jurisdiction code
  926 | would fail the row-level "Boundary not found" check regardless of which
  927 | code was chosen. Omitting the column sidesteps a tenant-shape dependency
  928 | this test was never actually about.
  929 | 
  930 | Invalid row 1 uses a syntactically well-formed DOB (only the mobile is
  931 | short) rather than mobile+DOB both broken: excelParser.ts's parseEmployeeExcel
  932 | treats a malformed DOB as a parse-time failure and drops the row from the
  933 | returned data array entirely (never reaches the preview table at all), which
  934 | would silently shrink "Total" from 5 to 4 and defeat this test's own "preview
  935 | marks 2 errors" contract. A bad mobile alone still fails validateRow's
  936 | per-tenant MDMS length/pattern check and shows as an Error row, which is what
  937 | the test is actually asserting.`,
  938 |     },
  939 |     tag: ['@area:configurator-manage', '@area:hrms', '@kind:edge-case', '@layer:ui', '@persona:admin'] }, async ({
  940 |     page,
  941 |   }, testInfo) => {
  942 |     const validCodes = [1, 2, 3].map((i) => testCodeIndexed(testInfo, 'EMP_BULK_OK', i));
  943 |     const invalidCodes = [1, 2].map((i) => testCodeIndexed(testInfo, 'EMP_BULK_BAD', i));
  944 |     validCodes.forEach((c) => createdCodes.add(c));
  945 |     // Invalid rows are never created — no cleanup needed.
  946 | 
  947 |     await page.goto(`${LIST_PATH}/bulk`);
  948 | 
  949 |     // Wait for reference counts to populate so validateRow has the closed
  950 |     // vocabularies (departments/designations/boundaries) loaded.
  951 |     await expect(
  952 |       page.getByText(/Departments/i).first(),
  953 |     ).toBeVisible({ timeout: 30_000 });
  954 | 
  955 |     const rows = [
  956 |       // Valid trio — PW_ codes, tenant-valid mobiles, real dept/desig. No
  957 |       // jurisdictions column (see annotation — optional, and unusable at
  958 |       // this spec's ROOT tenant which has no boundary hierarchy at all).
  959 |       ...validCodes.map((c, i) => ({
  960 |         employeeCode: c,
  961 |         name: `PW Bulk ${lettersOnly(String(i + 1))}`, // letters only: DIGIT 3.0 refuses names with digits
  962 |         userName: '',
  963 |         // Valid for THIS tenant's MDMS mobile rule — no hardcoded '07…'.
  964 |         mobileNumber: generateValidMobile(mobileRule),
  965 |         emailId: `${c.toLowerCase()}@example.com`,
  966 |         gender: 'FEMALE',
  967 |         dob: '1992-03-15',
  968 |         department: SEED_DEPT,
  969 |         designation: SEED_DESIG,
  970 |         roles: 'EMPLOYEE',
  971 |         jurisdictions: '',
  972 |         dateOfAppointment: '2026-02-01',
  973 |       })),
  974 |       // Invalid row 1 — mobile too short. DOB is well-formed on purpose: a
  975 |       // malformed DOB makes excelParser.ts drop the row at PARSE time (never
  976 |       // reaches the preview table), which would silently shrink this test's
  977 |       // "5 rows, 2 errors" contract to 4 rows — see annotation.
  978 |       {
  979 |         employeeCode: invalidCodes[0],
  980 |         name: 'PW Bulk Bad One',
  981 |         userName: '',
  982 |         mobileNumber: '99999',
  983 |         emailId: `${invalidCodes[0].toLowerCase()}@example.com`,
  984 |         gender: 'MALE',
  985 |         dob: '1988-04-10',
  986 |         department: SEED_DEPT,
  987 |         designation: SEED_DESIG,
  988 |         roles: 'EMPLOYEE',
  989 |         jurisdictions: '',
  990 |         dateOfAppointment: '',
  991 |       },
  992 |       // Invalid row 2 — unknown department + unknown role code.
  993 |       {
  994 |         employeeCode: invalidCodes[1],
  995 |         name: 'PW Bulk Bad Two',
  996 |         userName: '',
```