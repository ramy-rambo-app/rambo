const assert=require('node:assert/strict');
const {index,find}=require('../doc-search.js');
const pages=index([
 {n:2,method:'text',text:'الأحد\nالنقل والمواصلات بحضور وزير النقل\nالساعة 14:00'},
 {n:3,method:'text',text:'الاثنين ١٤ ديسمبر ٢٠٢٦\nالخطة والموازنة | مراجعة الحساب الختامي\nبحضور وزير المالية'},
 {n:9,method:'text',text:'الإثنين 24/21 سنة 0201\nالزراعة والري | وزير الزراعة'},
 {n:12,method:'ocr',text:'الشؤون الصحية | اللائحة رقم ١٧؟'},
]);
const q=(text,page)=>find(pages,text,page);
assert.equal(q('وزير المالية').items[0].page,3);
assert.match(q('الموازنة').items[0].text,/مراجعة الحساب الختامي/);
assert.equal(q('النقل',3).kind,'none');
assert.equal(q('الاثنين ١٤ ديسمبر ٢٠٢٦').items[0].page,3);
assert.equal(q('الزراعة 14/12 2026').kind,'none');
assert.equal(find(index([{n:3,text:'الموازنة 12/14 سنة 2026'}]),'الموازنة 14/12 2026').kind,'none');
assert.equal(find(index([{n:3,text:'الاثنين ١٣ ديسمبر ٢٠٢٦\nالخطة والموازنة\nلائحة ١٤'}]),'الاثنين ١٤ ديسمبر ٢٠٢٦').kind,'none');
assert.equal(find(index([{n:3,text:'الاثنين ١٤ من ديسمبر سنة ٢٠٢٦'}]),'الاثنين ١٤ ديسمبر ٢٠٢٦').kind,'found');
assert.equal(q('اللائحة 17').kind,'none');
assert.equal(q('الصحية').items[0].method,'ocr');
assert.equal(q('حقوق الإنسان').kind,'none');
assert.equal(q('مين؟').kind,'empty');
assert.equal(q('المالية').items[0].page,3);
console.log('PASS local search: genuine page citations, page filter, Arabic digits, no reversed or uncertain dates, OCR source, missing evidence');
