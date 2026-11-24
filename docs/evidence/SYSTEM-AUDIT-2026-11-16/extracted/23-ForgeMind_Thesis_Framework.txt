# FORGEMIND

**An AI-Assisted Mobile Application for Cosplay Project Planning, Resource Management, Marketplace Trading, and Event Coordination**

Cavite State University – Bacoor City Campus
Department of Computer Studies
November 2026

> Source: *ForgeMind_Thesis_Framework (1).pdf* (28-slide framework deck). Figure and table numbers follow the deck. The AI Core Integration Framework slide has no figure label in the deck; it sits between Figures 2 and 4 and is referred to as **Figure 3** in the traceability matrix.

---

## Contents

1. [Project Overview](#1-project-overview)
2. [Research Framework and Thesis Structure](#2-research-framework-and-thesis-structure)
3. [Conceptual and System Frameworks](#3-conceptual-and-system-frameworks)
4. [Architecture and Data Flow](#4-architecture-and-data-flow)
5. [SDLC Framework](#5-sdlc-framework)
6. [UML Models](#6-uml-models)
7. [Data Models](#7-data-models)
8. [Workflows and Deployment](#8-workflows-and-deployment)
9. [Requirements](#9-requirements)
10. [Roles and Permissions](#10-roles-and-permissions)
11. [Modules and Submodules](#11-modules-and-submodules)
12. [Test Cases](#12-test-cases)
13. [Traceability Matrix](#13-traceability-matrix)
14. [Development Timeline](#14-development-timeline)
15. [Review Notes](#15-review-notes)

---

## 1. Project Overview

FORGEMIND is an educational research prototype that unifies planning, resources, trading, and event coordination in one mobile system. Its design objective is **traceable, human-governed AI assistance, not autonomous decision-making.**

| # | Domain |
|---|--------|
| 01 | Project Planning |
| 02 | Resource Management |
| 03 | Marketplace Trading |
| 04 | Event Coordination |

**Roles:** Cosplayer • Event Organizer • Holder

---

## 2. Research Framework and Thesis Structure

Four-domain traceability across five chapters.

```
1 Problem & Background
        ↓
2 Related Literature & Studies
        ↓
3 Research Methodology
        ↓
4 Results & Discussion
        ↓
5 Summary, Conclusions, Recommendations
```

**Traceability spine:** Project Planning • Resource Management • Marketplace Trading • Event Coordination

---

## 3. Conceptual and System Frameworks

### Main System Conceptual Framework (Figure 1)

The FORGEMIND core is **AI-assisted, human-governed** and connects the four domains:

- Cosplay Project Planning
- Resource Management
- Marketplace Trading
- Event Coordination

AI cores inside the system: **C1 Budget**, **C2 Character**, **C3 Attire**, **C4 Tasks**.
Actors: Cosplayer, Event Organizer, Holder.

### Four-Domain System Framework (Figure 2)

| Project Planning | Resource Management | Marketplace Trading | Event Coordination |
|---|---|---|---|
| Character suggestion | Inventory | Listing screening | Logistics tracking |
| Attire visualization | Budgeting | Holder verification | Commitments |
| Task planning | Expense monitoring | Structured offers | Contest classification |
| Progress tracking | Material recommendations | Transaction chat | Dashboards |

### AI Core Integration Framework (Figure 3, *proposed design*)

Decision support remains bounded by user review.

| Core | Function |
|------|----------|
| Core 1 | Budget guidance + adaptive re-planning |
| Core 2 | Character suggestion + resource customization |
| Core 3 | Attire analysis + materials recommendation |
| Core 4 | Build approach + dynamic task planning |

**User review boundary:** AI proposes • user validates • system records rationale.

---

## 4. Architecture and Data Flow

### Overall System Architecture (Figure 4)

Layered architecture, top to bottom:

| Layer | Contents |
|-------|----------|
| Presentation | Mobile UI, dashboards |
| Application | Four domain modules |
| AI Assistance | Four bounded cores *(proposed design)* |
| Business Logic | Validation, workflows |
| Data | Database, records |
| External Services | AI APIs, speech, notifications *(implemented evidence)* |

### Input–Process–Output Framework (Figure 5)

| Input | Process | Output |
|-------|---------|--------|
| Voice | AI cores | Project plans |
| Text | Domain modules | Resource suggestions |
| Photo | Business rules | Marketplace offers |
| Typed data | Validation | Event schedules |

### System Context Diagram (Figure 6)

- **System boundary:** FORGEMIND (Planning • Resources • Trading • Events)
- **Human actors:** Cosplayer, Event Organizer, Holder
- **External interfaces:** AI Services, Voice Recognition, Notification Services

### Data Flow Diagram, Level 0 (Figure 12)

External entities (3 user roles) interact with four processes, all of which read and write **D1 System Data** (projects, trades, events):

- 1.0 Project Planning
- 2.0 Resource Management
- 3.0 Marketplace Trading
- 4.0 Event Coordination

### Data Flow Diagram, Level 1 (Figure 13)

| Domain 1 | Domain 2 | Domain 3 | Domain 4 |
|---|---|---|---|
| 1.1 Capture brief | 2.1 Inventory | 3.1 Screen listing | 4.1 Logistics |
| 1.2 Generate plan | 2.2 Budget | 3.2 Verify Holder | 4.2 Commitments |
| 1.3 Track progress | 2.3 Expenses | 3.3 Offer/chat | 4.3 Dashboard |

Data stores: D1 Users | D2 Projects | D3 Resources | D4 Listings | D5 Events

### DFD Level 2, Selected Modules (Figure 14)

| Marketplace | Event Coordination |
|---|---|
| 3.1 Capture listing | 4.1 Create event |
| 3.2 Screen content | 4.2 Classify contest |
| 3.3 Verify Holder | 4.3 Assign logistics |
| 3.4 Publish | 4.4 Record commitments |
| 3.5 Offer / chat | 4.5 Monitor |
| 3.6 Complete transaction | 4.6 Notify / report |

Data stores: Listings, Transactions, Events, Assignments.

---

## 5. SDLC Framework

**Table 1. Stages, deliverables, and gates**

Stage flow:

```
Planning → Requirements → Design → Development → Integration
        → Testing & QA → UAT → Deployment → Maintenance
```

| Stage | Primary activity | Deliverable / acceptance gate | Status |
|-------|------------------|-------------------------------|--------|
| Planning–Design | Scope, elicitation, models | Approved requirements + design baseline | Evidence |
| Development–Integration | Build modules; connect services | Integrated increment; review complete | Mixed |
| Testing–UAT | Verify and validate | Passed critical cases; user acceptance | Planned |
| Deployment–Maintenance | Release, monitor, improve | Deployment record + change log | Proposed |

---

## 6. UML Models

### Use Case Diagram (Figure 7)

| Actor | Use cases |
|-------|-----------|
| Cosplayer | Plan cosplay project • Manage inventory & budget • Browse / submit offer • Track progress |
| Event Organizer | Create event • Assign logistics • Classify contest |
| Holder | Create listing • Verify holder • Negotiate in chat • Complete transaction • Receive notifications |

*Included relationships shown in the deck: Plan cosplay project → Manage inventory & budget; Create listing → Verify holder.*

### Activity Diagrams (Figures 8–11)

**Figure 8. AI-Assisted Cosplay Project Planning**

```
Start → Choose input (voice • text • photo) → Suggest character → Review match
      → Analyze attire → Generate tasks → Track progress → Re-plan if needed → End
```

**Figure 9. Resource Management**

```
Start → Open inventory → Set budget → Log expense → Check variance
      → Recommend material → Approve change → Update records → End
```

**Figure 10. Marketplace Trading**

```
Start → Create listing → Screen content → Verify Holder → Publish
      → Structure offer → Negotiate → Confirm trade → End
```

**Figure 11. Event Coordination**

```
Start → Create event → Classify contest → Assign logistics → Collect commitments
      → Monitor status → Notify changes → Update dashboard → End
```

### Class Diagram (Figure 17)

| Class | Attributes | Operations |
|-------|------------|------------|
| User | id, role | authenticate() |
| Project | status, budget | updateProgress() |
| Resource | qty, cost | reserve() |
| Listing | status, price | screen() |
| Offer | terms, state | negotiate() |
| Event | date, status | coordinate() |
| Task | due, state | complete() |
| AIService | coreType | recommend() |
| Notification | channel | send() |

### Sequence Diagram: Character Suggestion (Figure 18)

Participants: Cosplayer, Mobile UI, Planning Service, AI Core 2, Resource Store.

1. Cosplayer → Mobile UI: Submit preferences / inputs
2. Mobile UI → Planning Service: Validate request
3. Planning Service → Resource Store: Read available resources
4. Planning Service → AI Core 2: Request ranked suggestions
5. AI Core 2 → Planning Service: Return rationale + confidence
6. Planning Service → Mobile UI: Present options
7. Mobile UI → Cosplayer: User reviews and selects

### State Transition Diagrams (Figure 22)

| Entity | States |
|--------|--------|
| Project | Draft → Planned → In progress → Blocked → Completed |
| Listing | Draft → Screening → Published → Negotiating → Closed |
| Event | Draft → Open → Assigned → Live → Archived |

---

## 7. Data Models

### Entity Relationship Diagram (Figure 15)

| Entity | Keys / attributes | Relates to |
|--------|-------------------|------------|
| USER | PK `user_id`; role, profile | → PROJECT, → HOLDER |
| PROJECT | PK `project_id`; FK `user_id`; status, budget | → TASK |
| TASK | PK `task_id`; FK `project_id` | → RESOURCE |
| RESOURCE | PK `resource_id`; FK `project_id` | |
| HOLDER | PK `holder_id`; FK `user_id` | → LISTING |
| LISTING | PK `listing_id`; FK `holder_id` | → OFFER |
| OFFER | PK `offer_id`; FK `listing_id` | → EVENT |
| EVENT | PK `event_id`; FK `organizer_id` | → ASSIGNMENT |
| ASSIGNMENT | PK `assignment_id`; FK `event_id` | |

### Database Architecture (Figure 16)

| Schema | Tables |
|--------|--------|
| Identity | users, roles, holders |
| Projects | projects, tasks, resources, expenses |
| Market | listings, offers, messages, transactions |
| Events | events, contests, assignments, commitments |

**Indexing strategy:** PK/FK indexes • status + owner composites • event date • listing search fields.
The deck tags tables as *implemented* or *proposed*.

---

## 8. Workflows and Deployment

### System Flowchart (Figure 19)

```
Authenticate → Select domain → Capture input → Validate → Run business logic
→ Request AI support? → Review suggestion → Commit update → Persist records
→ Notify / display output
```

### Component Diagram (Figure 20)

```
Mobile Client (UI • state • capture)
   → API Gateway (auth • routing)
   → Domain Services (planning • resources • market • events)
        → Data Access (repositories)
        → AI Orchestrator (cores 1–4)
              → External Adapters (AI • speech • notify)
```

### Deployment Diagram (Figure 21)

| Node | Contents |
|------|----------|
| Device Node | Android / iOS, FORGEMIND mobile app |
| Application Node | API + domain services, AI orchestration |
| Data Node | Relational database, object storage |
| External AI Node | Model APIs, speech recognition |
| Messaging Node | Push notifications, email service |

### Event Coordination Workflow (Figure 23)

Logistics and notification control loop:

```
Define event → Classify contest → Create logistics plan → Assign owners
→ Collect commitments → Refresh dashboard → Resolve issue
→ Notify stakeholders → Detect variance → Monitor status → (back to Define event)
```

### Marketplace Trading Workflow (Figure 24)

Moderated transaction flow:

```
Create listing → Automated screening → Holder verification → Publish
→ Receive offer → Complete trade ← Accept / reject ← Transaction chat ← Structure terms
```

*Reading order: Create listing, Automated screening, Holder verification, Publish, Receive offer, Structure terms, Transaction chat, Accept / reject, Complete trade.*

### AI Core Integration Diagram (Figure 25)

Technical decision-support topology.

- **AI Orchestrator:** request routing, context assembly, policy + audit
- Receives from: Core 1 (Budget / re-plan), Core 2 (Character suggestion), Core 3 (Attire / materials), Core 4 (Build / tasks)
- Writes to: **Domain data stores + audit log**

---

## 9. Requirements

### Functional Requirements (Table 2)

| ID | Module | Requirement | Primary role | Status |
|----|--------|-------------|--------------|--------|
| FR-01 | Planning | Capture voice, text, photo, or typed project input | Cosplayer | Implemented |
| FR-02 | Planning | Generate and revise task plan with user approval | Cosplayer | Proposed |
| FR-03 | Resources | Track inventory, budget, and expenses | Cosplayer | Implemented |
| FR-04 | Marketplace | Screen listing and verify Holder | Holder | Proposed |
| FR-05 | Marketplace | Support structured offers and transaction chat | Cosplayer / Holder | Proposed |
| FR-06 | Events | Assign logistics and monitor commitments | Organizer | Implemented |
| FR-07 | Events | Classify contests and update dashboards | Organizer | Proposed |
| FR-08 | Cross-domain | Send status and exception notifications | All | Implemented |
| FR-09 | AI | Store recommendation rationale and user decision | Cosplayer | Proposed |
| FR-10 | Security | Enforce role-based authorization | All | Implemented |

### Non-Functional Requirements (Table 3)

| ID | Attribute | Specification / acceptance measure | Priority |
|----|-----------|------------------------------------|----------|
| NFR-01 | Performance | Common screens respond within 2 s under target load | High |
| NFR-02 | Security | RBAC, encrypted transit, protected credentials, audit trail | Critical |
| NFR-03 | Privacy | Collect minimum data; explicit consent for photos and voice | Critical |
| NFR-04 | Usability | Core workflow completion without external instruction | High |
| NFR-05 | Reliability | Recoverable writes; no partial transaction completion | High |
| NFR-06 | Accessibility | Readable contrast, scalable labels, alternative input paths | High |
| NFR-07 | Maintainability | Modular services with documented interfaces and tests | Medium |
| NFR-08 | Explainability | AI advice includes rationale and remains overridable | High |
| NFR-09 | Scalability | Independent scaling of domain and AI services | Medium |
| NFR-10 | Compatibility | Supported contemporary mobile OS versions | Medium |

---

## 10. Roles and Permissions

**Table 4. Role-capability matrix**

| Capability | Cosplayer | Event Organizer | Holder |
|------------|-----------|-----------------|--------|
| Create and manage cosplay project | Create / edit | View shared | No |
| Inventory, budget, expenses | Create / edit | No | No |
| Browse listings and make offers | Yes | No | Yes |
| Create and manage listings | Limited | No | Yes |
| Verify Holder profile | No | No | Submit evidence |
| Create and classify event | View / join | Create / edit | View |
| Assign logistics and commitments | Respond | Manage | Respond |
| View dashboards | Personal | Event-wide | Marketplace |
| Receive notifications | Yes | Yes | Yes |
| Approve AI recommendations | Own projects | Event support | Listing support |

---

## 11. Modules and Submodules

**Table 5. Functional decomposition**

| Module | Submodule | Primary function | AI support |
|--------|-----------|------------------|------------|
| Project Planning | Character suggestion | Match preferences and feasible resources | Core 2 |
| Project Planning | Attire / task planning | Analyze attire; build adaptive work plan | Cores 3–4 |
| Resource Management | Inventory + budget | Track availability, cost, and variance | Core 1 |
| Resource Management | Recommendations | Suggest materials under constraints | Core 3 |
| Marketplace | Listing governance | Screen content; verify Holder | Boundary rules |
| Marketplace | Offers + chat | Structure terms and preserve transaction context | Assisted |
| Event Coordination | Logistics + commitments | Assign, confirm, monitor, escalate | Assisted |
| Event Coordination | Classification + dashboard | Organize contest data and status reporting | Assisted |
| Cross-domain | Notifications | Deliver changes, deadlines, and exceptions | Rules |
| Cross-domain | Audit and rationale | Record recommendation, approval, and change | All cores |

---

## 12. Test Cases

**Table 6. Verification evidence and planned tests**

| TC | Function | Test input / action | Expected result | Status |
|----|----------|---------------------|-----------------|--------|
| TC-01 | Authentication | Valid and invalid role credentials | Correct access; invalid attempt rejected | Implemented |
| TC-02 | Project input | Submit text, voice, and photo paths | Normalized project brief saved | Mixed |
| TC-03 | Task plan | Approve AI-generated plan | Tasks created with rationale | Proposed |
| TC-04 | Budget | Log expense above threshold | Variance shown; re-plan offered | Implemented |
| TC-05 | Listing | Submit prohibited or incomplete listing | Listing held for correction | Proposed |
| TC-06 | Holder verification | Submit complete evidence | Verification state updated | Proposed |
| TC-07 | Offer flow | Negotiate and accept structured offer | Transaction record locked | Proposed |
| TC-08 | Event assignment | Assign owner and collect commitment | Dashboard reflects response | Implemented |
| TC-09 | Notification | Trigger deadline exception | Correct recipients notified | Implemented |
| TC-10 | Authorization | Attempt cross-role restricted action | Action denied and audited | Implemented |

---

## 13. Traceability Matrix

**Table 7. Requirement-to-design-to-test linkage**

| Req. | Design component | Data entity | Test | Chapter evidence | Status |
|------|------------------|-------------|------|------------------|--------|
| FR-01 | Input capture + Planning Service | Project | TC-02 | Ch. 3 / Fig. 9 | Mixed |
| FR-02 | AI Cores 1, 2, 4 | Task / Audit | TC-03 | Ch. 3 / Fig. 3 | Proposed |
| FR-03 | Resource module | Resource / Expense | TC-04 | Ch. 4 / Table 6 | Implemented |
| FR-04 | Listing screening + verification | Holder / Listing | TC-05–06 | Ch. 3 / Fig. 14 | Proposed |
| FR-05 | Offer + transaction chat | Offer / Message | TC-07 | Ch. 3 / Fig. 24 | Proposed |
| FR-06 | Event workflow | Assignment / Commitment | TC-08 | Ch. 4 / Fig. 23 | Implemented |
| FR-08 | Notification adapter | Notification | TC-09 | Ch. 4 / Fig. 20 | Implemented |
| FR-10 | Auth + RBAC | User / Role | TC-10 | Ch. 3 / Table 4 | Implemented |

---

## 14. Development Timeline

**Table 8. SDLC milestones, 2025–2026** (● = active in quarter)

| Phase | Q3 ’25 | Q4 ’25 | Q1 ’26 | Q2 ’26 | Q3 ’26 | Q4 ’26 |
|-------|:------:|:------:|:------:|:------:|:------:|:------:|
| Planning | ● | ● | | | | |
| Requirements | ● | | | | | |
| System Design | | ● | ● | | | |
| Development | | | ● | | | |
| Integration | | | ● | ● | | |
| Testing & QA | | | | ● | | |
| UAT | | | | | ● | ● |
| Deployment | | | | | ● | |
| Thesis Finalization | | | | | | ● |

**Milestone gates:** requirements baseline → design review → integrated build → QA exit → user acceptance → final defense

---

## 15. Review Notes

Observations from reading the deck, for the authors to check:

- **Figure 3 label:** the AI Core Integration Framework slide has no figure number, while the traceability matrix cites "Fig. 3" for it.
- **FR-01 evidence:** the matrix cites Fig. 9 (Resource Management activity diagram) for project input capture. Fig. 8 (AI-Assisted Cosplay Project Planning) may be the intended reference.
- **Rendering issues in the PDF:** the title text on the cover, "AI Core Integration Framework" and "AI Core Integration Diagram" headings, and the closing slide are very low contrast (dark on dark). In Figure 1, the "FORGEMIND / AI-assisted, human-governed" label is partly covered by the C1–C4 boxes.
- **Status tags:** the deck uses *Implemented*, *Proposed*, *Mixed*, *Evidence*, and *Planned*. Keep these consistent with the evidence in Chapter 4.

---

*Closing slide: Thank You • Questions & Discussion • FORGEMIND • Cavite State University – Bacoor City Campus • November 2026*
