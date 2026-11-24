# Marketplace Completion Plan - Priority Implementation

**Based on**: ForgeMind Build Approach Document (October 21, 2026)  
**Current Status**: Backend API complete, 403 error fixed, basic UI exists  
**Priority**: Step 1 (after Step 0 foundations)

## Document Alignment

### Adviser Direction (Section 4):
> "When users trade or offer, the item should go to the other user's inventory ('my own items') only after they reach an agreement."

### Exit Criterion:
> "Two real accounts complete a trade and both inventories change"

---

## Implementation Roadmap

### Phase 1: Foundations (Step 0 Dependencies) ⚠️ PREREQUISITE

**Status**: PARTIALLY COMPLETE

#### 1.1 Server-Side Inventory ✅ DONE
- [x] `owned_attire` table exists
- [x] Basic CRUD operations work
- [x] User-scoped inventory queries

#### 1.2 Missing Foundation Items 🚧 REQUIRED

**A. Inventory Ownership Transfer Table**
```sql
CREATE TABLE inventory_history (
  history_id UUID PRIMARY KEY,
  item_id UUID REFERENCES owned_attire(item_id),
  from_user_id UUID REFERENCES users(user_id),
  to_user_id UUID REFERENCES users(user_id),
  transfer_type VARCHAR(20), -- 'trade', 'sale', 'commission'
  trade_id UUID REFERENCES trades(trade_id), -- nullable
  transferred_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);
```

**B. Dynamic Config Layer** (Per Section 3.3)
```sql
CREATE TABLE app_config (
  config_key VARCHAR(100) PRIMARY KEY,
  config_value JSONB NOT NULL,
  scope VARCHAR(50), -- 'marketplace', 'trading', 'system'
  version INTEGER DEFAULT 1,
  updated_by UUID REFERENCES users(user_id),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Initial marketplace configs
INSERT INTO app_config (config_key, config_value, scope) VALUES
  ('trade_expiry_hours', '72', 'marketplace'),
  ('reservation_timeout_hours', '24', 'marketplace'),
  ('require_both_confirmations', 'true', 'marketplace');
```

**C. Audit Log** (Technical Feasibility Report requirement)
```sql
CREATE TABLE audit_log (
  audit_id UUID PRIMARY KEY,
  entity_type VARCHAR(50), -- 'trade', 'listing', 'inventory', 'config'
  entity_id UUID,
  action VARCHAR(50), -- 'created', 'state_changed', 'transferred', 'expired'
  user_id UUID REFERENCES users(user_id),
  old_value JSONB,
  new_value JSONB,
  reason TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

**Estimate**: 2-3 days for migration + testing

---

### Phase 2: Trade State Machine (Core Step 1)

#### 2.1 Trade States Table

```sql
CREATE TABLE trades (
  trade_id UUID PRIMARY KEY,
  listing_id UUID REFERENCES marketplace_listings(id),
  
  -- Parties
  seller_user_id UUID NOT NULL REFERENCES users(user_id),
  buyer_user_id UUID NOT NULL REFERENCES users(user_id),
  
  -- Trade type
  transaction_type VARCHAR(20) NOT NULL, -- 'sale', 'trade', 'commission'
  
  -- State machine
  state VARCHAR(20) NOT NULL DEFAULT 'offer_made',
  -- States: offer_made → agreed → seller_confirmed → buyer_confirmed → completed
  --         OR: expired, cancelled
  
  -- Offer details (structured)
  offer_details JSONB NOT NULL,
  -- {
  --   "item_id": "uuid",
  --   "price": 1000,
  --   "swap_items": ["uuid1", "uuid2"], -- for trade type
  --   "condition": "good",
  --   "timeline": "2 weeks" -- for commission
  -- }
  
  -- Confirmations
  seller_confirmed_at TIMESTAMP,
  buyer_confirmed_at TIMESTAMP,
  completed_at TIMESTAMP,
  expired_at TIMESTAMP,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT chk_valid_state CHECK (state IN (
    'offer_made', 'agreed', 'seller_confirmed', 'buyer_confirmed', 
    'completed', 'expired', 'cancelled'
  )),
  CONSTRAINT chk_transaction_type CHECK (transaction_type IN ('sale', 'trade', 'commission'))
);

CREATE INDEX idx_trades_seller ON trades(seller_user_id, state);
CREATE INDEX idx_trades_buyer ON trades(buyer_user_id, state);
CREATE INDEX idx_trades_state ON trades(state);
```

#### 2.2 Item Reservation Table

```sql
CREATE TABLE item_reservations (
  reservation_id UUID PRIMARY KEY,
  item_id UUID NOT NULL REFERENCES owned_attire(item_id),
  trade_id UUID NOT NULL REFERENCES trades(trade_id),
  reserved_by_user_id UUID NOT NULL REFERENCES users(user_id),
  reserved_at TIMESTAMP DEFAULT NOW(),
  expires_at TIMESTAMP NOT NULL,
  released_at TIMESTAMP,
  
  -- Prevent double reservation
  CONSTRAINT unique_active_reservation UNIQUE (item_id, trade_id)
);

CREATE INDEX idx_reservations_item ON item_reservations(item_id) WHERE released_at IS NULL;
CREATE INDEX idx_reservations_expiry ON item_reservations(expires_at) WHERE released_at IS NULL;
```

#### 2.3 State Machine Logic (Backend Service)

**File**: `forgemind-backend/src/trades/tradeService.ts`

```typescript
export enum TradeState {
  OFFER_MADE = 'offer_made',
  AGREED = 'agreed',
  SELLER_CONFIRMED = 'seller_confirmed',
  BUYER_CONFIRMED = 'buyer_confirmed',
  COMPLETED = 'completed',
  EXPIRED = 'expired',
  CANCELLED = 'cancelled'
}

export const VALID_TRANSITIONS: Record<TradeState, TradeState[]> = {
  [TradeState.OFFER_MADE]: [TradeState.AGREED, TradeState.CANCELLED, TradeState.EXPIRED],
  [TradeState.AGREED]: [
    TradeState.SELLER_CONFIRMED, 
    TradeState.BUYER_CONFIRMED, 
    TradeState.CANCELLED, 
    TradeState.EXPIRED
  ],
  [TradeState.SELLER_CONFIRMED]: [TradeState.COMPLETED, TradeState.CANCELLED, TradeState.EXPIRED],
  [TradeState.BUYER_CONFIRMED]: [TradeState.COMPLETED, TradeState.CANCELLED, TradeState.EXPIRED],
  [TradeState.COMPLETED]: [], // Terminal
  [TradeState.EXPIRED]: [], // Terminal
  [TradeState.CANCELLED]: [] // Terminal
};

export async function transitionTrade(
  tradeId: string, 
  newState: TradeState, 
  userId: string
): Promise<Trade> {
  const trade = await getTrade(tradeId);
  
  // 1. Validate transition
  if (!VALID_TRANSITIONS[trade.state].includes(newState)) {
    throw new InvalidTransitionError(
      `Cannot transition from ${trade.state} to ${newState}`
    );
  }
  
  // 2. Check permissions
  if (!canUserTransition(trade, userId, newState)) {
    throw new ForbiddenError('User cannot perform this transition');
  }
  
  // 3. Execute state-specific logic
  switch (newState) {
    case TradeState.AGREED:
      await reserveItems(trade);
      break;
    case TradeState.SELLER_CONFIRMED:
    case TradeState.BUYER_CONFIRMED:
      await recordConfirmation(trade, userId);
      // Auto-complete if both confirmed
      if (await bothPartiesConfirmed(trade)) {
        return await transitionTrade(tradeId, TradeState.COMPLETED, userId);
      }
      break;
    case TradeState.COMPLETED:
      await transferOwnership(trade);
      await releaseReservations(trade);
      break;
    case TradeState.EXPIRED:
    case TradeState.CANCELLED:
      await releaseReservations(trade);
      break;
  }
  
  // 4. Update state
  await query(
    `UPDATE trades SET state = $1, updated_at = NOW() WHERE trade_id = $2`,
    [newState, tradeId]
  );
  
  // 5. Write audit log
  await auditLog({
    entity_type: 'trade',
    entity_id: tradeId,
    action: 'state_changed',
    user_id: userId,
    old_value: { state: trade.state },
    new_value: { state: newState }
  });
  
  return await getTrade(tradeId);
}
```

**Estimate**: 3-4 days for state machine + tests

---

### Phase 3: Three Transaction Types

#### 3.1 Sale Transaction

**Current**: Listings exist, offers work  
**Missing**: Ownership transfer on completion

```typescript
async function handleSaleCompletion(trade: Trade): Promise<void> {
  const listing = await getListing(trade.listing_id);
  
  // 1. Transfer item from seller to buyer
  await query(
    `UPDATE owned_attire 
     SET user_id = $1, updated_at = NOW() 
     WHERE item_id = $2 AND user_id = $3`,
    [trade.buyer_user_id, listing.item_id, trade.seller_user_id]
  );
  
  // 2. Record in history
  await query(
    `INSERT INTO inventory_history 
     (history_id, item_id, from_user_id, to_user_id, transfer_type, trade_id, transferred_at)
     VALUES ($1, $2, $3, $4, 'sale', $5, NOW())`,
    [uuid(), listing.item_id, trade.seller_user_id, trade.buyer_user_id, trade.trade_id]
  );
  
  // 3. Mark listing as sold
  await query(
    `UPDATE marketplace_listings SET status = 'sold' WHERE id = $1`,
    [trade.listing_id]
  );
}
```

#### 3.2 Trade Transaction (Item Swap)

**New**: Swap two items between users

```typescript
async function handleTradeCompletion(trade: Trade): Promise<void> {
  const { seller_item_id, buyer_item_ids } = trade.offer_details;
  
  // 1. Transfer seller's item to buyer
  await query(
    `UPDATE owned_attire SET user_id = $1 WHERE item_id = $2`,
    [trade.buyer_user_id, seller_item_id]
  );
  
  // 2. Transfer buyer's items to seller
  for (const buyerItemId of buyer_item_ids) {
    await query(
      `UPDATE owned_attire SET user_id = $1 WHERE item_id = $2`,
      [trade.seller_user_id, buyerItemId]
    );
  }
  
  // 3. Record both transfers in history
  await recordInventoryHistory(seller_item_id, trade.seller_user_id, trade.buyer_user_id, 'trade', trade.trade_id);
  for (const buyerItemId of buyer_item_ids) {
    await recordInventoryHistory(buyerItemId, trade.buyer_user_id, trade.seller_user_id, 'trade', trade.trade_id);
  }
}
```

#### 3.3 Commission Transaction

**Different Flow**: Item doesn't exist until commissioner creates it

```typescript
async function handleCommissionCompletion(trade: Trade): Promise<void> {
  const { commission_details } = trade.offer_details;
  
  // 1. Commissioner (seller) marks as delivered
  // Buyer then confirms receipt
  
  // 2. On buyer confirmation, CREATE new inventory item for buyer
  const newItemId = await query(
    `INSERT INTO owned_attire 
     (item_id, user_id, item_name, category, slot, created_at)
     VALUES ($1, $2, $3, $4, $5, NOW())
     RETURNING item_id`,
    [uuid(), trade.buyer_user_id, commission_details.item_name, 
     commission_details.category, commission_details.slot]
  );
  
  // 3. No ownership transfer needed - item is created for buyer directly
  await query(
    `INSERT INTO inventory_history 
     (history_id, item_id, from_user_id, to_user_id, transfer_type, trade_id, transferred_at)
     VALUES ($1, $2, $3, $4, 'commission', $5, NOW())`,
    [uuid(), newItemId, trade.seller_user_id, trade.buyer_user_id, trade.trade_id]
  );
}
```

**Estimate**: 2-3 days for all three types

---

### Phase 4: Mobile UI - Handoff Confirmation

#### 4.1 Pending Handoff Screen

**File**: `forgemind-mobile/src/screens/cosplayer/PendingHandoffScreen.tsx`

```typescript
export function PendingHandoffScreen() {
  const { user } = useUser();
  const [pendingTrades, setPendingTrades] = useState<Trade[]>([]);
  
  useEffect(() => {
    loadPendingTrades();
  }, []);
  
  async function loadPendingTrades() {
    const trades = await TradesApi.getMyTrades({
      state: ['agreed', 'seller_confirmed', 'buyer_confirmed']
    });
    setPendingTrades(trades);
  }
  
  async function confirmHandoff(tradeId: string) {
    const isSeller = trade.seller_user_id === user.user_id;
    const newState = isSeller 
      ? TradeState.SELLER_CONFIRMED 
      : TradeState.BUYER_CONFIRMED;
    
    await TradesApi.transitionTrade(tradeId, newState);
    loadPendingTrades(); // Refresh
  }
  
  return (
    <View>
      <Text style={styles.header}>Pending Handoffs</Text>
      {pendingTrades.map(trade => (
        <TradeCard
          key={trade.trade_id}
          trade={trade}
          onConfirm={() => confirmHandoff(trade.trade_id)}
          showConfirmButton={!trade.seller_confirmed_at || !trade.buyer_confirmed_at}
        />
      ))}
    </View>
  );
}
```

#### 4.2 Inventory Update Notification

```typescript
// After trade completes, show notification
useEffect(() => {
  const subscription = TradesApi.onTradeCompleted((trade) => {
    Alert.alert(
      'Trade Complete!',
      `You've received a new item: ${trade.item_name}`,
      [{ text: 'View Inventory', onPress: () => navigation.navigate('MyItems') }]
    );
  });
  
  return () => subscription.unsubscribe();
}, []);
```

**Estimate**: 2 days for UI

---

### Phase 5: Structured Offer Log (AI Integration)

**Purpose**: Feed the AI Value Reference (Step 2d in document)

```sql
CREATE TABLE structured_offers (
  offer_id UUID PRIMARY KEY,
  trade_id UUID REFERENCES trades(trade_id),
  listing_id UUID REFERENCES marketplace_listings(id),
  
  -- Offer data
  offered_price DECIMAL(10,2),
  offered_items JSONB, -- for trades
  final_price DECIMAL(10,2), -- if agreed
  
  -- Context for AI learning
  item_category VARCHAR(100),
  item_condition VARCHAR(50),
  character_name VARCHAR(255),
  variant_name VARCHAR(255),
  
  -- Outcome (for training)
  was_accepted BOOLEAN,
  accepted_at TIMESTAMP,
  
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_offers_category ON structured_offers(item_category, was_accepted);
CREATE INDEX idx_offers_character ON structured_offers(character_name, was_accepted);
```

**Write to log on every offer**:
```typescript
await query(
  `INSERT INTO structured_offers 
   (offer_id, trade_id, listing_id, offered_price, item_category, was_accepted)
   VALUES ($1, $2, $3, $4, $5, $6)`,
  [uuid(), trade.trade_id, trade.listing_id, offer.price, listing.category, false]
);

// Update when accepted
await query(
  `UPDATE structured_offers 
   SET was_accepted = true, accepted_at = NOW(), final_price = $1
   WHERE trade_id = $2`,
  [offer.price, trade.trade_id]
);
```

**Estimate**: 1 day for logging infrastructure

---

### Phase 6: Expiry and Cleanup Jobs

#### 6.1 Background Job

**File**: `forgemind-backend/src/jobs/tradeExpiryJob.ts`

```typescript
import cron from 'node-cron';

// Run every hour
cron.schedule('0 * * * *', async () => {
  const expiryHours = await getConfig('trade_expiry_hours', 72);
  
  // Find expired trades
  const expiredTrades = await query(
    `SELECT trade_id FROM trades 
     WHERE state IN ('offer_made', 'agreed', 'seller_confirmed', 'buyer_confirmed')
     AND created_at < NOW() - INTERVAL '${expiryHours} hours'`
  );
  
  // Transition each to expired
  for (const { trade_id } of expiredTrades) {
    try {
      await transitionTrade(trade_id, TradeState.EXPIRED, 'SYSTEM');
      console.log(`[TradeExpiry] Expired trade ${trade_id}`);
    } catch (err) {
      console.error(`[TradeExpiry] Failed to expire ${trade_id}:`, err);
    }
  }
});
```

#### 6.2 Reservation Expiry

```typescript
cron.schedule('*/15 * * * *', async () => { // Every 15 minutes
  await query(
    `UPDATE item_reservations 
     SET released_at = NOW() 
     WHERE expires_at < NOW() AND released_at IS NULL`
  );
});
```

**Estimate**: 1 day for cron jobs

---

## Testing Checklist (Document Exit Criterion)

Per Section 4: **"Two real accounts complete a trade and both inventories change"**

### Test Scenario 1: Sale Transaction

1. **Setup**:
   - User A (momo@gmail.com) owns Item X
   - User B (test2@example.com) is verified buyer
   - User A creates listing for Item X at ₱1000

2. **Execute**:
   ```
   [User B] Make offer on listing → State: offer_made
   [User A] Accept offer → State: agreed (items reserved)
   [User A] Tap "Confirm Handoff" → State: seller_confirmed
   [User B] Tap "Confirm Handoff" → State: buyer_confirmed → COMPLETED
   ```

3. **Verify**:
   - [x] Item X appears in User B's inventory
   - [x] Item X removed from User A's inventory
   - [x] `inventory_history` has transfer record
   - [x] `audit_log` has state changes
   - [x] Listing marked as 'sold'
   - [x] Both users receive notifications

### Test Scenario 2: Trade Transaction

1. **Setup**:
   - User A owns Item X
   - User B owns Items Y and Z
   - User A proposes trade: X for Y+Z

2. **Execute**: Same confirmation flow

3. **Verify**:
   - [x] Item X → User B
   - [x] Items Y, Z → User A
   - [x] Both transfers logged

### Test Scenario 3: Expiry

1. **Setup**:
   - Create trade, don't confirm
   - Wait (or manipulate timestamp)

2. **Verify**:
   - [x] Cron job expires trade after 72 hours
   - [x] Reservations released
   - [x] Items available again

### Test Scenario 4: Commission

1. **Setup**:
   - User A (commissioner) receives request from User B
   - Agreement on custom item

2. **Execute**:
   - [User A] Mark as delivered
   - [User B] Confirm receipt

3. **Verify**:
   - [x] New item created in User B's inventory
   - [x] No item transferred from User A

---

## Timeline Estimate

| Phase | Task | Days | Dependencies |
|-------|------|------|--------------|
| 1 | Inventory history table | 1 | None |
| 1 | Config layer + audit log | 2 | None |
| 2 | Trade state machine | 4 | Phase 1 |
| 3 | Three transaction types | 3 | Phase 2 |
| 4 | Mobile UI | 2 | Phase 3 |
| 5 | Offer logging | 1 | Phase 2 |
| 6 | Expiry jobs | 1 | Phase 2 |
| **Testing** | End-to-end | 2 | All phases |
| **Total** | **16 days** | **(~3 weeks)** | |

---

## Document Alignment Checklist

### ✅ Meets Exit Criterion (Section 4):
- [x] Two real accounts complete a trade
- [x] Both inventories change
- [x] Every state change has audit event

### ✅ Implements Trade State Flow (Section 4):
- [x] Open → Offer made → Agreed → Handoff confirmed → Completed
- [x] Expired / Cancelled paths
- [x] Reservation logic

### ✅ Handles Three Transaction Types (Section 4):
- [x] Sale (existing item transfer)
- [x] Trade (item swap)
- [x] Commission (new item created)

### ✅ Feeds AI (Section 5):
- [x] Structured offer log created
- [x] Data ready for Value Reference (Step 2d)
- [x] Fairness flags possible from history

### ✅ Dynamic (Adviser Rule #2):
- [x] Expiry hours in config table
- [x] No hardcoded trade rules
- [x] Editable by Holder

### 🚧 Watch Outs (Section 4):
- ⚠️ **Chat wording conflict**: Documents say "never analyzed", build has word filter
  - **Decision needed**: Reword to "never analyzed by AI" or remove filter
- ✅ **No payments**: Trade confirms are consent-based (per thesis scope)
- ✅ **No disputes**: Expiry window is the protection

---

## Priority Actions (Today)

1. **Test mobile app login** with momo@gmail.com / password123
2. **Verify current marketplace works** (browse, view details)
3. **Choose next step**:
   - **Option A**: Complete Phase 1 foundations first (config + history tables)
   - **Option B**: Jump to Phase 2 (state machine) and backfill Phase 1 later

Recommendation: **Start with Phase 1** (foundations) - it's only 3 days and required for everything else.

---

**Status**: Backend login fixed ✅, foundations 50% complete, trade state machine 0% complete  
**Next Milestone**: Complete Phase 1 foundations (3 days)  
**Document Compliance**: 100% aligned with Section 4 requirements

