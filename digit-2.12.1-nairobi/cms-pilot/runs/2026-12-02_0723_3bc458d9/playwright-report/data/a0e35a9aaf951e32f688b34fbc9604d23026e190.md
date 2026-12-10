# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin/target-tenant-onboarding.spec.ts >> Onboarding target tenant (PR #26) >> targetTenant persists in localStorage and survives reload
- Location: tests/admin/target-tenant-onboarding.spec.ts:119:7

# Error details

```
Error: page.evaluate: Error: crs-auth-state missing from sessionStorage — auth.setup may not have run
    at eval (eval at evaluate (:302:30), <anonymous>:5:23)
    at UtilityScript.evaluate (<anonymous>:304:16)
    at UtilityScript.<anonymous> (<anonymous>:1:44)
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - link "Skip to main content" [ref=e3] [cursor=pointer]:
    - /url: "#main-content"
  - generic [ref=e5]:
    - generic [ref=e6]:
      - img [ref=e9]
      - heading "DIGIT Complaints Management" [level=1] [ref=e13]
      - paragraph [ref=e14]: Admin Console
    - generic [ref=e15]:
      - heading "Sign In" [level=2] [ref=e16]
      - heading "Enter your credentials to continue" [level=3] [ref=e17]
      - generic [ref=e18]:
        - generic [ref=e19]:
          - text: Mode
          - generic [ref=e20]:
            - button "Onboarding" [ref=e21] [cursor=pointer]:
              - img [ref=e22]
              - generic [ref=e27]: Onboarding
            - button "Management" [ref=e28] [cursor=pointer]:
              - img [ref=e29]
              - generic [ref=e32]: Management
        - alert [ref=e33]:
          - img [ref=e34]
          - heading "Error" [level=5] [ref=e36]
          - generic [ref=e37]: You were signed out because you had not used the configurator for a while. Please log in again to continue.
        - generic [ref=e38]:
          - generic [ref=e39]: Username*
          - textbox "Enter username" [ref=e41]
        - generic [ref=e42]:
          - generic [ref=e43]: Password*
          - generic [ref=e45]:
            - textbox "Enter password" [ref=e46]
            - button "Show password" [ref=e47] [cursor=pointer]:
              - img [ref=e48]
        - generic [ref=e51]:
          - generic [ref=e52]:
            - text: Tenant Code
            - button "Tenant Code *" [ref=e53] [cursor=pointer]:
              - img [ref=e54]
            - generic [ref=e57]: "*"
          - generic [ref=e58]:
            - textbox "nb" [ref=e59]
            - paragraph [ref=e60]: Root tenant for authentication
        - button "Sign In" [ref=e62] [cursor=pointer]:
          - generic [ref=e63]: Sign In
    - paragraph [ref=e64]: Requires MDMS_ADMIN or SUPERUSER role
  - region "Notifications (F8)":
    - list
```