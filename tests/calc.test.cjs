const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const app=readFileSync(process.argv[2]||join(__dirname,'../app.js'),'utf8');
const ctx=vm.createContext({});
vm.runInContext(app.slice(app.indexOf('function calcAsk('),app.indexOf('// تاريخ البيلد',app.indexOf('function fixSums('))),ctx);
const cases=[
 ['احسب مجموع 7500 + 7500 + 5000','20,000'],
 ['احسب مجموع 125,000 + 18,500 + 7,250','150,750'],
 ['احسب مجموع 7500 + 8500، رقم الطلب 54321','16,000'],
 ['احسب ٧٬٥٠٠ + ٧٬٥٠٠ + ٥٬٠٠٠','20,000'],
 ['احسب 7.10 + 2.05 جنيه؟','9.15'],
 ['احسب ١٫٠١ + ١٫٠٩','2.1'],
 ['كام المجموع 0 + 0؟','0'],
 ['احسب 10 + 20 مع خصم 10% ',null],
 ['احسب 1,00 + 2',null],
 ['احسب 10 + 20؟ وبعد طرح 3؟',null],
 ['احسب 10 + 20، بتاريخ 2026',null],
 ['احسب 10 + 20 + 9999999999999999999999',null]
];
for(const [q,want] of cases){const actual=ctx.calcAsk(q.trim());assert.equal(actual?.split(' = ')[1]?.split('\n')[0]??null,want,q)}
console.log(`${cases.length} arithmetic cases passed`);

const untouched=['1.5 + 2 = 3.5','-5 + 2 = -3','-5 + 2 = 3','5 - 4 + 2 = 3','ناتج 5 + 2 = 6','```\n3 + 2 = 4\n```','10 + 20 = 30','4,5 + 2 = 6','9007199254740990 + 2 = 3'];
for(const value of untouched)assert.equal(ctx.fixSums(value),value);
assert.equal(ctx.fixSums('3 + 2 = 4'),'3 + 2 = 5 (المجموع اتحسب آليًا)');
assert.equal(ctx.fixSums('٣ + ٢ = ٤'),'٣ + ٢ = ٥ (المجموع اتحسب آليًا)');
console.log('PASS 11 output-correction cases');
