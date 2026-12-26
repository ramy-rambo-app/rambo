/* d167 — سؤال عن رقم رسمي بصيغة تانية لازم يروح للكورpus، مش للموديل (اللي بيرد بأرقام قديمة). */
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const assert=require('node:assert/strict');
const vm=require('node:vm');

const app=readFileSync(join(__dirname,'../app.js'),'utf8');
const corpus=JSON.parse(readFileSync(join(__dirname,'../data/legal-corpus.json'),'utf8'));
// بناخد نص الدالة من app.js بالحرف (مع عدّ الأقواس) عشان الفحص يقيس الكود الحقيقي مش نسخة منه
const grab=(name)=>{
 const start=app.indexOf('function '+name+'(');
 if(start<0)throw new Error(name+' مش موجود في app.js');
 let i=app.indexOf('{',start), depth=0;
 for(let j=i;j<app.length;j++){
  if(app[j]==='{')depth++;
  else if(app[j]==='}'){depth--;if(depth===0)return app.slice(start,j+1)}
 }
 throw new Error(name+': قوس مش مقفول');
};

const box={LC:corpus, console, RegExp, String, JSON};
box.self=box;
vm.createContext(box);
vm.runInContext(grab('lcNorm')+'\n'+grab('lcLookup'), box);
const look=(q)=>box.lcLookup(q);

let pass=0, fail=0;
const check=(name,fn)=>{try{fn();pass++;console.log('PASS  '+name)}catch(e){fail++;console.log('FAIL  '+name+' — '+e.message)}};

// السؤال اللي فشل على اللايف ٢٦ ديسمبر: الرد كان «٢٠٢٤ جنيه من ١ يناير ٢٠٢٢» بدل ٨٥٠٠ من ١/١/٢٠٢٧
check('«الحد الأدنى لأجور العاملين في القطاع الخاص دلوقتي» → بند الحد الأدنى', ()=>{
  const e=look('ايه الحد الأدنى لأجور العاملين في القطاع الخاص دلوقتي؟');
  assert.ok(e,'مفيش بند اتطابق');
  assert.equal(e.id,'min-wage-private');
  assert.match(e.answer,/٨٥٠٠/);
});
check('«الحد الأدنى للأجور» بالتعريف العادي', ()=>{
  assert.equal(look('ايه الحد الأدنى للأجور؟').id,'min-wage-private');
});
check('«أقل أجر في القطاع الخاص»', ()=>{
  assert.equal(look('اقل أجر في القطاع الخاص كام؟').id,'min-wage-private');
});
check('«الحد الأدنى للرواتب»', ()=>{
  assert.equal(look('الحد الأدنى للرواتب في مصر كام؟').id,'min-wage-private');
});
check('سؤال التأمينات لسه شغال', ()=>{
  assert.equal(look('حدود أجر الاشتراك التأميني كام؟').id,'insurance-law-148-2019');
});
check('سؤال مالوش علاقة مايتخطفش', ()=>{
  assert.equal(look('ايه أفضل مطعم في المعادي؟'),null);
});
check('سؤال عن السن مايتخطفش كأنه حد أدنى للأجر', ()=>{
  assert.equal(look('الحد الأدنى للسن للعمل كام؟'),null);
});
check('البند غير المتحقق بيرجع بند مش إجابة', ()=>{
  const e=look('ايه نص قانون العمل رقم ١٢ لسنة ٢٠٠٣؟');
  assert.ok(e,'مفيش بند');
  assert.equal(e.status,'pending');
});
check('كل بند متحقق ليه مصدر وتاريخ تحقق', ()=>{
  for(const e of corpus.entries){ if(e.status!=='verified')continue;
    assert.match(e.source,/^https:\/\//,e.id); assert.match(e.verified,/^\d{4}-\d{2}-\d{2}$/,e.id); }
});

console.log('\n'+(pass+fail)+' فحص · نجح '+pass+' · فشل '+fail);
process.exit(fail?1:0);
