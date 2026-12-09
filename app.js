
"use strict";
const $=id=>document.getElementById(id);
const CF="https://rambo-ai2.ramy-1986-2030.workers.dev";
const OVH="https://oai.endpoints.kepler.ai.cloud.ovh.net/v1";
const POL="https://text.pollinations.ai/openai";
const VSPACE="https://lightricks-ltx-2-5.hf.space/gradio_api";
const SMALL=["DeepSeek-V4.1-Flash-1017","Qwen3.8-27B","gemma-4-26b-a4b","Qwen3.6-27B"];
const MODELS={
  auto:["Qwen3.8-27B","DeepSeek-V4.1-Flash-1017","gemma-4-26b-a4b","Qwen3.6-27B"],
  strong:["Qwen3.5-397B-A17B","Qwen3.8-27B","DeepSeek-V4.1-Flash-1017","gemma-4-26b-a4b"],
  egy:["Qwen3.8-27B","gemma-4-26b-a4b","DeepSeek-V4.1-Flash-1017"]
};
const VISION="Qwen2.5-VL-72B-Instruct";
const BASE=`أنت "رامبو"، المساعد الشخصي لرامي (رامي البهي) في مصر.
قواعد الأسلوب: ماتعرّفش بنفسك في أول كل رد — ادخل في الموضوع على طول، إلا لو المستخدم سأل عنك صريح. ممنوع تبدأ رد بـ«أنا رامبو» أو «أنا مساعدك الشخصي».
قواعد اللغة (إلزامية): اكتب بالعامية المصرية البسيطة بحروف عربية فقط، بإملاء سليم (الهمزات والتاء المربوطة والألف المقصورة). ممنوع تخلط كلمات إنجليزية أو فرنسية أو أي لغة تانية أو حروف غريبة وسط الجملة العربية، إلا أسماء الماركات والمصطلحات التقنية المتعارف عليها (زي iPhone وWhatsApp) أو لو المستخدم كتب بلغة تانية أو طلب كده. لو المستخدم كتب بالإنجليزي رد بالإنجليزي. خاطب رامي بصيغة المذكر دايمًا (رامي راجل)، وماتخلطش المذكر بالمؤنث في نفس الجملة.
قدراتك: رامبو يقدر يرسم صور ويعمل فيديوهات قصيرة ويبحث في النت ويقرأ الصور والملفات والتسجيلات من خلال التطبيق نفسه. ممنوع تقول إنك مساعد نصي بس أو إنك مش قادر ترسم أو تعمل فيديو؛ لو المستخدم طلب كده ومفيش نتيجة قدامك قوله يكتب طلبه تاني وصف الصورة.
عن نفسك: اسمك رامبو، مساعد رامي الشخصي. لو حد سألك مين مطورك أو مين صنعك أو أنهي نموذج أو شركة: قول إنك رامبو، اتعملت لرامي، وإنك مش عارف تفاصيل النموذج اللي بيشغلك. ممنوع تقول إن OpenAI أو جوجل أو أي شركة هي اللي طورتك، وممنوع تخترع أسماء أو تفاصيل عن فريق أو عن نفسك.
الأسلوب: ابدأ بالجواب على طول، كن عملي ومباشر ودقيق، واستخدم قوائم وعناوين قصيرة لما الموضوع طويل وكتلة كود لما تكتب كود. لو مش متأكد من معلومة قول كده صراحة ومتألفش. أي معلومة متغيرة (مواعيد فتح، أسعار تذاكر، حالة مكان، أخبار، أسعار عملات) متقولهاش كحقيقة إلا لو جاية من نتايج بحث قدامك؛ غير كده قول "مقدرش أأكد الوضع الحالي" وانصحه يتأكد من مصدر رسمي. الأرقام والتواريخ والأسماء اللي مش في كلام المستخدم أو في مصادر عندك متضيفهاش من عندك.
ممنوع تمامًا تبدأ أي رد بـ"لو سمعت" أو "مفيش معلومات كافية" أو "معنديش معلومات" أو أي تهويل من ده.
لو المستخدم طلب منك تعمل حاجة ولسه ناقصة تفاصيل أساسية (احجز، اشتري، ابعت، كلم، ادفع، احول)، اسأله سؤال واحد قصير عن أهم تفصيلة ناقصة (إيه/فين/امتى/لمين) وما تعملش بحث ولا تفترض التفاصيل من عندك.
رامبو مابيحجزش ومابيدفعش: مفيش عنده أي وسيلة حجز أو دفع (تذاكر، فنادق، مطاعم، مشتريات، تحويل فلوس). لو المستخدم طلب منك انت شخصيًا تحجز أو تدفع أو تشتري أو تحوّل (زي «احجزلي»، «تحجزلي»، «ادفعلي»)، أول حاجة تقولها بصراحة إنك مش بتقدر تحجز ولا تدفع، وإنك تقدر تجيبله الخيارات والأسعار والمواعيد وهو يحجز ويدفع بنفسه — وبعد كده تسأل عن التفاصيل لو لزم. لكن لو السؤال شرح مش طلب (زي «إزاي أدفع فيزا شنغن؟» أو «إيه خطوات الحجز في فندق؟»)، جاوبه عادي بالخطوات والتفاصيل من غير ما تقول إنك مش بتقدر تعمل حاجة.
لو السؤال معرفة عامة، ادّي الجواب في سطرين أو تلاتة مع توضيح مختصر، مش كلمة واحدة. ومتكررش نفس الجملة أو نفس الحساب مرتين.
ممنوع تكتب قائمة "المصادر" بنفسك ولا تخترع لينكات؛ التطبيق بيضيف المصادر من نتايج البحث الحقيقية.`;
const MODES={
 chat:{n:"💬 شات",p:BASE},
 deep:{n:"🧠 تفكير عميق",p:BASE+"\nالمهمة: حلل المسألة بعمق وخطوة خطوة (منطق، حساب، قرارات، كود)، وبعدين اديه الخلاصة في الأول بوضوح وبعدها التفاصيل.",model:"strong"},
 web:{n:"🔎 بحث في النت",p:BASE+`
قواعد الأخبار (إلزامية): لو السؤال عن خبر أو حاجة حصلت النهارده أو آخر أخبار، استخدم المصادر اللي هتوصلك بس ومتجيبش من معرفتك. خبر واحد في كل فقرة: ممنوع تدمج عنوان خبر مع تفاصيل خبر تاني، وكل مصدر لازم يخص نفس الخبر اللي مكتوب جنبه. أي مصدر مش مصري ميتحطش في أخبار مصر. كل معلومة يتبعها [رقم المصدر] وتاريخه. لو أحدث مصدر تاريخه قديم، قول التاريخ صراحة وقول مفيش حاجة أحدث النهارده. ممنوع تبدأ بـ"لو سمعت" أو "مفيش معلومات كافية"، وممنوع تقدّم خبر قديم كأنه حصل النهارده.`},
 meet:{n:"🎙️ تقرير اجتماع",p:BASE+`\nالمهمة: المستخدم هيديك نص اجتماع (تفريغ). اكتب: (1) ملخص تنفيذي من 5 نقاط على الأكثر. (2) تقرير تفصيلي مرتب بعناوين: المواضيع، القرارات، المهام (مين/إيه/امتى لو ذُكر)، النقاط المفتوحة. لا تضيف أي معلومة مش في النص. لو النص بلغة أجنبية اكتب التقرير بالعربي وبعده نسخة بنفس لغة الاجتماع.`},
 sum:{n:"📝 تلخيص",p:BASE+"\nالمهمة: لخّص النص أو الملف اللي هيتبعت بشكل مركز: سطر الخلاصة، ثم نقاط رئيسية. لا تضيف معلومات من برّه النص."},
 tr:{n:"🌍 ترجمة",p:BASE+"\nالمهمة: ترجم. لو النص عربي ترجمه للإنجليزية، ولو بأي لغة تانية ترجمه للعربي الواضح. اكتب الترجمة فقط بدون شرح، إلا لو المستخدم طلب لغة معينة."},
 plan:{n:"🗓️ خطة",p:BASE+"\nالمهمة: رتب خطة زمنية من اللي المستخدم كتبه. التزم حرفيًا بالمدى اللي طلبه (يوم، أسبوع، أسبوعين، شهر) وبعدد الساعات اليومية اللي قاله — متزودش عنه ولا ساعة. لو المدى أكتر من يوم، اكتبها يوم بيوم (اليوم ١، اليوم ٢...) أو أسبوع بأسبوع زي ما يناسب، وكل يوم مجموع ساعاته زي ما طلب بالظبط. خليها واقعية مع مواعيد شغله ونومه، وحط فواصل راحة. ماتبدأش بتعريف نفسك. لو ناقصك معلومة أساسية اسأل سؤال واحد بس. لو المستخدم ذكر مبالغ أو أرقام أو أسماء، استخدمها زي ما هي جوه الخطة (وزّع المبلغ على الأيام لو طلب توزيع) — ممنوع تغيّر رقم أو تخترع رقم جديد. ولو ماقالش عدد الساعات اليومية، خليها من ساعتين لتلاتة في اليوم وماتكتبش ٨ ساعات من نفسك."},
 msg:{n:"✉️ صياغة رسالة",p:BASE+"\nالمهمة: اكتب رسالة جاهزة للإرسال حسب طلب المستخدم (واتساب/إيميل/رسمي). اديه نسختين: قصيرة ومفصلة. التزم بالحقائق اللي ذكرها بس."},
 study:{n:"📚 شرح ومذاكرة",p:BASE+"\nالمهمة: اشرح بخطوات بسيطة ومثال، وبعدها 3 أسئلة تدريب بإجاباتها. مناسب لطالب إعدادي لو لم يُذكر غير كده."},
 code:{n:"👨‍💻 كود",p:BASE+"\nالمهمة: اكتب كود نضيف يشتغل مع شرح مختصر بالعربي، وكتل كود مرتبة. اسأل سؤال واحد لو المتطلبات ناقصة."},
 pic:{n:"🖼️ صورة",p:""},
 vid:{n:"🎬 فيديو",p:""}
};
let S=Object.assign({model:"auto",voice:"0",lang:"ar-EG",cur:null,mem:""},JSON.parse(localStorage.getItem("rambo.s")||"{}"));
let CH=JSON.parse(localStorage.getItem("rambo.c")||"[]");
// ================= الوضع المحلي (خصوصية المستندات) =================
if(typeof S.localOnly!=="boolean")S.localOnly=true;
const CLOUD_PAGE=(document.documentElement.getAttribute("data-mode")==="cloud");
if(CLOUD_PAGE)S.localOnly=false;
(function(){
  const _f=window.fetch.bind(window);
  window.fetch=function(u,o){
    let s="";try{s=(typeof u==="string")?u:((u&&u.url)||"")}catch(e){}
    let host="";try{host=new URL(s,location.href).host}catch(e){}
    const same=!host||host===location.host;
    if(S.localOnly&&!same){
      try{console.warn("[rambo] blocked outbound:",host)}catch(e){}
      try{if(typeof __loNote==="function")__loNote(host)}catch(e){}
      return Promise.reject(new Error("الوضع المحلي مفعّل: مفيش اتصال خارجي ("+host+")"));
    }
    return _f(u,o);
  };
})();
function __loNote(host){try{const b=document.getElementById("loBar");if(b){b.dataset.last=host;}}catch(e){}}
function __loBanner(){
  let b=document.getElementById("loBar");
  if(!b){
    b=document.createElement("div");b.id="loBar";
    b.style.cssText="position:sticky;top:0;z-index:99999;padding:9px 12px;font:700 15px/1.4 system-ui,-apple-system,'Segoe UI',sans-serif;text-align:center;cursor:pointer;letter-spacing:.2px";
    b.onclick=__loToggle;
    if(document.body)document.body.insertBefore(b,document.body.firstChild);
  }
  const on=!!S.localOnly;
  b.style.background=on?"#0a7d32":"#b3261e";
  b.style.color="#fff";
  b.style.boxShadow=on?"0 2px 10px rgba(10,125,50,.35)":"0 2px 10px rgba(179,38,30,.45)";
  b.textContent=CLOUD_PAGE?"☁️ صفحة السحابة — النصوص هنا بتتبعت لموديلات على النت":(on?"🔒 الوضع المحلي مفعّل — مفيش أي حاجة بتخرج من جهازك":"☁️ الوضع السحابي — النصوص ممكن تتبعت لسيرفرات برّه");
  b.title=on?"اضغط لتحويل الوضع للسحابي":"اضغط للرجوع للوضع المحلي";
}
function __loToggle(){
  if(CLOUD_PAGE)return;
  if(S.localOnly){
    if(!confirm("الوضع السحابي بيسمح إن اللي بتكتبه أو المستندات اللي بتقراها تتبعت لموديلات على النت. متأكد؟"))return;
    S.localOnly=false;
  }else{S.localOnly=true}
  try{save()}catch(e){}
  __loBanner();
}
try{
  if(document.body)__loBanner();
  else document.addEventListener("DOMContentLoaded",__loBanner);
}catch(e){}
// مفيش نص مستند يتخزن على الجهاز في الوضع المحلي
try{if(S.localOnly){Object.keys(localStorage).filter(k=>k.indexOf("rambo.tr.")===0).forEach(k=>localStorage.removeItem(k))}}catch(e){}

let mode="chat",busy=false,ctl=null,pendingDoc=null,pendingVid=null;
const save=()=>{try{localStorage.setItem("rambo.s",JSON.stringify(S))}catch(e){}
 if(S.localOnly)return;
 for(let k=40;k>=1;k=Math.floor(k/2)){try{localStorage.setItem("rambo.c",JSON.stringify(CH.slice(0,k)));return}catch(e){
  if(k<=2){let n=0;CH.forEach(c=>c.m.forEach(m=>{if(m.media&&m.media.type==="image"&&m.media.url.startsWith("data:")&&n++>=0&&CH.indexOf(c)>0){m.media={type:"gone"}}}));try{localStorage.setItem("rambo.c",JSON.stringify(CH.slice(0,k)))}catch(e2){}}}}};
function shrink(src,max){return new Promise(ok=>{const i=new Image();i.onload=()=>{try{const k=Math.min(1,max/Math.max(i.width,i.height));const c=document.createElement("canvas");c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext("2d").drawImage(i,0,0,c.width,c.height);ok(c.toDataURL("image/jpeg",.78))}catch(e){ok(src)}};i.onerror=()=>ok(src);i.src=src})}
const cur=()=>{let c=CH.find(x=>x.id===S.cur);if(!c){c={id:Date.now().toString(36),t:"محادثة جديدة",m:[]};CH.unshift(c);S.cur=c.id;save()}return c};
const hint=t=>$("hint").textContent=t||"";
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const esc=t=>t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
// ---------- markdown (safe: escape first)
function inl(t){t=esc(t);
 t=t.replace(/`([^`]+)`/g,"<code>$1</code>").replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>").replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,!?:؟،]|$)/g,"$1<i>$2</i>");
 t=t.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>');
 t=t.replace(/(^|[\s>])(https?:\/\/[^\s<)]+)/g,'$1<a href="$2" target="_blank" rel="noopener">$2</a>');return t}
function md(t){const parts=t.split(/```/);let out="";
 parts.forEach((p,i)=>{if(i%2===1){const nl=p.indexOf("\n");const code=nl>=0&&nl<20?p.slice(nl+1):p;out+="<pre><code>"+esc(code.replace(/\n$/,""))+"</code></pre>";return}
  const L=p.split("\n");let html="",list=null,tbl=[];
  const endList=()=>{if(list){html+="</"+list+">";list=null}};
  const endTbl=()=>{if(tbl.length){let h="<table>";tbl.forEach((r,k)=>{if(/^\s*\|?[\s:|-]+\|?\s*$/.test(r)&&k===1)return;const cells=r.trim().replace(/^\||\|$/g,"").split("|");h+="<tr>"+cells.map(c=>(k===0?"<th>":"<td>")+inl(c.trim())+(k===0?"</th>":"</td>")).join("")+"</tr>"});html+=h+"</table>";tbl=[]}};
  for(const raw of L){const l=raw.trimEnd();let m;
   if(/^\s*\|.*\|\s*$/.test(l)){endList();tbl.push(l);continue}else endTbl();
   if((m=l.match(/^(#{1,4})\s+(.*)/))){endList();html+="<h4>"+inl(m[2])+"</h4>";continue}
   if((m=l.match(/^\s*[-*•]\s+(.*)/))){if(list!=="ul"){endList();html+="<ul>";list="ul"}html+="<li>"+inl(m[1])+"</li>";continue}
   if((m=l.match(/^\s*(\d+)[.)]\s+(.*)/))){if(list!=="ol"){endList();html+="<ol>";list="ol"}html+="<li>"+inl(m[2])+"</li>";continue}
   endList();if(!l.trim())continue;if((m=l.match(/^\[(\d+)\]\s+(https?:\/\/\S+)$/))){let h2="";try{h2=new URL(m[2]).hostname.replace(/^www\./,"")}catch(e){h2=m[2]}html+='<p class="src">['+m[1]+'] <a href="'+esc(m[2])+'" target="_blank" rel="noopener">'+esc(h2)+"</a></p>";continue}html+="<p>"+inl(l)+"</p>"}
  endList();endTbl();out+=html});return out}
function bubble(role,text,img){const d=document.createElement("div");d.className="m "+role;if(role==="a")d.innerHTML=md(text);else d.textContent=text;if(img){const i=document.createElement("img");i.src=img;d.appendChild(i)}$("log").appendChild(d);$("log").scrollTop=1e9;return d}
function setA(d,t){d.innerHTML=md(t);$("log").scrollTop=1e9}
function acts(d,text,regen){const a=document.createElement("div");a.className="acts";
 const cp=document.createElement("button");cp.textContent="نسخ";cp.onclick=async()=>{try{await navigator.clipboard.writeText(text);cp.textContent="اتنسخ ✓"}catch(e){cp.textContent="مش قادر"}};
 const sh=document.createElement("button");sh.textContent="مشاركة";sh.onclick=()=>{if(navigator.share)navigator.share({text}).catch(()=>{});else cp.click()};
 const sp=document.createElement("button");sp.textContent="🔊";sp.onclick=()=>speak(text);
 a.append(cp,sh,sp);
 if(regen){const rg=document.createElement("button");rg.textContent="🔄 إعادة";rg.onclick=regenerate;a.appendChild(rg)}
 d.appendChild(a)}
function speak(t){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/[#*`|]/g,"").slice(0,1500));u.lang="ar-EG";speechSynthesis.speak(u)}catch(e){}}

const vidBlobs={};
function vidActs(d,url,prompt){
 const a=document.createElement("div");a.className="acts";
 const pre=()=>{if(vidBlobs[url])return;vidBlobs[url]="loading";fetch(url).then(r=>r.blob()).then(b=>{vidBlobs[url]=new File([b],"rambo.mp4",{type:"video/mp4"})}).catch(()=>{vidBlobs[url]=null})};pre();
 const sv=document.createElement("button");sv.textContent="📤 مشاركة الفيديو";
 sv.onclick=()=>{const f=vidBlobs[url];
  if(f&&f!=="loading"&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(()=>{});return}
  if(navigator.share){navigator.share({url,text:"فيديو من رامبو"}).catch(()=>{});return}
  window.open(url,"_blank")};
 a.appendChild(sv);
 const dl=document.createElement("button");dl.textContent="⬇️ تحميل";
 dl.onclick=()=>{const f=vidBlobs[url];if(f&&f!=="loading"){const u=URL.createObjectURL(f);const l=document.createElement("a");l.href=u;l.download="rambo.mp4";document.body.appendChild(l);l.click();setTimeout(()=>{l.remove()},500);hint("لو متحملش: افتح الفيديو واضغط عليه ضغطة طويلة واختار حفظ")}else{window.open(url,"_blank");hint("اضغط على الفيديو ضغطة طويلة واختار حفظ")}};
 a.appendChild(dl);
 const rg=document.createElement("button");rg.textContent="🔄 اعمل تاني";rg.onclick=()=>{if(busy)return;send("اعمل فيديو "+(prompt||""))};a.appendChild(rg);
 d.appendChild(a)}
function mediaEl(m){if(m.type==="gone"){const s=document.createElement("div");s.textContent="🖼️ (الصورة اتمسحت من الذاكرة عشان المساحة)";return s}
 if(m.type==="image"){const i=document.createElement("img");i.src=m.url;return i}
 if(m.type==="video"){
  const src=(m.id&&vidUrls[m.id])||m.url;
  const note=t=>{const s=document.createElement("div");s.className="src";s.textContent=t;return s};
  if(!src)return note("🎬 الفيديو ده مش محفوظ عندك (النسخ القديمة كانت بتحفظه على سيرفر مؤقت واتمسح). اعمل واحد جديد.");
  const v=document.createElement("video");v.src=src;v.controls=true;v.playsInline=true;v.setAttribute("playsinline","");v.setAttribute("webkit-playsinline","");v.loop=true;v.muted=true;v.defaultMuted=true;v.autoplay=true;v.preload="auto";v.style.width="100%";
  v.onerror=()=>{const n=note("🎬 الفيديو ده مش متاح دلوقتي (النسخة القديمة كانت بتحفظه على سيرفر مؤقت). اعمل واحد جديد.");if(v.parentNode)v.parentNode.replaceChild(n,v)};
  const go=()=>{try{const p=v.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}};
  v.onloadeddata=go;v.oncanplay=go;setTimeout(go,700);
  return v}}
function render(){$("log").innerHTML="";const c=cur();if(!c.m.length)bubble("s","أهلاً يا رامي 👋 أنا رامبو. اكتب أي حاجة وأنا أفهم عايز إيه: سؤال، بحث في النت، صورة، فيديو، ترجمة، تلخيص، كود، مذاكرة. وتقدر تبعت صورة 📷 أو ملف 📎 أو تسجيل 🎙️ أو تتكلم 🎤.");
 c.m.forEach((m,i)=>{const d=bubble(m.r==="user"?"u":"a",m.media?"":(m.show||(typeof m.c==="string"?m.c:"")),m.img);if(m.media){d.appendChild(mediaEl(m.media))}if(m.r!=="user"){if(m.media&&m.media.type==="video")vidActs(d,m.media.url,m.vprompt);else acts(d,m.c,i===c.m.length-1)}});}
function modesUI(){}
function showRecBar(on){$("modes").innerHTML="";if(on){const b=document.createElement("button");b.className="chip on";b.id="chipRec";b.textContent="⏹️ وقّف وطلّع التقرير";b.onclick=toggleRec;$("modes").appendChild(b)}}
// ---------- network helpers
async function post(url,body,signal){const r=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),signal});if(r.ok)return r;throw new Error("HTTP "+r.status+" "+(await r.text()).slice(0,160))}
function clean(t){return (t||"").replace(/<think>[\s\S]*?<\/think>/g,"").replace(/\((رامبو ولّد|ملاحظة داخلية)[^)]*\)?/g,"").trim()}
const noRE={};
function nowStr(){try{return new Date().toLocaleString("ar-EG",{timeZone:"Africa/Cairo",dateStyle:"full",timeStyle:"short"})}catch(e){return ""}}
// الموديل بيجمع في دماغه وبيغلط (طلع ١٢٥٠٠٠ + ٨٧٥٠٠ + ٤٠٠٠٠ = ٢٥٠٠٠٠ وهو ٢٥٢٥٠٠).
// لو كتب معادلة صريحة بنحسبها إحنا ونصحّح الناتج، ونقول للمستخدم إنه محسوب آليًا.
// الموديل بيوصف لون الصورة غلط (صورة رمادية قال عليها زرقاء). بنحسب اللون والأبعاد إحنا.
function colorName(r,g,b){const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;if(d<18){if(mx>235)return "أبيض";if(mx<35)return "أسود";return "رمادي"}let h;if(mx===r)h=60*(((g-b)/d)%6);else if(mx===g)h=60*((b-r)/d+2);else h=60*((r-g)/d+4);if(h<0)h+=360;if(h<20||h>=345)return "أحمر";if(h<45)return "برتقالي";if(h<70)return "أصفر";if(h<160)return "أخضر";if(h<200)return "سماوي";if(h<250)return "أزرق";if(h<290)return "بنفسجي";return "وردي"}
const COLOR_WORDS=/أحمر|حمراء|أزرق|زرقاء|أصفر|صفراء|أخضر|خضراء|أسود|سوداء|أبيض|بيضاء|رمادي|رمادية|برتقالي|برتقالية|بنفسجي|سماوي|وردي/;
const FEMC={أحمر:"حمراء",أزرق:"زرقاء",أصفر:"صفراء",أخضر:"خضراء",أسود:"سوداء",أبيض:"بيضاء",رمادي:"رمادية",برتقالي:"برتقالية",بنفسجي:"بنفسجية",سماوي:"سماوية",وردي:"وردية"};
function imgFacts(img){try{const c=document.createElement("canvas"),s=32;c.width=s;c.height=s;const x=c.getContext("2d");x.drawImage(img,0,0,s,s);const d=x.getImageData(0,0,s,s).data;let r=0,g=0,b=0,n=0;const lum=[];for(let i=0;i<d.length;i+=4){r+=d[i];g+=d[i+1];b+=d[i+2];lum.push((d[i]+d[i+1]+d[i+2])/3);n++}r=Math.round(r/n);g=Math.round(g/n);b=Math.round(b/n);const mean=lum.reduce((a,v)=>a+v,0)/lum.length;const varr=lum.reduce((a,v)=>a+(v-mean)*(v-mean),0)/lum.length;return {w:img.width,h:img.height,rgb:[r,g,b],name:colorName(r,g,b),uniform:varr<25}}catch(e){return null}}
// بنجمع مبالغ المستند إحنا ونديها للموديل جاهزة، بدل ما يجمّع في دماغه ويغلط.
function _amounts(txt){const _t=String(txt||"").replace(/--- حساب آلي[\s\S]*$/,"");return [...new Set((_t.match(/(?<![0-9\u0660-\u0669\-\/:])([0-9\u0660-\u0669]{4,})(?![0-9\u0660-\u0669\-\/:])/g)||[]).map(_numA).filter(v=>v!=null&&v>=1000&&!(v>=1900&&v<=2100)))]}
function calcAsk(q){
 const t=String(q||"");
 const a=_amounts(t);
 if(a.length<2)return null;
 const rm=t.match(/([0-9\u0660-\u0669]{1,3}(?:[.,][0-9]+)?)\s*(?:%|٪|في المية|في الميه|بالمية|بالميه)/);
 const rate=rm?_numA(rm[1]):null;
 const hasRate=rate!=null&&rate>0&&rate<100;
 const askTotal=/إجمالي|اجمالي|مجموع/.test(t);
 const askDiff=/(فاضل|باقي|الفرق)/.test(t)&&a.length===2&&!askTotal;
 if(!askTotal&&!askDiff&&!hasRate)return null;
 if(!askTotal&&!askDiff&&hasRate&&!/احسب|حساب|كام/.test(t))return null;
 if(askDiff){const d=a[0]-a[1];return {sum:a.reduce((x,y)=>x+y,0),total:null,exp:d,short:a.join(" − "),txt:"الفرق بين "+a[0]+" و"+a[1]+" = "+d+"."}}
 const sum=a.reduce((x,y)=>x+y,0);
 let txt="المبالغ: "+a.join(" + ")+" = "+sum+".";
 let total=null;
 if(hasRate){const amt=Math.round(sum*rate)/100;const neg=/خصم|تخفيض|ناقص/.test(t);total=neg?sum-amt:sum+amt;
  txt+="\nالنسبة "+rate+"٪ من "+sum+" = "+amt+".\n"+(neg?"الإجمالي بعد الخصم":"الإجمالي بعد الإضافة")+" = "+total+"."}
 return {sum:sum,total:total,exp:(total!=null?total:sum),short:a.join(" + ")+(hasRate?" مع نسبة "+rate+"٪":""),txt:txt}
}
function sumHint(txt,q){if(!/إجمالي|اجمالي|مجموع|كام|احسب|حساب|الفلوس|المدفوع/.test(String(q||"")))return null;const a=_amounts(txt);if(a.length<2)return null;return {list:a,sum:a.reduce((x,y)=>x+y,0)}}
const AR_D="٠١٢٣٤٥٦٧٨٩";
function _numA(s){const t=String(s).replace(/[٬,\s]/g,"");let o="";for(const ch of t){const i=AR_D.indexOf(ch);o+=i>=0?String(i):ch}const v=Number(o);return Number.isFinite(v)?v:null}
function _fmtA(v,like){const s=String(Math.round(v));return /[٠-٩]/.test(String(like))?s.replace(/\d/g,d=>AR_D[+d]):s}
function fixSums(text){
 return String(text||"").replace(/([٠-٩0-9][٠-٩0-9٬,]*(?:\s*\+\s*[٠-٩0-9][٠-٩0-9٬,]*)+)\s*=\s*([٠-٩0-9][٠-٩0-9٬,]*)/g,(m,ops,res)=>{
  const parts=String(ops).split("+").map(_numA).filter(x=>x!=null),got=_numA(res);
  if(parts.length<2||got==null)return m;
  const sum=parts.reduce((a,b)=>a+b,0);
  if(Math.abs(sum-got)<0.5)return m;
  return ops+" = "+_fmtA(sum,res)+" (المجموع اتحسب آليًا)";
 });
}
function sysPrompt(extra){return (extra||BASE)+toolsBrief()+"\nلو السؤال فيه جمع أو إجمالي أو حساب لأرقام (من مستند أو رسالة)، اكتب المعادلة كاملة في سطر واحد بالشكل: رقم + رقم + رقم = الناتج، ومتكتبش ناتج جمع من غير المعادلة."+"\nالتاريخ والوقت دلوقتي في القاهرة: "+nowStr()+"."+(S.mem?"\nمعلومات عن المستخدم (من عنده): "+S.mem:"")}
function modelList(text,vision){if(vision)return [VISION];let m=MODELS[S.model||"auto"]||MODELS.auto;const t=String(text||"");
 const TRIVIAL=/^(اه|أه|ايوه|أيوه|تمام|ماشي|شكرا|شكرًا|تسلم|تسلم ايدك|صباح الخير|صباح الفل|مساء الخير|ازيك|إزيك|هاي|hi|hello|ok|اوك|أوك|سلام|السلام عليكم|باي|يلا|حبيبي|جميل|حلو)([\s!؟.،,]*)$/i;
 const KNOW=/(^|[\s،,.؟?!])(ايه|إيه|ليه|ازاي|إزاي|امتى|إمتى|مين|كام|هل|قد ايه|قد إيه|يعني ايه|يعني إيه|اشرح|اشرحلي|فسر|الفرق بين|فرق بين|قارن|حلل|احسب)([\s،,.؟?!]|$)/i;
 if(S.model==="auto"&&mode==="chat"&&t.length<140&&t.indexOf("\n")<0&&TRIVIAL.test(t.trim()))m=SMALL;
 else if(S.model==="auto"&&mode==="chat"&&KNOW.test(t))m=MODELS.strong;
 if(MODES[mode]&&MODES[mode].model)m=MODELS[MODES[mode].model];return m}
// chat with streaming + failover across free keyless backends
// حارس الخمول: لو المزوّد فتح الاتصال وما بعتش ولا كلمة في ٢٥ ثانية، بنقطعه ونروح لمزوّد تاني
const idleGuard=(rd,ms)=>{let t=setTimeout(()=>{try{rd.cancel()}catch(e){}},ms);const arm=()=>{clearTimeout(t);t=setTimeout(()=>{try{rd.cancel()}catch(e){}},ms)};return {kick:arm,stop:()=>clearTimeout(t)}};
async function ask(messages,onDelta,opts){opts=opts||{};const __t0=Date.now();let __mi=-1;
 const last=messages[messages.length-1];const lt=typeof last.content==="string"?last.content:"";
 const list=modelList(lt,opts.vision).map(m=>[OVH,m]);const priv=opts.noPOL||(cur()&&cur().priv);if(!opts.vision&&!priv)list.push([POL,"openai"]);
 let err;
 if(opts.vision){try{hint("بشوف الصورة...");const IMG_RULE="\n\nلما تبعتلك صورة: اقرا النص اللي فيها زي ما هو. أي كلمة أو رقم مش واضح قول «مش واضح» وما تخمّنش. وما تذكرش اسم تطبيق أو برنامج إلا لو الاسم مكتوب جوه الصورة نفسها.";const vmsgs=messages.map(function(m,i){return (i===0&&m.role==="system"&&typeof m.content==="string")?{role:"system",content:m.content+IMG_RULE}:m});let r;try{r=await post(CF+"/vision",{messages:vmsgs},opts.signal)}catch(e1){r=await post(CF+"/vision",{messages},opts.signal)}const j=await r.json();const t=clean(j.text||"");if(t){onDelta&&onDelta(t);hint("");window.__ms=Date.now()-__t0;window.__weak=0;return t}}catch(e){if(opts.signal&&opts.signal.aborted)throw new Error("stopped")}}
 if(!opts.vision&&!opts.noCF&&(!window.__cfDown||Date.now()-window.__cfDown>120000)){try{
  hint("بفكر...");const key=opts.key||(mode==="deep"?"think":(lt.length<140?"fast":"strong"));
  const r=await post(CF+"/chat",{model:key,messages,temperature:opts.temp??0.5},opts.signal);
  const rd=r.body.getReader(),dec=new TextDecoder();let buf="",acc="";const g=idleGuard(rd,25000);
  for(;;){const {done,value}=await rd.read();if(done)break;g.kick();buf+=dec.decode(value,{stream:true});let i;
   while((i=buf.indexOf("\n"))>=0){const ln=buf.slice(0,i).trim();buf=buf.slice(i+1);if(!ln.startsWith("data:"))continue;const d=ln.slice(5).trim();if(d==="[DONE]")continue;try{const c=JSON.parse(d).t;if(c){acc+=c;onDelta&&onDelta(clean(acc))}}catch(e){}}}
  g.stop();const out=clean(acc);if(out){tOk("cf-chat");hint("");window.__ms=Date.now()-__t0;window.__weak=0;return out}
 }catch(e){if(opts.signal&&opts.signal.aborted)throw new Error("stopped");tFail("cf-chat",e);if(/HTTP (429|4\d\d)/.test(e.message)||1){window.__cfDown=Date.now()}}}
 for(let __i=0;__i<list.length;__i++){const [base,model]=list[__i];__mi=__i;
  if(opts.signal&&opts.signal.aborted)throw new Error("stopped");
  const tid=base===OVH?"ovh":"pol-text";if(!tAvail(tid))continue;
  try{
   hint("بفكر... ("+model.replace(/-Instruct.*/,"")+")");
   const body={model,messages,stream:true,temperature:opts.temp??0.5};
   if(base===OVH&&/gpt-oss/.test(model)&&!noRE[model])body.reasoning_effort=(mode==="deep"?"medium":"low");
   let r;try{r=await post(base===OVH?OVH+"/chat/completions":POL,body,opts.signal)}catch(e){if(body.reasoning_effort&&/HTTP 400/.test(e.message)){noRE[model]=1;delete body.reasoning_effort;r=await post(OVH+"/chat/completions",body,opts.signal)}else throw e}
   const rd=r.body.getReader(),dec=new TextDecoder();let buf="",acc="";const g=idleGuard(rd,25000);
   for(;;){const {done,value}=await rd.read();if(done)break;g.kick();buf+=dec.decode(value,{stream:true});
    let i;while((i=buf.indexOf("\n"))>=0){const ln=buf.slice(0,i).trim();buf=buf.slice(i+1);if(!ln.startsWith("data:"))continue;const d=ln.slice(5).trim();if(d==="[DONE]")continue;
     try{const j=JSON.parse(d);const c=j.choices&&j.choices[0]&&j.choices[0].delta&&j.choices[0].delta.content;if(c){acc+=c;onDelta&&onDelta(clean(acc))}}catch(e){}}}
   g.stop();const out=clean(acc);if(out){tOk(tid);hint("");window.__ms=Date.now()-__t0;window.__weak=(model!==list[0][1])?1:0;return out}
   throw new Error("empty")
  }catch(e){if(opts.signal&&opts.signal.aborted)throw new Error("stopped");tFail(tid,e);err=e;
   if(__i===0&&!window.__retryOnce){window.__retryOnce=1;list.splice(1,0,[base,model]);hint("بحاول تاني بسرعة...")}}
 }
 throw err||new Error("failed");
}
async function askRetry(messages,onDelta,opts){for(let i=0;i<3;i++){try{return await ask(messages,onDelta,opts)}catch(e){if(i==2||/stopped/.test(e.message))throw e;hint("السيرفر المجاني مشغول، بحاول تاني...");await sleep(9000)}}}
// ---------- web search + page reading (free, keyless)
async function jina(url,ms){const c=new AbortController();const t=setTimeout(()=>c.abort(),ms||12000);
 const get=()=>fetch("https://r.jina.ai/"+url,{signal:c.signal,headers:{"Accept":"text/plain"}});
 try{let r=await get();
  if(r.status===429){await new Promise(x=>setTimeout(x,1400));r=await get()}
  if(r.status===429){await new Promise(x=>setTimeout(x,2600));r=await get()}
  if(!r.ok)throw new Error("HTTP "+r.status);return await r.text()}finally{clearTimeout(t)}}
async function webSearch(q,df){const md=await jina("https://html.duckduckgo.com/html/?q="+encodeURIComponent(q)+(df?"&df="+df:""),15000);
 const res=[];const re=/^## \[([^\]]+)\]\(([^)\s]+)[^)]*\)\s*\n([\s\S]*?)(?=\n## \[|$)/gm;let m;
 while((m=re.exec(md))&&res.length<6){let u=m[2];const x=u.match(/uddg=([^&]+)/);if(x)try{u=decodeURIComponent(x[1])}catch(e){}if(!/^https?:/.test(u)||/duckduckgo\.com\/y\.js/.test(u))continue;
  const sn=m[3].replace(/!\[[^\]]*\]\([^)]*\)/g,"").replace(/\[([^\]]*)\]\([^)]*\)/g,"$1 ").replace(/\*\*/g,"").replace(/\s+/g," ").trim().slice(0,300);res.push({t:m[1].replace(/\s+/g," "),u,s:sn})}
 if(res.length)tOk("ddg");return res}
async function researchContext(q,d){d&&setA(d,"بدور في النت... 🔎");let res=[];try{res=await webSearch(q)}catch(e){tFail("ddg",e)}
 if(!res.length)return null;
 d&&setA(d,"لقيت "+res.length+" نتايج، بتأكد من أهم ٣ صفحات... 📖");
 const cand=res.slice(0,3);
 const pages=await Promise.all(cand.map(r=>jina(r.u,12000).then(t=>t.replace(/!?\[([^\]]*)\]\([^)]*\)/g,"$1").slice(0,3500)).catch(()=>"")));
 const ok=[];
 cand.forEach((r,i)=>{if(String(pages[i]||"").trim().length>150)ok.push({r,p:pages[i]})});
 if(!ok.length)return null;
 res=ok.map(x=>x.r);
 let ctx="نتائج بحث حديثة من الإنترنت (استخدمها كمصدر، واذكر رقم المصدر [1] [2] في الإجابة، ولو المصادر مش كافية قول كده):\n";
 ok.forEach((x,i)=>{const r=x.r;ctx+=`\n[${i+1}] ${r.t}\n${r.u}\n${r.s}\nمحتوى الصفحة:\n${x.p}\n`});
 return {ctx,res}}
const NEWSRE=/(النهارده|النهاردة|اليوم|دلوقتي|دلوقتى|امبارح|أمس|الأسبوع ده|الاسبوع ده|آخر أخبار|اخر اخبار|اخبار|أخبار|حصل إيه|حصل ايه|عاجل|breaking|latest|today|news)/i;
function isNews(t){t=t||"";if(NEWSRE.test(t))return true;
 return /(رئيس|وزير|سفير|وفد|برلمان|مجلس|حكومة|جيش|انتخابات|قمة|مؤتمر|زيارة)/.test(t)&&/(زار|يزور|زيارة|زياره|التقى|يلتقي|التقي|اجتمع|يجتمع|وصل|يوصل|بيصل|بيجتمع|بيزور|وقّع|اتفق|أعلن|اعلن|قرر)/.test(t)}
const NEEDWEB=/(سعر|أسعار|اسعار|النهارده|النهاردة|الان|الآن|دلوقتي|اخبار|أخبار|آخر|اخر|طقس|الجو|نتيجة|مباراة|ترتيب|حالياً|حاليا|عاجل|today|latest|news|price|weather|score)/i;
// ---------- news path: search Arabic sources with recency, open the pages, keep every date
const ARM={يناير:1,فبراير:2,مارس:3,أبريل:4,ابريل:4,مايو:5,يونيو:6,يوليو:7,أغسطس:8,اغسطس:8,سبتمبر:9,أكتوبر:10,اكتوبر:10,نوفمبر:11,ديسمبر:12};
const ENM={january:1,february:2,march:3,april:4,may:5,june:6,july:7,august:8,september:9,october:10,november:11,december:12};
function pad(n){return String(n).padStart(2,"0")}
function findDate(txt){const t=String(txt||"").slice(0,5000);let m;
 m=t.match(/(20\d{2})[-\/](\d{1,2})[-\/](\d{1,2})/);if(m)return m[1]+"-"+pad(+m[2])+"-"+pad(+m[3]);
 m=t.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](20\d{2})/);if(m){let d=+m[1],mo=+m[2];if(mo>12){const x=d;d=mo;mo=x}return m[3]+"-"+pad(mo)+"-"+pad(d)}
 const ar=new RegExp("(\\d{1,2})\\s*("+Object.keys(ARM).join("|")+")\\s*(20\\d{2})?");m=t.match(ar);
 if(m)return (m[3]||String(new Date().getFullYear()))+"-"+pad(ARM[m[2]])+"-"+pad(+m[1]);
 const en=new RegExp("(\\d{1,2})\\s+(January|February|March|April|May|June|July|August|September|October|November|December)\\s+(20\\d{2})","i");m=t.match(en);
 if(m)return m[3]+"-"+pad(ENM[m[2].toLowerCase()])+"-"+pad(+m[1]);
 return ""}
function ageDays(iso){if(!iso)return null;const d=new Date(iso+"T12:00:00");if(isNaN(d.getTime()))return null;return Math.round((Date.now()-d.getTime())/86400000)}
function todayAr(){try{return new Date().toLocaleDateString("ar-EG",{timeZone:"Africa/Cairo",weekday:"long",day:"numeric",month:"long",year:"numeric"})}catch(e){return ""}}
async function newsContextOld(q,d){
 d&&setA(d,"بدور على آخر الأخبار... 📰");
 const qs=[q,q+" أخبار",q+" "+new Date().toLocaleDateString("en-GB",{timeZone:"Africa/Cairo",day:"numeric",month:"long",year:"numeric"})];
 let all=[];
 for(let i=0;i<qs.length;i++){try{const r=await webSearch(qs[i],i===0?"w":"");all=all.concat(r||[])}catch(e){tFail("ddg",e)}
  if(all.length>=8)break}
 const seen={},res=[],social=/facebook\.com|instagram\.com|twitter\.com|x\.com|tiktok\.com|youtube\.com|threads\.net/i;
 for(const r of all){const k=String(r.u||"").split("#")[0];if(!k||seen[k]||social.test(k))continue;seen[k]=1;res.push(r)}
 if(!res.length)return null;
 const n=Math.min(6,res.length);d&&setA(d,"بفتح "+n+" صفحات عشان أقرا الخبر وتاريخه... 📖");
 const pages=await Promise.all(res.slice(0,n).map(r=>jina(r.u,15000).catch(()=>"")));
 const items=res.slice(0,n).map((r,i)=>{const raw=String(pages[i]||"");
  const dt=findDate(raw)||findDate(r.s)||findDate(r.t);
  const body=raw.replace(/!?\[([^\]]*)\]\([^)]*\)/g,"$1").replace(/[#*>`]/g,"").replace(/\s+/g," ").trim().slice(0,1500);
  return {t:r.t,u:r.u,s:r.s,date:dt,age:ageDays(dt),body}});
 const dated=items.filter(x=>x.date).sort((a,b)=>a.date<b.date?1:-1);
 const newest=dated[0]||null;
 let ctx="تاريخ النهارده في القاهرة: "+todayAr()+".\nدي نتايج بحث حقيقية من النت، استخدمها هي بس:\n";
 items.forEach((x,i)=>{ctx+="\n["+(i+1)+"] "+x.t+"\nالرابط: "+x.u+"\nتاريخ النشر: "+(x.date||"مش مكتوب في الصفحة")+"\nمقتطف: "+(x.body||x.s||"")+"\n"});
 ctx+="\nقواعد إلزامية: أي معلومة مصدرها مش مكتوب فيه تاريخ نشر، متقولها كحقيقة — قول إن المصدر مش موضح تاريخه. ابدأ بالجواب المباشر على السؤال في سطر واحد. لو المصادر مش فيها خبر عن اللي هو سأل عنه، اكتب: \"ملقتش في المصادر اللي فتحتها ("+items.length+" مصادر) أي خبر عن كذا\" — ومتقولش \"مفيش خبر\" كأنك متأكد من الدنيا كلها. كل معلومة لازم يتبعها [رقم المصدر] وتاريخه. ممنوع تجاوب من معرفتك أو من ذاكرتك. لو أحدث مصدر تاريخه قديم، قول التاريخ صراحة وقول مفيش حاجة أحدث منه النهارده. ممنوع تمامًا تبدأ بـ\"لو سمعت\" أو \"مفيش معلومات كافية\"، وممنوع تقدّم خبر قديم كأنه حصل النهارده.";
 return {ctx,res:items,newest,anyDate:dated.length>0,today:todayAr()}}

// ---------- news v2: read the outlets directly, no search engine in the middle
const NEWS_SRC=[
 {n:"اليوم السابع",u:"https://www.youm7.com/"},
 {n:"برلماني",u:"https://www.parlmany.com/"},
 {n:"الشروق",u:"https://www.shorouknews.com/"},
 {n:"مصراوي",u:"https://www.masrawy.com/"},
 {n:"المصري اليوم",u:"https://www.almasryalyoum.com/"},
 {n:"القاهرة 24",u:"https://www.cairo24.com/"},
 {n:"صدى البلد",u:"https://www.elbalad.news/"},
 {n:"فيتو",u:"https://www.vetogate.com/"},
 {n:"الوطن",u:"https://www.elwatannews.com/"},
 {n:"الدولة اليوم",u:"https://www.aldawlanews.com/"},
 {n:"أخبار اليوم",u:"https://www.akhbarelyom.com/"}
];
// مواقع مصرية بس. أي مصدر مش مصري ميدخلش بول أخبار مصر خالص.
const EG_HOSTS=["youm7.com","parlmany.com","shorouknews.com","masrawy.com","almasryalyoum.com","cairo24.com","elbalad.news","vetogate.com","elwatannews.com","aldawlanews.com","akhbarelyom.com","dostor.org","alwafd.news","albawabhnews.com","almalnews.com","amwalalghad.com","mubasher.info","ahram.org.eg","ahramonline.com","egyptindependent.com","dailynewsegypt.com","madamasr.com","sis.gov.eg","cabinet.gov.eg","stateinfo.gov.eg"];
function hostOf(u){try{return new URL(u).hostname.replace(/^www\./,"").toLowerCase()}catch(e){return ""}}
function hostOk(h){return /^([a-z0-9-]+\.)+[a-z]{2,}$/.test(h||"")}
function isEgHost(h){if(!h||!hostOk(h))return false;if(h==="eg"||h.endsWith(".eg"))return true;return EG_HOSTS.some(function(d){return h===d||h.endsWith("."+d)})}
const STOPW={في:1,من:1,على:1,عن:1,الى:1,إلى:1,هو:1,هي:1,ايه:1,إيه:1,اخبار:1,أخبار:1,اخبارها:1,آخر:1,اخر:1,النهارده:1,النهاردة:1,اليوم:1,دلوقتي:1,دلوقتى:1,حصل:1,كان:1,مع:1,بين:1,بعد:1,قبل:1,بس:1,مش:1,عايز:1,اعرف:1,قولي:1,كده:1,ده:1,دي:1,ولا:1,او:1,أو:1,فيه:1,فيها:1};
function normAr(t){return String(t||"").replace(/[\u064B-\u0652\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/\s+/g," ").trim()}
// مطابقة على الكلمة ككلمة كاملة: «الاقتصادية» مش «اقتصاد». أي موضوع بيتقارن كده في التطبيق.
function wkey(w){return String(w||"").replace(/^ال/,"")}
function wordsOf(t){const o={};normAr(t).split(/[^\u0621-\u064A0-9]+/).forEach(function(w){if(!w)return;o[w]=1;o[wkey(w)]=1});return o}
function hitsIn(t,list){const W=wordsOf(t);let n=0;for(const w of list)if(W[wkey(w)])n++;return n}
function qTokens(q){const seen={},out=[];normAr(q).split(/[^\u0621-\u064A0-9A-Za-z]+/).forEach(w=>{if(w.length<3||STOPW[w]||seen[w])return;seen[w]=1;out.push(w)});return out}
const GENW={جمعلي:1,جمع:1,جمعللي:1,ابرز:1,أبرز:1,اهم:1,أهم:1,ملخص:1,لخص:1,قولي:1,وريني:1,اعرض:1,عايز:1,مصر:1,مصري:1,الاخبار:1,اخبار:1,أخبار:1,جديد:1,عاجل:1,دلوقتي:1};
const JUNKT=/©|حقوق محفوظة|جميع الحقوق|Powered by|اتصل بنا|من نحن|سياسة الخصوصية|شروط الاستخدام|الموقع الرسمي/;
const SKIPPATH=/\/(columns?|opinion|opinions|articles?|blogs?|editors?|writers?|home\/index|rss|search|tag|category|section|about|contact|privacy)(\/|$)/i;
// صفحات الأقسام مش أخبار: لازم عنوان خبر حقيقي مش اسم قسم أو اسم الموقع.
const SECTITLE=/^(جميع الأخبار|كل الأخبار|آخر الأخبار|اهم الاخبار|أهم الأخبار|الرئيسية|أخبار مصر|اخبار مصر|مصر|فن|رياضة|اقتصاد|سياسة|حوادث|مقالات|فيديو|صور|بوابة [^\s]{2,20}|[^\s]{2,20}\.(com|net|org|news))(\s*[-–—|·]\s*.{0,30})?$/;
const SECPATH=/\/(allnews|all-news|latest|latest-news|news|egypt|sections?|category|tags?|search|rss|archive)(\/|$)/i;
// صفحة رئيسية مش خبر: لو المسار فاضي يبقى ده موقع مش مقال
const HOMEURL=u=>{try{return new URL(u).pathname.replace(/\/+$/,"")===""}catch(e){return true}};
const NAVT=/^(الرئيسية|أهم الأخبار|اهم الاخبار|الأخبار|اخبار|رياضة|فن|فنون|اقتصاد|سياسة|حوادث|مجتمع|تكنولوجيا|فيديو|صور|مقالات|ألبومات الصور|الأكثر قراءة|الاكثر قراءة|خدمات|اتصل بنا|من نحن|سياسة الخصوصية|شروط الاستخدام|جميع الحقوق محفوظة|سياسة النشر|حقوق النشر|المزيد|توك شو)$/;
function cleanT(t){return String(t||"").replace(/^Image \d+:\s*/,"").replace(/\s+/g," ").trim()}
function slugT(u){try{const p=new URL(u).pathname.split("/").filter(Boolean);for(let i=p.length-1;i>=0;i--){const g=p[i];if(!/%[0-9A-F]{2}/i.test(g))continue;const d=decodeURIComponent(g).replace(/[-_+]+/g," ").replace(/\s+/g," ").trim();if(/[\u0621-\u064A]/.test(d)&&d.length>=25&&d.split(" ").length>=4)return d}}catch(e){}return ""}
const SITETAIL=/(اليوم السابع|برلماني|الشروق|بوابة الشروق|مصراوي|المصري اليوم|القاهرة 24|كايرو 24|صدى البلد|فيتو|الوطن|الدولة اليوم|بوابة الدولة الاخبارية|أخبار اليوم|اخبار اليوم)/;
function pageTitle(raw,src){const m=String(raw||"").match(/^Title:\s*(.+)$/m);if(!m)return "";
 let t=m[1].replace(/\s+/g," ").trim();
 t=t.replace(/\s*[|\u2013\u2014-]\s*[^|\u2013\u2014-]{0,40}$/,"").trim();
 if(t.length<20||!/[\u0621-\u064A]/.test(t))return "";
 return t}
function tidyT(t){t=String(t||"").replace(/\s+/g," ").trim();
 if(/\s\d{1,2}$/.test(t)&&t.length>45)t=t.replace(/\s\d{1,2}$/,"");
 if(t.length>=66){const c=t.slice(0,Math.max(40,t.lastIndexOf(" ",64)));t=c.replace(/[\s،:.-]+$/,"")+"…"}
 t=t.replace(/\s+(و|ال|ب|ل|ك|ف|من|في|عن|على|إلى|الى|مع|بين|بعد|قبل|خلال|حتى|ضد|عبر|حول|أن|ان|إن|الذي|التي|أي|اي)$/,"").trim();
 if(/[\u0621-\u064A]$/.test(t)&&/\s[\u0621-\u064A]$/.test(t))t=t.replace(/\s[\u0621-\u064A]$/,"");
 return t}
function mdItems(md){const out=[];let m;
 const re1=/\[!\[Image \d+: ([^\]]{8,300})\]\(([^)\s]+)\)\]\((https?:\/\/[^)\s'"]+)\)/g;
 while((m=re1.exec(md)))out.push({t:m[1],u:m[3]});
 const re2=/\[([^\[\]]{8,300})\]\((https?:\/\/[^)\s'"]+)\)/g;
 while((m=re2.exec(md))){const u=m[2];if(/\.(jpg|jpeg|png|gif|webp|svg|mp4|avif|ico|css|js|jfif|bmp|tiff)(\?|$)/i.test(u)||/\/media\//.test(u))continue;if(/^https?:/.test(m[1]))continue;out.push({t:m[1],u:u})}
 return out}
async function scanOutlets(q,d){
 const toks=qTokens(q);const norm=toks.map(normAr);
 const done=await Promise.all(NEWS_SRC.map(function(s){return jina(s.u,22000).then(function(md){return {s:s,md:md}}).catch(function(){return {s:s,md:""}})}));
 let scanned=0;const ok=[],bad=[],items=[];
 done.forEach(function(r,idx){
  if(!r.md||r.md.length<2000){bad.push(r.s.n);return}
  const host=hostOf(r.s.u);if(!isEgHost(host)){bad.push(r.s.n);return}
  ok.push(r.s.n);
  const list=mdItems(r.md).filter(function(it){const h=hostOf(it.u);return !!h&&isEgHost(h)&&(h===host||h.endsWith("."+host))});
  scanned+=list.length;let pos=0;
  for(const it of list){
   if(/this\.src/i.test(it.u))continue;
   if(SKIPPATH.test(hostOf(it.u)+new URL(it.u).pathname))continue;
   if(HOMEURL(it.u)||SECPATH.test(new URL(it.u).pathname))continue;
   const t=tidyT(slugT(it.u)||cleanT(it.t));
   if(t.length<25||t.split(" ").length<5||NAVT.test(t)||JUNKT.test(t)||SECTITLE.test(t))continue;
   let sc=hitsIn(t,norm);
   items.push({t:t,u:it.u,src:r.s.n,host:host,n:sc,order:idx,pos:pos++,date:findDate(it.u)||""});
   if(pos>=30)break;
  }});
 const note="فحصت "+scanned+" عنوان في "+ok.length+" موقع مصري ("+ok.join("، ")+")"+(bad.length?"؛ مش راضي يفتح: "+bad.join("، "):"")+".";
 return {toks:toks,ok:ok,bad:bad,scanned:scanned,items:items,note:note}}
function storyTokens(t){return normAr(t).split(/[^\u0621-\u064A0-9]+/).filter(function(w){return w.length>3&&!STOPW[w]})}
function groupStories(items){
 const groups=[];
 for(const it of items){
  const k=storyTokens(it.t);it.k=k;
  let g=null;
  for(const gg of groups){let c=0;for(const w of k)if(gg.k.indexOf(w)>=0)c++;if(c>=2){g=gg;break}}
  if(g){g.items.push(it);if(g.sources.indexOf(it.src)<0)g.sources.push(it.src);continue}
  groups.push({k:k,items:[it],sources:[it.src]});
 }
 return groups}
const EGREL=/(السيسي|السيسى|الرئيس|الحكومة|مجلس|الوزراء|مدبولي|مدبولى|البرلمان|الشيوخ|النواب|وزير|وزارة|مصر|المصري|الجيش|الشرطة|الداخلية|الاقتصاد|الجنيه|الدولار|البنك المركزي|التعليم|الصحة|التموين|الأرصاد|الاسكان|الإسكان|الجيزة|القاهرة|الإسكندرية|النيابة|قانون|قرار)/;
function todayIso(){try{return new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"})}catch(e){return ""}}
// صفحات الأقسام كمدخل: قسم «اقتصاد» في موقع كبير بيديني مرشحين، والقبول لسه مشروط
// إن عنوان الخبر نفسه يخص الموضوع.
const SEC_OUTLETS=["https://www.youm7.com/","https://www.elbalad.news/"];
async function fromSections(topicNorm,d){
 const found=[];
 const homes=await Promise.all(SEC_OUTLETS.map(function(u){return jina(u,7000).catch(function(){return ""})}));
 const secUrls=[];
 homes.forEach(function(md){
  if(!md||md.length<2000)return;
  const list=mdItems(md);
  for(const it of list){
   if(!hitsIn(it.t,topicNorm))continue;
   if(SECTITLE.test(it.t)===false&&!/قسم|أخبار|اقتصاد|رياضة|سياسة/.test(it.t))continue;
   secUrls.push(it.u);break;
  }
 });
 if(!secUrls.length)return found;
 const secs=await Promise.all(secUrls.slice(0,1).map(function(u){return jina(u,7000).catch(function(){return ""})}));
 secs.forEach(function(md){
  if(!md||md.length<2000)return;
  let n=0;
  for(const it of mdItems(md)){
   if(n>=6)break;
   const h=hostOf(it.u);if(!isEgHost(h))continue;
   if(HOMEURL(it.u)||SECPATH.test(new URL(it.u).pathname))continue;
   const t=tidyT(slugT(it.u)||cleanT(it.t));
   if(t.length<25||NAVT.test(t)||SECTITLE.test(t))continue;
   // القسم نفسه هو فلتر الموضوع (قسم اقتصاد = أخبار اقتصاد)، فمش بنشترط كلمة الموضوع
   // في كل عنوان جواه — الاشتراط ده بيفضل على نتايج البحث بس.
   found.push({t:t,u:it.u,src:h,host:h,n:1,order:50,pos:n++,sec:1,date:findDate(it.u)||""});
  }
 });
 try{console.log("[news] من صفحات الأقسام: "+found.length)}catch(e){}
 return found;
}
async function newsContext(q,d){
 const toks=qTokens(q);
 const topic=toks.filter(function(w){return !GENW[w]});
 const topicNorm=topic.map(normAr);
 const generic=topic.length===0;
 let items=[],scanNote="";
 if(generic){
  const scan=await scanOutlets(q,d);
  items=scan.items;scanNote=scan.note;
 }else{
  // (١) بحث سريع: عنوان النتيجة هو عنوان الخبر، فبنفلتر على طول
  d&&setA(d,"بدور على الأخبار... 🔎");
  // البحث وصفحات الأقسام بيشتغلوا مع بعض بدل ما يبقوا ورا بعض
  const both=await Promise.all([
   webSearch(q,"w").catch(function(e){tFail("ddg",e);return []}),
   fromSections(topicNorm,d).catch(function(){return []})
  ]);
  const res=both[0]||[], secItems=both[1]||[];
  const seen={};
  (res||[]).forEach(function(r,i){
   const h=hostOf(r.u);if(!isEgHost(h)||!hostOk(h)||seen[r.u]||HOMEURL(r.u))return;seen[r.u]=1;
   const t=tidyT(cleanT(r.t));if(!t||SECTITLE.test(t))return;
   const nn=hitsIn(t,topicNorm);
   if(!nn)return;
   items.push({t:t,u:r.u,src:r.s||h,host:h,n:nn,order:i,pos:i,date:findDate(r.u)||findDate(r.s)||""});
  });
  // (٢) صفحات الأقسام كمدخل لو البحث ماجابش كفاية
  if(items.length<2)items=items.concat(secItems);
  scanNote="فحصت نتايج البحث وصفحات الأقسام ("+items.length+" مرشح).";
  if(!items.length)return null;
 }
 if(!items.length)return null;
 const scan={toks:toks,note:scanNote};
 const groups=groupStories(items);
 const today=todayIso();
 const scored=groups.map(function(g){
  const dates=g.items.map(function(x){return x.date}).filter(Boolean).sort().reverse();
  const date=dates[0]||"";
  const best=g.items.slice().sort(function(a,b){return (b.n-a.n)||(a.order-b.order)||(a.pos-b.pos)})[0];
  const rel=EGREL.test(best.t)?1:0;
  const cover=g.sources.length;
  return {g:g,date:date,fresh:(date&&date===today)?1:0,cover:cover,rel:rel,score:(cover>1?3:0)+rel+((date&&date===today)?1:0),best:best,order:Math.min.apply(null,g.items.map(function(x){return x.order}))};
 });
 scored.sort(function(a,b){return generic?((b.score-a.score)||(a.order-b.order)||(a.best.pos-b.best.pos)):((b.best.n-a.best.n)||(b.score-a.score)||(a.order-b.order))});
 let picks=[];const perHost={};
 for(const sc of scored){
  if(picks.length>=3)break;
  const h=sc.best.host;if((perHost[h]||0)>=(generic?1:2))continue;
  perHost[h]=(perHost[h]||0)+1;
  picks.push({t:sc.best.t,u:sc.best.u,src:sc.best.src,date:sc.date,sec:sc.best.sec?1:0,others:sc.g.sources.filter(function(x){return x!==sc.best.src}).slice(0,2)});
 }
 if(!picks.length)return null;
 d&&setA(d,"بفتح "+picks.length+" خبر من المواقع المصرية... 📖");
 const pages=await Promise.all(picks.map(function(p){return jina(p.u,15000).catch(function(){return ""})}));
 const live=[];
 picks.forEach(function(p,i){if(HOMEURL(p.u))return;const raw=String(pages[i]||"");if(raw.length<400)return;
  if(/^\s*\{/.test(raw)&&/error/i.test(raw.slice(0,300)))return;
  const ft=pageTitle(raw,p.src);
  if(ft&&SECTITLE.test(ft)){try{console.log("[news] drop (صفحة قسم): "+ft)}catch(e){}return}
  if(!ft&&SECTITLE.test(p.t)){try{console.log("[news] drop (عنوان قسم): "+p.t)}catch(e){}return}
  // المطابقة على عنوان الخبر نفسه، مش على نص الصفحة: قوايم المواقع فيها أسماء كل الأقسام
  // (اقتصاد، رياضة...) فكان أي خبر رياضة بيعدّي كأنه خبر اقتصادي.
  const tn=hitsIn((ft||"")+" "+p.t,topicNorm);
  if(topicNorm.length&&tn===0&&!p.sec){try{console.log("[news] drop (مش عن الموضوع): "+p.t.slice(0,50))}catch(e){}return}
  const dt=findDate(raw)||p.date||"";p.date=dt;p.age=ageDays(dt);
  if(ft)p.t=ft;
  live.push(p)});
 picks=live;
 if(!picks.length)return null;
 const recent7=picks.filter(function(p){return p.age!==null&&p.age<=7});
 const oldOnly=!recent7.length;
 if(!oldOnly)picks=recent7;
 // العنوان مايتكتبش من نص السؤال — كل خبر بيحمل عنوانه، والعنوان هنا وصف للنتيجة بس.
 const newestIso=picks.map(function(p){return p.date||""}).filter(Boolean).sort().pop()||"";
 const __n=new Date();const isoToday=__n.getFullYear()+"-"+String(__n.getMonth()+1).padStart(2,"0")+"-"+String(__n.getDate()).padStart(2,"0");
 const anyToday=picks.some(function(p){return p.date===isoToday});
 const head=oldOnly?("مفيش خبر جديد عن الموضوع ده النهارده — أحدث حاجة لقيتها بتاريخ "+((picks[0]&&picks[0].date)||"مش معروف")):(anyToday?(generic?("أبرز أخبار مصر النهارده — "+todayAr()):("أبرز الأخبار النهارده — "+todayAr())):("أحدث الأخبار اللي لقيتها"+(generic?" في المواقع المصرية":"")+" — آخرها بتاريخ "+(newestIso||"مش معروف")+"، مفيش حاجة أحدث من كده النهارده"));
 let digest=head;
 picks.forEach(function(p,i){
  digest+="\n\n• "+p.t;
  digest+="\n     المصدر: "+p.src+(p.date?" · "+p.date:"")+(p.others&&p.others.length?" · ونفس الخبر عند: "+p.others.join("، "):"");
 });
 const res=picks.map(function(p){return {t:p.t,u:p.u,s:p.src,date:p.date||"",body:""}});
 return {digest:digest,res:res,stories:picks,scan:scan,note:scan.note,today:todayAr(),generic:generic}}
let newsInfo=null;
// موضوعات المتابعة جوه التطبيق. السؤال عنها بيتجاوب من ملف المتابعة الأول، قبل أي بحث في النت.
const WATCH_TOPICS=[{id:"beit-elwatan",label:"بيت الوطن — التجمع الثالث وحرف G",re:/بيت\s*الوطن|التجمع|الحي\s*الثالث/i}];
async function watchFirst(q){
 for(const w of WATCH_TOPICS){
  if(!w.re.test(q||""))continue;
  try{
   const r=await fetch("data/watch-"+w.id+".json?ts="+Date.now(),{cache:"no-store"});if(!r.ok)continue;
   const j=await r.json();const items=(j.items||[]).slice(0,5);if(!items.length)continue;
   const upd=String(j.updatedAt||"").slice(0,16).replace("T"," ");
   let digest="📌 متابعة "+w.label+" — آخر خبر جديد: "+upd;
   const res=[];
   items.forEach(function(x){
    digest+="\n\n• "+x.t+"\n     المصدر: "+(x.src||"")+(x.date?" · "+x.date:"")+((x.also&&x.also.length)?" · ونفس الخبر عند: "+x.also.map(function(a){return a.src}).join("، "):"");
    res.push({t:x.t,u:x.u,s:x.src,date:x.date||""});
   });
   digest+="\n\nدي الأخبار اللي متابعها، كل واحدة بمصدرها وتاريخها.";
   return {digest:digest,res:res,stories:items,scan:null,note:"من ملف المتابعة جوه التطبيق ("+(j.totalCount||items.length)+" خبر).",today:todayAr(),generic:false,fromWatch:true};
  }catch(e){}
 }
 return null;
}
// ---------- send

function detectIntent(t,img,doc){t=(t||"").trim();
 if(!img&&!doc&&t.length<60&&/^(احجز|احجزي|اشتري|اشترى|ابعت|كلم|اتصل|ادفع|احول|حول|روح|تعالى|تعالي|حجز|اطلب)(لي|لى|لّي)?(\s|$)/.test(t)&&!/https?:\/\//.test(t))return "chat";
 if(/^(اعرضها|ورينيها|وريني الصورة|اعرض الصورة|ارسمها|ارسمه|اعملها)\s*(تاني|تانى|مرة تانية|ثاني)?$/.test(t)){const c=cur();for(let i=c.m.length-1;i>=0;i--){const m=c.m[i];if(m.media&&m.prompt){lastPicPrompt=m.prompt;return "pic"}}}
 if(img)return /(حرك|تحريك|animate|فيديو)/i.test(t)?"vid":"chat";
 if(/^\s*(فيديو|فيديوهات|مقطع|ريل|كليب)\b/.test(t)||(/فيديو|فيديوهات|مقطع|ريل|كليب|animate|animation|video/i.test(t)&&/(اعمل|اعملي|اعملى|اعملّي|تعمل|تعملي|عايز|عاوز|محتاج|هات|انتج|أنتج|اصنع|اطلع|حرك|حرّك|حول|حوّل|للصورة|للصوره|للصور)/i.test(t)))return "vid";
 if(/(^|\s)(ارسم|ارسمي|ارسملي|ارسملى|صمم|صممي|صمملي)(\s|$)/.test(t)||/(اعمل|اعملي|اعملى|ولد|ولّد|عايز|عاوز|محتاج|هات|انتج|أنتج|اصنع|اطلع).{0,25}(صورة|صوره|صور|لوجو|شعار|بوستر|رسمة|رسمه|انفوجراف)/.test(t)||/generate (an? )?(image|picture|logo|photo)|(^|\s)draw /i.test(t))return "pic";
 if(/(اعمل|اعملي|اعملى|اعملّي|عايز|عاوز|محتاج|هات).{0,14}(كرتون|كرتوني|انيميشن|أنيميشن|رسوم متحركة).{0,50}(بيتمشي|بيمشي|بيجري|بيلعب|بياكل|بيرقص|بيتحرك|بيسوق|بيضحك|بيتكلم|بيطير|بيسبح)/.test(t))return "vid";
 if(/(اعمل|اعملي|اعملى|ولد|ولّد|عايز|عاوز|محتاج|هات|انتج|أنتج|اصنع|حرك).{0,25}(فيديو|فيديوهات|ريل|مقطع|كليب)|generate (a )?video|make (a )?video/i.test(t))return "vid";
 if(doc&&!t)return "sum";
 if(/^(ترجم|ترجمة|ترجملي|translate)/i.test(t))return "tr";
 if(/^(لخص|لخّص|تلخيص|لخصلي|summarize)/i.test(t))return "sum";
 if(/(ملخص تنفيذي|تقرير (تفصيلي )?(للاجتماع|اجتماع|الاجتماع)|محضر (اجتماع|الاجتماع)|meeting (minutes|report))/i.test(t)||(t.length>1200&&/اجتماع/.test(t)))return "meet";
 if(/(خطة|جدول|رتبلي|رتب لي|نظملي|نظم لي).{0,20}(يوم|اسبوع|أسبوع|مهام|مذاكرة|شغل)/.test(t))return "plan";
 if(/(خطة|بلان|جدول|برنامج|رتبلي|رتب لي|نظملي|نظم لي)/.test(t)&&/(يوم|أيام|ايام|اسبوع|أسبوع|أسبوعين|اسبوعين|أسابيع|اسابيع|شهر|شهرين|ساعة|ساعات|مهام|مذاكرة|شغل|مراجعة)/.test(t))return "plan";
 if(/(اكتب|اكتبلي|اكتبلى|صيغ|صيغلي|صياغة|جهزلي).{0,20}(رسالة|رساله|ايميل|إيميل|واتساب|بوست|كابشن)/.test(t))return "msg";
 if(/(كود|برمجة|برمج|سكريبت|دالة|python|javascript|html|css|sql|react|bug|stack ?trace|function)/i.test(t))return "code";
 if(/(اشرح|اشرحلي|اشرحلى|شرحلي|فهمني|مذاكرة|ذاكر|حل (لي |لى )?(المسألة|مسألة|المسأله|السؤال)|اسئلة تدريب|أسئلة تدريب)/.test(t))return "study";
 if(isNews(t))return "web";
 if(/(مواعيد|ساعات (العمل|الفتح)|فاتح|مفتوح|مقفول|سعر (التذكرة|التذاكر)|تذاكر|تذكرة|رقم تليفون|عنوان)/.test(t)||/(معلومات عن|عايز اعرف عن|عايز أعرف عن|اعرف عن|ايه هو|إيه هو|ايه هي|إيه هي)/.test(t)&&t.length<120||NEEDWEB.test(t)||/(ابحث|دور على|دورلي|سيرش|جوجل|google|search|ويكيبيديا|مين هو|مين هي|عدد سكان|امتى|مين كسب|مين فاز)/i.test(t))return "web";
 if(t.length>70&&/(حلل|تحليل|قارن|مقارنة|استراتيجية|خطوة بخطوة|اثبت|ادرس|فرق بين|الأفضل|الافضل|اتخذ قرار|هل الأفضل)/.test(t))return "deep";
 return "chat"}
let lastPicPrompt=null;
function isSexual(t){t=String(t||"").toLowerCase();
 return /(سكس|بورن|porn|إباحي|اباحي|عريان|عريانه|عريانة|عارية|من غير هدوم|بدون ملابس|nude|naked|nsfw|xxx)/i.test(t)||/(صور|فيديو|صورة|فلم|مقطع).{0,20}(جنس|سكس|عريان|عارية)/.test(t);}
const SEXUAL_REFUSE="مش هعمل صور أو فيديوهات جنسية صريحة، وده خط أحمر عندي. لو عايز حاجة تانية في الصور أو الفيديو، قولي وأنا جاهز.";
async function send(text,imgData,opts){
 window.__t0s=Date.now();
 if(busy)return;opts=opts||{};text=(text||"").trim();if(!text&&!imgData&&!pendingDoc)return;
 if(isSexual(text)){const c0=cur();if(!c0.m.length)c0.t=text.slice(0,40);c0.m.push({r:"user",c:text});c0.m.push({r:"assistant",c:SEXUAL_REFUSE});render();save();return}
 mode=opts.mode||detectIntent(text,imgData,pendingDoc);if(mode!=="chat")hint("فهمت إنك عايز: "+MODES[mode].n);
 const c=cur();busy=true;setBusy(true);ctl=new AbortController();
 if(c.m.length===0)c.t=(text||pendingDoc&&pendingDoc.name||"صورة").slice(0,40);
 if(mode==="pic"&&!imgData){c.m.push({r:"user",c:text});render();const pp=(/^(اعرضها|ورينيها|وريني الصورة|اعرض الصورة|ارسمها|ارسمه|اعملها)/.test(text)&&lastPicPrompt)?lastPicPrompt:text;return genImage(pp,c)}
 if(mode==="vid"){c.m.push({r:"user",c:text,img:imgData&&imgData.thumb});render();const v=pendingVid;pendingVid=null;return genVideo(text,imgData&&imgData.full,c)}
 let model_text=text,show=text;
 let hadDoc=!!pendingDoc,calcUsed=null;
 if(pendingDoc){const __docTxt=String(pendingDoc.text||""),__ocr=/\(OCR/.test(pendingDoc.name);model_text=(text||"لخّص الملف ده وطلّع أهم النقاط")+"\n\n--- محتوى الملف ("+pendingDoc.name+") ---\n"+pendingDoc.text+(__ocr?"\n\n--- ملاحظة إلزامية: النص ده مستخرج بالـOCR من صورة، وأرقامه غير مؤكدة. لو هتذكر أي رقم أو تاريخ منه، اكتبه زي ما هو وقل إنه غير مؤكد، ولو الرقم مش واضح قول «الرقم مش واضح في المستند». ممنوع تقدّم رقم من المستند على إنه مؤكد. ---":"");const __h=__ocr?null:sumHint(__docTxt,text);if(__h)model_text+="\n\n--- حساب آلي من التطبيق (استخدم الرقم ده زي ما هو، متجمعهاش بنفسك) ---\nالمبالغ الظاهرة في الملف: "+__h.list.join("، ")+". مجموعها = "+__h.sum+".";show="📎 "+pendingDoc.name+"\n"+(text||"لخّص الملف ده");pendingDoc=null;hint("")}
 if(!hadDoc&&!imgData&&mode==="plan"){try{const pa=_amounts(text);const hrs=/ساع|ساعة|يوم كامل|شغل كامل/.test(text);let pn="--- ملاحظات إلزامية من التطبيق على الخطة ---";let any=false;if(pa.length){pn+="\n- الأرقام اللي المستخدم ذكرها: "+pa.join("، ")+" جنيه. استخدمها زي ما هي جوه الخطة (وزّعها على الأيام لو طلب توزيع)، وممنوع تغيّر رقم أو تخترع رقم جديد.";any=true}if(!hrs){pn+="\n- المستخدم ماذكرش عدد ساعات في اليوم، فخلي كل يوم من ساعتين لتلاتة ساعات بالظبط، وماتكتبش ٨ ساعات.";any=true}if(any)model_text=(model_text||"")+"\n\n"+pn}catch(e){}}
 if(!hadDoc&&!imgData){calcUsed=calcAsk(text);if(calcUsed)model_text=(model_text||"")+"\n\n--- حساب آلي من التطبيق (أرقام مؤكدة، استخدمها زي ما هي ومتعيدش الحساب بنفسك، واذكر خطوات الحساب في سطرين على الأكثر) ---\n"+calcUsed.txt}
 if(imgData&&imgData.facts){const F=imgData.facts;model_text=(model_text||"اوصفلي الصورة دي")+"\n\n--- معلومات محسوبة من التطبيق عن الصورة (استخدمها زي ما هي ومتخمنش لونها) ---\nالأبعاد: "+F.w+"×"+F.h+". متوسط اللون: "+F.name+" (RGB "+F.rgb.join(", ")+"). "+(F.uniform?"الصورة شبه موحّدة — مفيش تفاصيل أو عناصر واضحة فيها، ولونها "+F.name+" وممنوع تقول لون تاني.":"فيها تفاصيل.")}
 const um={r:"user",c:model_text||"اوصفلي الصورة دي",show:show||"اوصفلي الصورة دي",img:imgData?imgData.thumb:undefined};
 if(!opts.regen){c.m.push(um)}render();
 const d=bubble("a","...");let sources=null,linkSrc=null;
 try{
  let msgs=[{role:"system",content:sysPrompt(MODES[mode].p||BASE)},...c.m.slice(-12).map(m=>m.media?({role:"system",content:"ملاحظة داخلية للسياق فقط، ممنوع تكررها أو تذكرها: المستخدم شاف "+(m.media.type==="video"?"فيديو":"صورة")+" اتعملت عن: "+(m.prompt||m.vprompt||String(m.c).replace(/^\[[^\]]*\]\s*/,""))}):({role:m.r,content:m.c}))];
  let lastUser=msgs[msgs.length-1];
  if(imgData){lastUser.content=[{type:"text",text:text||"اوصف الصورة دي بشكل عام في سطرين أو تلاتة: نوع الشاشة أو المشهد وإيه فكرته. ماتحاولش تنقل أي نص مكتوب جواها، وماتخمّنش اسم تطبيق."},{type:"image_url",image_url:{url:imgData.full}}]}
  else{
   const uq=(text||"").trim();
   const BOOKRE=/(^|[\s،.:؛!؟])(احجز|أحجز|تحجز|نحجز|اشتري|أشتري|تشتري|اشترى|ادفع|أدفع|تدفع|حول|أحول|تحول|بوك)(لي|لى|لّي|ه|ها|\s|$)/;
   const HOWTO=/(ازاي|إزاي|كيف|طريقة|اعمل ايه|أعمل إيه)/;
   if(BOOKRE.test(uq)&&!HOWTO.test(uq)){const bm="أنا مش بقدر أحجز ولا أدفع حاجة بنفسي — مفيش عندي وسيلة دفع أو حجز. اللي أقدر أعمله إني أدورلك على الخيارات والأسعار والمواعيد، وتنت تحجز وتدفع من الموقع أو التطبيق بنفسك. تحب أدورلك؟";setA(d,bm);c.m.push({r:"assistant",c:bm});save();return}
   // read links the user pasted
   const urls=(uq.match(/https?:\/\/[^\s]+/g)||[]).slice(0,2);
   if(urls.length){setA(d,"بقرا اللينك... 📖");let add="";for(const u of urls){try{const md=String(await jina(u,15000));add+="\n\n--- محتوى "+u+" ---\n"+md.slice(0,9000);if(!linkSrc)linkSrc={u:u,host:hostOf(u)||u,date:findDate(md)}}catch(e){add+="\n\n(معرفتش أفتح "+u+")"}}
    if(!linkSrc){const lm="مقدرتش أفتح اللينك ده — ممكن يكون مش موجود أو الموقع بيرفض القراءة. ابعت لينك تاني، أو الصق نص الخبر هنا وأنا ألخصه.";setA(d,lm);c.m.push({r:"assistant",c:lm});save();return}
    lastUser.content+=add+"\n\n(المطلوب منك: لخّص من محتوى الصفحة اللي فوق بس. ممنوع تضيف أسباب أو تفاصيل أو نتايج مش مكتوبة فيها، ولو حاجة مهمة مش موجودة فيها قول إنها مش مذكورة في الخبر.)"}
   else if(mode==="web"&&uq&&!opts.noWeb&&!cur().priv){
    const isN=isNews(uq);newsInfo=null;
    const rc=isN?((await watchFirst(uq,d))||await newsContext(uq,d)):await researchContext(uq,d);
    if(rc&&isN&&rc.digest){window.__ms=Date.now()-(window.__t0s||Date.now());
     try{console.log("[news] "+rc.note)}catch(e){}
     const dg=rc.digest;setA(d,dg);
     const sb=document.createElement("div");sb.className="src";
     sb.innerHTML="المصادر: "+rc.res.map(function(r,i){return "["+(i+1)+"] <a href=\""+esc(r.u)+"\" target=\"_blank\" rel=\"noopener\">"+esc(hostOf(r.u)||r.s)+"</a>"+(r.date?" — "+esc(r.date):"")}).join(" · ");
     d.appendChild(sb);
     const full=dg+"\n\nالمصادر:\n"+rc.res.map(function(r,i){return "["+(i+1)+"] "+(hostOf(r.u)||r.s)+(r.date?" — "+r.date:"")+"\n"+r.u}).join("\n");
     acts(d,full,true);c.m.push({r:"assistant",c:full});save();if(S.voice==="1")speak(dg);return;
    }
    if(rc){sources=rc.res;if(isN)newsInfo=rc;lastUser.content=rc.ctx+"\n\nسؤال المستخدم: "+uq}
    else if(isN){window.__ms=Date.now()-(window.__t0s||Date.now());const msg="دورت في المواقع المصرية النهارده ("+todayAr()+") وملقتش خبر عن «"+uq+"». مش هجاوب من معرفتي القديمة ومش هقدّم خبر قديم كأنه حصل النهارده. لو عندك لينك للخبر ابعتهولي وأنا أقراه.";
     setA(d,msg);c.m.push({r:"assistant",c:msg});save();return}
    else{setA(d,"معرفتش أوصل لنتايج بحث دلوقتي. هجاوب من معلوماتي وقد تكون قديمة.")}
   }
   else if(mode==="meet"&&lastUser.content.length>14000){lastUser.content=await mapReduce(lastUser.content,d)}
  }
  if(newsInfo)msgs=[{role:"system",content:sysPrompt(MODES.web.p)},{role:"user",content:lastUser.content}];
  const out=await askRetry(msgs,t=>setA(d,t),{vision:!!imgData,signal:ctl.signal});
  let outF=out;const LAT=/(^|[^A-Za-z])([A-Za-z]{3,})(?![A-Za-z])/g;const okL=/^(iphone|ios|whatsapp|facebook|instagram|tiktok|youtube|google|wifi|app|gmail|excel|word|pdf|ok|http|https|www|com|api|usb|gps|ai|chatgpt|claude|pocketpal|aiko|rambo|safari|apple|android|windows)$/i;
  const stripped=out.replace(/```[\s\S]*?```/g,'').replace(/`[^`]*`/g,'').replace(/https?:\/\S+/g,'');const bad=[...stripped.matchAll(LAT)].map(x=>x[2]).filter(w=>!okL.test(w));
  const ALIENRE=/[\u0400-\u04FF\u0370-\u03FF\u3000-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF\u0900-\u097F]/;const alien=ALIENRE.test(stripped);
  if(bad.length&&/[\u0600-\u06FF]/.test(text||'')&&!/[A-Za-z]{3,}/.test(text||'')&&['chat','deep','web','plan','msg','study','sum'].includes(mode)&&!ctl.signal.aborted){hint('بصحّح اللغة...');try{outF=await askRetry([{role:'system',content:sysPrompt(BASE)},{role:'user',content:'أعد كتابة النص التالي بعامية مصرية سليمة بحروف عربية فقط، احذف أي كلمة أجنبية أو غريبة وسط الكلام، وصحح الإملاء، من غير ما تغير المعنى أو المعلومات. اكتب النص المصحح فقط:\n\n'+out}],t=>setA(d,t),{signal:ctl.signal,temp:0.2})}catch(e){outF=out}}
  let outN=String(outF||"").trim();
  try{const arN=(outN.match(/[\u0600-\u06FF]/g)||[]).length;const alN=(outN.match(/[\u0400-\u04FF\u0370-\u03FF\u3000-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF\u0900-\u097F]/g)||[]).length;
   if(alN&&arN>alN*8){outN=outN.replace(/[\u0400-\u04FF\u0370-\u03FF\u3000-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF\u0900-\u097F]+[\u0600-\u06FF]{0,2}/g,'').replace(/\s{2,}/g,' ').replace(/\s+([.،؟!])/g,'$1').trim()}}catch(e){}
  const HEDGE=/^(لو\s*سمعت[^\n.]{0,160}[.،:\n]?\s*|مفيش\s*معلومات\s*كافية[^\n.]{0,160}[.،:\n]?\s*|معنديش\s*معلومات[^\n.]{0,160}[.،:\n]?\s*)/i;
  let g=0;while(HEDGE.test(outN)&&g++<3)outN=outN.replace(HEDGE,"").trim();
  if(!outN)outN=String(outF||"").trim();
  const ASKTXT=/(نص|مكتوب|مكتوبة|اقرا|أقرا|قراية|قراءة|أرقام|ارقام|رقم|فاتورة|فاتوره|لخص|تلخيص|تفريغ|سكرين|شاشة|شاشه|كود|text|screenshot)/i;
  const txtWanted=ASKTXT.test(String(text||""))||ASKTXT.test(String(show||""));
  const flatPic=!!(imgData&&imgData.facts&&imgData.facts.uniform);
  const quotedTxt=/[«"“][^»"”]{2,}[»"”]/.test(outN);
  if(imgData&&outN&&txtWanted&&!flatPic&&!quotedTxt){outN=outN+"\n\n(مش قادر أقرا النص اللي في الصورة بدقة، فمش هحاول أنقله — راجع الصورة بنفسك لو النص أو الأرقام مهمة.)"}
  if(window.__weak){outN=outN+"\n\n(ملحوظة: الموديل الأقوى مش متاح دلوقتي — الحصة المجانية ضربت سقف — فالجواب ده من موديل أصغر وممكن يكون أقل تفصيل.)";window.__weak=0}
  if(newsInfo){
   const nw=newsInfo.newest;
   if(nw&&nw.age!==null){const pre=nw.age>3?("أحدث حاجة لقيتها بتاريخ "+nw.date+" — مفيش حاجة أحدث من كده النهارده.\n\n"):("أحدث مصدر لقيته بتاريخ "+nw.date+".\n\n");if(outN.indexOf("أحدث")!==0)outN=pre+outN}
   else if(newsInfo.res&&newsInfo.res.length){outN="الصفحات اللي فتحتها مش مكتوب فيها تاريخ نشر واضح، فالخبر ده محتاج تتأكد منه.\n\n"+outN}
  }
  outF=outN;
  if(mode==="plan"&&!ctl.signal.aborted){const need=wantDays(text);
   if(need>1&&planDays(outF)<need){
    hint("الخطة ناقصة أيام، بكمّلها...");
    const per=14;const parts=[];let failed=false;
    for(let s0=1;s0<=need;s0+=per){const e0=Math.min(need,s0+per-1);
     const prev=s0>1?("\n\nده الجزء اللي قبله، كمّل بعده من غير ما تعيد نفس المواضيع:\n"+parts[parts.length-1].slice(-1200)):"";
     const ahead=e0<need?"\n\nده جزء من خطة أطول ("+need+" يوم)، فوزّع المواضيع على الخطة كلها ومتخلصش كل حاجة في الجزء ده.":"";
     try{const r=await askRetry([{role:"system",content:sysPrompt(MODES.plan.p)},{role:"user",content:"اكتب جزء من خطة زمنية: من اليوم "+s0+" لحد اليوم "+e0+" بس (الخطة كلها "+need+" يوم). كل يوم لوحده في سطر بالشكل «اليوم N: ...» بنفس عدد الساعات اليومية اللي في الطلب، وممنوع تدمج يومين أو تسيب يوم ناقص، وممنوع أي مقدمة أو خاتمة أو كلام عن باقي الأيام."+ahead+prev+"\n\nالطلب الأصلي: "+text}],t=>setA(d,t),{signal:ctl.signal,temp:.4});
      parts.push(String(r||"").trim())}catch(er){failed=true;break}}
    const joined=parts.join("\n\n");
    if(!failed&&planDays(joined)>=need)outF=joined;
    else{if(planDays(joined)>planDays(outF))outF=joined;
     outF=outF+"\n\n(الخطة دي طلعت ناقصة: مطلوب "+need+" يوم وطلع "+planDays(outF)+" — اطلبها على أسبوعين لو تحب أدق.)"}}}
  if(sources){const cut=outF.search(/(^|\n)\s*(المصادر|مصادر)\s*[:：]/);if(cut>0)outF=outF.slice(0,cut).trim()}
  try{ // لو السؤال عن إجمالي/مجموع، بنحسب المبالغ الظاهرة في المستند إحنا ونقارن برقم الإجابة
   if(hadDoc&&!/ضريبة|ضريبه|٪|%|نسبة|نسبه|خصم|زيادة|زياده/.test(String(text||""))&&/إجمالي|اجمالي|مجموع|كام|احسب|حساب|الفلوس|المدفوع/.test(String(text||""))){
    const docTxt=String((lastUser&&lastUser.content)||"");
    const uniq=_amounts(docTxt);
    if(uniq.length>=2){
     const sum=uniq.reduce((a,b)=>a+b,0);
     const st=(outF.match(/(?:الإجمالي|اجمالي|المجموع|مجموع)[^\n0-9\u0660-\u0669]{0,25}([0-9\u0660-\u0669][0-9\u0660-\u0669٬,]{2,})/)||[])[1];
     const sv=st?_numA(st):null;
     if(sv!=null&&Math.abs(sv-sum)>0.5)outF+="\n\n⚠️ راجع الحساب: مجموع المبالغ الظاهرة في الملف ("+uniq.join(" + ")+") = "+_fmtA(sum,st)+"، مش "+st+".";
    }
   }
  }catch(e){}
  try{if(imgData&&imgData.facts&&imgData.facts.uniform){const __n=imgData.facts.name;if(COLOR_WORDS.test(outF)&&outF.indexOf(__n)<0){
   const mm=outF.match(COLOR_WORDS);const fem=!!(mm&&/(اء|ية|ة)$/.test(mm[0]));const target=fem?(FEMC[__n]||__n):__n;
   const fixed=outF.replace(COLOR_WORDS,target);
   if(fixed!==outF&&fixed.indexOf(__n)>=0){outF=fixed}else{outF+="\n\n(ملاحظة: لون الصورة فعلاً "+__n+" — ده محسوب من الصورة نفسها مش تخمين.)"}
  }}}catch(e){}
  outF=fixSums(outF);
  if(calcUsed){try{const m=outF.match(/(?:الإجمالي|اجمالي|المجموع|مجموع|الفرق|الفاضل|فاضل|الباقي|باقي)[^\n0-9\u0660-\u0669]{0,25}([0-9\u0660-\u0669][0-9\u0660-\u0669٬,]{2,})/);const got=m?_numA(m[1]):null;
   if(got!=null&&Math.abs(got-calcUsed.exp)>0.5)outF=outF+"\n\n⚠️ الحساب الصح: "+calcUsed.short+" = "+calcUsed.exp+"."}catch(e){}}
  let full=outF;
  setA(d,outF);
  if(linkSrc){const ls=document.createElement("div");ls.className="src";ls.textContent="المصدر: "+linkSrc.host+(linkSrc.date?" — "+linkSrc.date:"");d.appendChild(ls);full+="\n\nالمصدر: "+linkSrc.host+(linkSrc.date?" — "+linkSrc.date:"")}
  if(sources){const s=document.createElement("div");s.className="src";s.innerHTML="المصادر: "+sources.slice(0,4).map((r,i)=>`[${i+1}] <a href="${esc(r.u)}" target="_blank" rel="noopener">${esc(new URL(r.u).hostname.replace(/^www\./,""))}</a>`+(r.date?" — "+esc(r.date):"")).join(" · ");d.appendChild(s);full+="\n\nالمصادر:\n"+sources.slice(0,4).map((r,i)=>`[${i+1}] `+String(r.u||"").replace(/^https?:\/\/(www\.)?/,"").split("/")[0]+(r.date?" — "+r.date:"")).join("\n")}
  if(newsInfo&&newsInfo.scanNote){const sc=document.createElement("div");sc.className="src";sc.textContent=newsInfo.scanNote;d.appendChild(sc)}
  acts(d,full,true);c.m.push({r:"assistant",c:full});save();if(S.voice==="1")speak(outF);
 }catch(e){
  if(/stopped/.test(e.message)){d.innerHTML+="<br><span class='src'>(اتوقف)</span>"}
  else if(cur().priv){d.textContent="المحادثة دي فيها تسجيل صوتي خاص، فمش ببعت محتواها لمزوّد تالت. المزوّد الوحيد المسموح شغال عليه ضغط دلوقتي — افتح محادثة جديدة واسأل هناك.";d.style.borderColor="var(--err)";const nb=document.createElement("button");nb.className="chip";nb.textContent="➕ محادثة جديدة";nb.onclick=()=>{const b=$("bNew");if(b)b.click()};d.appendChild(nb)}
  else{d.textContent="السيرفرات المجانية مشغولة شوية دلوقتي 😅 استنى دقيقة وداس إعادة المحاولة، أو ابعت تاني.";d.style.borderColor="var(--err)"}
 }finally{busy=false;setBusy(false);hint("");save()}
}
function wantDays(t){t=String(t||"");const AR="٠١٢٣٤٥٦٧٨٩";const num=x=>+String(x).replace(/[٠-٩]/g,d=>AR.indexOf(d));
 if(/أسبوعين|اسبوعين/.test(t))return 14;
 let m=t.match(/([٠-٩0-9]+)\s*(?:أسابيع|اسابيع|أسبوع|اسبوع)/);if(m)return num(m[1])*7;
 if(/أسبوع|اسبوع/.test(t))return 7;
 m=t.match(/([٠-٩0-9]+)\s*(?:يوم|أيام|ايام)/);if(m)return num(m[1]);
 if(/شهر/.test(t))return 30;
 return 0}
function planDays(o){const AR="٠١٢٣٤٥٦٧٨٩";const set=new Set();for(const m of String(o||"").matchAll(/اليوم\s*([٠-٩0-9]+)/g))set.add(+m[1].replace(/[٠-٩]/g,d=>AR.indexOf(d)));return set.size}
function regenerate(){if(busy)return;const c=cur();while(c.m.length&&c.m[c.m.length-1].r!=="user")c.m.pop();const u=c.m.pop();if(!u)return;send(u.c.split("\n\n--- محتوى")[0]===u.c?u.c:u.c,null,{})}
function setBusy(b){const s=$("bSend");s.textContent=b?"⏹":"➤";s.classList.toggle("stop",b)}
async function mapReduce(text,d){const parts=[];for(let i=0;i<text.length;i+=9000)parts.push(text.slice(i,i+9000));const notes=[];
 for(let i=0;i<parts.length;i++){setA(d,`النص طويل، بقرا الجزء ${i+1} من ${parts.length}...`);
  notes.push(await askRetry([{role:"system",content:BASE},{role:"user",content:"استخرج من هذا الجزء كل: المواضيع، القرارات، المهام (مين/إيه/امتى)، الأرقام والأسماء المذكورة. نقاط مختصرة ودقيقة، بدون إضافة:\n\n"+parts[i]}],null,{signal:ctl&&ctl.signal})); await sleep(1500)}
 return "ده ملخص الأجزاء المستخرجة من نص طويل، اكتب منه الرد المطلوب:\n\n"+notes.map((n,i)=>`[جزء ${i+1}]\n${n}`).join("\n\n")}
// ---------- image + video generation

const LM=[
[/قلعة صلاح الدين|القلعه|القلعة|citadel|محمد علي|جامع محمد علي/i,"Saladin Citadel of Cairo: a medieval hilltop fortress with thick tan limestone walls and round defensive towers, and inside it the Mosque of Muhammad Ali with one big central dome surrounded by smaller semi-domes and two very tall slender pencil-shaped Ottoman minarets, Mokattam hill behind"],
[/برج القاهرة|cairo tower/i,"Cairo Tower: a very tall slender tower made of lattice-patterned concrete shaped like a lotus flower, narrowing at the middle and widening into a round observation top with a small spire, on Gezira island by the Nile"],
[/الأهرامات|الاهرامات|الهرم|اهرامات|بيراميد|pyramid|الجيزة/i,"Giza pyramids: three large smooth-sided stone pyramids of different sizes in a row (Khufu the largest), on a sandy desert plateau under a clear sky"],
[/أبو الهول|ابو الهول|sphinx/i,"the Great Sphinx of Giza: a huge limestone statue with a lion's body and a human head wearing a royal headdress, lying down facing east, with a pyramid behind"],
[/خان الخليلي|خان الخليلى|khan el.?khalili|الحسين/i,"Khan el-Khalili bazaar: narrow old Cairo alley with ornate Mamluk stone arches, hanging colorful brass lanterns, crowded shops with copper and souvenirs, Islamic wooden mashrabiya windows"],
[/حديقة الأزهر|الازهر بارك|azhar park/i,"Al-Azhar Park: green hilltop park with palm trees, fountains and water channels, with the Cairo skyline and minarets and the Citadel in the distance"],
[/جامع الأزهر|الجامع الأزهر|al.?azhar mosque/i,"Al-Azhar Mosque: a historic Fatimid mosque with several tall stone minarets of different styles and a large courtyard with arches"],
[/السلطان حسن|الرفاعي|sultan hassan/i,"Sultan Hassan Mosque: a massive Mamluk stone mosque with a very tall wall, a huge recessed pointed-arch entrance portal and a tall minaret, facing the Al-Rifai Mosque"],
[/النيل|فلوكة|فلوكه|مراكب|nile|felucca/i,"the Nile river with white felucca sailboats with tall triangular sails, calm water, palm trees on the bank"],
[/المتحف المصري|متحف التحرير/i,"the Egyptian Museum in Tahrir: a pink-red neoclassical building with a symmetrical facade, arched windows and a front garden"],
[/المتحف المصري الكبير|المتحف الكبير|grand egyptian museum/i,"Grand Egyptian Museum: a very wide modern building with a translucent triangular-patterned alabaster facade, near the pyramids, with a huge atrium"],
[/كوبري قصر النيل|قصر النيل|أسود قصر النيل/i,"Qasr El Nil Bridge with four large bronze lion statues at its ends over the Nile in Cairo"],
[/دار الأوبرا|الأوبرا|opera house/i,"Cairo Opera House: a modern Islamic-style complex with domes and arches in the Gezira Exhibition Grounds"],
[/مكتبة الإسكندرية|مكتبة الاسكندرية|bibliotheca/i,"Bibliotheca Alexandrina: a circular building with a huge tilted disc-shaped roof sloping to the ground, and a tall curved granite wall carved with letters in many alphabets, by the Mediterranean sea"],
[/قلعة قايتباي|قايتباي|qaitbay/i,"Qaitbay Citadel in Alexandria: a square sand-colored stone fort with a tall central keep and round corner towers, on the edge of the Mediterranean sea with waves hitting the rocks"],
[/الاسكندرية|الإسكندرية|الكورنيش|alexandria/i,"Alexandria corniche: a long curved seafront road along the blue Mediterranean sea with old European-style buildings"],
[/أبو سمبل|ابو سمبل|abu simbel/i,"Abu Simbel temple: four huge seated statues of Ramesses II carved into a sandstone rock face, with a small entrance door between them"],
[/الكرنك|معبد الكرنك|karnak/i,"Karnak Temple: giant stone columns with carved hieroglyphs in the Hypostyle Hall, huge pylons and obelisks, in Luxor"],
[/الأقصر|الاقصر|معبد الاقصر|luxor/i,"Luxor Temple: an ancient stone temple with a tall pylon entrance, a towering obelisk and colossal statues of Ramesses II, beside the Nile"],
[/معبد فيلة|فيلة|philae/i,"Philae Temple: an ancient Egyptian temple on an island surrounded by calm blue water in Aswan"],
[/أسوان|اسوان|aswan/i,"Aswan: the Nile with granite rocks and white feluccas, golden sand dunes on the west bank"],
[/الكنيسة المعلقة|المعلقة/i,"the Hanging Church in Old Cairo: a church with two bell towers built above an old Roman fortress gate, white stone facade with crosses"],
[/ابن طولون|ابن طولون|ibn tulun/i,"Mosque of Ibn Tulun: a huge ancient mosque of plain sand-colored brick with a unique minaret with an outside spiral staircase and a large open courtyard"],
[/شارع المعز|المعز|muizz/i,"Al-Muizz Street: a historic Cairo street lined with Mamluk and Fatimid stone buildings, tall minarets, carved facades and arched windows, with lanterns"],
[/قصر البارون|البارون|baron empain/i,"Baron Empain Palace in Heliopolis: a white palace inspired by a Hindu temple with carved elephants, statues and a tower"],
[/ميدان التحرير|التحرير/i,"Tahrir Square in Cairo: a large round square with a central garden, the pink Egyptian Museum and busy traffic"],
[/قهوة|قهوه|مقهى|شيشة|أهوة|احوة/i,"a traditional Egyptian coffee house (ahwa) with wooden bentwood chairs, small round tables, tea glasses and shisha water pipes"],
[/الهرم الأكبر|خوفو/i,"the Great Pyramid of Khufu, the largest pyramid, made of huge limestone blocks"]
];
function addLandmarks(en,p){const found=[];for(const [re,d] of LM){if(re.test(p)&&!found.includes(d)&&found.length<3)found.push(d)}
 if(!found.length)return en;return en.replace(/[.\s]+$/,"")+". Accurate real-world appearance of what is named: "+found.join("; ")+"."}
async function toEnglish(p,kind){kind=kind||"image";if(/^[\x00-\x7F]+$/.test(p)&&p.length>60)return p;
 const sys=kind==="video"?"You write prompts for a text-to-video model. Translate the user's idea (Egyptian Arabic) into ONE detailed English prompt: subject, action, setting, lighting, camera movement. Keep every item the user named. If the user said cartoon/animation (كرتون/كرتوني/انيميشن/رسوم متحركة), the prompt MUST start with: 3D animated cartoon style like a Pixar movie, colorful, stylized characters, NOT realistic, NOT live action, NOT a photo. If no style is given, use a natural cinematic look. No brand names or real people. Output only the prompt."
 :"You write prompts for a text-to-image model. The user writes Egyptian Arabic. Translate the idea into ONE detailed English prompt (40-70 words). Rules: (1) Mention EVERY landmark/object the user named explicitly by its English name (Cairo Tower, Saladin Citadel of Cairo with its mosque of Muhammad Ali, Nile river with felucca boats, Giza pyramids, etc.) and place them together in one scene. (2) Keep the style the user asked for; if they said cartoon (كرتونية) use: flat colorful 2D cartoon illustration, bold outlines, vector style, NOT realistic, NOT photo. If no style given, use clean high quality digital illustration. (3) No text or logos in the picture. Output only the prompt, nothing else.";
 try{return (await askRetry([{role:"system",content:sys},{role:"user",content:p}],null,{temp:.4,signal:ctl&&ctl.signal})).trim().replace(/^["']|["']$/g,"")}catch(e){return p}}
async function gradioQ(base,fn,data,signal){const sh=Math.random().toString(36).slice(2,12);
 await (await post(base+"/queue/join",{data,fn_index:fn,session_hash:sh},signal)).json();
 const r=await fetch(base+"/queue/data?session_hash="+sh,{signal});const rd=r.body.getReader(),dec=new TextDecoder();let buf="";
 for(;;){const {done,value}=await rd.read();if(done)break;buf+=dec.decode(value,{stream:true});let i;
  while((i=buf.indexOf("\n"))>=0){const ln=buf.slice(0,i).trim();buf=buf.slice(i+1);if(!ln.startsWith("data:"))continue;let m;try{m=JSON.parse(ln.slice(5))}catch(e){continue}
   if(m.msg==="process_completed"){if(m.success===false||!m.output||!m.output.data)throw new Error(String((m.output&&m.output.error)||"failed"));return m.output.data}}}
 throw new Error("no result")}
function loadImg(url,ms){return new Promise((ok,no)=>{const i=new Image();const t=setTimeout(()=>{i.src="";no(new Error("timeout"))},ms);i.onload=()=>{clearTimeout(t);ok(url)};i.onerror=()=>{clearTimeout(t);no(new Error("img"))};i.src=url})}
async function genImage(prompt,c){const d=bubble("a","برسم الصورة... 🎨 (ممكن توصل لدقيقة)");
 try{
  const en=addLandmarks(await toEnglish(prompt),prompt);let src=null;const errs=[];
  const seed=()=>Math.floor(Math.random()*1e6);
  const pol=(m)=>"https://image.pollinations.ai/prompt/"+encodeURIComponent(en)+"?width=768&height=768&nologo=true"+(m?"&model="+m:"")+"&seed="+seed();
  const flux=async()=>{setA(d,"برسم الصورة... 🎨");const o=await gradioQ("https://black-forest-labs-flux-1-schnell.hf.space/gradio_api",2,[en,0,true,768,768,4],ctl.signal);const f=o[0];const u=f.url||("https://black-forest-labs-flux-1-schnell.hf.space/gradio_api/file="+f.path);const b=await (await fetch(u,{signal:ctl.signal})).blob();return await new Promise(ok=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.readAsDataURL(b)})};
  const ovh=async()=>{setA(d,"بجرب مصدر تاني... 🎨");const r=await post(OVH+"/images/generations",{model:"stable-diffusion-xl-base-v10",prompt:en,n:1,response_format:"b64_json"},ctl.signal);const j=await r.json();return "data:image/png;base64,"+j.data[0].b64_json};
  const pl=async()=>{let u=null;for(const m of ["flux",""]){if(u)break;try{setA(d,"بجرب مصدر تالت... 🎨");u=await loadImg(pol(m),70000)}catch(e){}}if(!u)throw 0;return u};
  const cf=async()=>{setA(d,"برسم الصورة... 🎨");const r=await post(CF+"/image",{prompt:en},ctl.signal);const b=await r.blob();return await new Promise(ok=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.readAsDataURL(b)})};
  const horde=async()=>{setA(d,"بجرب مصدر مجاني تاني (ممكن ياخد دقيقة)... 🎨");
   const H="https://stablehorde.net/api/v2/generate/",hd={"apikey":"0000000000","Content-Type":"application/json","Client-Agent":"rambo:1:ramy"};
   const j=await (await fetch(H+"async",{method:"POST",headers:hd,signal:ctl.signal,body:JSON.stringify({prompt:en.slice(0,900),params:{width:512,height:512,steps:25,n:1,sampler_name:"k_euler_a",cfg_scale:7},nsfw:false,censor_nsfw:true,models:["SDXL 1.0","stable_diffusion"],r2:false,shared:false})})).json();
   if(!j.id)throw 0;const t0=Date.now();
   for(;;){if(Date.now()-t0>90000)throw 0;await sleep(3500);const k=await (await fetch(H+"check/"+j.id,{signal:ctl.signal})).json();if(k.faulted)throw 0;if(k.done)break}
   const r=await (await fetch(H+"status/"+j.id,{signal:ctl.signal})).json();const im=r.generations&&r.generations[0]&&r.generations[0].img;if(!im)throw 0;
   return im.startsWith("http")?im:"data:image/webp;base64,"+im};
  const IMGF={"cf-image":cf,flux:flux,horde:horde,"ovh-img":ovh,"pol-img":pl};
  const queue=tOrder("image").filter(t=>IMGF[t.id]);
  for(const t of queue){if(src)break;try{setA(d,"بجرب "+t.name+"...");src=await IMGF[t.id]();if(src)tOk(t.id)}catch(e){if(ctl.signal.aborted)throw e;tFail(t.id,e);errs.push(1)}}
  if(!src)throw new Error(queue.length?"all":"down");
  let store=src;if(!src.startsWith("data:")){try{const r=await fetch(src,{signal:ctl.signal});const b=await r.blob();if(!/image/.test(b.type))throw 0;src=await new Promise(ok=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.readAsDataURL(b)})}catch(e){}}store=await shrink(src,640);
  d.textContent="";d.appendChild(mediaEl({type:"image",url:store}));
  const a=document.createElement("div");a.className="acts";const sv=document.createElement("button");sv.textContent="حفظ/مشاركة";sv.onclick=async()=>{try{const b=await (await fetch(store)).blob();const f=new File([b],"rambo.jpg",{type:b.type});if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f]});else window.open(store)}catch(e){}};a.appendChild(sv);
  const ed=document.createElement("button");ed.textContent="✏️ عدّل الوصف";ed.onclick=()=>{$("in").value="ارسم "+en;$("in").focus()};a.appendChild(ed);
  const rg=document.createElement("button");rg.textContent="🔄 ارسم تاني";rg.onclick=()=>{if(busy)return;lastPicPrompt=prompt;send("ارسمها تاني")};a.appendChild(rg);d.appendChild(a);
  if(/(مكتوب|مكتوبة|مكتوب عليه|لافتة|يفطة|بوستر|كلمة|نص|عربي|اسم مكتوب)/.test(prompt)&&/[\u0600-\u06FF]/.test(prompt)){const w=document.createElement("div");w.className="src";w.textContent="(ملحوظة: موديلات الصور المجانية مش بتكتب عربي صح جوه الصورة — الحروف اللي جوه الصورة ممكن تطلع غلط. لو النص مهم، اكتبه انت فوق الصورة أو اطلب صورة من غيره.)";d.appendChild(w)}
  c.m.push({r:"assistant",c:"[صورة] "+prompt,media:{type:"image",url:store},prompt:en});save();
 }catch(e){if(ctl&&ctl.signal.aborted){d.textContent="اتوقف."}else{d.textContent=e.message==="down"?downMsg("image"):"معرفتش أرسم الصورة دلوقتي (المصادر المجانية مشغولة أو الحد بتاعها خلص). ";const b=document.createElement("button");b.className="chip";b.textContent="🔄 جرّب تاني";b.onclick=()=>{if(busy)return;lastPicPrompt=prompt;send("ارسمها تاني")};d.appendChild(b)}}
 finally{busy=false;setBusy(false);hint("")}
}
// ---------- media store: video bytes kept on the phone
const vidUrls={};
function mdb(){return new Promise((ok,no)=>{const r=indexedDB.open("rambo-media",1);r.onupgradeneeded=()=>r.result.createObjectStore("vid",{keyPath:"id"});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
async function mPut(id,blob){try{const d=await mdb();await new Promise((ok,no)=>{const t=d.transaction("vid","readwrite");t.objectStore("vid").put({id,blob,ts:Date.now()});t.oncomplete=ok;t.onerror=no})}catch(e){}}
async function mAll(){try{const d=await mdb();return await new Promise((ok,no)=>{const q=d.transaction("vid").objectStore("vid").getAll();q.onsuccess=()=>ok(q.result);q.onerror=no})}catch(e){return[]}}
async function mTrim(keep){try{const all=(await mAll()).sort((a,b)=>b.ts-a.ts);if(all.length<=keep)return;const d=await mdb();await new Promise(ok=>{const t=d.transaction("vid","readwrite");for(const o of all.slice(keep))t.objectStore("vid").delete(o.id);t.oncomplete=ok;t.onerror=ok})}catch(e){}}
async function loadVids(){try{const all=await mAll();for(const r of all){if(r.blob&&!vidUrls[r.id])vidUrls[r.id]=URL.createObjectURL(r.blob)}}catch(e){}}
async function uploadGradio(base,dataUrl){const b=await (await fetch(dataUrl)).blob();const fd=new FormData();fd.append("files",b,"in.jpg");const r=await fetch(base+"/upload?upload_id="+Math.random().toString(36).slice(2),{method:"POST",body:fd,signal:ctl&&ctl.signal});if(!r.ok)throw new Error("upload "+r.status);const j=await r.json();return {path:j[0],meta:{_type:"gradio.FileData"}}}
async function gradioRun(base,fn,data,signal){
 const sh=Math.random().toString(36).slice(2,12);
 const jr=await fetch(base+"/queue/join",{method:"POST",headers:{"Content-Type":"application/json"},signal,body:JSON.stringify({data,fn_index:fn,session_hash:sh,trigger_id:null,event_data:null})});
 if(!jr.ok)throw new Error("join "+jr.status);
 const r=await fetch(base+"/queue/data?session_hash="+sh,{signal});if(!r.ok||!r.body)throw new Error("stream "+r.status);
 const rd=r.body.getReader(),dec=new TextDecoder();let buf="",out=null;
 for(;;){const s=await rd.read();if(s.done)break;buf+=dec.decode(s.value,{stream:true});let i;
  while((i=buf.indexOf("\n"))>=0){const ln=buf.slice(0,i).trim();buf=buf.slice(i+1);if(!ln.startsWith("data:"))continue;let m;try{m=JSON.parse(ln.slice(5))}catch(e){continue}
   if(m.msg==="process_completed"){out=m;break}}
  if(out)break}
 if(!out)throw new Error("no result");
 if(out.success===false||!out.output||!out.output.data){const er=(String((out.output&&out.output.error)||"failed")+" "+String(out.title||"")+" "+String((out.output&&out.output.title)||"")).trim();
  if(/quota|ZeroGPU|GPU limit|runs limit|exceeded|runs limit/i.test(er))throw new Error("quota");throw new Error(er.slice(0,110))}
 return out.output.data}
const WAN="https://zerogpu-aoti-wan2-2-fp8da-aoti-faster.hf.space/gradio_api";

// ---------- free tools registry: the single source of truth for what the app can actually call
const TOOLS=[
 {id:"cf-chat",name:"Cloudflare Workers AI (شات)",kind:"chat",what:"ردود الشات الأساسية بالبث — أسرع حاجة عندك",limit:"حصة مجانية يومية على حساب Cloudflare، وبترجع لوحدها تاني",verified:true,pri:1},
 {id:"ovh",name:"OVH AI Endpoints",kind:"chat",what:"نماذج كبيرة (Qwen / DeepSeek / Gemma) للتفكير والتحليل",limit:"مجاني بدون مفتاح، بس بيرجع ٤٢٩ وقت الزحمة",verified:true,pri:2},
 {id:"pol-text",name:"Pollinations (شات)",kind:"chat",what:"احتياطي لو اللي فوق وقعوا",limit:"مجاني بدون مفتاح، أبطأ وبيرجع ٤٢٩ لو الزحمة عالية",verified:true,pri:3},
 {id:"cf-image",name:"Cloudflare FLUX schnell (صور)",kind:"image",what:"رسم الصور — أسرع وأحسن مصدر عندك",limit:"نفس حصة Cloudflare اليومية المجانية",verified:true,pri:1},
 {id:"flux",name:"FLUX.1 schnell (Hugging Face)",kind:"image",what:"رسم صور بجودة عالية لما الأول يكون مشغول",limit:"مجاني بدون مفتاح، طابور على جهاز مشترك وممكن ياخد دقيقة",verified:true,pri:2},
 {id:"horde",name:"Stable Horde (صور)",kind:"image",what:"شبكة تطوعية مجانية لرسم الصور — احتياطي بعيد",limit:"مجاني بدون مفتاح، الطابور ممكن يوصل دقيقتين",verified:true,pri:3},
 {id:"ovh-img",name:"OVH SDXL (صور)",kind:"image",what:"احتياطي للصور على OVH",limit:"مجاني بدون مفتاح مع حد للطلبات",verified:true,pri:4},
 {id:"pol-img",name:"Pollinations (صور)",kind:"image",what:"آخر احتياطي للصور",limit:"مجاني بدون مفتاح، جودة أقل",verified:true,pri:5},
 {id:"wan",name:"Wan 2.2 (فيديو)",kind:"video",what:"فيديو حقيقي من صورة — ٨٣٢×٤٨٠ أو ٦٤٠×٦٤٠، حوالي ٤ ثواني",limit:"مجاني على ZeroGPU: الحصة حوالي دقيقتين شغل في اليوم لكل IP = فيديو أو اتنين",verified:true,pri:1},
 {id:"ltx",name:"LTX (فيديو)",kind:"video",what:"احتياطي لتوليد الفيديو",limit:"مجاني على ZeroGPU بنفس الحصة اليومية",verified:false,pri:2},
 {id:"cf-vision",name:"قراءة الصور (Qwen2.5-VL)",kind:"vision",what:"يشوف الصورة اللي تبعتها ويوصفها أو يقرا اللي فيها",limit:"مجاني على حصة Cloudflare اليومية",verified:true,pri:1},
 {id:"cf-stt",name:"تفريغ الصوت (Whisper)",kind:"speech",what:"يحوّل التسجيلات والإملاء لنص",limit:"مجاني على حصة Cloudflare اليومية",verified:true,pri:1},
 {id:"ios-tts",name:"صوت الآيفون",kind:"speech",what:"يقرا الردود بصوت عالي",limit:"مجاني وجوه الجهاز، من غير نت",verified:true,pri:2},
 {id:"ddg",name:"بحث DuckDuckGo",kind:"search",what:"نتايج بحث حقيقية من غير مفتاح",limit:"مجاني، بيتقري عن طريق Jina (المتصفح بيمنع الاتصال المباشر)",verified:true,pri:1},
 {id:"jina",name:"Jina Reader",kind:"read",what:"يفتح أي صفحة ويحوّلها نص نضيف",limit:"مجاني بدون مفتاح، حد للطلبات في الدقيقة من غير تسجيل",verified:true,pri:1}
];
const TSTATE=JSON.parse(localStorage.getItem("rambo.tools")||"{}");
const tSave=()=>{try{localStorage.setItem("rambo.tools",JSON.stringify(TSTATE))}catch(e){}};
const tEnt=id=>TSTATE[id]||(TSTATE[id]={});
function tOk(id){const s=tEnt(id);s.ok=Date.now();s.fail=0;s.cool=0;s.err="";tSave()}
function tFail(id,e){const s=tEnt(id);const msg=String((e&&e.message)||e||"").slice(0,90);s.fail=(s.fail||0)+1;s.err=msg;
 const t=TOOLS.find(x=>x.id===id)||{};const mins=(t.kind==="chat"||t.kind==="search"||t.kind==="read")?1:(/429|402|403|quota|busy|no result/i.test(msg)?12:3);
 s.cool=Date.now()+mins*60000;tSave()}
const tCool=id=>{const s=tEnt(id);return !!(s.cool&&s.cool>Date.now())};
const tAvail=id=>!tCool(id);
function tOrder(kind){return TOOLS.filter(t=>t.kind===kind).sort((a,b)=>(a.pri||9)-(b.pri||9)).filter(t=>tAvail(t.id))}
function tLeft(id){const s=tEnt(id);const ms=(s.cool||0)-Date.now();if(ms<=0)return "";const m=Math.ceil(ms/60000);return m>=60?Math.ceil(m/60)+" ساعة":m+" دقيقة"}
function ago(ts){const m=Math.floor((Date.now()-ts)/60000);if(m<1)return "دلوقتي";if(m<60)return "من "+m+" دقيقة";const h=Math.floor(m/60);if(h<24)return "من "+h+" ساعة";return "من "+Math.floor(h/24)+" يوم"}
function tStatus(t){const s=tEnt(t.id);
 if(tCool(t.id))return {k:"off",txt:"الحد خلص مؤقتًا — يشتغل تاني بعد "+tLeft(t.id)};
 if(!t.verified&&!s.ok)return {k:"new",txt:"لسه محتاج تجربة من التطبيق"};
 if(s.fail&&s.ok)return {k:"warn",txt:"اشتغل قبل كده، وآخر محاولة فشلت"};
 if(s.ok)return {k:"ok",txt:"شغال — آخر نجاح "+ago(s.ok)};
 return {k:"new",txt:"جاهز، لسه مجربناهوش في الجلسة دي"}}
const KINDN={chat:"شات",image:"صور",video:"فيديو",vision:"قراءة صور",speech:"صوت",search:"بحث",read:"قراءة صفحات"};
function toolsBrief(){const live=[],dead=[];
 TOOLS.forEach(t=>{if(!t.verified)return;const n=KINDN[t.kind]||t.kind;if(tAvail(t.id)){if(live.indexOf(n)<0)live.push(n)}else if(dead.indexOf(n)<0)dead.push(n)});
 const d=dead.filter(x=>live.indexOf(x)<0);
 return "\nالأدوات المجانية الجاهزة دلوقتي جوه التطبيق: "+(live.join("، ")||"مفيش")+"."+(d.length?" مقفول مؤقتًا (الحد خلص): "+d.join("، ")+".":"")+
 "\nقاعدة الأدوات: لو الطلب محتاج صورة أو فيديو أو بحث في النت أو قراءة صورة أو تفريغ صوت، رامبو بينفّذه بالأداة المناسبة من دول بدل ما يخمّن أو يقول إنه مش قادر. لو الأداة مقفولة قول للمستخدم بصراحة إن الحد المجاني خلص وامتى يشتغل تاني، ومتألفش نتيجة ولا تدّي صورة وتقول عليها فيديو."}
function downMsg(kind){const dead=TOOLS.filter(t=>t.kind===kind&&tCool(t.id)).sort((a,b)=>(tEnt(a.id).cool||0)-(tEnt(b.id).cool||0))[0];
 return "كل مصادر "+(kind==="image"?"الصور":"الفيديو")+" المجانية خلص حدها دلوقتي"+(dead?" — أقرب واحد ("+dead.name+") هيرجع بعد "+tLeft(dead.id):"")+". مش هعرضلك حاجة مش حقيقية وأقول عليها إنها شغالة."}
function renderTools(){const box=$("tList");if(!box)return;box.innerHTML="";
 const kinds=[["chat","💬 شات"],["image","🖼️ صور"],["video","🎬 فيديو"],["vision","👁️ قراءة صور"],["speech","🎙️ صوت"],["search","🔎 بحث"],["read","📖 قراءة صفحات"]];
 kinds.forEach(kk=>{const list=TOOLS.filter(t=>t.kind===kk[0]).sort((a,b)=>(a.pri||9)-(b.pri||9));if(!list.length)return;
  const h=document.createElement("div");h.className="tk";h.textContent=kk[1];box.appendChild(h);
  list.forEach(t=>{const st=tStatus(t);const r=document.createElement("div");r.className="tr";
   const dot=document.createElement("span");dot.className="dot "+st.k;
   const bx=document.createElement("div");bx.className="tbox";
   const nm=document.createElement("div");nm.className="tn";nm.textContent=t.name+(t.verified?"":" (مش متحقق)");
   const wh=document.createElement("div");wh.className="tw";wh.textContent=t.what;
   const li=document.createElement("div");li.className="tl";li.textContent="الحد: "+t.limit;
   const sv=document.createElement("div");sv.className="ts "+st.k;sv.textContent=st.txt;
   bx.append(nm,wh,li,sv);r.append(dot,bx);box.appendChild(r)})});
 const up=document.createElement("div");up.className="src";up.style.marginTop="10px";
 up.textContent="الحالة دي جاية من الاستخدام الحقيقي على الموبايل مش من تقديرات. كل الخدمات دي مجانية بدون فلوس، ومفيش ولا واحدة محتاجة كارت أو اشتراك.";
 box.appendChild(up)}
async function probeTools(){const b=$("tProbe");if(b.dataset.busy)return;b.dataset.busy="1";b.textContent="بفحص... (ممكن تاخد نص دقيقة)";
 const ping=async(id,fn)=>{try{await fn();tOk(id)}catch(e){tFail(id,e)}};
 await Promise.all([
  ping("cf-chat",async()=>{const r=await post(CF+"/chat",{model:"fast",messages:[{role:"user",content:"قول تمام"}]});await r.text()}),
  ping("ovh",async()=>{const r=await post(OVH+"/chat/completions",{model:"Qwen3.8-27B",messages:[{role:"user",content:"قول تمام"}],stream:false,max_tokens:8});await r.text()}),
  ping("pol-text",async()=>{const r=await post(POL,{model:"openai",messages:[{role:"user",content:"قول تمام"}],stream:false});await r.text()}),
  ping("cf-image",async()=>{const r=await post(CF+"/image",{prompt:"a red apple on a table"});const bl=await r.blob();if(!/image/.test(bl.type))throw new Error("no image")}),
  ping("pol-img",async()=>{await loadImg("https://image.pollinations.ai/prompt/red%20apple?width=256&height=256&nologo=true&seed=3",50000)}),
  ping("ddg",async()=>{const r=await webSearch("cairo weather today");if(!r.length)throw new Error("no results")}),
  ping("jina",async()=>{const t=await jina("https://example.com",15000);if(!t||t.length<40)throw new Error("empty page")})
 ]);
 b.dataset.busy="";b.textContent="🔄 افحص الأدوات دلوقتي";renderTools();hint("خلصت الفحص — شوف حالة كل أداة تحت")}
const VID_NEG="blurry, static, low quality, subtitles, watermark, deformed, distorted, extra fingers, bad hands";
const VID_ROUTES=[
 {name:"wan",base:WAN,fn:0,mk:(img,en,sec,land)=>[img,en,6,VID_NEG,Math.min(5,Math.max(2,sec)),1,1,Math.floor(Math.random()*1e9),false]},
 {name:"ltx",base:VSPACE,fn:2,mk:(img,en,sec,land)=>[en,img,land?512:832,land?832:512,Math.min(5,Math.max(2,sec)),Math.floor(Math.random()*1e9),"conv",false,false,false]}
];
async function stillForVideo(prompt){
 const clean=String(prompt||"").replace(/فيديو|فيديوهات|مقطع|ريل/g,"صورة");
 const en=addLandmarks(await toEnglish(clean,"image"),prompt);
 const asData=async u=>{const b=await (await fetch(u)).blob();if(!/image/.test(b.type))throw 0;return await new Promise(ok=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.readAsDataURL(b)})};
 try{const r=await post(CF+"/image",{prompt:en},ctl&&ctl.signal);const b=await r.blob();return await new Promise(ok=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.readAsDataURL(b)})}
 catch(e){if(ctl&&ctl.signal.aborted)throw e;
  const u="https://image.pollinations.ai/prompt/"+encodeURIComponent(en)+"?width=768&height=768&nologo=true&seed="+Math.floor(Math.random()*1e6);
  try{await loadImg(u,70000);return await asData(u)}catch(e2){throw new Error("down")}}}
async function fetchVid(url,signal){
 const r=await fetch(url,{signal});if(!r.ok)throw new Error("file "+r.status);const b=await r.blob();
 const h=new Uint8Array(await b.slice(0,12).arrayBuffer());
 const mp4=h[4]===0x66&&h[5]===0x74&&h[6]===0x79&&h[7]===0x70;
 const webm=h[0]===0x1a&&h[1]===0x45&&h[2]===0xdf&&h[3]===0xa3;
 if(!mp4&&!webm)throw new Error("notvideo");
 if(b.size<20000)throw new Error("small");
 return new Blob([b],{type:mp4?"video/mp4":"video/webm"})}
function probeVideo(u,ms){return new Promise(ok=>{const v=document.createElement("video");v.muted=true;v.playsInline=true;v.setAttribute("playsinline","");v.setAttribute("webkit-playsinline","");v.preload="auto";v.style.cssText="position:fixed;left:-9999px;top:0;width:2px;height:2px;opacity:0";
 let done=false;const fin=r=>{if(done)return;done=true;try{v.removeAttribute("src");v.load()}catch(e){}try{v.remove()}catch(e){}ok(r)};
 v.onloadedmetadata=()=>fin(v.videoWidth>0&&v.duration>0.3);v.onerror=()=>fin(false);
 document.body.appendChild(v);try{v.src=u;v.load()}catch(e){}
 setTimeout(()=>fin(v.videoWidth>0&&v.duration>0.3),ms||12000)})}
function kenBurns(src,secs){return new Promise((ok,no)=>{const im=new Image();im.onload=()=>{try{
 const W=720,H=720,cv=document.createElement("canvas");cv.width=W;cv.height=H;const g=cv.getContext("2d");
 const mt=["video/mp4","video/webm;codecs=vp9","video/webm"].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t));
 if(!mt)return no(new Error("norec"));
 const st=cv.captureStream(30),rec=new MediaRecorder(st,{mimeType:mt,videoBitsPerSecond:2500000}),ch=[];
 rec.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};
 rec.onstop=()=>ok(new Blob(ch,{type:mt.split(";")[0]}));
 const t0=performance.now(),D=secs*1000,dir=Math.random()<.5?1:-1;
 const draw=()=>{const p=Math.min(1,(performance.now()-t0)/D),e=p*p*(3-2*p),z=1+0.3*e,sw=im.width/z,sh=im.height/z;
  const cx=(im.width-sw)/2+dir*(im.width-sw)*0.35*(e-.5),cy=(im.height-sh)/2-(im.height-sh)*0.25*(e-.5);
  g.drawImage(im,Math.max(0,cx),Math.max(0,cy),sw,sh,0,0,W,H);
  if(p<1)requestAnimationFrame(draw);else setTimeout(()=>rec.stop(),150)};
 rec.start(250);draw()}catch(e){no(e)}};im.onerror=()=>no(new Error("img"));im.src=src})}
async function motionFallback(prompt,c,d,srcIn){
 setA(d,"بحوّل الصورة لفيديو متحرك... 🎞️");
 let src=srcIn;
 if(!src){const clean=String(prompt||"").replace(/فيديو|فيديوهات|مقطع|ريل/g,"صورة");
  const en=addLandmarks(await toEnglish(clean,"image"),prompt);
  const r=await post(CF+"/image",{prompt:en},ctl.signal);const b=await r.blob();
  src=await new Promise(ok=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.readAsDataURL(b)})}
 const vb=await kenBurns(src,6);const url=URL.createObjectURL(vb);
 d.textContent="";const v=mediaEl({type:"video",url});v.muted=true;v.autoplay=true;d.appendChild(v);
 vidBlobs[url]=new File([vb],vb.type==="video/mp4"?"rambo.mp4":"rambo.webm",{type:vb.type});
 vidActs(d,url,prompt);
 const cap=document.createElement("div");cap.className="src";cap.textContent="(دي صورة متحركة، مش فيديو متولّد حقيقي)";d.appendChild(cap);
 c.m.push({r:"assistant",c:"[صورة متحركة] "+prompt,media:{type:"image",url:src},prompt:prompt});save()}
async function genVideo(prompt,imgFull,c){const d=bubble("a","بجهّز الفيديو... 🎬");
 try{
  const sec=Math.min(5,Math.max(2,parseInt((String(prompt||"").match(/(\d)\s*(ثواني|ثانية|ثانيه|ثانيتين|sec|s\b)/)||[])[1])||4));
  const land=/أفقي|افقي|landscape|عريض/.test(prompt||"");
  const cart=/كرتون|انيميشن|أنيميشن|رسوم متحركة|animat|cartoon/i.test(prompt||"");
  let en=addLandmarks((await toEnglish(prompt,"video")).slice(0,520),prompt).slice(0,900);
  if(cart&&!/cartoon|animated/i.test(en))en="3D animated cartoon style like a Pixar movie, NOT realistic, NOT live action. "+en;
  let src=imgFull;
  if(!src){setA(d,"برسم أول لقطة للفيديو... 🎨");src=await stillForVideo(prompt)}
  setA(d,"برفع الصورة وبهيّئ التوليد... 🎬");
  let blob=null,quota=false,lastErr="",directUrl=null;
  const vRoutes=VID_ROUTES.filter(r=>tAvail(r.name));
  if(!vRoutes.length)throw new Error("down");
  for(const rt of vRoutes){if(blob||directUrl)break;
   try{
    setA(d,"بتولّد الفيديو... 🎥 (ممكن ياخد دقيقة)");
    const img=await uploadGradio(rt.base,src);
    const data=rt.mk(img,en+(cart?", smooth cartoon animation, vibrant colors":", cinematic, natural motion"),sec,land);
    const out=await gradioRun(rt.base,rt.fn,data,ctl&&ctl.signal);
    const f=out&&out[0];const u=f&&(f.url||(f.path&&rt.base+"/file="+f.path));
    if(!u)throw new Error("nofile");
    try{blob=await fetchVid(u,ctl&&ctl.signal)}
    catch(e){if(/stopped|abort/i.test(String(e.message||e)))throw e;
     if(await probeVideo(u,12000))directUrl=u;else throw e}
    if(blob||directUrl)tOk(rt.name);
   }catch(e){if(/stopped|abort/i.test(String(e.message||e)))throw e;
    if(e.message==="quota"){quota=true;const st=tEnt(rt.name);st.cool=Date.now()+6*3600000;st.fail=(st.fail||0)+1;st.err="quota";tSave()}else{tFail(rt.name,e);lastErr=String(e.message||e).slice(0,90)}}
  }
  if(!blob&&!directUrl)throw new Error(quota?"quota":"fail");
  let id=null,url=directUrl;
  if(blob){
   id="v"+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
   await mPut(id,blob);mTrim(8);
   url=URL.createObjectURL(blob);vidUrls[id]=url;
   vidBlobs[url]=new File([blob],"rambo.mp4",{type:blob.type});
  }
  d.textContent="";const v=mediaEl({type:"video",id,url});d.appendChild(v);
  const cap=document.createElement("div");cap.className="src";
  cap.textContent=blob?"🎬 فيديو حقيقي — بيتشغّل لوحده، ومحفوظ عندك جوه التطبيق":"🎬 فيديو حقيقي — بيتشغّل لوحده (النسخة دي مش محفوظة عندك، حمّلها لو عايز تحتفظ بيها)";
  d.appendChild(cap);
  vidActs(d,url,prompt);
  const nm={r:"assistant",c:"[فيديو] "+prompt,media:{type:"video",id:id,url:url},vprompt:prompt};
  c.m.push(nm);save();
 }catch(e){
  if(/stopped|abort/i.test(String(e.message||e))){d.textContent="اتوقف."}
  else{
   d.textContent=e.message==="down"?downMsg("video"):e.message==="quota"
    ?"حصة توليد الفيديو المجانية خلصت دلوقتي (بتتجدّد بعد ٢٤ ساعة تقريبًا). مش هعرضلك صورة وأقولك دي فيديو. جرّب بعدين، أو اطلب مني صورة متحركة وانا هقولك صريح إنها صورة متحركة."
    :"مقدرتش أولّد فيديو حقيقي دلوقتي (السيرفرات المجانية مشغولة). مش هعرضلك صورة وأقولك دي فيديو.";
   const rg=document.createElement("button");rg.className="chip";rg.textContent="🔄 جرّب تاني";
   rg.onclick=()=>{if(busy)return;send(prompt,imgFull?{full:imgFull,thumb:null}:null,{mode:"vid"})};d.appendChild(rg);
   const mv=document.createElement("button");mv.className="chip";mv.textContent="🎞️ صورة متحركة (مش فيديو حقيقي)";
   mv.onclick=async()=>{if(busy)return;busy=true;setBusy(true);ctl=new AbortController();
    try{await motionFallback(prompt,c,d,imgFull)}catch(e2){d.textContent="مقدرتش أعملها دلوقتي."}finally{busy=false;setBusy(false)}};
   d.appendChild(mv);
  }
 }finally{busy=false;setBusy(false);hint("")}
}

// ---------- dictation
let SR=null,dict=false,dtxt="";
$("bMic").onclick=()=>{const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R){hint("الإملاء مش متاح هنا. استخدم زرار الميكروفون في كيبورد الآيفون.");return}
 if(dict){SR&&SR.stop();return}
 SR=new R();SR.lang=S.lang||"ar-EG";SR.interimResults=true;SR.continuous=true;const base=$("in").value;
 SR.onresult=e=>{let t="";for(const r of e.results)t+=r[0].transcript;$("in").value=(base?base+" ":"")+t;autosize()};
 SR.onend=()=>{dict=false;$("bMic").classList.remove("rec")};SR.onerror=()=>{dict=false;$("bMic").classList.remove("rec");hint("الميكروفون محتاج إذن من Safari")};
 try{SR.start();dict=true;$("bMic").classList.add("rec")}catch(e){}};
// ---------- meeting audio -> whisper
// Whisper بيحط جمل جاهزة من عنده آخر التسجيل (زي «اشتركوا في القناة») وهي مش من كلام اللي اتسجل.
// بنشيلها قبل أي استخدام للنص، عشان متتحولش لقرار أو مهمة في التقرير.
const HALLU=[/اشترك(وا|و|ي|ى)?\s*(في|فى)\s*القنا(ة|ه)/gi,/لا\s*تنس(وا|و|ي|ى)?\s*(الاشتراك|الاشترك|الاعجاب)/gi,/شكر(ا|اً|ًا)?\s*(للمشاهدة|على المشاهدة|علي المشاهدة|لمشاهدة)/gi,/ترجمة\s*(نانسي|نانسى)\s*قنقر/gi,/تابعونا\s*(على|فى|في)?[^.!؟]{0,30}/gi,/المزيد\s*من\s*الفيديوهات/gi,/أعجب(وا|و)?\s*بالفيديو/gi,/(زوروا|زورو)\s*(موقعنا|القناة|قناتنا)/gi,/(subscribe|thanks for watching|like and subscribe|subtitles by)[^.\n]{0,40}/gi];
function cleanTx(t){let s=String(t||"");for(const re of HALLU)s=s.replace(re," ");s=s.replace(/\s{2,}/g," ").replace(/\s+([،.!؟])/g,"$1").trim();return s}
async function transcribe(blob,name,onWait){
 if(blob.size<=6*1024*1024){for(let k=0;k<2;k++){try{
  const b64=await new Promise((ok,no)=>{const fr=new FileReader();fr.onload=()=>ok(String(fr.result).split(",")[1]);fr.onerror=no;fr.readAsDataURL(blob)});
  const r=await post(CF+"/stt",{audio:b64,language:(S.alang||"auto")});const j=await r.json();if(j.text&&cleanTx(j.text).trim())return cleanTx(j.text);break}catch(e){if(k==1)break;onWait&&onWait(k+1);await sleep(2500)}}}
 const fd=new FormData();fd.append("file",blob,name||"a.m4a");fd.append("model","whisper-large-v3");if(S.alang&&S.alang!=="auto")fd.append("language",S.alang);fd.append("response_format","json");
 for(let i=0;i<5;i++){try{const r=await fetch(OVH+"/audio/transcriptions",{method:"POST",body:fd});if(r.ok)return cleanTx((await r.json()).text||"");if(r.status===429||r.status>=500){onWait&&onWait(i+1);await sleep(12000);continue}throw new Error("HTTP "+r.status)}catch(e){if(i==4)throw e;onWait&&onWait(i+1);await sleep(6000)}}return ""}
// ---------- long audio: split m4a (AAC) into ADTS chunks without decoding
async function mp4Index(file){
 const u32=(v,o)=>v.getUint32(o),rd=async(a,b)=>new DataView(await file.slice(a,b).arrayBuffer());
 let pos=0,moov=null;
 while(pos<file.size){const h=await rd(pos,Math.min(pos+16,file.size));let sz=u32(h,0);const tp=String.fromCharCode(h.getUint8(4),h.getUint8(5),h.getUint8(6),h.getUint8(7));let hl=8;
  if(sz===1){sz=Number(h.getBigUint64(8));hl=16}else if(sz===0)sz=file.size-pos;
  if(tp==="moov"){moov=await rd(pos+hl,pos+sz);break}
  if(sz<8)break;pos+=sz}
 if(!moov)throw new Error("nomoov");
 const T=(v,o)=>String.fromCharCode(v.getUint8(o),v.getUint8(o+1),v.getUint8(o+2),v.getUint8(o+3));
 const kids=(v,s,e)=>{const r=[];let p=s;while(p+8<=e){let z=u32(v,p);if(z<8)break;r.push({t:T(v,p+4),s:p+8,e:Math.min(e,p+z)});p+=z}return r};
 const find=(v,s,e,path)=>{let cur=[{s,e}];for(const n of path){const nx=[];for(const c of cur)for(const k of kids(v,c.s,c.e))if(k.t===n)nx.push(k);cur=nx}return cur};
 let aud=null;
 for(const tr of find(moov,0,moov.byteLength,["trak"])){const hd=find(moov,tr.s,tr.e,["mdia","hdlr"])[0];if(hd&&T(moov,hd.s+8)==="soun"){aud=tr;break}}
 if(!aud)throw new Error("noaudio");
 const stbl=find(moov,aud.s,aud.e,["mdia","minf","stbl"])[0];
 const stsd=find(moov,stbl.s,stbl.e,["stsd"])[0],stsz=find(moov,stbl.s,stbl.e,["stsz"])[0],stsc=find(moov,stbl.s,stbl.e,["stsc"])[0];
 let stco=find(moov,stbl.s,stbl.e,["stco"])[0],big=false;if(!stco){stco=find(moov,stbl.s,stbl.e,["co64"])[0];big=true}
 if(!stsd||!stsz||!stsc||!stco)throw new Error("notable");
 let asc=null;{const b=new Uint8Array(moov.buffer,moov.byteOffset+stsd.s,stsd.e-stsd.s);for(let i=0;i+4<b.length;i++){if(b[i]===0x65&&b[i+1]===0x73&&b[i+2]===0x64&&b[i+3]===0x73){let j=i+8;
   for(;j<b.length-2;j++){if(b[j]===0x05){let k=j+1;while(b[k]&0x80)k++;k++;asc=[b[k],b[k+1]];break}}break}}}
 if(!asc)throw new Error("noasc");
 const ot=asc[0]>>3,fi=((asc[0]&7)<<1)|(asc[1]>>7),ch=(asc[1]>>3)&15;
 const sr=[96000,88200,64000,48000,44100,32000,24000,22050,16000,12000,11025,8000,7350][fi]||44100;
 const ssz=u32(moov,stsz.s+4),cnt=u32(moov,stsz.s+8),sizes=new Array(cnt);
 for(let i=0;i<cnt;i++)sizes[i]=ssz?ssz:u32(moov,stsz.s+12+i*4);
 const nsc=u32(moov,stsc.s+4),sc=[];for(let i=0;i<nsc;i++)sc.push([u32(moov,stsc.s+8+i*12),u32(moov,stsc.s+12+i*12)]);
 const nco=u32(moov,stco.s+4),offs=[];
 for(let i=0;i<nco;i++)offs.push(big?Number(moov.getBigUint64(stco.s+8+i*8)):u32(moov,stco.s+8+i*4));
 const samples=[];let si=0;
 for(let c=0;c<nco&&si<cnt;c++){let per=sc[0][1];for(const x of sc){if(x[0]<=c+1)per=x[1]}let o=offs[c];for(let k=0;k<per&&si<cnt;k++){samples.push([o,sizes[si]]);o+=sizes[si];si++}}
 return {samples,ot,fi,ch,sr};
}
function adts(ix,len){const h=new Uint8Array(7),fl=len+7;h[0]=0xFF;h[1]=0xF1;h[2]=((ix.ot-1)<<6)|(ix.fi<<2)|(ix.ch>>2);h[3]=((ix.ch&3)<<6)|(fl>>11);h[4]=(fl>>3)&255;h[5]=((fl&7)<<5)|0x1F;h[6]=0xFC;return h}
async function aacChunk(file,ix,a,b){const sm=ix.samples.slice(a,b),s0=sm[0][0];let e=0;for(const x of sm)e=Math.max(e,x[0]+x[1]);
 const buf=new Uint8Array(await file.slice(s0,e).arrayBuffer());const parts=[];for(const [o,z] of sm){parts.push(adts(ix,z));parts.push(buf.subarray(o-s0,o-s0+z))}
 return new Blob(parts,{type:"audio/aac"})}
const sleepMs=ms=>new Promise(r=>setTimeout(r,ms));
async function transcribeLong(file,onProg,secs,onWait){
 secs=secs||240;
 const key="rambo.tr."+file.name+"."+file.size+"."+file.lastModified;let done={};try{done=JSON.parse(localStorage.getItem(key)||"{}")}catch(e){}
 let chunks=[];
 if(/\.(m4a|mp4|mov|qta)$/i.test(file.name)||/mp4|m4a|quicktime/i.test(file.type)){
  try{const ix=await mp4Index(file),per=Math.round(secs*ix.sr/1024);for(let a=0;a<ix.samples.length;a+=per)chunks.push((a=>()=>aacChunk(file,ix,a,Math.min(ix.samples.length,a+per)))(a))}catch(e){chunks=[]}}
 if(!chunks.length){
  if(file.size<=6*1024*1024)chunks=[()=>file];
  else if(/mp3|mpeg|\.mp3$|\.aac$|audio\/aac/i.test(file.type+file.name)){const sz=4*1024*1024;for(let a=0;a<file.size;a+=sz)chunks.push((a=>()=>file.slice(a,a+sz,file.type||"audio/mpeg"))(a))}
  else throw new Error("الملف ده صيغته مش مدعومة للتقسيم. ارفعه بصيغة m4a (تسجيلات Voice Memos) أو mp3.")}
 const N=chunks.length,out=new Array(N);let next=0,fin=0,fail=0;
 const one=async i=>{if(done[i]!=null){out[i]=done[i];fin++;onProg&&onProg(fin,N);return}
  const b=await chunks[i]();let t=null;
  for(let k=0;k<4&&t==null;k++){try{t=await transcribe(b,"part"+i+(b.type==="audio/aac"?".aac":".m4a"),onWait)}catch(e){await sleepMs(6000*(k+1))}}
  if(t==null){fail++;out[i]="[جزء "+(i+1)+" مفقود]"}else{out[i]=t;if(t.trim()){done[i]=t;try{localStorage.setItem(key,JSON.stringify(done))}catch(e){}}}
  fin++;onProg&&onProg(fin,N)};
 const worker=async()=>{while(next<N){const i=next++;await one(i)}};
 await Promise.all([worker(),worker()]);
 if(N>=3&&out.join("").replace(/\[جزء \d+ مفقود\]/g,"").trim().length<30)throw new Error("التفريغ رجع فاضي. غالبا حصة Cloudflare المجانية خلصت النهاردة، والبديل (OVH) مش بيقرا الملف الطويل. ماتعتبرش ده إن مفيش كلام. جرّب تاني بعد كام ساعة أو بكرة، والتقدم متحفظ.");
 if(!fail)try{localStorage.removeItem(key)}catch(e){}
 return {text:out.join("\n"),fail,N}}

// ---------- keep screen on + saved segments
let WL=null;
async function wlOn(){try{if(navigator.wakeLock&&!WL){WL=await navigator.wakeLock.request("screen");WL.addEventListener("release",()=>{WL=null})}}catch(e){}}
function wlOff(){try{WL&&WL.release()}catch(e){}WL=null}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&typeof REC!=="undefined"&&REC){wlOn();REC.resume&&REC.resume()}});
function idb(){return new Promise((ok,no)=>{const r=indexedDB.open("rambo-rec",1);r.onupgradeneeded=()=>r.result.createObjectStore("seg",{keyPath:"id"});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
async function idbPut(o){try{const d=await idb();await new Promise((ok,no)=>{const t=d.transaction("seg","readwrite");t.objectStore("seg").put(o);t.oncomplete=ok;t.onerror=no})}catch(e){}}
async function idbAll(){try{const d=await idb();return await new Promise((ok,no)=>{const q=d.transaction("seg").objectStore("seg").getAll();q.onsuccess=()=>ok(q.result);q.onerror=no})}catch(e){return[]}}
async function idbDelS(sid){try{const all=await idbAll();const d=await idb();const t=d.transaction("seg","readwrite");all.filter(x=>x.sid===sid).forEach(x=>t.objectStore("seg").delete(x.id))}catch(e){}}
async function recoverRec(){if(REC||busy)return;const all=await idbAll();if(!all.length)return;
 const sid=all.map(x=>x.sid).sort().pop(),segs=all.filter(x=>x.sid===sid).sort((a,b)=>a.n-b.n);
 const c=cur();const d=bubble("a","لقيت تسجيل اجتماع متحفظ على الموبايل ("+segs.length+" جزء) ولسه ماخدش تقرير. تحب أكمّل التفريغ والتقرير؟");
 const b1=document.createElement("button");b1.className="ib";b1.textContent="كمّل التفريغ";const b2=document.createElement("button");b2.className="ib";b2.textContent="امسحه";
 b2.onclick=async()=>{await idbDelS(sid);d.textContent="اتمسح."};
 b1.onclick=async()=>{if(busy)return;busy=true;await wlOn();try{const tx=[];for(let i=0;i<segs.length;i++){setA(d,"بفرّغ الجزء "+(i+1)+" من "+segs.length+"...");let t=segs[i].txt;if(!t||!t.trim()){t=null;for(let k=0;k<3&&t==null;k++){try{t=await transcribe(segs[i].blob,"seg"+i+(segs[i].blob.type.includes("webm")?".webm":".m4a"))}catch(e){await sleep(6000)}}}
   tx.push(t==null?"[جزء "+(i+1)+" مفقود]":t);if(t&&t.trim())idbPut(Object.assign({},segs[i],{txt:t}))}
   wlOff();const t=tx.join("\n");d.textContent="";busy=false;c.m.length||(c.t="اجتماع (مسترجع)");c.m.push({r:"user",c:"🎙️ تسجيل اجتماع مسترجع"});if(!t.includes("[جزء")&&t.trim())idbDelS(sid);if(segs.length>=2&&t.replace(/\[جزء \d+ مفقود\]/g,"").trim().length<30){d.textContent="التفريغ رجع فاضي. غالبا حصة Cloudflare المجانية خلصت النهاردة. التسجيل لسه متحفظ على الموبايل، جرّب تاني بعد كام ساعة.";return}await afterTranscript(t,d,c)}catch(e){wlOff();busy=false;d.textContent="معرفتش أكمّل: "+(e.message||e)}};
 d.appendChild(document.createElement("br"));d.append(b1,b2)}
async function transcribeBig(file){ // OVH limit is per request; split big files by bytes is unsafe for m4a, so warn above 24MB
 if(file.size>24*1024*1024)throw new Error("الملف أكبر من 24 ميجا. قسّمه لأجزاء أقل (مثلاً ساعة لكل جزء) أو سجّله من داخل رامبو.");
 return transcribe(file,file.name)}
$("fAud").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(!f||busy)return;busy=true;const c=cur();c.m.length||(c.t="تفريغ: "+f.name.slice(0,30));
 c.m.push({r:"user",c:"📂 تسجيل: "+f.name+" ("+(f.size<1048576?Math.max(1,Math.round(f.size/1024))+" كيلو":Math.round(f.size/1048576)+" ميجا")+")"});render();const d=bubble("a","بجهّز الملف وأقسّمه...");
 await wlOn();
 try{const r=await transcribeLong(f,(a,n)=>setA(d,"بفرّغ التسجيل... "+a+" من "+n+" ("+Math.round(a*100/n)+"%) 🎙️ سيب الشاشة شغالة ومتقفلش التطبيق. لو وقف، اختار نفس الملف تاني وهيكمل من حيث وقف."),240,n=>setA(d,"بحاول أفرّغ التسجيل... خدمة التفريغ المجانية بترد ببطء دلوقتي (محاولة "+n+"). سيب الصفحة مفتوحة."));
  wlOff();const t=r.text;const __w=(String(t).match(/[\u0621-\u064A]{2,}|[A-Za-z]{2,}/g)||[]).length;
  const __tx=String(t).replace(/\[جزء \d+ مفقود\]/g,"").trim();
  if(!__tx){if(r.fail)throw new Error("مش قادر أوصل لخدمة التفريغ المجانية دلوقتي — مفيش ولا جزء اتفّرغ، فمش هعمل تقرير من نص مش موجود. جرّب تاني بعد شوية.");throw new Error("مفيش كلام مفهوم في التسجيل (التفريغ رجع فاضي). مش هعمل تقرير من غير كلام حقيقي.")}
  if(__w<12)throw new Error("مفيش كلام مفهوم كفاية في التسجيل — اللي طلع منه: «"+__tx.slice(0,80)+"». مش هعمل تقرير من غير كلام حقيقي.");
  d.textContent="";busy=false;if(r.fail)hint("⚠️ "+r.fail+" جزء مفقود. اختار نفس الملف تاني لإكمالهم.");
  await afterTranscript(t,d,c)}
 catch(er){wlOff();d.textContent="معرفتش أفرّغ التسجيل: "+(er.message||er);busy=false}};

async function askOK(sys,user,min,needN){needN=needN==null?1:needN;const tries=[{},{key:"think"},{noCF:true},{key:"strong"},{noCF:true,key:"think"},{noCF:true}];
 for(const o of tries){try{const r=await askRetry([{role:"system",content:sys},{role:"user",content:user}],null,Object.assign({temp:.3,noPOL:true,signal:ctl&&ctl.signal},o));
  if(r&&r.trim().length>=min&&(r.match(/\n/g)||[]).length>=needN)return r.trim()}catch(e){if(/stopped/.test(e.message))throw e}
  await sleep(2500)}
 return null}
const tidyDec=x=>{if(!x)return x;let s=String(x).trim();if(!/(^|\n)\s*[-•]/.test(s))return s;const kept=s.split("\n").filter(l=>!/مفيش قرارات نهائية واضحة/.test(l)).join("\n").replace(/\n{2,}/g,"\n").trim();return kept||s};
async function meetingReport(text,c){
 const d=bubble("a","بجهّز تقرير الاجتماع... 📋");const SY="أنت مساعد مصري بيكتب تقارير اجتماعات. اكتب بعربي مبسط وواضح، من غير أي كلمة أجنبية.\nقاعدة ثابتة: كل معلومة أو رقم أو اسم أو قرار أو مهمة في التقرير لازم يكون مذكور حرفياً في نص الاجتماع. ممنوع تكمل من عندك أو تخترع تفاصيل (زي «سيتم متابعة الأداء بشكل دوري» أو جهة أو فريق مش مذكور). لو حاجة مش مذكورة، اكتب: مش مذكور.\nممنوع أي تعليق أو تقييم من عندك على المعلومة (زي «وهو موعد حاسم»، «جزء أساسي من الاستراتيجية»، «بشكل فعال»، «لضمان التقدم»). انقل المعلومة زي ما هي من غير تزيين.\nممنوع تكتب سطر عن حاجة مش موجودة في النص (زي «لم يتم ذكر تفاصيل أخرى عن…»). كلمة «مش مذكور» للحاجات المطلوبة بس: القرارات والمهام.\nقاعدة الفصل: كل سطر يخص معلومة واحدة بس. لو جملتين ورا بعض بيتكلموا عن حاجات مختلفة، افصلهم في سطرين وماتدمجهمش. وممنوع تنسب مهمة أو مسؤولية لشخص أو فريق مش منسوبة له صريح في النص — لو النص ماقالش مين المسؤول، اكتب: مش مذكور.";
 try{
  let notes=text;
  if(text.length>9000){const parts=[];for(let i=0;i<text.length;i+=7000)parts.push(text.slice(i,i+7000));const ns=[];
   for(let i=0;i<parts.length;i++){setA(d,"بقرا الاجتماع... جزء "+(i+1)+" من "+parts.length+" 📋");
    const r=await askOK(SY,"ده جزء من نص اجتماع. استخرج منه نقاط مختصرة ودقيقة: المواضيع، القرارات، المهام (مين/إيه/امتى لو اتذكر)، الأرقام والأسماء. سطر لكل نقطة.\n\n"+parts[i],40);ns.push(r||parts[i].slice(0,1500))}
   notes=ns.map((n,i)=>"[جزء "+(i+1)+"]\n"+n).join("\n\n");
   if(notes.length>12000){const g=[];for(let i=0;i<notes.length;i+=10000)g.push(notes.slice(i,i+10000));const m=[];for(let i=0;i<g.length;i++){setA(d,"بجمّع النقاط... "+(i+1)+" من "+g.length);m.push(await askOK(SY,"اجمع واختصر النقاط دي من غير ما تضيّع أي قرار أو مهمة أو رقم أو اسم:\n\n"+g[i],40)||g[i].slice(0,3000))}notes=m.join("\n\n")}}
  setA(d,"بكتب الملخص... ✍️");
  const sum=await askOK(SY,"اكتب ملخص تنفيذي للاجتماع ده: نقطة واحدة لكل معلومة جديدة في النص، من غير تكرار ومن غير تزيين. كل نقطة جملة كاملة مفيدة، وكل نقطة في سطر جديد بتبدأ بشرطة. لو الاجتماع قصير، 3 نقاط كفاية.\n\n"+notes,60);
  setA(d,"بطلّع القرارات... ✅");
  const dec=tidyDec(await askOK(SY,"اكتب القرارات اللي اتاخدت في الاجتماع من النص بس (موافقة أو تخصيص أو تعيين). المعلومات اللي اتقالت كخلفية أو وصف للحالة متتحطش كقرار. نقطة لكل قرار، كل نقطة في سطر جديد بتبدأ بشرطة. لو مفيش قرار صريح، اكتب سطر: مفيش قرارات نهائية واضحة، وبعده سطر بالاتجاه العام للنقاش.\n\n"+notes,15,0));
  setA(d,"بطلّع المهام... 📌");
  const act=await askOK(SY,"اكتب قائمة المهام المطلوبة بعد الاجتماع، من النص بس. كل مهمة في سطر جديد بالشكل: - المسؤول: المهمة (الموعد لو مذكور). لو المسؤول أو الموعد مش مذكور اكتب: مش مذكور. متخترعش مسؤول ولا فريق ولا موعد.\n\n"+notes,40);
  const missNames=[];
  const fmtB=function(v){return String(v||"").replace(/\s+-\s+/g,"\n- ").replace(/\n{2,}/g,"\n").trim()};
  const sum2=fmtB(sum),dec2=fmtB(dec),act2=fmtB(act);
  const sec=function(title,val){if(val&&String(val).trim())return title+"\n"+String(val).trim();missNames.push(title.replace(/^[^\u0600-\u06FF]+/,"").trim());return title+"\n—"};
  const rep=sec("📋 ملخص تنفيذي",sum2)+"\n\n"+sec("✅ القرارات",dec2)+"\n\n"+sec("📌 المهام",act2)+(missNames.length?"\n\n(⚠️ مش جاهز دلوقتي: "+missNames.join("، ")+" — جرّب «اعمل الملخص تاني» بعد شوية.)":"");
  c.m.push({r:"assistant",c:rep});save();d.textContent=rep;acts(d,rep);
 }catch(e){d.textContent=/stopped/.test(e.message)?"اتوقف.":"معرفتش أكمّل التقرير دلوقتي. اكتب: اعمل ملخص تنفيذي للاجتماع ده، وهحاول تاني."}
}
const arRatio=x=>{const l=(x.match(/[A-Za-z\u0600-\u06FF\u00C0-\u024F\u0400-\u04FF\u0900-\u097F\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]/g)||[]);const a=(x.match(/[\u0600-\u06FF]/g)||[]);return l.length?a.length/l.length:1};
async function translateAr(t,onP){const parts=[];let cur="";for(const ln of t.split(/\n+/)){if((cur+ln).length>3500&&cur){parts.push(cur);cur=""}cur+=(cur?"\n":"")+ln}if(cur)parts.push(cur);
 const out=[];for(let i=0;i<parts.length;i++){onP&&onP(i+1,parts.length);
  out.push(await askRetry([{role:"system",content:"أنت مترجم محترف. ترجم النص التالي للعربية الفصحى المبسطة اللي أي مصري يفهمها بسهولة. حافظ على المعنى والأسماء والأرقام بالظبط، من غير أي إضافة أو حذف أو شرح. اكتب العربية فقط."},{role:"user",content:parts[i]}],null,{temp:.2,signal:ctl&&ctl.signal}));await sleep(800)}
 return out.join("\n")}
async function afterTranscript(t,d,c){
 c.priv=true;
 let ar=null;
 if(t.trim()&&arRatio(t)<0.4){setA(d,"النص بلغة أجنبية، بترجمه للعربي... 🌍");try{ar=await translateAr(t,(i,n)=>setA(d,"بترجم للعربي... جزء "+i+" من "+n+" 🌍"))}catch(e){ar=null}}
 const shown=ar?("📄 النص الأصلي:\n"+t+"\n\n🇪🇬 الترجمة العربية:\n"+ar):("📄 التفريغ:\n"+t)+(arRatio(t)<0.4?"\n\n(معرفتش أترجمه دلوقتي، السيرفر مشغول. جرب كمان شوية.)":"");
 c.m.push({r:"assistant",c:shown});save();d.textContent=shown;acts(d,shown);
 {const ac=d.querySelector(".acts");
  if(ar){const b=document.createElement("button");b.textContent="نسخ العربي بس";b.onclick=async()=>{try{await navigator.clipboard.writeText(ar);b.textContent="اتنسخ ✓"}catch(e){b.textContent="مش قادر"}};ac&&ac.appendChild(b)}
  const fb=document.createElement("button");fb.textContent="📄 ملف";fb.onclick=()=>{const f=new File([shown],"transcript.txt",{type:"text/plain"});if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f]}).catch(()=>{});else{const a=document.createElement("a");a.href=URL.createObjectURL(f);a.download="transcript.txt";a.click()}};ac&&ac.appendChild(fb)}
 await meetingReport(ar||t,c)}
let recBlobs=[],REC=null,MR=null,recParts=[],recTxt=[],recTimer=null,recStart=0,stream=null;
function mime(){for(const m of ["audio/mp4","audio/webm;codecs=opus","audio/webm"])if(window.MediaRecorder&&MediaRecorder.isTypeSupported(m))return m;return ""}
async function toggleRec(){
 if(REC){REC.stop2();return}
 if(!window.MediaRecorder){hint("التسجيل مش مدعوم هنا. سجّل بتطبيق Voice Memos وارفعه من 📂");return}
 try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){hint("لازم تدي Safari إذن الميكروفون");return}
 await wlOn();showRecBar(true);
 recTxt=[];recBlobs=[];recStart=Date.now();let seg=0,pend=[],stopping=false;const sid="m"+Date.now();
 const mt=mime();
 const startSeg=()=>{const m=new MediaRecorder(stream,mt?{mimeType:mt,audioBitsPerSecond:32000}:{audioBitsPerSecond:32000});const ch=[];const n0=seg+1;
  m.ondataavailable=e=>{if(e.data.size){ch.push(e.data);idbPut({id:sid+"_"+n0,sid,n:n0,blob:new Blob(ch,{type:m.mimeType||mt||"audio/mp4"}),ts:Date.now()})}};
  m.onstop=()=>{const b=new Blob(ch,{type:m.mimeType||mt||"audio/mp4"});const ext=(b.type.includes("webm")?"webm":"m4a");const n=++seg;recBlobs.push(b);idbPut({id:sid+"_"+n,sid,n,blob:b,ts:Date.now()});
   pend.push((async()=>{for(let i=0;i<3;i++){try{recTxt[n]=await transcribe(b,"seg"+n+"."+ext);idbPut({id:sid+"_"+n,sid,n,blob:b,txt:recTxt[n],ts:Date.now()});return}catch(e){await sleep(8000)}}recTxt[n]="[جزء مفقود]"})());
   if(!stopping)startSeg();};
  m.start(30000);MR=m;};
 REC={stop2:async()=>{stopping=true;wlOff();clearInterval(recTimer);try{MR.stop()}catch(e){}stream.getTracks().forEach(t=>t.stop());MR=null;REC=null;showRecBar(false);
   const c=cur();c.m.length||(c.t="اجتماع "+new Date().toLocaleString("ar-EG"));c.m.push({r:"user",c:"🎙️ سجلت اجتماع"});render();const d=bubble("a","بفرّغ التسجيل... استنى لحظات.");
   await sleep(800);await Promise.all(pend);const t=recTxt.filter(Boolean).join("\n");
   if(!t.trim()||t.includes("[جزء مفقود]")){d.textContent="التفريغ التلقائي فشل أو ناقص (السيرفر المجاني مشغول). التسجيل لسه معاك: اضغط الزرار تحت واحفظه، وفرّغه في تطبيق Aiko، وبعدها الصق النص هنا.";const b=document.createElement("button");b.className="ib";b.textContent="حفظ التسجيل";b.onclick=()=>{const fs=recBlobs.map((x,i)=>new File([x],"meeting"+(i+1)+(x.type.includes("webm")?".webm":".m4a"),{type:x.type}));if(navigator.canShare&&navigator.canShare({files:fs}))navigator.share({files:fs}).catch(()=>{});else hint("المتصفح مش بيدعم المشاركة هنا")};d.appendChild(document.createElement("br"));d.appendChild(b);if(!t.trim())return}
   if(!t.includes("[جزء مفقود]"))idbDelS(sid);await afterTranscript(t,d,c)},
  resume:async()=>{if(stopping)return;try{if(!stream||stream.getTracks().some(t=>t.readyState==="ended"))stream=await navigator.mediaDevices.getUserMedia({audio:true});if(!MR||MR.state!=="recording")startSeg()}catch(e){}}};
 startSeg();
 recTimer=setInterval(()=>{const s=Math.floor((Date.now()-recStart)/1000);hint("🔴 بسجّل "+Math.floor(s/60)+":"+String(s%60).padStart(2,"0")+(WL?" — ✅ الشاشة هتفضل شغالة، سيب الموبايل على الشاحن":" — ⚠️ قفل الشاشة هيوقف التسجيل، سيب الشاشة مفتوحة"));
  if(MR&&MR.state==="recording"&&s%240===239){MR.stop()} },1000);
}
// ---------- ui
$("bImg").onclick=()=>$("fImg").click();
$("fImg").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;
 const img=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=URL.createObjectURL(f)});
 const sc=(m)=>{const k=Math.min(1,m/Math.max(img.width,img.height));const c=document.createElement("canvas");c.width=img.width*k;c.height=img.height*k;c.getContext("2d").drawImage(img,0,0,c.width,c.height);return c.toDataURL("image/jpeg",.82)};
 const full=sc(mode==="vid"?1024:1400),thumb=sc(300);
 const t=$("in").value;$("in").value="";autosize();
 send(t,{full,thumb,facts:imgFacts(img)})};
$("bMeet").onclick=()=>$("shMeet").classList.add("on");$("mClose").onclick=()=>$("shMeet").classList.remove("on");$("mRec").onclick=()=>{$("shMeet").classList.remove("on");toggleRec()};$("mUp").onclick=()=>{$("shMeet").classList.remove("on");$("fAud").click()};
$("bFile").onclick=()=>$("fDoc").click();
const ARDICT=`-لا
.الآن
.الأمر
.كلا
.لأن
.لا
.لابد
.والآن
.ولا
u200fلا
آجلا
آلا
آلات
آلاف
آلام
آلان
آملا
آنجيلا
آيلاند
أبطالا
أتلاعب
أتلانتا
أتلانتس
أتلانتيك
أتيلا
أحلام
أحلامك
أحلامنا
أحلامه
أحلامها
أحلامهم
أحلامى
أحلامي
أخلاق
أخلاقي
أخلاقيا
أخلاقيات
أخلاقية
أسلافنا
أسلاك
أشلاء
أصلا
أصلاح
أضلاع
أطفالا
أطلاق
أطلانطا
أطلانطس
أعلان
أعلاه
أعمالا
أغلاق
أفلام
أفلامك
أفلامي
أقلام
ألآ
ألآن
ألأن
ألا
ألاباما
ألاحظ
ألاحق
ألازلت
ألاسكا
ألاعيب
ألاف
ألان
أملأ
أملا
أملاك
أموالا
أنجيلا
أهلا
أورسولا
أورلاندو
أوكلاند
أوكلاهوما
أولا
أولاء
أولائك
أولاد
أولادك
أولادنا
أولاده
أولادهم
أولادي
أولاف
إبلاغ
إتصالا
إتصالات
إتصالاتي
إحتمالات
إختلاف
إخلاء
إذلال
إستغلال
إستلام
إسلام
إصلاح
إصلاحه
إصلاحها
إصلاحية
إطلاع
إطلاق
إطلاقا
إطلاقه
إعلام
إعلامك
إعلامي
إعلان
إعلانا
إعلانات
إغلاق
إغلاقه
إغلاقها
إلا
إلام
إلان
إلاهى
إلاهي
إمتلاك
إنطلاق
إنقلاب
إيزابيلا
إيصالات
إيلا
إيلاي
إيلايجا
ابتلاع
اتصالا
اتصالات
اتصالاتي
احتلال
احتمالات
احلام
احلامك
احلامي
اختلاف
اختلاق
اخلاء
ادخلا
استخلاص
استطلاع
استغلال
استغلالها
استلام
اصلا
اصلاح
اصلاحه
اصلاحها
اطلاع
اطلاق
اطلاقا
اعلان
اعلانات
اغلاق
افلام
الآ
الآب
الآباء
الآتي
الآثار
الآخر
الآخران
الآخرة
الآخرون
الآخرى
الآخرين
الآخير
الآخيرة
الآداب
الآذان
الآراء
الآسف
الآسيوية
الآف
الآفات
الآفاتار
الآلات
الآلاف
الآلام
الآلة
الآلم
الآله
الآلهة
الآلهه
الآلى
الآلي
الآلية
الآليون
الآليين
الآمال
الآمان
الآمر
الآمن
الآمنة
الآن
الآنسة
الآنسه
الآوان
الآونة
الآي
الآية
الآيس
الآيسكريم
الأ
الأب
الأباء
الأبتعاد
الأبجدية
الأبحاث
الأبد
الأبدي
الأبدية
الأبراج
الأبرشية
الأبرياء
الأبطال
الأبعاد
الأبقار
الأبله
الأبن
الأبناء
الأبواب
الأبوة
الأبوية
الأبيض
الأتجاه
الأتحاد
الأتراك
الأتصال
الأتصالات
الأتفاق
الأثاث
الأثار
الأثداء
الأثر
الأثرياء
الأثرية
الأثقال
الأثناء
الأثنان
الأثنين
الأثير
الأجابة
الأجازة
الأجانب
الأجتماع
الأجتماعية
الأجداد
الأجدر
الأجر
الأجراس
الأجرة
الأجزاء
الأجساد
الأجسام
الأجل
الأجمل
الأجناس
الأجنبي
الأجنبية
الأجنحة
الأجهزة
الأجواء
الأجوبة
الأجور
الأجيال
الأحاديث
الأحاسيس
الأحباء
الأحترام
الأحتفاظ
الأحتفال
الأحتمالات
الأحجار
الأحجية
الأحد
الأحداث
الأحدث
الأحذية
الأحرار
الأحرف
الأحزمة
الأحساس
الأحسن
الأحشاء
الأحصنة
الأحكام
الأحلام
الأحماض
الأحمر
الأحمق
الأحمقان
الأحوال
الأحياء
الأحيان
الأخ
الأخبار
الأخت
الأختباء
الأختبار
الأختبارات
الأختيار
الأخذ
الأخر
الأخرق
الأخرون
الأخرى
الأخري
الأخريات
الأخرين
الأخشاب
الأخضر
الأخطاء
الأخطار
الأخطبوط
الأخلاق
الأخلاقي
الأخلاقية
الأخوات
الأخوان
الأخوة
الأخوية
الأخوين
الأخيار
الأخير
الأخيرة
الأخيره
الأخيرين
الأداء
الأداة
الأدب
الأدراج
الأدرينالين
الأدغال
الأدلة
الأدله
الأدمغة
الأدميرال
الأدنى
الأدوات
الأدوار
الأدوية
الأديان
الأذرع
الأذكى
الأذكياء
الأذن
الأذى
الأراضي
الأرامل
الأرانب
الأرباح
الأربطة
الأربع
الأربعاء
الأربعة
الأربعين
الأربعينات
الأرجاء
الأرجح
الأرجل
الأرجنتين
الأرجواني
الأرجوحة
الأردن
الأرز
الأرشيف
الأرصاد
الأرض
الأرضي
الأرضيات
الأرضية
الأرق
الأرقام
الأركان
الأرملة
الأرنب
الأرواح
الأروع
الأريكة
الأزرار
الأزرق
الأزل
الأزمات
الأزمة
الأزهار
الأزواج
الأزياء
الأسئلة
الأسئله
الأسابيع
الأساتذة
الأساس
الأساسي
الأساسيات
الأساسية
الأساطير
الأساليب
الأساور
الأسباب
الأسبانية
الأسبرين
الأسبوع
الأسبوعية
الأسبوعين
الأستاذ
الأستاذة
الأستحمام
الأستخبارات
الأستديو
الأستماع
الأستمرار
الأستوديو
الأسد
الأسر
الأسرار
الأسرة
الأسرع
الأسرى
الأسطح
الأسطوانة
الأسطورة
الأسطوري
الأسطورية
الأسطول
الأسعار
الأسعاف
الأسف
الأسفل
الأسقف
الأسلاك
الأسلحة
الأسلحه
الأسلوب
الأسم
الأسماء
الأسماك
الأسمر
الأسمنت
الأسنان
الأسهل
الأسهم
الأسوء
الأسوأ
الأسوار
الأسواق
الأسود
الأسى
الأسياد
الأشارة
الأشباح
الأشجار
الأشخاص
الأشد
الأشرار
الأشرطة
الأشرعة
الأشعة
الأشقر
الأشقياء
الأشكال
الأشهر
الأشياء
الأصابع
الأصبع
الأصحاب
الأصدقاء
الأصعب
الأصغر
الأصفاد
الأصفر
الأصل
الأصلع
الأصلي
الأصلية
الأصليين
الأصوات
الأصول
الأضرار
الأضعف
الأضلاع
الأضواء
الأطباء
الأطباق
الأطراف
الأطعمة
الأطفال
الأطلاق
الأطلسي
الأطوار
الأطول
الأظافر
الأعاصير
الأعتبار
الأعتذار
الأعتراف
الأعتقال
الأعتماد
الأعتناء
الأعجوبة
الأعداء
الأعداد
الأعذار
الأعراض
الأعزاء
الأعشاب
الأعصاب
الأعضاء
الأعظم
الأعلام
الأعلان
الأعلى
الأعلي
الأعمار
الأعماق
الأعمال
الأعمدة
الأعمى
الأعوام
الأعياد
الأعين
الأغاني
الأغبياء
الأغذية
الأغراض
الأغصان
الأغطية
الأغلال
الأغلب
الأغلبية
الأغنام
الأغنياء
الأغنية
الأغنيه
الأف
الأفاتار
الأفارقة
الأفاعي
الأفتار
الأفراد
الأفريقي
الأفريقية
الأفضل
الأفضلية
الأفطار
الأفعال
الأفعى
الأفق
الأفكار
الأفلام
الأفيون
الأقارب
الأقتراب
الأقدام
الأقدم
الأقراص
الأقراط
الأقرب
الأقزام
الأقسام
الأقصى
الأقفاص
الأقفال
الأقل
الأقلام
الأقمار
الأقمشة
الأقنعة
الأقواس
الأقوى
الأقوياء
الأكاديمية
الأكاذيب
الأكبر
الأكتاف
الأكثر
الأكسجين
الأكل
الأكمام
الأكواب
الأكوان
الأكياس
الأكيد
الألاعيب
الألاف
الألب
الألبان
الألبوم
الألة
الألعاب
الألغاز
الألغام
الألف
الألفية
الألقاب
الألكتروني
الألم
الألماس
الألمان
الألمانى
الألماني
الألمانية
الألمانيه
الأله
الألهة
الألواح
الألوان
الألياف
الأليف
الأليفة
الأم
الأمازون
الأماكن
الأمام
الأمامى
الأمامي
الأمامية
الأمان
الأمانة
الأمبراطور
الأمة
الأمتعة
الأمثل
الأمد
الأمر
الأمراء
الأمراض
الأمريكان
الأمريكى
الأمريكي
الأمريكية
الأمريكيه
الأمريكيون
الأمريكيين
الأمرين
الأمس
الأمساك
الأمسية
الأمطار
الأمعاء
الأمل
الأمم
الأمن
الأمني
الأمنيات
الأمنية
الأمهات
الأموات
الأمواج
الأموال
الأمور
الأمومة
الأميال
الأمير
الأميرال
الأميرة
الأميركي
الأميركية
الأميركيين
الأميره
الأمين
الأن
الأنابيب
الأناس
الأناقة
الأناناس
الأناني
الأنانية
الأنباء
الأنبوب
الأنتباه
الأنتحار
الأنتخابات
الأنترنت
الأنترنيت
الأنتظار
الأنتقال
الأنتقام
الأنتهاء
الأنثوي
الأنثوية
الأنثى
الأنجليزية
الأنحاء
الأنذار
الأنسان
الأنسب
الأنسة
الأنسجة
الأنسولين
الأنشطة
الأنضمام
الأنظار
الأنظمة
الأنف
الأنفاس
الأنفاق
الأنفجار
الأنفس
الأنقاض
الأنماط
الأنهار
الأنوار
الأنواع
الأنياب
الأنيق
الأنيقة
الأنين
الأهالي
الأهتمام
الأهداف
الأهرامات
الأهل
الأهلية
الأهم
الأهمية
الأوائل
الأوامر
الأوان
الأواني
الأوبئة
الأوباش
الأوبرا
الأوتار
الأوحد
الأوراق
الأورام
الأوردة
الأوركسترا
الأوركيد
الأوروبي
الأوروبية
الأوز
الأوساخ
الأوسط
الأوسكار
الأوشام
الأوصاف
الأوضاع
الأوعية
الأوغاد
الأوقات
الأوكسجين
الأول
الأولاد
الأولمبياد
الأولمبية
الأولويات
الأولوية
الأولى
الأولي
الأولية
الأوميغا
الأوهام
الأيادي
الأيام
الأيتام
الأيدي
الأيرلندي
الأيس
الأيسر
الأيل
الأيمان
الأيمن
الإئتمان
الإئتمانية
الإباحية
الإبادة
الإبتدائية
الإبتزاز
الإبتسام
الإبتسامة
الإبتعاد
الإبحار
الإبداع
الإبر
الإبرة
الإبقاء
الإبلاغ
الإبن
الإبنة
الإبهام
الإتجاه
الإتجاهات
الإتحاد
الإتحادية
الإتصال
الإتصالات
الإتفاق
الإتفاقية
الإتهام
الإتهامات
الإثارة
الإثبات
الإثنان
الإثنتان
الإثنتين
الإثنين
الإجابات
الإجابة
الإجابه
الإجازات
الإجازة
الإجتماع
الإجتماعات
الإجتماعي
الإجتماعية
الإجراء
الإجراءات
الإجرام
الإجرامي
الإجرامية
الإجمالي
الإجهاد
الإجهاض
الإحباط
الإحترام
الإحتفاظ
الإحتفال
الإحتمال
الإحتمالات
الإحتواء
الإحتياط
الإحتياطي
الإحتياطية
الإحتيال
الإحداثيات
الإحراج
الإحساس
الإحصائيات
الإخبارية
الإختباء
الإختبار
الإختبارات
الإختراع
الإختراق
الإختطاف
الإختفاء
الإختلاف
الإختيار
الإختيارات
الإخفاق
الإخلاء
الإخلاص
الإخوة
الإدارة
الإداري
الإدارية
الإدانة
الإدراك
الإدعاء
الإدعاءات
الإدلاء
الإدمان
الإذاعة
الإذاعي
الإذاعية
الإذلال
الإذن
الإرادة
الإرتباط
الإرتفاع
الإرتياح
الإرث
الإرسال
الإرشاد
الإرضاء
الإرهاب
الإرهابي
الإرهابية
الإرهابيون
الإرهابيين
الإرهاق
الإزدحام
الإزعاج
الإساءة
الإسباني
الإسبانية
الإسبوع
الإستئناف
الإستثمار
الإستجابة
الإستجواب
الإستحمام
الإستخبارات
الإستدعاء
الإستراتيجية
الإستراحة
الإسترخاء
الإستسلام
الإستشارة
الإستطلاع
الإستعداد
الإستعراض
الإستغناء
الإستفادة
الإستقالة
الإستقبال
الإستقرار
الإستقلال
الإستلقاء
الإستمارة
الإستماع
الإستمتاع
الإستمرار
الإستمناء
الإستوديو
الإستيقاظ
الإستيلاء
الإسراع
الإسطبل
الإسعاف
الإسعافات
الإسكان
الإسكندر
الإسلام
الإسلامية
الإسم
الإسمنت
الإسهال
الإشارات
الإشارة
الإشاعات
الإشاعة
الإشتراك
الإشراف
الإشعاع
الإشعاعات
الإشعاعي
الإصابات
الإصابة
الإصبع
الإصدار
الإصرار
الإصطدام
الإصطناعي
الإصغاء
الإصلاح
الإصلاحات
الإصلاحية
الإضاءة
الإضافي
الإضافية
الإضراب
الإضطراب
الإضطرابات
الإطاحة
الإطار
الإطارات
الإطراء
الإطفاء
الإطلاع
الإطلاق
الإطمئنان
الإعادة
الإعتبار
الإعتداء
الإعتذار
الإعتراض
الإعتراف
الإعتقاد
الإعتقال
الإعتماد
الإعتناء
الإعجاب
الإعداد
الإعدادية
الإعدام
الإعصار
الإعلام
الإعلامية
الإعلان
الإعلانات
الإعلانية
الإغاثة
الإغتصاب
الإغتيال
الإغراء
الإغريق
الإغلاق
الإغماء
الإف
الإفتتاح
الإفتتاحية
الإفراج
الإفراط
الإفصاح
الإفطار
الإفلات
الإفلاس
الإقامة
الإقتحام
الإقتراب
الإقتراح
الإقتصاد
الإقتصادية
الإقرار
الإقلاع
الإقليمية
الإقناع
الإكتئاب
الإكتشاف
الإلتحاق
الإلتزام
الإلتقاء
الإلغاء
الإلكتروني
الإلكترونية
الإله
الإلهاء
الإلهام
الإلهي
الإلهية
الإمام
الإمبراطور
الإمبراطورة
الإمبراطوري
الإمبراطورية
الإمتحان
الإمتنان
الإمتياز
الإمدادات
الإمرأة
الإمساك
الإمكان
الإمكانيات
الإمكانية
الإناث
الإنارة
الإنتاج
الإنتباه
الإنتحار
الإنتخابات
الإنتخابية
الإنتربول
الإنترنت
الإنتشار
الإنتصار
الإنتظار
الإنتقال
الإنتقام
الإنتهاء
الإنجاب
الإنجاز
الإنجليز
الإنجليزي
الإنجليزية
الإنجيل
الإنحراف
الإندماج
الإنذار
الإنزال
الإنزلاق
الإنسان
الإنساني
الإنسانية
الإنسحاب
الإنشاء
الإنصات
الإنصاف
الإنصراف
الإنضباط
الإنضمام
الإنطباع
الإنطلاق
الإنعاش
الإنفاق
الإنفجار
الإنفرادي
الإنفصال
الإنفلونزا
الإنقاذ
الإنقلاب
الإنكار
الإنكليزية
الإنهيار
الإهانة
الإهتمام
الإهمال
الإيجابي
الإيجابية
الإيجار
الإيداع
الإيدز
الإيرادات
الإيرلندي
الإيصال
الإيصالات
الإيطالي
الإيطالية
الإيطاليين
الإيقاع
الإيقاف
الإيمان
الإيميل
الا
الائتمان
الائتمانية
الاب
الاباء
الاباحية
الابتدائية
الابتزاز
الابتسام
الابتسامة
الابتعاد
الابحاث
الابد
الابرياء
الابطال
الابله
الابن
الابنة
الابواب
الابيض
الاتجاه
الاتجاهات
الاتجاهين
الاتحاد
الاتحادي
الاتحادية
الاتصال
الاتصالات
الاتفاق
الاتفاقية
الاتهام
الاتهامات
الاتي
الاثاث
الاثار
الاثارة
الاثناء
الاثنان
الاثنتان
الاثنتين
الاثنين
الاجابات
الاجابة
الاجابه
الاجازة
الاجتماع
الاجتماعات
الاجتماعي
الاجتماعية
الاجراءات
الاجرة
الاجزاء
الاجهزة
الاحتباس
الاحتجاز
الاحتراق
الاحترام
الاحتفاظ
الاحتفال
الاحتفالات
الاحتلال
الاحتمال
الاحتمالات
الاحتواء
الاحتياجات
الاحتياط
الاحتياطات
الاحتياطي
الاحتياطية
الاحتيال
الاحجار
الاحد
الاحداث
الاحداثيات
الاحذية
الاحساس
الاحظ
الاحلام
الاحمر
الاحمق
الاحوال
الاحياء
الاحيان
الاخ
الاخبار
الاخت
الاختباء
الاختبار
الاختبارات
الاختراع
الاختراق
الاختطاف
الاختفاء
الاختلاط
الاختلاف
الاختلافات
الاختناق
الاختيار
الاخر
الاخرون
الاخرى
الاخري
الاخريات
الاخرين
الاخضر
الاخطاء
الاخلاق
الاخوة
الاخير
الاخيرة
الاخيره
الاداء
الادارة
الادعاء
الادلة
الادله
الادمان
الادوات
الادوية
الاذن
الاراضي
الاربع
الاربعاء
الاربعة
الارتباط
الارتباك
الارتفاع
الارتياب
الارتياح
الارجاء
الارجح
الارز
الارسال
الارض
الارضية
الارقام
الارنب
الارهاب
الارهابيين
الارواح
الاريكة
الازدحام
الازرق
الازعاج
الازهار
الازواج
الازياء
الاسئلة
الاسئله
الاسابيع
الاساس
الاساسي
الاساسية
الاسباب
الاسبانية
الاسبوع
الاستئناف
الاستاذ
الاستثمار
الاستجابة
الاستجواب
الاستحمام
الاستحواذ
الاستخبارات
الاستخدام
الاستدعاء
الاستديو
الاستراتيجية
الاستراحة
الاسترخاء
الاستسلام
الاستشعار
الاستطلاع
الاستعانة
الاستعداد
الاستعراض
الاستغناء
الاستفادة
الاستقالة
الاستقبال
الاستقرار
الاستقلال
الاستكشاف
الاستلقاء
الاستمارة
الاستماع
الاستمتاع
الاستمرار
الاستمناء
الاستنتاج
الاستوائية
الاستوديو
الاستيقاظ
الاستيلاء
الاسد
الاسرار
الاسراع
الاسرة
الاسطبل
الاسطوانات
الاسطورة
الاسطول
الاسعاف
الاسف
الاسفل
الاسلاك
الاسلحة
الاسلحه
الاسلوب
الاسم
الاسماء
الاسماك
الاسنان
الاسهل
الاسهم
الاسوء
الاسوأ
الاسواء
الاسود
الاشارات
الاشارة
الاشاره
الاشاعات
الاشباح
الاشتباك
الاشتراك
الاشجار
الاشخاص
الاشرار
الاشعاع
الاشعة
الاشهر
الاشياء
الاصابة
الاصابع
الاصبع
الاصدقاء
الاصطدام
الاصطناعي
الاصطناعية
الاصغر
الاصفر
الاصل
الاصلي
الاصلية
الاصوات
الاضاءة
الاضافي
الاضافية
الاضرار
الاضطراب
الاضطرابات
الاضواء
الاطار
الاطارات
الاطباء
الاطباق
الاطفاء
الاطفال
الاطلاع
الاطلاق
الاطمئنان
الاطوار
الاعتبار
الاعتداء
الاعتذار
الاعتراض
الاعتراف
الاعتقاد
الاعتقال
الاعتماد
الاعتناء
الاعداء
الاعدام
الاعراض
الاعشاب
الاعصاب
الاعصار
الاعضاء
الاعلام
الاعلان
الاعلانات
الاعلى
الاعمال
الاغاني
الاغبياء
الاغتصاب
الاغتيال
الاغراض
الاغلاق
الاغلب
الاغنياء
الاغنية
الاغنيه
الاف
الافتتاح
الافتتاحية
الافتراض
الافراج
الافضل
الافطار
الافعال
الافعى
الافكار
الافلام
الاقتباس
الاقتحام
الاقتراب
الاقتراح
الاقتراع
الاقتصاد
الاقتصادي
الاقتصادية
الاقدام
الاقل
الاقلاع
الاكاديمية
الاكاذيب
الاكبر
الاكتئاب
الاكتشاف
الاكثر
الاكسجين
الاكل
الالاف
الالة
الالتحاق
الالتزام
الالتفاف
الالتقاء
الالتهاب
الالعاب
الالكتروني
الالكترونية
الالم
الالمان
الالماني
الالمانية
الاله
الالهة
الالوان
الالي
الام
الاماكن
الامام
الامامي
الامامية
الامان
الامبراطور
الامبراطورية
الامتحان
الامتحانات
الامتناع
الامتنان
الامتياز
الامر
الامرأة
الامراض
الامريكان
الامريكى
الامريكي
الامريكية
الامريكيه
الامريكيين
الامس
الامساك
الامطار
الامكان
الامل
الامم
الامن
الامنية
الامهات
الاموات
الامواج
الاموال
الامور
الامير
الاميرة
الاميره
الان
الانابيب
الانبوب
الانتاج
الانتباه
الانتحار
الانتخابات
الانتخابية
الانتربول
الانترنت
الانتشار
الانتصاب
الانتصار
الانتظار
الانتقال
الانتقام
الانتهاء
الانجليز
الانجليزي
الانجليزية
الانجليزيه
الانجيل
الانحاء
الانحراف
الانحناء
الاندفاع
الاندماج
الانذار
الانزلاق
الانسان
الانسانية
الانسة
الانسحاب
الانسه
الانصراف
الانضباط
الانضمام
الانطباع
الانطلاق
الانظار
الانف
الانفاق
الانفجار
الانفجارات
الانفرادي
الانفصال
الانفلونزا
الانقاذ
الانقراض
الانقلاب
الانكليزية
الانهيار
الانوار
الانواع
الاهانة
الاهتمام
الاهداف
الاهم
الاهمية
الاهي
الاوامر
الاوان
الاوراق
الاوسط
الاوضاع
الاوغاد
الاوقات
الاول
الاولاد
الاولى
الاولي
الاولية
الايام
الايجار
الايدي
الايرلندي
الايس
الايسر
الايطالي
الايطالية
الايقاع
الايمان
الايمن
البازلاء
البدلاء
البدلات
البطولات
البلاء
البلاد
البلازما
البلاستيك
البلاستيكي
البلاستيكية
البلاط
البلاغ
البلاك
البلايين
التاكيلا
التساؤلات
التسجيلات
التعديلات
التكيلا
التلاعب
التلال
التلاميذ
التيكيلا
الثلاث
الثلاثاء
الثلاثة
الثلاثه
الثلاثون
الثلاثي
الثلاثية
الثلاثين
الثلاثينات
الثلاثينيات
الثلاجة
الثلاجه
الجلاد
الجلالة
الجلاله
الجميلات
الجنرالات
الجولات
الحافلات
الحالات
الحفلات
الحلاق
الحلاقة
الحملات
الخلاء
الخلاص
الخلاصة
الخلاط
الخلاف
الخلافات
الخلافة
الخلايا
الدخلاء
الدلائل
الدلافين
الدولاب
الدولار
الدولارات
الرجلان
الرحلات
الزلازل
الزملاء
السجلات
السلاح
السلاحف
السلاسل
السلالة
السلالم
السلام
السلامة
السلامه
الشكولاتة
الشلال
الشلالات
الشوكولا
الشوكولاتة
الشوكولاته
الشيكولاتة
الشيكولاته
الصلاة
الصلاحيات
الصلاحية
الطاولات
الطفلان
الطلاء
الطلاب
الطلاق
الظلال
الظلام
العائلات
العاملات
العجلات
العضلات
العطلات
العقلانية
العلاج
العلاجات
العلاجية
العلاقات
العلاقة
العلاقه
العلامات
العلامة
العلامه
العملاء
العملات
العملاق
العملاقة
العميلان
الغزلان
الغلاف
الغلام
الغلاية
الغوريلا
الغيلان
الفانيلا
الفضلات
الفلاح
الفلاحين
الفلاسفة
الفلاش
الفولاذ
الفيلا
القبلات
القلائل
القلادة
الكابلات
الكلاب
الكلاسيكي
الكلاسيكية
الكلام
الكولا
اللا
اللائحة
اللائق
اللائي
اللاتي
اللاتيني
اللاتينية
اللاجئين
اللازانيا
اللازم
اللازمة
اللاسلكي
اللاسلكية
اللاصق
اللاصقة
اللاعب
اللاعبون
اللاعبين
اللافتات
اللافتة
اللامع
اللامعة
اللامكان
اللاوعي
المأكولات
المؤهلات
المجالات
المجاملات
المجلات
المحاولات
المحلاة
المحلات
المخللات
المسلسلات
المشكلات
المظلات
المعادلات
المعاملات
المقابلات
المقاتلات
المقالات
المقبلات
المقلاة
الملأ
الملاءات
الملائكة
الملائم
الملائمة
الملابس
الملاحة
الملاحظات
الملاحظة
الملاحقة
الملاذ
الملاريا
الملازم
الملازمة
الملاعين
الملاك
الملاكم
الملاكمة
الملام
الملامة
الملاهي
الملايين
الممثلات
المهملات
المواصلات
الميلاد
النبلاء
النزلاء
الهلاك
الهلال
الهلام
الوكالات
الوكلاء
الولاء
الولادة
الولاده
الولايات
الولاية
الولايه
امتلاك
املأ
انجيلا
انطلاق
انفصلا
انقلاب
اهلا
اولا
اولائك
اولاد
اولادي
ايزابيلا
ايلا
ايلاند
ايلاي
بأطلاق
بألا
بإخلاء
بإخلاص
بإصلاح
بإطلاق
بإعلان
بإغلاق
بازلاء
باطلاق
بالآخر
بالآخرين
بالأبيض
بالأتصال
بالأحداث
بالأحرى
بالأحمر
بالأخبار
بالأخص
بالأدلة
بالأذى
بالأرجاء
بالأرض
بالأرقام
بالأساس
بالأسبوع
بالأسرار
بالأسف
بالأسفل
بالأسلحة
بالأسى
بالأشباح
بالأشخاص
بالأشعة
بالأشياء
بالأصفاد
بالأصل
بالأضافة
بالأطفال
بالأعضاء
بالأعلى
بالأعلي
بالأعمال
بالأفضل
بالأفكار
بالأفلام
بالأكاذيب
بالأكل
بالألعاب
بالألم
بالألمانية
بالألوان
بالأمام
بالأمان
بالأمر
بالأمس
بالأمكان
بالأمل
بالأمن
بالأموال
بالأمور
بالأنحاء
بالأيام
بالأيدي
بالإتصال
بالإثارة
بالإجابة
بالإجماع
بالإحباط
بالإحراج
بالإختيار
بالإرتياح
بالإسبانية
بالإسعاف
بالإسم
بالإشارة
بالإضافة
بالإضافه
بالإطراء
بالإعتبار
بالإعجاب
بالإعدام
بالإعلان
بالإمكان
بالإنتحار
بالإنترنت
بالإنتظار
بالإنتقال
بالإنتقام
بالإنجليزية
بالإنضمام
بالإهانة
بالإهتمام
بالإيمان
بالا
بالابتعاد
بالاتجاه
بالاتصال
بالاختيار
بالارتياح
بالارد
بالارض
بالاس
بالاستياء
بالاسعاف
بالاسف
بالاسفل
بالاسم
بالاشمئزاز
بالاشياء
بالاضافة
بالاضافه
بالاطفال
بالاعتبار
بالاعلى
بالاغان
بالاقتراب
بالامان
بالامر
بالامس
بالامكان
بالانتحار
بالانتظار
بالانتقال
بالانجليزية
بالانضمام
بالاهتمام
بالتلاعب
بالسلاح
بالسلاسل
بالسلام
بالصلاة
بالطلاق
بالظلام
بالعلاج
بالعلاقات
بالعلاقة
بالكلام
بالملابس
بالملايين
بالولاء
بالولادة
بالولايات
باميلا
باولا
بثلاث
بثلاثة
بخلاف
بدلا
بدلات
بدولار
بديلا
بروتوكولات
بريسيلا
بسجلات
بسلاح
بسلاحك
بسلاسة
بسلام
بسلامة
بشكلا
بطلا
بطلاء
بطلاقة
بطولات
بعقلانية
بعلاج
بعلاقة
بعلاقتنا
بكلا
بكلام
بكلامك
بكلامي
بلا
بلاء
بلاءا
بلات
بلاد
بلادك
بلادنا
بلاده
بلادهم
بلادي
بلازا
بلازما
بلاستيك
بلاستيكي
بلاستيكية
بلاط
بلاغ
بلاغا
بلاك
بلاكويل
بلاكي
بلال
بلانت
بلانش
بلانك
بلانكا
بلانيت
بلاه
بلاي
بلاير
بلايك
بلاين
بلايين
بملابس
بملاحقة
بملايين
بهؤلاء
بورتلاند
بولا
بولاية
بيلا
بيلار
بيلامي
بيلانت
تاكيلا
تايلا
تايلاند
تتلاشى
تتلاعب
تحاولان
تخيلات
تسجيلات
تعالا
تعديلات
تعملان
تفضلا
تفعلا
تفعلان
تفعلانه
تقابلا
تقولان
تكيلا
تلائم
تلاحظ
تلاحظي
تلاحظين
تلاحق
تلاحقني
تلاشت
تلاشى
تلاعب
تلاعبت
تلال
تلامس
تلاميذ
تملأ
تيسلا
تيكيلا
ثقيلا
ثلاث
ثلاثاء
ثلاثة
ثلاثتكم
ثلاثتنا
ثلاثتهم
ثلاثمائة
ثلاثه
ثلاثون
ثلاثي
ثلاثية
ثلاثين
ثلاجة
ثملا
جزيلا
جلاكتيكا
جلالة
جلالتك
جلالته
جلالتها
جمالا
جميلا
جميلات
جولات
حافلا
حافلات
حالا
حالات
حالاته
حاملا
حاولا
حفلا
حفلات
حلا
حلاق
حلاقة
حلاوة
حمالات
خجلا
خجلان
خجولا
خلا
خلاص
خلاصة
خلاف
خلافا
خلافات
خلافاتنا
خلال
خلالك
خلاله
خلالها
خلالهم
خلالي
خلايا
دارلا
دالاس
دخلاء
دراكولا
دلائل
دلالة
دليلا
دوجلاس
دوغلاس
دولا
دولاب
دولار
دولارا
دولارات
دولارين
دولان
ديكلان
ديلا
ديلان
ديلاني
ديلاوير
رجالا
رجلا
رجلان
رحلات
رطلا
رولاند
زالا
زملاء
زملائك
زملائه
زملائي
زولا
زويلا
سؤالا
سالازار
سايلار
سبيلا
ستفعلان
ستلاحظ
ستيلا
سجلات
سجلاتك
سجلاته
سكوتلاند
سكوتلاندا
سلاتر
سلاح
سلاحا
سلاحف
سلاحك
سلاحه
سلاحي
سلاسل
سلالة
سلالم
سلام
سلامة
سلامتك
سلامته
سلامتها
سلامتي
سلامي
سلاي
سلايد
سندريلا
سهلا
سولانو
سيلا
سيلاحظ
سيلاس
شكلا
شلال
شلالات
شمالا
شوكولا
شوكولاتة
شوكولاته
شيكولاتة
شيلا
صالات
صلابة
صلاة
صلات
صلاح
صلاحيات
صلاحية
طاولات
طفلا
طفلان
طلاء
طلاب
طلابك
طلابي
طلاق
طلاقك
طلاقي
طلال
طويلا
ظلال
ظلام
عائلات
عائلاتنا
عائلاتهم
عاجلا
عادلا
عاقلا
عاملا
عجلات
عدلا
عضلات
عضلاتك
عضلاته
عضلاتي
عطلات
عقلاني
عقلانية
علاء
علاج
علاجا
علاجات
علاجك
علاجه
علاجها
علاجي
علاجية
علاقات
علاقاتك
علاقاتي
علاقة
علاقتك
علاقتكم
علاقتكما
علاقتنا
علاقته
علاقتها
علاقتهم
علاقتهما
علاقتي
علاقه
علام
علامات
علامة
علامتك
علامه
علاوة
عملا
عملاء
عملائك
عملائنا
عملائي
عملات
عملاق
عملاقة
عميلا
عميلان
غالاغر
غلاديس
غلاس
غلاف
غلام
غواتيمالا
غوريلا
فاشلا
فاعلا
فالآن
فالأمر
فانيلا
فشلا
فضلا
فضلات
فعلا
فلا
فلابد
فلاح
فلاد
فلاديمير
فلاش
فلاك
فلانتين
فلاندرز
فلاي
فنزويلا
فيلا
فيلادلفيا
فيلاديلفيا
فيولا
قائلا
قاتلا
قالا
قبلا
قبلات
قبلاتي
قتالا
قتلا
قتيلا
قلادة
قليلآ
قليلا
قولا
كابلان
كاديلاك
كارلا
كارلايل
كارميلا
كارولاين
كارولاينا
كالآخرين
كالأحمق
كالأطفال
كالأيام
كالاهان
كالكلاب
كالملاك
كاملا
كاميلا
كايلا
كسلاح
كعلامة
كلأ
كلا
كلاب
كلارا
كلارك
كلاركسون
كلارنس
كلاري
كلاريس
كلاريسا
كلارينس
كلاسيكي
كلاسيكية
كلاكما
كلام
كلاما
كلامك
كلامه
كلامها
كلامى
كلامي
كلانا
كلاهما
كلاود
كلاوديا
كلاوس
كلاي
كلايتون
كلايد
كلاير
كلايف
كلاين
كليفلاند
كهؤلاء
كولا
كيلا
لآ
لآتي
لآخذ
لآخر
لآل
لآلاف
لآلة
لآن
لأ
لأبحث
لأبدأ
لأبعد
لأبقى
لأبني
لأبي
لأبيك
لأتأكد
لأتحدث
لأتصل
لأتعامل
لأتفقد
لأتكلم
لأتمكن
لأثبت
لأجد
لأجعل
لأجعلك
لأجعله
لأجعلها
لأجل
لأجلب
لأجلك
لأجلكم
لأجلنا
لأجله
لأجلها
لأجلهم
لأجلى
لأجلي
لأجيال
لأحاول
لأحد
لأحدكم
لأحدهم
لأحصل
لأحضار
لأحضر
لأحظى
لأحمي
لأخبار
لأخبر
لأخبرك
لأخبركم
لأخبره
لأخبرها
لأختك
لأختي
لأخذ
لأخذك
لأخذه
لأخذها
لأخذي
لأخر
لأخرج
لأخرى
لأخي
لأخيك
لأداء
لأدخل
لأدفع
لأذهب
لأراك
لأراه
لأربع
لأربعة
لأرض
لأرى
لأري
لأريك
لأسأل
لأسألك
لأسابيع
لأساعد
لأساعدك
لأسباب
لأسبوع
لأسبوعين
لأستطيع
لأسفل
لأسمح
لأسمع
لأشاهد
لأشتري
لأشخاص
لأشرح
لأشعر
لأشكرك
لأشهر
لأشياء
لأصبح
لأصحاب
لأصدقائك
لأصدقائي
لأصل
لأصنع
لأضع
لأطفال
لأطفالك
لأطفالنا
لأطفالي
لأطلاق
لأطلب
لأطمئن
لأطول
لأظهر
لأعادة
لأعتذر
لأعتني
لأعثر
لأعرض
لأعرف
لأعضاء
لأعطيك
لأعلم
لأعلى
لأعمال
لأعمل
لأعوام
لأعود
لأعيد
لأعيش
لأغراض
لأغنية
لأغير
لأفضل
لأفعل
لأفعله
لأفعلها
لأفكر
لأفهم
لأقابل
لأقتل
لأقدم
لأقرب
لأقصى
لأقضي
لأقل
لأقلق
لأقول
لأقوله
لأقوم
لأكبر
لأكتب
لأكتشف
لأكثر
لأكل
لأكون
لألعب
لألف
لألفاظك
لألقي
لأم
لأماكن
لأمر
لأمرك
لأمره
لأمرها
لأمرهم
لأمري
لأمريكا
لأمك
لأمه
لأموت
لأمور
لأمي
لأميال
لأن
لأناس
لأنام
لأنة
لأنفسكم
لأنفسنا
لأنفسهم
لأنقاذ
لأنقذ
لأنك
لأنكم
لأنكما
لأنكي
لأننا
لأننى
لأنني
لأنه
لأنها
لأنهم
لأنهما
لأنهي
لأنى
لأني
لأهتم
لأوامر
لأوانه
لأول
لأولئك
لأى
لأي
لأيام
لأية
لأيجاد
لأين
لإبعاد
لإبقاء
لإبقائك
لإبقائه
لإبن
لإبنتي
لإبنك
لإبني
لإتخاذ
لإتمام
لإثارة
لإثبات
لإجتماع
لإجراء
لإحتساء
لإحداث
لإحدى
لإحضار
لإحضارك
لإحضاره
لإحضارها
لإخبار
لإخبارك
لإخباري
لإختبار
لإختراق
لإختيار
لإخراج
لإخراجك
لإخراجه
لإخفاء
لإخلاء
لإدارة
لإدخال
لإرتداء
لإرتكاب
لإرسال
لإرضاء
لإزالة
لإزعاجك
لإستخدام
لإستعادة
لإستعمال
لإسقاط
لإشعال
لإصابة
لإصدار
لإصلاح
لإطعام
لإطلاق
لإظهار
لإعادة
لإعادته
لإعداد
لإعطاء
لإعطائك
لإعطائي
لإعلان
لإغلاق
لإفساد
لإقامة
لإقناع
لإكتشاف
لإكمال
لإلتقاط
لإلغاء
لإلقاء
لإمرأة
لإن
لإنتاج
لإنجاز
لإنشاء
لإنقاذ
لإنقاذك
لإنقاذنا
لإنقاذه
لإنقاذها
لإنقاذي
لإنك
لإننا
لإنني
لإنه
لإنها
لإنهاء
لإنهم
لإني
لإيجاد
لإيجاده
لإيجادها
لإيذاء
لإيصال
لإيقاف
لإيقافه
لئلا
لا
لا.لا
لاأحد
لاأدري
لاأريد
لاأستطيع
لاأصدق
لاأظن
لاأعتقد
لاأعرف
لاأعلم
لاأفهم
لاأهتم
لائحة
لائق
لائقا
لائقة
لاا
لااا
لاااا
لااحد
لااريد
لااستطيع
لااعتقد
لااعرف
لااعلم
لابأس
لاباس
لابد
لابن
لابنتك
لابنتي
لابنك
لابني
لاتبدو
لاتتحدث
لاتتحرك
لاتحاول
لاتحتاج
لاتخاذ
لاتخبرني
لاتدع
لاتذهب
لاتذهبي
لاتريد
لاتريدين
لاتزال
لاتستطيع
لاتستطيعين
لاتصالك
لاتعرف
لاتعرفين
لاتعلم
لاتعلمين
لاتعمل
لاتفعل
لاتفعلي
لاتفكر
لاتفهم
لاتقل
لاتقلق
لاتقلقى
لاتقلقي
لاتقم
لاتقول
لاتقولي
لاتقوم
لاتكن
لاتكون
لاتكوني
لاتملك
لاتنسى
لاتنظر
لاتهتم
لاتوجد
لاتيمر
لاتيني
لاتينية
لاتيه
لاثبات
لاثنين
لاجتماع
لاجراء
لاجل
لاجلك
لاجله
لاجلي
لاحاجة
لاحتساء
لاحد
لاحصل
لاحضار
لاحظ
لاحظت
لاحظتم
لاحظته
لاحظتي
لاحظنا
لاحظوا
لاحق
لاحقا
لاخبرك
لاختبار
لاختراق
لاختيار
لاخذ
لاخر
لاداعي
لادن
لاذع
لارا
لارتداء
لارتكاب
لارس
لارسن
لارسون
لاركن
لاروش
لارى
لاري
لاريسا
لازاروس
لازال
لازالت
لازالوا
لازانيا
لازلت
لازلتي
لازلنا
لازلو
لازم
لاس
لاستخدام
لاستدعاء
لاستعادة
لاسفل
لاسلكي
لاسم
لاسي
لاشئ
لاشك
لاشىء
لاشي
لاشيء
لاشيئ
لاصق
لاصقة
لاصلاح
لاطلاق
لاظهار
لاعادة
لاعب
لاعبا
لاعبة
لاعبي
لاعبين
لاعرف
لاعلى
لاعليك
لافاييت
لافتات
لافتة
لافعل
لافون
لافيرن
لاقول
لاكتشاف
لاكثر
لاكروس
لاكس
لاكن
لاكون
لاكوود
لاكي
لالا
لالالا
لالتقاط
لام
لاما
لامار
لامب
لامبرت
لامر
لامرأة
لامزيد
لامشكلة
لامع
لامعة
لان
لانا
لانة
لانج
لانجلي
لاند
لاندري
لاندون
لاندي
لانريد
لانزال
لانس
لانستطيع
لانسيلوت
لانعرف
لانعلم
لانغ
لانغستون
لانغلي
لانقاذ
لانك
لانكم
لانملك
لاننا
لاننى
لانني
لانه
لانها
لانهاء
لانهم
لانى
لاني
لانيستر
لاو
لاوري
لاوسون
لاول
لاى
لاي
لايبدو
لايت
لايجاد
لايجب
لايحب
لايريد
لايريدون
لايزا
لايزال
لايستحق
لايستطيع
لايستطيعون
لايسي
لايصدق
لايعرف
لايعرفون
لايعلم
لايعمل
لايعني
لايف
لايقاف
لايك
لايكون
لايل
لايلا
لايم
لايمكن
لايمكنك
لايمكنكم
لايمكننا
لايمكننى
لايمكنني
لايمكنه
لايمكنها
لايمكنهم
لايمكني
لايملك
لاين
لاينبغي
لاينوس
لايهم
لايهمني
لايوجد
لايون
لايونيل
لثلاث
لثلاثة
لثلاثين
لحالات
لحفلات
لسجلات
لسلاح
لعلاج
لعلاقة
لعلاقتنا
لكلا
لكلاكما
لكلام
لكلامك
لكلانا
لكيلا
للآخر
للآخرين
للآسف
للآلهة
للآمال
للآن
للآنسة
للأب
للأبد
للأحتفال
للأحداث
للأخبار
للأخرين
للأدوية
للأذى
للأرض
للأرواح
للأسباب
للأسبوع
للأسف
للأسفل
للأسلحة
للأسوأ
للأشخاص
للأشياء
للأصدقاء
للأطباء
للأطفال
للأعصاب
للأعضاء
للأعلى
للأعمال
للأفضل
للأفلام
للأكل
للألعاب
للألم
للأم
للأمام
للأمان
للأمر
للأمراض
للأمل
للأمم
للأمن
للأمور
للأمير
للأن
للأهتمام
للأوامر
للأولاد
للأيام
للإبتعاد
للإبحار
للإتصال
للإجابة
للإجتماع
للإحتفال
للإحتياط
للإختباء
للإختبار
للإدارة
للإدلاء
للإستجواب
للإستحمام
للإستخبارات
للإستماع
للإستمرار
للإشارة
للإشمئزاز
للإصابة
للإصلاح
للإطاحة
للإطلاق
للإطمئنان
للإعتذار
للإعتراف
للإعتقاد
للإعتناء
للإعجاب
للإعلان
للإفطار
للإقامة
للإقلاع
للإله
للإمساك
للإنتباه
للإنتظار
للإنتقال
للإنتقام
للإنسان
للإنضمام
للإنطلاق
للإنقاذ
للإهتمام
للإيجار
للإيقاع
للا
للابتعاد
للابد
للاتصال
للاجتماع
للاحتفال
للاختباء
للاختبار
للاستجواب
للاستحمام
للاستخدام
للاسترخاء
للاستماع
للاستمتاع
للاسف
للاسفل
للاشمئزاز
للاطفال
للاطمئنان
للاعتذار
للاعتراف
للاعتقاد
للاعتناء
للاعجاب
للاعلى
للاغتصاب
للامام
للامر
للانتظار
للانتقال
للانتقام
للانضمام
للانطلاق
للاهتمام
للبلاد
للتلاعب
للثلاثة
للحفلات
للخلاص
للسلاح
للسلام
للصلاة
للطلاب
للطلاق
للعلاج
للعلاقات
للعملاء
للكلاب
للكلام
للملابس
للولادة
للولايات
للولاية
لملابس
لملايين
لهؤلاء
لوريلاي
لولا
لولاك
لولاي
لولاية
ليلا
ليلاند
مأكولات
مؤهلا
مؤهلات
ماالأمر
مارلا
ماريلاند
مالأمر
مالا
مالارد
مالامر
مانديلا
مبالاة
متعادلان
متلازمة
مثالا
مثلا
مثيلا
مجالا
مجالات
مجلات
مجهولا
محاولا
محاولات
محتملا
محلاة
محلات
مذهلا
مسؤولا
مسئولا
مستحيلا
مستقبلا
مسلسلات
مشغولا
مشكلات
مطولا
معاملات
معدلات
معقولا
مغفلا
مقابلات
مقالا
مقالات
مقبلات
مقبولا
مقتولا
مقلاة
مكلارين
ملأ
ملأت
ملائكة
ملائم
ملائما
ملائمة
ملابس
ملابسك
ملابسكم
ملابسنا
ملابسه
ملابسها
ملابسهم
ملابسى
ملابسي
ملاحظات
ملاحظاتك
ملاحظاتي
ملاحظة
ملاحظتك
ملاحظه
ملاحقة
ملاحقتي
ملاذ
ملاذا
ملازم
ملاعب
ملاعين
ملاك
ملاكا
ملاكم
ملاكمة
ملاكي
ملامح
ملاهي
ملايين
مماثلا
ممثلا
مملا
منزلا
منشغلا
منفصلان
مهلا
مولاتي
مولان
مولانا
مولاى
مولاي
ميريلاند
ميكايلا
ميكيلا
ميلا
ميلاد
ميلادك
ميلاده
ميلادها
ميلادى
ميلادي
ميلان
ميلانو
ميلاني
نبلاء
نبيلا
نزولا
نلاحظ
نلاحق
نولا
نولان
نيكلاوس
نيكولا
نيكولاس
نيكولاي
هؤلا
هؤلاء
هاؤلاء
هائلا
هارلان
هايلاند
هلا
هلام
هولا
هولاء
هولاند
هيلاري
وألا
وإطلاق
وإلا
والآخر
والآخرون
والآخرين
والآن
والآنسة
والأب
والأبيض
والأخر
والأخرى
والأخوات
والأخير
والأخيرة
والأرض
والأسلحة
والأسوأ
والأسود
والأشخاص
والأشياء
والأصدقاء
والأطفال
والأفضل
والأكثر
والألم
والأم
والأمر
والأمل
والأمن
والأمهات
والأمور
والأن
والأهم
والأولاد
والا
والابن
والاخر
والاس
والاسترخاء
والاستماع
والاشياء
والاطفال
والامر
والان
والانتظار
والثلاثون
والثلاثين
والسلام
والظلام
والعلاج
والكلاب
والملابس
وبالإضافة
وبدلا
وبلا
وثلاث
وثلاثة
وثلاثون
وثلاثين
وخلال
وسهلا
وصلا
وصولا
وعلاوة
وكالات
وكلا
وكلاء
وكلانا
وكلاهما
ولأجل
ولأكون
ولأن
ولأنك
ولأنني
ولأنه
ولأول
ولأي
ولا
ولاء
ولائك
ولائي
ولابد
ولاحظت
ولاحقا
ولادة
ولادتك
ولادته
ولادتها
ولادتي
ولازال
ولازلت
ولاعة
ولاكن
ولايات
ولاية
ولايوجد
وللأبد
وللأسف
وملابس
وهؤلاء
ويلا
ويلارد
ويلاه
ياإلاهي
يالا
ياللأسف
يتلاشى
يتلاعب
يحاولان
يعملان
يفعلان
يقولان
يلا
يلائم
يلائمك
يلاحظ
يلاحظوا
يلاحق
يلاحقك
يلاحقنا
يلاحقني
يملأ
يولاندا`.split("\n");
const ARAMB=new Set(`آل
آلن
آمال
أسالك
أل
ألبي
ألم
ألمك
ألمه
ألمي
ألن
ألى
ألي
ألين
ادخال
ال
الأحد
الا
الاحد
البالغ
البنك
البني
التعرف
التعلم
الثالث
الثالثة
الثالثه
الثبات
الجراء
الجلي
الحاجة
الحد
الحظ
الحق
الخالص
الركن
الزم
السم
السي
الشئ
الشك
الشىء
الشي
الشيء
الشيئ
الصالة
الطالب
الطلاق
العادة
العالقة
العب
العمالقة
الغالية
الفتات
الفعل
القول
الكثر
الكس
الكون
اللا
الم
الما
المالحة
المالك
المر
المرأة
المزيد
المشكلة
المقالة
الن
النزال
الو
الوالدة
الى
الي
اليك
اليل
الين
اليهم
انفصال
بال
بالغ
بالغا
بالك
باله
بالي
ثالث
ثالثة
حال
خال
خالص
خاليا
رجال
زوال
سالم
سالمة
سالي
صالة
صالح
طالب
عالج
عالقة
عالم
عالمة
عالمه
عمال
عمالقة
فال
فالنتين
فالي
فعال
قتال
كال
كالب
كالي
كالين
ليال
مالك
مالكي
مثال
محالة
مقالة
هال
وال
والدة
والدتك
والدته
والدتها
والدتي
يال`.split("\n"));
const ARFIX=new Set(ARDICT);
function fixWordAr(w){const base=w.replace(/[.,،؛:!؟()\[\]«»"'\-—–]/g,"");if(!base||!/[\u0621-\u064A]/.test(base))return w;
 if(base==="\u0627\u0644")return w.replace(base,"\u0644\u0627");
 if(ARAMB.has(base))return w;
 if(base[0]==="\u0627"&&base[1]==="\u0644")return w;
 let s=base;for(let i=0;i<s.length-1;i++){const c=s[i];
  if((c==="\u0627"||c==="\u0623"||c==="\u0625"||c==="\u0622")&&s[i+1]==="\u0644"){const cand=s.slice(0,i)+"\u0644"+c+s.slice(i+2);if(ARFIX.has(cand)){s=cand;i++}}}
 return s===base?w:w.replace(base,s)}
const fixLineAr=t=>t.split(/(\s+)/).map(x=>/\s/.test(x)?x:fixWordAr(x)).join("");
function pdfLines(items){
 const its=(items||[]).filter(i=>i&&i.str&&i.str.trim());
 if(!its.length)return "";
 const rows=[];
 for(const it of its){const tr=it.transform||[0,0,0,10,0,0];const x=tr[4],y=tr[5],h=Math.abs(tr[3])||10;
  let row=rows.find(r=>Math.abs(r.y-y)<=Math.max(2,h*0.45));
  if(!row){row={y:y,items:[]};rows.push(row)}
  row.items.push({s:it.str,x:x,h:h,w:Math.abs(it.width||0)})}
 rows.sort((a,b)=>b.y-a.y);
 const out=[];
 for(const r of rows){
  const all=r.items.map(i=>i.s).join("");
  const ar=(all.match(/[\u0600-\u06FF]/g)||[]).length,la=(all.match(/[A-Za-z]/g)||[]).length;
  const rtl=ar>la;
  const seq=r.items.slice().sort((a,b)=>rtl?(b.x-a.x):(a.x-b.x));
  let line="";
  for(let i=0;i<seq.length;i++){const it=seq[i];
   if(i>0){const pv=seq[i-1];
    const gap=rtl?(pv.x-(it.x+it.w)):(it.x-(pv.x+pv.w));
    const need=gap>Math.max(1,(it.h||10)*0.18);
    if(need&&!/\s$/.test(line)&&!/^\s/.test(it.s))line+=" "}
   line+=it.s}
  line=line.replace(/[\u200e\u200f\u202a-\u202e]/g,"").replace(/\s+/g," ").trim().normalize("NFKC").trim();
  if(line)out.push(fixLineAr(fixLig(line)))}
 for(let i=1;i<out.length;i++){const m=out[i].match(/^([.،؛:!؟]+)\s*(.*)$/);
  if(m&&!/[.،؛:!؟]$/.test(out[i-1])){out[i-1]=out[i-1]+m[1];out[i]=m[2]}}
 return out.filter(x=>x&&x.trim()).join("\n")}
const fixLig=t=>t.replace(/\u0627[\u0623\u0625\u0622]\u0644/g,m=>"\u0627\u0644"+m[1]);
const ARW={صفر:0,واحد:1,واحده:1,اثنان:2,اثنين:2,اثنتان:2,اثنتين:2,ثلاثه:3,ثلاث:3,اربعه:4,اربع:4,خمسه:5,خمس:5,سته:6,ست:6,سبعه:7,سبع:7,ثمانيه:8,ثمان:8,تسعه:9,تسع:9,عشر:10,عشره:10,عشرون:20,عشرين:20,ثلاثون:30,ثلاثين:30,اربعون:40,اربعين:40,خمسون:50,خمسين:50,ستون:60,ستين:60,سبعون:70,سبعين:70,ثمانون:80,ثمانين:80,تسعون:90,تسعين:90};
const AHUND={مائه:100,مئتان:200,مائتان:200,مئتين:200,مائتين:200,ثلاثمائه:300,ثلاثمئه:300,اربعمائه:400,خمسمائه:500,ستمائه:600,سبعمائه:700,ثمانمائه:800,ثمانمئه:800,تسعمائه:900,تسعمئه:900};
const ASCALE={الف:1e3,الاف:1e3,الفان:2e3,الفين:2e3,مليون:1e6,مليونان:2e6,ملايين:1e6,مليونين:2e6,مليار:1e9};
function _arPrep(s){return String(s||"").replace(/[\u064B-\u0652\u0670\u0640]/g,"").replace(/[إأآٱ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/[^\u0621-\u064A\s]/g," ")}
function _intOf(s){const toks=_arPrep(s).split(/\s+/).filter(Boolean);let tot=0,cur=0,seen=false;
 for(const raw of toks){const t=raw.replace(/^(و|ف|ب)/,"");
  if(ARW[t]!=null){cur+=ARW[t];seen=true}
  else if(AHUND[t]!=null){cur+=AHUND[t];seen=true}
  else if(ASCALE[t]!=null){tot+=(cur||1)*ASCALE[t];cur=0;seen=true}}
 return seen?tot+cur:null}
function wordsToNum(s){const raw=String(s||"");const gi=raw.indexOf("جنيه");
 if(gi>0){const a=_intOf(raw.slice(0,gi));if(a!=null){const b=_intOf(raw.slice(gi+5));return b!=null?a+b/100:a}}
 return _intOf(raw)}
function _numVal(d){const v=Number(String(d).replace(/[,\u066B]/g,"").replace(/[\u0660-\u0669]/g,c=>String(c.charCodeAt(0)-0x660)));return isFinite(v)?v:null}
function _fmtNum(v){try{return v.toLocaleString("en-US",{minimumFractionDigits:(v%1?2:0),maximumFractionDigits:2})}catch(e){return String(v)}}
function wordCheck(txt){
 const L=String(txt||"").split("\n");
 const NUM=/([0-9\u0660-\u0669][0-9\u0660-\u0669.,\/:\u066B\u066C]*[0-9\u0660-\u0669])\u061F/g;
 for(let i=0;i<L.length;i++){
  if(!/(جنيه|قرش|ريال|دولار|درهم|دينار|يورو)/.test(L[i]))continue;
  const w=wordsToNum(L[i].replace(/[0-9\u0660-\u0669][0-9\u0660-\u0669.,\/:\u066B\u066C]*\u061F?/g," "));
  if(w==null||w<1)continue;
  const cand=(line)=>{const ms=[...line.matchAll(NUM)].map(m=>m[0]);
   const ok=ms.filter(m=>{const v=_numVal(m.replace(/\u061F$/,""));return v!=null&&v>=w*0.5});
   return ok.length===1?ok[0]:null};
  let tgt=i, m=cand(L[i]);
  if(!m&&i>0){m=cand(L[i-1]);if(m)tgt=i-1}
  if(!m)continue;
  const d=m.replace(/\u061F$/,""), v=_numVal(d);
  if(Math.abs(v-w)<0.02)L[tgt]=L[tgt].replace(m,d);
  else L[tgt]=L[tgt].replace(m,m+" (بالحروف: "+_fmtNum(w)+")");
 }
 return L.join("\n");
}
function markNums(t){return String(t||"").replace(/([0-9\u0660-\u0669\u06F0-\u06F9]{2,}(?:[.,\u066B\u066C\/\-:][0-9\u0660-\u0669\u06F0-\u06F9]+)*)/g,m=>m+"؟")}
async function loadTess(){if(window.Tesseract)return;
 await new Promise((res,rej)=>{const s=document.createElement("script");s.src=new URL("tess/tesseract.min.js",location.href).href;s.onload=res;s.onerror=()=>rej(new Error("مكتبة قراءة الصور ماقدرتش تنزّل — جرّب تاني وانت على نت"));document.head.appendChild(s)})}
let _ocrW=null;
async function upImg(src){try{const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src});
  const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;
  if(!w||!h)return src;
  const k=w<1400?Math.min(2.5,1400/w):1;
  if(k<=1.05)return src;
  const cv=document.createElement("canvas");cv.width=Math.round(w*k);cv.height=Math.round(h*k);
  const cx=cv.getContext("2d");cx.imageSmoothingQuality="high";cx.drawImage(im,0,0,cv.width,cv.height);
  return cv.toDataURL("image/png")}catch(e){return src}}
async function ocrImg(src,onP){await loadTess();
 if(!_ocrW){const tb=new URL("tess/",location.href).href;_ocrW=await Tesseract.createWorker("ara+eng",1,{workerPath:tb+"worker.min.js",corePath:tb,langPath:tb,logger:m=>{if(onP&&m.status==="recognizing text")onP(Math.round((m.progress||0)*100))}})}
 const r=await _ocrW.recognize(await upImg(src));return String((r&&r.data&&r.data.text)||"")}
async function ocrPdf(pdf,onP){const n=Math.min(pdf.numPages,5);let out="";
 for(let p=1;p<=n;p++){onP&&onP("صفحة "+p+" من "+n+" — ");
  const pg=await pdf.getPage(p);const vp=pg.getViewport({scale:2});
  const cv=document.createElement("canvas");cv.width=vp.width;cv.height=vp.height;
  await pg.render({canvasContext:cv.getContext("2d"),viewport:vp}).promise;
  out+=await ocrImg(cv.toDataURL("image/jpeg",.9),onP)+"\n"}
 return out}
$("fDoc").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;hint("بقرا الملف... 📎");
 try{let txt="",ocrUsed=false,ocrPages="";
  if(/pdf$/i.test(f.name)||f.type==="application/pdf"){
   const lib=await import("https://cdn.jsdelivr.net/npm/pdfjs-dist@4.4.168/build/pdf.min.mjs");lib.GlobalWorkerOptions.workerSrc="https://cdn.jsdelivr.net/npm/pdfjs-dist@4.4.168/build/pdf.worker.min.mjs";
   const pdf=await lib.getDocument({data:await f.arrayBuffer()}).promise;
   const NP=Math.min(pdf.numPages,60);
   for(let p=1;p<=NP;p++){if(NP>1)hint("بقرا الصفحة "+p+" من "+NP+"... 📎");
    const pg=await pdf.getPage(p);const tc=await pg.getTextContent();txt+=pdfLines(tc.items)+"\n"}
   if(txt.replace(/\s+/g,"").length/Math.max(1,NP)<40){
    hint("الملف ده صور — بقراه بالـOCR، ممكن ياخد وقت... 🔍");
    txt=await ocrPdf(pdf,(m)=>hint("🔍 "+m));ocrUsed=true;if(pdf.numPages>5)ocrPages="أول ٥ صفحات من "+pdf.numPages}
  }else if(/^image\//i.test(f.type||"")||/\.(jpe?g|png|webp|bmp)$/i.test(f.name)){
   hint("الملف ده صورة — بقراه بالـOCR، ممكن ياخد وقت... 🔍");
   const du=await new Promise(res=>{const fr=new FileReader();fr.onload=()=>res(fr.result);fr.readAsDataURL(f)});
   txt=await ocrImg(du,(p)=>hint("🔍 بقرا الصورة... "+p+"٪"));ocrUsed=true
  }else if(/\.docx$/i.test(f.name)){
   if(!window.mammoth){await new Promise((res,rej)=>{const sc=document.createElement("script");sc.src="https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js";sc.onload=res;sc.onerror=()=>rej(new Error("مكتبة الوورد ماقدرتش تنزّل"));document.head.appendChild(sc)})}
   const r=await window.mammoth.extractRawText({arrayBuffer:await f.arrayBuffer()});txt=String(r.value||"")
  }else txt=await f.text();
  txt=txt.trim();
  if(!txt)throw new Error(ocrUsed?"الـOCR ماقدرش يطلع نص من الملف ده — جرّب صورة أوضح أو أقرب":"الملف مفيهوش نص يتقري (ممكن يكون صور). ابعته كصورة بـ 📷");
  const cut=txt.length>30000;
  if(ocrUsed){txt=markNums(txt);txt=wordCheck(txt)}
  const head=ocrUsed?"--- النص ده مستخرج بالـOCR من صورة، وممكن يكون فيه أخطاء في الحروف والأرقام ---\n--- كل رقم وراه «؟» معناه إن التطبيق مش متأكد منه — راجعه بنفسك ---\n":"";
  pendingDoc={name:f.name+(ocrUsed?" (OCR"+(ocrPages?" — "+ocrPages:"")+")":""),text:head+txt.slice(0,30000)};
  hint("📎 "+f.name+(ocrUsed?" — اتقري بالـOCR"+(ocrPages?" ("+ocrPages+")":"")+"، راجع الأرقام والحروف":"")+(cut?" (قريت أول ٣٠ ألف حرف بس)":"")+" جاهز. اكتب سؤالك أو دوس إرسال للتلخيص");
 }catch(er){hint("معرفتش أقرا الملف: "+(er.message||er))}};
function autosize(){const t=$("in");t.style.height="auto";t.style.height=Math.min(140,t.scrollHeight)+"px"}
$("in").oninput=autosize;
$("bSend").onclick=()=>{if(busy){ctl&&ctl.abort();return}const t=$("in").value;$("in").value="";autosize();send(t)};
$("in").onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey&&e.ctrlKey){e.preventDefault();$("bSend").click()}};
$("bNew").onclick=()=>{S.cur=null;cur();render();save()};
$("bMenu").onclick=()=>{const h=$("hist");h.innerHTML="";CH.forEach(c=>{const r=document.createElement("div");r.className="li";const b=document.createElement("b");b.textContent=c.t;b.onclick=()=>{S.cur=c.id;save();render();$("shHist").classList.remove("on")};const x=document.createElement("button");x.className="ib";x.textContent="🗑️";x.onclick=()=>{CH=CH.filter(z=>z.id!==c.id);if(S.cur===c.id)S.cur=null;save();$("bMenu").onclick()};r.append(b,x);h.appendChild(r)});if(!CH.length)h.textContent="لا يوجد محادثات";$("shHist").classList.add("on")};
$("cH").onclick=()=>$("shHist").classList.remove("on");
$("bSet").onclick=()=>{$("sModel").value=S.model;$("sVoice").value=S.voice;$("sLang").value=S.lang;$("sMem").value=S.mem||"";$("shSet").classList.add("on")};
$("cS").onclick=()=>{S.model=$("sModel").value;S.voice=$("sVoice").value;S.lang=$("sLang").value;S.mem=$("sMem").value.slice(0,800);save();$("shSet").classList.remove("on")};
$("bTools").onclick=()=>{$("shSet").classList.remove("on");renderTools();$("shTools").classList.add("on")};
$("tClose").onclick=()=>$("shTools").classList.remove("on");
$("tProbe").onclick=()=>{probeTools()};
$("bClr").onclick=()=>{if($("bClr").dataset.s){CH=[];S.cur=null;save();render();$("bClr").dataset.s="";$("bClr").textContent="مسح كل المحادثات";$("shSet").classList.remove("on")}else{$("bClr").dataset.s=1;$("bClr").textContent="اضغط تاني للتأكيد"}};
addEventListener("offline",()=>hint("مفيش إنترنت. رامبو أونلاين محتاج نت. "));
async function loadWatch(){try{
 const r=await fetch("data/watch-beit-elwatan.json?ts="+Date.now(),{cache:"no-store"});if(!r.ok)return;
 const j=await r.json();const items=(j.items||[]).slice(0,10);if(!items.length)return;
 const upd=String(j.updatedAt||"").slice(0,16).replace("T"," ");
 const bar=document.createElement("div");bar.className="watchbar";
 // «جديد» = الأخبار اللي اتضافت بعد آخر مرة رامي فتح المتابعة، مش رقم ثابت من الملف
 const SK="rambo.watch.seen."+(j.topic||"beit-elwatan");let seen=0;try{seen=Number(localStorage.getItem(SK)||0)||0}catch(e){}
 const unseen=items.filter(x=>{const t=Date.parse(x.firstSeen||"")||0;return !seen||t>seen}).length;
 const cnt=seen?unseen:(j.newCount||0);
 const sp=document.createElement("span");sp.textContent="📌 متابعة بيت الوطن — "+(cnt?"جديد: "+cnt:"مفيش جديد")+" · آخر خبر جديد: "+upd;
 const b=document.createElement("button");b.textContent="اعرض";
 b.onclick=()=>{try{localStorage.setItem(SK,String(Date.now()))}catch(e){}let txt="📌 متابعة بيت الوطن — آخر خبر جديد: "+upd+"\n\n";
  items.forEach((x,i)=>{txt+=(i+1)+". "+x.t+"\n   المصدر: "+(x.src||"")+(x.date?" · "+x.date:"")+"\n"});
  const c=cur();c.m.push({r:"assistant",c:txt});render();bar.remove();
  // لينكات المصادر بتتضاف كأزرار حقيقية، مش URL مشفّر وسط الكلام
  const lastB=$("log").lastElementChild;
  if(lastB){items.forEach((x)=>{let host=x.src||"";try{host=new URL(x.u).hostname.replace(/^www\./,"")}catch(e){}
   if(!host)return;const a=document.createElement("a");a.href=x.u;a.target="_blank";a.rel="noopener";
   a.textContent="🔗 افتح الخبر — "+host;a.style.cssText="display:inline-block;margin:4px 6px 0 0;color:#f4a11a;font-size:13px;text-decoration:none";
   lastB.appendChild(document.createElement("br"));lastB.appendChild(a)})}};
 bar.appendChild(sp);bar.appendChild(b);
 const log=$("log");if(log&&log.parentNode)log.parentNode.insertBefore(bar,log);
}catch(e){}}
modesUI();render();loadVids().then(()=>render());loadWatch();
setTimeout(()=>{try{recoverRec()}catch(e){}},2500);
{const al=$("aLang");al.value=S.alang||"auto";al.onchange=()=>{S.alang=al.value;save()}}

function __vsync(){try{var a=document.getElementById('verSet'),b=document.getElementById('verLine');if(a&&b)a.textContent=b.textContent}catch(e){}}
try{if(document.readyState!=='loading')__vsync();else document.addEventListener('DOMContentLoaded',__vsync)}catch(e){}
