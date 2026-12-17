# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: employee/inbox-filters.spec.ts >> employee inbox-v2 — filter options follow jurisdiction and department >> the boundary filter offers only the viewer's jurisdiction, and the subcategory filter only its department's types @CMS/182
- Location: tests/employee/inbox-filters.spec.ts:464:7

# Error details

```
Error: the subcategory filter must offer only the 4 types the viewer's departments own (of 8)

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 4
Received:    8
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e5]:
    - generic [ref=e6]:
      - img "Logo" [ref=e9] [cursor=pointer]
      - generic [ref=e10]:
        - button "admin-one·1 department·1 role" [ref=e13] [cursor=pointer]:
          - generic "admin-one · 1 department · 1 role" [ref=e14]: admin-one·1 department·1 role
        - generic [ref=e18] [cursor=pointer]:
          - generic [ref=e19]: en
          - img [ref=e21]
        - generic [ref=e26] [cursor=pointer]:
          - generic [ref=e27]: B
          - img [ref=e29]
    - generic:
      - generic [ref=e32]:
        - generic [ref=e33]:
          - generic "Home" [ref=e35] [cursor=pointer]:
            - img [ref=e37]
            - generic [ref=e40]: Home
          - generic [ref=e41]:
            - generic [ref=e42]: Complaints
            - generic "File a Complaint" [ref=e44] [cursor=pointer]:
              - img [ref=e46]
              - generic [ref=e49]: File a Complaint
            - generic "Search Complaint" [ref=e51] [cursor=pointer]:
              - img [ref=e53]
              - generic [ref=e56]: Search Complaint
        - generic [ref=e57]:
          - button "Logout" [ref=e58] [cursor=pointer]:
            - img [ref=e59]
            - generic [ref=e62]: Logout
          - img "eGov Foundation" [ref=e64]
      - button "Close sidebar" [expanded] [ref=e65] [cursor=pointer]:
        - img [ref=e66]
    - generic [ref=e68]:
      - generic [ref=e71]:
        - list [ref=e72]:
          - listitem [ref=e73]:
            - link "Home" [ref=e74] [cursor=pointer]:
              - /url: /admin-one/digit-ui/employee
            - generic [ref=e75]: /
          - listitem [ref=e76]:
            - generic [ref=e77]: Inbox
        - generic [ref=e78]:
          - banner [ref=e79]:
            - heading "Search Citizen Complaint" [level=1] [ref=e80]
          - generic [ref=e83]:
            - generic [ref=e88]: Complaints Management System
            - generic [ref=e94]:
              - generic [ref=e95]:
                - banner [ref=e96]:
                  - generic [ref=e98]: Complaint No
                - textbox [ref=e101]
              - generic [ref=e102]:
                - banner [ref=e103]:
                  - generic [ref=e105]: Mobile No
                - generic [ref=e107]:
                  - button "+254"
                  - textbox [ref=e108]
              - generic [ref=e109]:
                - banner [ref=e110]:
                  - generic [ref=e112]: Date Range
                - generic [ref=e114]:
                  - textbox [ref=e115]
                  - img [ref=e116] [cursor=pointer]
              - generic [ref=e119]:
                - button "Search" [ref=e120] [cursor=pointer]:
                  - heading "Search" [level=2] [ref=e122]
                - button "Clear" [ref=e123] [cursor=pointer]:
                  - heading "Clear" [level=2] [ref=e125]
            - generic [ref=e128]:
              - generic [ref=e130]:
                - img [ref=e131]
                - generic [ref=e134]: Filter
              - generic [ref=e135]:
                - generic [ref=e137]:
                  - generic [ref=e138]:
                    - text: Complaint Category
                    - combobox "Complaint Category" [ref=e140]:
                      - generic [ref=e141]: Select Complaint Category
                      - img [ref=e142]
                  - generic [ref=e144]:
                    - text: Complaint Subcategory
                    - combobox "Complaint Subcategory" [ref=e146] [cursor=pointer]:
                      - generic "Select Complaint Subcategory" [ref=e147]
                      - img [ref=e148]
                - generic [ref=e151]:
                  - generic [ref=e152]:
                    - text: Province
                    - combobox "Province" [ref=e154]:
                      - generic [ref=e155]: Cidade de Maputo
                      - img [ref=e156]
                  - generic [ref=e158]:
                    - text: District
                    - combobox "District" [ref=e160]:
                      - generic [ref=e161]: KaNyaka
                      - img [ref=e162]
                  - generic [ref=e164]:
                    - text: Administrative Post
                    - combobox "Administrative Post" [ref=e166]:
                      - generic [ref=e167]: KaNyaka
                      - img [ref=e168]
                  - generic [ref=e170]:
                    - text: Locality
                    - combobox "Locality" [ref=e172]:
                      - generic [ref=e173]: Ridzene
                      - img [ref=e174]
                - generic [ref=e176]:
                  - banner [ref=e177]:
                    - generic [ref=e179]: Status
                  - generic [ref=e180]:
                    - generic [ref=e181]:
                      - generic [ref=e182]:
                        - checkbox
                        - img [ref=e184] [cursor=pointer]
                      - generic [ref=e187]: Pending for assignment
                    - generic [ref=e188]:
                      - generic [ref=e189]:
                        - checkbox
                        - img [ref=e191] [cursor=pointer]
                      - generic [ref=e194]: Pending for re-assignment
                    - generic [ref=e195]:
                      - generic [ref=e196]:
                        - checkbox
                        - img [ref=e198] [cursor=pointer]
                      - generic [ref=e201]: Pending at last mile employee
                    - generic [ref=e202]:
                      - generic [ref=e203]:
                        - checkbox
                        - img [ref=e205] [cursor=pointer]
                      - generic [ref=e208]: Rejected
                    - generic [ref=e209]:
                      - generic [ref=e210]:
                        - checkbox
                        - img [ref=e212] [cursor=pointer]
                      - generic [ref=e215]: Resolved
                    - generic [ref=e216]:
                      - generic [ref=e217]:
                        - checkbox
                        - img [ref=e219] [cursor=pointer]
                      - generic [ref=e222]: Closed after rejection
                    - generic [ref=e223]:
                      - generic [ref=e224]:
                        - checkbox
                        - img [ref=e226] [cursor=pointer]
                      - generic [ref=e229]: Closed after resolution
                    - generic [ref=e230]:
                      - generic [ref=e231]:
                        - checkbox
                        - img [ref=e233] [cursor=pointer]
                      - generic [ref=e236]: Cancelled
              - generic [ref=e237]:
                - button "Apply" [ref=e238] [cursor=pointer]:
                  - heading "Apply" [level=2] [ref=e240]
                - button "Clear All" [ref=e241] [cursor=pointer]:
                  - heading "Clear All" [level=2] [ref=e243]
            - generic [ref=e244]:
              - tablist [ref=e245]:
                - tab "My Complaints" [ref=e246] [cursor=pointer]:
                  - generic [ref=e247]: My Complaints
                - tab "All Complaints" [selected] [ref=e248] [cursor=pointer]:
                  - generic [ref=e249]: All Complaints
              - generic [ref=e250]:
                - table [ref=e253]:
                  - rowgroup [ref=e254]:
                    - row "Complaint No Locality Current Status Current Owner SLA (Days Remaining)" [ref=e255]:
                      - columnheader "Complaint No" [ref=e257] [cursor=pointer]:
                        - generic [ref=e258]: Complaint No
                        - img [ref=e260]
                      - columnheader "Locality" [ref=e264] [cursor=pointer]:
                        - generic "Locality" [ref=e265]
                        - img [ref=e267]
                      - columnheader "Current Status" [ref=e271] [cursor=pointer]:
                        - generic [ref=e272]: Current Status
                        - img [ref=e274]
                      - columnheader "Current Owner" [ref=e278]:
                        - generic [ref=e279]: Current Owner
                      - columnheader "SLA (Days Remaining)" [ref=e281] [cursor=pointer]:
                        - generic "SLA (Days Remaining)" [ref=e282]
                        - img [ref=e284]
                  - rowgroup [ref=e287]:
                    - row "KE-ADMIN-ONE-PGR-2026-12-09-428048 Roads Ridzene Pending for assignment NA -5" [ref=e288]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-09-428048 Roads" [ref=e289]:
                        - generic [ref=e291]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-09-428048" [ref=e293] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-09-428048
                          - generic [ref=e294]: Roads
                      - cell "Ridzene" [ref=e295]:
                        - generic [ref=e296]: Ridzene
                      - cell "Pending for assignment" [ref=e297]:
                        - generic [ref=e298]: Pending for assignment
                      - cell "NA" [ref=e299]:
                        - generic [ref=e300]: NA
                      - cell "-5" [ref=e301]:
                        - generic [ref=e304]: "-5"
                    - row "KE-ADMIN-ONE-PGR-2026-12-09-428053 Roads Ridzene Pending for assignment NA -5" [ref=e305]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-09-428053 Roads" [ref=e306]:
                        - generic [ref=e308]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-09-428053" [ref=e310] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-09-428053
                          - generic [ref=e311]: Roads
                      - cell "Ridzene" [ref=e312]:
                        - generic [ref=e313]: Ridzene
                      - cell "Pending for assignment" [ref=e314]:
                        - generic [ref=e315]: Pending for assignment
                      - cell "NA" [ref=e316]:
                        - generic [ref=e317]: NA
                      - cell "-5" [ref=e318]:
                        - generic [ref=e321]: "-5"
                    - row "KE-ADMIN-ONE-PGR-2026-12-07-425475 Roads Ridzene Pending for assignment NA -3" [ref=e322]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-07-425475 Roads" [ref=e323]:
                        - generic [ref=e325]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-07-425475" [ref=e327] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-07-425475
                          - generic [ref=e328]: Roads
                      - cell "Ridzene" [ref=e329]:
                        - generic [ref=e330]: Ridzene
                      - cell "Pending for assignment" [ref=e331]:
                        - generic [ref=e332]: Pending for assignment
                      - cell "NA" [ref=e333]:
                        - generic [ref=e334]: NA
                      - cell "-3" [ref=e335]:
                        - generic [ref=e338]: "-3"
                    - row "KE-ADMIN-ONE-PGR-2026-12-07-425476 Roads Ridzene Pending at LME Isabel Come -3" [ref=e339]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-07-425476 Roads" [ref=e340]:
                        - generic [ref=e342]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-07-425476" [ref=e344] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-07-425476
                          - generic [ref=e345]: Roads
                      - cell "Ridzene" [ref=e346]:
                        - generic [ref=e347]: Ridzene
                      - cell "Pending at LME" [ref=e348]:
                        - generic [ref=e349]: Pending at LME
                      - cell "Isabel Come" [ref=e350]:
                        - generic [ref=e351]: Isabel Come
                      - cell "-3" [ref=e352]:
                        - generic [ref=e355]: "-3"
                    - row "KE-ADMIN-ONE-PGR-2026-12-07-425482 Roads Ridzene Pending for assignment NA -3" [ref=e356]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-07-425482 Roads" [ref=e357]:
                        - generic [ref=e359]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-07-425482" [ref=e361] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-07-425482
                          - generic [ref=e362]: Roads
                      - cell "Ridzene" [ref=e363]:
                        - generic [ref=e364]: Ridzene
                      - cell "Pending for assignment" [ref=e365]:
                        - generic [ref=e366]: Pending for assignment
                      - cell "NA" [ref=e367]:
                        - generic [ref=e368]: NA
                      - cell "-3" [ref=e369]:
                        - generic [ref=e372]: "-3"
                    - row "KE-ADMIN-ONE-PGR-2026-12-07-425496 Roads Ridzene Pending for assignment NA -3" [ref=e373]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-07-425496 Roads" [ref=e374]:
                        - generic [ref=e376]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-07-425496" [ref=e378] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-07-425496
                          - generic [ref=e379]: Roads
                      - cell "Ridzene" [ref=e380]:
                        - generic [ref=e381]: Ridzene
                      - cell "Pending for assignment" [ref=e382]:
                        - generic [ref=e383]: Pending for assignment
                      - cell "NA" [ref=e384]:
                        - generic [ref=e385]: NA
                      - cell "-3" [ref=e386]:
                        - generic [ref=e389]: "-3"
                    - row "KE-ADMIN-ONE-PGR-2026-12-07-425498 Roads Ridzene Pending for assignment NA -3" [ref=e390]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-07-425498 Roads" [ref=e391]:
                        - generic [ref=e393]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-07-425498" [ref=e395] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-07-425498
                          - generic [ref=e396]: Roads
                      - cell "Ridzene" [ref=e397]:
                        - generic [ref=e398]: Ridzene
                      - cell "Pending for assignment" [ref=e399]:
                        - generic [ref=e400]: Pending for assignment
                      - cell "NA" [ref=e401]:
                        - generic [ref=e402]: NA
                      - cell "-3" [ref=e403]:
                        - generic [ref=e406]: "-3"
                    - row "KE-ADMIN-ONE-PGR-2026-12-07-425511 Roads Ridzene Pending for assignment NA -3" [ref=e407]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-07-425511 Roads" [ref=e408]:
                        - generic [ref=e410]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-07-425511" [ref=e412] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-07-425511
                          - generic [ref=e413]: Roads
                      - cell "Ridzene" [ref=e414]:
                        - generic [ref=e415]: Ridzene
                      - cell "Pending for assignment" [ref=e416]:
                        - generic [ref=e417]: Pending for assignment
                      - cell "NA" [ref=e418]:
                        - generic [ref=e419]: NA
                      - cell "-3" [ref=e420]:
                        - generic [ref=e423]: "-3"
                    - row "KE-ADMIN-ONE-PGR-2026-12-07-425512 Roads Ridzene Pending for assignment NA -3" [ref=e424]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-07-425512 Roads" [ref=e425]:
                        - generic [ref=e427]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-07-425512" [ref=e429] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-07-425512
                          - generic [ref=e430]: Roads
                      - cell "Ridzene" [ref=e431]:
                        - generic [ref=e432]: Ridzene
                      - cell "Pending for assignment" [ref=e433]:
                        - generic [ref=e434]: Pending for assignment
                      - cell "NA" [ref=e435]:
                        - generic [ref=e436]: NA
                      - cell "-3" [ref=e437]:
                        - generic [ref=e440]: "-3"
                    - row "KE-ADMIN-ONE-PGR-2026-12-07-425529 Roads Ridzene Pending for assignment NA -3" [ref=e441]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-07-425529 Roads" [ref=e442]:
                        - generic [ref=e444]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-07-425529" [ref=e446] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-07-425529
                          - generic [ref=e447]: Roads
                      - cell "Ridzene" [ref=e448]:
                        - generic [ref=e449]: Ridzene
                      - cell "Pending for assignment" [ref=e450]:
                        - generic [ref=e451]: Pending for assignment
                      - cell "NA" [ref=e452]:
                        - generic [ref=e453]: NA
                      - cell "-3" [ref=e454]:
                        - generic [ref=e457]: "-3"
                    - row "KE-ADMIN-ONE-PGR-2026-12-07-425530 Roads Ridzene Pending for assignment NA -3" [ref=e458]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-07-425530 Roads" [ref=e459]:
                        - generic [ref=e461]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-07-425530" [ref=e463] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-07-425530
                          - generic [ref=e464]: Roads
                      - cell "Ridzene" [ref=e465]:
                        - generic [ref=e466]: Ridzene
                      - cell "Pending for assignment" [ref=e467]:
                        - generic [ref=e468]: Pending for assignment
                      - cell "NA" [ref=e469]:
                        - generic [ref=e470]: NA
                      - cell "-3" [ref=e471]:
                        - generic [ref=e474]: "-3"
                    - row "KE-ADMIN-ONE-PGR-2026-12-07-425531 Roads Ridzene Pending for assignment NA -3" [ref=e475]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-07-425531 Roads" [ref=e476]:
                        - generic [ref=e478]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-07-425531" [ref=e480] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-07-425531
                          - generic [ref=e481]: Roads
                      - cell "Ridzene" [ref=e482]:
                        - generic [ref=e483]: Ridzene
                      - cell "Pending for assignment" [ref=e484]:
                        - generic [ref=e485]: Pending for assignment
                      - cell "NA" [ref=e486]:
                        - generic [ref=e487]: NA
                      - cell "-3" [ref=e488]:
                        - generic [ref=e491]: "-3"
                    - row "KE-ADMIN-ONE-PGR-2026-12-07-425532 Roads Ridzene Pending for assignment NA -3" [ref=e492]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-07-425532 Roads" [ref=e493]:
                        - generic [ref=e495]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-07-425532" [ref=e497] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-07-425532
                          - generic [ref=e498]: Roads
                      - cell "Ridzene" [ref=e499]:
                        - generic [ref=e500]: Ridzene
                      - cell "Pending for assignment" [ref=e501]:
                        - generic [ref=e502]: Pending for assignment
                      - cell "NA" [ref=e503]:
                        - generic [ref=e504]: NA
                      - cell "-3" [ref=e505]:
                        - generic [ref=e508]: "-3"
                    - row "KE-ADMIN-ONE-PGR-2026-12-07-425533 Roads Ridzene Pending for assignment NA -3" [ref=e509]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-07-425533 Roads" [ref=e510]:
                        - generic [ref=e512]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-07-425533" [ref=e514] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-07-425533
                          - generic [ref=e515]: Roads
                      - cell "Ridzene" [ref=e516]:
                        - generic [ref=e517]: Ridzene
                      - cell "Pending for assignment" [ref=e518]:
                        - generic [ref=e519]: Pending for assignment
                      - cell "NA" [ref=e520]:
                        - generic [ref=e521]: NA
                      - cell "-3" [ref=e522]:
                        - generic [ref=e525]: "-3"
                    - row "KE-ADMIN-ONE-PGR-2026-12-07-425538 Roads Ridzene Pending for assignment NA -3" [ref=e526]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-07-425538 Roads" [ref=e527]:
                        - generic [ref=e529]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-07-425538" [ref=e531] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-07-425538
                          - generic [ref=e532]: Roads
                      - cell "Ridzene" [ref=e533]:
                        - generic [ref=e534]: Ridzene
                      - cell "Pending for assignment" [ref=e535]:
                        - generic [ref=e536]: Pending for assignment
                      - cell "NA" [ref=e537]:
                        - generic [ref=e538]: NA
                      - cell "-3" [ref=e539]:
                        - generic [ref=e542]: "-3"
                    - row "KE-ADMIN-ONE-PGR-2026-12-07-425540 Roads Ridzene Pending for assignment NA -3" [ref=e543]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-07-425540 Roads" [ref=e544]:
                        - generic [ref=e546]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-07-425540" [ref=e548] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-07-425540
                          - generic [ref=e549]: Roads
                      - cell "Ridzene" [ref=e550]:
                        - generic [ref=e551]: Ridzene
                      - cell "Pending for assignment" [ref=e552]:
                        - generic [ref=e553]: Pending for assignment
                      - cell "NA" [ref=e554]:
                        - generic [ref=e555]: NA
                      - cell "-3" [ref=e556]:
                        - generic [ref=e559]: "-3"
                    - row "KE-ADMIN-ONE-PGR-2026-12-08-426736 Roads Ridzene Pending for assignment NA -2" [ref=e560]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-08-426736 Roads" [ref=e561]:
                        - generic [ref=e563]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-08-426736" [ref=e565] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-08-426736
                          - generic [ref=e566]: Roads
                      - cell "Ridzene" [ref=e567]:
                        - generic [ref=e568]: Ridzene
                      - cell "Pending for assignment" [ref=e569]:
                        - generic [ref=e570]: Pending for assignment
                      - cell "NA" [ref=e571]:
                        - generic [ref=e572]: NA
                      - cell "-2" [ref=e573]:
                        - generic [ref=e576]: "-2"
                    - row "KE-ADMIN-ONE-PGR-2026-12-08-426737 Roads Ridzene Pending at LME Isabel Come -2" [ref=e577]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-08-426737 Roads" [ref=e578]:
                        - generic [ref=e580]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-08-426737" [ref=e582] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-08-426737
                          - generic [ref=e583]: Roads
                      - cell "Ridzene" [ref=e584]:
                        - generic [ref=e585]: Ridzene
                      - cell "Pending at LME" [ref=e586]:
                        - generic [ref=e587]: Pending at LME
                      - cell "Isabel Come" [ref=e588]:
                        - generic [ref=e589]: Isabel Come
                      - cell "-2" [ref=e590]:
                        - generic [ref=e593]: "-2"
                    - row "KE-ADMIN-ONE-PGR-2026-12-08-426744 Roads Ridzene Pending for assignment NA -2" [ref=e594]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-08-426744 Roads" [ref=e595]:
                        - generic [ref=e597]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-08-426744" [ref=e599] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-08-426744
                          - generic [ref=e600]: Roads
                      - cell "Ridzene" [ref=e601]:
                        - generic [ref=e602]: Ridzene
                      - cell "Pending for assignment" [ref=e603]:
                        - generic [ref=e604]: Pending for assignment
                      - cell "NA" [ref=e605]:
                        - generic [ref=e606]: NA
                      - cell "-2" [ref=e607]:
                        - generic [ref=e610]: "-2"
                    - row "KE-ADMIN-ONE-PGR-2026-12-08-426746 Roads Ridzene Pending for assignment NA -2" [ref=e611]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-08-426746 Roads" [ref=e612]:
                        - generic [ref=e614]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-08-426746" [ref=e616] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-08-426746
                          - generic [ref=e617]: Roads
                      - cell "Ridzene" [ref=e618]:
                        - generic [ref=e619]: Ridzene
                      - cell "Pending for assignment" [ref=e620]:
                        - generic [ref=e621]: Pending for assignment
                      - cell "NA" [ref=e622]:
                        - generic [ref=e623]: NA
                      - cell "-2" [ref=e624]:
                        - generic [ref=e627]: "-2"
                    - row "KE-ADMIN-ONE-PGR-2026-12-08-426759 Roads Ridzene Pending for assignment NA -2" [ref=e628]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-08-426759 Roads" [ref=e629]:
                        - generic [ref=e631]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-08-426759" [ref=e633] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-08-426759
                          - generic [ref=e634]: Roads
                      - cell "Ridzene" [ref=e635]:
                        - generic [ref=e636]: Ridzene
                      - cell "Pending for assignment" [ref=e637]:
                        - generic [ref=e638]: Pending for assignment
                      - cell "NA" [ref=e639]:
                        - generic [ref=e640]: NA
                      - cell "-2" [ref=e641]:
                        - generic [ref=e644]: "-2"
                    - row "KE-ADMIN-ONE-PGR-2026-12-08-426760 Roads Ridzene Pending at LME Isabel Come -2" [ref=e645]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-08-426760 Roads" [ref=e646]:
                        - generic [ref=e648]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-08-426760" [ref=e650] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-08-426760
                          - generic [ref=e651]: Roads
                      - cell "Ridzene" [ref=e652]:
                        - generic [ref=e653]: Ridzene
                      - cell "Pending at LME" [ref=e654]:
                        - generic [ref=e655]: Pending at LME
                      - cell "Isabel Come" [ref=e656]:
                        - generic [ref=e657]: Isabel Come
                      - cell "-2" [ref=e658]:
                        - generic [ref=e661]: "-2"
                    - row "KE-ADMIN-ONE-PGR-2026-12-08-426766 Roads Ridzene Pending for assignment NA -2" [ref=e662]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-08-426766 Roads" [ref=e663]:
                        - generic [ref=e665]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-08-426766" [ref=e667] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-08-426766
                          - generic [ref=e668]: Roads
                      - cell "Ridzene" [ref=e669]:
                        - generic [ref=e670]: Ridzene
                      - cell "Pending for assignment" [ref=e671]:
                        - generic [ref=e672]: Pending for assignment
                      - cell "NA" [ref=e673]:
                        - generic [ref=e674]: NA
                      - cell "-2" [ref=e675]:
                        - generic [ref=e678]: "-2"
                    - row "KE-ADMIN-ONE-PGR-2026-12-08-426768 Roads Ridzene Pending for assignment NA -2" [ref=e679]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-08-426768 Roads" [ref=e680]:
                        - generic [ref=e682]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-08-426768" [ref=e684] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-08-426768
                          - generic [ref=e685]: Roads
                      - cell "Ridzene" [ref=e686]:
                        - generic [ref=e687]: Ridzene
                      - cell "Pending for assignment" [ref=e688]:
                        - generic [ref=e689]: Pending for assignment
                      - cell "NA" [ref=e690]:
                        - generic [ref=e691]: NA
                      - cell "-2" [ref=e692]:
                        - generic [ref=e695]: "-2"
                    - row "KE-ADMIN-ONE-PGR-2026-12-08-426777 Roads Ridzene Pending for assignment NA -2" [ref=e696]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-08-426777 Roads" [ref=e697]:
                        - generic [ref=e699]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-08-426777" [ref=e701] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-08-426777
                          - generic [ref=e702]: Roads
                      - cell "Ridzene" [ref=e703]:
                        - generic [ref=e704]: Ridzene
                      - cell "Pending for assignment" [ref=e705]:
                        - generic [ref=e706]: Pending for assignment
                      - cell "NA" [ref=e707]:
                        - generic [ref=e708]: NA
                      - cell "-2" [ref=e709]:
                        - generic [ref=e712]: "-2"
                    - row "KE-ADMIN-ONE-PGR-2026-12-08-426779 Roads Ridzene Pending for assignment NA -2" [ref=e713]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-08-426779 Roads" [ref=e714]:
                        - generic [ref=e716]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-08-426779" [ref=e718] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-08-426779
                          - generic [ref=e719]: Roads
                      - cell "Ridzene" [ref=e720]:
                        - generic [ref=e721]: Ridzene
                      - cell "Pending for assignment" [ref=e722]:
                        - generic [ref=e723]: Pending for assignment
                      - cell "NA" [ref=e724]:
                        - generic [ref=e725]: NA
                      - cell "-2" [ref=e726]:
                        - generic [ref=e729]: "-2"
                    - row "KE-ADMIN-ONE-PGR-2026-12-08-426778 Roads Ridzene Pending for assignment NA -2" [ref=e730]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-08-426778 Roads" [ref=e731]:
                        - generic [ref=e733]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-08-426778" [ref=e735] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-08-426778
                          - generic [ref=e736]: Roads
                      - cell "Ridzene" [ref=e737]:
                        - generic [ref=e738]: Ridzene
                      - cell "Pending for assignment" [ref=e739]:
                        - generic [ref=e740]: Pending for assignment
                      - cell "NA" [ref=e741]:
                        - generic [ref=e742]: NA
                      - cell "-2" [ref=e743]:
                        - generic [ref=e746]: "-2"
                    - row "KE-ADMIN-ONE-PGR-2026-12-08-426780 Roads Ridzene Pending for assignment NA -2" [ref=e747]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-08-426780 Roads" [ref=e748]:
                        - generic [ref=e750]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-08-426780" [ref=e752] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-08-426780
                          - generic [ref=e753]: Roads
                      - cell "Ridzene" [ref=e754]:
                        - generic [ref=e755]: Ridzene
                      - cell "Pending for assignment" [ref=e756]:
                        - generic [ref=e757]: Pending for assignment
                      - cell "NA" [ref=e758]:
                        - generic [ref=e759]: NA
                      - cell "-2" [ref=e760]:
                        - generic [ref=e763]: "-2"
                    - row "KE-ADMIN-ONE-PGR-2026-12-08-426781 Roads Ridzene Pending for assignment NA -2" [ref=e764]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-08-426781 Roads" [ref=e765]:
                        - generic [ref=e767]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-08-426781" [ref=e769] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-08-426781
                          - generic [ref=e770]: Roads
                      - cell "Ridzene" [ref=e771]:
                        - generic [ref=e772]: Ridzene
                      - cell "Pending for assignment" [ref=e773]:
                        - generic [ref=e774]: Pending for assignment
                      - cell "NA" [ref=e775]:
                        - generic [ref=e776]: NA
                      - cell "-2" [ref=e777]:
                        - generic [ref=e780]: "-2"
                    - row "KE-ADMIN-ONE-PGR-2026-12-08-426786 Roads Ridzene Pending for assignment NA -2" [ref=e781]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-08-426786 Roads" [ref=e782]:
                        - generic [ref=e784]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-08-426786" [ref=e786] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-08-426786
                          - generic [ref=e787]: Roads
                      - cell "Ridzene" [ref=e788]:
                        - generic [ref=e789]: Ridzene
                      - cell "Pending for assignment" [ref=e790]:
                        - generic [ref=e791]: Pending for assignment
                      - cell "NA" [ref=e792]:
                        - generic [ref=e793]: NA
                      - cell "-2" [ref=e794]:
                        - generic [ref=e797]: "-2"
                    - row "KE-ADMIN-ONE-PGR-2026-12-08-426835 Roads Ridzene Pending for assignment NA -2" [ref=e798]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-08-426835 Roads" [ref=e799]:
                        - generic [ref=e801]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-08-426835" [ref=e803] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-08-426835
                          - generic [ref=e804]: Roads
                      - cell "Ridzene" [ref=e805]:
                        - generic [ref=e806]: Ridzene
                      - cell "Pending for assignment" [ref=e807]:
                        - generic [ref=e808]: Pending for assignment
                      - cell "NA" [ref=e809]:
                        - generic [ref=e810]: NA
                      - cell "-2" [ref=e811]:
                        - generic [ref=e814]: "-2"
                    - row "KE-ADMIN-ONE-PGR-2026-12-08-426836 Roads Ridzene Pending at LME Isabel Come -2" [ref=e815]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-08-426836 Roads" [ref=e816]:
                        - generic [ref=e818]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-08-426836" [ref=e820] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-08-426836
                          - generic [ref=e821]: Roads
                      - cell "Ridzene" [ref=e822]:
                        - generic [ref=e823]: Ridzene
                      - cell "Pending at LME" [ref=e824]:
                        - generic [ref=e825]: Pending at LME
                      - cell "Isabel Come" [ref=e826]:
                        - generic [ref=e827]: Isabel Come
                      - cell "-2" [ref=e828]:
                        - generic [ref=e831]: "-2"
                    - row "KE-ADMIN-ONE-PGR-2026-12-08-426838 Roads Ridzene Pending for assignment NA -2" [ref=e832]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-08-426838 Roads" [ref=e833]:
                        - generic [ref=e835]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-08-426838" [ref=e837] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-08-426838
                          - generic [ref=e838]: Roads
                      - cell "Ridzene" [ref=e839]:
                        - generic [ref=e840]: Ridzene
                      - cell "Pending for assignment" [ref=e841]:
                        - generic [ref=e842]: Pending for assignment
                      - cell "NA" [ref=e843]:
                        - generic [ref=e844]: NA
                      - cell "-2" [ref=e845]:
                        - generic [ref=e848]: "-2"
                    - row "KE-ADMIN-ONE-PGR-2026-12-08-426840 Roads Ridzene Pending for assignment NA -2" [ref=e849]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-08-426840 Roads" [ref=e850]:
                        - generic [ref=e852]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-08-426840" [ref=e854] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-08-426840
                          - generic [ref=e855]: Roads
                      - cell "Ridzene" [ref=e856]:
                        - generic [ref=e857]: Ridzene
                      - cell "Pending for assignment" [ref=e858]:
                        - generic [ref=e859]: Pending for assignment
                      - cell "NA" [ref=e860]:
                        - generic [ref=e861]: NA
                      - cell "-2" [ref=e862]:
                        - generic [ref=e865]: "-2"
                    - row "KE-ADMIN-ONE-PGR-2026-12-08-426842 Roads Ridzene Pending for assignment NA -2" [ref=e866]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-08-426842 Roads" [ref=e867]:
                        - generic [ref=e869]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-08-426842" [ref=e871] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-08-426842
                          - generic [ref=e872]: Roads
                      - cell "Ridzene" [ref=e873]:
                        - generic [ref=e874]: Ridzene
                      - cell "Pending for assignment" [ref=e875]:
                        - generic [ref=e876]: Pending for assignment
                      - cell "NA" [ref=e877]:
                        - generic [ref=e878]: NA
                      - cell "-2" [ref=e879]:
                        - generic [ref=e882]: "-2"
                    - row "KE-ADMIN-ONE-PGR-2026-12-09-428013 Roads Ridzene Pending for assignment NA -1" [ref=e883]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-09-428013 Roads" [ref=e884]:
                        - generic [ref=e886]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-09-428013" [ref=e888] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-09-428013
                          - generic [ref=e889]: Roads
                      - cell "Ridzene" [ref=e890]:
                        - generic [ref=e891]: Ridzene
                      - cell "Pending for assignment" [ref=e892]:
                        - generic [ref=e893]: Pending for assignment
                      - cell "NA" [ref=e894]:
                        - generic [ref=e895]: NA
                      - cell "-1" [ref=e896]:
                        - generic [ref=e899]: "-1"
                    - row "KE-ADMIN-ONE-PGR-2026-12-09-428014 Roads Ridzene Pending at LME Isabel Come -1" [ref=e900]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-09-428014 Roads" [ref=e901]:
                        - generic [ref=e903]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-09-428014" [ref=e905] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-09-428014
                          - generic [ref=e906]: Roads
                      - cell "Ridzene" [ref=e907]:
                        - generic [ref=e908]: Ridzene
                      - cell "Pending at LME" [ref=e909]:
                        - generic [ref=e910]: Pending at LME
                      - cell "Isabel Come" [ref=e911]:
                        - generic [ref=e912]: Isabel Come
                      - cell "-1" [ref=e913]:
                        - generic [ref=e916]: "-1"
                    - row "KE-ADMIN-ONE-PGR-2026-12-09-428031 Roads Ridzene Pending for assignment NA -1" [ref=e917]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-09-428031 Roads" [ref=e918]:
                        - generic [ref=e920]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-09-428031" [ref=e922] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-09-428031
                          - generic [ref=e923]: Roads
                      - cell "Ridzene" [ref=e924]:
                        - generic [ref=e925]: Ridzene
                      - cell "Pending for assignment" [ref=e926]:
                        - generic [ref=e927]: Pending for assignment
                      - cell "NA" [ref=e928]:
                        - generic [ref=e929]: NA
                      - cell "-1" [ref=e930]:
                        - generic [ref=e933]: "-1"
                    - row "KE-ADMIN-ONE-PGR-2026-12-09-428033 Roads Ridzene Pending for assignment NA -1" [ref=e934]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-09-428033 Roads" [ref=e935]:
                        - generic [ref=e937]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-09-428033" [ref=e939] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-09-428033
                          - generic [ref=e940]: Roads
                      - cell "Ridzene" [ref=e941]:
                        - generic [ref=e942]: Ridzene
                      - cell "Pending for assignment" [ref=e943]:
                        - generic [ref=e944]: Pending for assignment
                      - cell "NA" [ref=e945]:
                        - generic [ref=e946]: NA
                      - cell "-1" [ref=e947]:
                        - generic [ref=e950]: "-1"
                    - row "KE-ADMIN-ONE-PGR-2026-12-09-428047 Roads Ridzene Pending at LME Isabel Come -1" [ref=e951]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-09-428047 Roads" [ref=e952]:
                        - generic [ref=e954]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-09-428047" [ref=e956] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-09-428047
                          - generic [ref=e957]: Roads
                      - cell "Ridzene" [ref=e958]:
                        - generic [ref=e959]: Ridzene
                      - cell "Pending at LME" [ref=e960]:
                        - generic [ref=e961]: Pending at LME
                      - cell "Isabel Come" [ref=e962]:
                        - generic [ref=e963]: Isabel Come
                      - cell "-1" [ref=e964]:
                        - generic [ref=e967]: "-1"
                    - row "KE-ADMIN-ONE-PGR-2026-12-09-428049 Roads Ridzene Pending for assignment NA -1" [ref=e968]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-09-428049 Roads" [ref=e969]:
                        - generic [ref=e971]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-09-428049" [ref=e973] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-09-428049
                          - generic [ref=e974]: Roads
                      - cell "Ridzene" [ref=e975]:
                        - generic [ref=e976]: Ridzene
                      - cell "Pending for assignment" [ref=e977]:
                        - generic [ref=e978]: Pending for assignment
                      - cell "NA" [ref=e979]:
                        - generic [ref=e980]: NA
                      - cell "-1" [ref=e981]:
                        - generic [ref=e984]: "-1"
                    - row "KE-ADMIN-ONE-PGR-2026-12-09-428056 Roads Ridzene Pending for assignment NA -1" [ref=e985]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-09-428056 Roads" [ref=e986]:
                        - generic [ref=e988]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-09-428056" [ref=e990] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-09-428056
                          - generic [ref=e991]: Roads
                      - cell "Ridzene" [ref=e992]:
                        - generic [ref=e993]: Ridzene
                      - cell "Pending for assignment" [ref=e994]:
                        - generic [ref=e995]: Pending for assignment
                      - cell "NA" [ref=e996]:
                        - generic [ref=e997]: NA
                      - cell "-1" [ref=e998]:
                        - generic [ref=e1001]: "-1"
                    - row "KE-ADMIN-ONE-PGR-2026-12-09-428057 Roads Ridzene Pending for assignment NA -1" [ref=e1002]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-09-428057 Roads" [ref=e1003]:
                        - generic [ref=e1005]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-09-428057" [ref=e1007] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-09-428057
                          - generic [ref=e1008]: Roads
                      - cell "Ridzene" [ref=e1009]:
                        - generic [ref=e1010]: Ridzene
                      - cell "Pending for assignment" [ref=e1011]:
                        - generic [ref=e1012]: Pending for assignment
                      - cell "NA" [ref=e1013]:
                        - generic [ref=e1014]: NA
                      - cell "-1" [ref=e1015]:
                        - generic [ref=e1018]: "-1"
                    - row "KE-ADMIN-ONE-PGR-2026-12-09-428059 Roads Ridzene Pending for assignment NA -1" [ref=e1019]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-09-428059 Roads" [ref=e1020]:
                        - generic [ref=e1022]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-09-428059" [ref=e1024] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-09-428059
                          - generic [ref=e1025]: Roads
                      - cell "Ridzene" [ref=e1026]:
                        - generic [ref=e1027]: Ridzene
                      - cell "Pending for assignment" [ref=e1028]:
                        - generic [ref=e1029]: Pending for assignment
                      - cell "NA" [ref=e1030]:
                        - generic [ref=e1031]: NA
                      - cell "-1" [ref=e1032]:
                        - generic [ref=e1035]: "-1"
                    - row "KE-ADMIN-ONE-PGR-2026-12-09-428077 Roads Ridzene Pending for assignment NA -1" [ref=e1036]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-09-428077 Roads" [ref=e1037]:
                        - generic [ref=e1039]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-09-428077" [ref=e1041] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-09-428077
                          - generic [ref=e1042]: Roads
                      - cell "Ridzene" [ref=e1043]:
                        - generic [ref=e1044]: Ridzene
                      - cell "Pending for assignment" [ref=e1045]:
                        - generic [ref=e1046]: Pending for assignment
                      - cell "NA" [ref=e1047]:
                        - generic [ref=e1048]: NA
                      - cell "-1" [ref=e1049]:
                        - generic [ref=e1052]: "-1"
                    - row "KE-ADMIN-ONE-PGR-2026-12-09-428078 Roads Ridzene Pending for assignment NA -1" [ref=e1053]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-09-428078 Roads" [ref=e1054]:
                        - generic [ref=e1056]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-09-428078" [ref=e1058] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-09-428078
                          - generic [ref=e1059]: Roads
                      - cell "Ridzene" [ref=e1060]:
                        - generic [ref=e1061]: Ridzene
                      - cell "Pending for assignment" [ref=e1062]:
                        - generic [ref=e1063]: Pending for assignment
                      - cell "NA" [ref=e1064]:
                        - generic [ref=e1065]: NA
                      - cell "-1" [ref=e1066]:
                        - generic [ref=e1069]: "-1"
                    - row "KE-ADMIN-ONE-PGR-2026-12-09-428079 Roads Ridzene Pending for assignment NA -1" [ref=e1070]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-09-428079 Roads" [ref=e1071]:
                        - generic [ref=e1073]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-09-428079" [ref=e1075] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-09-428079
                          - generic [ref=e1076]: Roads
                      - cell "Ridzene" [ref=e1077]:
                        - generic [ref=e1078]: Ridzene
                      - cell "Pending for assignment" [ref=e1079]:
                        - generic [ref=e1080]: Pending for assignment
                      - cell "NA" [ref=e1081]:
                        - generic [ref=e1082]: NA
                      - cell "-1" [ref=e1083]:
                        - generic [ref=e1086]: "-1"
                    - row "KE-ADMIN-ONE-PGR-2026-12-09-428080 Roads Ridzene Pending for assignment NA -1" [ref=e1087]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-09-428080 Roads" [ref=e1088]:
                        - generic [ref=e1090]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-09-428080" [ref=e1092] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-09-428080
                          - generic [ref=e1093]: Roads
                      - cell "Ridzene" [ref=e1094]:
                        - generic [ref=e1095]: Ridzene
                      - cell "Pending for assignment" [ref=e1096]:
                        - generic [ref=e1097]: Pending for assignment
                      - cell "NA" [ref=e1098]:
                        - generic [ref=e1099]: NA
                      - cell "-1" [ref=e1100]:
                        - generic [ref=e1103]: "-1"
                    - row "KE-ADMIN-ONE-PGR-2026-12-09-428081 Roads Ridzene Pending at LME Margarida Tivane -1" [ref=e1104]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-09-428081 Roads" [ref=e1105]:
                        - generic [ref=e1107]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-09-428081" [ref=e1109] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-09-428081
                          - generic [ref=e1110]: Roads
                      - cell "Ridzene" [ref=e1111]:
                        - generic [ref=e1112]: Ridzene
                      - cell "Pending at LME" [ref=e1113]:
                        - generic [ref=e1114]: Pending at LME
                      - cell "Margarida Tivane" [ref=e1115]:
                        - generic [ref=e1116]: Margarida Tivane
                      - cell "-1" [ref=e1117]:
                        - generic [ref=e1120]: "-1"
                    - row "KE-ADMIN-ONE-PGR-2026-12-09-428085 Roads Ridzene Pending for assignment NA -1" [ref=e1121]:
                      - cell "KE-ADMIN-ONE-PGR-2026-12-09-428085 Roads" [ref=e1122]:
                        - generic [ref=e1124]:
                          - link "KE-ADMIN-ONE-PGR-2026-12-09-428085" [ref=e1126] [cursor=pointer]:
                            - /url: /admin-one/digit-ui/employee/pgr/complaint-details/KE-ADMIN-ONE-PGR-2026-12-09-428085
                          - generic [ref=e1127]: Roads
                      - cell "Ridzene" [ref=e1128]:
                        - generic [ref=e1129]: Ridzene
                      - cell "Pending for assignment" [ref=e1130]:
                        - generic [ref=e1131]: Pending for assignment
                      - cell "NA" [ref=e1132]:
                        - generic [ref=e1133]: NA
                      - cell "-1" [ref=e1134]:
                        - generic [ref=e1137]: "-1"
                - navigation [ref=e1139]:
                  - generic [ref=e1140]: Rows per page
                  - generic [ref=e1141]:
                    - combobox "Rows per page" [ref=e1142] [cursor=pointer]:
                      - option "10"
                      - option "20"
                      - option "30"
                      - option "40"
                      - option "50" [selected]
                    - img
                  - generic [ref=e1143]: 1-50 of 321
                  - generic [ref=e1144]:
                    - button "First Page" [disabled] [ref=e1145]:
                      - img [ref=e1146]
                    - button "Previous Page" [disabled] [ref=e1149]:
                      - img [ref=e1150]
                    - button "Next Page" [ref=e1153] [cursor=pointer]:
                      - img [ref=e1154]
                    - button "Last Page" [ref=e1157] [cursor=pointer]:
                      - img [ref=e1158]
      - img "Powered by DIGIT" [ref=e1162] [cursor=pointer]
  - img
```

# Test source

```ts
  435 |     expect((await readInboxRows(page)).length).toBeGreaterThan(0);
  436 |     // CMS/25: Clear All also resets the boundary dropdowns to their placeholder.
  437 |     const firstBoundary = page.locator('button[role="combobox"]:not(#pgr-filter-category):not(#pgr-filter-subcategory)').first();
  438 |     if (firstPicked && (await firstBoundary.count())) {
  439 |       expect((await firstBoundary.innerText()).trim(), 'Clear All resets the boundary dropdown').not.toBe(firstPicked);
  440 |     }
  441 |   });
  442 | });
  443 | 
  444 | // ── CMS/182: the filter's boundary options follow the viewer's jurisdiction ──
  445 | 
  446 | /** code -> localized name for the hierarchy's boundaries. */
  447 | async function boundaryLabels(token: string, hierarchyType: string, locale: string): Promise<Map<string, string>> {
  448 |   const j: any = await fetch(
  449 |     `${BASE_URL}/localization/messages/v1/_search?module=${encodeURIComponent(`rainmaker-boundary-${hierarchyType.toLowerCase()}`)}&locale=${encodeURIComponent(locale)}&tenantId=${encodeURIComponent(TENANT)}`,
  450 |     { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ RequestInfo: { apiId: 'Rainmaker', authToken: token } }) },
  451 |   ).then((r) => r.json()).catch(() => ({}));
  452 |   const out = new Map<string, string>();
  453 |   const prefix = `${hierarchyType.toUpperCase()}_`;
  454 |   for (const m of j?.messages ?? []) {
  455 |     out.set(m.code, m.message);
  456 |     if (String(m.code).startsWith(prefix)) out.set(String(m.code).slice(prefix.length), m.message);
  457 |   }
  458 |   return out;
  459 | }
  460 | 
  461 | test.describe('employee inbox-v2 — filter options follow jurisdiction and department', () => {
  462 |   test.use({ storageState: { cookies: [], origins: [] } });
  463 | 
  464 |   test('the boundary filter offers only the viewer\'s jurisdiction, and the subcategory filter only its department\'s types @CMS/182', {
  465 |     annotation: {
  466 |       type: 'description',
  467 |       description: `CMS/182: the inbox's filter options are limited by the employee's assigned jurisdiction and department.
  468 | 
  469 | Steps:
  470 | 1. Read the viewer's HRMS jurisdictions and departments, the boundary tree, and which complaint types each department owns.
  471 | 2. Work out, for each boundary level along the viewer's jurisdiction, which nodes the viewer may see (the jurisdiction, its ancestors and its descendants) and how many the level holds in all.
  472 | 3. Open the inbox; at each boundary level, open the dropdown (positive control: it lists options), count its options, and pick the jurisdiction's node to open the next level.
  473 | 4. Assert no level offers more options than the viewer may see; at least one level must hold more nodes than that, or the check is skipped as unable to tell.
  474 | 5. Open the subcategory dropdown and assert it offers no more types than the viewer's departments own (checked only when they own fewer than all types).`,
  475 |     },
  476 |     tag: ['@area:pgr', '@kind:functional', '@layer:ui', '@persona:employee'],
  477 |   }, async ({ page }) => {
  478 |     test.skip(!!seedSkip, seedSkip);
  479 |     const viewer = await getPersona('inbox-viewer');
  480 |     const prof = getProfile();
  481 |     const hierarchy = prof.boundary.hierarchyType;
  482 |     test.skip(!hierarchy, `no boundary hierarchy recorded for ${TENANT}`);
  483 |     test.skip(!viewer.jurisdictions.length, `inbox viewer ${viewer.username} has no HRMS jurisdiction on ${TENANT}`);
  484 |     const tree = await fetchBoundaryTree(TENANT, hierarchy!, { authToken: viewer.token });
  485 |     test.skip(!tree, `no boundary tree for ${hierarchy} on ${TENANT}`);
  486 | 
  487 |     const nodes = new Map<string, BoundaryNode>();
  488 |     const parent = new Map<string, string | null>();
  489 |     const walk = (n: BoundaryNode, p: string | null) => { nodes.set(n.code, n); parent.set(n.code, p); for (const c of n.children ?? []) walk(c, n.code); };
  490 |     walk(tree!, null);
  491 |     const allowed = new Set<string>();
  492 |     const addDown = (n: BoundaryNode) => { allowed.add(n.code); for (const c of n.children ?? []) addDown(c); };
  493 |     for (const j of viewer.jurisdictions) {
  494 |       if (!nodes.has(j)) continue;
  495 |       for (let c: string | null = j; c; c = parent.get(c) ?? null) allowed.add(c);
  496 |       addDown(nodes.get(j)!);
  497 |     }
  498 |     expect(allowed.size, `the viewer's jurisdictions (${viewer.jurisdictions.join(', ')}) are in the ${hierarchy} tree`).toBeGreaterThan(0);
  499 | 
  500 |     const labels = await boundaryLabels(viewer.token, hierarchy!, prof.locales?.[0] ?? 'en_IN');
  501 |     await openInbox(page);
  502 |     const combos = page.locator('button[role="combobox"]:not(#pgr-filter-category):not(#pgr-filter-subcategory)');
  503 |     // Only list options: getByRole('option') would also count the page-size <select>'s <option>s.
  504 |     const options = page.locator('[role="option"]').filter({ visible: true });
  505 |     const levels: { type: string; shown: number; allowed: number; total: number }[] = [];
  506 |     let current: BoundaryNode[] = [tree!];
  507 |     for (let level = 0; level < 8 && current.length; level++) {
  508 |       const mine = current.filter((n) => allowed.has(n.code));
  509 |       if (!mine.length || (await combos.count()) <= level) break;
  510 |       await combos.nth(level).click();
  511 |       await options.first().waitFor({ state: 'visible', timeout: 10_000 }).catch(() => undefined);
  512 |       const shown = (await options.allInnerTexts()).map((t) => t.trim()).filter(Boolean);
  513 |       levels.push({ type: current[0].boundaryType, shown: shown.length, allowed: mine.length, total: current.length });
  514 |       const want = labels.get(mine[0].code) ?? mine[0].code;
  515 |       const pick = options.filter({ hasText: new RegExp(`^\\s*${want.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`) }).first();
  516 |       if (!(await pick.count())) { await page.keyboard.press('Escape'); break; }
  517 |       await pick.click();
  518 |       await page.waitForTimeout(800);
  519 |       current = mine[0].children ?? [];
  520 |     }
  521 |     test.info().annotations.push({ type: 'levels', description: levels.map((l) => `${l.type}: shown ${l.shown}, may see ${l.allowed} of ${l.total}`).join('; ') });
  522 |     expect(levels.length && levels[0].shown, 'the boundary filter lists options (positive control)').toBeGreaterThan(0);
  523 |     test.skip(!levels.some((l) => l.allowed < l.total), `every level reached holds only nodes inside ${viewer.username}'s jurisdiction on ${TENANT} — this cannot tell a limited list from a full one`);
  524 |     for (const l of levels) {
  525 |       expect.soft(l.shown, `${l.type}: the filter must offer only boundaries in the viewer's jurisdiction (${l.allowed} of ${l.total})`).toBeLessThanOrEqual(l.allowed);
  526 |     }
  527 | 
  528 |     const owned = serviceCodesFor(viewer);
  529 |     const allTypes = prof.complaintTypes?.services ?? [];
  530 |     if (owned.length && owned.length < allTypes.length) {
  531 |       await page.locator('#pgr-filter-subcategory').first().click();
  532 |       await options.first().waitFor({ state: 'visible', timeout: 10_000 });
  533 |       const subTypes = (await options.allInnerTexts()).map((t) => t.trim()).filter(Boolean);
  534 |       await page.keyboard.press('Escape');
> 535 |       expect.soft(subTypes.length, `the subcategory filter must offer only the ${owned.length} types the viewer's departments own (of ${allTypes.length})`).toBeLessThanOrEqual(owned.length);
      |                                                                                                                                                             ^ Error: the subcategory filter must offer only the 4 types the viewer's departments own (of 8)
  536 |     } else {
  537 |       test.info().annotations.push({ type: 'department', description: `not checked: the viewer's departments own ${owned.length} of ${allTypes.length} types` });
  538 |     }
  539 |   });
  540 | });
  541 | 
```