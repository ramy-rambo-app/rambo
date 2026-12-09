/* bench.js — on-device Arabic OCR accuracy benchmark.
   Ground truth is the string we draw on the canvas, so the score is exact. */
const $=id=>document.getElementById(id);
const norm=s=>String(s||"")
 .replace(/[\u064B-\u0652\u0670\u0640\u200e\u200f\u202a-\u202e]/g,"")
 .replace(/[إأآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه")
 .replace(/[^\u0621-\u064A0-9\s]/g," ").replace(/\s+/g," ").trim();
const lev=(a,b)=>{a=[...a];b=[...b];const m=a.length,n=b.length;let prev=Array.from({length:n+1},(_,j)=>j),cur=new Array(n+1);
 for(let i=1;i<=m;i++){cur[0]=i;for(let j=1;j<=n;j++){cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1))}const t=prev;prev=cur;cur=t}
 return prev[n]};
const CASES=[
 {id:"legal-1",t:"تقرير لجنة الخبراء المشتركة بين وزارة العدل ووزارة المالية"},
 {id:"legal-2",t:"مشروع قانون مقدم من الحكومة بتعديل قانون الإجراءات الجنائية"},
 {id:"legal-3",t:"المادة الثالثة عشرة: تسري أحكام هذا القانون على الجرائم"},
 {id:"typo-1",t:"مستشفى عين شمس العام — القاهرة"},
 {id:"typo-2",t:"بيان بالمستشفيات المحددة لتوقيع الكشف الطبي"},
 {id:"typo-3",t:"القيمة المالية للتطعيمات الخاصة بالحجاج"},
 {id:"money-1",t:"إجمالي المبلغ ٦٦٢٦٣٫٦٨ جنيهًا مصريًا"},
 {id:"money-2",t:"الدفعة الأولى 125000 جنيه"},
 {id:"table-1",t:"محافظة القاهرة | حي النزهة | 12"},
 {id:"table-2",t:"مديرية الشئون الصحية | إدارة الطب العلاجي | 47"}
];
const SIZES=[22,32];
async function runCase(c,px){
 const cv=$("cv");const ctx=cv.getContext("2d");
 ctx.font=px+"px system-ui, -apple-system, 'SF Arabic', 'Segoe UI', Tahoma, sans-serif";
 const w=Math.ceil(ctx.measureText(c.t).width)+40,h=Math.ceil(px*1.8);
 cv.width=w;cv.height=h;
 const cx=cv.getContext("2d");
 cx.fillStyle="#fff";cx.fillRect(0,0,w,h);
 cx.fillStyle="#000";cx.font=px+"px system-ui, -apple-system, 'SF Arabic', 'Segoe UI', Tahoma, sans-serif";
 cx.direction="rtl";cx.textAlign="right";cx.textBaseline="middle";
 cx.fillText(c.t,w-20,h/2);
 const got=await EXTRACT.ocrImg(cv.toDataURL("image/png"));
 const A=norm(c.t),B=norm(got);
 const d=lev(A,B);
 return {id:c.id,px:px,truth:c.t,got:String(got||"").replace(/\s+/g," ").trim(),
  cer:A.length?d/A.length:0, acc:A.length?Math.max(0,1-d/A.length):0, dist:d, len:A.length};
}
$("run").onclick=async()=>{
 $("run").disabled=true;$("out").hidden=false;
 const rows=[];
 try{
  for(const px of SIZES){
   for(const c of CASES){
    $("hint").textContent="بقرا: "+c.id+" — "+px+"px ("+(rows.length+1)+"/"+(CASES.length*SIZES.length)+")";
    const r=await runCase(c,px);rows.push(r);
    const tr=document.createElement("tr");
    tr.innerHTML="<td>"+r.id+"</td><td>"+r.px+"</td><td class='"+(r.acc>=0.9?"ok":(r.acc>=0.7?"":"bad"))+"'>"+(r.acc*100).toFixed(1)+"%</td><td dir='rtl'>"+r.got.slice(0,60).replace(/</g,"&lt;")+"</td>";
    $("tab").querySelector("tbody").appendChild(tr);
   }}
  const chars=rows.reduce((a,r)=>a+r.len,0), dist=rows.reduce((a,r)=>a+r.dist,0);
  const per=rows.map(r=>r.acc), exact=rows.filter(r=>r.dist===0).length;
  const avg=per.reduce((a,b)=>a+b,0)/per.length;
  const summary={cases:rows.length,avg_char_accuracy:+(avg*100).toFixed(1),overall_cer:+(dist/chars*100).toFixed(1),
   exact_matches:exact+" / "+rows.length,worst:rows.slice().sort((a,b)=>a.acc-b.acc)[0].id,
   best:rows.slice().sort((a,b)=>b.acc-a.acc)[0].id,by_size:{}};
  for(const px of SIZES){const g=rows.filter(r=>r.px===px);summary.by_size[px]=+((g.reduce((a,r)=>a+r.acc,0)/g.length)*100).toFixed(1)}
  $("sum").innerHTML="<b>دقة الحروف:</b> "+summary.avg_char_accuracy+"% · <b>أخطاء الحروف:</b> "+summary.overall_cer+
   "% · <b>مطابق تمامًا:</b> "+summary.exact_matches+"<br><span class='small'>22px: "+summary.by_size[22]+"% · 32px: "+summary.by_size[32]+"% · أضعف حالة: "+summary.worst+"</span>";
  $("json").textContent=JSON.stringify({summary:summary,rows:rows},null,1);$("json").hidden=false;
  $("hint").textContent="خلص. "+rows.length+" حالة.";
 }catch(e){$("hint").textContent="القياس وقف: "+(e&&e.message?e.message:e)}
 $("run").disabled=false;
};
$("copy").onclick=async()=>{try{await navigator.clipboard.writeText($("json").textContent);$("hint").textContent="النتيجة اتنسخت ✅"}catch(e){$("hint").textContent="النسخ مامشيش"}};
