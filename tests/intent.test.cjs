/* d194 — «اشرحلي» لوحدها مش مذاكرة: سؤال الشرح يروح للمحادثة العادية (من غير بلوك «أسئلة تدريب»)،
   ووضع المذاكرة يفضل شغال لما الطلب مذاكرة/امتحان/مسألة صريح. */
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const app=readFileSync(join(__dirname,'../app.js'),'utf8');
const fn=(n)=>{const m=app.match(new RegExp('^function '+n+'\\([^)]*\\)\\{[\\s\\S]*?^\\}','m'));return m?m[0]:''};
const ctx={console,RegExp,String,JSON,Array,Object,Set,Number,Math};
vm.createContext(ctx);
vm.runInContext(fn('detectIntent')+'\n'+fn('hasDoc'),ctx);
let pass=0,fail=0;
const check=(n,f)=>{try{f();pass++;console.log('PASS  '+n)}catch(e){fail++;console.log('FAIL  '+n+' — '+e.message)}};
const D=(t)=>{try{return ctx.detectIntent(t,null,null)}catch(e){return 'ERR:'+e.message}};

for(const q of ['إزاي أجهّز ملف ترقية لوظيفة أعلى؟','اشرحلي بالتفصيل إزاي أحسب صافي راتبي','اشرحلي إزاي أجهّز ملف ترقية','فهمني يعني ايه محضر رسمي'])
  check('سؤال شرح مش مذاكرة: «'+q+'»',()=>assert.notEqual(D(q),'study'));
for(const q of ['ذاكرلي الفيزياء','عندي امتحان بكرة','حل لي المسألة دي','اعمللي أسئلة تدريب'])
  check('طلب مذاكرة صريح: «'+q+'»',()=>assert.equal(D(q),'study'));
console.log('\n'+(pass+fail)+' فحص · نجح '+pass+' · فشل '+fail);
process.exit(fail?1:0);
