# ForgeMind backend instructions

All changes belong in `forgemind-backend`, on `feature/forgemind-learning-outfit`.
Preserve pre-existing user changes. Never move, rename, or delete workspace folders.
Use PROPOSED, REVIEWED, or EXECUTED-AND-VERIFIED for evidence claims; only the last
label means a command actually confirmed the claim in the current session.

## Source of truth

Read the complete framework before work:
`C:\Users\Alord\OneDrive\Documents\School\MOR\Concept\ACCEPTED COSPLAY CONTENTS\CosForge_System - Copy\Progression_Files\ForgeMind_Learning_Outfit_Framework.pdf`.
Do not copy it into this repository. Progression_Files is read-only.
Fictional characters only; never identify/name real people. Keys belong in environment
variables. Install only what the authorized prompt requires and record versions.
## Current scope

P-LIVE: hosted Gemini clothing attributes through the P1 resolver and the existing
mobile review/Confirm/viewer path. The model is read from the single configuration
constant in src/ai/geminiConfig.json; it is currently gemini-3.5-flash with
gemini-3.6-flash as the selectable candidate, both unconfirmed until an image test
passes; gemini-2.5-flash is not available to this key. Only the three explicitly authorized images
in the P-LIVE request may be viewed/sent, after held-out and restricted-data hash
checks and terms review. Stop on any held-out match, unreadable split, restricted
dataset duplicate, missing key, conflicting terms, or other blocking condition.
P2/P4/P5/P7/P8 and later remain out of scope. Preserve all pre-existing user edits.
The P-LIVE request authorizes exactly three verified copies into
Progression_Files/live_demo_images and a separate mobile worktree on
feature/live-photo-outfit; existing mobile and AI working trees remain read-only.
No push or merge. No folder may be moved, renamed or deleted. Key values must never
be printed or stored; FORGEMIND_VLM_API_KEY is environment-only.
## Workspace map

Parent: `C:\Users\Alord\OneDrive\Documents\School\MOR\Concept\ACCEPTED COSPLAY CONTENTS\CosForge_System - Copy`.
Edit target: `forgemind-backend` only. Read-only siblings: `forgemind-mobile`,
`forgemind-ai`, `wear-extracted-worktree`, `docs`, `scripts`, `tools`, `assets`,
`eval_images`, `Progression_Files`. In sibling repositories use only read-only git
(status, log, branch, worktree list). If inaccessible, label the relevant audit NOT AUDITED.

Off-limits stale/linked worktrees (names only; do not audit as current code):
`forgemind-backend-main-clean`, `forgemind-backend-offer-trade`,
`forgemind-backend-origin-main`, `extraction-delivery-worktree`,
`finish1-baseline-worktree`, and every `forgemind-ai-src-backup-*`.
Never switch branches, commit, or perform state-changing git operations there.
Never force, merge, or push as part of this task.

## skadoosh

When the user invokes `skadoosh`, immediately report only: no clarifying questions,
source edits, installs, rebuilds, or fixes.
1. Show backend branch, `git status --short`, and `git log --oneline -5`.
   Show one-line read-only branch/status for forgemind-mobile and forgemind-ai.
2. Read this file and `docs/PROGRESS.md`.
3. Discover existing safe checks from package.json and their implementations.
   Run safe test/typecheck/lint commands; do not run mutating data/service scripts.
   Use typecheck rather than an emitting build to honor the no-rebuild rule.
4. Report exactly these headings:
   WORKING (verified by a command run just now, with the command)
   PRESENT BUT UNVERIFIED
   BROKEN (with the error)
   NOT STARTED
   NEXT ACTION (one concrete step)
Never call anything WORKING without a confirming command from this invocation.

The initial setup request quoted this protocol while explicitly requesting P0/P1;
it was treated as protocol setup, not a report-only invocation.
