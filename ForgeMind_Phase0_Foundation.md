# ForgeMind — Phase 0: Foundation and Design Specification

**Version:** 0.2.1 Schema Corrected + Implementation Gaps Closed  
**Date:** September 15, 2026  
**Purpose:** Lock data schema and design system for all subsequent phases

**Changelog (v0.2.1):**
- Fixed Correction #6 implementation gap: Added Project.linked_event_id + opted_in_readiness_sharing to enable EventReadinessAggregate
- Enhanced GuestLogistics with source_application_id for audit trail
- All seven corrections now fully implementable with no schema gaps

**Changelog (v0.2):**
1. Added AttireUsageHistory table for permanent item usage tracking across projects
2. Added fairness field to TradeProposal and price_outlier field to Listing
3. Added TransactionMilestone entity for tracking payment → shipping → receipt states
4. Added ChatMessage table to store actual chat content (separate from AI input)
5. Changed ProjectReadiness.skill_gap_flag from Boolean to skill_gap_details JSON Array
6. Added EventParticipantApplication and EventReadinessAggregate entities for pre-confirmation intake
7. Enhanced Variant with candidate_source and confirmed_by fields for provenance tracking

---

## TASK 1 — DATA SCHEMAS

### A. Identity & Account

#### **User**
| Field Name | Data Type | Required | Source | Notes |
|------------|-----------|----------|--------|-------|
| user_id | UUID | Yes | System-generated | Primary key |
| email | String(255) | Yes | User input | Unique, verified |
| password_hash | String(255) | Yes | System-generated | Hashed + salted |
| display_name | String(100) | Yes | User input | Public display name |
| is_cosplayer | Boolean | Yes | User input | Can be both cosplayer & organizer |
| is_organizer | Boolean | Yes | User input | Can be both cosplayer & organizer |
| is_holder_verified | Boolean | Yes | System-set | Default false, set by Holder |
| verification_status | Enum | Yes | System-set | pending / verified / rejected / revoked |
| base_body_selection | Enum | Yes | User input | male / female |
| body_size_slider | Float | Yes | User input | 0.0–1.0, continuous, self-set, revisable |
| profile_photo_url | String(500) | No | User input | Optional profile image |
| created_at | Timestamp | Yes | System-logged | Account creation |
| updated_at | Timestamp | Yes | System-logged | Last modification |

**Relationships:**
- One user → many owned-attire records
- One user → many projects
- One user → many marketplace listings
- One user → one or zero holder verification records
- One user → many events (if organizer)

---

#### **HolderVerificationRecord**
| Field Name | Data Type | Required | Source | Notes |
|------------|-----------|----------|--------|-------|
| verification_id | UUID | Yes | System-generated | Primary key |
| user_id | UUID | Yes | References User | Foreign key |
| submitted_id_proof_url | String(500) | Yes | User input | Photo of ID document |
| registered_name | String(200) | Yes | User input | Legal/official name on ID |
| recent_photo_url | String(500) | Yes | User input | Selfie for verification |
| verification_status | Enum | Yes | System-set | pending / approved / rejected |
| submission_timestamp | Timestamp | Yes | System-logged | When user submitted |
| reviewed_by_holder_id | UUID | No | References User | Holder who reviewed (null if pending) |
| review_timestamp | Timestamp | No | System-logged | When Holder completed review |
| rejection_reason | Text | No | Holder input | If rejected, reason provided |
| notes | Text | No | Holder input | Internal Holder notes |

**Relationships:**
- Many verification records → one user (for re-submission/appeal cases)
- One verification record → one Holder reviewer (User with Holder role)

---

### B. Character/Material Reference (Shared, Community-Wide)

#### **Character**
| Field Name | Data Type | Required | Source | Notes |
|------------|-----------|----------|--------|-------|
| character_id | UUID | Yes | System-generated | Primary key |
| character_name | String(200) | Yes | User input / AI-derived | E.g., "Gojo Satoru" |
| source_media | String(200) | Yes | User input / AI-derived | E.g., "Jujutsu Kaisen" |
| media_type | Enum | Yes | User input / AI-derived | anime / manga / game / movie / original / other |
| description | Text | No | User input / AI-derived | Brief character description |
| reference_image_url | String(500) | No | User input | Official or representative image |
| created_by_user_id | UUID | Yes | References User | User who first added this character |
| created_at | Timestamp | Yes | System-logged | When character was added |
| is_confirmed | Boolean | Yes | System-set | Community/Holder confirmed vs. candidate |

**Relationships:**
- One character → many variants

---

#### **Variant**
| Field Name | Data Type | Required | Source | Notes |
|------------|-----------|----------|--------|-------|
| variant_id | UUID | Yes | System-generated | Primary key |
| character_id | UUID | Yes | References Character | Foreign key |
| variant_name | String(200) | Yes | User input | E.g., "Season 2 Uniform", "Beach Episode" |
| origin_tag | Enum | Yes | User input | canon / fan-art-inspired / user-original |
| origin_description | Text | No | User input | Details about inspiration/source |
| build_difficulty_rating | Integer | No | AI-derived | 1–5 scale (draft assumption: 1=beginner, 5=expert) |
| reference_image_urls | JSON Array | No | User input | Array of image URLs for this variant |
| status | Enum | Yes | System-set | confirmed / candidate |
| candidate_source | Enum | No | System-set | ai-flagged / user-submitted (null if confirmed from start) |
| confirmed_by_user_id | UUID | No | References User | Who confirmed this candidate into confirmed status (null if candidate or never was candidate) |
| confirmed_at | Timestamp | No | System-logged | When candidate was confirmed (null if candidate or never was candidate) |
| created_by_user_id | UUID | Yes | References User | User who created this variant (if user-submitted) or system if AI-flagged |
| created_at | Timestamp | Yes | System-logged | When variant was added |
| updated_at | Timestamp | Yes | System-logged | Last modification |

**Relationships:**
- Many variants → one character
- One variant → many components (via VariantComponent junction)

**Business Rule (Correction #7):** Candidate variants are created either by AI (from unmatched-but-defining-feature items) or by users. The candidate_source field distinguishes the two. Once a candidate is confirmed (by Holder, community vote, or other mechanism TBD in Phase 1), status changes to "confirmed", confirmed_by_user_id is set, and confirmed_at is recorded.

---

#### **Component**
| Field Name | Data Type | Required | Source | Notes |
|------------|-----------|----------|--------|-------|
| component_id | UUID | Yes | System-generated | Primary key |
| component_type | Enum | Yes | System-set | wig / top / bottom / shoes / accessory / armor / weapon / prop / makeup / other |
| component_name | String(200) | Yes | User input / AI-derived | E.g., "Infinity Blindfold", "White Hair Wig" |
| description | Text | No | User input / AI-derived | Details about this component |
| created_at | Timestamp | Yes | System-logged | When component was added |

**Relationships:**
- Many components → many variants (via VariantComponent junction)

---

#### **VariantComponent** (Junction Table)
| Field Name | Data Type | Required | Source | Notes |
|------------|-----------|----------|--------|-------|
| variant_component_id | UUID | Yes | System-generated | Primary key |
| variant_id | UUID | Yes | References Variant | Foreign key |
| component_id | UUID | Yes | References Component | Foreign key |
| is_defining_feature | Boolean | Yes | User input / AI-derived | E.g., the wig that anchors the variant |
| typical_materials | JSON Array | No | AI-derived | Array of material names/types |
| color_requirements | String(100) | No | User input / AI-derived | E.g., "white", "silver", "gradient blue" |
| notes | Text | No | User input | Additional details for this component in this variant |

**Relationships:**
- Links variant ↔ component with metadata

---

### C. Owned-Attire / Inventory

#### **OwnedAttire**
| Field Name | Data Type | Required | Source | Notes |
|------------|-----------|----------|--------|-------|
| attire_id | UUID | Yes | System-generated | Primary key |
| user_id | UUID | Yes | References User | Foreign key |
| entry_method | Enum | Yes | System-logged | photo / text / voice |
| entry_language | Enum | No | System-logged | english / taglish (if voice/text) |
| original_input_text | Text | No | User input | If text/voice, store transcription |
| photo_urls | JSON Array | No | User input | Array of photo URLs |
| auto_categorized_type | Enum | Yes | AI-derived | wig / clothing / footwear / accessory / armor / weapon / prop / fabric / material / other |
| auto_categorized_color | String(100) | No | AI-derived | Dominant color(s) |
| auto_categorized_style | String(200) | No | AI-derived | E.g., "gothic", "modern", "fantasy" |
| flexibility_tag | Enum | Yes | User input | restyle-willing / dye-willing / as-is-only |
| condition_rating | Integer | Yes | User input | 1–5 scale (1=poor, 5=new) |
| condition_photo_history | JSON Array | No | User input | Array of {timestamp, photo_url, condition_rating} |
| availability_status | Enum | Yes | System-set | free / committed |
| committed_to_project_id | UUID | No | References Project | Foreign key if committed |
| acquired_date | Date | No | User input | When item was acquired |
| acquisition_cost | Decimal(10,2) | No | User input | Original cost (optional) |
| notes | Text | No | User input | User's notes about this item |
| created_at | Timestamp | Yes | System-logged | When logged |
| updated_at | Timestamp | Yes | System-logged | Last modification |

**Relationships:**
- Many attire items → one user
- One attire item → zero or one project (if committed)
- One attire item → many match results (when AI suggests matches)
- One attire item → many usage history records (permanent log of actual use)

---

#### **AttireUsageHistory** (Correction #1)
| Field Name | Data Type | Required | Source | Notes |
|------------|-----------|----------|--------|-------|
| usage_id | UUID | Yes | System-generated | Primary key |
| attire_id | UUID | Yes | References OwnedAttire | Foreign key |
| project_id | UUID | Yes | References Project | Foreign key |
| variant_id | UUID | Yes | References Variant | Foreign key — which variant was this item used for |
| used_date | Date | Yes | System-logged | When project was completed or item was confirmed as used |
| created_at | Timestamp | Yes | System-logged | When usage record was created |

**Relationships:**
- Many usage records → one attire item
- Many usage records → one project
- Many usage records → one variant

**Purpose:** Permanently logs every project an item was actually used on. This enables:
1. Match-confidence to rise as an item is reused across multiple variants (e.g., a black wig used successfully on 3 different characters increases confidence for future black-wig-requiring variants)
2. Browsable build history showing what was actually worn, not just what was committed
3. Feedback loop for AI: items that work across multiple variants become "flexible/proven" signals

**Business Rule:** This record is created when a project status changes to "completed" for all items that were committed to that project at completion time. Uncommitted items during completion are not logged.

---

#### **DefaultCasualAsset** (System-Owned Reference)
| Field Name | Data Type | Required | Source | Notes |
|------------|-----------|----------|--------|-------|
| asset_id | UUID | Yes | System-generated | Primary key |
| component_type | Enum | Yes | System-set | Same enum as Component.component_type |
| asset_name | String(200) | Yes | System-set | E.g., "Default Casual Shirt" |
| description | Text | No | System-set | "Fills gaps when no owned item matches" |
| preview_image_url | String(500) | Yes | System-set | 3D model texture/image |
| gender_variant | Enum | Yes | System-set | male / female / unisex |

**Relationships:**
- Referenced by 3D preview system when no owned-attire matches a component

---

### D. Project

#### **Project**
| Field Name | Data Type | Required | Source | Notes |
|------------|-----------|----------|--------|-------|
| project_id | UUID | Yes | System-generated | Primary key |
| user_id | UUID | Yes | References User | Foreign key |
| character_id | UUID | Yes | References Character | Foreign key |
| variant_id | UUID | Yes | References Variant | Foreign key |
| project_name | String(200) | Yes | User input | User-given project name |
| stated_budget | Decimal(10,2) | No | User input | Total budget |
| stated_skill_level | Enum | Yes | User input | beginner / intermediate / advanced / expert |
| start_date | Date | Yes | User input | When user plans to start |
| target_completion_date | Date | No | User input | Desired completion date |
| linked_event_id | UUID | No | References Event | Foreign key (Correction #6 — enables opt-in to event readiness aggregation) |
| opted_in_readiness_sharing | Boolean | Yes | User input | Default false; if true and linked_event_id set, this project's readiness data feeds EventReadinessAggregate |
| status | Enum | Yes | System-set | planning / in-progress / completed / abandoned |
| created_at | Timestamp | Yes | System-logged | Project creation |
| updated_at | Timestamp | Yes | System-logged | Last modification |

**Relationships:**
- Many projects → one user
- One project → one character
- One project → one variant
- One project → zero or one event (if building for specific event)
- One project → many tasks
- One project → many owned-attire items (committed items)
- One project → one readiness computation (calculated field)

**Business Rule (Correction #6 Fix):** When user creates/edits project, they can optionally link to an event ("Are you building this for an event?") and opt in to share readiness data. If opted_in_readiness_sharing=true AND linked_event_id is set, this project's ProjectReadiness data feeds into EventReadinessAggregate for that event. Opt-in can be revoked anytime (set flag to false).

---

#### **Task**
| Field Name | Data Type | Required | Source | Notes |
|------------|-----------|----------|--------|-------|
| task_id | UUID | Yes | System-generated | Primary key |
| project_id | UUID | Yes | References Project | Foreign key |
| task_description | Text | Yes | User input / AI-derived | What needs to be done |
| task_order | Integer | Yes | User input / AI-derived | Sequence within project |
| difficulty_rating | Integer | No | AI-derived | 1–5 scale |
| technique_tags | JSON Array | No | AI-derived | Array of technique names (e.g., ["sewing", "foam-crafting"]) |
| estimated_time_hours | Decimal(5,2) | No | AI-derived | AI's time estimate |
| actual_completion_date | Date | No | User input | When user marked complete |
| actual_time_spent_hours | Decimal(5,2) | No | User input | Actual time logged |
| status | Enum | Yes | System-set | pending / in-progress / completed / skipped |
| created_at | Timestamp | Yes | System-logged | Task creation |
| updated_at | Timestamp | Yes | System-logged | Last modification |

**Relationships:**
- Many tasks → one project

**Note:** Actual completion date and time spent overwrite AI estimates and feed back into future AI suggestions.

---

#### **ProjectReadiness** (Computed Field, Not Static Table)
| Field Name | Data Type | Source | Notes |
|------------|-----------|--------|-------|
| project_id | UUID | References Project | Foreign key |
| readiness_score | Float | AI-derived | 0.0–1.0, recalculated on demand |
| missing_components | JSON Array | AI-derived | List of component_ids not matched |
| matched_components | JSON Array | AI-derived | List of {component_id, attire_id, match_quality} |
| budget_utilization | Decimal(5,2) | AI-derived | Percentage of budget allocated/spent |
| skill_gap_details | JSON Array | AI-derived | List of {technique, component_id, required_skill_level} that exceed user's stated skill level (Correction #5) |
| calculation_timestamp | Timestamp | System-logged | When this was last computed |

**Implementation Note:** This is recalculated whenever project details, owned-attire, or tasks change, not stored as a static record.

**Correction #5:** Changed from Boolean skill_gap_flag to skill_gap_details JSON Array. Each entry specifies which technique or component exceeds the user's skill level, allowing granular display (e.g., "This project requires advanced foam-sculpting for the helmet component, but your stated skill level is intermediate").

---

### E. Marketplace

#### **PermittedCategory** (Governance Reference)
| Field Name | Data Type | Required | Source | Notes |
|------------|-----------|----------|--------|-------|
| category_id | UUID | Yes | System-generated | Primary key |
| category_name | String(100) | Yes | Holder input | E.g., "Cosplay Costumes" |
| description | Text | Yes | Holder input | What belongs in this category |
| examples | JSON Array | Yes | Holder input | 2–3 example item types |
| edge_case_notes | Text | No | Holder input | Clarifications for screener training |
| is_active | Boolean | Yes | System-set | Can be deactivated for refinement |
| created_at | Timestamp | Yes | System-logged | When category was added |
| updated_at | Timestamp | Yes | System-logged | Last modification |

**Relationships:**
- Referenced by Listing for category validation

---

#### **Listing**
| Field Name | Data Type | Required | Source | Notes |
|------------|-----------|----------|--------|-------|
| listing_id | UUID | Yes | System-generated | Primary key |
| seller_user_id | UUID | Yes | References User | Must be Holder-verified |
| item_title | String(200) | Yes | User input | Listing title |
| item_description | Text | Yes | User input | Full description |
| category_id | UUID | Yes | References PermittedCategory | Foreign key |
| price | Decimal(10,2) | Yes | User input | Asking price |
| price_outlier | Enum | No | AI-derived | above-typical / below-typical / within-range / insufficient-data (Correction #2) |
| condition_rating | Integer | Yes | User input | 1–5 scale |
| photo_urls | JSON Array | Yes | User input | Array of item photo URLs |
| screening_result | Enum | Yes | AI-derived | pass / blocked |
| screening_reason | Text | No | AI-derived | If blocked, explanation |
| listing_status | Enum | Yes | System-set | draft / active / sold / removed |
| created_at | Timestamp | Yes | System-logged | Listing creation |
| published_at | Timestamp | No | System-logged | When screening passed and published |
| updated_at | Timestamp | Yes | System-logged | Last modification |

**Relationships:**
- Many listings → one seller (User)
- Many listings → one category
- One listing → many structured offers
- One listing → zero or one active chat thread

**Business Rule:** Screening auto-blocks if category check fails (only exception to "AI as suggestion" rule).

**Correction #2 (price_outlier):** AI compares listing price against ValueReference for the item's category. Flags as above-typical (overpriced), below-typical (underpriced, possible scam or urgent sale), within-range (fair), or insufficient-data (no reference data available). This is advisory only — listing is not blocked based on price.

---

#### **TradeProposal**
| Field Name | Data Type | Required | Source | Notes |
|------------|-----------|----------|--------|-------|
| trade_id | UUID | Yes | System-generated | Primary key |
| initiator_user_id | UUID | Yes | References User | User proposing trade |
| responder_user_id | UUID | Yes | References User | User receiving proposal |
| initiator_listing_id | UUID | No | References Listing | Item offered by initiator (optional if commission) |
| responder_listing_id | UUID | No | References Listing | Item requested from responder |
| proposed_terms | Text | Yes | User input | Description of trade terms |
| fairness_assessment | Enum | No | AI-derived | initiator-favored / responder-favored / balanced / insufficient-data (Correction #2) |
| fairness_reasoning | Text | No | AI-derived | Explanation of fairness assessment (e.g., "Initiator's item valued 20% higher") |
| status | Enum | Yes | System-set | proposed / accepted / rejected / completed / cancelled |
| created_at | Timestamp | Yes | System-logged | Proposal creation |
| updated_at | Timestamp | Yes | System-logged | Last modification |

**Relationships:**
- One trade → two users (initiator, responder)
- One trade → zero to two listings
- One trade → many structured offers
- One trade → zero or one active chat thread
- One trade → many transaction milestones (once status = accepted)

**Correction #2 (fairness_assessment):** AI compares the ValueReference data for both items (if listings exist) to determine which party gives up more value. This is advisory only — users can accept any trade regardless of fairness flag. Purpose: transparency and scam prevention (e.g., "This trade heavily favors the other party — are you sure?").

---

#### **CommissionRequest**
| Field Name | Data Type | Required | Source | Notes |
|------------|-----------|----------|--------|-------|
| commission_id | UUID | Yes | System-generated | Primary key |
| buyer_user_id | UUID | Yes | References User | User requesting commission |
| crafter_user_id | UUID | Yes | References User | User being asked to craft |
| commission_scope | Text | Yes | User input | What buyer is requesting |
| reference_images | JSON Array | No | User input | Array of reference image URLs |
| ai_suggested_price | Decimal(10,2) | No | AI-derived | AI's suggested price (advisory) |
| ai_suggested_timeline_days | Integer | No | AI-derived | AI's suggested timeline (advisory) |
| agreed_price | Decimal(10,2) | No | User input | Final negotiated price |
| agreed_timeline_days | Integer | No | User input | Final negotiated timeline |
| status | Enum | Yes | System-set | proposed / negotiating / agreed / in-progress / completed / cancelled |
| created_at | Timestamp | Yes | System-logged | Request creation |
| updated_at | Timestamp | Yes | System-logged | Last modification |

**Relationships:**
- One commission → two users (buyer, crafter)
- One commission → many structured offers
- One commission → zero or one active chat thread
- One commission → many transaction milestones (once status = agreed)

**Business Rule:** Agreed values overwrite AI suggestions and feed back into future AI pricing/timeline models.

---

#### **StructuredOffer**
| Field Name | Data Type | Required | Source | Notes |
|------------|-----------|----------|--------|-------|
| offer_id | UUID | Yes | System-generated | Primary key |
| transaction_type | Enum | Yes | System-set | listing / trade / commission |
| linked_listing_id | UUID | No | References Listing | If offer is for a listing |
| linked_trade_id | UUID | No | References TradeProposal | If offer is for a trade |
| linked_commission_id | UUID | No | References CommissionRequest | If offer is for a commission |
| offerer_user_id | UUID | Yes | References User | Who made the offer |
| offered_price | Decimal(10,2) | No | User input | Price offered (if applicable) |
| offered_timeline_days | Integer | No | User input | Timeline offered (if commission) |
| offer_notes | Text | No | User input | Additional offer details |
| status | Enum | Yes | System-set | pending / accepted / rejected / expired |
| created_at | Timestamp | Yes | System-logged | Offer creation |
| updated_at | Timestamp | Yes | System-logged | Last modification |

**Relationships:**
- Many offers → one listing/trade/commission (one must be non-null)
- Many offers → one offerer (User)

**Note:** Only structured offers (not chat content) feed AI pricing/fairness computation.

---

#### **TransactionMilestone** (Correction #3)
| Field Name | Data Type | Required | Source | Notes |
|------------|-----------|----------|--------|-------|
| milestone_id | UUID | Yes | System-generated | Primary key |
| transaction_type | Enum | Yes | System-set | trade / commission (listings don't need milestones) |
| linked_trade_id | UUID | No | References TradeProposal | Foreign key if trade |
| linked_commission_id | UUID | No | References CommissionRequest | Foreign key if commission |
| milestone_type | Enum | Yes | System-set | payment-sent / payment-received / item-shipped / item-received / work-started / work-completed |
| milestone_status | Enum | Yes | System-set | pending / confirmed |
| confirmed_by_user_id | UUID | No | References User | User who confirmed this milestone (e.g., buyer confirms receipt) |
| evidence_photo_url | String(500) | No | User input | Optional photo proof (e.g., shipping label, completed work) |
| notes | Text | No | User input | Optional notes about this milestone |
| created_at | Timestamp | Yes | System-logged | When milestone was created |
| confirmed_at | Timestamp | No | System-logged | When milestone was confirmed |

**Relationships:**
- Many milestones → one trade OR one commission (exactly one must be non-null)
- Many milestones → one confirming user

**Purpose:** Tracks discrete states in trade/commission lifecycle (payment → shipping → receipt for trades; payment → work-started → work-completed for commissions). Both parties can see progress. Prevents disputes by creating timestamped record of each step.

**Business Rule:** Milestones are created when a trade/commission status changes to "accepted" or "agreed". Users mark milestones as confirmed (e.g., seller marks "item-shipped", buyer marks "item-received"). Transaction only moves to "completed" when all required milestones are confirmed.

---

#### **ChatThread**
| Field Name | Data Type | Required | Source | Notes |
|------------|-----------|----------|--------|-------|
| thread_id | UUID | Yes | System-generated | Primary key |
| transaction_type | Enum | Yes | System-set | listing / trade / commission |
| linked_listing_id | UUID | No | References Listing | Scoped to one listing |
| linked_trade_id | UUID | No | References TradeProposal | Scoped to one trade |
| linked_commission_id | UUID | No | References CommissionRequest | Scoped to one commission |
| participant_1_user_id | UUID | Yes | References User | First party (both Holder-verified) |
| participant_2_user_id | UUID | Yes | References User | Second party (both Holder-verified) |
| thread_status | Enum | Yes | System-set | active / closed |
| created_at | Timestamp | Yes | System-logged | Thread opened |
| closed_at | Timestamp | No | System-logged | Thread closed (on completion/cancellation) |

**Relationships:**
- One thread → one listing/trade/commission (exactly one must be non-null)
- One thread → two users (both Holder-verified)
- One thread → many chat messages (stored in ChatMessage table)

**Business Rule:** Chat content is never read or used as AI input. Only metadata (thread existence, closure) is stored here.

---

#### **ChatMessage** (Correction #4)
| Field Name | Data Type | Required | Source | Notes |
|------------|-----------|----------|--------|-------|
| message_id | UUID | Yes | System-generated | Primary key |
| thread_id | UUID | Yes | References ChatThread | Foreign key |
| sender_user_id | UUID | Yes | References User | Who sent the message |
| message_text | Text | Yes | User input | Message content |
| created_at | Timestamp | Yes | System-logged | When message was sent |

**Relationships:**
- Many messages → one thread
- Many messages → one sender (User)

**Purpose:** Stores actual chat messages for display in the UI. This table is separate from ChatThread (which holds only metadata) to make it architecturally clear that message content is never fed to AI.

**Business Rule:** Messages are stored, displayed, and retained for user reference, but are NEVER used as input to any AI model (matching, pricing, fairness, forecasting, etc.). Only StructuredOffer data feeds AI pricing/fairness.

---

#### **ValueReference** (Aggregated Marketplace Data)
| Field Name | Data Type | Required | Source | Notes |
|------------|-----------|----------|--------|-------|
| value_reference_id | UUID | Yes | System-generated | Primary key |
| item_category | String(200) | Yes | AI-derived | E.g., "Wigs – Long White" |
| material_category | String(200) | No | AI-derived | E.g., "EVA Foam 10mm" |
| typical_price_min | Decimal(10,2) | Yes | AI-derived | Observed price floor |
| typical_price_max | Decimal(10,2) | Yes | AI-derived | Observed price ceiling |
| sample_count | Integer | Yes | AI-derived | How many transactions inform this |
| aggregation_window_start | Date | Yes | System-logged | Start of data window |
| aggregation_window_end | Date | Yes | System-logged | End of data window |
| last_updated | Timestamp | Yes | System-logged | When this was recalculated |

**Implementation Note (Draft Assumption):** Aggregation window = trailing 90 days of completed transactions. Recalculated weekly. Sample count must be ≥5 to publish a reference value, otherwise marked as "insufficient data."

**Relationships:**
- Derived from historical Listing/Trade/Commission agreed prices
- Referenced by AI for price suggestions and fairness flags

---

### F. Event / Organizer Side

#### **Event**
| Field Name | Data Type | Required | Source | Notes |
|------------|-----------|----------|--------|-------|
| event_id | UUID | Yes | System-generated | Primary key |
| organizer_user_id | UUID | Yes | References User | User with is_organizer=true |
| event_name | String(200) | Yes | User input | Event title |
| event_date | Date | Yes | User input | Organizer-confirmed date |
| venue_name | String(200) | Yes | User input | Venue name |
| venue_address | Text | Yes | User input | Full address |
| status | Enum | Yes | System-set | planning / confirmed / ongoing / completed / cancelled |
| created_at | Timestamp | Yes | System-logged | Event creation |
| updated_at | Timestamp | Yes | System-logged | Last modification |

**Relationships:**
- Many events → one organizer (User)
- One event → many guest/sponsor/performer logistics records
- One event → many participant applications (pre-confirmation intake)
- One event → one readiness aggregate (computed from cosplayer opt-ins)
- One event → many commitment-change logs
- One event → many contest history records

---

#### **EventParticipantApplication** (Correction #6 - Pre-Confirmation Intake)
| Field Name | Data Type | Required | Source | Notes |
|------------|-----------|----------|--------|-------|
| application_id | UUID | Yes | System-generated | Primary key |
| event_id | UUID | Yes | References Event | Foreign key |
| applicant_type | Enum | Yes | User input | vendor / guest / sponsor / performer |
| applicant_name | String(200) | Yes | User input | Name or business name |
| applicant_contact_email | String(255) | Yes | User input | Contact email |
| applicant_contact_phone | String(50) | No | User input | Contact phone |
| application_details | Text | Yes | User input | What they want to do at the event (sell, perform, sponsor, etc.) |
| application_status | Enum | Yes | System-set | pending / approved / rejected |
| reviewed_by_organizer_id | UUID | No | References User | Organizer who reviewed |
| review_notes | Text | No | User input | Organizer's notes on application |
| submitted_at | Timestamp | Yes | System-logged | When application was submitted |
| reviewed_at | Timestamp | No | System-logged | When application was reviewed |

**Relationships:**
- Many applications → one event
- Many applications → one reviewing organizer (if reviewed)

**Purpose:** Captures vendor/guest/sponsor/performer applications before they become confirmed GuestLogistics records. Organizer reviews applications, approves/rejects, then creates GuestLogistics entry for approved applicants.

**Business Rule:** Once application_status = approved, organizer can convert to GuestLogistics record (one-click "Create Logistics Entry" action in UI). Rejected applications are kept for audit trail.

---

#### **EventReadinessAggregate** (Correction #6 - Cosplayer Opt-In Data)
| Field Name | Data Type | Required | Source | Notes |
|------------|-----------|----------|--------|-------|
| aggregate_id | UUID | Yes | System-generated | Primary key |
| event_id | UUID | Yes | References Event | Foreign key (one aggregate per event) |
| total_cosplayers_opted_in | Integer | Yes | AI-derived | Count of cosplayers who opted in to share their readiness data |
| avg_readiness_score | Float | No | AI-derived | Average ProjectReadiness.readiness_score across opted-in cosplayers |
| common_missing_components | JSON Array | No | AI-derived | List of {component_type, count} — what components are most commonly missing |
| skill_distribution | JSON Object | No | AI-derived | {beginner: X, intermediate: Y, advanced: Z, expert: W} — skill levels of opted-in cosplayers |
| character_popularity | JSON Array | No | AI-derived | List of {character_id, variant_id, count} — most popular characters/variants being built for this event |
| last_calculated | Timestamp | Yes | System-logged | When this was last computed |

**Relationships:**
- One aggregate → one event

**Purpose:** Aggregates opt-in readiness data from cosplayers planning to attend this event. Organizers see: how prepared attendees are, what items are commonly missing (marketplace opportunity), skill distribution (informs contest tiers), popular characters (photo-op planning).

**Business Rule (Corrected):** Cosplayers opt in via Project.linked_event_id + Project.opted_in_readiness_sharing=true. Only projects where BOTH fields are set contribute to this aggregate. Individual identities are NOT shown to organizers — only aggregates. Query: `SELECT * FROM Project WHERE linked_event_id = <event_id> AND opted_in_readiness_sharing = true` gives the set to aggregate over.

**Draft Assumption:** Recalculated daily or when event date approaches (e.g., weekly for events >30 days out, daily for events <30 days out).

---

#### **GuestLogistics**
| Field Name | Data Type | Required | Source | Notes |
|------------|-----------|----------|--------|-------|
| logistics_id | UUID | Yes | System-generated | Primary key |
| event_id | UUID | Yes | References Event | Foreign key |
| source_application_id | UUID | No | References EventParticipantApplication | Nullable FK — audit trail of which application this came from (Correction #6 minor enhancement) |
| participant_type | Enum | Yes | User input | guest / sponsor / performer |
| participant_name | String(200) | Yes | User input | Name of guest/sponsor/performer |
| arrival_time | DateTime | No | User input | Expected arrival |
| plate_number | String(50) | No | User input | Vehicle plate for parking |
| entourage_size | Integer | No | User input | Number of people in party |
| stage_time_needs | Text | No | User input | Performance/stage requirements |
| parking_needs | Text | No | User input | Special parking requests |
| submission_deadline | Date | No | System-set | Deadline for submitting these details |
| field_completion_status | JSON Object | Yes | System-set | {arrival_time: true, plate_number: false, ...} |
| created_at | Timestamp | Yes | System-logged | Record creation |
| updated_at | Timestamp | Yes | System-logged | Last modification |

**Relationships:**
- Many logistics records → one event
- Many logistics records → zero or one source application (if created from EventParticipantApplication)

**Note:** field_completion_status tracks which fields are filled vs. missing per participant.

**Business Rule (Correction #6 Minor):** When organizer converts an approved EventParticipantApplication to GuestLogistics (via "Create Logistics Entry" UI action), source_application_id is set to preserve audit trail. If logistics record is created manually (not from application), source_application_id is null.

---

#### **CommitmentChangeLog**
| Field Name | Data Type | Required | Source | Notes |
|------------|-----------|----------|--------|-------|
| log_id | UUID | Yes | System-generated | Primary key |
| event_id | UUID | Yes | References Event | Foreign key |
| change_timestamp | Timestamp | Yes | System-logged | When change occurred |
| affected_departments | JSON Array | Yes | User input | Array of department names (e.g., ["Logistics", "Stage"]) |
| change_description | Text | Yes | User input | What changed |
| created_by_user_id | UUID | Yes | References User | Organizer who logged this |

**Relationships:**
- Many logs → one event

**Note:** Departments are freeform text (draft assumption) — could be standardized in later phase if needed.

---

#### **ContestHistory**
| Field Name | Data Type | Required | Source | Notes |
|------------|-----------|----------|--------|-------|
| contest_entry_id | UUID | Yes | System-generated | Primary key |
| cosplayer_user_id | UUID | Yes | References User | Cosplayer who competed |
| event_id | UUID | Yes | References Event | Event where contest occurred |
| contest_year | Integer | Yes | User input | Year of contest |
| placement | Integer | No | User input | 1st, 2nd, 3rd, etc. (null if no placement) |
| award_title | String(200) | No | User input | E.g., "Best Craftsmanship" |
| is_opt_in | Boolean | Yes | User input | Cosplayer opted in to share this |
| created_at | Timestamp | Yes | System-logged | Record creation |

**Relationships:**
- Many contest entries → one cosplayer (User)
- Many contest entries → one event

**Business Rule:** Only opt-in entries are visible to AI for contest-tier suggestions.

---

#### **GroupMeetup**
| Field Name | Data Type | Required | Source | Notes |
|------------|-----------|----------|--------|-------|
| meetup_id | UUID | Yes | System-generated | Primary key |
| event_id | UUID | No | References Event | Optional event association |
| meetup_name | String(200) | Yes | User input | E.g., "Genshin Impact Group Photo" |
| proposed_time | DateTime | No | AI-derived | AI-suggested time (advisory) |
| confirmed_time | DateTime | No | User input | Final agreed time |
| proposed_location | String(200) | No | AI-derived | AI-suggested location (advisory) |
| confirmed_location | String(200) | No | User input | Final agreed location |
| status | Enum | Yes | System-set | proposed / confirmed / completed / cancelled |
| created_at | Timestamp | Yes | System-logged | Meetup creation |
| updated_at | Timestamp | Yes | System-logged | Last modification |

**Relationships:**
- One meetup → zero or one event (optional)
- One meetup → many members (via MeetupMember junction)

---

#### **MeetupMember**
| Field Name | Data Type | Required | Source | Notes |
|------------|-----------|----------|--------|-------|
| member_id | UUID | Yes | System-generated | Primary key |
| meetup_id | UUID | Yes | References GroupMeetup | Foreign key |
| user_id | UUID | Yes | References User | Member's user account |
| individual_schedule_notes | Text | No | User input | Personal availability notes |
| priority_level | Enum | Yes | User input | must-attend / prefer-attend / flexible |
| rsvp_status | Enum | Yes | User input | pending / attending / declined |

**Relationships:**
- Many members → one meetup
- Many members → one user

---

## TASK 2 — UI SYSTEM AND SCREEN FLOW

### Design System Specification

#### **Color Palette (Draft)**

**Primary Colors:**
- Primary: #6B4CE6 (Purple — main brand, CTA buttons)
- Secondary: #FF6B9D (Pink — accents, highlights)
- Tertiary: #4ECDC4 (Teal — success states, marketplace)

**Neutral Colors:**
- Background Light: #FFFFFF
- Background Dark: #1A1A2E
- Surface: #F5F5F7
- Border: #E0E0E0
- Text Primary: #2C2C2C
- Text Secondary: #6B6B6B
- Text Disabled: #B0B0B0

**Semantic Colors:**
- Success: #4CAF50
- Warning: #FFC107
- Error: #F44336
- Info: #2196F3

**Match Rating Colors:**
- Exact Match: #4CAF50 (Green)
- Close Match: #FFC107 (Amber)
- Loose Match: #FF9800 (Orange)

---

#### **Typography Scale**

- **H1:** 32px / Bold / Used for page titles
- **H2:** 24px / Semibold / Used for section headers
- **H3:** 20px / Semibold / Used for card headers
- **Body Large:** 16px / Regular / Used for main content
- **Body:** 14px / Regular / Used for secondary content
- **Caption:** 12px / Regular / Used for labels, metadata
- **Button Text:** 14px / Semibold / All caps for primary, sentence case for secondary

**Font Family (Draft Assumption):** Inter (sans-serif) for UI, system fallback for performance.

---

#### **Component Library**

**Buttons:**
- Primary: Filled with primary color, white text, rounded 8px
- Secondary: Outlined with primary color, primary text, rounded 8px
- Tertiary: Text-only, primary text, no border
- Destructive: Filled with error color, white text, rounded 8px

**Cards:**
- Standard Card: White background, 12px rounded corners, 2px elevation shadow
- Item Card (Marketplace): Photo, title, price, condition badge, CTA button
- Match Card (Character): Character thumbnail, variant name, match rating badge, component list

**Tags:**
- Match Rating Tags: Pill-shaped, 16px height, match-color background, white text
  - Exact: Green background
  - Close: Amber background
  - Loose: Orange background
- Status Tags: Pill-shaped, 20px height, semantic color background, white text
  - Active, Pending, Completed, Blocked, etc.
- Category Tags: Pill-shaped, gray background, dark text

**Sliders:**
- Body Size Slider: Continuous, 0.0–1.0, thumb with label, track shows gradient
- Condition Slider: 1–5 discrete steps, each step labeled with icon (poor → new)

**Chat Bubbles:**
- Sender (User): Right-aligned, primary color background, white text, rounded left corners
- Receiver: Left-aligned, surface color background, dark text, rounded right corners
- System Message: Center-aligned, italic, gray text, no bubble

**Status Badges:**
- Circular or pill-shaped, semantic color, 8px diameter dot + status text
- Used for: Project status, listing status, event status, verification status

**Input Fields:**
- Text Input: Rounded 8px, border 1px, focus state with primary color border
- Text Area: Same as text input, min 3 rows
- Dropdown: Rounded 8px, chevron icon, border 1px
- Photo Upload: Dashed border, upload icon, drag-drop zone

---

#### **Role-Specific UI Differences**

**Cosplayer App Surface:**
- Bottom navigation: Home (Projects), Character Browse, Marketplace, Profile
- Primary focus: Project dashboard, 3D preview, owned-item logging, marketplace buying/selling

**Organizer App Surface:**
- Bottom navigation: Events, Logistics, Meetups, Profile
- Primary focus: Event dashboard, guest/sponsor/performer logistics tracker, commitment-change log, contest-tier suggestions, group meetup planner
- Can toggle to cosplayer view if user is both

**Holder Verification/Moderation Surface (Web-Based, Not Mobile — Draft Assumption):**
- Side navigation: Verification Queue, Appeal Queue, Listing Screener Log, Category Management
- Primary focus: Review submitted ID/proof/photo, approve/reject with notes, handle listing-block appeals, manage PermittedCategory list
- No mobile app — desktop/tablet only for security/workflow reasons (draft assumption)

---

### Screen Inventory and Flow

#### **Module 1: Onboarding**

1. **Welcome Screen**
   - App logo, tagline, "Get Started" CTA
   - Fields: None
   - Transition: → Role Selection

2. **Role Selection Screen**
   - "I'm a Cosplayer" / "I'm an Event Organizer" / "Both" (checkboxes)
   - Fields: User.is_cosplayer, User.is_organizer
   - Transition: → Account Creation

3. **Account Creation Screen**
   - Email, password, display name
   - Fields: User.email, User.password_hash, User.display_name
   - Transition: → Body Slider Onboarding

4. **Body Slider Onboarding Screen**
   - Instruction: "Select a base body that approximates your build. This is for 3D preview only — not a scan, not a measurement."
   - Fields: User.base_body_selection (male/female toggle), User.body_size_slider (continuous 0.0–1.0)
   - Visual: Two side-by-side body silhouettes, slider below
   - Note: "You can update this anytime in settings."
   - Transition: → (If Cosplayer) Character Browse Tutorial, (If Organizer only) Organizer Dashboard

---

#### **Module 2: Character/Variant Browse & Match Results**

5. **Character Browse Screen**
   - Search bar, filter by media type, sort by popularity
   - Card grid: Character.character_name, Character.source_media, Character.reference_image_url
   - Fields: Character (all)
   - Transition: → Variant List (on character select)

6. **Variant List Screen**
   - List of variants for selected character
   - Card list: Variant.variant_name, Variant.origin_tag, Variant.reference_image_urls (thumbnail), Variant.build_difficulty_rating
   - Fields: Variant (all)
   - Transition: → Variant Detail / → Create Project

7. **Variant Detail Screen**
   - Full variant info: component list, typical materials, difficulty
   - Component cards: Component.component_name, VariantComponent.is_defining_feature (star icon if true), VariantComponent.typical_materials
   - Fields: Variant, Component, VariantComponent
   - CTA: "Start Project with This Variant"
   - Transition: → Project Creation

8. **Match Results Screen** (Accessed from Project Dashboard)
   - Shows owned-attire matches for selected variant
   - Ranked list: OwnedAttire.attire_id, match rating badge (exact/close/loose), per-component match details
   - Fields: OwnedAttire, ProjectReadiness.matched_components, ProjectReadiness.missing_components
   - Each match card shows: photo, type, color, flexibility tag, availability status
   - CTA per item: "Commit to Project" (if free), "View Details", "Shop for Missing Items" (if no match)
   - Transition: → Owned-Attire Detail / → Marketplace Browse

---

#### **Module 3: Owned-Item Logging**

9. **Owned-Item Dashboard Screen**
   - List of all user's owned-attire items
   - Filter by: availability status, type, color
   - Card grid: OwnedAttire.photo_urls (thumbnail), OwnedAttire.auto_categorized_type, OwnedAttire.auto_categorized_color, OwnedAttire.availability_status
   - Fields: OwnedAttire (all)
   - CTA: "Add New Item" (FAB button)
   - Transition: → Owned-Attire Detail / → Add Item (Entry Method Selection)

10. **Add Item — Entry Method Selection Screen**
    - Three large buttons: "Take Photo", "Type Description", "Voice Input"
    - Fields: OwnedAttire.entry_method
    - Transition: → (Photo) Camera Capture / (Text) Text Input / (Voice) Voice Input

11. **Add Item — Photo Capture Screen**
    - Camera interface, capture button, retake option
    - Fields: OwnedAttire.photo_urls, OwnedAttire.entry_method = photo
    - AI processing overlay: "Analyzing item..."
    - Transition: → Item Confirmation

12. **Add Item — Text Input Screen**
    - Text area: "Describe the item (color, type, style, condition)"
    - Language toggle: English / Taglish
    - Fields: OwnedAttire.original_input_text, OwnedAttire.entry_language, OwnedAttire.entry_method = text
    - Transition: → Item Confirmation

13. **Add Item — Voice Input Screen**
    - Microphone icon, "Tap to record", waveform animation
    - Language toggle: English / Taglish
    - Transcription display
    - Fields: OwnedAttire.original_input_text, OwnedAttire.entry_language, OwnedAttire.entry_method = voice
    - Transition: → Item Confirmation

14. **Item Confirmation Screen**
    - AI-generated categorization preview
    - Fields (editable): OwnedAttire.auto_categorized_type, OwnedAttire.auto_categorized_color, OwnedAttire.auto_categorized_style, OwnedAttire.flexibility_tag, OwnedAttire.condition_rating
    - Additional fields: OwnedAttire.acquired_date, OwnedAttire.acquisition_cost, OwnedAttire.notes
    - CTA: "Save Item" / "Retake Photo" / "Re-enter Description"
    - Transition: → Owned-Item Dashboard (on save)

15. **Owned-Attire Detail Screen**
    - Full item details, photo gallery, condition history
    - Fields: OwnedAttire (all), OwnedAttire.condition_photo_history
    - CTA: "Edit Item", "Update Condition", "Delete Item", "Commit to Project" (if free)
    - Transition: → Edit Item / → Project Selection (to commit)

---

#### **Module 4: Project Dashboard**

16. **Project List Screen**
    - List of all user's projects
    - Card list: Project.project_name, Character.character_name, Variant.variant_name, Project.status, ProjectReadiness.readiness_score (progress ring)
    - Fields: Project, Character, Variant, ProjectReadiness
    - CTA: "Start New Project" (FAB button)
    - Transition: → Project Detail / → Character Browse (for new project)

17. **Project Detail / Dashboard Screen**
    - Header: Character + variant, readiness score (large progress ring), status badge
    - Tabs: Tasks, Items, Budget, 3D Preview
    - Fields: Project (all), ProjectReadiness (all)
    - Transition: → Task List / → Committed Items / → Budget Tracker / → 3D Preview

18. **Task List Tab**
    - Ordered list of tasks
    - Task cards: Task.task_description, Task.difficulty_rating, Task.technique_tags, Task.estimated_time_hours, Task.status
    - Fields: Task (all)
    - CTA per task: "Mark Complete", "Log Time Spent", "Edit Task"
    - On complete: Prompt for Task.actual_time_spent_hours
    - Transition: → Task Detail

19. **Committed Items Tab**
    - List of owned-attire items committed to this project
    - Card list: OwnedAttire.photo_urls, OwnedAttire.auto_categorized_type, match rating badge
    - Fields: OwnedAttire (committed), ProjectReadiness.matched_components
    - CTA: "Uncommit Item", "Shop for Missing Items"
    - Transition: → Marketplace Browse

20. **Budget Tracker Tab**
    - Fields: Project.stated_budget, ProjectReadiness.budget_utilization (pie chart)
    - List of expenses (linked to OwnedAttire.acquisition_cost or marketplace purchases)
    - CTA: "Add Manual Expense"

21. **3D Dress-Up Preview Screen**
    - 3D avatar: User.base_body_selection, User.body_size_slider
    - Layered items: matched owned-attire (from ProjectReadiness.matched_components) + default casual assets (for gaps)
    - Visual: Green checkmarks on matched components, gray placeholders with "Default Asset" label for gaps
    - Fields: ProjectReadiness.matched_components, ProjectReadiness.missing_components, DefaultCasualAsset (for gaps)
    - CTA: "Shop for Missing Items", "Rotate Avatar", "Zoom In/Out"
    - Transition: → Marketplace Browse (filtered by missing component type)

---

#### **Module 5: Marketplace**

22. **Marketplace Browse Screen**
    - Search bar, filter by category, price range, condition
    - Card grid: Listing.photo_urls (thumbnail), Listing.item_title, Listing.price, Listing.condition_rating (badge)
    - Fields: Listing (listing_status = active)
    - CTA: "Create Listing" (FAB button)
    - Transition: → Listing Detail / → Create Listing

23. **Listing Detail Screen**
    - Full listing details: photos (gallery), title, description, price, condition, seller info
    - Fields: Listing (all), User.display_name (seller), User.is_holder_verified (badge)
    - AI advisory: "Typical price for this category: [range]" (from ValueReference)
    - CTA: "Make Offer", "Start Chat", "Report Listing"
    - Transition: → Make Offer / → Chat Thread / → Report Flow

24. **Create Listing Screen**
    - Fields: Listing.item_title, Listing.item_description, Listing.category_id (dropdown), Listing.price, Listing.condition_rating, Listing.photo_urls (upload)
    - Note: "Only Holder-verified users can publish listings. Verify your account in Profile."
    - On submit: AI screener runs (Listing.screening_result)
    - If blocked: Show Listing.screening_reason, "Edit and resubmit" / "Appeal to Holder"
    - If pass: "Listing published!"
    - Transition: → Marketplace Browse (on success) / → Edit Listing (on block)

25. **Make Offer Screen**
    - Fields: StructuredOffer.offered_price, StructuredOffer.offer_notes
    - Reference: Listing.price, ValueReference typical range (if available)
    - CTA: "Submit Offer"
    - Transition: → Listing Detail (offer submitted notification)

26. **Trade Proposal Screen**
    - Select your listing, select their listing (from browse or search)
    - Fields: TradeProposal.initiator_listing_id, TradeProposal.responder_listing_id, TradeProposal.proposed_terms
    - CTA: "Propose Trade"
    - Transition: → Trade Detail (on submit)

27. **Commission Request Screen**
    - Search for crafter (by name or browse verified crafters)
    - Fields: CommissionRequest.crafter_user_id, CommissionRequest.commission_scope, CommissionRequest.reference_images
    - AI advisory: CommissionRequest.ai_suggested_price, CommissionRequest.ai_suggested_timeline_days
    - Note: "These are suggestions. Final terms are negotiated with the crafter."
    - CTA: "Send Request"
    - Transition: → Commission Detail (on submit)

28. **Transaction-Scoped Chat Screen**
    - Header: Transaction type (listing/trade/commission), linked item/request summary, both participants (verified badge shown)
    - Fields: ChatThread (metadata only — content not in schema)
    - Message list (text only, no file attachments — draft assumption)
    - Input: Text field, send button
    - Note: "This chat is tied to this transaction only and will close when the transaction completes or is cancelled."
    - Transition: → Listing Detail / Trade Detail / Commission Detail (via header link)

29. **My Transactions Screen**
    - Tabs: Listings, Trades, Commissions, Offers
    - List per tab: active transactions, completed, cancelled
    - Fields: Listing, TradeProposal, CommissionRequest, StructuredOffer (filtered by user_id)
    - Transition: → Detail screens per transaction type

---

#### **Module 6: Holder Verification & Appeal Queue (Web-Based)**

30. **Holder Dashboard Screen**
    - Sidebar navigation: Verification Queue, Appeal Queue, Screener Log, Category Management
    - Summary cards: pending verifications count, pending appeals count, blocked listings today
    - Transition: → Verification Queue / Appeal Queue / Screener Log / Category Management

31. **Verification Queue Screen**
    - List of pending HolderVerificationRecord entries
    - Card list: HolderVerificationRecord.registered_name, User.display_name, HolderVerificationRecord.submission_timestamp
    - Fields: HolderVerificationRecord (verification_status = pending)
    - CTA: "Review" (opens detail modal)
    - Transition: → Verification Review Modal

32. **Verification Review Modal**
    - Display: HolderVerificationRecord.submitted_id_proof_url, HolderVerificationRecord.recent_photo_url, HolderVerificationRecord.registered_name
    - Fields (editable): HolderVerificationRecord.verification_status (approve/reject dropdown), HolderVerificationRecord.rejection_reason (if reject), HolderVerificationRecord.notes
    - CTA: "Approve", "Reject"
    - On action: HolderVerificationRecord.reviewed_by_holder_id = current Holder user, HolderVerificationRecord.review_timestamp = now, User.is_holder_verified updated
    - Transition: → Verification Queue (modal closes)

33. **Appeal Queue Screen**
    - List of blocked listings with appeal requests (not in schema — assume a flag or separate appeal record; draft assumption: Listing has an appeal_status field)
    - Card list: Listing.item_title, Listing.screening_reason, User.display_name (seller), appeal timestamp
    - CTA: "Review Appeal"
    - Transition: → Appeal Review Modal

34. **Appeal Review Modal**
    - Display: Listing (all fields), original Listing.screening_reason
    - Decision: Override block (publish listing) / Uphold block (keep blocked)
    - Fields (editable): HolderVerificationRecord.notes (internal)
    - CTA: "Override and Publish", "Uphold Block"
    - Transition: → Appeal Queue (modal closes)

35. **Screener Log Screen**
    - List of all listings screened (pass/blocked) in past 30 days
    - Fields: Listing.listing_id, Listing.item_title, Listing.screening_result, Listing.screening_reason, Listing.created_at
    - Filter: by date, by result
    - Purpose: Audit screener performance, identify false positives/negatives for model tuning

36. **Category Management Screen**
    - List of PermittedCategory entries
    - Fields: PermittedCategory (all)
    - CTA: "Add Category", "Edit Category", "Deactivate Category"
    - Transition: → Category Editor Modal

37. **Category Editor Modal**
    - Fields (editable): PermittedCategory.category_name, PermittedCategory.description, PermittedCategory.examples, PermittedCategory.edge_case_notes, PermittedCategory.is_active
    - CTA: "Save Changes"
    - Transition: → Category Management (modal closes)

---

#### **Module 7: Organizer Dashboard**

38. **Event List Screen** (Organizer)
    - List of user's events
    - Card list: Event.event_name, Event.event_date, Event.venue_name, Event.status
    - Fields: Event (all)
    - CTA: "Create Event" (FAB button)
    - Transition: → Event Detail / → Create Event

39. **Event Detail / Dashboard Screen** (Organizer)
    - Header: Event.event_name, Event.event_date, Event.status
    - Tabs: Logistics, Commitment Log, Contest Tier Suggestions, Meetup Planner
    - Fields: Event (all)
    - Transition: → Logistics Tracker / Commitment Log / Contest Tier Suggestions / Meetup Planner

40. **Logistics Tracker Tab**
    - List of GuestLogistics records for this event
    - Card list: GuestLogistics.participant_name, GuestLogistics.participant_type, GuestLogistics.field_completion_status (progress bar per field)
    - Fields: GuestLogistics (all)
    - CTA per record: "View Details", "Send Reminder", "Mark Complete"
    - Color-coded: Green if all fields complete, amber if some missing, red if deadline passed and incomplete
    - Transition: → Guest Logistics Detail

41. **Guest Logistics Detail Screen**
    - Fields (editable): GuestLogistics.arrival_time, GuestLogistics.plate_number, GuestLogistics.entourage_size, GuestLogistics.stage_time_needs, GuestLogistics.parking_needs
    - Display: GuestLogistics.submission_deadline, GuestLogistics.field_completion_status
    - CTA: "Save Changes", "Send Reminder to Participant"

42. **Commitment Log Tab**
    - Chronological list of CommitmentChangeLog entries for this event
    - Card list: CommitmentChangeLog.change_timestamp, CommitmentChangeLog.affected_departments, CommitmentChangeLog.change_description, CommitmentChangeLog.created_by_user_id (name)
    - Fields: CommitmentChangeLog (all)
    - CTA: "Add New Log Entry"
    - Transition: → Add Log Entry Modal

43. **Add Log Entry Modal**
    - Fields (editable): CommitmentChangeLog.affected_departments (multi-select or freeform — draft assumption: freeform text array), CommitmentChangeLog.change_description
    - CTA: "Log Change"
    - Transition: → Commitment Log Tab (modal closes)

44. **Contest Tier Suggestions Tab**
    - AI-generated suggestions for contest tiers/categories based on ContestHistory (opt-in entries only)
    - Display: Suggested tier names (e.g., "Beginner", "Advanced", "Master"), participant count estimates, skill distribution
    - Fields: Derived from ContestHistory (AI computation)
    - Note: "This is advisory. You choose final tiers and judging criteria."
    - CTA: "Export Suggestions", "Customize Tiers"

45. **Meetup Planner Tab**
    - List of GroupMeetup entries linked to this event
    - Card list: GroupMeetup.meetup_name, GroupMeetup.proposed_time, GroupMeetup.confirmed_time, GroupMeetup.status, member count
    - Fields: GroupMeetup (all), MeetupMember (all)
    - CTA: "Create Meetup"
    - Transition: → Meetup Detail / → Create Meetup

46. **Meetup Detail Screen**
    - Header: GroupMeetup.meetup_name, GroupMeetup.status
    - AI suggestion: GroupMeetup.proposed_time, GroupMeetup.proposed_location (based on member schedules/priorities)
    - Fields (editable): GroupMeetup.confirmed_time, GroupMeetup.confirmed_location
    - Member list: MeetupMember.user_id (name), MeetupMember.priority_level, MeetupMember.rsvp_status, MeetupMember.individual_schedule_notes
    - CTA: "Confirm Time/Location", "Invite More Members", "Cancel Meetup"
    - Transition: → Invite Members (search users)

---

### Screen Flow Diagram Description

**Connected Path Example (Cosplayer Journey):**

1. **Onboarding:** Welcome → Role Selection → Account Creation → Body Slider Onboarding → Character Browse Tutorial
2. **Character Selection → Project Creation:** Character Browse → Variant List → Variant Detail → Project Creation (Project Dashboard created)
3. **Item Logging:** Project Dashboard → Match Results (see missing items) → Owned-Item Dashboard → Add Item (Photo/Text/Voice) → Item Confirmation → Owned-Item Dashboard → Match Results (updated)
4. **3D Preview:** Project Dashboard → 3D Preview (see matched items + default assets for gaps)
5. **Marketplace:** Project Dashboard → Match Results ("Shop for Missing Items") → Marketplace Browse → Listing Detail → Make Offer / Chat Thread → Transaction completion
6. **Project Completion:** Project Dashboard → Task List → Mark tasks complete (with actual time logged) → Project status = completed

**Organizer Path:**
1. **Event Setup:** Event List → Create Event → Event Dashboard
2. **Logistics Management:** Event Dashboard → Logistics Tracker → Guest Logistics Detail (fill fields) → Commitment Log (log changes)
3. **Contest Planning:** Event Dashboard → Contest Tier Suggestions (AI advisory) → Export/Customize
4. **Meetup Coordination:** Event Dashboard → Meetup Planner → Create Meetup → Meetup Detail (AI suggests time/location) → Confirm → Send invites

**Holder Path (Web):**
1. **Verification:** Holder Dashboard → Verification Queue → Verification Review Modal → Approve/Reject
2. **Appeal Handling:** Holder Dashboard → Appeal Queue → Appeal Review Modal → Override/Uphold
3. **Category Governance:** Holder Dashboard → Category Management → Category Editor Modal → Save

**Key Interconnections:**
- Match Results ↔ Marketplace: Missing items drive marketplace browsing
- Owned-Attire ↔ Project: Items committed to projects update readiness computation
- Marketplace Transactions ↔ ValueReference: Completed transactions feed AI pricing suggestions
- Task Completion (Actual Time) → Future AI Task Estimates: Feedback loop
- Contest History (Opt-In) → Contest Tier Suggestions: Historical data informs AI

---

## TASK 3 — DRAFT PERMITTED-CATEGORY LIST

### Initial Marketplace Category Taxonomy (Draft)

| Category Name | Description | Example Item Types | Edge Cases / Notes |
|---------------|-------------|-------------------|-------------------|
| **Cosplay Costumes** | Complete or partial costumes for cosplay characters | Full character outfits, character-specific jackets, signature capes | Exclude: Generic fashion items with no cosplay tie (e.g., plain t-shirts not styled for a character) |
| **Wigs & Hair Accessories** | Wigs, wig styling tools, hair clips, extensions specifically for cosplay | Styled character wigs, wig caps, foam wig heads, hair dye for cosplay | Exclude: Everyday fashion wigs with no cosplay context |
| **Props & Weapons** | Foam, plastic, or wooden props; replica weapons for cosplay | Foam swords, magic staffs, sci-fi blasters, shields | Exclude: Real weapons, sharp metal replicas, airsoft guns (safety concern) |
| **Armor & Structured Pieces** | EVA foam armor, Worbla pieces, 3D-printed armor components | Chest plates, gauntlets, helmets, shoulder armor | Include: Raw materials (foam sheets, Worbla) if sold as "for armor crafting" |
| **Fabric & Materials** | Fabric by the yard, craft foam, thermoplastics, paints, adhesives for cosplay crafting | Spandex, satin, EVA foam sheets, Worbla, contact cement, acrylic paint | Edge case: General craft supplies are okay if seller describes cosplay use; exclude bulk industrial materials not relevant to cosplay scale |
| **Footwear** | Shoes, boots, sandals styled or modified for cosplay | Character boots, modified sneakers, fantasy sandals | Exclude: Brand-new unmodified fashion shoes with no cosplay tie |
| **Accessories** | Belts, bags, jewelry, gloves, masks, contact lenses (non-prescription) for cosplay | Character belts, prop bags, costume jewelry, colored contacts | Exclude: Prescription contact lenses (medical device); everyday fashion accessories with no cosplay context |
| **Electronics & Lighting** | LEDs, battery packs, EL wire, small electronics for cosplay effects | LED strips for armor, sound modules for props, small fans for cooling | Edge case: General electronics (Arduino, etc.) are okay if listed for cosplay use; exclude large consumer electronics (TVs, laptops) |
| **Sewing & Crafting Tools** | Tools and equipment specifically for cosplay crafting | Heat guns, rotary cutters, sewing machines (used, for cosplayers), airbrush kits | Exclude: Industrial machinery, power tools not relevant to cosplay scale |
| **Reference Books & Patterns** | Cosplay tutorials, sewing patterns, craft guides, digital files (STL, PDFs) | Cosplay how-to books, armor template PDFs, 3D-print STL files | Include: Digital downloads if relevant to cosplay crafting |
| **Photography & Backdrops** | Cosplay photography props, portable backdrops, lighting for cosplay shoots | Pop-up backdrops, ring lights, cosplay photography tutorials | Exclude: Professional studio equipment (large softboxes, studio strobes) unless clearly for cosplayer use |
| **Commission Services** | Custom cosplay crafting, wig styling, armor building, photography services | "I will craft your armor", "Custom wig styling service", "Cosplay photoshoot package" | Include: Services must be clearly cosplay-related; exclude general freelance services (web design, accounting) |

---

### Notes for Screener Training (Phase 1+)

- **Category assignment is advisory except for screening:** AI suggests a category during listing creation; seller can override, but screener validates if the final category is permitted.
- **"Cosplay use" is the key filter:** An item doesn't need to be cosplay-exclusive, but the listing must show clear cosplay context (e.g., "EVA foam for armor crafting" vs. "EVA foam for general crafting").
- **Safety exclusions:** Real weapons, sharp metal, prescription medical devices are hard-blocked regardless of category.
- **Off-topic goods:** General consumer electronics, furniture, unrelated services (tutoring, pet care) are blocked.
- **Edge case handling:** When in doubt, the screener should flag for Holder review rather than auto-blocking. The Holder refines the category list and screener training based on appeal outcomes.

**This category list is a draft.** It will be refined in Phase 1 based on:
1. Real listing submissions (what users actually try to list)
2. Screener false-positive/false-negative rates
3. Appeal outcomes (Holder overrides inform category boundary adjustments)
4. Community feedback (cosplayers reporting inappropriate listings)

---

## Summary & Next Steps

### Deliverables Completed (Phase 0)

1. **Task 1 — Data Schemas:** Full ER-diagram-ready schema with 30+ entities (v0.2 corrected), field definitions, types, sources, relationships, and cross-references to modules. Ready for import into data modeling tools (dbdiagram.io, Lucidchart, etc.).

   **Seven Corrections Applied (v0.2):**
   - **Correction #1:** Added AttireUsageHistory table to permanently log item usage across projects for match-confidence feedback and browsable build history
   - **Correction #2:** Added price_outlier field to Listing and fairness_assessment + fairness_reasoning fields to TradeProposal
   - **Correction #3:** Added TransactionMilestone entity to track payment → shipping → receipt states for trades/commissions
   - **Correction #4:** Added ChatMessage table to store actual message content (separate from AI-facing data)
   - **Correction #5:** Changed ProjectReadiness.skill_gap_flag from Boolean to skill_gap_details JSON Array for granular technique/component tracking
   - **Correction #6:** Added EventParticipantApplication (pre-confirmation intake) and EventReadinessAggregate (cosplayer opt-in data aggregation)
   - **Correction #7:** Enhanced Variant with candidate_source (ai-flagged vs. user-submitted), confirmed_by_user_id, and confirmed_at fields for full provenance tracking

2. **Task 2 — UI System & Screen Flow:** Design system spec (colors, typography, components, role-specific UI), 46-screen inventory organized by module, and flow diagram description showing connected user journeys.

3. **Task 3 — Permitted-Category List:** Draft 11-category taxonomy with descriptions, examples, edge cases, and screener training notes.

### Assumptions & Decisions Flagged as Draft

- **Field types:** Used standard types (UUID, String, Integer, Decimal, Boolean, Enum, JSON, Text, Date, DateTime, Timestamp). Specific DB engine (PostgreSQL, MySQL, etc.) not chosen — Phase 1 decision.
- **Enum values:** Defined key enums (status, origin_tag, etc.) but exact string values are drafts (e.g., "canon" vs. "Canon").
- **ValueReference aggregation:** Trailing 90-day window, weekly recalculation, minimum 5 samples — draft assumption.
- **Holder surface:** Web-only (not mobile) for security/workflow reasons — draft assumption.
- **Departments in CommitmentChangeLog:** Freeform text array — could be standardized later.
- **Typography:** Inter font family — subject to design review.
- **Screen count:** 46 screens defined; may expand/consolidate in prototyping.
- **Chat content storage:** Stored but never used as AI input — implementation details (encryption, retention) deferred to Phase 1.

### What Phase 0 Does NOT Include (Out of Scope)

- API endpoints or backend architecture
- AI model training procedures or datasets
- Authentication/authorization implementation (OAuth, JWT, etc.)
- Payment gateway integration for marketplace transactions
- Mobile app framework choice (React Native, Flutter, native, etc.)
- 3D rendering engine choice (Three.js, Unity, etc.)
- Hosting/deployment infrastructure
- Localization beyond English/Taglish acknowledgment
- Accessibility compliance details (WCAG, screen reader testing)

### Ready for Phase 1

With schemas and design locked, Phase 1 can proceed with:
- Backend API design (RESTful or GraphQL)
- Database schema implementation
- UI prototyping in Figma (using the design system spec)
- AI model scoping (match algorithm, screener training, price/fairness computation)
- Authentication/authorization architecture

---

**Document End**
