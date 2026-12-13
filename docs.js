/* docs.js — the local documents page. Local extraction only, no network. */
const $=id=>document.getElementById(id);
let last=null,ctl=null,lastFile=null,docIndex=null;
const hint=m=>{$("hint").textContent=m||""};// تاريخ البيلد بيتولد من وقت آخر تعديل على الصفحة نفسها (سيرفر جيت هاب بيبعته)،
// بدل ما يكون مكتوب بإيد ويتقادم زي ما حصل (كان مكتوب ١٠ ديسمبر والنهاردة ١١).
function buildDateAr(){
 try{const d=new Date(document.lastModified);if(isNaN(d.getTime()))return "";
  const age=(Date.now()-d.getTime())/86400000;if(age<-1||age>400)return "";
  const M=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  return d.getDate()+" "+M[d.getMonth()]+" "+d.getFullYear()}catch(e){return ""}}
function fixVerDates(ids){
 try{const bd=buildDateAr();if(!bd)return;
  (ids||[]).forEach(function(id){const el=document.getElementById(id);if(!el)return;
   el.textContent=el.textContent.replace(/(نسخة\s*[0-9.]+)\s*—\s*.*$/,"$1 — "+bd)})}catch(e){}}
function fixVerDates2(){try{const bd=buildDateAr();if(!bd)return;const el=document.querySelector(".ver");if(el)el.textContent=el.textContent.replace(/(نسخة\s*[0-9.]+)\s*—\s*.*$/,"$1 — "+bd)}catch(e){}}
// standalone (PWA من الشاشة الرئيسية): الشريط اللاصق لازم ينزل تحت شريط الحالة.
try{if(window.navigator.standalone||matchMedia("(display-mode: standalone)").matches||matchMedia("(display-mode: fullscreen)").matches)document.documentElement.classList.add("pwa")}catch(e){}
fixVerDates2();
try{ if(location.protocol==="file:"){ const b=$("loBar"); if(b){ b.style.background="#7f1d1d"; b.style.color="#fff"; b.style.borderColor="#7f1d1d"; b.textContent="النسخة دي مفتوحة من ملف على الجهاز، والمتصفح بيمنعها إنها تقرا ملفات المكتبة — يعني قراءة المستندات هنا مش هتشتغل. افتح رامبو من اللينك على النت."; } } }catch(e){}
$("pick").onclick=()=>$("f").click();
$("bStop").onclick=()=>{if(ctl){ctl.cancelled=true;hint("هوقف... استنى لحظة")}};
$("f").onchange=async e=>{
 const f=e.target.files[0];e.target.value="";
 if(!f)return;
 if(ctl)ctl.cancelled=true;
 last=null;lastFile=f;resetDocAsk();
 $("out").hidden=true;$("bForce").hidden=true;
 hint("بقرا الملف...");
 const run=ctl={cancelled:false};$("bStop").hidden=false;
 try{
  const r=await EXTRACT.extractFile(f,m=>{if(ctl===run)hint(m)},run,{forceOcr:!!window.__forceOcr});
  if(ctl!==run||run.cancelled){if(ctl===run){hint("وقفت. مفيش نص اتحفظ.");$("bStop").hidden=true;}return}
  last=r;
  $("fname").textContent=r.name;
  const op=(r.ocrPages||[]).concat(r.garbledFixed||[]).filter((v,i,a)=>a.indexOf(v)===i).sort((x,y)=>x-y);
  const ocrTxt=r.ocrUsed?("أيوه — "+(op.length===1?("صفحة "+op[0]):(op.length+" صفحات: "+op.join("، ")))):"لأ (نص مضمّن في الملف)";
  const fixNote=(r.garbledFixed&&r.garbledFixed.length)?"<br><span style='color:#f59e0b'>صفحات "+(r.garbledFixed.join("، "))+" كان خطها المضمّن مش مفهوم، فاتقريت بالـOCR.</span>":"";
  $("stats").innerHTML="النوع: <b>"+r.kind.toUpperCase()+"</b> · الصفحات: <b>"+(r.numPages||r.pages.length)+"</b> · الحروف: <b>"+r.chars+"</b><br>الـOCR: <b>"+ocrTxt+"</b>"+fixNote+(r.ocrUsed?"<br><span style='color:#f59e0b'>الأرقام اللي وراها «؟» مش متأكد منها — راجعها بنفسك.</span>":"");
  $("text").textContent=r.text;
  $("out").hidden=false;
  hint("خلاص، النص تحت. تقدر تنسخه أو تنزّله.");
  $("bForce").hidden=r.kind!=="pdf"||r.ocrPages.length+r.garbledFixed.length>=(r.numPages||r.pages.length);
 }catch(er){
  if(ctl!==run)return;
  if(er&&er.stopped){hint("وقفت. مفيش نص اتحفظ.");$("bStop").hidden=true;return}
  try{console.log("[docs] fail",er&&er.message||er)}catch(e){}
  hint("معرفتش أقرا الملف — يمكن الملف تالف أو مقفول بكلمة سر، أو القارئ جوّه الصفحة ماقدرش يشتغل. جرّب تاني، ولو كرر ابعتلي الملف.")}
 $("bStop").hidden=true;
};
$("bForce").onclick=()=>{if(!lastFile||$("bForce").hidden)return;window.__forceOcr=true;hint("هعيد القراءة بالـOCR...");$("f").files=null;const dt=new DataTransfer();dt.items.add(lastFile);$("f").files=dt.files;$("f").dispatchEvent(new Event("change"));setTimeout(()=>{window.__forceOcr=false},500)};
$("bCopy").onclick=async()=>{
 if(!last)return;
 try{await navigator.clipboard.writeText(last.text);hint("اتنسخ")}catch(e){hint("النسخ مامشيش — اختار النص بإيدك")}
};
const dl=(txt,name,type)=>{const b=new Blob([txt],{type:type});const u=URL.createObjectURL(b);const a=document.createElement("a");a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),4000)};
$("bTxt").onclick=()=>{if(last)dl(last.text,last.name.replace(/\.[^.]+$/,"")+".txt","text/plain;charset=utf-8")};
$("bMd").onclick=()=>{if(!last)return;const t="# "+last.name+"\n\n"+(last.pages.length>1?last.pages.map(p=>"## صفحة "+p.n+"\n\n"+p.text).join("\n\n"):last.text)+"\n";dl(t,last.name.replace(/\.[^.]+$/,"")+".md","text/markdown;charset=utf-8")};

function resetDocAsk(){
 docIndex=null;$("docAsk").reset();$("docAsk").hidden=true;$("bAskDoc").setAttribute("aria-expanded","false");
 $("docPage").options.length=1;$("docHits").textContent="";$("docSearchStatus").textContent="";
 $("text").textContent="";$("fname").textContent="";$("stats").textContent="";
}
$("bAskDoc").onclick=()=>{
 if(!last)return;
 const opening=$("docAsk").hidden;$("docAsk").hidden=!opening;$("bAskDoc").setAttribute("aria-expanded",String(opening));
 if(!opening)return;
 if(!docIndex){docIndex=DocSearch.index(last.pages);for(const pg of docIndex)$("docPage").add(new Option("صفحة "+pg.n,String(pg.n)));}
 $("docQuestion").focus();
};
$("docAsk").onsubmit=e=>{
 e.preventDefault();if(!last||!docIndex)return;
 const r=DocSearch.find(docIndex,$("docQuestion").value,Number($("docPage").value));
 const out=$("docHits");out.textContent="";
 $("docSearchStatus").textContent=r.kind==="empty"?"اكتب كلمة مميزة أو رقم من المستند.":r.kind==="none"?"مش لاقي دليل في النص المستخرج. جرّب كلمة محددة أو راجع الصفحة الأصلية لو النص أو الأرقام مش واضحة.":"مقاطع مطابقة من النص المستخرج (مش حصر كامل):";
 for(const hit of r.items){
  const a=document.createElement("article"),h=document.createElement("strong"),quote=document.createElement("blockquote");
  h.textContent="صفحة "+hit.page+(/^ocr/.test(hit.method||"")?" · قراءة من صورة، راجع الأرقام":"");quote.dir="auto";quote.textContent=hit.text;a.append(h,quote);out.append(a);
 }
};
