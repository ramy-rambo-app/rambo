// d176: «آخر فحص» لازم يبان بالساعة، والتأخر يتحذّر منه بعد ٣ ساعات مش بعد يوم.
// الفحص بياخد الدوال من app.js نفسه، فمستحيل يفضل شغّال على نسخة قديمة من المنطق.
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');

const app=readFileSync(process.argv[2]||join(__dirname,'../app.js'),'utf8');
const block=(name)=>{const m=app.match(new RegExp('^function '+name+'\\([^)]*\\)\\{[\\s\\S]*?^\\}','m'));return m?m[0]:'';};
const oneLine=(name)=>{const m=app.match(new RegExp('^function '+name+'\\(.*$','m'));return m?m[0]:'';};

const parts=[block('watchDate'),oneLine('latestWatchDate'),oneLine('watchDateInline'),block('watchFreshOf'),block('watchDigestOf')];
if(!parts[3]){console.log('FAIL مش لاقي watchFreshOf في app.js');process.exit(1);}
if(!parts[4]){console.log('FAIL مش لاقي watchDigestOf في app.js');process.exit(1);}

// وقت ثابت عشان الفحص مايتغيّرش مع الساعة
const NOW=Date.parse('2026-12-28T06:00:00Z');
class FakeDate extends Date{static now(){return NOW;}}
const ctx={Date:FakeDate,Number,String,Math};
vm.createContext(ctx);
vm.runInContext(parts.join('\n')+'\nthis.fresh=watchFreshOf;this.digest=watchDigestOf;',ctx);
const fresh=ctx.fresh,digest=ctx.digest;

const fails=[];
const ok=(n,c,d)=>{if(!c)fails.push(n);console.log((c?'PASS ':'FAIL ')+n+(d?' · '+d:''));};
const item={t:'خبر',u:'https://example.invalid/1',src:'مصدر',date:'2026-12-28'};
const topic={label:'مجلس النواب'};

const twoHours=fresh('2026-12-28T04:00:00Z');
ok('فحص من ساعتين مش متأخر',twoHours.stale===false,JSON.stringify({hours:twoHours.hours,text:twoHours.text}));
ok('الساعة ظاهرة جنب التاريخ',/\d{1,2}:\d{2}/.test(twoHours.text)&&/\d{2}-\d{2}-\d{4}/.test(twoHours.text),twoHours.text);
ok('النص مبيقولش «آخر تحديث»',!/آخر تحديث/.test(twoHours.text),twoHours.text);

const fourHours=fresh('2026-12-28T01:00:00Z');
ok('فحص من ٥ ساعات = متأخر',fourHours.stale===true,JSON.stringify({hours:fourHours.hours,text:fourHours.text}));

const staleDigest=digest({checkedAt:'2026-12-28T01:00:00Z',items:[item]},topic);
ok('التقرير بيقول «الأخبار متأخرة»',staleDigest.stale===true&&/الأخبار متأخرة/.test(staleDigest.digest));
const freshDigest=digest({checkedAt:'2026-12-28T03:00:00Z',items:[item]},topic);
ok('التقرير الطازة مبيقولش متأخرة',freshDigest.stale===false&&!/الأخبار متأخرة/.test(freshDigest.digest));

const justUnder=fresh('2026-12-28T02:30:00Z');
ok('فحص من ٣ ساعات ونص مش متأخر (العتبة ٤)',justUnder.stale===false,JSON.stringify({hours:justUnder.hours}));
const unknown=fresh('');
ok('مفيش وقت: مش متأخر و«مش معروف»',unknown.stale===false&&/مش معروف/.test(unknown.text),unknown.text);

if(fails.length){console.log('\nفشل '+fails.length+': '+fails.join(' · '));process.exit(1);}
console.log('\nكل الفحوصات نجحت');
