const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const s=fs.readFileSync(require('node:path').join(__dirname,'../app.js'),'utf8');
const section=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b));
const c=vm.createContext({});vm.runInContext(section('function audioSegment(','async function idbPut('),c);
assert.equal(JSON.stringify(c.audioSegment({id:'fixture_1',sid:'fixture',n:1,blob:'audio fixture',ts:1,txt:'transcript fixture'})),JSON.stringify({id:'fixture_1',sid:'fixture',n:1,blob:'audio fixture',ts:1}));
assert.match(section('async function idbPut(','async function idbAll('),/\.put\(audioSegment\(o\)\)/);
assert.doesNotMatch(section('async function recoverRec(','async function transcribeBig('),/segs\[i\]\.txt|idbPut\(/);
assert.doesNotMatch(section('const startSeg=()=>','// ---------- ui'),/txt:recTxt/);
console.log('PASS recording recovery stores audio only; cached text is not used and new text cannot reach segment storage');
