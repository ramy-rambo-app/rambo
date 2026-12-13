const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const s=fs.readFileSync(require('node:path').join(__dirname,'../scripts/watch.mjs'),'utf8');
const c=vm.createContext({});vm.runInContext(s.slice(s.indexOf('function normAr'),s.indexOf('function key')),c);
for(const [title,summary,want] of [
 ['بيت الوطن: تسليم حرف G','',4],['مرافق بيت الوطن في الحي الثالث','',3],['بيت الوطن في التجمع الرابع','',2],['مرافق بيت الوطن بالقاهرة الجديدة وأكتوبر','',1],['بيت الوطن في التجمع الثالث والحي الثالث','',0],['بيت الوطن في التجمع التالت','',0],['تسليم بيت الوطن بحدائق العاشر من رمضان','',0],['خبر بالقاهرة الجديدة','',0],['بيت الوطن حي آخر','G alone',0],['بيت الوطن في مدينة بدر قسم G','',0]
])assert.equal(c.placePriority(title,summary),want,title);
console.log('PASS 10 surveillance scope fixtures');
