# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: citizen/complaint-detail-page.spec.ts >> complaint location section is hidden when absent and supports valid zero-axis coordinates (#1750)
- Location: tests/citizen/complaint-detail-page.spec.ts:77:5

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('.leaflet-container .leaflet-marker-icon')
Expected: 1
Received: 0
Timeout:  15000ms

Call log:
  - Expect "toHaveCount" with timeout 15000ms
  - waiting for locator('.leaflet-container .leaflet-marker-icon')
    19 × locator resolved to 0 elements
       - unexpected value "0"

```

# Page snapshot

```yaml
- generic [ref=e5]:
  - generic [ref=e7] [cursor=pointer]:
    - generic [ref=e8]:
      - img "Logo" [ref=e9]
      - heading [level=3]
    - generic [ref=e13]:
      - generic [ref=e14]: English
      - img [ref=e16]
  - generic [ref=e19]:
    - complementary [ref=e20]:
      - generic [ref=e21]:
        - generic [ref=e23]: E
        - generic [ref=e24]: E2E-Citizen-1796196248265
        - generic [ref=e25]: "748019311"
      - navigation "Sidebar navigation" [ref=e26]:
        - link "Citizen Complaint Resolution System" [ref=e27] [cursor=pointer]:
          - /url: /digit-ui/citizen/pgr-home
          - img [ref=e29]
          - generic [ref=e31]: Citizen Complaint Resolution System
        - link "Edit Profile" [ref=e32] [cursor=pointer]:
          - /url: /digit-ui/citizen/user/profile
          - img [ref=e33]
          - generic [ref=e36]: Edit Profile
        - button "Logout" [ref=e37] [cursor=pointer]:
          - img [ref=e38]
          - generic [ref=e41]: Logout
        - button "HELPLINE 0000000000" [ref=e42] [cursor=pointer]:
          - img [ref=e43]
          - generic [ref=e46]:
            - generic [ref=e47]: HELPLINE
            - generic [ref=e48]: "0000000000"
    - generic [ref=e49]:
      - generic [ref=e50] [cursor=pointer]:
        - img [ref=e51]
        - paragraph [ref=e54]: Back
      - generic [ref=e55]:
        - banner [ref=e56]:
          - heading "Complaint Summary" [level=1] [ref=e57]
          - generic [ref=e58]: PENDING FOR ASSIGNMENT
          - generic [ref=e61]:
            - button "Download Application" [ref=e62]:
              - img [ref=e63]
              - text: Download Application
            - button "Print Application" [ref=e66]:
              - img [ref=e67]
              - text: Print Application
        - generic [ref=e72]:
          - generic [ref=e73]:
            - heading "Complaint Classification" [level=2] [ref=e74]
            - generic [ref=e75]:
              - generic [ref=e76]:
                - generic [ref=e77]: Complaint Type
                - generic [ref=e78]: Security
              - generic [ref=e79]:
                - generic [ref=e80]: Complaint Sub-Type
                - generic [ref=e81]: Fake county website
          - generic [ref=e82]:
            - heading "Complaint Details" [level=2] [ref=e83]
            - generic [ref=e84]:
              - generic [ref=e85]:
                - generic [ref=e86]: Complaint No.
                - generic [ref=e87]: CMS-2026-640
              - generic [ref=e88]:
                - generic [ref=e89]: Application Status
                - generic [ref=e90]: Pending for assignment
              - generic [ref=e91]:
                - generic [ref=e92]: Responsible Department
                - generic [ref=e93]: Cyber Department
              - generic [ref=e94]:
                - generic [ref=e95]: Expected Resolution Date
                - generic [ref=e96]: 3-Dec-2026
              - generic [ref=e97]:
                - generic [ref=e98]: Additional Details
                - generic [ref=e99]: "PW #1750 equator geo-location detail test"
              - generic [ref=e100]:
                - generic [ref=e101]: Filed Date
                - generic [ref=e102]: 2-Dec-2026
              - generic [ref=e103]:
                - generic [ref=e104]: Landmark
                - generic [ref=e105]: NA
              - generic [ref=e106]:
                - generic [ref=e107]: Address
                - generic [ref=e108]: Nyayo Highrise, Lang'ata, Nairobi City
              - generic [ref=e109]:
                - generic [ref=e110]: County
                - generic [ref=e111]: Nairobi City
              - generic [ref=e112]:
                - generic [ref=e113]: Subcounty
                - generic [ref=e114]: Lang'ata
              - generic [ref=e115]:
                - generic [ref=e116]: Ward
                - generic [ref=e117]: Nyayo Highrise
          - heading "Complaint Location" [level=2] [ref=e119]
          - generic [ref=e120]:
            - heading "Activity timeline" [level=2] [ref=e121]
            - generic [ref=e123]:
              - img [ref=e126]
              - generic [ref=e130]:
                - generic [ref=e131]: Applied
                - generic [ref=e132]:
                  - generic [ref=e133]: 02/12/2026
                  - generic [ref=e134]: E2E-Citizen-1796196248265
                  - generic [ref=e135]: "Contact Details: 748019311"
                  - button "Withdraw" [ref=e138] [cursor=pointer]
  - img "Powered by DIGIT" [ref=e141] [cursor=pointer]
```

# Test source

```ts
  55  |   console.log(`Testing complaint: ${complaintId}`);
  56  | 
  57  |   await citizenOtpLogin(page);
  58  | 
  59  |   // Navigate to the complaint details page
  60  |   await page.goto(`${BASE_URL}/digit-ui/citizen/pgr/complaints/${complaintId}`, {
  61  |     waitUntil: 'domcontentloaded',
  62  |   });
  63  |   await page.waitForTimeout(12000);
  64  | 
  65  |   // Page should render complaint details, not be stuck on spinner
  66  |   const heading = page.locator('text=Complaint Summary');
  67  |   await expect(heading).toBeVisible({ timeout: 5_000 });
  68  | 
  69  |   const complaintNo = page.locator(`text=${complaintId}`);
  70  |   await expect(complaintNo).toBeVisible({ timeout: 5_000 });
  71  | 
  72  |   // No JS errors about reading properties of undefined
  73  |   const crashErrors = pageErrors.filter(e => e.includes('Cannot read properties of undefined'));
  74  |   expect(crashErrors, `JS crash errors: ${crashErrors.join('; ')}`).toHaveLength(0);
  75  | });
  76  | 
  77  | test('complaint location section is hidden when absent and supports valid zero-axis coordinates (#1750)', {
  78  |   annotation: {
  79  |     type: 'description',
  80  |     description: `End-to-end coordinate-display contract for citizen complaint details. API-files four complaints owned by the logged-in citizen: an empty geoLocation, the historical (0,0) sentinel, a point on the equator, and a point on the prime meridian. The whole Complaint Location card must be absent for the first two and must render a Leaflet marker for the latter two. This catches both the empty-header bug and truthiness guards that accidentally reject a legitimate zero coordinate.`,
  81  |   },
  82  |   tag: ['@area:pgr', '@ccrs:1750', '@kind:regression', '@layer:ui', '@persona:citizen'],
  83  | }, async ({ page }) => {
  84  |   test.setTimeout(180_000);
  85  | 
  86  |   if (!readProvisionedCitizen()) {
  87  |     test.skip(true, 'citizen-fixture.json missing — citizen-setup project did not run');
  88  |     return;
  89  |   }
  90  | 
  91  |   let ids: { missing: string; legacyZero: string; equator: string; primeMeridian: string };
  92  |   try {
  93  |     const [missing, legacyZero, equator, primeMeridian] = await Promise.all([
  94  |       seedComplaintAsCitizen({
  95  |         description: 'PW #1750 missing geo-location detail test',
  96  |         geoLocation: {},
  97  |       }),
  98  |       seedComplaintAsCitizen({
  99  |         description: 'PW #1750 legacy zero geo-location detail test',
  100 |         geoLocation: { latitude: 0, longitude: 0 },
  101 |       }),
  102 |       seedComplaintAsCitizen({
  103 |         description: 'PW #1750 equator geo-location detail test',
  104 |         geoLocation: { latitude: 0, longitude: 36.8 },
  105 |       }),
  106 |       seedComplaintAsCitizen({
  107 |         description: 'PW #1750 prime-meridian geo-location detail test',
  108 |         geoLocation: { latitude: -1.2, longitude: 0 },
  109 |       }),
  110 |     ]);
  111 |     ids = {
  112 |       missing: missing.srid,
  113 |       legacyZero: legacyZero.srid,
  114 |       equator: equator.srid,
  115 |       primeMeridian: primeMeridian.srid,
  116 |     };
  117 |   } catch (error) {
  118 |     test.skip(true, `complaint create blocked on this deployment: ${(error as Error).message.slice(0, 200)}`);
  119 |     return;
  120 |   }
  121 | 
  122 |   await citizenOtpLogin(page);
  123 |   await page.route('https://nominatim.openstreetmap.org/reverse**', (route) =>
  124 |     route.fulfill({
  125 |       status: 200,
  126 |       contentType: 'application/json',
  127 |       body: JSON.stringify({ display_name: 'Playwright coordinate contract' }),
  128 |     }),
  129 |   );
  130 | 
  131 |   const locationHeading = () =>
  132 |     page.getByText(/^(Complaint Location|CS_COMPLAINT_LOCATION)$/i, { exact: true });
  133 |   const locationMarker = () => page.locator('.leaflet-container .leaflet-marker-icon');
  134 |   const openComplaint = async (srid: string) => {
  135 |     await page.goto(`${BASE_URL}/digit-ui/citizen/pgr/complaints/${srid}`, {
  136 |       waitUntil: 'domcontentloaded',
  137 |       timeout: 30_000,
  138 |     });
  139 |     await expect(page.getByText('Complaint Summary', { exact: true })).toBeVisible({ timeout: 30_000 });
  140 |   };
  141 | 
  142 |   await openComplaint(ids.missing);
  143 |   await expect(
  144 |     locationHeading(),
  145 |     'SQL NULL coordinates must hide the complete card, not leave an empty heading',
  146 |   ).toHaveCount(0);
  147 |   await expect(locationMarker()).toHaveCount(0);
  148 | 
  149 |   await openComplaint(ids.legacyZero);
  150 |   await expect(locationHeading(), 'historical (0,0) must remain treated as absent').toHaveCount(0);
  151 |   await expect(locationMarker()).toHaveCount(0);
  152 | 
  153 |   await openComplaint(ids.equator);
  154 |   await expect(locationHeading(), 'latitude=0 with non-zero longitude is a valid location').toBeVisible();
> 155 |   await expect(locationMarker()).toHaveCount(1);
      |                                  ^ Error: expect(locator).toHaveCount(expected) failed
  156 | 
  157 |   await openComplaint(ids.primeMeridian);
  158 |   await expect(locationHeading(), 'longitude=0 with non-zero latitude is a valid location').toBeVisible();
  159 |   await expect(locationMarker()).toHaveCount(1);
  160 | });
  161 | 
```