/* d169 — سؤال بيطلب رقم مالي ومفيش بند متحقق: رفض صريح، مفيش نداء موديل.
   والسؤال المفاهيمي لازم يعدّي للموديل عادي. */
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const assert=require('node:assert/strict');
const vm=require('node:vm');

const app=readFileSync(join(__dirname,'../app.js'),'utf8');
const corpus=readFileSync(join(__dirname,'../data/legal-corpus.json'),'utf8');
const section=(a,b)=>app.slice(app.indexOf(a),app.indexOf(b));
const topConst=(n)=>(app.match(new RegExp('^const '+n+'=[^\\n]*','m'))||[''])[0];
const topFn=(n)=>{const m=app.match(new RegExp('^function '+n+'\\([^)]*\\)\\{[\\s\\S]*?^\\}','m'));return m?m[0]:''};
const HELPERS=['LEGALRE','sleep','sleepMs'].map(topConst).filter(Boolean).join('\n')+'\n'
 +[topFn('decodeEnt'),topFn('lcNorm'),topFn('lcLoad'),topFn('lcLookup'),topFn('numAsk')].filter(Boolean).join('\n')
 +'\nvar LC=null;\nvar NUM_MSG='+JSON.stringify((app.match(/var NUM_MSG="([^"]*)"/)||[])[1])+';';
const NUM_MSG=(app.match(/var NUM_MSG="([^"]*)"/)||[])[1];

const mkFetch=(pages)=>async(url)=>{
 const raw=String(url);
 if(raw.includes('legal-corpus.json'))return new Response(corpus,{status:200});
 const target=raw.startsWith('https://r.jina.ai/')?raw.slice('https://r.jina.ai/'.length):raw;
 let key='';try{key=new URL(target).pathname.replace(/^\//,'')}catch(e){}
 const body=pages[key];
 if(body==null)return new Response('',{status:404});
 return new Response(body,{status:200});
};

let pass=0,fail=0;
const check=(name,fn)=>{try{fn();pass++;console.log('PASS  '+name)}catch(e){fail++;console.log('FAIL  '+name+' — '+e.message)}};

/* ١) القرار نفسه (دالة نقية) */
const box={LC:JSON.parse(corpus),console,RegExp,String,JSON};
box.self=box; vm.createContext(box);
vm.runInContext(topFn('lcNorm')+'\n'+topFn('numAsk'),box);
const numAsk=box.numAsk;

const MUST_REFUSE=[
 'كام الضريبة على مرتب ١٥ ألف؟',
 'ايه نسبة الضريبة على الدخل في مصر؟',
 'كام اشتراك التأمينات على الموظف؟',
 'قد ايه الحد الأقصى لأجر الاشتراك التأميني في ٢٠٢٥؟',
 'الضريبة على المرتب كام؟',
 'كام معاش الشيخوخة؟',
];
const MUST_PASS=[
 'ايه الفرق بين التأمينات الاجتماعية والتأمين الصحي؟',
 'ايه معنى أجر الاشتراك التأميني؟',
 'امتى بيتخصم التأمين من المرتب؟',
 'اشرح لي ازاي بتتحسب الضريبة على المرتب',
 'كام سعر كيلو الطماطم؟',
 'ايه أفضل مطعم في المعادي؟',
];
for(const q of MUST_REFUSE) check('يرفض: «'+q+'»',()=>assert.equal(numAsk(q),true));
for(const q of MUST_PASS) check('يعدّي: «'+q+'»',()=>assert.equal(numAsk(q),false));

/* ٢) التركيب جوه send: الرفض بيمنع نداء الموديل فعلًا */
async function runSend(query){
 const chat={m:[]}; const d={style:{},appendChild(){}};
 let calls=0;
 const ctx=vm.createContext({window:{},newsInfo:null,busy:false,pendingDoc:null,lastPicPrompt:null,AbortController,URL,console,setTimeout,clearTimeout,Promise,Response,Headers,Request,fetch:mkFetch({}),cur:()=>chat,hasLegacyDoc:()=>false,save(){},render(){},hint(){},setBusy(){},detectIntent:()=>'chat',EDITV:/$^/,isSexual:()=>false,calcAsk:()=>null,MODES:{web:{p:'',n:''},chat:{p:''}},sysPrompt:x=>x,BASE:'',bubble:()=>d,hostOf:u=>new URL(u).hostname,findDate:()=>null,isNews:()=>false,setA(){},acts(){},fixSums:x=>x,S:{},jina:async()=>'',webSearch:async()=>[],tFail(){},document:{createElement:()=>({})},askRetry:async(msgs,delta)=>{calls++;const t='إجابة الموديل';delta(t);return t;}});
 vm.runInContext(HELPERS+'\n'+section('function pageClean(', '// كلمة وقت')+'\n'+section('async function send(', 'function wantDays(')+'\n'+section('function arSpace(', 'function arClean('),ctx);
 await ctx.send(query,null);
 return {ans:(chat.m.filter(x=>x.r==='assistant').slice(-1)[0]||{}).c||'',calls};
}

(async()=>{
 let r=await runSend('كام الضريبة على مرتب ١٥ ألف؟');
 check('سؤال رقم مالي → رد الرفض و٠ نداء موديل',()=>{
  assert.equal(r.calls,0,'المفروض مفيش نداء موديل');
  assert.equal(r.ans,NUM_MSG);
 });
 r=await runSend('ايه الفرق بين التأمينات الاجتماعية والتأمين الصحي؟');
 check('سؤال مفاهيمي → مبيتوقفش عند الرفض',()=>{
  assert.notEqual(r.ans,NUM_MSG,'الرفض اتدخل على سؤال مفاهيمي');
  assert.ok(r.ans.length>0);
 });
 r=await runSend('ايه الحد الأدنى لأجور العاملين في القطاع الخاص دلوقتي؟');
 check('سؤال عنده بند متحقق → الكورpus مش الرفض',()=>{
  assert.equal(r.calls,0);
  assert.match(r.ans,/٨٥٠٠/);
 });

 /* d192: الأربعة اللي طلبها Main — البند المتحقق ما يمسكش سؤال مش بيطلب رقم */
 r=await runSend('الحد الأدنى للأجور كام؟');
 check('d192/١ «الحد الأدنى للأجور كام؟» → من الكورpus و٠ نداء',()=>{
  assert.equal(r.calls,0,'المفروض مفيش نداء موديل');
  assert.match(r.ans,/٨٥٠٠/);
 });
 r=await runSend('التأمينات كام؟');
 check('d192/٢ «التأمينات كام؟» → من الكورpus و٠ نداء',()=>{
  assert.equal(r.calls,0,'المفروض مفيش نداء موديل');
  assert.match(r.ans,/٣٢٠٠/);
 });
 r=await runSend('قانون العمل ١٢ لسنة ٢٠٠٣');
 check('d192/٣ «قانون العمل ١٢ لسنة ٢٠٠٣» → يرفض و٠ نداء',()=>{
  assert.equal(r.calls,0,'المفروض مفيش نداء موديل');
  assert.match(r.ans,/لسه مش متحقق من نص رسمي/);
 });
 r=await runSend('إزاي أحسب صافي راتبي بعد التأمينات والضرايب؟');
 check('d192/٤ سؤال شرح → يروح للموديل مش للكورpus',()=>{
  assert.equal(r.calls,1,'المفروض يروح للموديل');
  assert.match(r.ans,/إجابة الموديل/,'رد الموديل مش موجود');
  assert.doesNotMatch(r.ans,/^قانون التأمينات/,'الكورpus لسه بيستبدل الرد');
 });

 /* d193: الشرح للموديل، والأرقام الرسمية تتزقّ جنبه عشان رقم «مثلاً» ما يتقريش كنسبة حقيقية */
 r=await runSend('إزاي أحسب صافي راتبي بعد التأمينات والضرايب؟');
 check('d193/١ سؤال مالي فيه بند متحقق → الشرح + الأرقام المتحققة جنبه',()=>{
  assert.equal(r.calls,1,'المفروض يروح للموديل');
  assert.match(r.ans,/إجابة الموديل/);
  assert.match(r.ans,/الأرقام الرسمية المتحققة/,'مفيش بلوك أرقام متحققة');
  assert.match(r.ans,/٩\.٥٪/);
  assert.match(r.ans,/٢٢٪/);
  assert.match(r.ans,/المصدر:/);
  assert.match(r.ans,/مش النسب الحقيقية/,'مفيش تنبيه إن المثال مش النسب الحقيقية');
 });

 /* d193/٢: سؤال عادي مفيش له بند — لازم يفضل زي ما هو، من غير أي بلوك */
 r=await runSend('ايه أفضل مطعم في المعادي؟');
 check('d193/٢ سؤال عادي ملهوش بند → مايتأثرش',()=>{
  assert.equal(r.calls,1);
  assert.equal(r.ans,'إجابة الموديل','الرد اتغير لسؤال عادي');
  assert.doesNotMatch(r.ans,/الأرقام الرسمية المتحققة/);
 });
 console.log('\n'+(pass+fail)+' فحص · نجح '+pass+' · فشل '+fail);
 process.exit(fail?1:0);
})();
