// d183: اللينك العربي المرمّز (%D8%A7...) ما يظهرش للمستخدم كنص مش مقروء.
// الدالة بتتاخد من app.js نفسه، فمستحيل الفحص يعدّي على منطق قديم.
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');

const app=readFileSync(process.argv[2]||join(__dirname,'../app.js'),'utf8');
const m=app.match(/^function fixEncoded\([\s\S]*?^\}/m);
if(!m){console.log('FAIL مش لاقي fixEncoded في app.js');process.exit(1);}

const ctx={String,RegExp};
vm.createContext(ctx);
vm.runInContext(m[0]+'\nthis.f=fixEncoded;',ctx);
const f=ctx.f;

const fails=[];
const ok=(n,c,d)=>{if(!c)fails.push(n);console.log((c?'PASS ':'FAIL ')+n+(d?' · '+d:''));};

const enc='https://alwasat.ly/news/%D8%A7%D9%84%D9%85%D8%B1%D8%A7%D9%81%D8%B9';
const out=f(enc);
ok('اللينك العربي المرمّز اتفك',!/%D8/.test(out)&&out.includes('المرافع'),out.slice(0,80));
ok('الجزء اللاتيني زي ما هو',out.includes('alwasat.ly')&&out.includes('/news/'));

const plain='المصدر: الجريدة الرسمية | تاريخ النشر: 20-12-2026';
ok('النص العادي ما اتغيّرش',f(plain)===plain);

const mixed='%D8%A7%D9%84 %20 %zz';
ok('ترميز غلط ما بيكسرش الدالة',typeof f(mixed)==='string');

ok('الفراغ بيرجع فراغ',f('')===''&&f(null)==='');

if(fails.length){console.log('\nفشل '+fails.length+': '+fails.join(' · '));process.exit(1);}
console.log('\nكل الفحوصات نجحت');
