// d179: مرجع أحكام المحكمة الدستورية العليا — البحث برقم الحكم وسنته، والرد من القائمة بمصدره ولينكه.
// الفحص بياخد الدوال من app.js نفسه وبيقرا data/corpus-scc.json الحقيقي، فمستحيل يعدّي على منطق قديم.
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');

const app=readFileSync(process.argv[2]||join(__dirname,'../app.js'),'utf8');
const data=JSON.parse(readFileSync(join(__dirname,'../data/corpus-scc.json'),'utf8'));

const block=(name)=>{const m=app.match(new RegExp('^function '+name+'\\([^)]*\\)\\{[\\s\\S]*?^\\}','m'));return m?m[0]:'';};
const line=(name)=>{const m=app.match(new RegExp('^(?:var )?'+name+'=[^\\n]*','m'));return m?m[0]:'';};

const parts=[block('sccNum'),block('sccAsk'),block('sccFind'),block('sccAnswer'),line('SCC_MISS')];
if(!parts[1]){console.log('FAIL مش لاقي sccAsk في app.js');process.exit(1);}
if(!parts[2]){console.log('FAIL مش لاقي sccFind في app.js');process.exit(1);}

const ctx={String,Number,RegExp,Math};
vm.createContext(ctx);
vm.runInContext(parts.join('\n')+'\nthis.ask=sccAsk;this.find=sccFind;this.answer=sccAnswer;this.miss=SCC_MISS;this.setData=function(d){SCC=d};',ctx);
ctx.setData(data);
const ask=ctx.ask,find=ctx.find,answer=ctx.answer;

const fails=[];
const ok=(n,c,d)=>{if(!c)fails.push(n);console.log((c?'PASS ':'FAIL ')+n+(d?' · '+d:''));};

ok('القائمة فيها ٢٠٩ حكم',data.count===209&&data.items.length===209,String(data.count));
ok('كل حكم عنده لينك',data.items.every(x=>/^https:\/\/elpai\.idsc\.gov\.eg\/Legislations\/Item\//.test(x.u)));

const q1='ايه حكم المحكمة الدستورية رقم ١٤ لسنة ٤٠؟';
ok('سؤال برقم وسنة بيتلقط',ask(q1)===true,q1);
const h1=find(q1);
ok('لقى الحكم الصح',!!h1&&h1.n==='14'&&h1.y==='40',h1?h1.u:'null');
ok('الرد فيه اللينك والمصدر',!!h1&&answer(h1).includes(h1.u)&&answer(h1).includes('الجريدة الرسمية'));
ok('الرد بيقول إن النص مش محفوظ',!!h1&&/مش محفوظ/.test(answer(h1)));

const q2='حكم رقم ١ لسنة ٤٢ دستوري';
ok('صيغة تانية (من غير «المحكمة») بتتلقط',ask(q2)===true&&!!find(q2),q2);

const q3='ايه حكم المحكمة الدستورية رقم ٩٩٩ لسنة ٩٩؟';
ok('حكم مش موجود = مش عندي المرجع',ask(q3)===true&&find(q3)===null);
ok('رسالة «مش عندي» فيها رفض التخمين',/مش هخمّن/.test(ctx.miss));

const q4='ايه الفرق بين الحكم والقرار في المحكمة الدستورية؟';
ok('سؤال مفاهيمي بيعدّي للموديل',ask(q4)===false,q4);

const q5='ترجم الفقرة دي: حكم المحكمة الدستورية رقم ١٤ لسنة ٤٠ صادر بجلسة';
ok('مهمة فيها نص طويل مش بتتخطف كسؤال مرجع',ask(q5)===true); // الاستبعاد بيحصل بـ__isTask في send() مش هنا

if(fails.length){console.log('\nفشل '+fails.length+': '+fails.join(' · '));process.exit(1);}
console.log('\nكل الفحوصات نجحت');
