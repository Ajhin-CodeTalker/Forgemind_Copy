import assert from 'node:assert/strict';
import express from 'express';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { createItemPhotoRouter, validateItemPhoto } from '../src/ai/itemPhotoRouter';
const valid = {category:'wig',colorName:'navy',colorHex:'#102050',tipColorName:'blue',tipColorHex:'#0055ff',length:'short',style:'bob'};
assert.deepEqual(validateItemPhoto(valid), valid);
assert.throws(() => validateItemPhoto({...valid, tipColorHex:'blue'}));
assert.throws(() => validateItemPhoto({...valid, colorHex:'#fff'}));
assert.throws(() => validateItemPhoto({...valid, tipColorHex:null}));
const app=express();app.use(createItemPhotoRouter({requireUser:async()=>({user_id:'test'})}));
const server=createServer(app);server.listen(0,'127.0.0.1');await once(server,'listening');
const address=server.address();if(!address||typeof address==='string')throw Error('no address');
try { const form=new FormData();form.append('itemPhoto','true');const r=await fetch(`http://127.0.0.1:${address.port}/item-photo`,{method:'POST',body:form});assert.equal(r.status,400);assert.equal((await r.json()).status,'consent_required');console.log('Item photo validation and consent gate passed.'); } finally {server.close();}
