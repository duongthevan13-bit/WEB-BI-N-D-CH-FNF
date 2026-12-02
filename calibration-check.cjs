const assert=require('node:assert/strict');const fs=require('node:fs');const html=fs.readFileSync('index.html','utf8');
for(const id of ['calPlayerX','calPlayerY','calOpponentX','calOpponentY','calGfX','calGfY','calReset','calStepUp','calStepDown','calStepLeft','calStepRight','optOptimize']) assert.ok(html.includes('id="'+id+'"'), 'missing calibration UI '+id);
assert.ok(html.includes('function calibratedPosition(pos, role)'));assert.ok(html.includes('manualCalibration'));assert.ok(html.includes("compressionOptions: { level: ($('optOptimize')"));
console.log('PASS: calibration UI and optimization toggle static checks');
