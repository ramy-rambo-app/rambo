const {readFileSync}=require('node:fs'),{join}=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const s=readFileSync(process.argv[2]||join(__dirname,'../extract.js'),'utf8');
const ctx=vm.createContext({wordCheck:x=>x});
vm.runInContext(s.slice(s.indexOf('function markNums('),s.indexOf('async function loadTess(')),ctx);
assert.equal(ctx.markNums('٣ و5 و۴، تاريخ ٥/١٢، مبلغ ١٬٢٥٠٫٥٠، رقم 8؟'), '٣؟ و5؟ و۴؟، تاريخ ٥/١٢؟، مبلغ ١٬٢٥٠٫٥٠؟، رقم 8؟');
const rendered=ctx.markExtractedPages([{n:1,method:'text',text:'١٢٥ جنيه'}, {n:2,method:'ocr',text:'الطابق ٣'}, {n:3,method:'ocr-fix',text:'وقت 5:30'}]);
assert.deepEqual(Array.from(rendered,p=>[p.n,p.text]),[[1,'١٢٥ جنيه'],[2,'الطابق ٣؟'],[3,'وقت 5:30؟']]);
console.log('PASS OCR digits including single digits and date groups; clean text and page labels unchanged');
