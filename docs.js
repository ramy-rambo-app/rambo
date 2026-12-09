/* docs.js — the local documents page. Local extraction only, no network. */
const $=id=>document.getElementById(id);
let last=null;
const hint=m=>{$("hint").textContent=m||""};
$("pick").onclick=()=>$("f").click();
$("f").onchange=async e=>{
 const f=e.target.files[0];e.target.value="";
 if(!f)return;
 $("out").hidden=true;
 hint("بقرا الملف... 📎");
 try{
  const r=await EXTRACT.extractFile(f,hint);
  last=r;
  $("fname").textContent=r.name;
  const ocrTxt=r.ocrUsed?("أيوه — "+(r.ocrPages.length===1?("صفحة "+r.ocrPages[0]):(r.ocrPages.length+" صفحات"))):"لأ (نص مضمّن في الملف)";
  $("stats").innerHTML="النوع: <b>"+r.kind.toUpperCase()+"</b> · الصفحات: <b>"+(r.numPages||r.pages.length)+"</b> · الحروف: <b>"+r.chars+"</b><br>الـOCR: <b>"+ocrTxt+"</b>"+(r.ocrUsed?"<br><span style='color:#f59e0b'>الأرقام اللي وراها «؟» مش متأكد منها — راجعها بنفسك.</span>":"");
  $("text").textContent=r.text;
  $("out").hidden=false;
  hint("خلاص — النص تحت. عدّل اللي تحبه أو نزّله.");
 }catch(er){hint("معرفتش أقرا الملف: "+(er&&er.message?er.message:er))}
};
$("bCopy").onclick=async()=>{
 if(!last)return;
 try{await navigator.clipboard.writeText(last.text);hint("اتنسخ ✅")}catch(e){hint("النسخ مامشيش — اختار النص بإيدك")}
};
const dl=(txt,name,type)=>{const b=new Blob([txt],{type:type});const u=URL.createObjectURL(b);const a=document.createElement("a");a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),4000)};
$("bTxt").onclick=()=>{if(last)dl(last.text,last.name.replace(/\.[^.]+$/,"")+".txt","text/plain;charset=utf-8")};
$("bMd").onclick=()=>{if(!last)return;const t="# "+last.name+"\n\n"+(last.pages.length>1?last.pages.map(p=>"## صفحة "+p.n+"\n\n"+p.text).join("\n\n"):last.text)+"\n";dl(t,last.name.replace(/\.[^.]+$/,"")+".md","text/markdown;charset=utf-8")};
