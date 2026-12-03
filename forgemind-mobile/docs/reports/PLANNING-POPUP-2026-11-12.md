# Planning popup — 2026-11-12

EXECUTED-VERIFIED: Provider/consent behavior implemented and tested. Layout acceptance is incomplete: existing shared modals exceed the decorative phone frame at desktop/802. See the unresolved requirement below.

## Step 1, before changes

EXECUTED-VERIFIED: Branch is task/planning-diagnose. Starting git status captured before edits; existing work retained.

REVIEWED: Original hard-coded user-facing hits: DynamicPlanPanel.tsx:42 (Gemini proposes), :95 (Allow Gemini / Google Gemini); BudgetGuidancePanel.tsx:107 (Ask Gemini), :110 (Gemini suggestions), :170 (Allow this Gemini request / Google Gemini / sent to Gemini).

REVIEWED: AiProviderService.ts getAiProvider reads the configured backend /health with a five-second timeout. Only aiProvider values gemini and groq are accepted and cached for the session. Missing/invalid values, non-OK responses and failures return unknown without caching. PhotoOutfitCard uses this same function before opening its image popup; unknown reports an error instead. PhotoSendConsentModal receives a recognized provider and selects existing consent copy through getConsentText. Planning will reuse that service, fetching on mount as requested.

REVIEWED: buildAdviceInput sends skill, deadline, budget_centavos, tools, resources, inventory category/color/condition summaries (up to 64), and selected pieces with synthetic keys, names, categories, approaches, materials, owned flag, descriptions/resource observations, construction suggestions, suggested tools, ceilings, spending and confirmed prices. It includes no image, account-ID or project-ID field. Free text is user-authored; this is not a guarantee about what users type. Preserve the existing disclosed list verbatim.

REVIEWED: BudgetGuidance.explain sends the ForgeMind server expected_version, external_reasoning and external_consent, addressing the saved plan by ID. Read-only review of router.ts:100-104 confirms the external provider receives only assessment, skill, component_count, incomplete_count and overspent. The existing budget disclosure accurately describes those five summarized values; it must not copy the build list. No backend file was changed.

REVIEWED: Groq notice will disclose processing through the ForgeMind server in the United States and make no retention claim. Gemini messages will preserve existing wording. Source changes will be confined to the three permitted files and new verification files.

## Result

REVIEWED: Both panels now get their provider from the existing backend-discovery service on mount. Shared planning consent supplies the provider name, title, message, action label and suggestions-only line, with separate build/budget disclosures. Unknown provider hides the popup, guards confirmation and shows the exact requested plain error through the existing error style. Each trigger still requires consent on every request. No retention assertion was added. Existing Gemini messages remain byte-identical.

EXECUTED-VERIFIED: Read mobile AGENTS.md and the installed Expo 58 versioned documentation before coding: https://docs.expo.dev/versions/v58.0.0/ . No install, commit, push, merge, backend/environment/service modification or restart occurred. Only three allowed source files, three new verification files and this report changed during this task. New production rendering uses ternaries; hooks are at component scope.

## Verification

EXECUTED-VERIFIED: Browser tests run against existing localhost:8081 with isolated synthetic local storage and intercepted service calls. No real account/project data or live AI requests were used. Provider fixtures came from intercepted backend /health responses. Widths: desktop 1366 and browser mobile previews 320, 390, 802; height 900. These are browser tests, not physical-phone acceptance.

| Check | Desktop | 320 | 390 | 802 | Real phone | Evidence tag |
| --- | --- | --- | --- | --- | --- | --- |
| Build and budget Groq popup, no Google/Gemini, US notice | PASSED | PASSED | PASSED | PASSED | NOT RUN on phone | EXECUTED-VERIFIED web / UNVERIFIED phone |
| Build and budget Gemini popup | PASSED | PASSED | PASSED | PASSED | NOT RUN on phone | EXECUTED-VERIFIED web / UNVERIFIED phone |
| Both unknown: no popup/request, exact plain error | PASSED | PASSED | PASSED | PASSED | NOT RUN on phone | EXECUTED-VERIFIED web / UNVERIFIED phone |
| Both Decline: zero additional planning requests | PASSED | PASSED | PASSED | PASSED | NOT RUN on phone | EXECUTED-VERIFIED web / UNVERIFIED phone |
| Both Allow: one request, original keys | PASSED | PASSED | PASSED | PASSED | NOT RUN on phone | EXECUTED-VERIFIED web / UNVERIFIED phone |
| Manual task saved and local proposal accepted for every provider | PASSED | PASSED | PASSED | PASSED | NOT RUN on phone | EXECUTED-VERIFIED web / UNVERIFIED phone |
| Browser viewport bounds, no horizontal overflow, both buttons reachable | PASSED | PASSED | PASSED | PASSED | NOT RUN on phone | EXECUTED-VERIFIED web / UNVERIFIED phone |
| Popup contained in phone-frame interior (known providers) | FAILED | PASSED (no frame) | PASSED (no frame) | FAILED | NOT RUN on phone | EXECUTED-VERIFIED web / UNVERIFIED phone |

EXECUTED-VERIFIED: Browser totals: Groq 97 checks / 8 intercepted AI requests, Gemini 89 / 8, unknown 37 / 0; 223 viewport/behavior checks, zero runtime errors. Additional frame checks FAILED as described below. All requests were intercepted; these counts do not imply real provider availability. Allow checks compare build envelope keys context/external_consent and context keys skill/deadline/budget_centavos/tools/resources/inventory/pieces; budget keys expected_version/external_reasoning/external_consent. Original request expressions and builder remain unchanged.

EXECUTED-VERIFIED: Commands: `node scripts/check-planning-popup-browser.cjs groq`, then `gemini`, then `unknown`; initial viewport-only runs each exited 0. Final browser scripts include the stricter phone-frame check: Groq/Gemini exit 1 due to frame overflow; unknown exits 0. `node --test scripts/test-planning-popup.cjs`: 12 PASSED, 0 FAILED. `node --test scripts/test-*planning*.mjs`: 44 PASSED, 0 FAILED, unchanged.

EXECUTED-VERIFIED / FAILED: Raw existing 24-file suite (`node --test` with scripts/test-*.mjs and scripts/test-*.cjs excluding the new file): 185 tests, 175 PASSED / 10 FAILED; previous report 176/9. The additional failure is test-foundation-ui.mjs:41, whose closed dependency mock rejects `../services/AiProviderService` before rendering. Existing test files could not be edited within this job's allowed scope.

EXECUTED-VERIFIED: Added read-only `scripts/planning-popup-test-dependencies.cjs`, supplying the two new imports to that recording-hook harness: unknown-provider fixture and actual consent constants. It does not alter production source or test assertions and writes no files. With `node --require ./scripts/planning-popup-test-dependencies.cjs --test` and all 25 test files: 197 tests, 188 PASSED / 9 FAILED. Excluding the 12 new passes gives the historical 176/9. The raw suite still needs this adapter until a separately authorized update to the existing harness.

EXECUTED-VERIFIED: Nine remaining failing locations: test-foundation.mjs:166; test-phone-frame.cjs:1; test-proposal-history.mjs:8,40,63; test-task06-feasibility.mjs:37; test-web-linking.mjs:24,29,39. All paths are under scripts/ and match the previous report.

EXECUTED-VERIFIED: Source-scoped installed TypeScript compiler API, config include App.tsx/index.ts/src/**/*.ts/src/**/*.tsx, noEmit true, incremental false: 13 diagnostics versus baseline 13, delta 0. Typecheck remains FAILED due to existing errors; none in the three edited files. Locations/codes match the previous report: ChatContext:89 TS2769; ChatThreadScreen:119 TS2339,272 TS2322; CreateListingScreen:463 TS2367,466 TS2345,474 TS2367,478 TS2367,484 TS2367; OwnedItemDetail:187 TS2345; ShareableCardScreen:112/144 TS2345,230 TS2322; photoConsent:9 TS5097. No emitting or file-writing check script was run.

EXECUTED-VERIFIED: Five baseline SHA-256 checks in the new test pass: protected button line (52f60b06ec033738f0f2fbc04100ab686563777863eaf13edb4cb029bcfde8fb), entire red-line mapping, manual/local task JSX region, build request callback body, budget request callback body. The complete incremental source diff below demonstrates no budget math, planning algorithm, request builder, Require-cycle or protected-button movement/change. Existing imports forming that cycle are retained. There are no changed service files. Unknown-provider guards are the only additions before the otherwise identical consent confirmation callbacks.

REVIEWED: The initial snapshot hash transport replaced Unicode characters in one test baseline; corrected the test fixture using escaped Unicode from the captured original. Production task code did not change. An initial browser assertion expected a manual row beyond the existing two-card display limit; changed verification to inspect the isolated saved task record instead. Final runs above pass.

## Physical-device steps

UNVERIFIED / NOT RUN on phone: No real Android or iPhone is accessible. Native modal fit, larger text and Android back-button behavior require device acceptance. For every applicable row above:

1. Open the existing configured Expo project in compatible Expo Go on a real Android device; use the existing development connection without restarting or changing any service. Sign in with your own disposable test account. Repeat separately on a real iPhone; Android acceptance does not establish iOS acceptance.
2. Open Projects, a disposable project with confirmed pieces, Open planning, Build & tasks. Check the provider wording, tap Generate, check the full disclosure, scroll it and confirm both actions remain reachable in portrait/landscape and larger text. Decline and use the existing network inspector to confirm zero build-proposal calls.
3. Tap Generate again and Allow. In the existing inspector compare envelope/context keys listed above, without sharing values or authorization headers. On a provider-unavailable response verify the existing red-line message. Suggestions must still require review before saving.
4. Add a disposable manual task and confirm it persists. Prepare local task proposal, review and accept in the disposable project; verify no external-AI request and the preserved manual task.
5. Open Budget with saved allocations. Repeat popup disclosure, Decline/Allow, layout and request-key checks for Ask Groq/Gemini to explain budget risks. Verify existing calculations and manual expense controls remain available. Any deliberate expense save must be in your disposable project.
6. Repeat steps 2–5 for backend answers groq, gemini and unknown using an already available device-compatible response interceptor if your test setup has one. Unknown must display the exact message in the table, no popup, no AI request, generic provider/button wording and working manual/local paths. Do not edit backend configuration or restart services to force these cases. If no interceptor is available, mark unconfigured cases NOT RUN on phone; the current configured provider alone cannot establish all cases.

UNVERIFIED: Real external-provider inference, physical devices and legal certification are not established by synthetic browser tests or source review.


## Incremental diff: src/components/DynamicPlanPanel.tsx

EXECUTED-VERIFIED: Against the captured starting working file, preserving pre-existing edits.

~~~diff
--- starting-worktree/src/components/DynamicPlanPanel.tsx
+++ final-worktree/src/components/DynamicPlanPanel.tsx
@@ -1,5 +1,7 @@
+import React, { useEffect, useState } from 'react';
-import React, { useState } from 'react';
 import { Text, TextInput, View } from 'react-native';
+import { getAiProvider, type AiProvider } from '../services/AiProviderService';
+import { CONSENT_TEXT } from '../constants/consentText';
 import { useTheme } from '../contexts/ThemeContext';
 import { useProjects } from '../contexts/ProjectsContext';
 import { useUser } from '../contexts/UserContext';
@@ -25,6 +27,18 @@
   const [dependencyEdits,setDependencyEdits] = useState<Record<string,string>>({});
   const [historyRefresh, setHistoryRefresh] = useState(0);
   const [rejectTask, setRejectTask] = useState<string | null>(null);
+  const [provider, setProvider] = useState<AiProvider>('unknown');
+  const planningConsent = provider === 'unknown' ? null : CONSENT_TEXT.planning(provider);
+  useEffect(() => {
+    let active = true;
+    void getAiProvider().then(value => { if (active) setProvider(value); });
+    return () => { active = false; };
+  }, []);
+  useEffect(() => {
+    if (consent ? provider === 'unknown' : false) {
+      setConsent(false); setError('AI is not available right now. You can add tasks yourself or use Prepare local task proposal.');
+    }
+  }, [consent, provider]);
   const affected = [...new Set(context.planning.tasks.filter(t=>t.planning_source==='provider'&&t.component_id&&!t.superseded_at&&t.status!=='completed'&&!t.user_edited&&t.planning_signature!==componentPlanningSignature(context,t.component_id)).map(t=>t.component_id!))];
   const ids = selected.length ? selected : affected.length ? affected : context.confirmed_components.map(c => c.id);
   const tasks = context.planning.tasks.filter(t => !t.superseded_at).sort((a,b)=>a.task_order-b.task_order);
@@ -39,7 +53,7 @@
   };
   return <View style={{gap:12}}>
     <Text style={{color:c.text,fontSize:22,fontWeight:'700'}}>Build your plan</Text>
+    <Text style={{color:c.textSecondary}}>Choose affected pieces. {planningConsent?.providerName ?? 'The AI service'} proposes component-specific tasks; completed, manually created, edited and unrelated tasks are preserved. Budget changes require separate approval.</Text>
-    <Text style={{color:c.textSecondary}}>Choose affected pieces. Gemini proposes component-specific tasks; completed, manually created, edited and unrelated tasks are preserved. Budget changes require separate approval.</Text>
     {affected.length?<Text style={{color:c.text}}>Needs review: {affected.map(id=>context.confirmed_components.find(c=>c.id===id)?.value.name??id).join(', ')}. Component, budget, inventory or deadline inputs changed since the accepted plan.</Text>:null}
     {!context.confirmed_components.length ? <Text style={{color:c.text}}>Confirm costume pieces before generating a plan.</Text> : null}
     {context.confirmed_components.map(component=><Collapsible key={component.id} title={`${component.value.name} · ${component.value.plan.toUpperCase()}`}>
@@ -91,7 +105,7 @@
               ? 'Please sign in again.'
               : 'Something went wrong. You can still add tasks yourself.';
     })()}</Text>:null}{message?<Text style={{color:c.text}}>{message}</Text>:null}
+    <ConfirmationModal visible={provider === 'unknown' ? false : consent} title={planningConsent?.title ?? ''} message={planningConsent?.message ?? ''} confirmText={planningConsent?.actionLabel ?? ''} cancelText="Decline" scrollable stackedActions onCancel={()=>setConsent(false)} onConfirm={()=>{if(provider==='unknown')return;setConsent(false);void run(async()=>{const captured=context.revision,selectedIds=[...ids];const result=await planningRequest('/build-proposal','POST',{external_consent:true,context:buildAdviceInput(context,selectedIds)});if(result.status!=='available'||!result.data)throw Error(`Planning unavailable (${result.status}). Manual tasks and saved work remain available.`);setAdvice({value:result.data,revision:captured,ids:selectedIds});setMessage('Proposal generated. Review it before saving.');});}} />
-    <ConfirmationModal visible={consent} title="Allow Gemini planning for this request?" message="ForgeMind will send Google Gemini the selected piece names, categories, descriptions, suggested construction methods/tools, materials and approach choices, your skill, budget, component ceilings, recorded spending, confirmed prices, deadline, tools, resource descriptions and available inventory categories, colors and condition. Inventory summaries include up to 64 relevant entries. No images, account IDs or project IDs are sent. This generates suggestions only. Decline to keep editing manually. You may decline every future request." confirmText="Allow this request" cancelText="Decline" scrollable stackedActions onCancel={()=>setConsent(false)} onConfirm={()=>{setConsent(false);void run(async()=>{const captured=context.revision,selectedIds=[...ids];const result=await planningRequest('/build-proposal','POST',{external_consent:true,context:buildAdviceInput(context,selectedIds)});if(result.status!=='available'||!result.data)throw Error(`Planning unavailable (${result.status}). Manual tasks and saved work remain available.`);setAdvice({value:result.data,revision:captured,ids:selectedIds});setMessage('Proposal generated. Review it before saving.');});}} />
     <ConfirmationModal visible={!!proposal} title="Review task changes" message={proposal?.reason??''} busy={busy} confirmText="Accept task changes" cancelText="Reject proposal" scrollable stackedActions onCancel={()=>{if(proposal)void run(async()=>{await projects.decideProposal(proposal,false);setProposal(null);setHistoryRefresh(h=>h+1);reload();});}} onConfirm={()=>{if(proposal)void run(async()=>{if(proposal.context_revision!==context.revision)throw Error('Project context changed. Generate a fresh proposal.');await projects.decideProposal(proposal,true);setProposal(null);setAdvice(null);setHistoryRefresh(h=>h+1);reload();});}}>
       {proposal?.changes.map(change=><Text key={change.task_id} style={{color:c.text}}>{!change.previous?'Added':change.proposed.superseded_at?'Superseded':'Updated'}: {change.previous?.task_description??'—'} → {change.proposed.task_description}</Text>)}
       <Text style={{color:c.textSecondary}}>Preserved: {context.planning.tasks.filter(t=>!proposal?.changes.some(x=>x.task_id===t.task_id)).length} tasks. Completed, manual and edited work stays. Financial ledger unchanged; verify new purchase, shipping and commission prices separately.</Text>
~~~


## Incremental diff: src/components/BudgetGuidancePanel.tsx

EXECUTED-VERIFIED: Against the captured starting working file, preserving pre-existing edits.

~~~diff
--- starting-worktree/src/components/BudgetGuidancePanel.tsx
+++ final-worktree/src/components/BudgetGuidancePanel.tsx
@@ -1,6 +1,8 @@
 import React, { useEffect, useMemo, useState } from 'react';
 import { Text, TextInput, View } from 'react-native';
 import { Button, ConfirmationModal } from './index';
+import { getAiProvider, type AiProvider } from '../services/AiProviderService';
+import { CONSENT_TEXT } from '../constants/consentText';
 import { useTheme } from '../contexts/ThemeContext';
 import { createBudgetGuidance } from '../services/BudgetGuidanceService';
 import { referenceReviews } from '../services/ReferenceExtractionService';
@@ -27,6 +29,18 @@
   const [assessment, setAssessment] = useState<(BudgetFeasibility & { plan_id: string; review_revision:string }) | null>(null);
   const [assessing, setAssessing] = useState(false);
   const [aiConsent, setAiConsent] = useState(false);
+  const [provider, setProvider] = useState<AiProvider>('unknown');
+  const planningConsent = provider === 'unknown' ? null : CONSENT_TEXT.planning(provider, 'budget');
+  useEffect(() => {
+    let active = true;
+    void getAiProvider().then(value => { if (active) setProvider(value); });
+    return () => { active = false; };
+  }, []);
+  useEffect(() => {
+    if (aiConsent ? provider === 'unknown' : false) {
+      setAiConsent(false); controller.error = 'AI is not available right now. You can add tasks yourself or use Prepare local task proposal.'; refresh();
+    }
+  }, [aiConsent, provider, controller]);
   const [explaining, setExplaining] = useState(false);
   const [reasoning, setReasoning] = useState<(BudgetReasoning & { plan_id: string }) | null>(null);
   useEffect(() => { setAiConsent(false); setReasoning(null); setAssessment(null); }, [controller]);
@@ -104,10 +118,10 @@
       <Button sentenceCase title="Assess budget feasibility" disabled={assessing || controller.busy || controller.needsReload} onPress={() => {
         setAssessing(true); void controller.feasibility().then(value => { setAssessment(value ? { ...currentBudgetAssessment(current,activeReview,value), plan_id: current.plan.id,review_revision:reviewRevision } : null); refresh(); }).finally(() => setAssessing(false));
       }} />
+      <Button sentenceCase title={planningConsent ? `Ask ${planningConsent.providerName} to explain budget risks` : 'Ask the AI to explain budget risks'} disabled={explaining || controller.busy || controller.needsReload} onPress={() => setAiConsent(true)} />
-      <Button sentenceCase title="Ask Gemini to explain budget risks" disabled={explaining || controller.busy || controller.needsReload} onPress={() => setAiConsent(true)} />
       {reasoning?.plan_id === current.plan.id && reasoning.version === current.version ? <View style={{ gap: 8 }}>
         {reasoning.status === 'available' ? <>
+          <Text style={{ color: c.text }}>{planningConsent?.providerName ?? 'The AI service'} suggestions — review before making any change.</Text>
-          <Text style={{ color: c.text }}>Gemini suggestions — review before making any change.</Text>
           {reasoning.reasons.slice(0, MAX_CARDS).map((text, i) => <Text key={`reason-${i}`} style={{ color: c.text }}>{text}</Text>)}
           {reasoning.alternatives.slice(0, MAX_CARDS).map((text, i) => <Text key={`alternative-${i}`} style={{ color: c.text }}>{text}</Text>)}
         </> : <Text style={{ color: c.textSecondary }}>AI explanation is unavailable ({reasoning.status.replace(/_/g, ' ')}). Budget calculations and manual editing remain available.</Text>}
@@ -167,7 +181,8 @@
     <ConfirmationModal visible={!!controller.pending} title={controller.pending?.title ?? 'Budget guidance'} message={controller.pending?.path === '/' ? 'Create a plan using this project budget and the confirmed owned slots shown above? Nothing is saved until you confirm.' : `Apply this change to the saved guidance plan?${confirmationDetail} The server will recompute its state.`} confirmText="Save to my project" busy={controller.busy} onConfirm={() => { void confirm(); }} onCancel={() => { controller.cancel(); refresh(); }}>
       {controller.error ? <Text accessibilityRole="alert" style={{ color: c.error }}>{controller.error}</Text> : null}
     </ConfirmationModal>
+    <ConfirmationModal visible={provider === 'unknown' ? false : aiConsent} title={planningConsent?.title ?? ''} message={planningConsent?.message ?? ''} confirmText={planningConsent?.actionLabel ?? ''} cancelText="Decline" scrollable stackedActions onCancel={() => setAiConsent(false)} onConfirm={() => {
+      if (provider === 'unknown') return;
-    <ConfirmationModal visible={aiConsent} title="Allow this Gemini request?" message="The ForgeMind backend will send Google Gemini your skill bucket, component count, count of components with missing prices, budget assessment category and whether a component is over its ceiling. This helps explain risks and alternatives. No images, names, account IDs, exact amounts or full brief are sent to Gemini. Allow applies to this request only. Decline to continue with calculations and manual editing. No saved project values change." confirmText="Allow this request" cancelText="Decline" scrollable stackedActions onCancel={() => setAiConsent(false)} onConfirm={() => {
       setAiConsent(false); setExplaining(true);
       const planId = current?.plan.id;
       void controller.explain(true).then(value => { setReasoning(value && planId ? { ...value, plan_id: planId } : null); refresh(); }).finally(() => setExplaining(false));
~~~


## Incremental diff: src/constants/consentText.ts

EXECUTED-VERIFIED: Against the captured starting working file, preserving pre-existing edits.

~~~diff
--- starting-worktree/src/constants/consentText.ts
+++ final-worktree/src/constants/consentText.ts
@@ -49,6 +49,24 @@
     send: 'Send',
     cancel: 'Cancel',
   },
+  planning: (provider: 'gemini' | 'groq', request: 'build' | 'budget' = 'build') => {
+    const providerName = provider === 'groq' ? 'Groq' : 'Gemini';
+    const suggestionsOnly = 'This generates suggestions only. Decline to keep editing manually. You may decline every future request.';
+    const budgetData = 'your skill bucket, component count, count of components with missing prices, budget assessment category and whether a component is over its ceiling.';
+    return {
+      providerName,
+      title: request === 'budget' ? `Allow this ${providerName} request?` : `Allow ${providerName} planning for this request?`,
+      message: request === 'build'
+        ? (provider === 'groq'
+          ? 'ForgeMind will send your request through the ForgeMind server to Groq, an AI company that processes it in the United States. What is sent: the selected piece names, categories, descriptions, suggested construction methods/tools, materials and approach choices, your skill, budget, component ceilings, recorded spending, confirmed prices, deadline, tools, resource descriptions and available inventory categories, colors and condition. Inventory summaries include up to 64 relevant entries. No images, account IDs or project IDs are sent.'
+          : 'ForgeMind will send Google Gemini the selected piece names, categories, descriptions, suggested construction methods/tools, materials and approach choices, your skill, budget, component ceilings, recorded spending, confirmed prices, deadline, tools, resource descriptions and available inventory categories, colors and condition. Inventory summaries include up to 64 relevant entries. No images, account IDs or project IDs are sent.') + ' ' + suggestionsOnly
+        : provider === 'groq'
+          ? 'ForgeMind will send your request through the ForgeMind server to Groq, an AI company that processes it in the United States. What is sent: ' + budgetData + ' This helps explain risks and alternatives. No images, names, account IDs, exact amounts or full brief are sent to Groq. Allow applies to this request only. Decline to continue with calculations and manual editing. No saved project values change. ' + suggestionsOnly
+          : 'The ForgeMind backend will send Google Gemini ' + budgetData + ' This helps explain risks and alternatives. No images, names, account IDs, exact amounts or full brief are sent to Gemini. Allow applies to this request only. Decline to continue with calculations and manual editing. No saved project values change.',
+      actionLabel: 'Allow this request',
+      suggestionsOnly,
+    };
+  },
   profile: {
     title: 'AI image consent',
     description: (provider: 'gemini' | 'groq') => 
~~~


## Unresolved phone-frame requirement

EXECUTED-VERIFIED / FAILED: Both known-provider popups measure 400 px wide at desktop 1366 and preview 802, while the existing 390 px phone frame has 374 px usable interior after its two 8 px borders. The dialog extends outside the frame. At 320/390 there is no decorative frame; viewport fit and action reachability pass. A viewport-only test initially missed this distinction; the final browser script explicitly records frameFailures and exits 1 for known providers.

REVIEWED: Existing ConfirmationModal.tsx sets its portal card maxWidth to 400; PhoneFrame.tsx defines the 390 px outer frame. Neither file may change under this job. Text replacement cannot make a fixed 400 px modal container fit a 374 px interior. No unauthorized layout patch was made. Provider text and unknown/decline gates are implemented; the full requested layout acceptance is NOT COMPLETE. A separately authorized change to the shared modal/frame sizing is needed.

EXECUTED-VERIFIED: git diff --check on the allowed files identifies pre-existing trailing whitespace in consentText profile.description (now line 72). It was present in the captured original and lies outside the authorized new planning section, so it was preserved.


## Every remaining source hit

EXECUTED-VERIFIED: `rg -ni "gemini|google" src` returned 22 matching lines, listed unabridged below. REVIEWED: Classifications distinguish provider-selected text, code identifiers and comments/documentation. No unconditional Gemini/Google copy remains in either edited panel.

| File:line | Classification | Complete matching source line |
| --- | --- | --- |
| src\constants\consentText.ts:1 | Comment | /** All local/Gemini consent copy. Edit text here without changing gate logic. */ |
| src\constants\consentText.ts:27 | Code identifier/type/validation |   gemini: { |
| src\constants\consentText.ts:30 | Provider-selected copy/branch |       "This image will be sent through the ForgeMind backend to Google's Gemini service, which describes the clothes in it.", |
| src\constants\consentText.ts:33 | Provider-selected copy/branch |       "Depending on the terms of the Google account used, images sent may be used to improve Google's products and may be reviewed by people.", |
| src\constants\consentText.ts:52 | Code identifier/type/validation |   planning: (provider: 'gemini' \| 'groq', request: 'build' \| 'budget' = 'build') => { |
| src\constants\consentText.ts:53 | Provider-selected copy/branch |     const providerName = provider === 'groq' ? 'Groq' : 'Gemini'; |
| src\constants\consentText.ts:62 | Provider-selected copy/branch |           : 'ForgeMind will send Google Gemini the selected piece names, categories, descriptions, suggested construction methods/tools, materials and approach choices, your skill, budget, component ceilings, recorded spending, confirmed prices, deadline, tools, resource descriptions and available inventory categories, colors and condition. Inventory summaries include up to 64 relevant entries. No images, account IDs or project IDs are sent.') + ' ' + suggestionsOnly |
| src\constants\consentText.ts:65 | Provider-selected copy/branch |           : 'The ForgeMind backend will send Google Gemini ' + budgetData + ' This helps explain risks and alternatives. No images, names, account IDs, exact amounts or full brief are sent to Gemini. Allow applies to this request only. Decline to continue with calculations and manual editing. No saved project values change.', |
| src\constants\consentText.ts:72 | Code identifier/type/validation |     description: (provider: 'gemini' \| 'groq') =>  |
| src\constants\consentText.ts:73 | Provider-selected copy/branch |       `Choose how Check pieces uses our own AI service. This choice is saved for this account on this device. ${provider === 'gemini' ? 'Gemini' : 'Groq'} still asks each time.`, |
| src\data\demoResults\README.md:4 | Documentation comment (stale Google wording; outside allowed scope) | They are backup results for the demo if Google is busy. Clothing slots only. |
| src\services\CostumeAnalysisService.ts:26 | Code identifier/type/validation |     if(response.provider!=='gemini'&&response.provider!=='groq')throw Error('Costume analysis unavailable. Enter pieces manually.'); |
| src\services\CostumeAnalysisService.ts:27 | Code identifier/type/validation |     return {analysis:validateCostumeAnalysis(response.analysis),provider:response.provider as 'gemini'\|'groq'}; |
| src\services\AiProviderService.ts:9 | Code identifier/type/validation | export type AiProvider = 'gemini' \| 'groq' \| 'unknown'; |
| src\services\AiProviderService.ts:39 | Code identifier/type/validation |     if (provider === 'gemini' \|\| provider === 'groq') { |
| src\services\OutfitPhotoService.ts:23 | Comment |  * A first guess, not a measured value. The backend may retry a busy Google |
| src\components\CostumeIntelligencePanel.tsx:19 | Code identifier/type/validation |   const [proposal,setProposal]=useState<{analysis:CostumeAnalysis;provider:'gemini'\|'groq';revision:string;image:string}\|null>(null),[selected,setSelected]=useState<number[]>([]); |
| src\components\CostumeIntelligencePanel.tsx:24 | Provider-selected copy/branch |   const consentText=provider==='groq'?CONSENT_TEXT.groq:CONSENT_TEXT.gemini; |
| src\components\CostumeIntelligencePanel.tsx:25 | Provider-selected copy/branch |   const providerName=provider==='groq'?'Groq':'Google Gemini'; |
| src\components\PhotoSendConsentModal.tsx:20 | Code identifier/type/validation |   provider: 'gemini' \| 'groq'; |
| src\utils\photoConsent.ts:11 | Code identifier/type/validation | export function getConsentText(provider: 'gemini' \| 'groq') { |
| src\utils\photoConsent.ts:12 | Provider-selected copy/branch |   const text = provider === 'groq' ? CONSENT_TEXT.groq : CONSENT_TEXT.gemini; |


## Saved starting Git status

EXECUTED-VERIFIED: Captured before source edits.

~~~text
 M CHANGELOG.md
 M scripts/test-component-planning.mjs
 M scripts/test-costume-analysis.mjs
 M src/components/ConfirmationModal.tsx
 M src/components/CostumeIntelligencePanel.tsx
 M src/components/DynamicPlanPanel.tsx
 M src/components/LocalAiConsentSettings.tsx
 M src/components/PhotoOutfitCard.tsx
 M src/components/PhotoSendConsentModal.tsx
 M src/components/testing/PhoneFrame.tsx
 M src/constants/consentText.ts
 M src/contexts/ProjectsContext.tsx
 M src/hooks/useProjectContext.ts
 M src/navigation/CosplayerTabNavigator-v2.tsx
 M src/navigation/ProjectChooserStackNavigator.tsx
 M src/navigation/ProjectListStackNavigator.tsx
 M src/navigation/ProjectStackNavigator.tsx
 M src/navigation/webLinking.ts
 M src/screens/cosplayer/AllProjectsScreen.tsx
 M src/screens/cosplayer/ProjectChooserScreen.tsx
 M src/screens/cosplayer/ProjectDashboardScreen.tsx
 M src/screens/cosplayer/ProjectPlanningScreen.tsx
 M src/screens/cosplayer/ProjectsScreen.tsx
 M src/services/CostumeAnalysisService.ts
 M src/theme/colors.ts
 M src/utils/photoConsent.ts
 M src/utils/proposalHistory.ts
?? .agents/
?? HANDOFF.md
?? __tests__/navigation-restoration.test.ts
?? debug.log
?? docs/HANDOFF.md
?? docs/IOS-COMPATIBILITY-AUDIT.md
?? docs/PROGRESS-TRACKER.md
?? docs/TASK-02-FOUNDATION.md
?? docs/TASK-03-ACCEPTANCE.md
?? docs/TASK-04-INTEGRATION-REPAIRS.md
?? docs/TASK-04A-MIGRATION-REVIEW.md
?? docs/TASK-04B-UI-UX-IMPROVEMENTS.md
?? docs/TASK-04C-NAVIGATION-AND-DEVICE-ACCEPTANCE.md
?? docs/TASK-04D-BATCH-01-NATIVE-REPAIRS.md
?? docs/TASK-05-AI-CORE-INTERACTION.md
?? docs/TASK-05-DATABASE-AND-API-ARCHITECTURE.md
?? docs/TASK-05-EXISTING-VS-REQUIRED-MATRIX.md
?? docs/TASK-05-FINAL-SUMMARY-REPORT.md
?? docs/TASK-05-IMPLEMENTATION-ROADMAP.md
?? docs/TASK-05-MASTER-TECHNICAL-SPECIFICATION.md
?? docs/TASK-05-PHASE1-REFERENCE-ANALYSIS.md
?? docs/TASK-05-PHASE2-MOBILE-INSPECTION.md
?? docs/TASK-05-PHASE3-BACKEND-INSPECTION.md
?? docs/TASK-05-PHASE4-AI-SERVICES-INSPECTION.md
?? docs/TASK-06-FOUR-CORE-COMPLETION.md
?? docs/TASK-06-PLANNING-UI-INSPECTION.md
?? docs/TASK-06-STAGE-1-IMPLEMENTATION.md
?? docs/TASK-07-COSTUME-ANALYSIS-AND-MATERIAL-INTELLIGENCE.md
?? docs/TASK-07-FOLLOW-UP-BATCH-02.md
?? docs/TASK-09-FIGMA-MOBILE-IMPLEMENTATION-PLAN.md
?? docs/TASK-09-IMPLEMENTATION-PLAN.md
?? docs/TASK-09-IMPLEMENTATION-VERIFICATION.json
?? docs/TASK-09-MASTER-IMPLEMENTATION-PLAN.md
?? docs/TASK-09-NAVIGATION-AUDIT.md
?? docs/TASK-09-STATUS-SUMMARY.md
?? docs/TASK-09-TESTING-STRATEGY.md
?? docs/TASK-09-VISUAL-STYLING-GUIDE.md
?? docs/analyze-tsc.ps1
?? docs/build_spec.py
?? docs/compare-baselines.ps1
?? docs/evidence/backup-2026-11-11/
?? docs/evidence/core-ui-tests.txt
?? docs/evidence/core-ui-typecheck-before.txt
?? docs/evidence/core-ui-typecheck-final.txt
?? docs/evidence/core-ui/
?? docs/evidence/ios-compatibility-inventory.json
?? docs/evidence/task02/
?? docs/evidence/task03-api-checks.json
?? docs/evidence/task03-brief-desktop.png
?? docs/evidence/task03-budget-desktop.png
?? docs/evidence/task03-budget-ui.json
?? docs/evidence/task03-db-boundaries.json
?? docs/evidence/task03-final-planning.png
?? docs/evidence/task03-focused.txt
?? docs/evidence/task03-live-ledger.txt
?? docs/evidence/task03-local-records.json
?? docs/evidence/task03-lost-response.json
?? docs/evidence/task03-lost-response.png
?? docs/evidence/task03-mounted-context.json
?? docs/evidence/task03-planning-320.png
?? docs/evidence/task03-planning-390.png
?? docs/evidence/task03-planning-original-backend.png
?? docs/evidence/task03-postgres-budget.json
?? docs/evidence/task03-pure.txt
?? docs/evidence/task03-reloaded-planning.txt
?? docs/evidence/task03-save-failure-320.png
?? docs/evidence/task03-typecheck-comparison.json
?? docs/evidence/task04-baseline-backend-types.txt
?? docs/evidence/task04-baseline-focused.txt
?? docs/evidence/task04-baseline-mobile-types.txt
?? docs/evidence/task04-baseline-pure.txt
?? docs/evidence/task04-schema-preflight.json
?? docs/evidence/task04-typecheck-comparison.json
?? docs/evidence/task04a-backup-proof.json
?? docs/evidence/task04a-copy-differences.json
?? docs/evidence/task04a-final-audit.json
?? docs/evidence/task04a-initial-stop-report.md
?? docs/evidence/task04a-migration-tests.json
?? docs/evidence/task04a-preflight.json
?? docs/evidence/task04a-resume-backup.json
?? docs/evidence/task04b/
?? docs/evidence/task04c/
?? docs/evidence/task06-backend-tests.txt
?? docs/evidence/task06-completion/
?? docs/evidence/task06-mobile-tests.txt
?? docs/evidence/task06-mobile-typecheck.txt
?? docs/evidence/task06-readiness.json
?? docs/evidence/task06/
?? docs/evidence/task06c/
?? docs/evidence/task07-batch02/
?? docs/evidence/task07/
?? docs/parse-tsc-t1.py
?? docs/proposals/
?? docs/reports/BATCH-1-CORRECTIONS-APPLIED.md
?? docs/reports/BATCH-1-HOME-SCREEN-IMPLEMENTATION.md
?? docs/reports/JOB-3-DEMO-VERIFICATION-REVIEW.md
?? docs/reports/JOB-4-CORE-4-REPAIR-AND-CORE-AUDIT.md
?? docs/reports/JOB-4B-CORE-4-COMPLETION.md
?? docs/reports/JOB-4C-CORE-4-ACCEPTANCE.md
?? docs/reports/LOCAL-BUILD-AND-FIGMA-IMPLEMENTATION-AUDIT.md
?? docs/reports/PLANNING-DIAGNOSE-2026-11-12-0952.md
?? docs/reports/PLANNING-REDLINE-2026-11-12.md
?? docs/reports/SESSION-2026-11-10-1814.md
?? docs/reports/SESSION-2026-11-10-2000.md
?? docs/reports/SESSION-2026-11-11-1817-STEP-2B-MOBILE-GROQ.md
?? docs/reports/SESSION-2026-11-11-C1A-INTERIM.md
?? docs/reports/SESSION-2026-11-11-C1A.md
?? docs/reports/SESSION-2026-11-11-CORE-UI-REPAIRS.md
?? docs/reports/SESSION-2026-11-11-DEMO-PREP.md
?? docs/reports/SESSION-2026-11-11-GROQ-FEEDBACK-FIGMA-AUDIT.md
?? docs/reports/SESSION-2026-11-11-STEP-2A-GROQ-REAL-NETWORK.md
?? docs/reports/SESSION-2026-11-11-STEP-R1-RESTORATION.md
?? docs/reports/SESSION-2026-11-11-U1.md
?? docs/reports/TASK-09-BATCH-1-DESIGN-REVIEW-AND-CORRECTIONS.md
?? docs/reports/TASK-09-BATCH-1-SUMMARY.md
?? docs/tsc-c1a-final.txt
?? docs/tsc-c1a.txt
?? docs/tsc-t1.txt
?? docs/tsc-u1.txt
?? scripts/core-ui-browser.cjs
?? scripts/core-ui-typecheck.cjs
?? scripts/fixtures/
?? scripts/test-provider-discovery.cjs
?? src/services/AiProviderService.ts
?? tests/
~~~

## Final Git status

EXECUTED-VERIFIED: Full `git status --short` output. New status entries compared with the start:

- ` M src/components/BudgetGuidancePanel.tsx`
- `?? docs/reports/PLANNING-POPUP-2026-11-12.md`
- `?? scripts/check-planning-popup-browser.cjs`
- `?? scripts/planning-popup-test-dependencies.cjs`
- `?? scripts/test-planning-popup.cjs`

EXECUTED-VERIFIED: DynamicPlanPanel.tsx and consentText.ts were already modified; their additional changes are shown in the incremental diffs. All other status entries were pre-existing. BudgetGuidancePanel.tsx is newly modified by this task.

~~~text
 M CHANGELOG.md
 M scripts/test-component-planning.mjs
 M scripts/test-costume-analysis.mjs
 M src/components/BudgetGuidancePanel.tsx
 M src/components/ConfirmationModal.tsx
 M src/components/CostumeIntelligencePanel.tsx
 M src/components/DynamicPlanPanel.tsx
 M src/components/LocalAiConsentSettings.tsx
 M src/components/PhotoOutfitCard.tsx
 M src/components/PhotoSendConsentModal.tsx
 M src/components/testing/PhoneFrame.tsx
 M src/constants/consentText.ts
 M src/contexts/ProjectsContext.tsx
 M src/hooks/useProjectContext.ts
 M src/navigation/CosplayerTabNavigator-v2.tsx
 M src/navigation/ProjectChooserStackNavigator.tsx
 M src/navigation/ProjectListStackNavigator.tsx
 M src/navigation/ProjectStackNavigator.tsx
 M src/navigation/webLinking.ts
 M src/screens/cosplayer/AllProjectsScreen.tsx
 M src/screens/cosplayer/ProjectChooserScreen.tsx
 M src/screens/cosplayer/ProjectDashboardScreen.tsx
 M src/screens/cosplayer/ProjectPlanningScreen.tsx
 M src/screens/cosplayer/ProjectsScreen.tsx
 M src/services/CostumeAnalysisService.ts
 M src/theme/colors.ts
 M src/utils/photoConsent.ts
 M src/utils/proposalHistory.ts
?? .agents/
?? HANDOFF.md
?? __tests__/navigation-restoration.test.ts
?? debug.log
?? docs/HANDOFF.md
?? docs/IOS-COMPATIBILITY-AUDIT.md
?? docs/PROGRESS-TRACKER.md
?? docs/TASK-02-FOUNDATION.md
?? docs/TASK-03-ACCEPTANCE.md
?? docs/TASK-04-INTEGRATION-REPAIRS.md
?? docs/TASK-04A-MIGRATION-REVIEW.md
?? docs/TASK-04B-UI-UX-IMPROVEMENTS.md
?? docs/TASK-04C-NAVIGATION-AND-DEVICE-ACCEPTANCE.md
?? docs/TASK-04D-BATCH-01-NATIVE-REPAIRS.md
?? docs/TASK-05-AI-CORE-INTERACTION.md
?? docs/TASK-05-DATABASE-AND-API-ARCHITECTURE.md
?? docs/TASK-05-EXISTING-VS-REQUIRED-MATRIX.md
?? docs/TASK-05-FINAL-SUMMARY-REPORT.md
?? docs/TASK-05-IMPLEMENTATION-ROADMAP.md
?? docs/TASK-05-MASTER-TECHNICAL-SPECIFICATION.md
?? docs/TASK-05-PHASE1-REFERENCE-ANALYSIS.md
?? docs/TASK-05-PHASE2-MOBILE-INSPECTION.md
?? docs/TASK-05-PHASE3-BACKEND-INSPECTION.md
?? docs/TASK-05-PHASE4-AI-SERVICES-INSPECTION.md
?? docs/TASK-06-FOUR-CORE-COMPLETION.md
?? docs/TASK-06-PLANNING-UI-INSPECTION.md
?? docs/TASK-06-STAGE-1-IMPLEMENTATION.md
?? docs/TASK-07-COSTUME-ANALYSIS-AND-MATERIAL-INTELLIGENCE.md
?? docs/TASK-07-FOLLOW-UP-BATCH-02.md
?? docs/TASK-09-FIGMA-MOBILE-IMPLEMENTATION-PLAN.md
?? docs/TASK-09-IMPLEMENTATION-PLAN.md
?? docs/TASK-09-IMPLEMENTATION-VERIFICATION.json
?? docs/TASK-09-MASTER-IMPLEMENTATION-PLAN.md
?? docs/TASK-09-NAVIGATION-AUDIT.md
?? docs/TASK-09-STATUS-SUMMARY.md
?? docs/TASK-09-TESTING-STRATEGY.md
?? docs/TASK-09-VISUAL-STYLING-GUIDE.md
?? docs/analyze-tsc.ps1
?? docs/build_spec.py
?? docs/compare-baselines.ps1
?? docs/evidence/backup-2026-11-11/
?? docs/evidence/core-ui-tests.txt
?? docs/evidence/core-ui-typecheck-before.txt
?? docs/evidence/core-ui-typecheck-final.txt
?? docs/evidence/core-ui/
?? docs/evidence/ios-compatibility-inventory.json
?? docs/evidence/task02/
?? docs/evidence/task03-api-checks.json
?? docs/evidence/task03-brief-desktop.png
?? docs/evidence/task03-budget-desktop.png
?? docs/evidence/task03-budget-ui.json
?? docs/evidence/task03-db-boundaries.json
?? docs/evidence/task03-final-planning.png
?? docs/evidence/task03-focused.txt
?? docs/evidence/task03-live-ledger.txt
?? docs/evidence/task03-local-records.json
?? docs/evidence/task03-lost-response.json
?? docs/evidence/task03-lost-response.png
?? docs/evidence/task03-mounted-context.json
?? docs/evidence/task03-planning-320.png
?? docs/evidence/task03-planning-390.png
?? docs/evidence/task03-planning-original-backend.png
?? docs/evidence/task03-postgres-budget.json
?? docs/evidence/task03-pure.txt
?? docs/evidence/task03-reloaded-planning.txt
?? docs/evidence/task03-save-failure-320.png
?? docs/evidence/task03-typecheck-comparison.json
?? docs/evidence/task04-baseline-backend-types.txt
?? docs/evidence/task04-baseline-focused.txt
?? docs/evidence/task04-baseline-mobile-types.txt
?? docs/evidence/task04-baseline-pure.txt
?? docs/evidence/task04-schema-preflight.json
?? docs/evidence/task04-typecheck-comparison.json
?? docs/evidence/task04a-backup-proof.json
?? docs/evidence/task04a-copy-differences.json
?? docs/evidence/task04a-final-audit.json
?? docs/evidence/task04a-initial-stop-report.md
?? docs/evidence/task04a-migration-tests.json
?? docs/evidence/task04a-preflight.json
?? docs/evidence/task04a-resume-backup.json
?? docs/evidence/task04b/
?? docs/evidence/task04c/
?? docs/evidence/task06-backend-tests.txt
?? docs/evidence/task06-completion/
?? docs/evidence/task06-mobile-tests.txt
?? docs/evidence/task06-mobile-typecheck.txt
?? docs/evidence/task06-readiness.json
?? docs/evidence/task06/
?? docs/evidence/task06c/
?? docs/evidence/task07-batch02/
?? docs/evidence/task07/
?? docs/parse-tsc-t1.py
?? docs/proposals/
?? docs/reports/BATCH-1-CORRECTIONS-APPLIED.md
?? docs/reports/BATCH-1-HOME-SCREEN-IMPLEMENTATION.md
?? docs/reports/JOB-3-DEMO-VERIFICATION-REVIEW.md
?? docs/reports/JOB-4-CORE-4-REPAIR-AND-CORE-AUDIT.md
?? docs/reports/JOB-4B-CORE-4-COMPLETION.md
?? docs/reports/JOB-4C-CORE-4-ACCEPTANCE.md
?? docs/reports/LOCAL-BUILD-AND-FIGMA-IMPLEMENTATION-AUDIT.md
?? docs/reports/PLANNING-DIAGNOSE-2026-11-12-0952.md
?? docs/reports/PLANNING-POPUP-2026-11-12.md
?? docs/reports/PLANNING-REDLINE-2026-11-12.md
?? docs/reports/SESSION-2026-11-10-1814.md
?? docs/reports/SESSION-2026-11-10-2000.md
?? docs/reports/SESSION-2026-11-11-1817-STEP-2B-MOBILE-GROQ.md
?? docs/reports/SESSION-2026-11-11-C1A-INTERIM.md
?? docs/reports/SESSION-2026-11-11-C1A.md
?? docs/reports/SESSION-2026-11-11-CORE-UI-REPAIRS.md
?? docs/reports/SESSION-2026-11-11-DEMO-PREP.md
?? docs/reports/SESSION-2026-11-11-GROQ-FEEDBACK-FIGMA-AUDIT.md
?? docs/reports/SESSION-2026-11-11-STEP-2A-GROQ-REAL-NETWORK.md
?? docs/reports/SESSION-2026-11-11-STEP-R1-RESTORATION.md
?? docs/reports/SESSION-2026-11-11-U1.md
?? docs/reports/TASK-09-BATCH-1-DESIGN-REVIEW-AND-CORRECTIONS.md
?? docs/reports/TASK-09-BATCH-1-SUMMARY.md
?? docs/tsc-c1a-final.txt
?? docs/tsc-c1a.txt
?? docs/tsc-t1.txt
?? docs/tsc-u1.txt
?? scripts/check-planning-popup-browser.cjs
?? scripts/core-ui-browser.cjs
?? scripts/core-ui-typecheck.cjs
?? scripts/fixtures/
?? scripts/planning-popup-test-dependencies.cjs
?? scripts/test-planning-popup.cjs
?? scripts/test-provider-discovery.cjs
?? src/services/AiProviderService.ts
?? tests/
~~~
