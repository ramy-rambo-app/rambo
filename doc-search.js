/* Local excerpt search only. The query and index never leave the page. */
(function(root){
"use strict";
const STOP=new Set("اي ايه ما ماذا من مين هو هي هل في فى علي عن عند ليه كيف اسم اسامي اذكر قوله قولي ابحث دور هات لي على اللي الذي التي الذين كام كم كل ده دي هذا هذه صف مكان متي امتي مع الي الى وين وايه ومواضيع مواضيع موضوع الموضوع لجنه لجان اللجان اجتماعات اجتماع الاجتماع المطلوب مطلوب حضور حضورهم عندها فيها يوم".split(" "));
const DIGITS="٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹";
function norm(s){return String(s||"").normalize("NFKC").replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,"")
 .replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").toLowerCase().replace(/[٠-٩۰-۹]/g,d=>String(DIGITS.indexOf(d)%10));}
function word(w){return w.replace(/^وا(?=ل.{3,})/,"ا").replace(/^ال(?=.{3,})/,"");}
function words(s){return (norm(s).match(/[\u0621-\u063a\u0641-\u064a]+|[a-z]+|\d+/g)||[]).filter(w=>!STOP.has(w)).map(word).filter(w=>w.length>1&&!STOP.has(w));}
function parts(text){
 const ls=String(text||"").split(/\r?\n/).flatMap(line=>{
  const x=line.trim(); if(!x)return [];
  const out=[];let i=0;
  while(i<x.length){let j=Math.min(i+560,x.length);if(j<x.length){const k=x.lastIndexOf(" ",j);if(k>i+380)j=k;}out.push(x.slice(i,j).trim());i=j;}return out;
 });return ls;
}
function index(pages){return (pages||[]).filter(p=>p&&Number.isInteger(p.n)&&p.n>0).map(p=>{
 const lines=parts(p.text);return {n:p.n,method:p.method,lines,sets:lines.map(l=>new Set(words(l)))};
 });}
// Written dates require the day, month, and year together, not three numbers
// picked up from other parts of a table.
const MONTH="يناير|فبراير|مارس|ابريل|مايو|يونيو|يوليو|اغسطس|سبتمبر|اكتوبر|نوفمبر|ديسمبر";
function writtenDates(s){
 const re=new RegExp("(?:^|[^0-9])([0-9]{1,2})[ \\t]+(?:من[ \\t]+)?("+MONTH+")[ \\t]+(?:(?:سنه|عام)[ \\t]+)?([0-9]{4})(?![0-9]|[ \\t]*؟)","g");
 return [...s.matchAll(re)].map(m=>Number(m[1])+"/"+m[2]+"/"+m[3]);
}
function find(pages,question,onlyPage){
 const q=norm(question).trim();
 const tokens=[...new Set(words(q))];
 const dates=(q.match(/\b\d{1,4}\s*[/.-]\s*\d{1,2}(?:\s*[/.-]\s*\d{2,4})?\b/g)||[]).map(d=>d.replace(/\s/g,"").replace(/[.-]/g,"/"));
 const written=writtenDates(q);
 const nums=(q.match(/\b\d+\b/g)||[]).map(n=>n.replace(/^0+(?=\d)/,""));
 if(!tokens.length&&!nums.length)return {kind:"empty",items:[]};
 const ranked=[];
 for(const pg of pages){
  if(onlyPage&&pg.n!==onlyPage)continue;
  const {lines,sets}=pg;
  for(let i=0;i<lines.length;i++){
   const own=tokens.filter(w=>sets[i].has(w)).length;
   if(!own&&tokens.length)continue;
   const first=Math.max(0,i-1),end=Math.min(lines.length,i+3);
   const excerpt=lines.slice(first,end).join("\n"); const x=norm(excerpt);
   const numericEvidence=x.replace(/\d+(?:[/.\-]\d+)*[ \t]*؟/g,"");
   const observed=new Set((numericEvidence.match(/\b\d+\b/g)||[]).map(n=>n.replace(/^0+(?=\d)/,"")));
   // Never treat an OCR guess or a reversed/altered number as a date match.
   const textDates=new Set((numericEvidence.match(/\b\d{1,4}\s*[/.-]\s*\d{1,2}(?:\s*[/.-]\s*\d{2,4})?\b/g)||[]).map(d=>d.replace(/\s/g,"").replace(/[.-]/g,"/")));
   if(nums.some(n=>!observed.has(n))||dates.some(d=>!textDates.has(d))||written.some(d=>!writtenDates(numericEvidence).includes(d)))continue;
   const expanded=new Set(words(x));
   const hits=tokens.filter(w=>expanded.has(w)).length;
   if(hits<Math.ceil(tokens.length*0.7))continue;
   ranked.push({page:pg.n,first,end,text:excerpt,method:pg.method,score:hits*8+own*4});
  }
 }
 ranked.sort((a,b)=>b.score-a.score||a.page-b.page||a.first-b.first);
 const items=[];for(const r of ranked){
  if(items.some(p=>p.page===r.page&&p.first<r.end&&r.first<p.end))continue;
  items.push(r);if(items.length>=5)break;
 }
 return {kind:items.length?"found":"none",items};
}
const api={index,find};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.DocSearch=api;
})(typeof globalThis!=="undefined"?globalThis:this);
