# FLOW-1 test data cleanup

Audit date: 2026-11-07 Asia/Manila. EXECUTED-AND-VERIFIED locally; UI visuals UNVERIFIED.

Guard passed: host 127.0.0.1, NODE_ENV=development, database=forgemind_dev. No other database was contacted. An accidental verifier invocation from the workspace parent refused to run because no matching environment was loaded; it made no query. Correct repository invocation passed.

Dry run: 6 listing candidates and 31 inventory candidates. Inventory search additionally includes missing names to investigate the reported fallback. Patterns are discovery only, never sufficient deletion evidence by themselves. Test-account evidence is limited to exact account addresses used in scripts/verify_m1_inventory.ts and verify_chat.ts; no assumption that all accounts with test-looking names are disposable.

Full-row backup outside repository: `C:\Users\Alord\AppData\Local\Temp\flow1-backup-1794033871743.json`. It contains 6 listing candidates, 31 inventory candidates and 8 test-item history rows (45 exported rows). It contains private row contents and is not committed.

One SERIALIZABLE transaction deleted 8 proven test-account inventory rows and 8 attached inventory_item_history rows; deleted 0 listings. Before/after: listings 20/20; owned_attire 33/25. All retained listing and inventory row contents, including timestamps, were hash-verified unchanged inside the transaction; scripts/flow1-verify.cjs re-queried and matched them afterward.

## Root cause

- Exact creator of the title Test Varchar Fix Item, description Testing awaiting_confirmation status and price 999.99: **not found** in current backend scripts/tests/source. Six exact-signature rows exist in the database. This confirms test-purpose contents, not which historical command wrote them.
- Null Other is a render fallback, not a stored name. Migration 028_backfill_listing_item_ids.js creates owned_attire rows with original_input_text/color NULL and category other, copying the listing title into notes. The six linked test items have that exact migration note. Legitimate-looking backfilled items also exist; a null name is not evidence they are tests. The screenshots' precise three inventory IDs cannot be identified from their labels/condition ratings alone.
- verify_m1_inventory.ts and helper scripts create inventory/listings and can leak rows on early exits; TEST 7 uses direct SQL. Confirmed code defect; not proof they created the exact Varchar rows. Added local guard and tracked-created-ID cleanup in finally. Existing assertions preserved; missing valid identity payloads now use a fixture under tests/fixtures.
- Log owned item could submit empty original_input_text, particularly for photos, and backend create accepted it as NULL. Backend rejected a missing category but accepted whitespace. Now name/description and nonblank category are validated in create/import/update; mobile confirmation collects an editable name and shows inline failures. Existing malformed rows remain readable.

## Foreign keys and retained rows

Actual local listings.item_id foreign key is ON DELETE RESTRICT, not the historical SET NULL claim. Cleanup discovers every incoming FK before selecting deletions. Six proven test listings have seven structured_offers references; their six linked items remain. Offers, trades and chats were not deleted or changed. No evidence establishes that each offer is disposable. 17 ambiguous inventory candidates were left unchanged. Nothing was hidden by a test-title filter. The goal of removing every test row from Marketplace is therefore **not fulfilled** under the required conservative rule.

| Table | Retained proven-test ID | Reference reason |
| --- | --- | --- |
| listings | 090a9830-1484-44f3-bcc4-a98bf92547fb | structured_offers.listing_id: 2 |
| listings | 12ce0e1f-648c-40f7-a889-9036f2e25cf6 | structured_offers.listing_id: 1 |
| listings | 51b3874c-774d-4393-8aae-3fc24ed42431 | structured_offers.listing_id: 1 |
| listings | 7d5091eb-e384-46fc-9d50-6f2b20a9414d | structured_offers.listing_id: 1 |
| listings | 82d19e65-1d5e-4e98-8c88-0274985208dc | structured_offers.listing_id: 1 |
| listings | a9ab5be0-5fa1-47c4-98bd-d7aa0e58d18c | structured_offers.listing_id: 1 |
| owned_attire | 0f088a55-8eac-4205-b3db-eaedd3d81bea | listings.item_id: 1 |
| owned_attire | 23685eeb-4498-49f7-b68b-5308ba0d8c1b | listings.item_id: 1 |
| owned_attire | 567c2f02-d513-46b1-85a1-bb0bc672c903 | listings.item_id: 1 |
| owned_attire | 5d58213f-acbb-4bd0-b1b3-4092ba3ffc95 | listings.item_id: 1 |
| owned_attire | 6bd60830-17a8-4850-973f-a9949e650170 | listings.item_id: 1 |
| owned_attire | 70744d2c-cfd3-40e9-b876-aa33735630f4 | listings.item_id: 1 |

## Dry-run candidate inventory (IDs only)

| Table | ID | Owner ID | created_at (UTC) |
| --- | --- | --- | --- |
| listings | 090a9830-1484-44f3-bcc4-a98bf92547fb | 05fef81e-f006-4936-9570-125f1acc5f6f | 2026-10-24T08:38:32.084Z |
| listings | 12ce0e1f-648c-40f7-a889-9036f2e25cf6 | 05fef81e-f006-4936-9570-125f1acc5f6f | 2026-10-24T08:35:45.594Z |
| listings | 51b3874c-774d-4393-8aae-3fc24ed42431 | 05fef81e-f006-4936-9570-125f1acc5f6f | 2026-10-24T08:39:43.797Z |
| listings | 7d5091eb-e384-46fc-9d50-6f2b20a9414d | 05fef81e-f006-4936-9570-125f1acc5f6f | 2026-10-24T08:38:49.381Z |
| listings | 82d19e65-1d5e-4e98-8c88-0274985208dc | 05fef81e-f006-4936-9570-125f1acc5f6f | 2026-10-24T08:39:05.373Z |
| listings | a9ab5be0-5fa1-47c4-98bd-d7aa0e58d18c | 05fef81e-f006-4936-9570-125f1acc5f6f | 2026-10-24T08:39:22.649Z |
| owned_attire | 06d9da16-3f05-40e5-aba1-3fe8e0b0d7d2 | 7d57647f-5a45-4d3c-b5b0-5143b3b9103a | 2026-10-24T09:01:22.222Z |
| owned_attire | 0f088a55-8eac-4205-b3db-eaedd3d81bea | 05fef81e-f006-4936-9570-125f1acc5f6f | 2026-10-24T09:01:22.222Z |
| owned_attire | 10b78ada-daa0-41d4-bee9-ec9e627bda13 | 896f7feb-bde6-4f33-8a2a-4eb7e40647a6 | 2026-10-26T00:00:31.273Z |
| owned_attire | 1d466706-e1b0-4953-9735-0ebe90f1bdeb | bfd9e29a-595c-4cf2-bc29-ddb2b1f84fb1 | 2026-10-24T02:25:04.549Z |
| owned_attire | 23685eeb-4498-49f7-b68b-5308ba0d8c1b | 05fef81e-f006-4936-9570-125f1acc5f6f | 2026-10-24T09:01:22.222Z |
| owned_attire | 2571b270-1d9b-4553-9fd8-2da1817a8a35 | 896f7feb-bde6-4f33-8a2a-4eb7e40647a6 | 2026-10-26T04:25:55.696Z |
| owned_attire | 3daade5c-888f-44f2-9d46-4d64f53890ed | bfd9e29a-595c-4cf2-bc29-ddb2b1f84fb1 | 2026-10-24T02:34:26.397Z |
| owned_attire | 3f62fcaf-5128-4e0a-ac18-a3b156a5a9f8 | af60be46-fcc1-484f-a08b-a07a504a7a29 | 2026-10-24T09:01:22.222Z |
| owned_attire | 3f88d88b-791b-461a-9d91-a1bd00403161 | 291fa5a1-d801-576e-8b26-d76e01016836 | 2026-10-24T09:01:22.222Z |
| owned_attire | 470de5a9-121c-449e-aeea-92c65d731fe1 | 7d57647f-5a45-4d3c-b5b0-5143b3b9103a | 2026-10-24T09:01:22.222Z |
| owned_attire | 567c2f02-d513-46b1-85a1-bb0bc672c903 | 05fef81e-f006-4936-9570-125f1acc5f6f | 2026-10-24T09:01:22.222Z |
| owned_attire | 5d58213f-acbb-4bd0-b1b3-4092ba3ffc95 | 05fef81e-f006-4936-9570-125f1acc5f6f | 2026-10-24T09:01:22.222Z |
| owned_attire | 5e86214c-fa1f-4ebd-a6d8-62d1c2b0eefe | 05fef81e-f006-4936-9570-125f1acc5f6f | 2026-10-24T09:01:22.222Z |
| owned_attire | 6bd60830-17a8-4850-973f-a9949e650170 | 05fef81e-f006-4936-9570-125f1acc5f6f | 2026-10-24T09:01:22.222Z |
| owned_attire | 70744d2c-cfd3-40e9-b876-aa33735630f4 | 05fef81e-f006-4936-9570-125f1acc5f6f | 2026-10-24T09:01:22.222Z |
| owned_attire | 856edbfd-dc44-4a6d-a9f6-773730bfffcb | bfd9e29a-595c-4cf2-bc29-ddb2b1f84fb1 | 2026-10-24T02:33:22.864Z |
| owned_attire | 92a62237-03de-47bb-9027-0cf8daee45c4 | 38255f1d-df55-5b03-85b7-3699325bc140 | 2026-10-24T09:01:22.222Z |
| owned_attire | 9407edb6-1d65-4995-be9c-03b3a0bb6a17 | af60be46-fcc1-484f-a08b-a07a504a7a29 | 2026-10-24T09:01:22.222Z |
| owned_attire | 99671a51-8314-47be-b84e-48cb442c0f62 | 27906419-2410-5711-b4c7-0700c19c646d | 2026-10-24T09:01:22.222Z |
| owned_attire | 9d686e68-858f-4559-8a93-f08c7fd7e636 | af60be46-fcc1-484f-a08b-a07a504a7a29 | 2026-10-24T09:01:22.222Z |
| owned_attire | 9fa2a911-0fae-461e-bf2d-d7488a84761d | bfd9e29a-595c-4cf2-bc29-ddb2b1f84fb1 | 2026-10-24T03:07:11.123Z |
| owned_attire | b2aea865-a43c-497b-a05e-d9fa41274702 | ed8248a2-23d8-45b7-99b3-0d8aee33d572 | 2026-10-24T09:01:22.222Z |
| owned_attire | bd365631-0b34-58de-b2b7-c95e2424525e | 899040d8-a10d-5c2f-b1f3-961806865dc1 | 2026-07-15T10:00:00.000Z |
| owned_attire | c977e637-7e28-49dc-8b6e-0d0bacc29d0d | bfd9e29a-595c-4cf2-bc29-ddb2b1f84fb1 | 2026-10-24T02:32:18.459Z |
| owned_attire | d60f86ac-6085-4292-9dbd-018f465e1f7e | bfd9e29a-595c-4cf2-bc29-ddb2b1f84fb1 | 2026-10-24T02:48:17.023Z |
| owned_attire | e00dc72c-7ada-45ee-a90a-515b61afea39 | 27906419-2410-5711-b4c7-0700c19c646d | 2026-10-24T09:01:22.222Z |
| owned_attire | e4caff54-1e30-4f9a-9e16-bfe8635cece8 | 38255f1d-df55-5b03-85b7-3699325bc140 | 2026-10-24T09:01:22.222Z |
| owned_attire | ea991a12-6090-45a3-a5b9-0a217b5e0578 | bfd9e29a-595c-4cf2-bc29-ddb2b1f84fb1 | 2026-10-24T03:16:40.566Z |
| owned_attire | ebc324f3-5258-4c22-903f-4e416d67a20e | bfd9e29a-595c-4cf2-bc29-ddb2b1f84fb1 | 2026-10-24T03:06:11.213Z |
| owned_attire | f753939f-6a03-4342-a027-cc2497962cee | 896f7feb-bde6-4f33-8a2a-4eb7e40647a6 | 2026-10-26T04:30:45.917Z |
| owned_attire | fd5acc8f-da20-4d2b-b335-cbe271e0cffc | 7d57647f-5a45-4d3c-b5b0-5143b3b9103a | 2026-10-24T09:01:22.222Z |

## Ambiguous inventory IDs (not deleted)

- 06d9da16-3f05-40e5-aba1-3fe8e0b0d7d2
- 10b78ada-daa0-41d4-bee9-ec9e627bda13
- 2571b270-1d9b-4553-9fd8-2da1817a8a35
- 3f62fcaf-5128-4e0a-ac18-a3b156a5a9f8
- 3f88d88b-791b-461a-9d91-a1bd00403161
- 470de5a9-121c-449e-aeea-92c65d731fe1
- 5e86214c-fa1f-4ebd-a6d8-62d1c2b0eefe
- 92a62237-03de-47bb-9027-0cf8daee45c4
- 9407edb6-1d65-4995-be9c-03b3a0bb6a17
- 99671a51-8314-47be-b84e-48cb442c0f62
- 9d686e68-858f-4559-8a93-f08c7fd7e636
- b2aea865-a43c-497b-a05e-d9fa41274702
- bd365631-0b34-58de-b2b7-c95e2424525e
- e00dc72c-7ada-45ee-a90a-515b61afea39
- e4caff54-1e30-4f9a-9e16-bfe8635cece8
- f753939f-6a03-4342-a027-cc2497962cee
- fd5acc8f-da20-4d2b-b335-cbe271e0cffc

## Non-test-owner retained counts

Counts below are identical before/after; none of the deleted rows belonged to these owners.

| Table | Owner ID | Before | After |
| --- | --- | --- | --- |
| listings | 05fef81e-f006-4936-9570-125f1acc5f6f | 7 | 7 |
| listings | 27906419-2410-5711-b4c7-0700c19c646d | 3 | 3 |
| listings | 291fa5a1-d801-576e-8b26-d76e01016836 | 1 | 1 |
| listings | 38255f1d-df55-5b03-85b7-3699325bc140 | 2 | 2 |
| listings | 7d57647f-5a45-4d3c-b5b0-5143b3b9103a | 3 | 3 |
| listings | af60be46-fcc1-484f-a08b-a07a504a7a29 | 3 | 3 |
| listings | ed8248a2-23d8-45b7-99b3-0d8aee33d572 | 1 | 1 |
| owned_attire | 05fef81e-f006-4936-9570-125f1acc5f6f | 7 | 7 |
| owned_attire | 27906419-2410-5711-b4c7-0700c19c646d | 2 | 2 |
| owned_attire | 291fa5a1-d801-576e-8b26-d76e01016836 | 1 | 1 |
| owned_attire | 38255f1d-df55-5b03-85b7-3699325bc140 | 2 | 2 |
| owned_attire | 7d57647f-5a45-4d3c-b5b0-5143b3b9103a | 3 | 3 |
| owned_attire | 896f7feb-bde6-4f33-8a2a-4eb7e40647a6 | 3 | 3 |
| owned_attire | 899040d8-a10d-5c2f-b1f3-961806865dc1 | 3 | 3 |
| owned_attire | af60be46-fcc1-484f-a08b-a07a504a7a29 | 3 | 3 |
| owned_attire | ed8248a2-23d8-45b7-99b3-0d8aee33d572 | 1 | 1 |

Machine-readable dry run/result manifests include all selected/deleted IDs and retained hashes. Cleanup scripts refuse unsafe configuration before connecting; flow1-cleanup.cjs is dry-run by default, --apply explicitly backs up first.


## CLEAN-2 ? 2026-11-07

EXECUTED-AND-VERIFIED. Backend was clean on task/flow-1; created task/clean-2. Guard passed before every query: host 127.0.0.1, NODE_ENV development, database forgemind_dev. No other database contacted. Git housekeeping required approved execution after sandbox ownership rejection.

### Dry run and account evidence

All public tables were read in a REPEATABLE READ READ ONLY transaction. Incoming foreign keys and UUID references in all columns (including JSON/text) were inspected recursively. No email addresses or personal contents are included here. Unproven accounts are treated as non-test for safety. Demo/seed status alone is not qualifying verification-account evidence. Exact identifiers and FK definitions are preserved in [CLEAN-2-dry-run.json](CLEAN-2-dry-run.json).

| Account ID | Test-account evidence |
| --- | --- |
| 05fef81e-f006-4936-9570-125f1acc5f6f | Owner of six proven test-signature listings in FLOW-1 report (user authorization evidence category 1) |
| bfd9e29a-595c-4cf2-bc29-ddb2b1f84fb1 | Exact verification identity in scripts/verify_m1_inventory.ts:19,24 |
| 5f1a2ff8-ec51-47ba-b38b-a177ba57ea7f | Exact verification identity in scripts/verify_m1_inventory.ts:19,24 |
| fb120bd9-f0cd-4ad6-8951-4c181e78444a | Matches generated verification identity scripts/verify_offers.ts:61 |
| 54f1f8fa-806e-4b83-a38e-4c09b1b791a2 | Matches generated verification identity scripts/verify_offers.ts:61 |
| 4f2f9e9c-2e16-40d2-896b-156fdf2e6dc5 | Matches generated verification identity scripts/verify_offers.ts:61 |
| 094f6be0-9fec-4f35-8c4b-0803a67f6a0d | Matches generated verification identity scripts/verify_offers.ts:61 |
| e8f0fa3c-46de-4ee9-9c29-02844114c68d | Matches generated verification identity scripts/verify_offers.ts:61 |
| 4c590d19-20cd-4d5b-b6ed-bfe2c61dfe52 | Matches generated verification identity scripts/verify_offers.ts:61 |
| b08ab572-6b1e-4d98-ac82-6e620ebdfe1d | Matches generated verification identity scripts/verify_offers.ts:61 |
| 78730a7e-aeab-436e-9416-7abf257d6cc3 | Matches generated verification identity scripts/verify_offers.ts:61 |
| a81661b7-e2d7-42b0-89b1-80fa4d645856 | Matches generated verification identity scripts/verify_offers.ts:61 |
| 1933c100-ca31-493d-91dc-d7f870112ec4 | Matches generated verification identity scripts/verify_offers.ts:61 |
| 6099f188-de0b-4183-9833-1d1df5a26999 | Matches generated verification identity scripts/verify_offers.ts:61 |
| 7a31883b-9b1a-40d3-afbe-728ef4459585 | Matches generated verification identity scripts/verify_offers.ts:61 |
| 2fccdb95-b4bf-465f-b14a-ca54bf59bded | Matches generated verification identity scripts/verify_offers.ts:61 |
| 793535f8-87d3-4b0e-ac6b-ecbea3e8f85b | Matches generated verification identity scripts/verify_offers.ts:61 |
| 0a86d8cc-e84f-4d98-b88b-8c34ba0fc13b | Matches generated verification identity scripts/verify_offers.ts:61 |
| 6e7f9fc1-ea73-46a3-861e-dee47585b081 | Matches generated verification identity scripts/verify_offers.ts:61 |
| f18394aa-7d61-44ce-aa38-78503cb42c0e | Matches generated verification identity scripts/verify_offers.ts:61 |
| a966538d-b2fe-4297-b0cb-8eaf3900a665 | Matches generated verification identity scripts/verify_offers.ts:61 |
| ea4fbc9a-6ab3-4de1-a5c1-6d29b6d4f4b3 | Matches generated verification identity scripts/verify_offers.ts:61 |
| 8ebf68b4-b949-4227-8c58-b83ecb08e29a | Matches generated verification identity scripts/verify_offers.ts:61 |
| 7e9a397c-669b-40cd-907e-2d2365ab2562 | Matches generated verification identity scripts/verify_offers.ts:61 |
| 3ec747c2-4e4a-40be-9974-7a65e39b1ee7 | Matches generated verification identity scripts/verify_offers.ts:61 |
| 50d85b51-14a0-478f-b7ec-031ce7f1e638 | Matches generated verification identity scripts/verify_offers.ts:61 |
| 1dffede1-4ccb-4337-a2e4-a8493af4fa89 | Matches generated verification identity scripts/verify_offers.ts:61 |
| 9fc99385-cdb2-4ec7-aa02-107547a7cee4 | Matches generated verification identity scripts/verify_offers.ts:61 |
| 873605dc-6ed2-459c-ad7d-a947127c0545 | Matches generated verification identity scripts/verify_offers.ts:61 |
| ee81e0d1-42bc-454b-8632-cfa142e22fdb | Matches generated verification identity scripts/verify_offers.ts:61 |
| 588b467c-28ac-424f-8d15-faf6029eb18e | Matches generated verification identity scripts/verify_offers.ts:61 |
| d598d7b8-c0ca-4398-b0bf-80309c9e2bbc | Matches generated verification identity scripts/verify_offers.ts:61 |
| a2594782-a185-4eed-b883-ac0d89f12d5e | Matches generated verification identity scripts/verify_offers.ts:61 |
| 509679c1-922d-4fe0-91c4-cef854652dca | Matches generated verification identity scripts/verify_offers.ts:61 |
| 9f100f87-f5fc-4790-94ba-120de835b703 | Matches generated verification identity scripts/verify_offers.ts:61 |
| 1265bcd0-3ae4-42a8-8b11-b38e1c4121ab | Matches generated verification identity scripts/verify_offers.ts:61 |
| 42ddba48-82e7-452f-a0cb-47f5bfa4212f | Matches generated verification identity scripts/verify_offers.ts:61 |
| af60be46-fcc1-484f-a08b-a07a504a7a29 | Matches generated verification identity scripts/verify_offers.ts:61 |
| e8a43f75-56a5-4ed5-92e8-83d9f3343e96 | Matches generated verification identity scripts/verify_offers.ts:61 |
| fd2783ff-4807-4a64-9756-dd1cad841f7a | Matches generated verification identity scripts/verify_offers.ts:61 |
| ed31342a-1003-43ba-9e98-bedd2e7876e9 | Matches generated verification identity scripts/verify_offers.ts:61 |
| 2c20dd5a-06d9-4aa1-bafb-89b52833fe1d | Matches generated verification identity scripts/verify_offers.ts:61 |
| 2fbf7394-8440-4fc3-a0dd-6b99ca735421 | Matches generated verification identity scripts/verify_offers.ts:61 |
| c58015f3-d310-4141-9697-bf1511087b8b | Matches generated verification identity scripts/verify_login.ps1:38 |
| 4c18ab65-745d-493a-9d26-821646f617f6 | Matches generated verification identity scripts/verify_login.ps1:38 |
| 656dda01-814d-4923-8de7-7395fa511417 | Matches generated verification identity scripts/verify_login.ps1:38 |
| 68023b12-1d09-40ac-aef2-7e8f47a31d7c | Matches generated verification identity scripts/verify_login.ps1:38 |
| c2530c5d-4c27-4803-93a2-0e44ea789a19 | Matches generated verification identity scripts/verify_login.ps1:38 |

### Six authorized listings and linked items

| Listing ID | Linked inventory ID | Owner ID | Final decision |
| --- | --- | --- | --- |
| a9ab5be0-5fa1-47c4-98bd-d7aa0e58d18c | 0f088a55-8eac-4205-b3db-eaedd3d81bea | 05fef81e-f006-4936-9570-125f1acc5f6f | KEEP: retained offer involves unproven test account |
| 12ce0e1f-648c-40f7-a889-9036f2e25cf6 | 23685eeb-4498-49f7-b68b-5308ba0d8c1b | 05fef81e-f006-4936-9570-125f1acc5f6f | KEEP: retained offer involves unproven test account |
| 82d19e65-1d5e-4e98-8c88-0274985208dc | 567c2f02-d513-46b1-85a1-bb0bc672c903 | 05fef81e-f006-4936-9570-125f1acc5f6f | KEEP: retained offer involves unproven test account |
| 51b3874c-774d-4393-8aae-3fc24ed42431 | 5d58213f-acbb-4bd0-b1b3-4092ba3ffc95 | 05fef81e-f006-4936-9570-125f1acc5f6f | KEEP: retained offer involves unproven test account |
| 7d5091eb-e384-46fc-9d50-6f2b20a9414d | 6bd60830-17a8-4850-973f-a9949e650170 | 05fef81e-f006-4936-9570-125f1acc5f6f | KEEP: retained offer involves unproven test account |
| 090a9830-1484-44f3-bcc4-a98bf92547fb | 70744d2c-cfd3-40e9-b876-aa33735630f4 | 05fef81e-f006-4936-9570-125f1acc5f6f | KEEP: retained offer involves unproven test account |

### All 17 ambiguous inventory decisions

Image checks covered owned_attire.photo_urls, condition_photo_history[*].photo_url, linked listings.photo_urls and listing_photos attachments. Empty history timestamps/ratings alone do not count as images. No other inventory image/path/attachment columns exist in this local schema.

| Item ID | Owner ID | Proven test owner | Images / columns | Final decision |
| --- | --- | --- | --- | --- |
| 06d9da16-3f05-40e5-aba1-3fe8e0b0d7d2 | 7d57647f-5a45-4d3c-b5b0-5143b3b9103a | No qualifying evidence | linked listings.photo_urls / listing_photos | KEEP: image present |
| 10b78ada-daa0-41d4-bee9-ec9e627bda13 | 896f7feb-bde6-4f33-8a2a-4eb7e40647a6 | No qualifying evidence | photo_urls, condition_photo_history | KEEP: image present |
| 2571b270-1d9b-4553-9fd8-2da1817a8a35 | 896f7feb-bde6-4f33-8a2a-4eb7e40647a6 | No qualifying evidence | photo_urls, condition_photo_history | KEEP: image present |
| 3f62fcaf-5128-4e0a-ac18-a3b156a5a9f8 | af60be46-fcc1-484f-a08b-a07a504a7a29 | Yes; account evidence above | None | KEEP: references non-targeted listing; strict dependency rule |
| 3f88d88b-791b-461a-9d91-a1bd00403161 | 291fa5a1-d801-576e-8b26-d76e01016836 | No qualifying evidence | None | KEEP: owner not proven test |
| 470de5a9-121c-449e-aeea-92c65d731fe1 | 7d57647f-5a45-4d3c-b5b0-5143b3b9103a | No qualifying evidence | linked listings.photo_urls / listing_photos | KEEP: image present |
| 5e86214c-fa1f-4ebd-a6d8-62d1c2b0eefe | 05fef81e-f006-4936-9570-125f1acc5f6f | Yes; account evidence above | linked listings.photo_urls / listing_photos | KEEP: image present |
| 92a62237-03de-47bb-9027-0cf8daee45c4 | 38255f1d-df55-5b03-85b7-3699325bc140 | No qualifying evidence | None | KEEP: owner not proven test |
| 9407edb6-1d65-4995-be9c-03b3a0bb6a17 | af60be46-fcc1-484f-a08b-a07a504a7a29 | Yes; account evidence above | None | KEEP: references non-targeted listing; strict dependency rule |
| 99671a51-8314-47be-b84e-48cb442c0f62 | 27906419-2410-5711-b4c7-0700c19c646d | No qualifying evidence | None | KEEP: owner not proven test |
| 9d686e68-858f-4559-8a93-f08c7fd7e636 | af60be46-fcc1-484f-a08b-a07a504a7a29 | Yes; account evidence above | None | KEEP: references non-targeted listing; strict dependency rule |
| b2aea865-a43c-497b-a05e-d9fa41274702 | ed8248a2-23d8-45b7-99b3-0d8aee33d572 | No qualifying evidence | None | KEEP: owner not proven test |
| bd365631-0b34-58de-b2b7-c95e2424525e | 899040d8-a10d-5c2f-b1f3-961806865dc1 | No qualifying evidence | None | KEEP: owner not proven test |
| e00dc72c-7ada-45ee-a90a-515b61afea39 | 27906419-2410-5711-b4c7-0700c19c646d | No qualifying evidence | None | KEEP: owner not proven test |
| e4caff54-1e30-4f9a-9e16-bfe8635cece8 | 38255f1d-df55-5b03-85b7-3699325bc140 | No qualifying evidence | None | KEEP: owner not proven test |
| f753939f-6a03-4342-a027-cc2497962cee | 896f7feb-bde6-4f33-8a2a-4eb7e40647a6 | No qualifying evidence | photo_urls, condition_photo_history | KEEP: image present |
| fd5acc8f-da20-4d2b-b335-cbe271e0cffc | 7d57647f-5a45-4d3c-b5b0-5143b3b9103a | No qualifying evidence | linked listings.photo_urls / listing_photos | KEEP: image present |

### Dependent groups

Counts include recursively reached non-targeted listings/items; those rows were retained. Zero counts explicitly include tables with no matching references. FK metadata and reference-column scan found no separate offer-log or per-entity notification table; trade_events and audit_events were checked, and user_notification_state has only account references.

| Table | Matching rows | Any non-test / unproven user | Any non-target listing | Deleted |
| --- | --- | --- | --- | --- |
| app_settings | 0 | No | No | 0 |
| attire_usage_history | 0 | No | No | 0 |
| audit_events | 0 | No | No | 0 |
| budget_line_items | 0 | No | No | 0 |
| calendar_entries | 0 | No | No | 0 |
| characters | 0 | No | No | 0 |
| chat_messages | 0 | No | No | 0 |
| chat_threads | 1 | Yes | Yes | 0 |
| commitment_change_log | 0 | No | No | 0 |
| components | 0 | No | No | 0 |
| contest_criteria | 0 | No | No | 0 |
| contest_opt_ins | 0 | No | No | 0 |
| diary_entries | 0 | No | No | 0 |
| email_otp_requests | 0 | No | No | 0 |
| event_participant_applications | 0 | No | No | 0 |
| events | 0 | No | No | 0 |
| group_meetups | 0 | No | No | 0 |
| guest_logistics | 0 | No | No | 0 |
| holder_verification_records | 0 | No | No | 0 |
| inventory_item_history | 0 | No | No | 0 |
| invite_meetup_participants | 0 | No | No | 0 |
| invite_meetups | 0 | No | No | 0 |
| item_ownership_history | 0 | No | No | 0 |
| listing_photos | 0 | No | No | 0 |
| listings | 9 | No | Yes | 0 |
| live_location_sessions | 0 | No | No | 0 |
| marketplace_strikes | 0 | No | No | 0 |
| marketplace_user_status | 0 | No | No | 0 |
| meetup_members | 0 | No | No | 0 |
| offer_items | 0 | No | No | 0 |
| outfit_corrections | 0 | No | No | 0 |
| owned_attire | 9 | No | Yes | 0 |
| permitted_categories | 0 | No | No | 0 |
| pgmigrations | 0 | No | No | 0 |
| portfolio_photos | 0 | No | No | 0 |
| project_milestones | 0 | No | No | 0 |
| projects | 0 | No | No | 0 |
| public_event_listings | 0 | No | No | 0 |
| sessions | 0 | No | No | 0 |
| structured_offers | 8 | Yes | Yes | 0 |
| tasks | 0 | No | No | 0 |
| trade_events | 0 | No | No | 0 |
| trade_items | 0 | No | No | 0 |
| trades | 0 | No | No | 0 |
| transaction_milestones | 0 | No | No | 0 |
| user_marketplace_participant_types | 0 | No | No | 0 |
| user_notification_state | 0 | No | No | 0 |
| users | 0 | No | No | 0 |
| value_references | 0 | No | No | 0 |
| variant_components | 0 | No | No | 0 |
| variants | 0 | No | No | 0 |

### Every retained dependent row

| Table | ID | Non-test / unproven user IDs | Non-target listing IDs | Non-target item IDs | Blocker |
| --- | --- | --- | --- | --- | --- |
| listings | 7b9f1c5e-b7d2-4ddb-b32e-fe43989340f9 |  | 7b9f1c5e-b7d2-4ddb-b32e-fe43989340f9 |  | Mixed or outside authorized deletion set |
| listings | 5c44a274-585d-49d4-82df-ce383f3f4268 |  | 5c44a274-585d-49d4-82df-ce383f3f4268 |  | Mixed or outside authorized deletion set |
| listings | 99a2cd12-de19-4cb5-bb6a-1a602c6d6c5d |  | 99a2cd12-de19-4cb5-bb6a-1a602c6d6c5d |  | Mixed or outside authorized deletion set |
| listings | a9ab5be0-5fa1-47c4-98bd-d7aa0e58d18c |  |  |  | Retained incoming structured_offers.listing_id |
| listings | 12ce0e1f-648c-40f7-a889-9036f2e25cf6 |  |  |  | Retained incoming structured_offers.listing_id |
| listings | 82d19e65-1d5e-4e98-8c88-0274985208dc |  |  |  | Retained incoming structured_offers.listing_id |
| listings | 51b3874c-774d-4393-8aae-3fc24ed42431 |  |  |  | Retained incoming structured_offers.listing_id |
| listings | 7d5091eb-e384-46fc-9d50-6f2b20a9414d |  |  |  | Retained incoming structured_offers.listing_id |
| listings | 090a9830-1484-44f3-bcc4-a98bf92547fb |  |  |  | Retained incoming structured_offers.listing_id |
| owned_attire | 3f62fcaf-5128-4e0a-ac18-a3b156a5a9f8 |  | 99a2cd12-de19-4cb5-bb6a-1a602c6d6c5d |  | Mixed or outside authorized deletion set |
| owned_attire | 9d686e68-858f-4559-8a93-f08c7fd7e636 |  | 5c44a274-585d-49d4-82df-ce383f3f4268 |  | Mixed or outside authorized deletion set |
| owned_attire | 9407edb6-1d65-4995-be9c-03b3a0bb6a17 |  | 7b9f1c5e-b7d2-4ddb-b32e-fe43989340f9 |  | Mixed or outside authorized deletion set |
| owned_attire | 70744d2c-cfd3-40e9-b876-aa33735630f4 |  |  |  | Retained incoming listings.item_id |
| owned_attire | 23685eeb-4498-49f7-b68b-5308ba0d8c1b |  |  |  | Retained incoming listings.item_id |
| owned_attire | 5d58213f-acbb-4bd0-b1b3-4092ba3ffc95 |  |  |  | Retained incoming listings.item_id |
| owned_attire | 6bd60830-17a8-4850-973f-a9949e650170 |  |  |  | Retained incoming listings.item_id |
| owned_attire | 567c2f02-d513-46b1-85a1-bb0bc672c903 |  |  |  | Retained incoming listings.item_id |
| owned_attire | 0f088a55-8eac-4205-b3db-eaedd3d81bea |  |  |  | Retained incoming listings.item_id |
| structured_offers | 04c492b3-2d9b-44cf-9e58-3bd524ea9e95 | 26acf9d5-99d8-4c5c-a90f-d8802facbee7 |  |  | Mixed or outside authorized deletion set |
| structured_offers | 0b48daba-4a15-4eb4-8932-8d7b404aa44b | 26acf9d5-99d8-4c5c-a90f-d8802facbee7 |  |  | Mixed or outside authorized deletion set |
| structured_offers | 0e5b4f92-eecb-4d7b-b9a4-8d95607cd58e | 26acf9d5-99d8-4c5c-a90f-d8802facbee7 |  |  | Mixed or outside authorized deletion set |
| structured_offers | 2efb764b-618d-4606-9180-2ef213543efd | 26acf9d5-99d8-4c5c-a90f-d8802facbee7 |  |  | Mixed or outside authorized deletion set |
| structured_offers | 813671a0-4c76-4ee3-8be1-7681c450b2be | 7d57647f-5a45-4d3c-b5b0-5143b3b9103a |  |  | Mixed or outside authorized deletion set |
| structured_offers | c6154ad7-535f-42dc-8339-234bf76502dd | 26acf9d5-99d8-4c5c-a90f-d8802facbee7 |  |  | Mixed or outside authorized deletion set |
| structured_offers | ca116b4f-ce40-40b6-8ab7-120de32528ea | 26acf9d5-99d8-4c5c-a90f-d8802facbee7 | 99a2cd12-de19-4cb5-bb6a-1a602c6d6c5d |  | Mixed or outside authorized deletion set |
| structured_offers | ff5ec2f8-92b2-49b3-aa20-7dcc8d8a8709 | 26acf9d5-99d8-4c5c-a90f-d8802facbee7 |  |  | Mixed or outside authorized deletion set |
| chat_threads | 1603513d-e1bd-4d37-b3a6-f06c4dbcb87e | 7d57647f-5a45-4d3c-b5b0-5143b3b9103a | 7b9f1c5e-b7d2-4ddb-b32e-fe43989340f9 |  | Mixed or outside authorized deletion set |

Seven offers directly reference the six test listings: six involve account 26acf9d5-99d8-4c5c-a90f-d8802facbee7 and one involves account 7d57647f-5a45-4d3c-b5b0-5143b3b9103a. Neither account has qualifying evidence from the reviewed verification scripts or prior proven-test rows. Deleting these listings would CASCADE-delete retained offers, so all six listings and six linked items stay. Three otherwise eligible ambiguous items reference non-target listings through original_project_ref and/or listings.item_id; those listing/item pairs stay. One further ambiguous item has a proven test owner but linked listing images. All 17 stay.

### Backup, transaction and verification

Backup directory is outside the backend repository and outside Temp:

- `C:\Users\Alord\OneDrive\Documents\School\MOR\Concept\ACCEPTED COSPLAY CONTENTS\CosForge_System - Copy\forgemind-backups\clean2-backup-2026-11-07.json`
- Earlier backup copied byte-for-byte: `C:\Users\Alord\OneDrive\Documents\School\MOR\Concept\ACCEPTED COSPLAY CONTENTS\CosForge_System - Copy\forgemind-backups\flow1-backup-1794033871743.json`

CLEAN-2 backup contains an empty plannedDeletionRows set and full retained audit-candidate rows for safety. Backup JSON was parsed successfully; earlier backup copy SHA-256 was matched. Neither backup is committed.

One SERIALIZABLE READ ONLY transaction rechecked the complete dry-run fingerprint and committed with zero mutations because the deletion plan was empty. No DELETE statement ran. Before/after counts: listings 20/20, owned_attire 25/25, structured_offers 19/19; all other tables also unchanged. No user accounts deleted. Full row contents across every public table matched before/after; this is stronger than unchanged owner counts. Per-table before/after counts and the non-test-owner baseline are in [CLEAN-2-result.json](CLEAN-2-result.json).

Marketplace verification used listingsRouter.ts joins to permitted_categories/users, active/passed/not-removed filters, shared seed seller exclusion and creation/ID sort across the entire default feed: 14 rows. My Items used inventoryService.ts exact per-owner SELECT/WHERE/ORDER BY for every account: 25 rows. No IDs were deleted, so absence of deleted IDs is vacuous; the goal of removing the six titles is NOT fulfilled because the strict retention rule blocks them. The feed still contains all six Test Varchar Fix Item listings listed above. Remaining test-account inventory IDs and remaining test-like listing IDs are fully listed in CLEAN-2-result.json; no other test-like listing titles/descriptions were found.

No application code, mobile or AI files changed. No push. The AGENTS.md framework PDF read could not run because Python was unavailable, including approved execution; no application changes depend on that framework.


## CLEAN-3 dry run — 2026-11-07

EXECUTED-AND-VERIFIED read-only audit. Guard: 127.0.0.1, development, forgemind_dev. Six listings match authorized title, description, price, seller ID and 2026-10-24 date. Seven pending purchase offers reference no other item, including through offer_items. Six linked items are seller-owned. All public-table columns (including JSON/text), foreign keys and user triggers inspected: no additional dependents or triggers found. Counts and every selected ID: [CLEAN-3-dry-run.json](CLEAN-3-dry-run.json). Restoration is unnecessary. All 17 ambiguous items retained: THROWAWAY_ACCOUNTS=[].

### CLEAN-3 outcome

EXECUTED-AND-VERIFIED. One SERIALIZABLE transaction, with all public tables locked against concurrent writes, deleted exactly the dry-run rows. Full-row backup before deletion: C:\Users\Alord\OneDrive\Documents\School\MOR\Concept\ACCEPTED COSPLAY CONTENTS\CosForge_System - Copy\forgemind-backups\clean3-backup-1794038069268.json. No constraints or triggers disabled; no user accounts deleted.

| Table | Before | Deleted | After |
| --- | --- | --- | --- |
| listings | 20 | 6 | 14 |
| owned_attire | 25 | 6 | 19 |
| structured_offers | 19 | 7 | 12 |

Other tables: zero deletions. No attached chats, messages, notifications, logs, photos or histories existed. No non-target item referenced by any of the seven pending purchase offers: restored=0, before/after statuses unchanged. Pending withdrawal in src/marketplace/offersRouter.ts only changes the offer status; no inventory release applies. Every retained row in every public table was compared in full before commit and re-read after commit; all unchanged. Per-account before/after inventory and listing counts are in CLEAN-3-result.json; authorized offer removals affect two proposer accounts, with all their other rows retained.

Marketplace SQL uses the same joins and filters as listingsRouter.ts (active, passed, no removed_at, shared seed exclusion), across all pages: 8 visible; zero test listings. My Items SQL uses inventoryService.ts user_id filter and creation ordering for every account. No test title remains anywhere in listings. No UI was run.

Ambiguous items: all 17 retained because THROWAWAY_ACCOUNTS=[]. IDs, names, owner IDs, dates, image presence (including linked listing images) and references are recorded in CLEAN-3-dry-run.json; display names appear only in the user report. Nothing was blocked by a constraint. Python was unavailable; Node completed database work.
