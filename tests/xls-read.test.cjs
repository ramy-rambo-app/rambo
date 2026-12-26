/* d164 — قراءة xls القديم (BIFF8) + سبب واضح لكل ملف مرفوض. */
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const assert=require('node:assert/strict');
const vm=require('node:vm');

function load(file, name){
  const box={self:null, TextDecoder, TextEncoder, Uint8Array, Uint16Array, Uint32Array, ArrayBuffer, DataView, Map, Math, Number, String, isFinite, Error, console, DecompressionStream, ReadableStream, Response, Blob, Promise};
  box.self=box; box.window=box;
  vm.createContext(box);
  vm.runInContext(readFileSync(join(__dirname,'..',file),'utf8'), box);
  if(!box[name]) throw new Error(name+' مش موجود في '+file);
  return box[name];
}
const XLS=load('payroll-xls.js','PAYROLL_XLS');
const XLSX=load('payroll-xlsx.js','PAYROLL_XLSX');
const A=require(join(__dirname,'../attendance-core.js'));

const ab=p=>{const b=readFileSync(p);return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);};
const t=p=>join(__dirname,p);
const norm=v=>String(v==null?'':v).trim();

let pass=0, fail=0;
async function check(name, fn){
  try{ await fn(); pass++; console.log('PASS  '+name); }
  catch(e){ fail++; console.log('FAIL  '+name+' — '+e.message); }
}
function rowsEqual(a,b){
  assert.equal(a.length,b.length,'عدد الصفوف');
  for(let i=0;i<a.length;i++){
    const ra=(a[i]||[]).map(norm), rb=(b[i]||[]).map(norm);
    const C=Math.max(ra.length,rb.length);
    for(let j=0;j<C;j++) assert.equal(ra[j]||'', rb[j]||'', 'خلية '+i+','+j);
  }
}
const msg=(bytes,name)=>{ const b=Uint8Array.from(bytes).buffer; return XLS.whyNotReadable(XLS.kindOf(b),name,b); };

(async()=>{
  await check('names-160.xls == names-160.xlsx', async ()=>{
    rowsEqual(await XLSX.readXlsx(ab(t('names-160.xlsx'))), XLS.readXls(ab(t('names-160.xls'))));
  });
  await check('attendance-160.xls == attendance-160.xlsx (5748 صف)', async ()=>{
    const a=await XLSX.readXlsx(ab(t('attendance-160.xlsx'))), b=XLS.readXls(ab(t('attendance-160.xls')));
    assert.equal(b.length,5748);
    rowsEqual(a,b);
  });
  await check('النسخة القديمة (xlsx بس) كانت بترفض xls — الفحص بيمسك الرجوع', async ()=>{
    let threw=false;
    try{ await XLSX.readXlsx(ab(t('names-160.xls'))); }catch(e){ threw=true; }
    assert.ok(threw,'المفروض قارئ xlsx يفشل على xls — لو عدّى يبقى الفحص مش بيقيس حاجة');
  });
  await check('العنوان العربي مقروء من xls', ()=>{
    const rows=XLS.readXls(ab(t('names-160.xls')));
    const hi=A.findHeader(rows,'roster');
    const map=A.suggestMap(rows[hi]||[],'roster');
    const list=A.rowsFor(rows,hi,map,'roster');
    assert.ok(list.length>=150,'صفوف الأسماء '+list.length);
    assert.match(JSON.stringify(rows[hi]),/اسم الموظف/);
  });
  await check('xlsx نوعه من البايتات مش من الامتداد', ()=>{
    assert.equal(XLS.kindOf(ab(t('names-160.xlsx'))),'xlsx');
  });
  await check('doc حقيقي نوعه ole', ()=>{
    assert.equal(XLS.kindOf(ab(t('sample.doc'))),'ole');
  });
  await check('ملف Word قديم → رسالة بتقول Word', ()=>{
    assert.throws(()=>XLS.readXls(ab(t('sample.doc'))), /Word/);
  });
  await check('PDF → بيقول PDF ويطلب تحويل', ()=>{
    const m=msg([0x25,0x50,0x44,0x46,0x2d,0x31,0x2e,0x34],'x.pdf');
    assert.match(m,/PDF/); assert.match(m,/xlsx/);
  });
  await check('صورة JPEG → بيقول صورة', ()=>{
    const m=msg([0xff,0xd8,0xff,0xe0,0,0x10],'x.jpg');
    assert.match(m,/صورة/);
  });
  await check('RTF → بيقول Word/RTF', ()=>{
    assert.match(msg([0x7b,0x5c,0x72,0x74,0x66,0x31],'x.rtf'),/RTF|Word/);
  });
  await check('HTML → بيقول صفحة ويب', ()=>{
    assert.match(msg([0x3c,0x68,0x74,0x6d,0x6c,0x3e],'x.html'),/HTML|ويب/);
  });
  await check('بايتات مجهولة → بتقول النوع المسموح', ()=>{
    const m=msg([0x01,0x02,0x00,0x00,0x07,0x00],'x.bin');
    assert.match(m,/xlsx/);
    assert.ok(!/^الملف مش مقروء$/.test(m));
  });
  await check('كل رسالة رفض: طويلة + فيها xlsx', ()=>{
    for(const b of [[0x25,0x50,0x44,0x46],[0xff,0xd8,0xff],[0x3c,0x68,0x74,0x6d,0x6c]]){
      const m=msg(b,'x');
      assert.ok(m.length>40,'رسالة قصيرة أوي: '+m);
      assert.ok(/xlsx/.test(m),'مش بتقول المسموح: '+m);
    }
  });
  await check('OLE مقطوع → رسالة مش انهيار', ()=>{
    const full=readFileSync(t('names-160.xls'));
    const cut=full.subarray(0,3000);
    const b=cut.buffer.slice(cut.byteOffset,cut.byteOffset+cut.byteLength);
    assert.throws(()=>XLS.readXls(b), (e)=> typeof e.message==='string' && e.message.length>10);
  });
  await check('CSV عربي cp1256 بيتفك صح', ()=>{
    const latin=Buffer.from([0xe3,0xcd,0xe3,0xcf,0x2c,0xc7,0xd3,0xe3]);
    const txt=XLS.decodeCsv(latin.buffer.slice(latin.byteOffset,latin.byteOffset+latin.byteLength));
    assert.ok(txt.includes('محمد'),'النص: '+JSON.stringify(txt));
  });

  console.log('\n'+(pass+fail)+' فحص · نجح '+pass+' · فشل '+fail);
  process.exit(fail?1:0);
})();
