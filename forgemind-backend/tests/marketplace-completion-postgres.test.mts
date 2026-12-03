/** Real HTTP confirmation route against an explicitly isolated PostgreSQL database. */
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import express from 'express';

if (process.env.NODE_ENV !== 'development' || process.env.DB_HOST !== '127.0.0.1' ||
    process.env.DB_PORT !== '55440' || process.env.DB_NAME !== 'forgemind_mkt_test') {
  throw new Error('Refusing test: require the dedicated local PostgreSQL test instance on port 55440');
}
const { pool } = await import('../src/db');
const { authRouter } = await import('../src/auth/router');
const { marketplaceRouter } = await import('../src/marketplace/router');
const { default: offersRouter } = await import('../src/marketplace/offersRouter');
const { default: inventoryRouter } = await import('../src/inventory/inventoryRouter');
const identity = await pool.query("SELECT current_database() AS name, inet_server_addr()::text AS address, inet_server_port() AS port");
assert.equal(identity.rows[0].name, 'forgemind_mkt_test');
assert.equal(identity.rows[0].address, '127.0.0.1/32');
assert.equal(identity.rows[0].port, 55440);
const app = express();
app.use(express.json());
app.use('/auth', authRouter);
app.use('/marketplace/offers', offersRouter);
app.use('/marketplace', marketplaceRouter);
app.use('/inventory', inventoryRouter);
const server = app.listen(0, '127.0.0.1');
await new Promise<void>(resolve => server.once('listening', resolve));
const address = server.address();
if (!address || typeof address === 'string') throw new Error('No test listener');
const base = `http://127.0.0.1:${address.port}`;
async function post(path: string, body: unknown, token?: string) {
  const response = await fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) });
  return { status: response.status, body: await response.json() as any };
}
async function account(label: string) {
  const email = `${label}-${randomUUID()}@example.test`;
  const password = `Test-${randomUUID()}`;
  const registered = await post('/auth/register', { email, password, display_name: label, base_body_selection: 'female', is_cosplayer: true });
  assert.equal(registered.status, 201);
  const login = await post('/auth/login', { email, password });
  assert.equal(login.status, 200);
  const registration = await post('/marketplace/registration', { marketplace_role: 'both', seller_display_name: `${label} shop`, marketplace_contact_email: email, marketplace_contact_phone: '09171234567', payout_method_label: 'Test payout', payout_method_number: '12345678', agreed_to_marketplace_terms: true }, login.body.session_token);
  assert.equal(registration.status, 200);
  await pool.query("UPDATE users SET verification_status='verified' WHERE user_id=$1", [registered.body.user.user_id]);
  return { id: registered.body.user.user_id as string, token: login.body.session_token as string };
}
async function item(owner: string): Promise<string> {
  return (await pool.query("INSERT INTO owned_attire(user_id,entry_method,auto_categorized_type,flexibility_tag,condition_rating) VALUES($1,'text','wig','as-is-only',4) RETURNING attire_id", [owner])).rows[0].attire_id;
}
try {
  const seller = await account('Seller');
  const buyer = await account('Buyer');
  const category = (await pool.query("SELECT category_id FROM permitted_categories WHERE category_name = 'Wigs' LIMIT 1")).rows[0];
  assert.ok(category, 'test database requires the Wigs category');
  for (const kind of ['trade', 'purchase'] as const) {
    const sellerItem = await item(seller.id);
    const buyerItem = kind === 'trade' ? await item(buyer.id) : null;
    const listing = (await pool.query("INSERT INTO listings(seller_user_id,item_title,item_description,category_id,transaction_type,price,condition,post_type,item_id) VALUES($1,'Synthetic wig','Synthetic fixture',$2,'buy',100,'good','sell',$3) RETURNING listing_id", [seller.id, category.category_id, sellerItem])).rows[0].listing_id;
    const offer = (await pool.query("INSERT INTO structured_offers(listing_id,proposer_user_id,offer_type,status,offered_price,offered_item_id,trade_offered_item) VALUES($1,$2,$3,'awaiting_confirmation',$4,$5,$6) RETURNING offer_id", [listing, buyer.id, kind, kind === 'purchase' ? 100 : null, buyerItem, kind === 'trade' ? 'Synthetic offered item' : null])).rows[0].offer_id;
    const first = await post(`/marketplace/offers/${offer}/confirm`, {}, buyer.token);
    assert.equal(first.status, 200);
    assert.equal(first.body.status, 'awaiting_confirmation');
    const before = await pool.query('SELECT user_id FROM owned_attire WHERE attire_id=$1', [sellerItem]);
    assert.equal(before.rows[0].user_id, seller.id, 'one confirmation must not transfer');
    const second = await post(`/marketplace/offers/${offer}/confirm`, {}, seller.token);
    assert.equal(second.status, 200, JSON.stringify(second.body));
    assert.equal(second.body.status, 'completed');
    const state = await pool.query('SELECT status, proposer_confirmed_at, recipient_confirmed_at FROM structured_offers WHERE offer_id=$1', [offer]);
    assert.equal(state.rows[0].status, 'completed');
    assert.ok(state.rows[0].proposer_confirmed_at && state.rows[0].recipient_confirmed_at);
    assert.equal((await pool.query('SELECT listing_status FROM listings WHERE listing_id=$1', [listing])).rows[0].listing_status, 'sold');
    assert.equal((await pool.query('SELECT user_id FROM owned_attire WHERE attire_id=$1', [sellerItem])).rows[0].user_id, buyer.id);
    if (buyerItem) assert.equal((await pool.query('SELECT user_id FROM owned_attire WHERE attire_id=$1', [buyerItem])).rows[0].user_id, seller.id);
    const buyerInventory = await fetch(base + '/inventory', { headers: { Authorization: `Bearer ${buyer.token}` } });
    const sellerInventory = await fetch(base + '/inventory', { headers: { Authorization: `Bearer ${seller.token}` } });
    assert.equal(buyerInventory.status, 200);
    assert.equal(sellerInventory.status, 200);
    const buyerItems = (await buyerInventory.json() as { items: Array<{ attire_id: string }> }).items;
    const sellerItems = (await sellerInventory.json() as { items: Array<{ attire_id: string }> }).items;
    assert.ok(buyerItems.some(item => item.attire_id === sellerItem), 'recipient GET /inventory includes received item');
    assert.ok(!sellerItems.some(item => item.attire_id === sellerItem), 'former owner GET /inventory excludes sent item');
    if (buyerItem) {
      assert.ok(sellerItems.some(item => item.attire_id === buyerItem));
      assert.ok(!buyerItems.some(item => item.attire_id === buyerItem));
    }
    const history = await pool.query('SELECT item_id,from_user_id,to_user_id,reason FROM inventory_item_history WHERE offer_id=$1 ORDER BY item_id', [offer]);
    assert.equal(history.rowCount, kind === 'trade' ? 2 : 1);
    assert.ok(history.rows.some(row => row.item_id === sellerItem && row.from_user_id === seller.id && row.to_user_id === buyer.id && row.reason === (kind === 'trade' ? 'trade' : 'sale')));
    if (buyerItem) assert.ok(history.rows.some(row => row.item_id === buyerItem && row.from_user_id === buyer.id && row.to_user_id === seller.id && row.reason === 'trade'));
    const audit = await pool.query("SELECT actor_user_id,action,entity_type,entity_id FROM audit_events WHERE entity_id=$1 AND action='complete'", [offer]);
    assert.equal(audit.rowCount, 1);
    assert.equal(audit.rows[0].actor_user_id, seller.id);
    assert.equal(audit.rows[0].entity_type, 'offer');
    console.log(`PASS ${kind}: two confirmations, inventory, history, sold listing and audit`);
  }
} finally {
  await new Promise<void>(resolve => server.close(() => resolve()));
  await pool.end();
}
