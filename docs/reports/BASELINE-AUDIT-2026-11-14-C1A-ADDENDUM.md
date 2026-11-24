# Baseline audit addendum — C1-A, 14 November 2026

The original [Baseline Audit](BASELINE-AUDIT-2026-11-14.md) is retained unchanged. The owner approved C1-A after that audit.

C1-A reference isolation and manual Budget recovery are implemented. See the [implementation report](C1A-IMPLEMENTATION-2026-11-14.md) for changed files, test boundaries, screenshots, preservation evidence and rollback instructions.

Updated evidence:

- Active briefing reads are project-specific; individual image failures no longer reject the account list.
- Damaged image/index metadata is preserved. Explicit manual recovery requires component review/confirmation tied to the reference key; stale confirmations stay excluded.
- Healthy manual Budget creation, recovered-reference Budget creation, expense save and page reload passed real production authentication/planning handlers against isolated PostgreSQL temporary tables. No actual-owner session or restart-durability claim is made.
- Focused tests: 44/44. Broader mobile: 198 passed, same 7 baseline failures. Backend: 188/188 and clean typecheck. Mobile TypeScript: unchanged 262 diagnostics, zero new normalized diagnostics.
- Authenticated browser: 19 checks passed, zero page errors. Public database: 62/62 table fingerprints unchanged after outer rollback. Backend/Python source unchanged.

The original baseline's missing-image blocker is resolved within these boundaries. Original-owner acceptance, native Android/iOS checks, C1-B redesign, global baseline failures, role/scope conflicts and other domains remain outstanding. No C1-B work began.
