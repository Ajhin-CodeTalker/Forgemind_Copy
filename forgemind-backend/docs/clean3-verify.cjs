// Read-only verifier for CLEAN-3. Never contacts a database before the local guard.
const fs=require('fs'),path=require('path'),a=require('assert/strict');
const {assertLocalDatabase}=require('../scripts/local-database-guard.cjs');assertLocalDatabase();
const e=process.env,c=new(require('pg').Client)({host:e.DB_HOST,port:e.DB_PORT,database:e.DB_NAME,user:e.DB_USER,password:e.DB_PASSWORD,connectionTimeoutMillis:3000});
async function q(s,p){assertLocalDatabase();return(await c.query(s,p)).rows;}
async function main(){await c.connect();await q('BEGIN READ ONLY');
 const source=fs.readFileSync(path.join(__dirname,'../src/marketplace/listings.ts'),'utf8');const seeds=source.split('export const SHARED_SEED_SELLER_IDS: readonly string[] = [')[1].split('];')[0].match(/[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}/g);
 const feed=await q("SELECT l.listing_id,l.item_title FROM listings l JOIN permitted_categories pc ON pc.category_id=l.category_id JOIN users u ON u.user_id=l.seller_user_id WHERE l.listing_status='active' AND l.screening_result='passed' AND l.removed_at IS NULL AND NOT(l.seller_user_id=ANY($1::uuid[])) ORDER BY l.created_at DESC,l.listing_id DESC",[seeds]);a(!feed.some(r=>r.item_title==='Test Varchar Fix Item'));
 const result=JSON.parse(fs.readFileSync(path.join(__dirname,'CLEAN-3-result.json'),'utf8'));
 for(const o of result.ownerCounts){const inv=await q('SELECT * FROM owned_attire WHERE user_id=$1 ORDER BY created_at DESC',[o.owner_id]);a.equal(inv.length,o.inventory_after);const ls=await q('SELECT listing_id FROM listings WHERE seller_user_id=$1',[o.owner_id]);a.equal(ls.length,o.listings_after);}
 a.equal((await q("SELECT listing_id FROM listings WHERE item_title='Test Varchar Fix Item'")).length,0);await q('ROLLBACK');
 result.feedVerification={status:'EXECUTED-AND-VERIFIED',visible:feed.length,testListings:0,filters:'active, passed, removed_at IS NULL, shared seed seller exclusion; all pages',myItems:'user_id=$1 ORDER BY created_at DESC; every account'};fs.writeFileSync(path.join(__dirname,'CLEAN-3-result.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result.feedVerification));}
main().catch(async err=>{try{await q('ROLLBACK')}catch{}console.error(err.message);process.exitCode=1}).finally(()=>c.end());
