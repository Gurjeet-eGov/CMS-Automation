# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: employee/pgr-inbox-sort-922.spec.ts >> employee inbox-v2 — column header sort (issue #922) >> clicking Locality again toggles to descending, in both the request and the row order @p0
- Location: tests/employee/pgr-inbox-sort-922.spec.ts:186:7

# Error details

```
TimeoutError: page.waitForResponse: Timeout 20000ms exceeded while waiting for event "response"
```

# Page snapshot

```yaml
- generic [ref=e5]:
  - generic [ref=e6]:
    - generic [ref=e7]:
      - img "Logo" [ref=e9] [cursor=pointer]
      - generic [ref=e10]: NAIROBI CITY COUNTY GOVERNMENT
    - generic [ref=e11]:
      - generic [ref=e13]:
        - img [ref=e14]
        - generic "Phillip Ocharo Oigo" [ref=e17]: Hello, Director - Investigation & Information Analysis
      - generic [ref=e19]:
        - img [ref=e20]
        - text: 10 Dec 2026, 10:47 AM
      - button "English" [ref=e25] [cursor=pointer]:
        - text: English
        - img [ref=e26]
      - button "P" [ref=e30] [cursor=pointer]:
        - generic [ref=e31]: P
        - img [ref=e32]
  - generic [ref=e35]:
    - img [ref=e39] [cursor=pointer]
    - img [ref=e45] [cursor=pointer]
    - img [ref=e51] [cursor=pointer]
  - generic [ref=e57]:
    - list [ref=e58]:
      - listitem [ref=e59]:
        - link "Home" [ref=e60] [cursor=pointer]:
          - /url: /digit-ui/employee
        - generic [ref=e61]: /
      - listitem [ref=e62]:
        - generic [ref=e63]: Inbox
    - generic [ref=e64]:
      - banner [ref=e65]:
        - heading "Search Citizen Complaint" [level=1] [ref=e66]
      - generic [ref=e69]:
        - generic [ref=e73]: Citizen Complaint Resolution System
        - generic [ref=e79]:
          - generic [ref=e80]:
            - banner [ref=e81]:
              - generic [ref=e83]: Complaint No
            - textbox [ref=e86]
          - generic [ref=e87]:
            - banner [ref=e88]:
              - generic [ref=e90]: Mobile No
            - generic [ref=e92]:
              - button "+254"
              - textbox [ref=e93]
          - generic [ref=e94]:
            - banner [ref=e95]:
              - generic [ref=e97]: Date Range
            - generic [ref=e99]:
              - textbox [ref=e100]
              - img [ref=e101] [cursor=pointer]
          - generic [ref=e104]:
            - button "Search" [ref=e105] [cursor=pointer]:
              - heading "Search" [level=2] [ref=e107]
            - button "CLEAR SEARCH" [ref=e108] [cursor=pointer]:
              - heading "CLEAR SEARCH" [level=2] [ref=e110]
        - generic [ref=e113]:
          - generic [ref=e115]:
            - img [ref=e116]
            - generic [ref=e119]: Filter
          - generic [ref=e120]:
            - generic [ref=e121]:
              - banner [ref=e122]:
                - generic [ref=e124]: Complaint Subtype
              - generic [ref=e126]:
                - textbox [ref=e127]
                - img [ref=e128] [cursor=pointer]
            - generic [ref=e133]:
              - generic [ref=e134]: Subcounty*
              - combobox "Subcounty" [ref=e136]:
                - generic [ref=e137]: Select Subcounty
                - img [ref=e138]
            - generic [ref=e140]:
              - banner [ref=e141]:
                - generic [ref=e143]: Status
              - generic [ref=e144]:
                - generic [ref=e145]:
                  - generic [ref=e146]:
                    - checkbox
                    - img [ref=e148] [cursor=pointer]
                  - generic [ref=e151]: Pending for assignment
                - generic [ref=e152]:
                  - generic [ref=e153]:
                    - checkbox
                    - img [ref=e155] [cursor=pointer]
                  - generic [ref=e158]: Pending at last mile employee
                - generic [ref=e159]:
                  - generic [ref=e160]:
                    - checkbox
                    - img [ref=e162] [cursor=pointer]
                  - generic [ref=e165]: Escalated (level 1)
                - generic [ref=e166]:
                  - generic [ref=e167]:
                    - checkbox
                    - img [ref=e169] [cursor=pointer]
                  - generic [ref=e172]: Escalated (level 2)
                - generic [ref=e173]:
                  - generic [ref=e174]:
                    - checkbox
                    - img [ref=e176] [cursor=pointer]
                  - generic [ref=e179]: Rejected
                - generic [ref=e180]:
                  - generic [ref=e181]:
                    - checkbox
                    - img [ref=e183] [cursor=pointer]
                  - generic [ref=e186]: Resolved
                - generic [ref=e187]:
                  - generic [ref=e188]:
                    - checkbox
                    - img [ref=e190] [cursor=pointer]
                  - generic [ref=e193]: Closed after rejection
                - generic [ref=e194]:
                  - generic [ref=e195]:
                    - checkbox
                    - img [ref=e197] [cursor=pointer]
                  - generic [ref=e200]: Closed after resolution
                - generic [ref=e201]:
                  - generic [ref=e202]:
                    - checkbox
                    - img [ref=e204] [cursor=pointer]
                  - generic [ref=e207]: Withdrawn
          - generic [ref=e208]:
            - button "Apply" [ref=e209] [cursor=pointer]:
              - heading "Apply" [level=2] [ref=e211]
            - button "Clear All" [ref=e212] [cursor=pointer]:
              - heading "Clear All" [level=2] [ref=e214]
        - generic [ref=e215]:
          - tablist [ref=e216]:
            - tab "My Complaints" [ref=e217] [cursor=pointer]:
              - generic [ref=e218]: My Complaints
            - tab "All Complaints" [selected] [ref=e219] [cursor=pointer]:
              - generic [ref=e220]: All Complaints
          - generic [ref=e221]:
            - table [ref=e224]:
              - rowgroup [ref=e225]:
                - row "Complaint No Locality Current Status Current Owner SLA (Days Remaining)" [ref=e226]:
                  - columnheader "Complaint No" [ref=e228] [cursor=pointer]:
                    - generic [ref=e229]: Complaint No
                    - img [ref=e231]
                  - columnheader "Locality" [ref=e235] [cursor=pointer]:
                    - generic [ref=e236]: Locality
                    - img [ref=e238]
                  - columnheader "Current Status" [ref=e242] [cursor=pointer]:
                    - generic [ref=e243]: Current Status
                    - img [ref=e245]
                  - columnheader "Current Owner" [ref=e249]:
                    - generic [ref=e250]: Current Owner
                  - columnheader "SLA (Days Remaining)" [ref=e252] [cursor=pointer]:
                    - generic [ref=e253]: SLA (Days Remaining)
                    - img [ref=e255]
              - rowgroup [ref=e258]:
                - 'row "CMS-2026-000025 Open in new tab: CMS-2026-000025 Security Maringo/Hamza Pending at last mile employee NA -72" [ref=e259]':
                  - 'cell "CMS-2026-000025 Open in new tab: CMS-2026-000025 Security" [ref=e260]':
                    - generic [ref=e262]:
                      - generic [ref=e264] [cursor=pointer]:
                        - link "CMS-2026-000025" [ref=e265]:
                          - /url: /digit-ui/employee/pgr/complaint-details/CMS-2026-000025
                        - 'button "Open in new tab: CMS-2026-000025" [ref=e266]':
                          - img [ref=e267]
                      - generic [ref=e271]: Security
                  - cell "Maringo/Hamza" [ref=e272]:
                    - generic [ref=e273]: Maringo/Hamza
                  - cell "Pending at last mile employee" [ref=e274]:
                    - generic [ref=e275]: Pending at last mile employee
                  - cell "NA" [ref=e276]:
                    - generic [ref=e277]: NA
                  - cell "-72" [ref=e278]:
                    - generic [ref=e281]: "-72"
                - 'row "CMS-2026-000024 Open in new tab: CMS-2026-000024 Security Maringo/Hamza Pending at last mile employee NA -72" [ref=e282]':
                  - 'cell "CMS-2026-000024 Open in new tab: CMS-2026-000024 Security" [ref=e283]':
                    - generic [ref=e285]:
                      - generic [ref=e287] [cursor=pointer]:
                        - link "CMS-2026-000024" [ref=e288]:
                          - /url: /digit-ui/employee/pgr/complaint-details/CMS-2026-000024
                        - 'button "Open in new tab: CMS-2026-000024" [ref=e289]':
                          - img [ref=e290]
                      - generic [ref=e294]: Security
                  - cell "Maringo/Hamza" [ref=e295]:
                    - generic [ref=e296]: Maringo/Hamza
                  - cell "Pending at last mile employee" [ref=e297]:
                    - generic [ref=e298]: Pending at last mile employee
                  - cell "NA" [ref=e299]:
                    - generic [ref=e300]: NA
                  - cell "-72" [ref=e301]:
                    - generic [ref=e304]: "-72"
                - 'row "CMS-2026-000084 Open in new tab: CMS-2026-000084 Security Maringo/Hamza Escalated (level 1) Eva Wairukio -37" [ref=e305]':
                  - 'cell "CMS-2026-000084 Open in new tab: CMS-2026-000084 Security" [ref=e306]':
                    - generic [ref=e308]:
                      - generic [ref=e310] [cursor=pointer]:
                        - link "CMS-2026-000084" [ref=e311]:
                          - /url: /digit-ui/employee/pgr/complaint-details/CMS-2026-000084
                        - 'button "Open in new tab: CMS-2026-000084" [ref=e312]':
                          - img [ref=e313]
                      - generic [ref=e317]: Security
                  - cell "Maringo/Hamza" [ref=e318]:
                    - generic [ref=e319]: Maringo/Hamza
                  - cell "Escalated (level 1)" [ref=e320]:
                    - generic [ref=e321]: Escalated (level 1)
                  - cell "Eva Wairukio" [ref=e322]:
                    - generic [ref=e323]: Eva Wairukio
                  - cell "-37" [ref=e324]:
                    - generic [ref=e327]: "-37"
                - 'row "CMS-2026-000033 Open in new tab: CMS-2026-000033 Security Makongeni Pending for assignment NA -66" [ref=e328]':
                  - 'cell "CMS-2026-000033 Open in new tab: CMS-2026-000033 Security" [ref=e329]':
                    - generic [ref=e331]:
                      - generic [ref=e333] [cursor=pointer]:
                        - link "CMS-2026-000033" [ref=e334]:
                          - /url: /digit-ui/employee/pgr/complaint-details/CMS-2026-000033
                        - 'button "Open in new tab: CMS-2026-000033" [ref=e335]':
                          - img [ref=e336]
                      - generic [ref=e340]: Security
                  - cell "Makongeni" [ref=e341]:
                    - generic [ref=e342]: Makongeni
                  - cell "Pending for assignment" [ref=e343]:
                    - generic [ref=e344]: Pending for assignment
                  - cell "NA" [ref=e345]:
                    - generic [ref=e346]: NA
                  - cell "-66" [ref=e347]:
                    - generic [ref=e350]: "-66"
                - 'row "CMS-2026-000023 Open in new tab: CMS-2026-000023 Security Makongeni Escalated (level 1) Eva Wairukio -72" [ref=e351]':
                  - 'cell "CMS-2026-000023 Open in new tab: CMS-2026-000023 Security" [ref=e352]':
                    - generic [ref=e354]:
                      - generic [ref=e356] [cursor=pointer]:
                        - link "CMS-2026-000023" [ref=e357]:
                          - /url: /digit-ui/employee/pgr/complaint-details/CMS-2026-000023
                        - 'button "Open in new tab: CMS-2026-000023" [ref=e358]':
                          - img [ref=e359]
                      - generic [ref=e363]: Security
                  - cell "Makongeni" [ref=e364]:
                    - generic [ref=e365]: Makongeni
                  - cell "Escalated (level 1)" [ref=e366]:
                    - generic [ref=e367]: Escalated (level 1)
                  - cell "Eva Wairukio" [ref=e368]:
                    - generic [ref=e369]: Eva Wairukio
                  - cell "-72" [ref=e370]:
                    - generic [ref=e373]: "-72"
                - 'row "CMS-2026-000342 Open in new tab: CMS-2026-000342 Security Makongeni Escalated (level 1) Eva Wairukio -13" [ref=e374]':
                  - 'cell "CMS-2026-000342 Open in new tab: CMS-2026-000342 Security" [ref=e375]':
                    - generic [ref=e377]:
                      - generic [ref=e379] [cursor=pointer]:
                        - link "CMS-2026-000342" [ref=e380]:
                          - /url: /digit-ui/employee/pgr/complaint-details/CMS-2026-000342
                        - 'button "Open in new tab: CMS-2026-000342" [ref=e381]':
                          - img [ref=e382]
                      - generic [ref=e386]: Security
                  - cell "Makongeni" [ref=e387]:
                    - generic [ref=e388]: Makongeni
                  - cell "Escalated (level 1)" [ref=e389]:
                    - generic [ref=e390]: Escalated (level 1)
                  - cell "Eva Wairukio" [ref=e391]:
                    - generic [ref=e392]: Eva Wairukio
                  - cell "-13" [ref=e393]:
                    - generic [ref=e396]: "-13"
                - 'row "CMS-2026-000030 Open in new tab: CMS-2026-000030 Security Makongeni Pending for assignment NA -67" [ref=e397]':
                  - 'cell "CMS-2026-000030 Open in new tab: CMS-2026-000030 Security" [ref=e398]':
                    - generic [ref=e400]:
                      - generic [ref=e402] [cursor=pointer]:
                        - link "CMS-2026-000030" [ref=e403]:
                          - /url: /digit-ui/employee/pgr/complaint-details/CMS-2026-000030
                        - 'button "Open in new tab: CMS-2026-000030" [ref=e404]':
                          - img [ref=e405]
                      - generic [ref=e409]: Security
                  - cell "Makongeni" [ref=e410]:
                    - generic [ref=e411]: Makongeni
                  - cell "Pending for assignment" [ref=e412]:
                    - generic [ref=e413]: Pending for assignment
                  - cell "NA" [ref=e414]:
                    - generic [ref=e415]: NA
                  - cell "-67" [ref=e416]:
                    - generic [ref=e419]: "-67"
                - 'row "CMS-2026-000032 Open in new tab: CMS-2026-000032 Security Makongeni Pending for assignment NA -66" [ref=e420]':
                  - 'cell "CMS-2026-000032 Open in new tab: CMS-2026-000032 Security" [ref=e421]':
                    - generic [ref=e423]:
                      - generic [ref=e425] [cursor=pointer]:
                        - link "CMS-2026-000032" [ref=e426]:
                          - /url: /digit-ui/employee/pgr/complaint-details/CMS-2026-000032
                        - 'button "Open in new tab: CMS-2026-000032" [ref=e427]':
                          - img [ref=e428]
                      - generic [ref=e432]: Security
                  - cell "Makongeni" [ref=e433]:
                    - generic [ref=e434]: Makongeni
                  - cell "Pending for assignment" [ref=e435]:
                    - generic [ref=e436]: Pending for assignment
                  - cell "NA" [ref=e437]:
                    - generic [ref=e438]: NA
                  - cell "-66" [ref=e439]:
                    - generic [ref=e442]: "-66"
                - 'row "CMS-2026-000036 Open in new tab: CMS-2026-000036 Security Makongeni Pending for assignment NA -66" [ref=e443]':
                  - 'cell "CMS-2026-000036 Open in new tab: CMS-2026-000036 Security" [ref=e444]':
                    - generic [ref=e446]:
                      - generic [ref=e448] [cursor=pointer]:
                        - link "CMS-2026-000036" [ref=e449]:
                          - /url: /digit-ui/employee/pgr/complaint-details/CMS-2026-000036
                        - 'button "Open in new tab: CMS-2026-000036" [ref=e450]':
                          - img [ref=e451]
                      - generic [ref=e455]: Security
                  - cell "Makongeni" [ref=e456]:
                    - generic [ref=e457]: Makongeni
                  - cell "Pending for assignment" [ref=e458]:
                    - generic [ref=e459]: Pending for assignment
                  - cell "NA" [ref=e460]:
                    - generic [ref=e461]: NA
                  - cell "-66" [ref=e462]:
                    - generic [ref=e465]: "-66"
                - 'row "CMS-2026-000045 Open in new tab: CMS-2026-000045 Security Makongeni Pending for assignment NA -62" [ref=e466]':
                  - 'cell "CMS-2026-000045 Open in new tab: CMS-2026-000045 Security" [ref=e467]':
                    - generic [ref=e469]:
                      - generic [ref=e471] [cursor=pointer]:
                        - link "CMS-2026-000045" [ref=e472]:
                          - /url: /digit-ui/employee/pgr/complaint-details/CMS-2026-000045
                        - 'button "Open in new tab: CMS-2026-000045" [ref=e473]':
                          - img [ref=e474]
                      - generic [ref=e478]: Security
                  - cell "Makongeni" [ref=e479]:
                    - generic [ref=e480]: Makongeni
                  - cell "Pending for assignment" [ref=e481]:
                    - generic [ref=e482]: Pending for assignment
                  - cell "NA" [ref=e483]:
                    - generic [ref=e484]: NA
                  - cell "-62" [ref=e485]:
                    - generic [ref=e488]: "-62"
                - 'row "CMS-2026-000093 Open in new tab: CMS-2026-000093 Security Makongeni Escalated (level 1) Eva Wairukio -34" [ref=e489]':
                  - 'cell "CMS-2026-000093 Open in new tab: CMS-2026-000093 Security" [ref=e490]':
                    - generic [ref=e492]:
                      - generic [ref=e494] [cursor=pointer]:
                        - link "CMS-2026-000093" [ref=e495]:
                          - /url: /digit-ui/employee/pgr/complaint-details/CMS-2026-000093
                        - 'button "Open in new tab: CMS-2026-000093" [ref=e496]':
                          - img [ref=e497]
                      - generic [ref=e501]: Security
                  - cell "Makongeni" [ref=e502]:
                    - generic [ref=e503]: Makongeni
                  - cell "Escalated (level 1)" [ref=e504]:
                    - generic [ref=e505]: Escalated (level 1)
                  - cell "Eva Wairukio" [ref=e506]:
                    - generic [ref=e507]: Eva Wairukio
                  - cell "-34" [ref=e508]:
                    - generic [ref=e511]: "-34"
                - 'row "CMS-2026-000086 Open in new tab: CMS-2026-000086 Security Makongeni Pending for assignment NA -37" [ref=e512]':
                  - 'cell "CMS-2026-000086 Open in new tab: CMS-2026-000086 Security" [ref=e513]':
                    - generic [ref=e515]:
                      - generic [ref=e517] [cursor=pointer]:
                        - link "CMS-2026-000086" [ref=e518]:
                          - /url: /digit-ui/employee/pgr/complaint-details/CMS-2026-000086
                        - 'button "Open in new tab: CMS-2026-000086" [ref=e519]':
                          - img [ref=e520]
                      - generic [ref=e524]: Security
                  - cell "Makongeni" [ref=e525]:
                    - generic [ref=e526]: Makongeni
                  - cell "Pending for assignment" [ref=e527]:
                    - generic [ref=e528]: Pending for assignment
                  - cell "NA" [ref=e529]:
                    - generic [ref=e530]: NA
                  - cell "-37" [ref=e531]:
                    - generic [ref=e534]: "-37"
                - 'row "CMS-2026-000035 Open in new tab: CMS-2026-000035 Security Viwandani Pending for assignment NA -66" [ref=e535]':
                  - 'cell "CMS-2026-000035 Open in new tab: CMS-2026-000035 Security" [ref=e536]':
                    - generic [ref=e538]:
                      - generic [ref=e540] [cursor=pointer]:
                        - link "CMS-2026-000035" [ref=e541]:
                          - /url: /digit-ui/employee/pgr/complaint-details/CMS-2026-000035
                        - 'button "Open in new tab: CMS-2026-000035" [ref=e542]':
                          - img [ref=e543]
                      - generic [ref=e547]: Security
                  - cell "Viwandani" [ref=e548]:
                    - generic [ref=e549]: Viwandani
                  - cell "Pending for assignment" [ref=e550]:
                    - generic [ref=e551]: Pending for assignment
                  - cell "NA" [ref=e552]:
                    - generic [ref=e553]: NA
                  - cell "-66" [ref=e554]:
                    - generic [ref=e557]: "-66"
                - 'row "CMS-2026-000026 Open in new tab: CMS-2026-000026 Security Eastleigh Escalated (level 1) Eva Wairukio -72" [ref=e558]':
                  - 'cell "CMS-2026-000026 Open in new tab: CMS-2026-000026 Security" [ref=e559]':
                    - generic [ref=e561]:
                      - generic [ref=e563] [cursor=pointer]:
                        - link "CMS-2026-000026" [ref=e564]:
                          - /url: /digit-ui/employee/pgr/complaint-details/CMS-2026-000026
                        - 'button "Open in new tab: CMS-2026-000026" [ref=e565]':
                          - img [ref=e566]
                      - generic [ref=e570]: Security
                  - cell "Eastleigh" [ref=e571]:
                    - generic [ref=e572]: Eastleigh
                  - cell "Escalated (level 1)" [ref=e573]:
                    - generic [ref=e574]: Escalated (level 1)
                  - cell "Eva Wairukio" [ref=e575]:
                    - generic [ref=e576]: Eva Wairukio
                  - cell "-72" [ref=e577]:
                    - generic [ref=e580]: "-72"
                - 'row "CMS-2026-000027 Open in new tab: CMS-2026-000027 Security Eastleigh Pending for assignment NA -71" [ref=e581]':
                  - 'cell "CMS-2026-000027 Open in new tab: CMS-2026-000027 Security" [ref=e582]':
                    - generic [ref=e584]:
                      - generic [ref=e586] [cursor=pointer]:
                        - link "CMS-2026-000027" [ref=e587]:
                          - /url: /digit-ui/employee/pgr/complaint-details/CMS-2026-000027
                        - 'button "Open in new tab: CMS-2026-000027" [ref=e588]':
                          - img [ref=e589]
                      - generic [ref=e593]: Security
                  - cell "Eastleigh" [ref=e594]:
                    - generic [ref=e595]: Eastleigh
                  - cell "Pending for assignment" [ref=e596]:
                    - generic [ref=e597]: Pending for assignment
                  - cell "NA" [ref=e598]:
                    - generic [ref=e599]: NA
                  - cell "-71" [ref=e600]:
                    - generic [ref=e603]: "-71"
                - 'row "CMS-2026-000034 Open in new tab: CMS-2026-000034 Security Mugumo-ini Pending for assignment NA -66" [ref=e604]':
                  - 'cell "CMS-2026-000034 Open in new tab: CMS-2026-000034 Security" [ref=e605]':
                    - generic [ref=e607]:
                      - generic [ref=e609] [cursor=pointer]:
                        - link "CMS-2026-000034" [ref=e610]:
                          - /url: /digit-ui/employee/pgr/complaint-details/CMS-2026-000034
                        - 'button "Open in new tab: CMS-2026-000034" [ref=e611]':
                          - img [ref=e612]
                      - generic [ref=e616]: Security
                  - cell "Mugumo-ini" [ref=e617]:
                    - generic [ref=e618]: Mugumo-ini
                  - cell "Pending for assignment" [ref=e619]:
                    - generic [ref=e620]: Pending for assignment
                  - cell "NA" [ref=e621]:
                    - generic [ref=e622]: NA
                  - cell "-66" [ref=e623]:
                    - generic [ref=e626]: "-66"
                - 'row "CMS-2026-000040 Open in new tab: CMS-2026-000040 Security Nyayo Highrise Pending at last mile employee NA -66" [ref=e627]':
                  - 'cell "CMS-2026-000040 Open in new tab: CMS-2026-000040 Security" [ref=e628]':
                    - generic [ref=e630]:
                      - generic [ref=e632] [cursor=pointer]:
                        - link "CMS-2026-000040" [ref=e633]:
                          - /url: /digit-ui/employee/pgr/complaint-details/CMS-2026-000040
                        - 'button "Open in new tab: CMS-2026-000040" [ref=e634]':
                          - img [ref=e635]
                      - generic [ref=e639]: Security
                  - cell "Nyayo Highrise" [ref=e640]:
                    - generic [ref=e641]: Nyayo Highrise
                  - cell "Pending at last mile employee" [ref=e642]:
                    - generic [ref=e643]: Pending at last mile employee
                  - cell "NA" [ref=e644]:
                    - generic [ref=e645]: NA
                  - cell "-66" [ref=e646]:
                    - generic [ref=e649]: "-66"
                - 'row "CMS-2026-000039 Open in new tab: CMS-2026-000039 Security Nyayo Highrise Pending for assignment NA -66" [ref=e650]':
                  - 'cell "CMS-2026-000039 Open in new tab: CMS-2026-000039 Security" [ref=e651]':
                    - generic [ref=e653]:
                      - generic [ref=e655] [cursor=pointer]:
                        - link "CMS-2026-000039" [ref=e656]:
                          - /url: /digit-ui/employee/pgr/complaint-details/CMS-2026-000039
                        - 'button "Open in new tab: CMS-2026-000039" [ref=e657]':
                          - img [ref=e658]
                      - generic [ref=e662]: Security
                  - cell "Nyayo Highrise" [ref=e663]:
                    - generic [ref=e664]: Nyayo Highrise
                  - cell "Pending for assignment" [ref=e665]:
                    - generic [ref=e666]: Pending for assignment
                  - cell "NA" [ref=e667]:
                    - generic [ref=e668]: NA
                  - cell "-66" [ref=e669]:
                    - generic [ref=e672]: "-66"
            - navigation [ref=e674]:
              - generic [ref=e675]: Rows per page
              - generic [ref=e676]:
                - combobox "Rows per page" [ref=e677] [cursor=pointer]:
                  - option "10"
                  - option "20"
                  - option "30"
                  - option "40"
                  - option "50" [selected]
                - img
              - generic [ref=e678]: 1-18 of 18
              - generic [ref=e679]:
                - button "First Page" [disabled] [ref=e680]:
                  - img [ref=e681]
                - button "Previous Page" [disabled] [ref=e684]:
                  - img [ref=e685]
                - button "Next Page" [disabled] [ref=e688]:
                  - img [ref=e689]
                - button "Last Page" [disabled] [ref=e692]:
                  - img [ref=e693]
```

# Test source

```ts
  38  | import { pgrCreate, resolveServiceCode } from '../utils/launch-fixes/api';
  39  | import {
  40  |   BASE_URL, TENANT, SERVICE_CODE, ADMIN_USER, ADMIN_PASS,
  41  |   EMPLOYEE_USER, EMPLOYEE_PASS, generateCitizenPhone,
  42  | } from '../utils/env';
  43  | import {
  44  |   getPrincipal, loginEmployeeBrowser, readInboxRows, fetchService, showAllInboxRows,
  45  |   type Principal,
  46  | } from '../utils/employee-ui';
  47  | import { getProfile } from '../utils/profile';
  48  | import { fetchBoundaryTree, type BoundaryNode } from '../utils/probes';
  49  | 
  50  | const INBOX_URL = `${BASE_URL}/digit-ui/employee/pgr/inbox-v2`;
  51  | const SEARCH_RE = /pgr-services\/v2\/request\/_search/;
  52  | 
  53  | let admin: Principal | null = null;
  54  | let seedSkip = '';
  55  | 
  56  | /** Distinct LEAF boundary codes (the level PGR files complaints against) for the
  57  |  *  tenant — NOT the single "preferred" code resolveLocalityCode returns, since
  58  |  *  this spec needs at least two genuinely different codes to seed complaints into
  59  |  *  and prove the sort actually reorders.
  60  |  *
  61  |  *  Reads the deployment's OWN PGR boundary hierarchy from the profile
  62  |  *  (MAPUTO_ADMIN on maputo, REVENUE/ADMIN elsewhere) instead of the old
  63  |  *  hardcoded `REVENUE` — which is simply the wrong tree on most deployments, so
  64  |  *  the flat `/boundary/_search` it hit returned codes that either don't exist as
  65  |  *  PGR localities or never surface in the employee's inbox, collapsing the inbox
  66  |  *  to a single distinct locality and failing the sort assertion. Walks the
  67  |  *  boundary-relationships tree and keeps only the leaves. */
  68  | async function fetchWardCodes(token: string): Promise<string[]> {
  69  |   const hierarchyType = getProfile().boundary.hierarchyType;
  70  |   if (!hierarchyType) return [];
  71  |   const root = await fetchBoundaryTree(TENANT, hierarchyType, { authToken: token });
  72  |   if (!root) return [];
  73  |   const leaves: string[] = [];
  74  |   const walk = (n: BoundaryNode): void => {
  75  |     if (!n.children || n.children.length === 0) {
  76  |       if (n.code && !n.code.startsWith('ZZ_') && n.code !== 'WARD_ORD') leaves.push(n.code);
  77  |       return;
  78  |     }
  79  |     n.children.forEach(walk);
  80  |   };
  81  |   walk(root);
  82  |   // Sorted ascending so the caller seeds into the lexicographically SMALLEST
  83  |   // leaves. That matters: an established tenant's inbox is dominated by one
  84  |   // heavily-used locality (161 of 200 complaints at alto_mae_a_q1 here), which
  85  |   // sorts to the top of an ASC page and would fill the whole first page with a
  86  |   // single locality — failing the "≥2 distinct localities visible" guard even
  87  |   // though the sort worked. Seeding into codes that sort BEFORE that block
  88  |   // guarantees the seeded localities appear on the first ASC page.
  89  |   return [...new Set(leaves)].sort();
  90  | }
  91  | 
  92  | test.beforeAll(async () => {
  93  |   admin = await getPrincipal(ADMIN_USER, ADMIN_PASS);
  94  |   if (!admin) { seedSkip = `ADMIN (${ADMIN_USER}) login failed — cannot seed complaints`; return; }
  95  |   try {
  96  |     const serviceCode = await resolveServiceCode(BASE_URL, admin.token, TENANT, SERVICE_CODE);
  97  |     const wards = await fetchWardCodes(admin.token);
  98  |     if (wards.length < 2) {
  99  |       seedSkip = 'deployment has fewer than 2 ward-level boundaries — nothing to sort between';
  100 |       return;
  101 |     }
  102 |     const [localityA, localityB] = wards;
  103 |     for (const loc of [localityA, localityB, localityA]) {
  104 |       await pgrCreate({
  105 |         baseUrl: BASE_URL,
  106 |         auth: { token: admin.token, userInfo: admin.userInfo },
  107 |         tenantId: TENANT,
  108 |         serviceCode,
  109 |         localityCode: loc,
  110 |         description: `inbox-sort-922 seed ${loc} ${Date.now()}`,
  111 |         citizenName: 'Inbox Sort Seed',
  112 |         citizenPhone: generateCitizenPhone(),
  113 |       });
  114 |     }
  115 |   } catch (err: any) {
  116 |     seedSkip = `seed failed: ${err?.message?.slice(0, 200)}`;
  117 |   }
  118 | });
  119 | 
  120 | async function openInbox(page: Page): Promise<void> {
  121 |   const ok = await loginEmployeeBrowser(page, EMPLOYEE_USER, EMPLOYEE_PASS);
  122 |   test.skip(!ok, `employee ${EMPLOYEE_USER} login failed on this deployment`);
  123 |   await Promise.all([
  124 |     page.waitForResponse((r) => SEARCH_RE.test(r.url()) && r.request().method() === 'POST', { timeout: 30_000 }).catch(() => null),
  125 |     page.goto(INBOX_URL, { waitUntil: 'domcontentloaded', timeout: 30_000 }),
  126 |   ]);
  127 |   await page.locator('[role="row"]').first().waitFor({ state: 'visible', timeout: 20_000 });
  128 |   await page.waitForTimeout(1_500);
  129 | }
  130 | 
  131 | // showAllRows lived here too (a copy of inbox-filters.spec.ts's); both now use
  132 | // showAllInboxRows from utils/employee-ui.ts.
  133 | 
  134 | /** Click a column header by its visible label and wait for the resulting
  135 |  *  server-side sort request, returning its decoded URL. */
  136 | async function clickSortHeader(page: Page, label: RegExp): Promise<string> {
  137 |   const [resp] = await Promise.all([
> 138 |     page.waitForResponse((r) => SEARCH_RE.test(r.url()) && r.request().method() === 'POST', { timeout: 20_000 }),
      |          ^ TimeoutError: page.waitForResponse: Timeout 20000ms exceeded while waiting for event "response"
  139 |     page.locator('[role="columnheader"]', { hasText: label }).first().click(),
  140 |   ]);
  141 |   await page.waitForTimeout(1_500);
  142 |   return decodeURIComponent(resp.url());
  143 | }
  144 | 
  145 | /** Independently re-verify row order via the PGR API — NOT the localized
  146 |  *  display text the inbox renders for locality (issue #922 investigation
  147 |  *  found the display name and the raw sort key don't share an
  148 |  *  alphabet-friendly order). */
  149 | async function localityCodesInOrder(page: Page, principal: Principal): Promise<string[]> {
  150 |   const rows = await readInboxRows(page);
  151 |   const codes: string[] = [];
  152 |   for (const row of rows) {
  153 |     const service: any = await fetchService(principal, row.srid);
  154 |     codes.push(service?.address?.locality?.code || '');
  155 |   }
  156 |   return codes;
  157 | }
  158 | 
  159 | const isNonDecreasing = (xs: string[]) => xs.every((x, i) => i === 0 || xs[i - 1] <= x);
  160 | const isNonIncreasing = (xs: string[]) => xs.every((x, i) => i === 0 || xs[i - 1] >= x);
  161 | 
  162 | test.describe('employee inbox-v2 — column header sort (issue #922)', () => {
  163 |   test.use({ storageState: { cookies: [], origins: [] } });
  164 | 
  165 |   test('clicking Locality sorts ascending server-side, by the raw code, with no page error @p0', {
  166 |     tag: ['@area:pgr', '@kind:regression', '@layer:ui', '@persona:employee'] }, async ({ page }) => {
  167 |     test.skip(!!seedSkip, seedSkip);
  168 |     const errors: string[] = [];
  169 |     page.on('pageerror', (e) => errors.push(e.message));
  170 | 
  171 |     await openInbox(page);
  172 |     await showAllInboxRows(page);
  173 | 
  174 |     const url = await clickSortHeader(page, /Locality/i);
  175 |     expect(url).toContain('sortBy=locality');
  176 |     expect(url).toContain('sortOrder=ASC');
  177 | 
  178 |     const codes = await localityCodesInOrder(page, admin!);
  179 |     expect(codes.length, 'inbox has rows to check').toBeGreaterThan(0);
  180 |     expect(new Set(codes).size, 'at least two distinct localities are visible (otherwise this proves nothing)').toBeGreaterThan(1);
  181 |     expect(isNonDecreasing(codes), `locality codes are ASC-sorted: ${codes.join(', ')}`).toBeTruthy();
  182 | 
  183 |     expect(errors, 'no page errors after sorting').toEqual([]);
  184 |   });
  185 | 
  186 |   test('clicking Locality again toggles to descending, in both the request and the row order @p0', {
  187 |     tag: ['@area:pgr', '@kind:regression', '@layer:ui', '@persona:employee'] }, async ({ page }) => {
  188 |     test.skip(!!seedSkip, seedSkip);
  189 |     const errors: string[] = [];
  190 |     page.on('pageerror', (e) => errors.push(e.message));
  191 | 
  192 |     await openInbox(page);
  193 |     await showAllInboxRows(page);
  194 |     await clickSortHeader(page, /Locality/i); // 1st click -> ASC
  195 |     const url = await clickSortHeader(page, /Locality/i); // 2nd click -> DESC
  196 |     expect(url).toContain('sortBy=locality');
  197 |     expect(url).toContain('sortOrder=DESC');
  198 | 
  199 |     const codes = await localityCodesInOrder(page, admin!);
  200 |     expect(isNonIncreasing(codes), `locality codes are DESC-sorted after the second click: ${codes.join(', ')}`).toBeTruthy();
  201 |     expect(errors, 'no page errors after two sort clicks').toEqual([]);
  202 |   });
  203 | 
  204 |   test('the sort icon toggles direction across repeated clicks, instead of staying on one arrow @p0', {
  205 |     tag: ['@area:pgr', '@kind:regression', '@layer:ui', '@persona:employee'] }, async ({ page }) => {
  206 |     test.skip(!!seedSkip, seedSkip);
  207 |     await openInbox(page);
  208 | 
  209 |     const header = page.locator('[role="columnheader"]', { hasText: /Locality/i }).first();
  210 |     const iconClass = () => header.locator('.__rdt_custom_sort_icon__').getAttribute('class');
  211 | 
  212 |     await header.click();
  213 |     await page.waitForTimeout(1_500);
  214 |     const afterClick1 = await iconClass();
  215 | 
  216 |     await header.click();
  217 |     await page.waitForTimeout(1_500);
  218 |     const afterClick2 = await iconClass();
  219 | 
  220 |     await header.click();
  221 |     await page.waitForTimeout(1_500);
  222 |     const afterClick3 = await iconClass();
  223 | 
  224 |     expect(afterClick1).toContain('asc');
  225 |     expect(afterClick2).toContain('desc');
  226 |     expect(afterClick3).toContain('asc');
  227 |     expect(afterClick1).not.toBe(afterClick2);
  228 |   });
  229 | 
  230 |   test('"Current Owner" has no sort affordance — pgr-services has no sort-by equivalent for it @p0', {
  231 |     tag: ['@area:pgr', '@kind:regression', '@layer:ui', '@persona:employee'] }, async ({ page }) => {
  232 |     await openInbox(page);
  233 |     const header = page.locator('[role="columnheader"]', { hasText: /Current Owner/i }).first();
  234 |     await expect(header).toBeVisible();
  235 |     expect(await header.locator('.__rdt_custom_sort_icon__').count(), 'Owner column renders no sort icon').toBe(0);
  236 |   });
  237 | });
  238 | 
```