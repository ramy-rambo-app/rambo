const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const s=fs.readFileSync(process.argv[2]||require('node:path').join(__dirname,'../app.js'),'utf8');
const c=vm.createContext({});vm.runInContext(s.slice(s.indexOf('const NO_MEETING_DEC='),s.indexOf('async function meetingReport(')),c);
for(const response of ['- مفيش قرارات نهائية واضحة\n- الاتجاه العام كان مناقشة الميزانية','لا توجد قرارات نهائية.\n- تمت مناقشة خطة التسويق','لم يتم اتخاذ أي قرار بخصوص الميزانية','مفيش قرارات نهائية واضحة.'])assert.equal(c.tidyDec(response),'مفيش قرارات نهائية واضحة.');
assert.equal(c.tidyDec('- تقرر تخصيص ١٢٠ ألف جنيه.'),'- تقرر تخصيص ١٢٠ ألف جنيه.');assert.equal(c.tidyDec(null),'');console.log('PASS 6 meeting decision cases');
