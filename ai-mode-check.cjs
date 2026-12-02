const fs = require('fs');
const path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const standalone = fs.readFileSync(path.join(__dirname, '..', 'FNF-Converter.html'), 'utf8');
const sw = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
const checks = [
  ['AI auto button exists', /id="aiAuto"/.test(html)],
  ['AI auto runs V-Slice target', /aiAutoButton[\s\S]*?targetEngineEl\.value = 'vslice'/.test(html)],
  ['AI diagnosis is attached to output report', /report\.aiDiagnosis = buildAIDiagnosis\(report\)/.test(html)],
  ['AI described as FNF rule engine with public-doc sync', /FNF rule engine \+ Gemini \+ modular offline FNF knowledge/.test(html) && /FNFConversionKnowledge/.test(html)],
  ['does not execute Lua', /Lua\/HScript\/Haxe source code was not executed/.test(html)],
  ['HTML copies are synchronized', html === standalone],
  ['offline app shell cache exists', /SHELL_CACHE='fnf-conversion-ai-shell-v6\.0\.0'/.test(sw)],
  ['old self-unregister behavior removed', !/registration\.unregister/.test(sw)],
  ['PWA service worker registration enabled', /navigator\.serviceWorker\.register\('\.\/sw\.js'/.test(html)]
];
for (const [name, ok] of checks) console.log((ok ? 'PASS: ' : 'FAIL: ') + name);
if (checks.some(x => !x[1])) process.exit(1);
