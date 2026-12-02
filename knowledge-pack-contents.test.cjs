const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.resolve(__dirname,'..');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'packs/manifest.json'),'utf8'));
assert.strictEqual(manifest.version,'6.0.0');
assert.strictEqual(manifest.target_budget_bytes,500000000);
assert.strictEqual(manifest.max_pack_bytes,25000000);
assert(manifest.pack_count>=15,'expanded knowledge pack set missing');
assert(manifest.declared_pack_bytes<=manifest.target_budget_bytes,'declared pack total exceeds budget');
let total=0, rules=0; const ids=new Set();
for(const p of manifest.packs){
  assert(!ids.has(p.id),'duplicate pack id '+p.id); ids.add(p.id);
  const file=path.join(root,p.file.replace(/^\.\//,'').split('?')[0]);
  const stat=fs.statSync(file); assert(stat.size<=25000000,'pack too large '+p.id);
  assert.strictEqual(stat.size,p.size_bytes,'manifest size mismatch '+p.id);
  const data=JSON.parse(fs.readFileSync(file,'utf8'));
  assert(Array.isArray(data.rules)&&data.rules.length>0,'empty rule pack '+p.id);
  for(const r of data.rules){
    assert(r.id&&r.area&&r.rule,'rule missing base fields '+p.id);
    assert(r.keywords===undefined||Array.isArray(r.keywords),'keywords must be array '+r.id);
    if(r.recommended_action!==undefined) assert(typeof r.recommended_action==='string');
    rules++;
  }
  total+=stat.size;
}
assert.strictEqual(total,manifest.declared_pack_bytes);
for(const id of ['chart-diagnostics','song-metadata-levels','character-atlas-diagnostics','stage-position-calibration','script-event-migration','audio-media-assets','archive-safety-diagnostics','runtime-playtest-checklist','error-diagnostics-playbooks']) assert(ids.has(id),'missing expansion module '+id);
const all=manifest.packs.map(p=>JSON.parse(fs.readFileSync(path.join(root,p.file.replace(/^\.\//,'').split('?')[0]),'utf8'))).flatMap(x=>x.rules);
for(const term of ['sustain','feet-anchor','cameraOffsets','gemini-429','path traversal','Freeplay']) assert(all.some(r=>(r.id+' '+r.rule+' '+(r.keywords||[]).join(' ')+' '+(r.symptom||'')).toLowerCase().includes(term.toLowerCase())),'missing topic '+term);
console.log(`Knowledge pack expansion passed: ${manifest.pack_count} packs, ${rules} rules, ${total} bytes / 500000000 budget.`);
