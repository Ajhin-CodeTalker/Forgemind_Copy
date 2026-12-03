// Future use only, after explicit confirmation of the exact owner email.
require('dotenv').config({quiet:true});const {Pool}=require('pg');
(async()=>{
 const at=process.argv.indexOf('--email'),email=at>=0?process.argv[at+1]:null;
 if(!email||!process.argv.includes('--confirm'))throw Error('exact_email_and_explicit_confirm_required');
 const e=process.env;if(e.NODE_ENV!=='development'||!['localhost','127.0.0.1','::1'].includes(e.DB_HOST)||!/_dev$/.test(e.DB_NAME))throw Error('local_development_required');
 const pool=new Pool({host:e.DB_HOST,port:Number(e.DB_PORT||5432),database:e.DB_NAME,user:e.DB_USER,password:e.DB_PASSWORD,connectionTimeoutMillis:3000}),client=await pool.connect();
 try{await client.query('BEGIN');const users=(await client.query('SELECT user_id FROM users WHERE lower(email)=lower($1) FOR SHARE',[email])).rows;if(users.length!==1)throw Error('one_existing_account_required');await client.query('INSERT INTO materials_catalog_reviewers(user_id) VALUES($1) ON CONFLICT DO NOTHING',[users[0].user_id]);await client.query('COMMIT');console.log('Review permission granted to the one explicitly confirmed existing account.');}catch(e){await client.query('ROLLBACK');throw e;}finally{client.release();await pool.end();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
