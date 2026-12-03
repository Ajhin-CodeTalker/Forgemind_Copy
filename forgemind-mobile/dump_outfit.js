/**
 * Run this in browser console on localhost:8081 to dump the outfit for debugging
 * 
 * Usage:
 * 1. Open browser console (F12)
 * 2. Copy-paste this entire script
 * 3. Press Enter
 * 4. Copy the output and save as outfit_dump.txt
 */

(function() {
  const projectId = 'proj-1794998525856-41hy5rzobcw';
  
  // Find all keys matching this project
  console.log('=== SEARCHING FOR OUTFIT KEYS ===');
  const matchingKeys = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.includes(projectId)) {
      matchingKeys.push(key);
      console.log(`Found: ${key}`);
    }
  }
  
  if (matchingKeys.length === 0) {
    console.log('NO KEYS FOUND for project:', projectId);
    console.log('\nAll outfit keys:');
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.includes('@forgemind:outfit')) {
        console.log(key);
      }
    }
    return;
  }
  
  // Dump each matching key
  matchingKeys.forEach(key => {
    console.log(`\n=== KEY: ${key} ===`);
    const value = localStorage.getItem(key);
    if (!value) {
      console.log('(empty)');
      return;
    }
    
    try {
      const parsed = JSON.parse(value);
      console.log('VERSION:', parsed.version);
      console.log('BODY:', parsed.body);
      console.log('PIECES:', Object.keys(parsed.pieces || {}).length, 'slots');
      console.log('TEMPLATE_SELECTIONS:', Object.keys(parsed.templateSelections || {}).length);
      console.log('ITEM_SELECTIONS:', Object.keys(parsed.itemSelections || {}).length);
      console.log('\nFULL JSON (shortened):');
      console.log(JSON.stringify(parsed, null, 2).substring(0, 2000));
      console.log('\n... (truncated, see full below)');
      console.log('\nFULL JSON:');
      console.log(JSON.stringify(parsed, null, 2));
    } catch (e) {
      console.log('PARSE ERROR:', e.message);
      console.log('RAW VALUE:', value.substring(0, 500));
    }
  });
  
  console.log('\n=== COPY THE OUTPUT ABOVE AND SAVE AS outfit_dump.txt ===');
})();
