# Implementation Plan: Two-Party Marketplace Offer Confirmation (M2-OFFER-CONFIRM)

**Feature**: Dual-confirmation flow for marketplace purchase/trade offers  
**Design Document**: `.agents/tasks/offer-confirm-design.md`  
**Target**: Backend (Node.js/TypeScript/Express/PostgreSQL) + Mobile (React Native/Expo v58)

---

## Implementation Steps

- [ ] 1. **Create Migration 026: Add confirmation timestamps and extend constraints**
      
      Add `proposer_confirmed_at` and `recipient_confirmed_at` TIMESTAMPTZ columns to `structured_offers` table. Extend status CHECK constraint to include `'awaiting_confirmation'` and `'completed'`. Extend `audit_events.action` CHECK constraint to include `'confirm_buyer'`, `'confirm_seller'`, and `'complete'`.
      
      **Files**: 
      - `forgemind-backend/migrations/026_offer_two_party_confirmation.js` (create new)
      
      **SQL Operations**:
      ```sql
      -- Add confirmation timestamp columns (mirrors trades table pattern)
      ALTER TABLE structured_offers
        ADD COLUMN proposer_confirmed_at TIMESTAMPTZ NULL,
        ADD COLUMN recipient_confirmed_at TIMESTAMPTZ NULL;
      
      COMMENT ON COLUMN structured_offers.proposer_confirmed_at IS
        'Timestamp when proposer (buyer) confirmed the deal. NULL until confirmed. Mirrors trades.proposer_confirmed_at.';
      COMMENT ON COLUMN structured_offers.recipient_confirmed_at IS
        'Timestamp when recipient (seller) confirmed the deal. NULL until confirmed. Mirrors trades.recipient_confirmed_at.';
      
      -- Extend status constraint to include new states
      ALTER TABLE structured_offers DROP CONSTRAINT IF EXISTS structured_offers_status_check;
      ALTER TABLE structured_offers ADD CONSTRAINT structured_offers_status_check
        CHECK (status IN ('pending', 'accepted', 'awaiting_confirmation', 'completed', 'declined', 'withdrawn'));
      
      -- Extend audit_events.action constraint to support confirmation actions
      ALTER TABLE audit_events DROP CONSTRAINT IF EXISTS audit_events_action_check;
      ALTER TABLE audit_events ADD CONSTRAINT audit_events_action_check
        CHECK (action IN ('create', 'update', 'delete', 'access', 'export', 'verify', 
                          'confirm_buyer', 'confirm_seller', 'complete'));
      ```
      
      **Rollback**:
      ```sql
      ALTER TABLE structured_offers DROP COLUMN proposer_confirmed_at;
      ALTER TABLE structured_offers DROP COLUMN recipient_confirmed_at;
      
      ALTER TABLE structured_offers DROP CONSTRAINT IF EXISTS structured_offers_status_check;
      ALTER TABLE structured_offers ADD CONSTRAINT structured_offers_status_check
        CHECK (status IN ('pending', 'accepted', 'declined', 'withdrawn'));
      
      ALTER TABLE audit_events DROP CONSTRAINT IF EXISTS audit_events_action_check;
      ALTER TABLE audit_events ADD CONSTRAINT audit_events_action_check
        CHECK (action IN ('create', 'update', 'delete', 'access', 'export', 'verify'));
      ```
      
      **Verify**: Run migration and confirm no syntax errors:
      ```bash
      cd forgemind-backend && npm run migrate:up
      ```

- [ ] 2. **Backend: Add custom error classes to offersRouter.ts**
      
      Add `OwnershipChangedError` and `ItemReservedError` typed error classes for marketplace-specific error handling. These enable `completeOfferInternal()` to throw typed errors that callers can catch and map to appropriate HTTP responses.
      
      **Files**: 
      - `forgemind-backend/src/marketplace/offersRouter.ts` (modify, top section after imports)
      
      **Add after imports**:
      ```typescript
      class OwnershipChangedError extends Error {
        constructor(message: string) {
          super(message);
          this.name = 'OwnershipChangedError';
        }
      }
      
      class ItemReservedError extends Error {
        constructor(message: string) {
          super(message);
          this.name = 'ItemReservedError';
        }
      }
      ```
      
      **Verify**: Run TypeScript compilation check:
      ```bash
      cd forgemind-backend && npm run typecheck
      ```

- [ ] 3. **Backend: Update type definitions in offersRouter.ts**
      
      Extend `OfferStatus` type to include `'awaiting_confirmation'` and `'completed'`. Add `proposer_confirmed_at` and `recipient_confirmed_at` fields to `OfferRow` interface.
      
      **Files**: 
      - `forgemind-backend/src/marketplace/offersRouter.ts` (modify, type definitions section)
      
      **Change**:
      ```typescript
      // OLD:
      type OfferStatus = 'pending' | 'accepted' | 'declined' | 'withdrawn';
      
      // NEW:
      type OfferStatus = 'pending' | 'accepted' | 'awaiting_confirmation' | 'completed' | 'declined' | 'withdrawn';
      
      // Add to OfferRow interface:
      interface OfferRow {
        // ... existing fields ...
        proposer_confirmed_at: Date | null;
        recipient_confirmed_at: Date | null;
      }
      ```
      
      **Verify**: Run TypeScript compilation check:
      ```bash
      cd forgemind-backend && npm run typecheck
      ```

- [ ] 4. **Backend: Update formatOffer() helper function**
      
      Add `proposer_confirmed_at` and `recipient_confirmed_at` to the response object returned by `formatOffer()`. Convert timestamps to ISO strings (or null).
      
      **Files**: 
      - `forgemind-backend/src/marketplace/offersRouter.ts` (modify, `formatOffer` function near end of file)
      
      **Add to return object**:
      ```typescript
      function formatOffer(row: OfferRow): Record<string, any> {
        return {
          // ... existing fields ...
          proposer_confirmed_at: row.proposer_confirmed_at ? row.proposer_confirmed_at.toISOString() : null,
          recipient_confirmed_at: row.recipient_confirmed_at ? row.recipient_confirmed_at.toISOString() : null,
          // ... rest of fields ...
        };
      }
      ```
      
      **Verify**: Run TypeScript compilation check:
      ```bash
      cd forgemind-backend && npm run typecheck
      ```

- [ ] 5. **Backend: Modify POST /offers/:offer_id/accept endpoint**
      
      Update the accept endpoint to branch on `offer_type`. For commission offers, set status to `'accepted'` (terminal, no confirmation flow). For purchase/trade offers, query `listings.item_id`, validate item ownership and availability (`availability_status = 'free'`), then set status to `'awaiting_confirmation'`.
      
      **Files**: 
      - `forgemind-backend/src/marketplace/offersRouter.ts` (modify, `POST /:offer_id/accept` handler around line 245)
      
      **Logic Changes**:
      
      1. **Load offer with listing data** (replace existing offer query):
         ```typescript
         const offerRows = await query<OfferRow & { seller_user_id: string; item_id: string | null; listing_status: string }>(
           `SELECT o.*, l.seller_user_id, l.item_id, l.listing_status
              FROM structured_offers o
              JOIN listings l ON l.listing_id = o.listing_id
             WHERE o.offer_id = $1`,
           [req.params.offer_id]
         );
         ```
      
      2. **Add validation after seller/status checks**:
         ```typescript
         // Verify listing is active
         if (offer.listing_status !== 'active') {
           res.status(400).json({ error: 'listing_not_active', message: 'This listing is no longer active.' });
           return;
         }
         ```
      
      3. **Branch on offer_type** (replace the existing UPDATE statement):
         ```typescript
         if (offer.offer_type === 'commission') {
           // Commission offers: terminal accepted state, no confirmation flow
           const updated = await query<OfferRow>(
             `UPDATE structured_offers
                 SET status = 'accepted', responded_at = NOW(), updated_at = NOW()
               WHERE offer_id = $1
               RETURNING *`,
             [req.params.offer_id]
           );
           res.json(formatOffer(updated[0]));
           return;
         }
         
         // Purchase/Trade offers: validate item and enter confirmation flow
         if (!offer.item_id) {
           res.status(400).json({ 
             error: 'no_inventory_item', 
             message: 'This listing is not linked to an inventory item' 
           });
           return;
         }
         
         // Use transaction with FOR UPDATE for purchase/trade (existing pattern)
         try {
           const updated = await withTransaction(async (client) => {
             // Lock listing row
             await client.query('SELECT listing_id FROM listings WHERE listing_id = $1 FOR UPDATE', [
               offer.listing_id,
             ]);
             
             // Check for existing accepted offer (prevent double-accept on same listing)
             const existingAccepted = await client.query<{ offer_id: string }>(
               `SELECT offer_id FROM structured_offers
                 WHERE listing_id = $1 AND status IN ('accepted', 'awaiting_confirmation', 'completed') AND offer_id != $2`,
               [offer.listing_id, offer.offer_id]
             );
             
             if (existingAccepted.rows.length > 0) {
               throw new Error('CONFLICT');
             }
             
             // Query and lock the item
             const itemRows = await client.query<{ attire_id: string; user_id: string; availability_status: string }>(
               `SELECT attire_id, user_id, availability_status
                  FROM owned_attire
                 WHERE attire_id = $1
                   FOR UPDATE`,
               [offer.item_id]
             );
             
             if (itemRows.rows.length === 0) {
               throw new Error('ITEM_DELETED');
             }
             
             const item = itemRows.rows[0];
             
             // Verify ownership (item still belongs to seller)
             if (item.user_id !== offer.seller_user_id) {
               throw new Error('OWNERSHIP_CHANGED');
             }
             
             // Verify availability (only 'free' items are tradeable)
             if (item.availability_status !== 'free') {
               throw new Error('ITEM_NOT_AVAILABLE');
             }
             
             // Accept offer and transition to awaiting_confirmation
             const result = await client.query<OfferRow>(
               `UPDATE structured_offers
                   SET status = 'awaiting_confirmation', responded_at = NOW(), updated_at = NOW()
                 WHERE offer_id = $1
                 RETURNING *`,
               [req.params.offer_id]
             );
             
             return result.rows[0];
           });
           
           res.json(formatOffer(updated));
         } catch (error) {
           if (error instanceof Error) {
             if (error.message === 'CONFLICT') {
               res.status(409).json({
                 error: 'offer_already_accepted',
                 message: 'Another offer is already accepted on this listing.'
               });
               return;
             }
             if (error.message === 'ITEM_DELETED') {
               res.status(400).json({ 
                 error: 'item_deleted', 
                 message: 'Item no longer exists' 
               });
               return;
             }
             if (error.message === 'OWNERSHIP_CHANGED') {
               res.status(400).json({ 
                 error: 'ownership_changed', 
                 message: 'Item no longer belongs to seller' 
               });
               return;
             }
             if (error.message === 'ITEM_NOT_AVAILABLE') {
               res.status(400).json({ 
                 error: 'item_not_available', 
                 message: 'Item is not available for sale' 
               });
               return;
             }
           }
           throw error;
         }
         ```
      
      **Verify**: Run TypeScript compilation check:
      ```bash
      cd forgemind-backend && npm run typecheck
      ```

- [ ] 6. **Backend: Modify POST /offers/:offer_id/withdraw endpoint**
      
      Extend withdrawal rules to allow either party (buyer or seller) to withdraw during `'awaiting_confirmation'` status. Buyer can withdraw when `'pending'` (existing rule unchanged).
      
      **Files**: 
      - `forgemind-backend/src/marketplace/offersRouter.ts` (modify, `POST /:offer_id/withdraw` handler around line 385)
      
      **Replace authorization check**:
      ```typescript
      // OLD (proposer only, pending only):
      if (offer.proposer_user_id !== caller.user_id) {
        res.status(403).json({ error: 'forbidden', message: 'Only the proposer can withdraw this offer.' });
        return;
      }
      
      if (offer.status !== 'pending') {
        res.status(400).json({ error: 'invalid_status', message: 'Only pending offers can be withdrawn.' });
        return;
      }
      
      // NEW (either party during confirmation):
      if (offer.status === 'pending') {
        // Pending: proposer only (existing rule)
        if (offer.proposer_user_id !== caller.user_id) {
          res.status(403).json({ error: 'forbidden', message: 'Only the proposer can withdraw pending offers.' });
          return;
        }
      } else if (offer.status === 'awaiting_confirmation') {
        // Awaiting confirmation: either party can withdraw
        // Need to load seller_user_id via JOIN
        const offerWithSeller = await query<OfferRow & { seller_user_id: string }>(
          `SELECT o.*, l.seller_user_id
             FROM structured_offers o
             JOIN listings l ON l.listing_id = o.listing_id
            WHERE o.offer_id = $1`,
          [req.params.offer_id]
        );
        
        const enrichedOffer = offerWithSeller[0];
        const isParty = (enrichedOffer.proposer_user_id === caller.user_id) || (enrichedOffer.seller_user_id === caller.user_id);
        
        if (!isParty) {
          res.status(403).json({ error: 'forbidden', message: 'Only parties to this offer can withdraw it.' });
          return;
        }
      } else {
        // Other statuses: cannot withdraw
        res.status(400).json({ error: 'invalid_status', message: 'This offer cannot be withdrawn.' });
        return;
      }
      ```
      
      **Verify**: Run TypeScript compilation check:
      ```bash
      cd forgemind-backend && npm run typecheck
      ```

- [ ] 7. **Backend: Create completeOfferInternal() helper function**
      
      Add internal function that atomically transfers item ownership and marks offer completed. Follows the transaction pattern from `trades/tradeService.ts` `completeTradeInternal()` function (around line 577). Uses FOR UPDATE locking, verifies ownership and availability, updates `owned_attire`, writes to `inventory_item_history` (not `item_ownership_history`), marks offer completed, marks listing as sold, and writes audit event.
      
      **Files**: 
      - `forgemind-backend/src/marketplace/offersRouter.ts` (add new function after the route handlers, before `formatOffer`)
      
      **Add function**:
      ```typescript
      /**
       * Internal helper: Complete marketplace offer by transferring ownership.
       * Called when both parties have confirmed.
       * Mirrors completeTradeInternal() pattern from trades/tradeService.ts.
       */
      async function completeOfferInternal(
        client: any, // PoolClient type from pg
        offerId: string,
        attireId: string,
        listingId: string,
        sellerUserId: string,
        buyerUserId: string
      ): Promise<void> {
        // Lock the item row
        const itemRows = await client.query<{ attire_id: string; user_id: string; availability_status: string }>(
          `SELECT attire_id, user_id, availability_status
             FROM owned_attire
            WHERE attire_id = $1
              FOR UPDATE`,
          [attireId]
        );
        
        if (itemRows.rows.length === 0) {
          throw new Error('Item no longer exists');
        }
        
        const item = itemRows.rows[0];
        
        // Verify current ownership (may have changed via trade between accept and confirm)
        if (item.user_id !== sellerUserId) {
          throw new OwnershipChangedError('Item ownership changed since offer was accepted');
        }
        
        // Verify availability (must be 'free' only - not 'reserved' or 'committed')
        if (item.availability_status !== 'free') {
          throw new ItemReservedError(`Item is not available (status: ${item.availability_status})`);
        }
        
        // Transfer ownership
        await client.query(
          `UPDATE owned_attire
              SET user_id = $1,
                  availability_status = 'free'
            WHERE attire_id = $2`,
          [buyerUserId, attireId]
        );
        
        // Write to inventory_item_history (marketplace audit trail)
        await client.query(
          `INSERT INTO inventory_item_history 
             (item_id, from_user_id, to_user_id, reason, listing_id, offer_id, created_at)
           VALUES 
             ($1, $2, $3, 'sale', $4, $5, NOW())`,
          [attireId, sellerUserId, buyerUserId, listingId, offerId]
        );
        
        // Mark offer completed
        await client.query(
          `UPDATE structured_offers
              SET status = 'completed',
                  updated_at = NOW()
            WHERE offer_id = $1`,
          [offerId]
        );
        
        // Mark listing as sold
        await client.query(
          `UPDATE listings
              SET listing_status = 'sold',
                  updated_at = NOW()
            WHERE listing_id = $1
              AND listing_status = 'active'`,
          [listingId]
        );
        
        // Write audit event for completion
        await client.query(
          `INSERT INTO audit_events 
             (actor_user_id, entity_type, entity_id, action, details, created_at)
           VALUES 
             (NULL, 'offer', $1, 'complete', $2, NOW())`,
          [offerId, JSON.stringify({ action: 'complete', item_transferred: attireId })]
        );
      }
      ```
      
      **Verify**: Run TypeScript compilation check:
      ```bash
      cd forgemind-backend && npm run typecheck
      ```

- [ ] 8. **Backend: Create POST /offers/:offer_id/confirm-buyer endpoint**
      
      Add new endpoint for buyer to confirm the deal. Load offer with listing data (need `item_id` and `seller_user_id`). Verify caller is buyer, status is `'awaiting_confirmation'`, and buyer has not already confirmed (idempotency). Set `proposer_confirmed_at = NOW()`. Write audit event with action `'confirm_buyer'`. Check if both parties confirmed; if so, call `completeOfferInternal()` with proper error handling.
      
      **Files**: 
      - `forgemind-backend/src/marketplace/offersRouter.ts` (add new route handler after withdraw endpoint)
      
      **Add endpoint**:
      ```typescript
      /**
       * POST /marketplace/offers/:offer_id/confirm-buyer
       * Buyer confirms they are ready to finalize the deal.
       * If both parties confirmed, triggers completion and ownership transfer.
       */
      offersRouter.post('/:offer_id/confirm-buyer', async (req: Request, res: Response) => {
        const session = await requireSession(req, res);
        if (!session) return;
        
        const caller = await requireMarketplaceUser(req, res);
        if (!caller) return;
        
        try {
          const result = await withTransaction(async (client) => {
            // Load offer with listing data (need seller_user_id and item_id for completion)
            const offerRows = await client.query<OfferRow & { seller_user_id: string; item_id: string | null }>(
              `SELECT o.*, l.seller_user_id, l.item_id
                 FROM structured_offers o
                 JOIN listings l ON l.listing_id = o.listing_id
                WHERE o.offer_id = $1
                  FOR UPDATE OF o`,
              [req.params.offer_id]
            );
            
            if (offerRows.rows.length === 0) {
              return { error: 'offer_not_found', message: 'Offer not found.' };
            }
            
            const offer = offerRows.rows[0];
            
            // Verify caller is buyer
            if (offer.proposer_user_id !== caller.user_id) {
              return { error: 'forbidden', message: 'Only the buyer can confirm.' };
            }
            
            // Verify status
            if (offer.status !== 'awaiting_confirmation') {
              return { error: 'invalid_status', message: 'This offer is not awaiting confirmation.' };
            }
            
            // Idempotency check: if buyer already confirmed, return current state
            if (offer.proposer_confirmed_at) {
              return { success: true, offer };
            }
            
            // Set buyer confirmation timestamp
            await client.query(
              `UPDATE structured_offers
                  SET proposer_confirmed_at = NOW(), updated_at = NOW()
                WHERE offer_id = $1`,
              [req.params.offer_id]
            );
            
            // Write audit event
            await client.query(
              `INSERT INTO audit_events 
                 (actor_user_id, entity_type, entity_id, action, details, created_at)
               VALUES 
                 ($1, 'offer', $2, 'confirm_buyer', $3, NOW())`,
              [caller.user_id, offer.offer_id, JSON.stringify({ confirmed_at: new Date().toISOString() })]
            );
            
            // Check if both parties confirmed
            if (offer.recipient_confirmed_at) {
              // Both confirmed - complete the offer
              if (!offer.item_id) {
                throw new Error('Cannot complete offer: listing has no inventory item');
              }
              
              await completeOfferInternal(
                client,
                offer.offer_id,
                offer.item_id,
                offer.listing_id,
                offer.seller_user_id,
                offer.proposer_user_id
              );
            }
            
            // Reload offer to get updated state
            const updatedRows = await client.query<OfferRow>(
              'SELECT * FROM structured_offers WHERE offer_id = $1',
              [req.params.offer_id]
            );
            
            return { success: true, offer: updatedRows.rows[0] };
          });
          
          if ('error' in result) {
            const statusCode = result.error === 'offer_not_found' ? 404 : 
                               result.error === 'forbidden' ? 403 : 400;
            res.status(statusCode).json({ error: result.error, message: result.message });
            return;
          }
          
          res.json(formatOffer(result.offer));
        } catch (error) {
          if (error instanceof OwnershipChangedError) {
            res.status(400).json({ error: 'ownership_changed', message: error.message });
          } else if (error instanceof ItemReservedError) {
            res.status(400).json({ error: 'item_reserved', message: error.message });
          } else {
            console.error('[confirm-buyer] Unexpected error:', error);
            res.status(500).json({ error: 'internal_error', message: 'An unexpected error occurred.' });
          }
        }
      });
      ```
      
      **Verify**: Run TypeScript compilation check:
      ```bash
      cd forgemind-backend && npm run typecheck
      ```

- [ ] 9. **Backend: Create POST /offers/:offer_id/confirm-seller endpoint**
      
      Add new endpoint for seller to confirm the deal. Mirror of confirm-buyer endpoint. Load offer with listing data, verify caller is seller (via `seller_user_id` from JOIN), status is `'awaiting_confirmation'`, and seller has not already confirmed (idempotency). Set `recipient_confirmed_at = NOW()`. Write audit event with action `'confirm_seller'`. Check if both parties confirmed; if so, call `completeOfferInternal()`.
      
      **Files**: 
      - `forgemind-backend/src/marketplace/offersRouter.ts` (add new route handler after confirm-buyer)
      
      **Add endpoint**:
      ```typescript
      /**
       * POST /marketplace/offers/:offer_id/confirm-seller
       * Seller confirms they are ready to transfer ownership.
       * If both parties confirmed, triggers completion and ownership transfer.
       */
      offersRouter.post('/:offer_id/confirm-seller', async (req: Request, res: Response) => {
        const session = await requireSession(req, res);
        if (!session) return;
        
        const caller = await requireMarketplaceUser(req, res);
        if (!caller) return;
        
        try {
          const result = await withTransaction(async (client) => {
            // Load offer with listing data
            const offerRows = await client.query<OfferRow & { seller_user_id: string; item_id: string | null }>(
              `SELECT o.*, l.seller_user_id, l.item_id
                 FROM structured_offers o
                 JOIN listings l ON l.listing_id = o.listing_id
                WHERE o.offer_id = $1
                  FOR UPDATE OF o`,
              [req.params.offer_id]
            );
            
            if (offerRows.rows.length === 0) {
              return { error: 'offer_not_found', message: 'Offer not found.' };
            }
            
            const offer = offerRows.rows[0];
            
            // Verify caller is seller
            if (offer.seller_user_id !== caller.user_id) {
              return { error: 'forbidden', message: 'Only the seller can confirm.' };
            }
            
            // Verify status
            if (offer.status !== 'awaiting_confirmation') {
              return { error: 'invalid_status', message: 'This offer is not awaiting confirmation.' };
            }
            
            // Idempotency check: if seller already confirmed, return current state
            if (offer.recipient_confirmed_at) {
              return { success: true, offer };
            }
            
            // Set seller confirmation timestamp
            await client.query(
              `UPDATE structured_offers
                  SET recipient_confirmed_at = NOW(), updated_at = NOW()
                WHERE offer_id = $1`,
              [req.params.offer_id]
            );
            
            // Write audit event
            await client.query(
              `INSERT INTO audit_events 
                 (actor_user_id, entity_type, entity_id, action, details, created_at)
               VALUES 
                 ($1, 'offer', $2, 'confirm_seller', $3, NOW())`,
              [caller.user_id, offer.offer_id, JSON.stringify({ confirmed_at: new Date().toISOString() })]
            );
            
            // Check if both parties confirmed
            if (offer.proposer_confirmed_at) {
              // Both confirmed - complete the offer
              if (!offer.item_id) {
                throw new Error('Cannot complete offer: listing has no inventory item');
              }
              
              await completeOfferInternal(
                client,
                offer.offer_id,
                offer.item_id,
                offer.listing_id,
                offer.seller_user_id,
                offer.proposer_user_id
              );
            }
            
            // Reload offer to get updated state
            const updatedRows = await client.query<OfferRow>(
              'SELECT * FROM structured_offers WHERE offer_id = $1',
              [req.params.offer_id]
            );
            
            return { success: true, offer: updatedRows.rows[0] };
          });
          
          if ('error' in result) {
            const statusCode = result.error === 'offer_not_found' ? 404 : 
                               result.error === 'forbidden' ? 403 : 400;
            res.status(statusCode).json({ error: result.error, message: result.message });
            return;
          }
          
          res.json(formatOffer(result.offer));
        } catch (error) {
          if (error instanceof OwnershipChangedError) {
            res.status(400).json({ error: 'ownership_changed', message: error.message });
          } else if (error instanceof ItemReservedError) {
            res.status(400).json({ error: 'item_reserved', message: error.message });
          } else {
            console.error('[confirm-seller] Unexpected error:', error);
            res.status(500).json({ error: 'internal_error', message: 'An unexpected error occurred.' });
          }
        }
      });
      ```
      
      **Verify**: Run TypeScript compilation check:
      ```bash
      cd forgemind-backend && npm run typecheck
      ```

- [ ] 10. **Mobile: Update offers.ts type definitions**
      
      Extend `OfferStatus` type to include `'awaiting_confirmation'` and `'completed'`. Add `proposer_confirmed_at` and `recipient_confirmed_at` fields to `Offer` interface.
      
      **Files**: 
      - `forgemind-mobile/src/types/offers.ts` (modify types)
      
      **Changes**:
      ```typescript
      // Extend OfferStatus type
      export type OfferStatus = 'pending' | 'accepted' | 'awaiting_confirmation' | 'completed' | 'declined' | 'withdrawn';
      
      // Add to Offer interface:
      export interface Offer {
        // ... existing fields ...
        proposer_confirmed_at?: string | null;  // ISO timestamp
        recipient_confirmed_at?: string | null; // ISO timestamp
      }
      ```
      
      **Verify**: No direct verification step (TypeScript will validate usage in subsequent steps).

- [ ] 11. **Mobile: Add confirmation API functions to OffersApi.ts**
      
      Add `confirmBuyer()` and `confirmSeller()` functions that call the new backend endpoints. Follow existing error mapping pattern used in `acceptOffer()` and other functions.
      
      **Files**: 
      - `forgemind-mobile/src/services/OffersApi.ts` (add new functions after `withdrawOffer`)
      
      **Add functions**:
      ```typescript
      /**
       * POST /marketplace/offers/:id/confirm-buyer
       * Buyer confirms the deal (proposer confirmation)
       */
      export async function confirmBuyer(
        offerId: string
      ): Promise<{ success: true; offer: Offer } | { success: false; error: string }> {
        const token = await getAuthToken();
        if (!token) {
          return { success: false, error: 'You must be logged in to confirm an offer.' };
        }
        
        try {
          const response = await fetchWithTimeout(
            `${API_BASE_URL}/marketplace/offers/${offerId}/confirm-buyer`,
            {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({}),
            },
            REQUEST_TIMEOUT_MS,
          );
          
          if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            return { success: false, error: mapErrorMessage(response.status, error) };
          }
          
          const data = await response.json();
          const offer = mapServerOffer(data, {});
          return { success: true, offer };
        } catch (error) {
          return { success: false, error: mapErrorMessage(0, error) };
        }
      }
      
      /**
       * POST /marketplace/offers/:id/confirm-seller
       * Seller confirms the deal (recipient confirmation)
       */
      export async function confirmSeller(
        offerId: string
      ): Promise<{ success: true; offer: Offer } | { success: false; error: string }> {
        const token = await getAuthToken();
        if (!token) {
          return { success: false, error: 'You must be logged in to confirm an offer.' };
        }
        
        try {
          const response = await fetchWithTimeout(
            `${API_BASE_URL}/marketplace/offers/${offerId}/confirm-seller`,
            {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({}),
            },
            REQUEST_TIMEOUT_MS,
          );
          
          if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            return { success: false, error: mapErrorMessage(response.status, error) };
          }
          
          const data = await response.json();
          const offer = mapServerOffer(data, {});
          return { success: true, offer };
        } catch (error) {
          return { success: false, error: mapErrorMessage(0, error) };
        }
      }
      ```
      
      **Verify**: No compilation check available (mobile project has no typecheck script). Verification happens in next steps when context uses these functions.

- [ ] 12. **Mobile: Update mapServerOffer() function in OffersApi.ts**
      
      Add mapping for `proposer_confirmed_at` and `recipient_confirmed_at` fields from server response to mobile Offer type.
      
      **Files**: 
      - `forgemind-mobile/src/services/OffersApi.ts` (modify `mapServerOffer` function around line 60)
      
      **Add to return object**:
      ```typescript
      function mapServerOffer(serverOffer: ServerOffer, options: { isReceived?: boolean; currentUserId?: string } = {}): Offer {
        return {
          // ... existing fields ...
          proposer_confirmed_at: serverOffer.proposer_confirmed_at ?? undefined,
          recipient_confirmed_at: serverOffer.recipient_confirmed_at ?? undefined,
        };
      }
      
      // Also add to ServerOffer interface at top of file:
      interface ServerOffer {
        // ... existing fields ...
        proposer_confirmed_at: string | null;
        recipient_confirmed_at: string | null;
      }
      ```
      
      **Verify**: No direct verification step (runtime validation in UI).

- [ ] 13. **Mobile: Add confirmation methods to OffersContext.tsx**
      
      Add `confirmBuyer()` and `confirmSeller()` methods to the context. Update local state optimistically on success. Follow the pattern used in `acceptOffer()` and `withdrawOffer()`.
      
      **Files**: 
      - `forgemind-mobile/src/contexts/OffersContext.tsx` (modify context)
      
      **Add to OffersContextType interface**:
      ```typescript
      interface OffersContextType {
        // ... existing methods ...
        confirmBuyer: (offerId: string) => Promise<OfferResult>;
        confirmSeller: (offerId: string) => Promise<OfferResult>;
      }
      ```
      
      **Add implementations before return statement**:
      ```typescript
      const confirmBuyer = async (offerId: string): Promise<OfferResult> => {
        const result = await OffersApi.confirmBuyer(offerId);
        
        if (result.success) {
          // Update sent offers (buyer's view)
          setSentOffers(prev =>
            prev.map(offer =>
              offer.id === offerId ? result.offer : offer
            )
          );
          return { success: true, offer: result.offer };
        }
        
        return { success: false, error: result.error };
      };
      
      const confirmSeller = async (offerId: string): Promise<OfferResult> => {
        const result = await OffersApi.confirmSeller(offerId);
        
        if (result.success) {
          // Update received offers (seller's view)
          setReceivedOffers(prev =>
            prev.map(offer =>
              offer.id === offerId ? result.offer : offer
            )
          );
          return { success: true, offer: result.offer };
        }
        
        return { success: false, error: result.error };
      };
      ```
      
      **Add to provider value**:
      ```typescript
      <OffersContext.Provider
        value={{
          // ... existing values ...
          confirmBuyer,
          confirmSeller,
        }}
      >
      ```
      
      **Verify**: No direct verification step (runtime validation in UI).

- [ ] 14. **Mobile: Add confirmation UI to OfferDetailScreen.tsx**
      
      Add confirmation status card showing both parties' confirmation state. Add "Confirm Deal" button for buyer when awaiting confirmation and not yet confirmed. Add "Confirm Transfer" button for seller when awaiting confirmation and not yet confirmed. Allow withdrawal during `'awaiting_confirmation'` status. Add success/error modals for confirmation actions. Update status labels to include new statuses.
      
      **Files**: 
      - `forgemind-mobile/src/screens/cosplayer/OfferDetailScreen.tsx` (extensive modifications)
      
      **Changes**:
      
      1. **Import confirmation methods** (add to useOffers destructure around line 35):
         ```typescript
         const { getOfferById, acceptOffer, declineOffer, withdrawOffer, refreshOffers, confirmBuyer, confirmSeller } = useOffers();
         ```
      
      2. **Add confirmation state** (after existing useState declarations around line 45):
         ```typescript
         const [confirmBuyerVisible, setConfirmBuyerVisible] = useState(false);
         const [confirmSellerVisible, setConfirmSellerVisible] = useState(false);
         ```
      
      3. **Add confirmation status helpers** (after `isVerified` declaration around line 62):
         ```typescript
         const isAwaitingConfirmation = offer.status === 'awaiting_confirmation';
         const buyerConfirmed = !!offer.proposer_confirmed_at;
         const sellerConfirmed = !!offer.recipient_confirmed_at;
         const canBuyerConfirm = isAwaitingConfirmation && isProposer && !buyerConfirmed;
         const canSellerConfirm = isAwaitingConfirmation && isRecipient && !sellerConfirmed;
         ```
      
      4. **Add confirmation handlers** (after existing action handlers around line 140):
         ```typescript
         const handleBuyerConfirm = async () => {
           setConfirmBuyerVisible(false);
           setIsProcessing(true);
           try {
             const result = await confirmBuyer(offer.id);
             
             if (result.success) {
               if (result.offer?.status === 'completed') {
                 setSuccessTitle('Deal Complete! 🎉');
                 setSuccessMessage('Ownership has been transferred. The item is now in your inventory.');
               } else {
                 setSuccessTitle('Confirmed');
                 setSuccessMessage('You confirmed the deal. Waiting for the seller to confirm.');
               }
               setSuccessVisible(true);
             } else {
               setErrorMessage(result.error ?? 'Unable to confirm. Please try again.');
               setErrorVisible(true);
             }
           } catch (error) {
             setErrorMessage('Something went wrong. Please try again.');
             setErrorVisible(true);
           } finally {
             setIsProcessing(false);
           }
         };
         
         const handleSellerConfirm = async () => {
           setConfirmSellerVisible(false);
           setIsProcessing(true);
           try {
             const result = await confirmSeller(offer.id);
             
             if (result.success) {
               if (result.offer?.status === 'completed') {
                 setSuccessTitle('Deal Complete! 🎉');
                 setSuccessMessage('Item ownership has been transferred to the buyer.');
               } else {
                 setSuccessTitle('Confirmed');
                 setSuccessMessage('You confirmed the transfer. Waiting for the buyer to confirm.');
               }
               setSuccessVisible(true);
             } else {
               setErrorMessage(result.error ?? 'Unable to confirm. Please try again.');
               setErrorVisible(true);
             }
           } catch (error) {
             setErrorMessage('Something went wrong. Please try again.');
             setErrorVisible(true);
           } finally {
             setIsProcessing(false);
           }
         };
         ```
      
      5. **Add confirmation status card in JSX** (insert after "Parties" section card, before infoBox around line 220):
         ```typescript
         {/* Confirmation Status Card */}
         {isAwaitingConfirmation && (
           <View style={styles.confirmationCard}>
             <Text style={styles.sectionLabel}>CONFIRMATION STATUS</Text>
             <Text style={styles.confirmationExplainer}>
               Both parties must confirm to finalize the deal and transfer ownership.
             </Text>
             
             <View style={styles.confirmationRow}>
               <View style={styles.partyConfirmation}>
                 <Ionicons 
                   name={buyerConfirmed ? "checkmark-circle" : "ellipse-outline"} 
                   size={24} 
                   color={buyerConfirmed ? colors.success : colors.textDisabled} 
                 />
                 <Text style={styles.partyLabel}>Buyer</Text>
                 {buyerConfirmed && offer.proposer_confirmed_at && (
                   <Text style={styles.confirmedAt}>
                     {formatDate(offer.proposer_confirmed_at)}
                   </Text>
                 )}
               </View>
               
               <View style={styles.partyConfirmation}>
                 <Ionicons 
                   name={sellerConfirmed ? "checkmark-circle" : "ellipse-outline"} 
                   size={24} 
                   color={sellerConfirmed ? colors.success : colors.textDisabled} 
                 />
                 <Text style={styles.partyLabel}>Seller</Text>
                 {sellerConfirmed && offer.recipient_confirmed_at && (
                   <Text style={styles.confirmedAt}>
                     {formatDate(offer.recipient_confirmed_at)}
                   </Text>
                 )}
               </View>
             </View>
           </View>
         )}
         ```
      
      6. **Replace actions section** (around line 240, replace existing Accept/Decline/Withdraw logic):
         ```typescript
         {/* Actions - Pending Offers */}
         {isPending && isRecipient && (
           <View style={styles.actions}>
             <Button
               title="Decline"
               onPress={() => setConfirmDeclineVisible(true)}
               variant="destructive"
               style={styles.actionButton}
               disabled={isProcessing}
             />
             <Button
               title="Accept"
               onPress={() => setConfirmAcceptVisible(true)}
               variant="primary"
               style={styles.actionButton}
               loading={isProcessing}
             />
           </View>
         )}
         
         {isPending && isProposer && !isRecipient && (
           <View style={styles.actions}>
             <Button
               title="Withdraw Offer"
               onPress={() => setConfirmWithdrawVisible(true)}
               variant="secondary"
               fullWidth
               disabled={isProcessing}
             />
           </View>
         )}
         
         {/* Actions - Awaiting Confirmation */}
         {canBuyerConfirm && (
           <View style={styles.actions}>
             <Button
               title="Confirm Deal"
               onPress={() => setConfirmBuyerVisible(true)}
               variant="primary"
               fullWidth
               loading={isProcessing}
               icon="checkmark-circle-outline"
             />
           </View>
         )}
         
         {canSellerConfirm && (
           <View style={styles.actions}>
             <Button
               title="Confirm Transfer"
               onPress={() => setConfirmSellerVisible(true)}
               variant="primary"
               fullWidth
               loading={isProcessing}
               icon="checkmark-circle-outline"
             />
           </View>
         )}
         
         {/* Allow withdrawal during confirmation */}
         {isAwaitingConfirmation && isParticipant && (
           <View style={styles.withdrawRow}>
             <Button
               title="Withdraw from Deal"
               onPress={() => setConfirmWithdrawVisible(true)}
               variant="tertiary"
               fullWidth
               disabled={isProcessing}
             />
           </View>
         )}
         
         {/* Read-only message for terminal states */}
         {!isPending && !isAwaitingConfirmation && (
           <View style={styles.readOnlyNote}>
             <Ionicons name="lock-closed-outline" size={16} color={colors.textSecondary} />
             <Text style={styles.readOnlyText}>
               This offer was {formatOfferStatus(offer.status).toLowerCase()} and is no longer active.
             </Text>
           </View>
         )}
         ```
      
      7. **Add confirmation modals** (after existing modals around line 310):
         ```typescript
         {/* Buyer Confirmation Modal */}
         <ConfirmationModal
           visible={confirmBuyerVisible}
           title="Confirm as Buyer?"
           message="Confirm that you are ready to finalize this purchase. If the seller also confirms, ownership will transfer immediately."
           confirmText="Confirm"
           onConfirm={handleBuyerConfirm}
           onCancel={() => setConfirmBuyerVisible(false)}
         />
         
         {/* Seller Confirmation Modal */}
         <ConfirmationModal
           visible={confirmSellerVisible}
           title="Confirm as Seller?"
           message="Confirm that you are ready to transfer ownership. If the buyer also confirms, the item will move to their inventory immediately."
           confirmText="Confirm"
           onConfirm={handleSellerConfirm}
           onCancel={() => setConfirmSellerVisible(false)}
         />
         ```
      
      8. **Add styles** (add to StyleSheet.create around line 350):
         ```typescript
         confirmationCard: {
           backgroundColor: colors.backgroundLight,
           borderRadius: borderRadius.lg,
           padding: spacing.lg,
           marginBottom: spacing.md,
           shadowColor: '#000',
           shadowOffset: { width: 0, height: 1 },
           shadowOpacity: 0.08,
           shadowRadius: 6,
           elevation: 2,
           gap: spacing.md,
         },
         confirmationExplainer: {
           ...typography.caption,
           color: colors.textSecondary,
           lineHeight: 18,
         },
         confirmationRow: {
           flexDirection: 'row',
           justifyContent: 'space-around',
           gap: spacing.lg,
         },
         partyConfirmation: {
           alignItems: 'center',
           gap: spacing.xs,
           flex: 1,
         },
         partyLabel: {
           ...typography.body,
           color: colors.textPrimary,
           fontWeight: '600',
         },
         confirmedAt: {
           ...typography.caption,
           color: colors.textSecondary,
         },
         withdrawRow: {
           marginTop: spacing.sm,
         },
         ```
      
      **Verify**: Start Expo dev server and navigate to an offer in `'awaiting_confirmation'` status (will need to test after backend changes are deployed):
      ```bash
      cd forgemind-mobile && npm start
      ```

- [ ] 15. **Mobile: Update formatOfferStatus utility function**
      
      Add labels for `'awaiting_confirmation'` and `'completed'` statuses.
      
      **Files**: 
      - `forgemind-mobile/src/utils/formatStatus.ts` (modify `formatOfferStatus` function)
      
      **Add cases**:
      ```typescript
      export const formatOfferStatus = (status: OfferStatus): string => {
        switch (status) {
          case 'pending': return 'Pending';
          case 'accepted': return 'Accepted';
          case 'awaiting_confirmation': return 'Awaiting Confirmation';
          case 'completed': return 'Completed';
          case 'declined': return 'Declined';
          case 'withdrawn': return 'Withdrawn';
          default: return status;
        }
      };
      ```
      
      **Verify**: No direct verification (visual check in UI after mobile app runs).

- [ ] 16. **Final verification: Backend compilation and migration**
      
      Run full TypeScript compilation check for backend. Confirm migration 026 runs without errors. Verify no import errors or type mismatches.
      
      **Commands**:
      ```bash
      cd forgemind-backend
      npm run typecheck
      npm run migrate:status
      ```
      
      **Expected**: No compilation errors. Migration 026 shows in pending migrations list (if not yet run) or completed migrations list (if run).

---

## Key Constraints & Patterns

**Commission Offers**:
- Never enter `'awaiting_confirmation'` status
- Accept endpoint sets status to `'accepted'` (terminal) for commission offers
- No item validation or confirmation flow

**Purchase/Trade Offers**:
- Accept endpoint sets status to `'awaiting_confirmation'`
- Requires `item_id` from `listings.item_id` (not `offered_item_id`)
- Item must have `availability_status = 'free'` at accept time
- Both parties must confirm before completion

**Transaction Safety**:
- Use FOR UPDATE locking: offer row first, then item row (prevent deadlocks)
- All state mutations use transactions
- Idempotent confirm endpoints: retry returns 200 with current state

**Audit Trail**:
- Write to `inventory_item_history` table (reason='sale') for marketplace transfers
- Write to `audit_events` table with actions: `'confirm_buyer'`, `'confirm_seller'`, `'complete'`
- Never use `item_ownership_history` (that's for trades only)

**Error Handling**:
- `completeOfferInternal()` throws typed errors: `OwnershipChangedError`, `ItemReservedError`
- Callers catch and map to 400 responses with clear error codes
- Network failures: idempotent endpoints allow safe retry

**Backward Compatibility**:
- Existing offers in `'accepted'` status remain valid (display in UI)
- No data migration needed
- Frontend renders both legacy `'accepted'` (pre-M2) and new `'completed'` (post-M2) offers

---

## Verification Commands Summary

**Backend**:
```bash
cd forgemind-backend
npm run typecheck                  # TypeScript compilation check
npm run migrate:up                 # Run migration 026
npm run migrate:status             # Verify migration status
```

**Mobile**:
```bash
cd forgemind-mobile
npm start                          # Start Expo dev server for manual UI testing
```

**Full System Test** (requires backend running):
1. Start backend: `cd forgemind-backend && npm run dev`
2. Start mobile: `cd forgemind-mobile && npm start`
3. Create purchase offer → Accept → Confirm buyer → Confirm seller → Verify item transferred
4. Create commission offer → Accept → Verify stays in `'accepted'` (no confirmation buttons)
5. Create trade offer → Accept → One party confirms → Other party withdraws → Verify withdrawal succeeds
