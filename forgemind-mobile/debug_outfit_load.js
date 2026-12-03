/**
 * DEBUG SCRIPT - Run in browser console to see which check fails
 * 
 * Paste this entire script in browser console on localhost:8081
 */

(async function() {
  const projectId = 'proj-1794998525856-41hy5rzobcw';
  
  // Find the key
  let foundKey = null;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.includes(projectId)) {
      foundKey = key;
      break;
    }
  }
  
  if (!foundKey) {
    console.error('NO KEY FOUND for project:', projectId);
    console.log('All outfit keys:');
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.includes('@forgemind:outfit')) {
        console.log(key);
      }
    }
    return;
  }
  
  console.log('=== FOUND KEY:', foundKey);
  
  const json = localStorage.getItem(foundKey);
  if (!json) {
    console.error('KEY EXISTS BUT VALUE IS EMPTY');
    return;
  }
  
  let data;
  try {
    data = JSON.parse(json);
  } catch (e) {
    console.error('PARSE ERROR:', e.message);
    console.log('RAW VALUE:', json.substring(0, 500));
    return;
  }
  
  console.log('=== PARSED DATA ===');
  console.log('version:', data.version);
  console.log('body:', data.body);
  console.log('pieces slots:', Object.keys(data.pieces || {}).length);
  console.log('templateSelections:', Object.keys(data.templateSelections || {}).length);
  console.log('itemSelections:', Object.keys(data.itemSelections || {}).length);
  
  // Run the checks
  console.log('\n=== RUNNING CHECKS ===');
  
  // Check 1: version
  if (data?.version !== 3) {
    console.error('❌ CHECK 1 FAILED: version !== 3, got:', data.version);
    return;
  }
  console.log('✅ CHECK 1 PASSED: version === 3');
  
  // Check 2: pieces exists and is object
  if (!data.pieces || typeof data.pieces !== 'object') {
    console.error('❌ CHECK 2 FAILED: pieces missing or not object');
    return;
  }
  console.log('✅ CHECK 2 PASSED: pieces exists and is object');
  
  // Check 3: body validation
  if (data.body !== undefined && data.body !== 'male' && data.body !== 'female') {
    console.error('❌ CHECK 3 FAILED: invalid body:', data.body);
    return;
  }
  console.log('✅ CHECK 3 PASSED: body valid');
  
  // Check 4: showReferenceLook
  if (data.showReferenceLook !== undefined && typeof data.showReferenceLook !== 'boolean') {
    console.error('❌ CHECK 4 FAILED: showReferenceLook not boolean');
    return;
  }
  console.log('✅ CHECK 4 PASSED: showReferenceLook valid');
  
  // Check 5: templateSelections
  if (data.templateSelections !== undefined) {
    if (!data.templateSelections || typeof data.templateSelections !== 'object' || Array.isArray(data.templateSelections)) {
      console.error('❌ CHECK 5 FAILED: templateSelections structure invalid');
      return;
    }
    for (const [slot, sel] of Object.entries(data.templateSelections)) {
      if (!sel || typeof sel.itemId !== 'string' || !sel.piece || typeof sel.piece.type !== 'string') {
        console.error('❌ CHECK 5 FAILED: templateSelections[' + slot + '] invalid:', sel);
        return;
      }
    }
  }
  console.log('✅ CHECK 5 PASSED: templateSelections valid');
  
  // Check 6: pieces validation (THE LIKELY CULPRIT)
  console.log('\n=== CHECKING INDIVIDUAL PIECES ===');
  
  // Load color palette to check colors
  const colorResponse = await fetch('/src/data/outfitPalette.json');
  const paletteData = await colorResponse.json();
  
  const colorNamesResponse = await fetch('/src/data/colorNames.json');
  const colorNamesData = await colorNamesResponse.json();
  
  function getColorFromName(colorName) {
    if (!colorName) return null;
    const normalized = colorName.trim().toLowerCase();
    if (/^#[0-9a-f]{6}$/i.test(normalized)) return normalized.toUpperCase();
    if (/^#[0-9a-f]{3}$/i.test(normalized)) {
      return `#${normalized.slice(1).split('').map(c => c + c).join('')}`.toUpperCase();
    }
    const fromPalette = paletteData.colors.find(color => 
      color.id === normalized || color.name.toLowerCase() === normalized
    );
    if (fromPalette) return fromPalette.hex.toUpperCase();
    return colorNamesData[normalized] ?? null;
  }
  
  let failedSlot = null;
  for (const [slot, p] of Object.entries(data.pieces)) {
    if (!p) continue;
    
    console.log(`\nSlot "${slot}":`, {
      on: p.on,
      color: p.color,
      itemId: p.itemId,
      source: p.source
    });
    
    if (typeof p.on !== 'boolean') {
      console.error(`  ❌ p.on is not boolean, got:`, typeof p.on, p.on);
      failedSlot = slot;
      break;
    }
    
    const resolvedColor = getColorFromName(p.color);
    if (!resolvedColor) {
      console.error(`  ❌ p.color "${p.color}" cannot be resolved to a valid color`);
      console.log(`  Available colors:`, paletteData.colors.map(c => c.id).slice(0, 10), '...');
      failedSlot = slot;
      break;
    }
    console.log(`  ✅ color "${p.color}" resolves to ${resolvedColor}`);
    
    if (p.itemId !== undefined && typeof p.itemId !== 'string') {
      console.error(`  ❌ p.itemId is not string, got:`, typeof p.itemId);
      failedSlot = slot;
      break;
    }
  }
  
  if (failedSlot) {
    console.error('\n❌ PIECE VALIDATION FAILED AT SLOT:', failedSlot);
    console.log('\nFull piece data:', data.pieces[failedSlot]);
  } else {
    console.log('\n✅ ALL PIECE CHECKS PASSED');
  }
  
  console.log('\n=== FULL DATA (for report) ===');
  console.log(JSON.stringify(data, null, 2));
  
})();
