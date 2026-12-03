import assert from 'node:assert/strict';
import { describeHairMask } from '../src/utils/hairMaskDescriptor';
import { matchInventoryTemplate } from '../src/utils/inventoryTemplateMatcher';
import { getItemColor } from '../src/utils/outfitStore';

function rectangle(width: number, height: number, color: [number,number,number]) {
  const pixels = new Uint8Array(64 * 64 * 4), mask = new Uint8Array(64 * 64);
  for (let y=8; y<8+height; y++) for (let x=10; x<10+width; x++) { const i=y*64+x; mask[i]=1; pixels.set([...color,255], i*4); }
  return { pixels, mask };
}
const blue = rectangle(20, 40, [135,195,220]);
const descriptor = describeHairMask(blue.pixels, blue.mask, 64, 64);
assert.ok(descriptor);
assert.equal(descriptor.colorHex, '#87C3DC');
assert.equal(descriptor.length, 'long');
assert.equal(descriptor.style, 'straight');
assert.equal(descriptor.confidence, 'low');
assert.equal(describeHairMask(blue.pixels, blue.mask, 64, 64, .5)?.length, 'chin');
assert.equal(describeHairMask(blue.pixels, new Uint8Array(4096), 64, 64), null);
assert.equal(describeHairMask(blue.pixels, blue.mask, 1, 1), null);
assert.equal(describeHairMask([], [], 64, 64), null);
const pale = rectangle(20, 40, [235,238,241]);
const white = rectangle(20, 40, [245,245,245]);
assert.equal(describeHairMask(pale.pixels, pale.mask, 64, 64)?.colorName, 'pale blue');
assert.equal(describeHairMask(white.pixels, white.mask, 64, 64)?.colorName, 'White');
assert.equal(getItemColor('#FF0000', 'black wig', {manual:'#112233', scanned:'#336699'}), '#112233');
assert.equal(getItemColor('#FF0000', 'black wig', {scanned:'#336699'}), '#336699');
assert.equal(getItemColor('#FF0000', 'black wig'), '#000000');
assert.equal(getItemColor('#FF0000', 'wig'), '#FF0000');
const match = matchInventoryTemplate({type:'wig', hairDescriptor:descriptor}, 'female');
assert.equal(match.requiresConfirmation, true);
assert.equal(match.alternatives?.length, 3);
assert.equal(match.alternatives?.[0], 'hair/long_straight');
assert.equal(match.template_key, 'hair/short_messy');
const named = matchInventoryTemplate({type:'wig', style:'Wig Inosuke'}, 'female');
assert.equal(named.alternatives?.[0], 'hair/tt_inosuke');
assert.equal(named.requiresConfirmation, true);
console.log('hair descriptor and matching: 21 assertions passed');
