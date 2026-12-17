# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: citizen/complaint-detail-page.spec.ts >> complaint location section is hidden when absent and supports valid zero-axis coordinates (#1750)
- Location: tests/citizen/complaint-detail-page.spec.ts:92:5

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
        - generic [ref=e24]: E2E-Citizen-1796896836959
        - generic [ref=e25]: "732487674"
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
                - generic [ref=e87]: CMS-2026-880
              - generic [ref=e88]:
                - generic [ref=e89]: Application Status
                - generic [ref=e90]: Pending for assignment
              - generic [ref=e91]:
                - generic [ref=e92]: Responsible Department
                - generic [ref=e93]: Cyber Department
              - generic [ref=e94]:
                - generic [ref=e95]: Expected Resolution Date
                - generic [ref=e96]: 11-Dec-2026
              - generic [ref=e97]:
                - generic [ref=e98]: Additional Details
                - generic [ref=e99]: "PW #1750 equator geo-location detail test"
              - generic [ref=e100]:
                - generic [ref=e101]: Filed Date
                - generic [ref=e102]: 10-Dec-2026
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
                  - generic [ref=e133]: 10/12/2026
                  - generic [ref=e134]: E2E-Citizen-1796896836959
                  - generic [ref=e135]: "Contact Details: 732487674"
                  - button "Withdraw" [ref=e138] [cursor=pointer]
  - img "Powered by DIGIT" [ref=e141] [cursor=pointer]
```

# Test source

```ts
  70  |   const heading = page.locator('text=Complaint Summary');
  71  |   await expect(heading).toBeVisible({ timeout: 5_000 });
  72  | 
  73  |   const complaintNo = page.locator(`text=${complaintId}`);
  74  |   await expect(complaintNo).toBeVisible({ timeout: 5_000 });
  75  | 
  76  |   // ADH/001: wherever the page shows the text after the colon, the text before it comes too.
  77  |   const afterColon = COLON_DESCRIPTION.slice(COLON_DESCRIPTION.indexOf(':') + 1).trim();
  78  |   const pageText = async () => (await page.locator('body').innerText()).replace(/\s+/g, ' ');
  79  |   await expect.poll(async () => (await pageText()).includes(afterColon), {
  80  |     message: `the description must be on the page (positive control: "${afterColon}")`,
  81  |     timeout: 30_000,
  82  |   }).toBe(true);
  83  |   const shown = await pageText();
  84  |   expect(shown.split(COLON_DESCRIPTION).length, `where the page shows "${afterColon}" it must show the full description "${COLON_DESCRIPTION}": the text before the colon is missing`)
  85  |     .toBe(shown.split(afterColon).length);
  86  | 
  87  |   // No JS errors about reading properties of undefined
  88  |   const crashErrors = pageErrors.filter(e => e.includes('Cannot read properties of undefined'));
  89  |   expect(crashErrors, `JS crash errors: ${crashErrors.join('; ')}`).toHaveLength(0);
  90  | });
  91  | 
  92  | test('complaint location section is hidden when absent and supports valid zero-axis coordinates (#1750)', {
  93  |   annotation: {
  94  |     type: 'description',
  95  |     description: `End-to-end coordinate-display contract for citizen complaint details. API-files four complaints owned by the logged-in citizen: an empty geoLocation, the historical (0,0) sentinel, a point on the equator, and a point on the prime meridian. The whole Complaint Location card must be absent for the first two and must render a Leaflet marker for the latter two. This catches both the empty-header bug and truthiness guards that accidentally reject a legitimate zero coordinate.`,
  96  |   },
  97  |   tag: ['@area:pgr', '@ccrs:1750', '@kind:regression', '@layer:ui', '@persona:citizen'],
  98  | }, async ({ page }) => {
  99  |   test.setTimeout(180_000);
  100 | 
  101 |   if (!readProvisionedCitizen()) {
  102 |     test.skip(true, 'citizen-fixture.json missing — citizen-setup project did not run');
  103 |     return;
  104 |   }
  105 | 
  106 |   let ids: { missing: string; legacyZero: string; equator: string; primeMeridian: string };
  107 |   try {
  108 |     const [missing, legacyZero, equator, primeMeridian] = await Promise.all([
  109 |       seedComplaintAsCitizen({
  110 |         description: 'PW #1750 missing geo-location detail test',
  111 |         geoLocation: {},
  112 |       }),
  113 |       seedComplaintAsCitizen({
  114 |         description: 'PW #1750 legacy zero geo-location detail test',
  115 |         geoLocation: { latitude: 0, longitude: 0 },
  116 |       }),
  117 |       seedComplaintAsCitizen({
  118 |         description: 'PW #1750 equator geo-location detail test',
  119 |         geoLocation: { latitude: 0, longitude: 36.8 },
  120 |       }),
  121 |       seedComplaintAsCitizen({
  122 |         description: 'PW #1750 prime-meridian geo-location detail test',
  123 |         geoLocation: { latitude: -1.2, longitude: 0 },
  124 |       }),
  125 |     ]);
  126 |     ids = {
  127 |       missing: missing.srid,
  128 |       legacyZero: legacyZero.srid,
  129 |       equator: equator.srid,
  130 |       primeMeridian: primeMeridian.srid,
  131 |     };
  132 |   } catch (error) {
  133 |     test.skip(true, `complaint create blocked on this deployment: ${(error as Error).message.slice(0, 200)}`);
  134 |     return;
  135 |   }
  136 | 
  137 |   await citizenOtpLogin(page);
  138 |   await page.route('https://nominatim.openstreetmap.org/reverse**', (route) =>
  139 |     route.fulfill({
  140 |       status: 200,
  141 |       contentType: 'application/json',
  142 |       body: JSON.stringify({ display_name: 'Playwright coordinate contract' }),
  143 |     }),
  144 |   );
  145 | 
  146 |   const locationHeading = () =>
  147 |     page.getByText(/^(Complaint Location|CS_COMPLAINT_LOCATION)$/i, { exact: true });
  148 |   const locationMarker = () => page.locator('.leaflet-container .leaflet-marker-icon');
  149 |   const openComplaint = async (srid: string) => {
  150 |     await page.goto(`${BASE_URL}/digit-ui/citizen/pgr/complaints/${srid}`, {
  151 |       waitUntil: 'domcontentloaded',
  152 |       timeout: 30_000,
  153 |     });
  154 |     await expect(page.getByText('Complaint Summary', { exact: true })).toBeVisible({ timeout: 30_000 });
  155 |   };
  156 | 
  157 |   await openComplaint(ids.missing);
  158 |   await expect(
  159 |     locationHeading(),
  160 |     'SQL NULL coordinates must hide the complete card, not leave an empty heading',
  161 |   ).toHaveCount(0);
  162 |   await expect(locationMarker()).toHaveCount(0);
  163 | 
  164 |   await openComplaint(ids.legacyZero);
  165 |   await expect(locationHeading(), 'historical (0,0) must remain treated as absent').toHaveCount(0);
  166 |   await expect(locationMarker()).toHaveCount(0);
  167 | 
  168 |   await openComplaint(ids.equator);
  169 |   await expect(locationHeading(), 'latitude=0 with non-zero longitude is a valid location').toBeVisible();
> 170 |   await expect(locationMarker()).toHaveCount(1);
      |                                  ^ Error: expect(locator).toHaveCount(expected) failed
  171 | 
  172 |   await openComplaint(ids.primeMeridian);
  173 |   await expect(locationHeading(), 'longitude=0 with non-zero latitude is a valid location').toBeVisible();
  174 |   await expect(locationMarker()).toHaveCount(1);
  175 | });
  176 | 
```