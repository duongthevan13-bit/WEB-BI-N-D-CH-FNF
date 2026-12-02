const fs=require('fs');const path=require('path');const assert=require('assert');
const root=path.resolve(__dirname,'..');const max=25*1000*1000;
const manifest=JSON.parse(fs.readFileSync(path.join(root,'packs/manifest.json'),'utf8'));
assert.strictEqual(manifest.target_budget_bytes,500*1000*1000);
assert.strictEqual(manifest.max_pack_bytes,max);
assert(manifest.packs.length>=4);assert(manifest.declared_pack_bytes<=manifest.target_budget_bytes);assert(manifest.pack_count===manifest.packs.length);
for(const p of manifest.packs){const full=path.join(root,p.file.replace(/^\.\//,'').split('?')[0]);const stat=fs.statSync(full);assert(stat.size<=max,`${p.file} exceeds 25 MiB`);assert.strictEqual(stat.size,p.size_bytes,`${p.file} manifest mismatch`);const data=JSON.parse(fs.readFileSync(full,'utf8'));assert(Array.isArray(data.rules)&&data.rules.length>0);}
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');assert(html.includes('Ngân sách 500 MB'));assert(html.includes('MAX_PACK_BYTES=25*1000*1000'));assert(html.includes('declaredTotal>BUDGET_BYTES'));assert(html.includes('before.bytes+reserve>BUDGET_BYTES'));assert(html.includes('const BUDGET_BYTES=500*1000*1000'));
console.log('Package manager tests passed:',manifest.packs.length,'packs; every pack <=25 MiB.');
