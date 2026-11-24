# ForgeMind Schema Lock Verification — v0.2.1

**Date:** September 15, 2026  
**Status:** ✅ LOCKED AND READY FOR PHASE 1

---

## Implementation Gap Resolution

### Critical Fix Applied (v0.2.1)

**Problem Identified:** EventReadinessAggregate had nothing to aggregate from. Business rule said "cosplayers opt in by linking project to event," but Project entity had no event_id or opt-in field.

**Solution Implemented:**

Added to **Project** entity:
- `linked_event_id` (UUID, nullable, References Event)
- `opted_in_readiness_sharing` (Boolean, default false)

**How It Works:**
1. User creates project: "Are you building this for an event?"
2. If yes → select event → sets `linked_event_id`
3. "Share my readiness data with organizer?" → sets `opted_in_readiness_sharing = true`
4. EventReadinessAggregate computes over: `SELECT * FROM Project WHERE linked_event_id = <event_id> AND opted_in_readiness_sharing = true`

**Result:** Aggregate now has a defined dataset to compute over. No separate join table needed — two fields on Project provide clean implementation.

---

### Minor Enhancement Applied (v0.2.1)

**Added to GuestLogistics:**
- `source_application_id` (UUID, nullable, References EventParticipantApplication)

**Purpose:** Audit trail showing which EventParticipantApplication (if any) generated each GuestLogistics record.

**Business Rule:** When organizer converts approved application → logistics entry, source_application_id is set. Manual logistics entries have null.

---

## Full Correction Verification (All 7)

### ✅ Correction #1: AttireUsageHistory
- **Table exists:** Yes
- **Required fields present:** attire_id, project_id, variant_id, used_date
- **Business rule clear:** Created on project completion for committed items
- **Status:** Fully implementable

### ✅ Correction #2: Price Outlier & Trade Fairness
- **Listing.price_outlier exists:** Yes (Enum: above-typical/below-typical/within-range/insufficient-data)
- **TradeProposal.fairness_assessment exists:** Yes (Enum: initiator-favored/responder-favored/balanced/insufficient-data)
- **TradeProposal.fairness_reasoning exists:** Yes (Text explanation)
- **Status:** Fully implementable

### ✅ Correction #3: TransactionMilestone
- **Entity exists:** Yes
- **Milestone tracking:** payment-sent/payment-received/item-shipped/item-received/work-started/work-completed
- **Confirmation mechanism:** milestone_status (pending/confirmed), confirmed_by_user_id, confirmed_at
- **Links to transactions:** linked_trade_id OR linked_commission_id (one must be non-null)
- **Status:** Fully implementable

### ✅ Correction #4: ChatMessage
- **Table exists:** Yes
- **Separated from ChatThread:** Yes (ChatThread = metadata, ChatMessage = content)
- **Isolation from AI:** Clear architectural separation, business rule explicit
- **Required fields:** message_id, thread_id, sender_user_id, message_text, created_at
- **Status:** Fully implementable

### ✅ Correction #5: Granular Skill Gap
- **Changed from Boolean:** Yes (skill_gap_flag → skill_gap_details)
- **New structure:** JSON Array of {technique, component_id, required_skill_level}
- **Enhancement:** Also includes component_name and user_skill_level per entry (exceeds minimum requirement)
- **Status:** Fully implementable

### ✅ Correction #6: Pre-Confirmation Event Intake
- **EventParticipantApplication exists:** Yes (captures vendor/guest/sponsor/performer applications)
- **EventReadinessAggregate exists:** Yes (aggregates cosplayer opt-in data)
- **Opt-in mechanism exists:** ✅ FIXED — Project.linked_event_id + opted_in_readiness_sharing added
- **Query path defined:** Clear SQL to get opted-in projects per event
- **Audit trail enhanced:** GuestLogistics.source_application_id added
- **Status:** Fully implementable (gap closed in v0.2.1)

### ✅ Correction #7: Variant Provenance
- **Variant.candidate_source exists:** Yes (Enum: ai-flagged/user-submitted, nullable)
- **Variant.confirmed_by_user_id exists:** Yes (References User, nullable)
- **Variant.confirmed_at exists:** Yes (Timestamp, nullable)
- **Lifecycle documented:** Candidate → Confirmed transition with full audit trail
- **Status:** Fully implementable

---

## Schema Statistics

**Total Entities:** 30 (up from 25 in v0.1)

**New Entities Added:**
1. AttireUsageHistory
2. TransactionMilestone
3. ChatMessage
4. EventParticipantApplication
5. EventReadinessAggregate

**Enhanced Entities:**
1. Variant (+3 fields for provenance)
2. Listing (+1 field for price outlier)
3. TradeProposal (+2 fields for fairness)
4. Project (+2 fields for event opt-in) ← **v0.2.1 fix**
5. GuestLogistics (+1 field for audit trail) ← **v0.2.1 enhancement**
6. ProjectReadiness (changed skill_gap_flag type)

---

## Functional Verification

### Can the system now:

**✅ Track item reuse across projects?**
- Yes — AttireUsageHistory logs every project each item was used on
- Match confidence can rise with proven reuse

**✅ Flag price outliers and unfair trades?**
- Yes — Listing.price_outlier computed from ValueReference
- TradeProposal.fairness_assessment + reasoning computed from item values

**✅ Track transaction progress?**
- Yes — TransactionMilestone with discrete confirmable states
- Both parties can mark milestones (shipped, received, etc.)

**✅ Store and display chat messages?**
- Yes — ChatMessage table stores content
- Architecturally separated from AI input (only StructuredOffer feeds AI)

**✅ Show granular skill gaps?**
- Yes — skill_gap_details lists specific techniques/components that exceed user skill
- UI can display: "This project requires advanced foam-sculpting for helmet"

**✅ Handle event participant applications before confirmation?**
- Yes — EventParticipantApplication captures applications
- Organizer reviews → converts approved to GuestLogistics
- Audit trail via GuestLogistics.source_application_id

**✅ Aggregate cosplayer readiness data for events?**
- Yes — Project.linked_event_id + opted_in_readiness_sharing enable opt-in
- Query path: `WHERE linked_event_id = X AND opted_in_readiness_sharing = true`
- EventReadinessAggregate computes over this dataset

**✅ Track variant candidate provenance?**
- Yes — candidate_source distinguishes AI-flagged vs. user-submitted
- confirmed_by_user_id + confirmed_at track who confirmed and when
- Full lifecycle: candidate (with source) → confirmed (with confirmer)

---

## Implementation Readiness

### Backend API (Phase 1)
- All entities have complete field definitions
- All relationships documented
- All enums defined
- All business rules specified
- **Status:** Ready to implement

### Database Schema (Phase 1)
- All tables, columns, types specified
- All foreign keys documented
- All nullable/required constraints clear
- All JSON structures defined
- **Status:** Ready to implement

### Frontend UI (Phase 1)
- All user input fields identified
- All computed/AI-derived fields identified
- All system-logged fields identified
- Screen flow references validated entities
- **Status:** Ready to prototype

### AI Model Scoping (Phase 1)
- AI input sources clearly marked
- AI output fields clearly marked
- Isolation rules explicit (e.g., ChatMessage never AI input)
- Feedback loops documented (actual values overwrite suggestions)
- **Status:** Ready to scope

---

## Breaking Change Risk Assessment

**Risk of schema changes post-lock:** ❌ LOW

All identified gaps from concept spec have been closed:
- ✅ Item usage history: present
- ✅ Price/fairness outputs: present
- ✅ Milestone tracking: present
- ✅ Chat storage: present
- ✅ Granular skill gaps: present
- ✅ Pre-confirmation intake: present
- ✅ Event opt-in mechanism: present ← **critical fix in v0.2.1**
- ✅ Variant provenance: present

**Remaining unknowns (acceptable for Phase 0):**
- Authentication/authorization implementation (out of scope)
- Payment gateway fields (marketplace payment flow not detailed in concept spec)
- File storage/CDN strategy (photo_urls implementation)
- Exact candidate-variant confirmation mechanism (Holder review vs. community vote — Phase 1 decision)

**None of these require schema changes** — they're implementation details of already-defined entities.

---

## Sign-Off Checklist

Before marking schema as LOCKED:

- [x] All 7 corrections from concept spec applied
- [x] All implementation gaps identified and closed
- [x] All entities have complete field definitions
- [x] All relationships documented
- [x] All business rules specified
- [x] All nullable/required constraints clear
- [x] All enum values defined
- [x] All JSON structures described
- [x] No functional gaps preventing implementation
- [x] Design system spec complete (colors, typography, components, screens)
- [x] Permitted-category list drafted

---

## Final Verdict

**Schema Status:** ✅ **LOCKED FOR PHASE 1**

The ForgeMind data schema v0.2.1 is complete, internally consistent, and fully implementable. All gaps identified during review have been closed. No further schema changes should be made without explicit approval, as this is now the foundation contract between all Phase 1 workstreams (backend, frontend, AI/ML).

**Cleared to proceed with:**
- FE-1 (Backend API design and database implementation)
- UI prototyping (Figma, using exact entity/field names)
- AI model scoping (match algorithms, screener, pricing/fairness)

---

**Document End**
