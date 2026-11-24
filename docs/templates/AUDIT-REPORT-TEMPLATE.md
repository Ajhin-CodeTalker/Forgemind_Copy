# AUDIT REPORT — <YYYY-MM-DD HH:MM Asia/Manila>

Branch (mobile / backend / ai): <names>  
Last commit: <hashes>  
Pushed: yes/no  
Agent: <name>  
Mode: READ-ONLY  
Live AI calls made: 0 (must be 0)

> Plain words. Anyone reading cold must understand.
> Tag every claim: EXECUTED-VERIFIED / REVIEWED / UNVERIFIED.
> Never print keys or secrets.

---

## 1. ONE-PAGE SUMMARY (write this last, put it first)

- What works: <3 lines>
- What is broken: <3 lines>
- What is missing: <3 lines>
- What confuses users: <3 lines>
- Biggest risk for the thesis defense: <1–2 lines>
- Recommended first slice: <1 line>

## 2. GIT STATUS AND BASELINES

| Repo | Branch | Uncommitted files | Untracked files | Notes |
|---|---|---|---|---|

| Check | Last known | Now | Tag |
|---|---|---|---|
| Mobile typecheck diagnostics | 262 | | |
| Backend typecheck errors | 0 | | |
| Core suite (local, stubbed) | 92 pass | | |
| Browser checks | 14 | | |
| Tables in DB | "48" (unverified) | | |
| Migrations applied | "35 or 36" (conflict) | | |
| Users / projects / characters / materials / listings | 93 / 2 / 4 / 11 draft / 14 (unverified) | | |

## 3. DOCUMENT REGISTRY

| File | Where | Version | Header date | Modified | SHA-256 (first 8) | Topic | Label (CURRENT / OUTDATED / DUPLICATE / CONFLICT / UNKNOWN) | Action proposed |
|---|---|---|---|---|---|---|---|---|

Slider leftovers in docs and code: <list file:line>
Concept Checklist (signed) still says slider: yes / no — adviser must update.
Proposed `_archive` plan (nothing moved): <list>

## 4. SYSTEM MAP

Stack · folders · ports · services · DB · state · env variable NAMES only.

## 5. AI COMPONENT INVENTORY

| # | Name | Core | File | Provider / model | Method (rules / optimization / LLM / local ML) | Real AI / Rule-based / Mock | Runs in arise? | Sends data out? | Consent? | Output shape | Sample output (no secrets) | Fallback | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|

### 5a. What the user should see in `arise` testing, per AI component
| Component | When it works | When AI is off or limited |
|---|---|---|

### 5b. AI keys (names only)
- How keys are read now: <>
- Rotation or failover today: yes / no
- Where a key pool can plug in: <file>
- Production block on Groq: yes / no
- Owner must check provider terms about many accounts: noted yes / no

## 6. FEATURE-BY-FEATURE STATUS

Status words: WORKS / PARTLY / BROKEN / MISSING / BLOCKED / OUT OF SCOPE

| Area | Feature | Status | Tag | Evidence (file:line or test) | Simple sentence |
|---|---|---|---|---|---|
| A Account | | | | | |
| B Projects | | | | | |
| C Characters | | | | | |
| D Planning | | | | | |
| E Attire + materials | | | | | |
| F Build + tasks | | | | | |
| G Budget | | | | | |
| H My Items | | | | | |
| I 3D | | | | | |
| J Marketplace | | | | | |
| K Events + organizer | | | | | |
| L Consent + privacy | | | | | |

### Key checks (answer each in plain words)
1. **Characters tab empty:** why? catalog size? API? <>
2. **Character match inside Planning:** which files? reusable? <>
3. **"Analysis answer could not be used":** root cause <>
4. **Materials recommendation gives nothing:** confirm approved count <>
5. **Task plan all "unknown":** why? uses deadline / budget / inventory / skill? dynamic or fixed? <>
6. **My Items shows icon, not photo:** root cause <>
7. **Marketplace approach suggestion:** exists? take-or-not control? <>
8. **Test records in real inventory:** list <>

## 7. API AND DATABASE DEPENDENCIES
Routes, tables, migrations each feature needs.

## 8. PERMISSIONS AND CONSENT
Where consent exists, where it is missing, what text shows per provider.

## 9. AI-CREDIT EXPOSURE MAP
| Path | Reaches paid or limited AI? | Guard (flag / stub) | Test class (TEST NOW / DEFER / RESERVE / DO NOT TEST YET) |
|---|---|---|---|

## 10. TEST COVERAGE
Exact counts. Mocked vs live. Baseline failures vs new failures.

## 11. UI BLOCKERS (only blockers)
| Screen | Problem in plain words | Screenshot path | Rule broken (if any) |
|---|---|---|---|

## 12. RISKS AND OPEN QUESTIONS FOR ALORD
Ask one at a time. Give a default for each.
- <question> — default: <>

## 13. THESIS ALIGNMENT FLAGS
- Features claimed in docs but not built:
- Features built but not in scope:
- Research gap, objectives, methodology items missing from all docs:
- Timeline items that do not match reality:

## 14. PROPOSED SLICES (smallest safe)
| # | Goal | Files | Acceptance test | AI-credit risk | Rollback |
|---|---|---|---|---|---|

## 15. WHAT I DID NOT TEST (UNVERIFIED)
- <item>

## 16. WHERE WE LEFT OFF
<exact file, exact step>

## 17. RESUME PROMPT (caveman, copy-paste)
JOB: <>  
READ: <>  
DO NOT: <>  
NEXT: <>
