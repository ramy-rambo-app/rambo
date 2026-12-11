/* fonttest.js — what pdf.js exposes about the fonts of a page, so the decoding work
   starts from facts. Local only: the file never leaves the device. */
const $=id=>document.getElementById(id);

$("pick").onclick=()=>$("f").click();
$("f").onchange=async e=>{
 const file=e.target.files[0];e.target.value="";if(!file)return;
 $("out").textContent="";
 const log=m=>{$("out").textContent+=m+"\n"};
 try{
  const lib=await import("./lib/pdf.min.mjs");
  lib.GlobalWorkerOptions.workerSrc=new URL("lib/pdf.worker.min.mjs",document.baseURI).href;
  const doc=await lib.getDocument({data:await file.arrayBuffer(),fontExtraProperties:true}).promise;
  log("file: "+file.name+"  pages: "+doc.numPages);
  const pn=Math.min(doc.numPages,Math.max(1,parseInt($("pg").value||"1",10)));
  const page=await doc.getPage(pn);
  log("page: "+pn);
  const tc=await page.getTextContent();
  const perFont={};
  for(const it of tc.items){
   if(!it.str)continue;
   const f=it.fontName||"?";
   perFont[f]=perFont[f]||{chars:0,items:0};
   perFont[f].chars+=it.str.length;perFont[f].items++;
  }
  log("text items: "+tc.items.length);
  const ops=await page.getOperatorList();
  const O=lib.OPS||{};
  log("OPS names: setFont="+O.setFont+" showText="+O.showText+" showSpacedText="+O.showSpacedText);
  const codeCount={};let cur=null,showOps=0;
  for(let i=0;i<ops.fnArray.length;i++){
   const fn=ops.fnArray[i],a=ops.argsArray[i];
   if(fn===O.setFont){cur=typeof a[0]==="string"?a[0]:"obj";codeCount[cur]=codeCount[cur]||0;}
   if((fn===O.showText||fn===O.showSpacedText)&&cur){
    showOps++;
    const g=a[1]||a[0]||[];
    for(const x of g){codeCount[cur]+= (typeof x==="string"?x.length:1);}
   }
  }
  log("showText ops: "+showOps);
  log("");
  log("font            chars  codes  match");
  const ids=new Set([...Object.keys(perFont),...Object.keys(codeCount)]);
  for(const id of ids){
   const c=(perFont[id]||{}).chars||0, k=codeCount[id]||0;
   log(id.padEnd(16)+String(c).padStart(6)+String(k).padStart(7)+"   "+(c===k?"YES":"no"));
  }
  log("");
  for(const id of Object.keys(perFont)){
   let o=null;
   try{o=page.commonObjs.get(id)}catch(err){o=null}
   const keys=o?Object.keys(o).slice(0,12).join(","):"unresolved";
   const dl=o&&o.data?o.data.length:(o&&o.data===undefined?"no .data":"-");
   log(id+": keys["+keys+"] data="+dl);
  }
 }catch(er){log("ERROR: "+(er&&er.message?er.message:er))}
};
