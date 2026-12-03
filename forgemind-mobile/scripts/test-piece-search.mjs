import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import loader from './load-production.cjs';
const { presentPiece, pieceSearchUrl, openPieceSearch, plainPieceText, IMAGE_AI_OFF } = loader.load('src/utils/pieceSearch.ts');
const analysis = JSON.parse(fs.readFileSync('scripts/fixtures/task07-synthetic.json','utf8'));
const manual = {id:'piece-123-keep',source:'user',originalAI:null,userCorrections:[],value:{type:'bottom',name:'black hakama pants',colors:['#000000'],style:'',material:'',notes:'Check the pleats and wide legs.',plan:'buy'}};
test('fake-provider pieces have readable names, type, colors and a short visual search line',()=>{
  for(const piece of analysis.components){const value=presentPiece(piece);assert.ok(value.name.trim());assert.ok(value.type.trim());assert.ok(Array.isArray(value.colors));assert.ok(value.lookFor.trim());assert.ok(value.lookFor.length<=160);assert.ok(!/piece-\d|[a-f0-9]{8}-[a-f0-9-]{27}/i.test(JSON.stringify(value)));}
});
test('manual piece uses exactly supplied name/colors/notes with AI off',()=>{
  const value=presentPiece(manual);assert.equal(value.name,'Black hakama pants');assert.equal(value.type,'Bottom');assert.ok(value.colors[0].toLowerCase().includes('black'));assert.equal(value.lookFor,manual.value.notes);assert.equal(IMAGE_AI_OFF,'AI is off right now. Add pieces by hand.');
});
test('search uses only piece name plus cosplay plus character name',()=>{
  const url=new URL(pieceSearchUrl('black hakama pants','Gojo Satoru'));assert.equal(url.origin,'https://www.google.com');assert.equal(url.pathname,'/search');assert.equal(url.searchParams.get('q'),'black hakama pants cosplay Gojo Satoru');assert.equal([...url.searchParams.keys()].length,1);
});
test('unicode and punctuation are encoded as query text, not extra URL parameters',()=>{
  const url=new URL(pieceSearchUrl('A & B #wig?','雪 & hero'));assert.equal(url.searchParams.get('q'),'A & B #wig? cosplay 雪 & hero');assert.equal([...url.searchParams.keys()].length,1);
});
test('missing character does not insert a saved ID or a made-up character',()=>{
  assert.equal(new URL(pieceSearchUrl('wig','char-123-abcd')).searchParams.get('q'),'wig cosplay');assert.equal(new URL(pieceSearchUrl('wig','')).searchParams.get('q'),'wig cosplay');assert.throws(()=>pieceSearchUrl('piece-123-abcd','Hero'),/Name this piece/);
});
test('internal identifiers and empty markers are not displayed',()=>{
  for(const value of ['unknown','Not specified','piece-123-abcd','component:abc','11111111-1111-4111-8111-111111111111'])assert.equal(plainPieceText(value),'');
  const value=presentPiece({...manual,value:{...manual.value,name:'piece-123-abcd',notes:''}});assert.ok(!value.name.includes('123'));assert.ok(value.name.toLowerCase().includes('bottom'));
});
test('viewing/searching never changes saved IDs, values, prices or quantities',async()=>{
  const before=JSON.stringify(manual),calls=[];presentPiece(manual);await openPieceSearch(manual.value.name,'Hero',async url=>{calls.push(url);});assert.equal(calls.length,1);assert.equal(JSON.stringify(manual),before);assert.ok(!calls[0].includes(manual.id));
});
test('browser-open error propagates for inline UI feedback; never calls a second service',async()=>{
  let calls=0;await assert.rejects(openPieceSearch('wig','Hero',async()=>{calls++;throw Error('blocked');}),/blocked/);assert.equal(calls,1);
});
test('long descriptions are shortened; absent description does not invent materials or prices',()=>{
  const value=presentPiece({...manual,value:{...manual.value,notes:'x'.repeat(500)}});assert.equal(value.lookFor.length,160);
  const empty=presentPiece({...manual,value:{...manual.value,notes:'',colors:[]}});assert.deepEqual(empty.colors,[]);assert.equal(empty.lookFor,'Look for black hakama pants.');assert.equal(manual.value.material,'');
});
