// d189: صفحة جافاسكريبت أو حيطة دخول لازم تتقال لها رسالة محددة، مش الرسالة العامة.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(process.argv[2]||require('node:path').join(__dirname,'../app.js'),'utf8');
const S='function pageClean(', E='function unreadPage(';
const i=src.indexOf(S), j=src.indexOf(E);
assert.ok(i>0&&j>i,'functions not found');
const ctx=vm.createContext({});
vm.runInContext(src.slice(i,j)+'\nthis.readPage=readPage;this.jsShellText=jsShellText;this.pageClean=pageClean;',ctx);
const long='هذا نص عربي طويل بما يكفي ليعتبر محتوى حقيقي في الصفحة وليس صفحة فارغة أو حيطة دخول على الإطلاق';
let r=ctx.readPage('Please enable JavaScript to continue',2600,1400);
assert.equal(r.js,true,'js shell -> js=true'); assert.equal(r.text,'');
r=ctx.readPage('Log in to continue\n'+long,2600,1400);
assert.equal(r.text,'','login wall -> no text');
r=ctx.readPage(long,2600,1400);
assert.ok(r.text.length>40,'normal prose -> text'); assert.equal(r.js,false);
r=ctx.readPage('',2600,1400);
assert.equal(r.text,'','empty -> no text');
console.log('PASS 4 unread-page cases');
