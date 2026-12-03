# Test the connected core flow

Runtime repair update: component-image review needs the separate local extractor on **5055**, and legacy matching uses **5000**. Both have been restored. If extraction stops, run `powershell -ExecutionPolicy Bypass -File .\scripts\start-reference.ps1` from the workspace root. See the workspace `docs/reports/SESSION-2026-11-15-2244-RUNTIME-REPAIR.md`: live Groq budget/task proposals succeeded after the owner-confirmed free-only allowance; hosted image analysis remains unresolved after an invalid response and HTTP 429. No API keys were edited.

The local web app is at http://localhost:8081. The backend is at http://localhost:3000; `/health` should report `status: ok` and `db: ok`. Use your existing account. The automated browser fixture is separate from your account and does not create real projects.

## First manual pass

1. Open **Projects → Start a new project**. Enter a clearly named test costume, PHP 3,000, a future deadline and your skill. Leave the picture empty to try the manual path. Select **Save project brief**.
2. Open the project's **Your project guide**. Select **Open: Check and confirm costume pieces**. Use **Add missed piece**, name a coat and choose MAKE; add a shirt and choose OWN. Select **Save piece**, then **Confirm components** and confirm the dialog.
3. Open **Character match**. Search for a catalog character, inspect the reasons and available inventory candidates, then try a nonexistent name. Your original design should remain selected until you approve a replacement.
4. Open **Budget**. Review the allocation draft and choose **Save to my project**, then confirm. Expand a component, enter an amount in pesos and use **Add expense**. Test the four overspending choices on disposable test data. Each financial change requires approval. Ceilings are spending limits, not verified market prices.
5. Open **Attire & materials**. Manual review works without an external AI request. **Recommend approved catalog materials** may return no options: the local database currently has 11 draft materials and zero approved materials/reviewers. That is an explicit catalog limitation. No approvals or permissions were changed.
6. Open **Build & tasks**. Before accepting a plan, add a manual note using **Add manual task**. Select **Review automatically prepared initial plan**, inspect the phases, then **Accept task changes**. The manual note should survive alongside the generated component tasks. **Prepare local task proposal** also works without an AI provider. OWN produces inspection/readiness work; MAKE includes a mock-up and test wear.
7. Return to **Project guide**, then reload the page. Saved task progress should remain available. Change one piece from MAKE to BUY; review a proposal for that piece and verify unrelated/completed/manual work remains. Enter task effort and available hours before applying a dated schedule.

Optional: use **3D preview** to compare existing owned pieces and confirmed targets. Model coverage remains limited; this session did not change assets, body controls or the viewer. Image analysis and hosted task suggestions retain the existing per-request consent. These live paths were not exercised in this session.

## Repeatable automated checks

In PowerShell, from the `forgemind-mobile` directory:

```powershell
npm run test:cores
```

Expected: **65 mobile/flow checks and 27 backend checks pass**. The command uses synthetic records and provider stubs. Its network guard blocks external hosts and standard database ports; three guard tests check outbound blocking, database blocking and redirect protection. It writes results to `docs/evidence/core-flow-2026-11-15/local-tests.json`.

With Expo running on port 8081:

```powershell
npm run test:cores:browser
```

Expected: **14 isolated browser checks pass**, including acceptance, preservation, navigation, reload and 320/390/1366-pixel layouts. This uses the existing machine's cached Playwright installation, a separate browser context, synthetic local storage and intercepted API calls. It does not sign in to a real account or change PostgreSQL.

## Starting the local app again

Use separate PowerShell terminals. From `forgemind-backend`, run `npm run dev`. From `forgemind-mobile`, run `npm start -- --port 8081`. Open http://localhost:8081. Existing database/environment configuration is required; no migrations or installs were added by this change.

## Limits of this verification

The tests establish local functional behavior, not real image accuracy, native Android/iOS acceptance, production readiness or complete character/material catalog coverage. The mobile full typecheck retains the same 262 pre-existing diagnostics; backend types pass. Marketplace ownership transfers, event workflows and dataset acquisition were not expanded in this increment.
