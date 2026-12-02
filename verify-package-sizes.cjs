const fs=require('fs');const path=require('path');const root=path.resolve(__dirname,'..');const max=25*1000*1000;let fail=false;
function walk(dir){for(const name of fs.readdirSync(dir)){const file=path.join(dir,name);const st=fs.statSync(file);if(st.isDirectory())walk(file);else if(st.size>max){console.error('FAIL',path.relative(root,file),(st.size/1048576).toFixed(2)+' MB');fail=true;}}}
walk(root);if(fail)process.exit(1);console.log('PASS: every project file is <=25 MB.');
