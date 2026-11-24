# ForgeMind Schema Corrections — Version 0.2.1

**Date:** September 15, 2026  
**Status:** All 7 corrections applied, implementation gaps closed, ready for Phase 1

---

## Version History

**v0.2.1** — Implementation gap fixes
- Fixed Correction #6: Added Project.linked_event_id + opted_in_readiness_sharing fields (EventReadinessAggregate now has data to aggregate)
- Enhanced GuestLogistics.source_application_id for audit trail
- Schema now fully implementable with no functional gaps

**v0.2** — Initial seven corrections applied

---

## Summary of Changes

This document tracks the seven schema corrections applied to bring the ForgeMind data model into full compliance with the concept specification before any code is written.

---

## Correction #1: Item Usage History (AttireUsageHistory Table)

**Problem:** OwnedAttire.committed_to_project_id only tracks current commitment. No permanent record of which items were actually used on which projects across time.

**Impact:** 
- Match-confidence cannot rise as items are reused across variants
- No browsable build history showing what was actually worn
- AI cannot learn from successful item reuse patterns

**Solution:** Added **AttireUsageHistory** table

| Field | Type | Purpose |
|-------|------|---------|
| usage_id | UUID | Primary key |
| attire_id | UUID | References OwnedAttire |
| project_id | UUID | References Project |
| variant_id | UUID | References Variant — tracks which variant this item was used for |
| used_date | Date | When project was completed or item confirmed as used |
| created_at | Timestamp | Record creation |

**Business Rule:** Record created when project status → "completed" for all committed items. Enables:
1. Match confidence boost for items proven across multiple variants
2. User's build history ("Show me all projects I used this wig in")
3. AI learning from flexible/proven items

---

## Correction #2: Trade Fairness and Price Outlier Fields

**Problem:** No concrete AI outputs for marketplace price guidance and trade fairness assessment, despite being named in concept doc.

**Impact:**
- Users have no transparency into whether a trade is balanced
- No price guidance to prevent scams or unrealistic pricing

**Solution:** 

### Added to **Listing** table:
| Field | Type | Values |
|-------|------|--------|
| price_outlier | Enum | above-typical / below-typical / within-range / insufficient-data |

**Purpose:** AI compares listing price against ValueReference. Flags suspicious pricing (too high = overpriced, too low = possible scam/urgent sale). Advisory only — listing not blocked on price.

### Added to **TradeProposal** table:
| Field | Type | Purpose |
|-------|------|---------|
| fairness_assessment | Enum | initiator-favored / responder-favored / balanced / insufficient-data |
| fairness_reasoning | Text | Explanation (e.g., "Initiator's item valued 20% higher") |

**Purpose:** AI compares ValueReference data for both items to determine which party gives up more value. Advisory only — users can accept any trade. Transparency and scam prevention.

---

## Correction #3: Transaction Milestone Tracking

**Problem:** No entity for tracking discrete states (payment → shipping → receipt) in trade/commission lifecycle.

**Impact:**
- No visibility into transaction progress
- Disputes more likely without timestamped milestones
- Parties cannot confirm receipt/completion

**Solution:** Added **TransactionMilestone** table

| Field | Type | Purpose |
|-------|------|---------|
| milestone_id | UUID | Primary key |
| transaction_type | Enum | trade / commission |
| linked_trade_id | UUID | References TradeProposal (if trade) |
| linked_commission_id | UUID | References CommissionRequest (if commission) |
| milestone_type | Enum | payment-sent / payment-received / item-shipped / item-received / work-started / work-completed |
| milestone_status | Enum | pending / confirmed |
| confirmed_by_user_id | UUID | User who confirmed this milestone |
| evidence_photo_url | String(500) | Optional proof (shipping label, completed work) |
| notes | Text | Optional notes |
| created_at | Timestamp | Milestone creation |
| confirmed_at | Timestamp | Milestone confirmation |

**Business Rule:** 
- Milestones created when trade/commission status → "accepted" or "agreed"
- Users confirm milestones (seller marks "shipped", buyer marks "received")
- Transaction only moves to "completed" when all required milestones confirmed

**Milestone Flow Examples:**
- **Trade:** payment-sent → payment-received → item-shipped → item-received
- **Commission:** payment-sent → work-started → work-completed → item-shipped → item-received

---

## Correction #4: Chat Message Storage Table

**Problem:** ChatThread correctly excludes content from AI input, but no backing table exists to actually store and display messages.

**Impact:**
- App cannot display chat history to users
- Messages have nowhere to be stored

**Solution:** Added **ChatMessage** table

| Field | Type | Purpose |
|-------|------|---------|
| message_id | UUID | Primary key |
| thread_id | UUID | References ChatThread |
| sender_user_id | UUID | References User (who sent) |
| message_text | Text | Message content |
| created_at | Timestamp | When sent |

**Architectural Separation:**
- **ChatThread** (metadata only): thread existence, participants, status, transaction link
- **ChatMessage** (content): actual messages, stored for display but NEVER used as AI input

**Business Rule:** Messages stored and displayed, but architecturally isolated from AI pipelines. Only StructuredOffer data feeds AI pricing/fairness.

---

## Correction #5: Granular Skill Gap Tracking

**Problem:** ProjectReadiness.skill_gap_flag is Boolean (true/false). Too coarse — doesn't specify which techniques or components exceed user skill level.

**Impact:**
- User sees "skill gap exists" but not what specifically is beyond them
- Cannot make informed decisions about which tasks to learn vs. commission

**Solution:** Changed to **skill_gap_details** JSON Array

**Old Schema:**
```
skill_gap_flag | Boolean | True if project difficulty > user skill level
```

**New Schema:**
```
skill_gap_details | JSON Array | List of {technique, component_id, required_skill_level}
```

**Example Data:**
```json
[
  {
    "technique": "foam-sculpting",
    "component_id": "abc-123",
    "component_name": "Helmet",
    "required_skill_level": "advanced",
    "user_skill_level": "intermediate"
  },
  {
    "technique": "airbrushing",
    "component_id": "def-456",
    "component_name": "Armor Chest Plate",
    "required_skill_level": "expert",
    "user_skill_level": "intermediate"
  }
]
```

**UI Impact:** Can now display: "This project requires advanced foam-sculpting for the helmet component and expert airbrushing for the armor chest plate. Your stated skill level is intermediate. Consider commissioning these components or taking a workshop."

---

## Correction #6: Pre-Confirmation Event Intake

**Problem:** No entities for (a) vendor/participant applications before they become confirmed GuestLogistics records, or (b) aggregate opt-in readiness data from cosplayers attending an event.

**Impact:**
- No workflow for managing applications before approval
- Organizers cannot see aggregate preparedness of attendees
- No data to inform marketplace opportunities or contest tiers based on actual attendee plans

**Solution:** Added two entities

### **EventParticipantApplication** (Pre-Confirmation Intake)

| Field | Type | Purpose |
|-------|------|---------|
| application_id | UUID | Primary key |
| event_id | UUID | References Event |
| applicant_type | Enum | vendor / guest / sponsor / performer |
| applicant_name | String(200) | Name or business name |
| applicant_contact_email | String(255) | Contact email |
| applicant_contact_phone | String(50) | Contact phone |
| application_details | Text | What they want to do at the event |
| application_status | Enum | pending / approved / rejected |
| reviewed_by_organizer_id | UUID | Organizer who reviewed |
| review_notes | Text | Organizer's notes |
| submitted_at | Timestamp | Application submission |
| reviewed_at | Timestamp | Application review |

**Purpose:** Captures applications before they become GuestLogistics. Organizer reviews, approves/rejects, then converts approved to GuestLogistics entry.

**Audit Trail Enhancement:** GuestLogistics.source_application_id (nullable) added to preserve which application generated each logistics record.

### **EventReadinessAggregate** (Cosplayer Opt-In Data)

| Field | Type | Purpose |
|-------|------|---------|
| aggregate_id | UUID | Primary key |
| event_id | UUID | References Event (one aggregate per event) |
| total_cosplayers_opted_in | Integer | Count of opted-in cosplayers |
| avg_readiness_score | Float | Average ProjectReadiness score |
| common_missing_components | JSON Array | [{component_type, count}] — most missing items |
| skill_distribution | JSON Object | {beginner: X, intermediate: Y, advanced: Z, expert: W} |
| character_popularity | JSON Array | [{character_id, variant_id, count}] — popular builds |
| last_calculated | Timestamp | Calculation timestamp |

**Purpose:** 
- Organizers see how prepared attendees are (aggregate readiness)
- Identify common missing components (marketplace opportunity: "80% of attendees need white wigs")
- Skill distribution informs contest tiers
- Character popularity informs photo-op planning

### **Implementation Fix: Project Entity Enhancement**

To enable the opt-in mechanism, added two fields to **Project**:

| Field | Type | Purpose |
|-------|------|---------|
| linked_event_id | UUID (nullable) | References Event — which event this project is built for |
| opted_in_readiness_sharing | Boolean | Default false; if true + linked_event_id set, readiness data feeds EventReadinessAggregate |

**Query for Aggregation:**
```sql
SELECT * FROM Project 
WHERE linked_event_id = <event_id> 
AND opted_in_readiness_sharing = true
```

**Business Rule:** 
- Cosplayers opt in via UI: "Building this for an event?" → select event → toggle "Share my readiness data"
- Both linked_event_id AND opted_in_readiness_sharing must be set for inclusion in aggregate
- Only aggregates shown to organizers — individual identities NOT revealed
- Opt-in can be revoked anytime (set opted_in_readiness_sharing = false)
- Recalculated daily (for events <30 days out) or weekly (for events >30 days out)

---

## Correction #7: Candidate Variant Provenance

**Problem:** Variant entity distinguishes "confirmed" vs. "candidate" status but doesn't track:
- Whether candidate was AI-flagged (from unmatched defining-feature items) or user-submitted
- Who/what confirmed a candidate into confirmed status

**Impact:**
- Cannot distinguish AI-discovered variants from user-created ones
- No audit trail for who approved a candidate variant
- Cannot reward users who successfully submit confirmed variants (gamification lost)

**Solution:** Enhanced **Variant** table with provenance fields

### Added Fields:

| Field | Type | Purpose |
|-------|------|---------|
| candidate_source | Enum | ai-flagged / user-submitted (null if confirmed from start) |
| confirmed_by_user_id | UUID | References User (who confirmed this candidate) |
| confirmed_at | Timestamp | When candidate was confirmed |

**Updated created_by_user_id:**
- If user-submitted: references the submitting user
- If ai-flagged: references system user (special UUID for AI-generated content)

### Status Lifecycle:

1. **AI-Flagged Candidate:**
   - AI detects unmatched defining-feature item (e.g., unique wig no variant uses)
   - Creates Variant: status=candidate, candidate_source=ai-flagged, created_by_user_id=system

2. **User-Submitted Candidate:**
   - User creates new variant (character exists but variant is new)
   - Creates Variant: status=candidate, candidate_source=user-submitted, created_by_user_id=<user>

3. **Confirmation:**
   - Holder/community confirms candidate (mechanism TBD Phase 1: Holder review, upvote threshold, etc.)
   - Updates: status=confirmed, confirmed_by_user_id=<confirming user>, confirmed_at=<timestamp>

4. **Born Confirmed (No Candidate Stage):**
   - Canon variants added by Holder at system setup
   - Fields: status=confirmed, candidate_source=null, confirmed_by_user_id=null, confirmed_at=null

**Business Rules:**
- AI-flagged candidates shown in UI as "AI-Discovered Variant (Unconfirmed)"
- User-submitted candidates shown as "Community Variant (Pending Review)"
- Confirmed variants show confirmation badge + confirming user (if applicable)

---

## Validation Checklist

All seven corrections have been applied to the schema with implementation gaps closed:

- [x] **Correction #1:** AttireUsageHistory table added
- [x] **Correction #2:** price_outlier (Listing) and fairness_assessment + fairness_reasoning (TradeProposal) fields added
- [x] **Correction #3:** TransactionMilestone entity added
- [x] **Correction #4:** ChatMessage table added
- [x] **Correction #5:** ProjectReadiness.skill_gap_flag → skill_gap_details JSON Array
- [x] **Correction #6:** EventParticipantApplication and EventReadinessAggregate entities added
  - [x] **Fix Applied:** Project.linked_event_id + Project.opted_in_readiness_sharing fields added to enable opt-in mechanism
  - [x] **Minor Enhancement:** GuestLogistics.source_application_id added for audit trail
- [x] **Correction #7:** Variant enhanced with candidate_source, confirmed_by_user_id, confirmed_at fields

---

## Entity Count Summary

**Before Corrections (v0.1):** 25 entities  
**After Corrections (v0.2):** 30 entities

**New Entities Added:**
1. AttireUsageHistory
2. TransactionMilestone
3. ChatMessage
4. EventParticipantApplication
5. EventReadinessAggregate

---

## Relationship Updates

New relationships added across corrections:

- OwnedAttire → AttireUsageHistory (one-to-many)
- Project → AttireUsageHistory (one-to-many)
- Variant → AttireUsageHistory (one-to-many)
- TradeProposal → TransactionMilestone (one-to-many)
- CommissionRequest → TransactionMilestone (one-to-many)
- ChatThread → ChatMessage (one-to-many)
- Event → EventParticipantApplication (one-to-many)
- Event → EventReadinessAggregate (one-to-one)
- **Project → Event (many-to-one, nullable) — enables opt-in aggregation**
- **GuestLogistics → EventParticipantApplication (many-to-one, nullable) — audit trail**
- Variant → User (confirmed_by relationship)

---

## Schema Lock Status

**Schema Status:** ✅ LOCKED FOR PHASE 1

All gaps identified in the concept spec have been addressed. The schema is now ready for:
- Backend API design
- Database implementation
- UI prototyping (referencing these exact entities/fields)
- AI model scoping (with clear delineation of what data feeds AI vs. what is isolated)

No further schema changes should be made without explicit approval, as this is the foundation contract between all Phase 1 workstreams.

---

**Document End**
