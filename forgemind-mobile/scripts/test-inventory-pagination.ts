import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inventoryPage } from '../src/utils/inventoryPagination';
for (const count of [0,1,5,6,20,121]) test(`pagination preserves ${count} records and never shows more than five`, () => {
 const items = Array.from({ length: count }, (_, i) => i); const pages = Math.max(1, Math.ceil(count / 5)); let seen: number[] = [];
 for (let i=1; i<=pages; i++) { const result=inventoryPage(items,i); assert.ok(result.items.length<=5); assert.equal(result.pages,pages); seen.push(...result.items); if(count) {assert.equal(result.start,(i-1)*5+1);assert.equal(result.end,Math.min(i*5,count));} else {assert.equal(result.start,0);assert.equal(result.end,0)} }
 assert.deepEqual(seen,items); assert.equal(inventoryPage(items,999).page,pages); assert.equal(inventoryPage(items,-3).page,1);
});
