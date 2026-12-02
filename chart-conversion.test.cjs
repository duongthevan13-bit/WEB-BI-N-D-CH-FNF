const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const start=html.indexOf('  function bpmAtTime(timeMs, timeChanges) {');
const end=html.indexOf('  function parseLuaStage(luaText) {',start);
assert(start>=0&&end>start,'chart conversion helper block must exist');
const sandbox={};
vm.runInNewContext(html.slice(start,end)+'\nthis.convertChart=convertChart;',sandbox);
function report(){return {invalidNotes:0,noteKinds:{},unsupportedNoteKinds:{},unsupportedEvents:{},unsupportedEventSamples:[]};}
const source={bpm:120,speed:1,notes:[
  {mustHitSection:true,sectionBeats:4,sectionNotes:[[0,0,0],[250,4,0],[500,1,350],[750,8,0]]},
  {mustHitSection:false,changeBPM:true,bpm:60,sectionBeats:4,sectionNotes:[[2000,0,0],[2250,4,125]]}
]};
const r=report();
const converted=sandbox.convertChart(source,[[6000,[['Camera Zoom with Tween','sineInOut','1,1.2'],['unknown-event','x','y']]]],r,true);
assert.equal(converted.notes.length,5,'valid source notes including the long note must survive');
assert.equal(r.invalidNotes,1,'invalid lane should be reported, not silently exported');
assert.equal(converted.notes.find(n=>n.t===500).l,350,'sustain duration must remain in milliseconds');
assert.equal(converted.notes.find(n=>n.t===0).d,0,'player-owned lane in mustHitSection maps to the player side');
assert.equal(converted.notes.find(n=>n.t===250).d,4,'opponent-owned lane in mustHitSection maps to the opponent side');
assert.equal(converted.notes.find(n=>n.t===2000).d,4,'lane ownership reverses when mustHitSection is false');
assert.equal(converted.notes.find(n=>n.t===2250).d,0,'second-side ownership is preserved');
assert.deepEqual(Array.from(converted.timeChanges,x=>x.t),[0,2000]);
assert.equal(converted.timeChanges[1].b,4);
assert(converted.events.some(e=>e.e==='ZoomCamera'&&e.t===6000));
assert.equal(r.unsupportedEvents['unknown-event'],1,'unknown events must be explicitly reported');
assert(converted.notes.every(n=>n.d>=0&&n.d<=7));
const roundTrip=JSON.parse(JSON.stringify(converted));
assert.equal(roundTrip.notes.length,converted.notes.length,'JSON serialization must not drop chart notes');
assert.equal(roundTrip.notes.find(n=>n.t===500).l,350,'JSON serialization must retain sustain length');
console.log('Chart conversion tests passed: note retention, sustain length, invalid-lane warning, BPM map and unsupported-event reporting.');
