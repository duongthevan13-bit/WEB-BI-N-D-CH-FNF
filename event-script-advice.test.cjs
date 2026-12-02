const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

// Event advice (knowledge layer, pure functions extracted from production HTML).
{
  const b = html.indexOf('  const EVENT_ADVICE=');
  const e = html.indexOf('  function guidance(scan){', b);
  assert(b > 0 && e > b, 'event advice region must exist');
  const ctx = {};
  vm.runInNewContext(html.slice(b, e) + '\nthis.eventAdvice = eventAdvice; this.EVENT_ADVICE = EVENT_ADVICE;', ctx);
  assert.strictEqual(ctx.eventAdvice('Camera Follow Pos').status, 'mapped');
  assert.strictEqual(ctx.eventAdvice('Add Camera Zoom').status, 'approximate');
  assert.strictEqual(ctx.eventAdvice('Hey!').status, 'manual');
  assert.strictEqual(ctx.eventAdvice('Screen Shake').status, 'none');
  assert.strictEqual(ctx.eventAdvice('MyCustomThing').status, 'custom');
  assert.strictEqual(ctx.eventAdvice('').status, 'custom');
  // Every pack rule corresponds to an embedded entry, so pack and engine cannot drift.
  const pack = JSON.parse(fs.readFileSync(path.join(root, 'packs/event-matrix.json'), 'utf8'));
  assert.strictEqual(pack.rules.length, Object.keys(ctx.EVENT_ADVICE).length + 1);
  for (const key of Object.keys(ctx.EVENT_ADVICE)) assert(pack.rules.some((r) => r.rule.startsWith(key + ' [')), 'pack missing ' + key);
}

// Lua classification + difficulty.
{
  const b = html.indexOf('  const LUA_VSLICE_HINTS');
  const e = html.indexOf('  async function analyzeLuaFiles', b);
  assert(b > 0 && e > b, 'lua region must exist');
  const ctx = { TextEncoder, Set };
  vm.runInNewContext(html.slice(b, e) + '\nthis.analyzeLuaText = analyzeLuaText; this.classifyLuaKind = classifyLuaKind;', ctx);
  assert.strictEqual(ctx.classifyLuaKind('stages/spooky.lua'), 'stage-script');
  assert.strictEqual(ctx.classifyLuaKind('custom_events/Shake.lua'), 'custom-event');
  assert.strictEqual(ctx.classifyLuaKind('custom_notetypes/Hurt.lua'), 'custom-note');
  assert.strictEqual(ctx.classifyLuaKind('scripts/x.lua'), 'global-script');
  assert.strictEqual(ctx.classifyLuaKind('data/bopeebo/script.lua'), 'song-script');
  const easy = ctx.analyzeLuaText('stages/a.lua', "function onCreate()\n makeLuaSprite('bg','bg',0,0)\n addLuaSprite('bg')\nend");
  assert.strictEqual(easy.kind, 'stage-script');
  assert(['easy', 'medium'].includes(easy.difficulty));
  const hard = ctx.analyzeLuaText('scripts/b.lua', 'function onUpdate(e) doTweenX("a","b",1,1) triggerEvent("x") runTimer("t",1) setProperty("a",1) end\nfunction onBeatHit() end\nfunction onStepHit() end\nfunction onEvent() end\nfunction onCreatePost() end');
  assert.strictEqual(hard.difficulty, 'hard');
  assert(hard.findings.every((f) => typeof f.vslice === 'string'));
  const blocked = ctx.analyzeLuaText('scripts/c.lua', 'local f = io.open("x")');
  assert.strictEqual(blocked.difficulty, 'blocked');
  assert.strictEqual(ctx.analyzeLuaText('scripts/d.lua', '-- only a comment').difficulty, 'empty');
}
assert(html.includes('V6.0.0') && html.includes('eventAdvice'));
console.log('PASS: event advice matrix and Lua kind/difficulty classification');
