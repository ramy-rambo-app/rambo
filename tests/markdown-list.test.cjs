const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const s=fs.readFileSync(require('node:path').join(__dirname,'../app.js'),'utf8');
const c=vm.createContext({esc:s=>s});vm.runInContext(s.slice(s.indexOf('function inl'),s.indexOf('function bubble')),c);
assert.equal(c.md('1. First\nSource\n2. Second\nSource'),'<ol><li>First</li></ol><p>Source</p><ol start="2"><li>Second</li></ol><p>Source</p>');
assert.equal(c.md('1. First\n2. Second'),'<ol><li>First</li><li>Second</li></ol>');
console.log('PASS list numbering continues correctly after a source paragraph');
