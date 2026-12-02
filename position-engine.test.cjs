const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const projectRoot = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(projectRoot, 'index.html'), 'utf8');
const profile = JSON.parse(fs.readFileSync(path.join(projectRoot, 'REFERENCE/FNF_VSLICE_0.8.8_104_MANIFEST_INDEX.json'), 'utf8'));

// Run the actual pure position helper code extracted from the production HTML.
const beginMarker = '// Psych dùng tọa độ góc trên-trái của sprite; V-Slice dùng điểm giữa-đáy (chân nhân vật).';
const endMarker = '  function parsePsychStageObjects(stageData) {';
const begin = html.indexOf(beginMarker);
const end = html.indexOf(endMarker, begin);
assert.ok(begin >= 0 && end > begin, 'position helper region must exist');
const helperSource = html.slice(begin, end);
const sandbox = {};
vm.runInNewContext(helperSource + '\nthis.testApi = { psychToVSliceFeet, characterOriginFromGeometry };', sandbox);
const api = sandbox.testApi;

// Character offset remains a CharacterData offset: it must not be added twice to the stage anchor.
const feet = Array.from(api.psychToVSliceFeet([100, 200], { position: [10, 20] }, { w: 300, h: 500 }));
assert.deepEqual(feet, [250, 700]);
assert.deepEqual(Array.from(api.characterOriginFromGeometry({ w: 300, h: 500 })), [150, 500]);
assert.equal(api.psychToVSliceFeet([100, 200], { position: [10, 20] }, null), null);

// The 0.8.8(104) index counts must match the IDs embedded in the converter code.
function setValues(name) {
  const re = new RegExp('const ' + name + ' = new Set\\(\\[([\\s\\S]*?)\\]\\);');
  const match = html.match(re);
  assert.ok(match, name + ' must be embedded');
  return [...match[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
}
assert.deepEqual(setValues('VSLICE_088_STOCK_CHARACTERS').sort(), [...profile.stockCharacters].sort());
assert.deepEqual(setValues('VSLICE_088_STOCK_STAGES').sort(), [...profile.stockStages].sort());
assert.deepEqual(setValues('VSLICE_088_STOCK_LEVELS').sort(), [...profile.stockLevels].sort());
assert.equal(profile.stockCharacterJsonCount, 46);
assert.equal(profile.stockStageJsonCount, 21);
assert.equal(profile.stockLevelJsonCount, 10);

// Regression checks for the three source-level bugs fixed in this release.
assert.match(html, /VSLICE_088_STOCK_CHARACTERS\.has\(String\(id \|\| ''\)\)/);
assert.match(html, /stageCast\[rawStage\]\.uses\.push\(\{\s*player: resolvedPlayerId, opponent: resolvedOpponentId,/);
assert.match(html, /V-Slice sẽ dùng mặc định \[0,0\]/);
assert.doesNotMatch(html, /position:\s*toVSlice\([^\n]+\)\s*\|\|\s*positions\./);
assert.match(html, /stageChartVariants/);
assert.match(html, /positionAudit\[stageId\]\.castSelection = \{/);

const standalone = fs.readFileSync(path.join(projectRoot, 'FNF-Converter.html'), 'utf8');
assert.equal(standalone, html, 'standalone HTML must match main HTML byte-for-byte');

console.log('PASS: feet-anchor math, missing-geometry guard, stock APK ID profile, per-song cast selection, variant audit, and HTML synchronization.');
