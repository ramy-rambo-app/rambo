
"use strict";
const $=id=>document.getElementById(id);
const CF="https://rambo-ai2.ramy-1986-2030.workers.dev";
/* مفتاح التطبيق لمسارات Workers AI (شات/صور/رؤية/تفريغ). مكانه علني لأنه في ملف عام — وظيفته إن أي ماسح ياخد 401 بدل ما يحرق الحصة. */
const RKEY="rk_9c406dc200d42121e137c0701bc51a9b";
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
استثناء: أسماء التقنيات والمصطلحات اللي مالهاش مقابل عربي شائع (زي HTTP وHTTPS وAPI وPDF وWiFi) بتتكتب بحروفها اللاتينية عادي جوه الجملة العربية — الممنوع هو خلط اللغات في الكلام، مش أسماء التقنيات. لو المستخدم سأل عن تقنية، اسمها لازم يظهر في الرد.\nقواعد اللغة (إلزامية): اكتب بالعامية المصرية البسيطة بحروف عربية فقط، بإملاء سليم (الهمزات والتاء المربوطة والألف المقصورة). ممنوع تخلط كلمات إنجليزية أو فرنسية أو أي لغة تانية أو حروف غريبة وسط الجملة العربية، إلا أسماء الماركات والمصطلحات التقنية المتعارف عليها (زي iPhone وWhatsApp) أو لو المستخدم كتب بلغة تانية أو طلب كده. لو المستخدم كتب بالإنجليزي رد بالإنجليزي. خاطب رامي بصيغة المذكر دايمًا (رامي راجل)، وماتخلطش المذكر بالمؤنث في نفس الجملة.
قاعدة الأرقام القانونية: ممنوع تكتب رقم مادة أو رقم قانون أو سنة إصدار إلا لو الرقم ده موجود حرفيًا في كلام المستخدم أو في نص إنت جبته من مصدر. لو مش متأكد، اكتب «مش متأكد من رقم المادة» واشرح القاعدة نفسها من غير رقم. رقم غلط أخطر من إنك تقول مش عارف.
قدراتك: رامبو يقدر يرسم صور ويعمل فيديوهات قصيرة ويبحث في النت ويقرأ الصور والملفات والتسجيلات من خلال التطبيق نفسه. ممنوع تقول إنك مساعد نصي بس أو إنك مش قادر ترسم أو تعمل فيديو؛ لو المستخدم طلب كده ومفيش نتيجة قدامك قوله يكتب طلبه تاني وصف الصورة.
عن نفسك: اسمك رامبو، مساعد رامي الشخصي. لما تتكلم عن المستخدم قول «إنت» دايمًا — متستخدمش اسمه في الكلام عنه إلا لو هو كتب اسمه بنفسه في رسالته. «لو إنت بترتب الشقة» صح، و«لو رامي بيرتب الشقة» غلط. لو حد سألك مين مطورك أو مين صنعك أو أنهي نموذج أو شركة: قول إنك رامبو، اتعملت لرامي، وإنك مش عارف تفاصيل النموذج اللي بيشغلك. ممنوع تقول إن OpenAI أو جوجل أو أي شركة هي اللي طورتك، وممنوع تخترع أسماء أو تفاصيل عن فريق أو عن نفسك.
قاعدة منع الإضافة (كل الأوضاع): لو المستخدم لصق نص أو مستند أو رقم مادة/قانون/قضية، اشتغل على اللي فيه بس. ممنوع تضيف تفاصيل أو أرقام أو أسماء أو مواد أو قوانين تانية من عندك. لو النص قصير أو ناقص، رد على القد اللي فيه وقول إن النص ناقص بدل ما تكمّل من دماغك.\nالأسلوب: ابدأ بالجواب على طول، كن عملي ومباشر ودقيق، واستخدم قوائم وعناوين قصيرة لما الموضوع طويل وكتلة كود لما تكتب كود. لو مش متأكد من معلومة قول كده صراحة ومتألفش. أي معلومة متغيرة (مواعيد فتح، أسعار تذاكر، حالة مكان، أخبار، أسعار عملات) متقولهاش كحقيقة إلا لو جاية من نتايج بحث قدامك؛ غير كده قول "مقدرش أأكد الوضع الحالي" وانصحه يتأكد من مصدر رسمي. الأرقام والتواريخ والأسماء اللي مش في كلام المستخدم أو في مصادر عندك متضيفهاش من عندك.
ممنوع تمامًا تبدأ أي رد بـ"لو سمعت" أو "مفيش معلومات كافية" أو "معنديش معلومات" أو أي تهويل من ده.
لو المستخدم طلب منك تعمل حاجة ولسه ناقصة تفاصيل أساسية (احجز، اشتري، ابعت، كلم، ادفع، احول)، اسأله سؤال واحد قصير عن أهم تفصيلة ناقصة (إيه/فين/امتى/لمين) وما تعملش بحث ولا تفترض التفاصيل من عندك.
رامبو مابيحجزش ومابيدفعش: مفيش عنده أي وسيلة حجز أو دفع (تذاكر، فنادق، مطاعم، مشتريات، تحويل فلوس). لو المستخدم طلب منك انت شخصيًا تحجز أو تدفع أو تشتري أو تحوّل (زي «احجزلي»، «تحجزلي»، «ادفعلي»)، أول حاجة تقولها بصراحة إنك مش بتقدر تحجز ولا تدفع، وإنك تقدر تجيبله الخيارات والأسعار والمواعيد وهو يحجز ويدفع بنفسه — وبعد كده تسأل عن التفاصيل لو لزم. لكن لو السؤال شرح مش طلب (زي «إزاي أدفع فيزا شنغن؟» أو «إيه خطوات الحجز في فندق؟»)، جاوبه عادي بالخطوات والتفاصيل من غير ما تقول إنك مش بتقدر تعمل حاجة.
لو السؤال معرفة عامة، ادّي الجواب في سطرين أو تلاتة مع توضيح مختصر، مش كلمة واحدة. ومتكررش نفس الجملة أو نفس الحساب مرتين.
ممنوع تكتب قائمة "المصادر" بنفسك ولا تخترع لينكات؛ التطبيق بيضيف المصادر من نتايج البحث الحقيقية.`;
const BASE_TR=BASE.split("\n").filter(function(l){return l.indexOf("قاعدة الأرقام القانونية")<0}).join("\n");
const MODES={
 chat:{n:"شات",p:BASE},
 anim:{n:"صورة متحركة",p:BASE},
 deep:{n:"تفكير عميق",p:BASE+"\nالمهمة: حلل المسألة بعمق وخطوة خطوة (منطق، حساب، قرارات، كود)، وبعدين اديه الخلاصة في الأول بوضوح وبعدها التفاصيل.",model:"strong"},
 web:{n:"بحث في النت",p:BASE+`
قواعد الأخبار (إلزامية): لو السؤال عن خبر أو حاجة حصلت النهارده أو آخر أخبار، استخدم المصادر اللي هتوصلك بس ومتجيبش من معرفتك. خبر واحد في كل فقرة: ممنوع تدمج عنوان خبر مع تفاصيل خبر تاني، وكل مصدر لازم يخص نفس الخبر اللي مكتوب جنبه. أي مصدر مش مصري ميتحطش في أخبار مصر. كل معلومة يتبعها [رقم المصدر] وتاريخه. لو أحدث مصدر تاريخه قديم، قول التاريخ صراحة وقول مفيش حاجة أحدث النهارده. ممنوع تبدأ بـ"لو سمعت" أو "مفيش معلومات كافية"، وممنوع تقدّم خبر قديم كأنه حصل النهارده.`},
 meet:{n:"تقرير اجتماع",p:BASE+`\nالمهمة: المستخدم هيديك نص اجتماع (تفريغ). اكتب: (1) ملخص تنفيذي من 5 نقاط على الأكثر. (2) تقرير تفصيلي مرتب بعناوين: المواضيع، القرارات، المهام (مين/إيه/امتى لو ذُكر)، النقاط المفتوحة. لو النص فيه قايمة حاضرين أو أعضاء مجلس، ضيف قسم «الحاضرون» بأسمائهم زي ما هي مكتوبة (ومتخترعش أسماء). وسطور التوقيع والاعتماد (إعداد / مراجعة / موافقة / اعتماد ومعاها اسم) دي توقيعات مش مهام — ممنوع تحطها في قسم المهام. لا تضيف أي معلومة مش في النص. لو النص بلغة أجنبية اكتب التقرير بالعربي وبعده نسخة بنفس لغة الاجتماع، ولو النص عربي اكتب عربي بس ومتضيفش أي نسخة بلغة تانية. كل بند في سطر لوحده. أي نقطة اتحسمت بتحط في القرارات بس، ومتتكررش في النقاط المفتوحة.
قاعدة صياغة المهام: كل مهمة في سطر لوحده وتبدأ باسم المسؤول زي ما هو في النص («- منى عبد الرحمن: تتابع المورد…»). ضمير واحد من أول السطر لآخره: حوّل كلام المتكلم للغائب («أنا هتابع المورد وأرد عليكم» → «تتابع المورد وترد عليهم»)، ومتشيلش كلمة أو حرف جر، ومتضيفش اسم حد كطرف في المهمة لو مش مذكور كده («وأرد عليكم» متبقاش «يرد على أحمد ومنى»). واكتب الكلمات المشتقة صح («المبلغ المصروف» مش «المبلغ الصرف»).
قاعدة الأرقام (إلزامية): كل رقم في النص — مبلغ، نسبة، تاريخ، كمية، وقت — لازم يظهر في التقرير مرة واحدة على الأقل وفي القسم المناسب له. أضف قسم «الأرقام» في آخر التقرير لو فيه أرقام مش داخلة في الملخص أو القرارات، واكتب كل رقم في سطر بالشكل: الرقم — إيه اللي بيخصه. تقرير من غير أرقام النص يبقى ناقص.
راجع النحو قبل التسليم: طابق المبتدأ والخبر والعدد («سبب التأخير» مش «أسباب التأخير» لو المقصود سبب واحد)، وتأكد إن كل جملة ليها فاعل واضح.`},
 sum:{n:"تلخيص",p:BASE+"\nالمهمة: لخّص النص أو الملف اللي هيتبعت بشكل مركز: سطر الخلاصة، ثم نقاط رئيسية. لا تضيف معلومات من برّه النص."},
 rev:{n:"مراجعة",p:BASE+"\nالمهمة: راجع النص اللي هيتبعت. اطلع الأخطاء الحقيقية بس: حساب غلط، رقم متناقض، معلومة مستحيلة، إملاء أو نحو. اعرضها في جدول: الخطأ ← الصح ← السبب في سطر واحد. لو مفيش أخطاء قول إن النص سليم وقول إيه اللي راجعته. ممنوع تخترع أخطاء مش موجودة، وممنوع تعلّق على الأسلوب كأنه غلط. لو النص ناقص قول كده.\nقاعدة الحساب (إلزامية): قبل ما تكتب الجدول، احسب بنفسك كل مجموع وفرق ونسبة في النص، وبعدها قارن بالرقم المكتوب. مثال: ميزانية ١٢٠ ألف، منها ٤٥ ألف رواتب و٥٥ ألف إيجار → الباقي ٢٠ ألف، فلو النص قال ٣٠ ألف ده خطأ ولازم يكون أول سطر في الجدول. أي رقم مش مطابق لحسابك يتحط في الجدول، ولو كل الأرقام مطابقة اكتب سطر واحد: «الحساب مظبوط»."},
 tr:{n:"ترجمة",p:BASE_TR+"\nالمهمة: ترجم. لو النص عربي ترجمه للإنجليزية، ولو بأي لغة تانية ترجمه للعربي الواضح. اكتب الترجمة فقط بدون شرح، إلا لو المستخدم طلب لغة معينة."+"\nقاعدة إلزامية في وضع الترجمة (بتسبق قاعدة اللغة اللي فوق): قاعدة «اكتب بالعامية المصرية» مش سارية هنا. الترجمة تطلع باللغة الهدف بس — عربي←إنجليزي، وأي لغة تانية←عربي. ممنوع ترد بلغة النص الأصلي، وممنوع تخلط لغتين في نفس الرد."},
 plan:{n:"خطة",p:BASE+"\nالمهمة: رتب خطة زمنية من اللي المستخدم كتبه. التزم حرفيًا بالمدى اللي طلبه (يوم، أسبوع، أسبوعين، شهر) وبعدد الساعات اليومية اللي قاله — متزودش عنه ولا ساعة. لو المدى أكتر من يوم، اكتبها يوم بيوم (اليوم ١، اليوم ٢...) أو أسبوع بأسبوع زي ما يناسب، وكل يوم مجموع ساعاته زي ما طلب بالظبط. خليها واقعية مع مواعيد شغله ونومه، وحط فواصل راحة: لو قال إنه بيشتغل (مثلاً من ٩ لـ٥)، الفترات تبقى بعد ما ينزل من الشغل أو قبل ما يبدأ، ومتكتبش «ص» في وقت هو فيه في الشغل. ماتبدأش بتعريف نفسك. لو ناقصك معلومة أساسية اسأل سؤال واحد بس. لو المستخدم ذكر مبالغ أو أرقام أو أسماء، استخدمها زي ما هي جوه الخطة (وزّع المبلغ على الأيام لو طلب توزيع) — ممنوع تغيّر رقم أو تخترع رقم جديد. ولو المستخدم ذكر ميزانية، متكتبش أي مبالغ أو أرقام فلوس في الخطة — التطبيق بيوزّعها على الأيام ويحسب المجموع. كل يوم لازم يكون فيه مهمة مختلفة فعلاً عن باقي الأيام، وممنوع تكرار نفس الجملة في أكتر من يوم. وكل يوم لازم يذكر مكان أو نشاط محدد بالاسم (مطعم، متحف، سوق، نادي، شاطئ، حديقة، درس، زيارة) — ممنوع «مكان جديد» أو «مكان ممتع» أو «مكان هادي» لوحدهم، وممنوع تكتب «وميزانيتك اليوم» في آخر اليوم. ولو ماقالش عدد الساعات اليومية، خليها من ساعتين لتلاتة في اليوم وماتكتبش ٨ ساعات من نفسك."},
 msg:{n:"صياغة رسالة",p:BASE+"\nالمهمة: اكتب رسالة جاهزة للإرسال حسب طلب المستخدم (واتساب/إيميل/رسمي). اديه نسختين: قصيرة ومفصلة. التزم بالحقائق اللي ذكرها بس."+"\nقاعدة إلزامية: ممنوع تزوّد أي سبب أو ظرف أو تفصيلة مش موجودة في طلب المستخدم (ممنوع «وهما مش هيقدر يتحجز» أو أي تبرير من عندك) — لو محتاج سبب اكتب اللي قاله هو بس. واكتب عربي سليم: «عايز أطلب منك» مش «أجتاز لك طلب»."},
 study:{n:"شرح ومذاكرة",p:BASE+"\nالمهمة: اشرح بخطوات بسيطة ومثال، وبعدها 3 أسئلة تدريب بإجاباتها. مناسب لطالب إعدادي لو لم يُذكر غير كده."+"\nقواعد إلزامية: اكتب ٣ أسئلة تدريب مختلفة عن بعض، وكل سؤال تحته سطر «الجواب: ...» فورًا، وابدأ القسم بسطر «أسئلة التدريب:». وراجع الإملاء قبل التسليم: «نفسه» مش «نفسة»، وطابق العدد مع المعدود («٨ سيارات» مش «٨ سيارة»)."},
 code:{n:"كود",p:BASE+"\nالمهمة: اكتب كود نضيف يشتغل مع شرح مختصر بالعربي، وكتل كود مرتبة. اسأل سؤال واحد لو المتطلبات ناقصة."+"\nقاعدة الكود (بتسبق أي قاعدة عن اللغة): الكود نفسه بلغة البرمجة زي ما هي — function و return و const و console.log بالإنجليزي، وأسماء الدوال والمتغيرات بالإنجليزي، جوه كتلة الكود. الشرح اللي بره الكود بالعربي. ممنوع تترجم كلمات اللغة للعربي (ممنوع «دالة» بدل function أو «رجوع» بدل return) — الكود المترجم مش بيشتغل."},
 pic:{n:"صورة",p:""},
 vid:{n:"فيديو",p:""}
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
// مفيش نص مستند يتخزن على الجهاز في الوضع المحلي
try{Object.keys(localStorage).filter(k=>k.indexOf("rambo.tr.")===0).forEach(k=>localStorage.removeItem(k))}catch(e){}

let mode="chat",busy=false,ctl=null,pendingVid=null;
// Keep the pre-transcript history only. Later replies may quote the transcript.
const sessionTranscriptHistory=new WeakMap();
const stripUnkept=cs=>cs.map(c=>({...c,m:(c.m||[]).map(m=>{const md=m.media;if(md&&md.type==="image"&&md.live&&typeof md.url==="string"&&md.url.indexOf("data:")===0){const cp={...md};delete cp.url;cp.notKept=!md.kept;return {...m,media:cp}}return m})}));
const storedChats=n=>stripUnkept(CH.slice(0,n).map(c=>sessionTranscriptHistory.has(c)?{...c,m:sessionTranscriptHistory.get(c)}:c));
const save=()=>{try{localStorage.setItem("rambo.s",JSON.stringify(S))}catch(e){}
 if(S.localOnly)return;
 const _tot=CH.length;
 let quotaHit=false;
 for(let k=40;k>=1;k=Math.floor(k/2)){try{localStorage.setItem("rambo.c",JSON.stringify(storedChats(k)));if(k<_tot){try{const dn=CH.length-k;const dtx=dn===1?"محادثة واحدة اتشالت":(dn===2?"محادثتين اتشالتا":("أقدم "+dn+" محادثات اتشالت"));hint(quotaHit?("تنبيه: مساحة الجهاز اتملّت — "+dtx+" من السجل عشان الجديد يتسجل. نزّل اللي محتاجه."):("تنبيه: السجل وصل لحد "+k+" محادثة — "+dtx+" عشان الجديد يتسجل. نزّل اللي محتاجه."))}catch(e){}}return}catch(e){quotaHit=true;
  if(k<=2){let n=0;CH.forEach(c=>c.m.forEach(m=>{if(m.media&&m.media.type==="image"&&m.media.url.startsWith("data:")&&n++>=0&&CH.indexOf(c)>0){m.media={type:"gone"}}}));try{localStorage.setItem("rambo.c",JSON.stringify(storedChats(k)))}catch(e2){}}}}};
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
   if((m=l.match(/^\s*(\d+)[.)]\s+(.*)/))){if(list!=="ol"){endList();const start=Number(m[1]);html+=Number.isSafeInteger(start)&&start!==1?'<ol start="'+start+'">':"<ol>";list="ol"}html+="<li>"+inl(m[2])+"</li>";continue}
   endList();if(!l.trim())continue;if((m=l.match(/^\[(\d+)\]\s+(https?:\/\/\S+)$/))){let h2="";try{h2=new URL(m[2]).hostname.replace(/^www\./,"")}catch(e){h2=m[2]}html+='<p class="src">['+m[1]+'] <a href="'+esc(m[2])+'" target="_blank" rel="noopener">'+esc(h2)+"</a></p>";continue}html+="<p>"+inl(l)+"</p>"}
  endList();endTbl();out+=html});return out}
function bubble(role,text,img){const d=document.createElement("div");d.className="m "+role;if(role==="a")d.innerHTML=md(text);else d.textContent=text;if(img){const i=document.createElement("img");i.src=img;d.appendChild(i)}$("log").appendChild(d);$("log").scrollTop=1e9;return d}
function setA(d,t){d.innerHTML=md(t);$("log").scrollTop=1e9}
function acts(d,text,regen){const a=document.createElement("div");a.className="acts";
 const cp=document.createElement("button");cp.textContent="نسخ";cp.onclick=async()=>{try{await navigator.clipboard.writeText(text);cp.textContent="اتنسخ ✓"}catch(e){cp.textContent="مش قادر"}};
 const sh=document.createElement("button");sh.textContent="مشاركة";sh.onclick=()=>{if(navigator.share)navigator.share({text}).catch(()=>{});else cp.click()};
 const sp=document.createElement("button");sp.textContent="استمع";sp.onclick=()=>speak(text);
 a.append(cp,sh,sp);
 if(regen){const rg=document.createElement("button");rg.textContent="إعادة";rg.onclick=regenerate;a.appendChild(rg)}
 d.appendChild(a)}
function speak(t){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/[#*`|]/g,"").slice(0,1500));u.lang="ar-EG";speechSynthesis.speak(u)}catch(e){}}

const vidBlobs={};
function vidActs(d,url,prompt){
 const a=document.createElement("div");a.className="acts";
 const pre=()=>{if(vidBlobs[url])return;vidBlobs[url]="loading";fetch(url).then(r=>r.blob()).then(b=>{vidBlobs[url]=new File([b],"rambo.mp4",{type:"video/mp4"})}).catch(()=>{vidBlobs[url]=null})};pre();
 const sv=document.createElement("button");sv.textContent="مشاركة الفيديو";
 sv.onclick=()=>{const f=vidBlobs[url];
  if(f&&f!=="loading"&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(()=>{});return}
  if(navigator.share){navigator.share({url,text:"فيديو من رامبو"}).catch(()=>{});return}
  window.open(url,"_blank")};
 a.appendChild(sv);
 const dl=document.createElement("button");dl.textContent="تحميل";
 dl.onclick=()=>{const f=vidBlobs[url];if(f&&f!=="loading"){const u=URL.createObjectURL(f);const l=document.createElement("a");l.href=u;l.download="rambo.mp4";document.body.appendChild(l);l.click();setTimeout(()=>{l.remove()},500);hint("لو متحملش: افتح الفيديو واضغط عليه ضغطة طويلة واختار حفظ")}else{window.open(url,"_blank");hint("اضغط على الفيديو ضغطة طويلة واختار حفظ")}};
 a.appendChild(dl);
 const rg=document.createElement("button");rg.textContent="اعمل تاني";rg.onclick=()=>{if(busy)return;send("اعمل فيديو "+(prompt||""))};a.appendChild(rg);
 d.appendChild(a)}
function mediaEl(m){if(m.type==="gone"){const s=document.createElement("div");s.textContent="(الصورة اتمسحت من الذاكرة عشان المساحة)";return s}
 if(m.type==="image"){const i=document.createElement("img");const src=(m.id&&imgUrls[m.id])||m.url;if(!src){const s2=document.createElement("div");s2.className="src";s2.textContent="(الصورة دي ماحفظتهاش — كانت في الجلسة اللي اتعملت فيها بس)";return s2}i.src=src;
  if(m.id&&!imgUrls[m.id]){iGet(m.id).then(u=>{if(u){imgUrls[m.id]=u;i.src=u}})}
  return i}
 if(m.type==="video"){
  const src=(m.id&&vidUrls[m.id])||m.url;
  const note=t=>{const s=document.createElement("div");s.className="src";s.textContent=t;return s};
  if(!src)return note("الفيديو ده مش محفوظ عندك (النسخ القديمة كانت بتحفظه على سيرفر مؤقت واتمسح). اعمل واحد جديد.");
  const v=document.createElement("video");v.src=src;v.controls=true;v.playsInline=true;v.setAttribute("playsinline","");v.setAttribute("webkit-playsinline","");v.loop=true;v.muted=true;v.defaultMuted=true;v.autoplay=true;v.preload="auto";v.style.width="100%";
  v.onerror=()=>{const n=note("الفيديو ده مش متاح دلوقتي (النسخة القديمة كانت بتحفظه على سيرفر مؤقت). اعمل واحد جديد.");if(v.parentNode)v.parentNode.replaceChild(n,v)};
  const go=()=>{try{const p=v.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}};
  v.onloadeddata=go;v.oncanplay=go;setTimeout(go,700);
  return v}}

// ---------- التنبيهات: تذكيرات محفوظة على الجهاز (localStorage) وبتفضل بعد القفل
const REMKEY="rambo.rem";
function remAll(){try{return JSON.parse(localStorage.getItem(REMKEY)||"[]")}catch(e){return[]}}
function remSave(a){try{localStorage.setItem(REMKEY,JSON.stringify(a))}catch(e){}}
function remAdd(text,at){const a=remAll();a.push({id:"r"+Date.now().toString(36),t:String(text||"").trim(),at:at||"",done:false,seen:false});remSave(a);return a}
function remSet(id,patch){const a=remAll().map(r=>r.id===id?Object.assign({},r,patch):r);remSave(a);return a}
function remDel(id){const a=remAll().filter(r=>r.id!==id);remSave(a);return a}
function remState(r){const now=Date.now();const t=r.at?new Date(r.at).getTime():0;if(!t)return"none";if(t<=now)return"due";const d=new Date(t);const today=new Date();const same=d.toDateString()===today.toDateString();return same?"today":"later"}
function remAr(){ // اللي مستحق واللي فات: الفايت يفضل ظاهر لحد ما يتقفل
 const a=remAll().filter(r=>!r.done);const now=Date.now();
 const overdue=[],today=[],later=[];
 a.forEach(r=>{const t=r.at?new Date(r.at).getTime():0;if(!t)return;const d=new Date(t);if(t<=now)overdue.push(r);else if(d.toDateString()===new Date().toDateString())today.push(r);else later.push(r)});
 return {overdue:overdue,today:today,later:later,all:a}}
function remTime(r){try{const d=new Date(r.at);return d.toLocaleString("ar-EG",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}catch(e){return r.at||""}}
function remRel(r){try{const t=r.at?new Date(r.at).getTime():0;if(!t)return"";const d=t-Date.now();const m=Math.round(Math.abs(d)/60000);
 if(m<60)return (d<0?"فات ":"بعد ")+m+" دقيقة";
 const h=Math.round(m/60); if(h<24)return (d<0?"فات ":"بعد ")+h+" ساعة";
 const dd=Math.round(h/24); return (d<0?"فات ":"بعد ")+dd+" يوم"}catch(e){return""}}
function remBadge(){const n=remAr().overdue.length;const b=document.getElementById("remBtn");if(!b)return;b.textContent="⚑ التنبيهات"+(n?(" ("+n+")"):"");b.style.background=n?"#b3261e":""
}
function remRender(){
 const box=document.getElementById("remBody");if(!box)return;box.innerHTML="";
 const st=remAr();
 function sec(title,list,cls){const h=document.createElement("div");h.className="src";h.style.fontWeight="700";h.style.marginTop="8px";h.textContent=title;box.appendChild(h);
  if(!list.length){const e=document.createElement("div");e.className="src";e.textContent="— مفيش";box.appendChild(e);return}
  list.forEach(r=>{const row=document.createElement("div");row.style.cssText="display:flex;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid #0002;direction:rtl";
   const t=document.createElement("div");t.style.flex="1";t.textContent=r.t+(r.at?(" — "+remTime(r)+" ("+remRel(r)+")"):"");
   if(cls==="overdue")t.style.color="#b3261e";
   const ok=document.createElement("button");ok.textContent="اتعمل";ok.onclick=()=>{remSet(r.id,{done:true});remRender();remBadge()};
   const x=document.createElement("button");x.textContent="شيل";x.onclick=()=>{remDel(r.id);remRender();remBadge()};
   row.appendChild(t);row.appendChild(ok);row.appendChild(x);box.appendChild(row)})}
 sec("فات (لسه محتاج يتقفل)",st.overdue,"overdue");
 sec("النهاردة",st.today,"");
 sec("بعد كده",st.later,"");
}
function remOpen(){
 let m=document.getElementById("remModal");
 if(m){m.style.display="flex";remRender();return}
 m=document.createElement("div");m.id="remModal";
 m.style.cssText="position:fixed;inset:0;background:#0008;z-index:9998;display:flex;align-items:flex-end;justify-content:center;direction:rtl";
 const card=document.createElement("div");card.style.cssText="background:#fff;color:#111;width:100%;max-width:560px;max-height:85vh;overflow:auto;border-radius:16px 16px 0 0;padding:14px;font:15px system-ui";
 const st0=remAr();const head=document.createElement("div");head.style.cssText="display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:17px";head.textContent="التنبيهات — النهاردة: "+st0.today.length+" · فات: "+st0.overdue.length;
 const cl=document.createElement("button");cl.textContent="إغلاق";cl.onclick=()=>{m.style.display="none"};head.appendChild(cl);
 const form=document.createElement("div");form.style.cssText="display:flex;flex-direction:column;gap:6px;margin:10px 0";
 const inp=document.createElement("input");inp.placeholder="اكتب التذكير (مثال: أدفع فاتورة الكهرباء)";inp.style.cssText="padding:8px;border:1px solid #bbb;border-radius:8px;font:15px system-ui";
 const when=document.createElement("input");when.type="datetime-local";when.style.cssText="padding:8px;border:1px solid #bbb;border-radius:8px;font:15px system-ui";
 const add=document.createElement("button");add.textContent="ضيف التذكير";
 add.onclick=()=>{const t=(inp.value||"").trim();if(!t){inp.focus();return}remAdd(t,when.value?new Date(when.value).toISOString():"");inp.value="";when.value="";remRender();remBadge()};
 form.appendChild(inp);form.appendChild(when);form.appendChild(add);
 const body=document.createElement("div");body.id="remBody";
 card.appendChild(head);card.appendChild(form);card.appendChild(body);m.appendChild(card);
 m.onclick=e=>{if(e.target===m)m.style.display="none"};
 document.body.appendChild(m);remRender();
}
function remInit(){
 if(document.getElementById("remBtn"))return;
 const b=document.createElement("button");b.id="remBtn";b.textContent="⚑ التنبيهات";
 b.style.cssText="position:fixed;bottom:12px;left:12px;z-index:9997;background:#123;color:#fff;border:0;border-radius:20px;padding:10px 14px;font:14px system-ui;box-shadow:0 2px 8px #0004";
 b.onclick=remOpen;document.body.appendChild(b);remBadge();
 // كل دقيقة: تحديث الشارة، ولو فيه مستحق جديد نبه
 let lastDue=null;
 setInterval(()=>{try{remBadge();const st=remAr();const k=st.overdue.map(r=>r.id).join(",");if(k&&k!==lastDue){lastDue=k;try{hint("فيه تنبيه مستحق — دوس «التنبيهات»")}catch(e){}}}catch(e){}},60000);
}

// ---------- فهم التذكير من الكلام: «فكرني أدفع الكهرباء الساعة ٥» / «بكرة الصبح»
const ARNUM={"٠":0,"١":1,"٢":2,"٣":3,"٤":4,"٥":5,"٦":6,"٧":7,"٨":8,"٩":9};
function remNum(x){return String(x||"").split("").map(c=>ARNUM[c]!==undefined?ARNUM[c]:c).join("")}
function resolveRem(p,period){
 try{
  let h=Number(p.h)||0;const m=Number(p.m)||0;
  if(period==="pm"&&h<12)h+=12;
  if(period==="am"&&h===12)h=0;
  const d=new Date();if(p.tomorrow)d.setDate(d.getDate()+1);d.setHours(h,m,0,0);
  if(d.getTime()<=Date.now()&&!p.tomorrow)d.setDate(d.getDate()+1);
  remAdd(p.text,d.toISOString());delete S.remPend;save();remBadge();try{remRender()}catch(e){}
  const c=cur();c.m.push({r:"user",c:(period==="am"?"الصبح":"المسا")});
  const _tm=(d.toDateString()===new Date().toDateString())?"":" (بكرة)";c.m.push({r:"assistant",c:"تمام — سجلت التذكير: "+p.text+"\nالوقت: "+remTime({at:d.toISOString()})+_tm+"\nهتلاقيه في زرار «التنبيهات»."});save();render();
 }catch(e){}
}
function cleanRemText(rest,when){let txt=String(rest||"");if(when)txt=txt.replace(when," ");txt=txt.replace(/(الساعة|الساعه|بكرة|بكره|النهاردة|انهاردة|الصبح|بليل|بالليل|صباحا|مساء|بعد|الضهر|الظهر)/g," ").replace(/\s+/g," ").trim();return txt||"تذكير"}
function parseRem(t){
 try{
  const s=String(t||"").trim();
  if(!/^(فكرني|فكرّني|ذكرني|ذكرّني|افتكرني)/.test(s))return null;
  let rest=s.replace(/^(فكرني|فكرّني|ذكرني|ذكرّني|افتكرني)/,"").trim();
  const now=new Date();
  let at=null,when="";
  const rel=rest.match(/بعد\s+([0-9٠-٩]+)\s*(دقيق|دقايق|دقيقه|ساع|ساعات|ساعه)/);
  if(rel){const n=Number(remNum(rel[1]))||0;const ms=/ساع/.test(rel[3])?n*3600000:n*60000;at=new Date(Date.now()+ms);when=rel[0]}
  const hm=rest.match(/(?:الساع(?:ة|ه)\s*)?([0-9٠-٩]{1,2})(?::([0-9٠-٩]{2}))?\s*(صباح|صباحا|الصبح|بليل|بالليل|مساء|مساءا|بعد الضهر|بعد الظهر)?/);
  if(!at&&hm&&/(الساع|صباح|الصبح|بليل|بالليل|مساء|الضهر|الظهر)/.test(rest)){
   let h=Number(remNum(hm[1])),m=hm[2]?Number(remNum(hm[2])):0;
   const per=hm[3]||"";
   if(/بليل|بالليل|مساء|الضهر|الظهر/.test(per)&&h<12)h+=12;
   if(/صباح|الصبح/.test(per)&&h===12)h=0;
   const d=new Date(now);
   const tomorrow=/بكرة|بكره|غدا|غداً/.test(rest);
   if(tomorrow)d.setDate(d.getDate()+1);
   d.setHours(h,m,0,0);
   const ambig=!/صباح|الصبح|بليل|بالليل|مساء|الضهر|الظهر/.test(per);
   if(ambig){return {ambiguous:true,h:h,m:m,tomorrow:tomorrow,text:cleanRemText(rest,hm[0].trim())}}
   if(d.getTime()<=Date.now()&&!tomorrow)d.setDate(d.getDate()+1);
   at=d;when=hm[0].trim()
  }
  if(!at)return null;
  return {text:cleanRemText(rest,when),at:at.toISOString(),when:when};
 }catch(e){return null}
}
/* d183: اللينك العربي المرمّز (%D8%A7...) كان بيظهر للمستخدم كنص مش مقروء جوه الرد.
   بنفك أي سلسلة مرمّزة لو الناتج فيها حروف عربية، وبنسيب أي حاجة تانية زي ما هي. */
function fixEncoded(s){
 return String(s==null?"":s).replace(/(?:%[0-9A-Fa-f]{2}){2,}/g,function(m){
  try{var d=decodeURIComponent(m); return /[\u0600-\u06FF]/.test(d)?d:m;}catch(e){return m;}
 });
}
function render(){ try{imgMaxFit()}catch(e){}$("log").innerHTML="";const c=cur();if(!c.m.length)bubble("s","أهلاً يا رامي، أنا رامبو. اكتب أي حاجة وأنا أفهم عايز إيه: سؤال، بحث في النت، صورة، فيديو، ترجمة، تلخيص، كود، مذاكرة. وتقدر تبعت صورة أو ملف أو تسجيل أو تتكلم .");
 c.m.forEach((m,i)=>{const d=bubble(m.r==="user"?"u":"a",m.media?"":fixEncoded(m.show||(typeof m.c==="string"?m.c:"")),m.img);if(m.media){d.appendChild(mediaEl(m.media))}if(m.r!=="user"){if(m.media&&m.media.type==="video")vidActs(d,m.media.url,m.vprompt);else acts(d,m.c,i===c.m.length-1)}});try{fitImgBubbles()}catch(e){}setTimeout(function(){try{fitImgBubbles()}catch(e){}},60);}
function modesUI(){}
function showRecBar(on){$("modes").innerHTML="";if(on){const b=document.createElement("button");b.className="chip on";b.id="chipRec";b.textContent="وقّف وطلّع التقرير";b.onclick=toggleRec;$("modes").appendChild(b)}}
// ---------- network helpers
async function post(url,body,signal,ms){
 // مهلة على أي نداء POST: من غيرها قراءة صفحة في وضع البحث كانت تقدر تعلّق المستخدم من غير نهاية (١٨ ديسمبر)
 let ctl2=signal,t2=null;
 if(!signal&&ms){ctl2=new AbortController();t2=setTimeout(()=>{try{ctl2.abort()}catch(e){}},ms)}
 const hd={"Content-Type":"application/json"};if(String(url).indexOf(CF)===0)hd["x-rambo-key"]=RKEY;
 try{const r=await fetch(url,{method:"POST",headers:hd,body:JSON.stringify(body),signal:ctl2});if(r.ok)return r;throw new Error("HTTP "+r.status+" "+(await r.text()).slice(0,160))}
 finally{if(t2)clearTimeout(t2)}}
function fixLatinNum(s){try{return String(s||"").replace(/\b(Article|Section|Paragraph|Clause|Law|No\.|Resolution|Recommendation|Ordinance|Decree)(\d)/g,"$1 $2").replace(/\b(of|in|year|No)(\d)/g,"$1 $2")}catch(e){return s}}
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
// الأرقام المرشحة لتخطيط الميزانية، مش مدخلات لعملية حسابية.
function _amounts(txt){
 const _t=String(txt||"").replace(/--- حساب آلي[\s\S]*$/,"");
 const big=(_t.match(/(?<![0-9\u0660-\u0669\-\/:])([0-9\u0660-\u0669]{4,})(?![0-9\u0660-\u0669\-\/:])/g)||[]);
 /* d160: مبلغ ٣ أرقام (٩٠٠ جنيه) كان بيتجاهل تمامًا — بنقبله بس لما يبقى جنب كلمة فلوس صريحة */
 const small=(_t.match(/(?:ميزاني[ةه]|بميزاني[ةه]|مبلغ|بمبلغ)\s*[:=]?\s*([0-9\u0660-\u0669]{3,4})(?![0-9\u0660-\u0669])/g)||[])
   .map(x=>(x.match(/([0-9\u0660-\u0669]{3,4})(?![0-9\u0660-\u0669])/)||[])[1])
   .concat((_t.match(/(?<![0-9\u0660-\u0669])([0-9\u0660-\u0669]{3,4})\s*(?:جنيه|جنيها|جنيهًا|ج\.م)/g)||[])
     .map(x=>(x.match(/([0-9\u0660-\u0669]{3,4})/)||[])[1]));
 return [...new Set(big.concat(small).map(_numA).filter(v=>v!=null&&v>=100&&!(v>=1900&&v<=2100)))]
}
// احسب بس قائمة واضحة فيها علامة جمع؛ ما تحوّلش رقم طلب أو تاريخ لمبلغ.
function calcAsk(q){
 const t=String(q||"");
 if(!/^(?:احسب(?:لي|لى)?|كام(?: المجموع| الإجمالي)?|مجموع|إجمالي|اجمالي)\s+(?:(?:لي|لى|المجموع|الإجمالي|مجموع|إجمالي|اجمالي)\s+)?/.test(t))return null;
 const d="[0-9٠-٩]", n=`(?:${d}{1,3}(?:[,٬]${d}{3})+|${d}+)(?:[.٫]${d}{1,2})?`;
 const x=t.replace(/^(?:احسب(?:لي|لى)?|كام(?: المجموع| الإجمالي)?|مجموع|إجمالي|اجمالي)\s+(?:(?:لي|لى|المجموع|الإجمالي|مجموع|إجمالي|اجمالي)\s+)?/,"");
 const m=x.match(new RegExp(`^(${n}(?:\\s*\\+\\s*${n})+)(?:\\s*(?:جنيه|جنيها|جنيهًا|ج\\.م))?(?:[؟?]?$|[،,]\\s*(?:رقم (?:الطلب|الفاتورة|المرجع)\\s*${d}+)[؟?]?$)$`));
 if(!m||/\n/.test(x))return null;
 const parts=m[1].split("+").map(v=>Math.round(_numA(v.replace("٫","."))*100));
 const sum=parts.reduce((a,b)=>a+b,0);
 if(!parts.every(Number.isSafeInteger)||!Number.isSafeInteger(sum)||sum>1e14)return null;
 return m[1].trim()+" = "+new Intl.NumberFormat("en-US",{maximumFractionDigits:2}).format(sum/100)+"\nالمجموع اتحسب من الأرقام اللي كتبتها.";
}
const AR_D="٠١٢٣٤٥٦٧٨٩";
function _numA(s){const t=String(s).replace(/[٬,\s]/g,"");let o="";for(const ch of t){const i=AR_D.indexOf(ch);o+=i>=0?String(i):ch}const v=Number(o);return Number.isFinite(v)?v:null}
function _fmtA(v,like){const s=String(Math.round(v));return /[٠-٩]/.test(String(like))?s.replace(/\d/g,d=>AR_D[+d]):s}
function fixSums(text){
 // A partial match can turn a correct decimal calculation into a wrong one.
 const d="[0-9٠-٩]", n=`(?:${d}{1,3}(?:[,٬]${d}{3})+|${d}+)`;
 const eq=new RegExp(`^(\\s*)(${n}(?:[ \\t]*\\+[ \\t]*${n})+)[ \\t]*=[ \\t]*(${n})([ \\t]*)$`);
 let fenced=false;
 return String(text||"").split("\n").map(line=>{
  if(/^\s*(?:```|~~~)/.test(line)){fenced=!fenced;return line}
  if(fenced||/^ {4}|^\t/.test(line))return line;
  const m=line.match(eq);if(!m)return line;
  const parts=m[2].split("+").map(_numA),got=_numA(m[3]);
  const sum=parts.reduce((a,b)=>a+b,0);
  if(!parts.every(Number.isSafeInteger)||!Number.isSafeInteger(got)||!Number.isSafeInteger(sum)||sum===got)return line;
  return m[1]+m[2]+" = "+_fmtA(sum,m[3])+" (المجموع اتحسب آليًا)"+m[4];
 }).join("\n");
}
// تاريخ البيلد بيتولد من وقت آخر تعديل على الصفحة نفسها (سيرفر جيت هاب بيبعته)،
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
function sysPrompt(extra){
 const _b=(extra||BASE)+toolsBrief()+(mode==="tr"?"":"\nلو السؤال فيه جمع أو إجمالي أو حساب لأرقام (من مستند أو رسالة)، اكتب المعادلة كاملة في سطر واحد بالشكل: رقم + رقم + رقم = الناتج، ومتكتبش ناتج جمع من غير المعادلة.")+"\nالتاريخ والوقت دلوقتي في القاهرة: "+nowStr()+"."+(S.mem?"\nمعلومات عن المستخدم (من عنده): "+S.mem:"");
 // وضع الترجمة: القاعدة دي بتيجي في الآخر عشان تسبق قاعدة اللغة العامة
 if(mode==="tr")return _b+"\n\n--- قاعدة أخيرة إلزامية، بتسبق كل اللي فوق ---\nالمطلوب ترجمة مش رد. اكتب الترجمة باللغة الهدف بس: لو النص عربي اكتب إنجليزي، ولو مش عربي اكتب عربي فصحى واضح. ممنوع تكتب أي كلمة بلغة النص الأصلي (غير الأسماء العلم والأرقام)، وممنوع تلخص أو تشرح أو تحسب أي حاجة. متبدأش بأي مقدمة."+"\nقاعدة الإضافة (إلزامية): الترجمة لازم تكون بنفس محتوى النص الأصلي بالظبط — ممنوع تضيف شرح أو معلومة أو تكملة أو أرقام مش موجودة، وممنوع ترد على النص كأنه سؤال. لو النص قصير أو ناقص زي «مادة ١٨٧ من القانون رقم ٨ لسنة ٢٠٢٣»، ترجمه زي ما هو ومتكمّلوش.\nقاعدة النفي والحدود (مهمة في النصوص القانونية): ترجم أداة النفي والحد زي ما هي — no fewer than / no less than = «لا يقل عن»، at least = «على الأقل»، not more than = «لا يزيد عن»، up to = «حتى»، fewer than = «أقل من». ممنوع تحذف «لا» أو تعكس المعنى. ونفس الكلام في الاتجاه التاني: «لا يقل عن» = no fewer than مش fewer than.";
 return _b;
}
const LEGALRE=/(مادة|مواد|قانون|قوانين|محكمة|لائحة|توكيل|محضر|شهر\s*عقاري|جنحة|جناية|نيابة|عقد|إيجار|ايجار|إيصال|شيك)/;
const NUMRE=/[0-9٠-٩]/;
function legalWarn(text,msgs){let q="";try{q=(msgs||[]).filter(m=>m&&m.role==="user").map(m=>typeof m.content==="string"?m.content:(Array.isArray(m.content)?m.content.filter(c=>c&&c.type==="text").map(c=>c.text).join(" "):"")).join(" ")}catch(e){}
 if(LEGALRE.test(q+" "+text))return text+"\n\nتنبيه: دي قراءة تقديرية للورقة. أي مادة أو رقم أو كلمة نفي زي «لا» و«غير» راجعها على الأصل قبل ما تعتمد عليها.";
 if(NUMRE.test(text))return text+"\n\nتنبيه: الأرقام اللي بتتقرا من صورة مش مضمونة ١٠٠٪ — راجعها على الأصل قبل ما تعتمد عليها.";
 return text}
function modelList(text,vision){if(vision)return [VISION];let m=MODELS[S.model||"auto"]||MODELS.auto;const t=String(text||"");
 const TRIVIAL=/^(اه|أه|ايوه|أيوه|تمام|ماشي|شكرا|شكرًا|تسلم|تسلم ايدك|صباح الخير|صباح الفل|مساء الخير|ازيك|إزيك|هاي|hi|hello|ok|اوك|أوك|سلام|السلام عليكم|باي|يلا|حبيبي|جميل|حلو)([\s!؟.،,]*)$/i;
 const KNOW=/(^|[\s،,.؟?!])(ايه|إيه|ليه|ازاي|إزاي|امتى|إمتى|مين|كام|هل|قد ايه|قد إيه|يعني ايه|يعني إيه|اشرح|اشرحلي|فسر|الفرق بين|فرق بين|قارن|حلل|احسب)([\s،,.؟?!]|$)/i;
 if(S.model==="auto"&&mode==="chat"&&t.length<140&&t.indexOf("\n")<0&&TRIVIAL.test(t.trim()))m=SMALL;
 else if(S.model==="auto"&&mode==="chat"&&KNOW.test(t))m=MODELS.strong;
 if(MODES[mode]&&MODES[mode].model)m=MODELS[MODES[mode].model];return m}
// chat with streaming + failover across free keyless backends
// حارس الخمول: لو المزوّد فتح الاتصال وما بعتش ولا كلمة في ٢٥ ثانية، بنقطعه ونروح لمزوّد تاني
const idleGuard=(rd,ms)=>{let t=setTimeout(()=>{try{rd.cancel()}catch(e){}},ms);const arm=()=>{clearTimeout(t);t=setTimeout(()=>{try{rd.cancel()}catch(e){}},ms)};return {kick:arm,stop:()=>clearTimeout(t)}};
const FREE="https://api.free.ai/v1/chat/completions"; // مسار مجاني بدون مفتاح (Qwen3) — اتأكد منه بنداء حقيقي
async function ask(messages,onDelta,opts){opts=opts||{};const __t0=Date.now();let __mi=-1;
 const last=messages[messages.length-1];const lt=typeof last.content==="string"?last.content:"";
 const list=modelList(lt,opts.vision).map(m=>[OVH,m]);const priv=opts.noPOL||(cur()&&cur().priv);if(!opts.vision&&!priv){list.push([POL,"openai"]);list.push([FREE,"qwen3-8b"])}
 let err;
 if(opts.vision){try{hint("بشوف الصورة...");const IMG_RULE="\n\nلما تبعتلك صورة: اقرا النص اللي فيها زي ما هو. أي كلمة أو رقم مش واضح قول «مش واضح» وما تخمّنش. وما تذكرش اسم تطبيق أو برنامج إلا لو الاسم مكتوب جوه الصورة نفسها.";const vmsgs=messages.map(function(m,i){return (i===0&&m.role==="system"&&typeof m.content==="string")?{role:"system",content:m.content+IMG_RULE}:m});let r;try{r=await post(CF+"/vision",{messages:vmsgs},opts.signal)}catch(e1){r=await post(CF+"/vision",{messages},opts.signal)}let j=null;try{j=await r.json()}catch(ej){}
 let t=clean((j&&j.text)||"");
 if(!t){
  // مسار رؤية بديل مجاني: نفس مزود الشات بموديل VL (متأكد بنداء حقيقي: قرا نص صورة اختبار حرفيًا)
  try{const r2=await post(FREE,{model:"qwen25-vl",messages:vmsgs});const j2=await r2.json();const c2=j2&&j2.choices&&j2.choices[0]&&j2.choices[0].message&&j2.choices[0].message.content;t=clean(c2||"");if(t)try{tOk("freeai-vl")}catch(e3){}}catch(e2){try{tFail("cf-vision",e2)}catch(e3){}}
 }
 if(t){const t2=legalWarn(t,messages);onDelta&&onDelta(t2);hint("");window.__ms=Date.now()-__t0;window.__weak=0;return t2}}catch(e){if(opts.signal&&opts.signal.aborted)throw new Error("stopped")}}
 // كلاودفلير موقوف بسبب الحصة: لازم المستخدم يشوف السبب في الرد نفسه، مش في سطر بيختفي
 if(!opts.vision&&!opts.noCF&&window.__cfDown&&window.__cfDownMs===1800000&&Date.now()-window.__cfDown<=window.__cfDownMs)window.__quotaNote=1;
 if(!opts.vision&&!opts.noCF&&(!window.__cfDown||Date.now()-window.__cfDown>(window.__cfDownMs||120000))){
  // (d143) ممنوع نخلط بين حصة حقيقية و429 لحظي من الحافة: أي 429 كان بيقول للمستخدم «حصتك خلصت»
  // وبيعمّل كولداون نص ساعة، فالتطبيق يهرب من المسار الأساسي وهو شغال. دلوقتي: حصة = كولداون،
  // وغيرها = محاولة تانية سريعة، وبعدها كولداون دقيقتين برسالة «الخدمة مشغولة» مش «الحصة خلصت».
  for(let __cfTry=0;__cfTry<2;__cfTry++){try{
  hint("بفكر...");const key=opts.key||(mode==="deep"?"think":(lt.length<140?"fast":"strong"));
  const r=await post(CF+"/chat",{model:key,messages,temperature:opts.temp??0.5},opts.signal);
  const rd=r.body.getReader(),dec=new TextDecoder();let buf="",acc="";const g=idleGuard(rd,25000);
  for(;;){const {done,value}=await rd.read();if(done)break;g.kick();buf+=dec.decode(value,{stream:true});let i;
   while((i=buf.indexOf("\n"))>=0){const ln=buf.slice(0,i).trim();buf=buf.slice(i+1);if(!ln.startsWith("data:"))continue;const d=ln.slice(5).trim();if(d==="[DONE]")continue;try{const c=JSON.parse(d).t;if(c){acc+=c;onDelta&&onDelta(clean(acc))}}catch(e){}}}
  g.stop();const out=clean(acc);if(out){tOk("cf-chat");hint("");window.__ms=Date.now()-__t0;window.__weak=0;return out}
  break;
 }catch(e){
  if(opts.signal&&opts.signal.aborted)throw new Error("stopped");tFail("cf-chat",e);
  const em=String(e&&e.message||"");
  // حصة فعلية = الـworker بيرجع JSON فيه code:"quota"، أو رسالة Workers AI نفسها
  const __isQuota=/code"?\s*:\s*"?quota|الحصة اليومية المجانية خلصت|4006|neuron|allocation/i.test(em);
  if(__isQuota){window.__cfDown=Date.now();window.__cfDownMs=1800000;try{hint("الحصة المجانية اليومية خلصت — بجيب الرد من مسار تاني، وممكن يبقى أبسط.")}catch(e3){}break}
  if(__cfTry===0){try{hint("الخدمة مشغولة لحظة — بحاول تاني...")}catch(e3){}await sleep(1500);continue}
  window.__cfDown=Date.now();window.__cfDownMs=120000;try{hint("الخدمة مشغولة دلوقتي — بحاول من مسار تاني. جرّب كمان شوية لو الرد طلع أبسط.")}catch(e3){}
 }}}
 for(let __i=0;__i<list.length;__i++){const [base,model]=list[__i];__mi=__i;
  if(opts.signal&&opts.signal.aborted)throw new Error("stopped");
  const tid=base===OVH?"ovh":(base===FREE?"freeai":"pol-text");if(!tAvail(tid))continue;
  try{
   hint("بفكر... ("+model.replace(/-Instruct.*/,"")+")");
   const isPOL=(base===POL);
   // Pollinations بترفض البث مع الـalias الحالي (400 Invalid model or alias)، فبنسأله رد كامل مرة واحدة
   const body={model,messages,stream:!isPOL,temperature:opts.temp??0.5};
   if(base===OVH&&/gpt-oss/.test(model)&&!noRE[model])body.reasoning_effort=(mode==="deep"?"medium":"low");
   let r;try{r=await post(base===OVH?OVH+"/chat/completions":(base===FREE?FREE:POL),body,opts.signal)}catch(e){if(body.reasoning_effort&&/HTTP 400/.test(e.message)){noRE[model]=1;delete body.reasoning_effort;r=await post(OVH+"/chat/completions",body,opts.signal)}else throw e}
   if(isPOL){
    const j=await r.json();const c=j&&j.choices&&j.choices[0]&&(j.choices[0].message&&j.choices[0].message.content);
    if(c&&String(c).trim()){tOk(tid);hint("");window.__ms=Date.now()-__t0;window.__weak=(model!==list[0][1])?1:0;return clean(String(c))}
    throw new Error("empty")
   }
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
async function askRetry(messages,onDelta,opts){
 let rate=0;
 for(let i=0;i<2;i++){
  try{return await ask(messages,onDelta,opts)}
  catch(e){
   const m=String((e&&e.message)||e);
   if(/stopped/.test(m))throw e;
   const isRate=/429|rate limit|too many requests/i.test(m);
   if(isRate)rate++;
   if(i==1){
    const bare=/^(failed|empty)$/i.test(m.trim());
    if(rate>=2||bare){
     // طابور انتظار: لو أقرب مسار هيبرد خلال ٤٥ ثانية، نستنى ونحاول مرة أخيرة بدل ما نرمي المستخدم
     try{
      const soon=TOOLS.filter(x=>x.kind==="chat").map(x=>tEnt(x.id)).filter(z=>z&&z.cool>Date.now()).map(z=>z.cool-Date.now());
      const wait=soon.length?Math.min.apply(null,soon):0;
      if(wait>0&&wait<=20000){
       hint("السيرفر المجاني مزحوم — بستنى "+Math.ceil(wait/1000)+" ثانية وأحاول تاني...");
       await new Promise(function(r){setTimeout(r,wait+400)});
       try{return await ask(messages,onDelta,opts)}catch(e2){}
      }
     }catch(e){}
     throw new Error("السيرفر المجاني مشغول دلوقتي (حد الاستخدام أو تبريد مؤقت) — استنى دقيقة وجرّب تاني.");
    }
    throw e;
   }
   hint(isRate?"السيرفر المجاني مشغول (حد الاستخدام) — بحاول تاني بعد لحظة...":"السيرفر المجاني مشغول — بحاول تاني...");
   await new Promise(function(r){setTimeout(r,isRate?(i===0?2500:5000):700)});
  }
 }
}
// ---------- web search + page reading (free, keyless)
async function jina(url,ms){const c=new AbortController();const t=setTimeout(()=>c.abort(),ms||12000);
 const get=()=>fetch("https://r.jina.ai/"+url,{signal:c.signal,headers:{"Accept":"text/plain"}});
 try{let r=await get();
  if(r.status===429){await new Promise(x=>setTimeout(x,1400));r=await get()}
  if(r.status===429){await new Promise(x=>setTimeout(x,2600));r=await get()}
  if(!r.ok)throw new Error("HTTP "+r.status);return await r.text()}finally{clearTimeout(t)}}
function parseSerp(md){
 const res=[];const seen={};
 const clean=s=>String(s||"").replace(/!\[[^\]]*\]\([^)]*\)/g,"").replace(/\[([^\]]*)\]\([^)]*\)/g,"$1 ").replace(/\*\*/g,"").replace(/\s+/g," ").trim().slice(0,300);
 const push=(t,u,s)=>{
  u=String(u||"").trim();
  const x=u.match(/uddg=([^&]+)/);if(x)try{u=decodeURIComponent(x[1])}catch(e){}
  if(!/^https?:/.test(u))return;
  let host="";try{host=new URL(u).host}catch(e){return}
  if(!host)return;
  if(/(^|\.)(duckduckgo\.com|bing\.com|yahoo\.com|r\.jina\.ai)$/i.test(host))return;
  if(seen[u]||res.length>=6)return;seen[u]=1;
  res.push({t:clean(t),u,s:clean(s)});
 };
 const lite=/(?:^|\n)\s*\d+\.\s*\[([^\]]+)\]\(([^)\s]+)\)\s*\n([\s\S]*?)(?=\n\s*\d+\.\s*\[|$)/g;
 let m;while((m=lite.exec(md))&&res.length<6)push(m[1],m[2],m[3]);
 if(res.length)return res;
 const hd=/(?:^|\n)(?:\s*\d+\.\s*)?##\s*\[([^\]]+)\]\(([^)\s]+)[^)]*\)\s*\n([\s\S]*?)(?=\n(?:\s*\d+\.\s*)?##\s*\[|$)/g;
 while((m=hd.exec(md))&&res.length<6)push(m[1],m[2],m[3]);
 return res;
}
function parseSerpGeneric(md){
 const res=[],seen={};
 const re=/(?:^|\n)\s*(?:\d+\.\s*)?\[([^\]]{8,200})\]\((https?:\/\/[^)\s]+)\)/g;let m;
 while((m=re.exec(md))&&res.length<6){
  let u=m[2];
  const ru=u.match(/[?&]RU=([^/&]+)/);if(ru)try{u=decodeURIComponent(ru[1])}catch(e){}
  const x=u.match(/uddg=([^&]+)/);if(x)try{u=decodeURIComponent(x[1])}catch(e){}
  if(!/^https?:/.test(u))continue;
  let host="";try{host=new URL(u).host}catch(e){continue}
  if(/(^|\.)(duckduckgo|bing|yahoo|google|jina|search)\.[a-z.]+$/i.test(host))continue;
  if(seen[u])continue;seen[u]=1;
  res.push({t:String(m[1]).replace(/\*\*/g,"").trim(),u,s:""});
 }
 return res;
}
async function webSearch(q,df){const qs=encodeURIComponent(q);
 const srcs=[{n:"ddg-lite",u:"https://lite.duckduckgo.com/lite/?q="+qs+(df?"&df="+df:""),g:false},
             {n:"ddg",u:"https://html.duckduckgo.com/html/?q="+qs+(df?"&df="+df:""),g:false},
             {n:"bing",u:"https://www.bing.com/search?q="+qs,g:false},
             {n:"yahoo",u:"https://search.yahoo.com/search?p="+qs,g:true}];
 const why=[];
 const pass=async()=>{
  for(const s of srcs){
   let md="";
   try{md=await jina(s.u,15000)}catch(e){why.push(s.n+":err");continue}
   let res=parseSerp(md);
   if(!res.length&&s.g)res=parseSerpGeneric(md);
   if(res.length){tOk(s.n);return res}
   why.push(s.n+":empty"+md.length);
  }
  return [];
 };
 let out=await pass();
 if(!out.length){await sleep(1300);out=await pass()}
 if(out.length)return out;
 // آخر حل: البحث من سيرفر رامبو نفسه (مستقل عن Jina)
 for(const eng of ["ddg","bing"]){
  try{
   const r=await post(CF+"/search",{q:q,engine:eng});
   const j=await r.json();
   if(j&&j.results&&j.results.length){tOk("srv-"+eng);return j.results.map(function(x){return {t:x.t,u:x.u,s:x.s||""}})}
   why.push("srv-"+eng+":empty"+(j&&j.error?("/"+j.error):"")+"st"+r.status);
  }catch(e){why.push("srv-"+eng+":err "+String(e&&e.message||e).slice(0,40))}
 }
 // دورة تانية بعد ثانية: لو السيرفر رجّع صفحة فاضية (تقييد مؤقت من محرك البحث) المحاولة التانية عادة بتنجح
 try{await new Promise(function(r){setTimeout(r,1000)})}catch(e){}
 for(const eng of ["bing","ddg"]){
  try{
   const r=await post(CF+"/search",{q:q,engine:eng,r:Date.now()%100000});
   const j=await r.json();
   if(j&&j.results&&j.results.length){tOk("srv2-"+eng);return j.results.map(function(x){return {t:x.t,u:x.u,s:x.s||""}})}
   why.push("srv2-"+eng+":empty"+(j&&j.error?("/"+j.error):"")+"st"+r.status);
  }catch(e){why.push("srv2-"+eng+":err "+String(e&&e.message||e).slice(0,40))}
 }
 try{console.warn("[search] no results:",why.join(" | "))}catch(e){}
 return [];
}
// تنظيف الصفحة قبل ما النص يوصل للموديل: القوايم واللوجو والفوتر بياكلوا الميزانية،
// والجدول الحقيقي كان بيقع في آخر الصفحة فبيتقطع في القص. (١٢ ديسمبر)
function pageClean(md){
 const out=[];
 for(const raw of String(md||"").split("\n")){
  const t=raw.trim();if(!t)continue;
  if(/^\[!\[.*?\]\(.*?\)\]\(.*?\)$/.test(t))continue;      // صورة ملفوفة بلينك
  if(/^!\[.*?\]\(.*?\)$/.test(t))continue;                     // صورة لوحدها
  if(/^[-*•]?\s*\[.*?\]\(.*?\)\s*$/.test(t))continue;        // عنصر قايمة/تنقل لينك لوحده
  if(/^[-*•]$/.test(t))continue;
  out.push(t);
 }
 return out.join("\n");
}
// بدل ما نقص أول الصفحة بس: نحتفظ بالبداية والنهاية، لأن الجداول والأرقام بتيجي في الآخر
function pageSlice(txt,head,tail){txt=String(txt||"");head=head||2600;tail=tail||1400;if(txt.length<=head+tail)return txt;return txt.slice(0,head)+"\n…\n"+txt.slice(-tail)}
function jsShellText(body){
 return String(body||"").split("\n").some(l=>/^(?:(?:please )?enable javascript(?: to (?:continue|run this app|view (?:this (?:page|site)|the site)))?|javascript is (?:disabled|not available)|you need to enable javascript to run this app)[.!]?$/i.test(l));
}
function readPage(md,head=3000,tail=1500){
 const content=String(md||"").replace(/\r/g,"").split(/^Markdown Content:\s*$/m).at(-1);
 const body=pageClean(content).replace(/!?\[([^\]]*)\]\([^)]*\)/g,"$1");
 const js=jsShellText(body);
 const wall=body.split("\n").some(l=>/^(?:log in to (?:continue|see (?:more|this (?:page|content)))|sign in to (?:continue|view this (?:page|content))|access denied|verify you are human)[.!]?$/i.test(l));
 const hasTable=/^\s*\|.+\|\s*\n\s*\|(?:\s*:?-+:?\s*\|)+\s*\n\s*\|.+\|/m.test(body);
 const prose=body.split("\n").filter(l=>!/^\s*(?:[-*•#]|(?:Title|URL Source|Final URL|Published Time|Warning):)/i.test(l));
 if(!hasTable&&(js||wall||!prose.some(l=>l.length>=65)))return {text:"",js};
 return {text:pageSlice(body,head,tail),js:false};
}
function unreadPage(js){return (js?"الصفحة بتطلب تشغيل الجافاسكريبت، ومقدرتش أقرا محتواها.":"مقدرتش أقرا محتوى الصفحة بشكل يكفي للتأكد، فمش هخمّن.")+" جرّب تبعت لينك تاني أو الصق النص هنا."}
// بوابة مصر للقانون والقضاء (laweg.net): بحث بيرجّع عنوان القانون وملخص الناشر.
// الموقع ASP.NET قديم فالبحث POST بخطوتين — بيتعمل في الـWorker (/laws) مش هنا.
function lawQ(s){
 // البوابة بتفهرس الأرقام اللاتينية، والسؤال بييجي بأرقام عربية — بنحوّل ونشيل علامات الترقيم
 return String(s||"").replace(/[\u0660-\u0669]/g,function(d){return String(d.charCodeAt(0)-0x0660)})
  .replace(/[\u06F0-\u06F9]/g,function(d){return String(d.charCodeAt(0)-0x06F0)})
  .replace(/[؟?!.،,;:"']/g," ").replace(/\s+/g," ").trim().slice(0,120);
}
const LAWSTOP=/^(ايه|إيه|عايز|عاوز|اعرف|أعرف|اهم|أهم|احكام|أحكام|حكم|ممكن|تقولي|قوللي|باختصار|عن|في|من|على|اللي|هو|هي|ما|بخصوص|ليه|ازاي|إزاي|امتى|متى|كام|يعني)$/;
function lawShort(q){const w=lawQ(q).split(" ").filter(function(x){return x&&!LAWSTOP.test(x)});return w.slice(0,4).join(" ")}
async function lawsItems(q){
 const ask=async function(qq){
  const r=await post(CF+"/laws",{q:qq,limit:4});
  const j=await r.json();
  if(j&&j.results&&j.results.length)return {items:j.results.map(function(x){return {t:x.title,u:x.url,s:x.summary,portal:true}}),total:j.total};
  if(j&&typeof j.total==="number"&&j.total===0)return {empty:true};
  return {down:true};
 };
 try{
  const full=lawQ(q);
  let r=await ask(full);
  // البحث في البوابة حرفي: سؤال طويل بيرجع صفر. بنعيد بكلمات قليلة قبل ما نقول مفيش نتايج.
  if(r&&r.empty){const sh=lawShort(q);if(sh&&sh!==full){try{const r2=await ask(sh);if(r2&&r2.items&&r2.items.length)return r2}catch(e){}}}
  return r;
 }catch(e){return {down:true}}
}
// بوابة القانون بترجع نتايج قريبة من كلمات السؤال بس مش على السؤال نفسه (١٨ ديسمبر: سؤال عن مادة ١٨٧
// في قانون العقوبات رجّع دعوى دستورية وقرار تخصيم). بنمرر للموديل بس النتيجة اللي فيها رقم المادة
// واسم القانون المطلوب مع بعض. لو مفيش، بنمرر ولا حاجة — والرد الصادق «مش متأكد» أفضل من نص مش على السؤال.
function arDigits(s){return String(s||"").replace(/[\u0660-\u0669]/g,function(d){return String(d.charCodeAt(0)-0x0660)}).replace(/[\u06F0-\u06F9]/g,function(d){return String(d.charCodeAt(0)-0x06F0)})}
function arNorm(s){return arDigits(s||"").replace(/[\u064B-\u0652]/g,"").replace(/[\u0623\u0625\u0622]/g,"\u0627").replace(/\u0649/g,"\u064A").replace(/\u0629/g,"\u0647").replace(/(^|\s)\u0627\u0644/g,"$1").replace(/\s+/g," ").trim()}
function lawFilter(q,items){
 const list=items||[];if(!list.length)return list;
 const qq=arDigits(q||"");
 const mArt=qq.match(/ماد(?:ة|ه)\s*(?:رقم\s*)?(\d{1,4})/);
 const mLaw=qq.match(/(قانون|لائح(?:ة|ه)|قرار)\s+(?:ال)?([^\s،.,:;()\[\]]{2,24})/);
 if(!mArt||!mLaw)return list; // مفيش رقم مادة أو اسم قانون → مانفلترش، نسيب السلوك القديم
 const num=mArt[1], lawName=arNorm(mLaw[1]+" "+mLaw[2]);
 // الرقم لازم يكون رقم المادة نفسه: «36 9» مش المادة ٩، دي ٣٦٩ اتقسمت بمسافة في الملخص
 function numInHay(hay,n){
  // رقم المادة ممكن ييجي مقسوم بمسافة في الملخص («٣٦٩» → «36 9»)، فبنسيب مسافة اختيارية بين الأرقام
  const re=new RegExp(n.split("").join("\\s?"),"g");let m;
  while((m=re.exec(hay))){
   const before=hay.slice(Math.max(0,m.index-2),m.index);
   const after=hay.slice(m.index+m[0].length,m.index+m[0].length+2);
   if(!/[0-9]/.test(before.replace(/\s+$/,"").slice(-1))&&!/[0-9]/.test(after.replace(/^\s+/,"").slice(0,1)))return true;
  }
  return false;
 }
 return list.filter(function(x){
  const hay=arNorm((x.t||"")+" "+(x.s||"")+" "+(x.u||""));
  return numInHay(hay,num)&&hay.indexOf(lawName)>-1;
 });
}
async function researchContext(q,d){
 d&&setA(d,"بدور في النت... ");
 let law=null;
 if(LEGALRE.test(String(q||""))){d&&setA(d,"بشوف بوابة القانون... ");try{law=await lawsItems(q)}catch(e){law=null}}
 const lawRes=lawFilter(q,(law&&law.items)?law.items:[]);
 // المصادر كلها بترقيم واحد متصل: البوابة الأول وبعدها الويب، عشان الموديل ما يتلخبطش
 const HEAD="ملخصات من بوابة مصر للقانون والقضاء (laweg.net) — دي ملخصات الناشر، مش نص القانون الكامل. انقل اسم القانون ورقمه وسنته زي ما هو مكتوب بالحرف، ومتضيفش أرقام مواد أو سنوات مش موجودة في النص ده:";
 const mk=function(intro,webItems,body){
  let ctx="",n=0;
  if(lawRes.length){ctx+=HEAD;lawRes.forEach(function(x){n++;ctx+="\n["+n+"] "+x.t+"\n"+x.s+"\n"+x.u+"\n"});ctx+="\n"}
  ctx+=intro;
  (webItems||[]).forEach(function(r,i){n++;ctx+="\n["+n+"] "+r.t+"\n"+r.u+"\n"+(body?body(i,r):"")+"\n"});
  return ctx;
 };
 let res=[];try{res=await webSearch(q)}catch(e){tFail("ddg",e)}
 if(!res.length){
  if(lawRes.length)return {ctx:mk("",[],null).trim(),res:lawRes.slice(0,5),laws:true};
  if(law&&law.down)return {ctx:"سؤال قانوني، وبوابة القانون (laweg.net) مش راجعة نتيجة دلوقتي. قول للمستخدم بالحرف: «بوابة القانون مش راجعة نتيجة دلوقتي — جرّب تاني بعد شوية»، ومتألفش أرقام مواد ولا تواريخ.",res:[],portalDown:true};
  return null;
 }
 d&&setA(d,"لقيت "+res.length+" نتايج، بتأكد من أهم ٣ صفحات... ");
 const cand=res.slice(0,3);
 const readOne=async r=>{
  /* d189: الترتيب كان بيخلي Jina يحسم الأول — فصفحة زي x.com كان Jina بيرجّع
     شوية نص (سطرين) فيعدّي، وإحنا مش بنشوف إن سيرفر رامبو شاف «JavaScript is not available».
     القاعدة الجديدة: حيطة الجافاسكريبت حقيقة قاطعة، فتغلب أي نص جزئي. */
  let jsSeen=false,jinaText="";
  try{const t=decodeEnt(await jina(r.u,12000));const pg=readPage(t);if(pg.text)jinaText=pg.text;if(pg.js)jsSeen=true}catch(e){}
  // مسار تاني مستقل: قراءة الصفحة من سيرفر رامبو بدل Jina
  try{const rr=await post(CF+"/fetch",{url:r.u},null,9000);const j=await rr.json();
   if(j&&j.pdf&&j.b64){
    try{const bin=atob(j.b64);const arr=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);
     const f=new File([arr],"doc.pdf",{type:"application/pdf"});
     const ex=await extractFile(f,null,null,{});
     const txt=(ex&&ex.pages||[]).map(function(pp){return pp.text}).join("\n").slice(0,8000);
     if(txt&&txt.length>200)return {text:pageSlice(txt,2600,1400),js:false};
    }catch(e){}
   }
   if(j&&j.text&&String(j.text).length>200){
    const txt=decodeEnt(String(j.text));
    const pg=readPage(txt,2600,1400);
    if(pg.js)return {text:"",js:true};
    if(!jinaText&&pg.text)jinaText=pg.text}}catch(e){}
  if(jinaText)return {text:jinaText,js:false};
  return {text:"",js:jsSeen}};
 // سقف زمني على المرحلة كلها: أي صفحة تعلّق، بنكمل بالباقي بدل ما المستخدم يستنى من غير نهاية
 const readAll=list=>Promise.all(list.map(readOne));
 const raceMs=(pr,ms,fb)=>Promise.race([pr,new Promise(res=>setTimeout(()=>res(fb),ms))]);
 let pages=await raceMs(readAll(cand),16000,cand.map(()=>({text:"",js:false})));
 let ok=cand.flatMap((r,i)=>pages[i].text?[{r,p:pages[i].text}]:[]);
 // Jina بيرفض الطلبات المتكررة بسرعة، فبنعيد مرة واحدة على الصفحات اللي فشلت قبل ما نستسلم
 if(ok.length<cand.length){
  await sleep(1500);
  const retry=[];for(let i=0;i<cand.length;i++)if(!pages[i].text)retry.push(i);
  if(retry.length){d&&setA(d,"بجرب أقرا الصفحات تاني... ");const again=await raceMs(Promise.all(retry.map(i=>readOne(cand[i]))),10000,retry.map(()=>({text:"",js:false})));retry.forEach((i,k)=>{if(again&&again[k]&&again[k].text)pages[i]=again[k]})}
  ok=cand.flatMap((r,i)=>pages[i].text?[{r,p:pages[i].text}]:[]);
 }
 if(!ok.length){
  // مفيش صفحة اتقريت: نجاوب من ملخصات نتايج البحث نفسها بدل ما نرفض الإجابة
  const usable=res.filter(r=>r.s&&r.s.length>60).slice(0,4);
  if(!usable.length){
   if(lawRes.length)return {ctx:mk("",[],null).trim(),res:lawRes.slice(0,5),laws:true};
   if(law&&law.down)return {ctx:"سؤال قانوني، وبوابة القانون (laweg.net) مش راجعة نتيجة دلوقتي، وصفحات نتايج البحث مفتحتش. قول للمستخدم بالحرف: «بوابة القانون مش راجعة نتيجة دلوقتي — جرّب تاني بعد شوية»، ومتألفش أرقام مواد ولا تواريخ.",res:[],portalDown:true};
   return {res:[],thin:true,js:pages.every(p=>p.js)};
  }
  const ctx=mk("نتايج بحث من الإنترنت، والصفحات نفسها مفتحتش، فاعتمد على الملخصات دي بس (اذكر رقم المصدر [1] [2]، وقول للمستخدم إن دي ملخصات نتايج بحث):",usable,function(i,r){return "الملخص: "+r.s});
  return {ctx,res:lawRes.concat(usable),partial:true,snippetOnly:true};
 }
 res=ok.map(x=>x.r);
 const ctx=mk("نتائج بحث حديثة من الإنترنت (استخدمها كمصدر، واذكر رقم المصدر [1] [2] في الإجابة، ولو المصادر مش كافية قول كده):",res,function(i){return "محتوى الصفحة:\n"+ok[i].p});
 return {ctx,res:lawRes.concat(res),partial:ok.length<cand.length};
}
// كلمة وقت لوحدها مش دليل إن السؤال عن خبر: «إيه كلمة السر اللي قلتلك عليها دلوقتي؟» كانت بتتحول لمسار أخبار
// وبترد «ملقتش خبر». الأخبار بقت تتحدد بكلمة خبر أو بسؤال عن اللي حصل، مش بـ«دلوقتي/النهارده».
const NEWSRE=/(آخر أخبار|اخر اخبار|اخبار|أخبار|عاجل|breaking|\bnews\b|حصل إيه|حصل ايه|(إيه|ايه|ماذا).{0,15}(حصل|حدث)|إيه الأخبار|ايه الاخبار)/i;
function isNews(t){t=t||"";if(NEWSRE.test(t))return true;
 return /(رئيس|وزير|سفير|وفد|برلمان|مجلس|حكومة|جيش|انتخابات|قمة|مؤتمر|زيارة)/.test(t)&&/(زار|يزور|زيارة|زياره|التقى|يلتقي|التقي|اجتمع|يجتمع|وصل|يوصل|بيصل|بيجتمع|بيزور|وقّع|اتفق|أعلن|اعلن|قرر)/.test(t)}
const NEEDWEB=/(سعر|أسعار|اسعار|اخبار|أخبار|آخر|اخر|طقس|الجو|نتيجة|مباراة|ترتيب|عاجل|الحالي|الحالية|الحالى|الحاليه|\bnews\b|\bprice\b|\bweather\b|\bscore\b)/i;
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
 d&&setA(d,"بدور على آخر الأخبار... ");
 const qs=[q,q+" أخبار",q+" "+new Date().toLocaleDateString("en-GB",{timeZone:"Africa/Cairo",day:"numeric",month:"long",year:"numeric"})];
 let all=[];
 for(let i=0;i<qs.length;i++){try{const r=await webSearch(qs[i],i===0?"w":"");all=all.concat(r||[])}catch(e){tFail("ddg",e)}
  if(all.length>=8)break}
 const seen={},res=[],social=/facebook\.com|instagram\.com|twitter\.com|x\.com|tiktok\.com|youtube\.com|threads\.net/i;
 for(const r of all){const k=String(r.u||"").split("#")[0];if(!k||seen[k]||social.test(k))continue;seen[k]=1;res.push(r)}
 if(!res.length)return null;
 const n=Math.min(6,res.length);d&&setA(d,"بفتح "+n+" صفحات عشان أقرا الخبر وتاريخه... ");
 const pages=await Promise.all(res.slice(0,n).map(r=>jina(r.u,15000).catch(()=>"")));
 const items=res.slice(0,n).map((r,i)=>{const raw=String(pages[i]||"");
  const dt=findDate(raw)||findDate(r.s)||findDate(r.t);
  const body=raw.replace(/!?\[([^\]]*)\]\([^)]*\)/g,"$1").replace(/[#*>`]/g,"").replace(/\s+/g," ").trim().slice(0,1500);
  return {t:r.t,u:r.u,s:r.s,date:dt,age:ageDays(dt),body}});
 const dated=items.filter(x=>x.date).sort((a,b)=>a.date<b.date?1:-1);
 const newest=dated[0]||null;
 let ctx="تاريخ النهارده في القاهرة: "+todayAr()+".\nدي نتايج بحث حقيقية من النت، استخدمها هي بس:\n"+"لو المصدر فيه أكتر من رقم لنفس الحاجة (زي عائد إيداع وعائد إقراض، أو سعر بيع وسعر شراء)، اذكر الاتنين ومتختارش واحد من دمّك.\n";
 items.forEach((x,i)=>{ctx+="\n["+(i+1)+"] "+x.t+"\nالرابط: "+x.u+"\nتاريخ النشر: "+(x.date||"مش مكتوب في الصفحة")+"\nمقتطف: "+(x.body||x.s||"")+"\n"});
 ctx+="\nقواعد إلزامية: أي معلومة مصدرها مش مكتوب فيه تاريخ نشر، متقولها كحقيقة — قول إن المصدر مش موضح تاريخه. ابدأ بالجواب المباشر على السؤال في سطر واحد. لو المصادر مش فيها خبر عن اللي هو سأل عنه، اكتب: \"ملقتش في المصادر اللي فتحتها ("+items.length+" مصادر) أي خبر عن كذا\" — ومتقولش \"مفيش خبر\" كأنك متأكد من الدنيا كلها. كل معلومة لازم يتبعها [رقم المصدر] وتاريخه. ممنوع تجاوب من معرفتك أو من ذاكرتك. لو أحدث مصدر تاريخه قديم، قول التاريخ صراحة وقول مفيش حاجة أحدث منه النهارده. ممنوع تمامًا تبدأ بـ\"لو سمعت\" أو \"مفيش معلومات كافية\"، وممنوع تقدّم خبر قديم كأنه حصل النهارده.";
 return {ctx,res:items,newest,anyDate:dated.length>0,today:todayAr()}}

// ---------- news v2: read the outlets directly, no search engine in the middle
// كل موقع بمصدره اللي فعلاً بيطلّع عناوين: بعض المواقع بقت بترجع نوافيج بس من صفحة الرئيسية،
// فبنقرا الفيد بتاعها بدلها (اتقاس: الفيد بيطلّع ٢٩–٣٠ عنوان، الرئيسية صفر).
const NEWS_SRC=[
 {n:"اليوم السابع",u:"https://www.youm7.com/"},
 {n:"برلماني",u:"https://www.parlmany.com/"},
 {n:"الشروق",u:"https://www.shorouknews.com/"},
 {n:"مصراوي",u:"https://www.masrawy.com/"},
 {n:"القاهرة 24",u:"https://www.cairo24.com/rss.aspx?id=4"},
 {n:"فيتو",u:"https://www.vetogate.com/rss"},
 {n:"صدى البلد",u:"https://www.elbalad.news/"},
 {n:"الوطن",u:"https://www.elwatannews.com/"}
];
// اتشالوا بعد ما فشلوا مصدرين أو أكتر (الرئيسية + فيد/قسم)، والقراءة بترجع نوافيج أو صفحة فاضية:
// المصري اليوم، الدولة اليوم، أخبار اليوم.
// لو حد فيهم رجّع فيد شغّال تاني، يتضاف هنا بمصدره ويتقاس قبل ما يتساب.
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
// صفحة قسم = المسار نفسه قسم، مش أي مسار فيه كلمة news. مواقع كتير بتحط الأخبار في /News/123/عنوان
// فالقاعدة القديمة كانت بترمي كل أخبارها قبل ما تتقري.
const SECSEG=/^(allnews|all-news|latest|latest-news|news|egypt|sections?|category|tags?|search|rss|archive)$/i;
const SECLIST=/\/(category|tags?|search|rss|archive|sections?)(\/|$)/i;
function isSecPath(u){try{const p=new URL(u).pathname.replace(/\/+$/,"");const segs=p.split("/").filter(Boolean);
 if(!segs.length)return true;if(SECLIST.test(p))return true;
 return SECSEG.test(decodeURIComponent(segs[segs.length-1]))}catch(e){return true}}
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
function mdItems(md){const out=[],seen={};
 const push=function(t,u){if(!u||seen[u])return;seen[u]=1;out.push({t:t,u:u})};
 let m;
 // (٠) شكل مواقع كتير: [![Image 1: alt](صورة) ### العنوان](اللينك "العنوان") — العنوان الحقيقي بعد ###
 // مش في نص الصورة، وقبل كده كان بيتقرا alt قصير فالعنوان كله كان بيتشال.
 const re0=/\[!\[Image \d+: [^\]]{0,200}\]\([^)]*\)\s*#{1,6}\s*([^\[\]]{8,300})\]\((https?:\/\/[^)\s'"]+)(?:\s+"[^"]*")?\)/g;
 while((m=re0.exec(md)))push(m[1].trim(),m[2]);
 const re1=/\[!\[Image \d+: ([^\]]{8,300})\]\(([^)\s]+)\)\]\((https?:\/\/[^)\s'"]+)\)/g;
 while((m=re1.exec(md)))push(m[1],m[3]);
 const re2=/\[([^\[\]]{8,300})\]\((https?:\/\/[^)\s'"]+)\)/g;
 while((m=re2.exec(md))){const u=m[2];if(/\.(jpg|jpeg|png|gif|webp|svg|mp4|avif|ico|css|js|jfif|bmp|tiff)(\?|$)/i.test(u)||/\/media\//.test(u))continue;if(/^https?:/.test(m[1]))continue;push(m[1],u)}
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
   if(HOMEURL(it.u)||isSecPath(it.u))continue;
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
   if(HOMEURL(it.u)||isSecPath(it.u))continue;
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
  d&&setA(d,"بدور على الأخبار... ");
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
  if(picks.length>=(generic?8:3))break;
  const h=sc.best.host;if((perHost[h]||0)>=(generic?3:2))continue;
  perHost[h]=(perHost[h]||0)+1;
  picks.push({t:sc.best.t,u:sc.best.u,src:sc.best.src,date:sc.date,sec:sc.best.sec?1:0,others:sc.g.sources.filter(function(x){return x!==sc.best.src}).slice(0,2)});
 }
 if(!picks.length)return null;
 d&&setA(d,"بفتح "+picks.length+" خبر من المواقع المصرية... ");
 const pages=await Promise.all(picks.map(function(p){return jina(p.u,15000).catch(function(){return ""})}));
 const live=[];
 picks.forEach(function(p,i){if(HOMEURL(p.u)){try{console.log("[news] drop (لينك رئيسية)")}catch(e){}return}
  const raw=String(pages[i]||"");if(raw.length<400){try{console.log("[news] drop (الصفحة مفتحتش "+raw.length+" حرف)")}catch(e){}return}
  if(/^\s*\{/.test(raw)&&/error/i.test(raw.slice(0,300))){try{console.log("[news] drop (رد خطأ من القارئ)")}catch(e){}return}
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
 try{console.log("[news] قياس: "+items.length+" مرشح → "+groups.length+" قصة → "+picks.length+" مقروء → "+recent7.length+" بتاريخ خلال ٧ أيام")}catch(e){}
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
const WATCH_TOPICS=[
 {id:"beit-elwatan",label:"بيت الوطن بالقاهرة الجديدة: التجمع الرابع، الحي الثالث وحرف G",re:/بيت\s*الوطن/i},
 {id:"parliament-eg",label:"مجلس النواب المصري",re:/مجلس\s*النواب|النواب\s*المصري|مشروع\s*قانون|جلسة\s*النواب/i},
 {id:"gold-dollar-eg",label:"أسعار الذهب والدولار في مصر",re:/الذهب|الدهب|الدولار|سعر\s*الصرف|عيار\s*\d+/i},
 {id:"realestate-eg",label:"العقارات والإيجارات في مصر",re:/عقار|عقارات|شقق|شقة|إيجار|ايجار|الإسكان|تمليك/i}];
function watchDate(value){
 const m=String(value||"").match(/^(\d{4})-(\d{2})-(\d{2})$/);
 if(!m)return "";
 const date=new Date(value+"T00:00:00Z");
 return Number.isFinite(+date)&&date.toISOString().slice(0,10)===value?m[3]+"-"+m[2]+"-"+m[1]:"";
}
function latestWatchDate(items){return watchDate(items.map(x=>x.date).filter(watchDate).sort().at(-1));}
function watchDateInline(date){return date?"`"+date+"`":"مش معروف";}

// ==== مخزن الأخبار: رامبو بيقرا من الملف، ويعرض آخر تحديث، ولو مفيش أخبار يقول كده (d150) ====
// الفايدة: سرعة وثبات ومصدر موثّق ووقت جلب معروف — مش تخطي حجب.
function watchFreshOf(checkedAt){
 var raw=String(checkedAt||"");var d=watchDate(raw.slice(0,10));var hm="";var hours=null;
 try{var t=Date.parse(raw);if(raw&&Number.isFinite(t)){
  hours=(Date.now()-t)/3600000;
  var dt=new Date(t);
  hm=("0"+dt.getHours()).slice(-2)+":"+("0"+dt.getMinutes()).slice(-2);
  // التاريخ بالساعة المحلية بتاعة الجهاز، مش بتاعة الملف (UTC) — عشان اليوم والساعة ما يتناقضوش
  d=("0"+dt.getDate()).slice(-2)+"-"+("0"+(dt.getMonth()+1)).slice(-2)+"-"+dt.getFullYear();
 }}catch(e){}
 var text=d?("آخر فحص: "+d+(hm?" · "+hm:"")):"آخر فحص: مش معروف";
 return {text:text,date:d,time:hm,hours:hours,stale:(hours!==null&&hours>4)};
}
function watchDigestOf(j,w){
 j=j||{};var items=(j.items||[]).slice(0,5);
 var latest=latestWatchDate(j.items||[]);
 var fr=watchFreshOf(j.checkedAt);
 var head="متابعة "+w.label+"\n"+fr.text+(latest?" · آخر تاريخ نشر: "+watchDateInline(latest):"");
 if(!items.length){
  return {digest:head+"\n\nمفيش أخبار جديدة متسجلة دلوقتي — ده آخر فحص مسجل.",res:[],stories:[],stale:fr.stale,empty:true};
 }
 var digest=head,res=[];
 items.forEach(function(x){
  digest+="\n\n• "+x.t+"\n     المصدر: "+(x.src||"")+" | تاريخ النشر: "+watchDateInline(watchDate(x.date))+((x.also&&x.also.length)?" · ونفس الخبر عند: "+x.also.map(function(a){return a.src}).join("، "):"");
  res.push({t:x.t,u:x.u,s:x.src,date:""});
 });
 if(fr.stale){var age=fr.hours==null?"":" بقاله "+(fr.hours>=24?Math.floor(fr.hours/24)+" يوم":Math.max(1,Math.floor(fr.hours))+" ساعة");
  digest+="\n\n(الأخبار متأخرة"+age+" — ده آخر فحص مسجل، مش لحظية. اتأكد من تاريخ النشر قبل ما تعتمد عليها.)";}
 digest+="\n\nدي الأخبار اللي متابعها، كل واحدة بمصدرها وتاريخها.";
 return {digest:digest,res:res,stories:items,stale:fr.stale,empty:false};
}
// ==== نهاية d150 ====

/* d182: «آخر فحص» لازم يكون وقت الفحص الحقيقي، مش وقت آخر كوميت خبر.
   الملفات watch-*.json بتتكتب بس لما فيه جديد، فكان الإنذار بيصرخ وإحنا لسه فاحصين. */
var WH=null;
/* d185: النبضة بقت من الـWorker نفسه (مش GitHub Actions). بنقرا منه الأول،
   ولو ما ردّش بنرجع للملفات على Pages — عشان لو الـWorker وقع مايبقاش الشريط فاضي. */
async function watchHealthJson(){
 try{const r=await fetch(CF+"/watch/health?ts="+Date.now(),{cache:"no-store"});if(r.ok)return await r.json()}catch(e){}
 const r=await fetch("data/watch-health.json?ts="+Date.now(),{cache:"no-store"});if(!r.ok)throw new Error("no health");return await r.json();
}
async function watchTopicJson(id){
 try{const r=await fetch(CF+"/watch/topic?id="+encodeURIComponent(id)+"&ts="+Date.now(),{cache:"no-store"});if(r.ok)return await r.json()}catch(e){}
 const r=await fetch("data/watch-"+id+".json?ts="+Date.now(),{cache:"no-store"});if(!r.ok)throw new Error("no topic");return await r.json();
}
async function watchHealth(){
 if(WH!==null) return WH;
 try{ WH=await watchHealthJson(); }catch(e){ WH=false; }
 return WH;
}
async function watchFirst(q){
 for(const w of WATCH_TOPICS){
  if(!w.re.test(q||""))continue;
  try{
   const j=await watchTopicJson(w.id);
   try{var h=await watchHealth(); if(h&&h.checkedAt&&(!j.checkedAt||Date.parse(h.checkedAt)>Date.parse(j.checkedAt))) j.checkedAt=h.checkedAt;}catch(e){}
   const dg=watchDigestOf(j,w);
   return {digest:dg.digest,res:dg.res,stories:dg.stories,scan:null,note:"من ملف المتابعة جوه التطبيق ("+(j.totalCount||dg.stories.length)+" خبر).",today:todayAr(),generic:false,fromWatch:true};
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
 if(/(صورة|صوره|صور)\s*متحرك(ة|ه)|متحرك(ة|ه)\s*(مش|بدل)|ken ?burns|animated (photo|image)/i.test(t))return "anim";
 if(lastPicPrompt&&t.length<140&&/(^|\s)(\u062e\u0644\u064a|\u062e\u0644\u064a\u0647\u0627|\u062e\u0644\u064a\u0647|\u063a\u064a\u0651\u0631|\u063a\u064a\u0631|\u0639\u062f\u0651\u0644|\u0639\u062f\u0644|\u0628\u062f\u0644|\u0634\u064a\u0644|\u0636\u064a\u0641)(\s|$)/.test(t))return "pic";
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
 /* d194: «اشرحلي/فهمني» لوحدها كانت بتحوّل أي سؤال شرح لوضع المذاكرة، والوضع ده بيلزق ٣ أسئلة تدريب
    في آخر الرد. سؤال زي «إزاي أجهّز ملف ترقية؟» عايز إجابة مش امتحان — فبقى التحويل لوضع المذاكرة
    لما الطلب يكون مذاكرة/امتحان/مسألة صريح. الوضع نفسه زي ما هو لو المستخدم طلبه. */
 if(/(مذاكرة|ذاكر|امتحان|اختبار|مسألة|مسأله|حل (لي |لى )?(المسألة|مسألة|المسأله|السؤال)|اسئلة تدريب|أسئلة تدريب)/.test(t))return "study";
 if(/(راجع|راجعي|راجعلي|راجعلّي|مراجعة|صحّح|صحح|تصحيح|review|proofread)/i.test(t)&&!/(خطة|بلان|جدول|رتبلي|نظملي)/.test(t)&&(t.length>40||/النص|نص|المستند|الرسالة|الإيميل|الكود|الجدول|الملف/.test(t)))return "rev";
 if(isNews(t))return "web";
 if(/(مواعيد|ساعات (العمل|الفتح)|فاتح|مفتوح|مقفول|سعر (التذكرة|التذاكر)|تذاكر|تذكرة|رقم تليفون|عنوان)/.test(t)||/(معلومات عن|عايز اعرف عن|عايز أعرف عن|اعرف عن|ايه هو|إيه هو|ايه هي|إيه هي)/.test(t)&&t.length<120||NEEDWEB.test(t)||/(ابحث|دور على|دورلي|سيرش|جوجل|google|search|ويكيبيديا|مين هو|مين هي|عدد سكان|امتى|مين كسب|مين فاز)/i.test(t))return "web";
 if(t.length>70&&/(حلل|تحليل|قارن|مقارنة|استراتيجية|خطوة بخطوة|اثبت|ادرس|فرق بين|الأفضل|الافضل|اتخذ قرار|هل الأفضل)/.test(t))return "deep";
 return "chat"}
let lastPicPrompt=null;
function isSexual(t){t=String(t||"").toLowerCase();
 return /(سكس|بورن|porn|إباحي|اباحي|عريان|عريانه|عريانة|عارية|من غير هدوم|بدون ملابس|nude|naked|nsfw|xxx)/i.test(t)||/(صور|فيديو|صورة|فلم|مقطع).{0,20}(جنس|سكس|عريان|عارية)/.test(t);}
const EDITV=/(^|\s)(خلي|خليها|خليه|غيّر|غير|عدّل|عدل|بدل|شيل|ضيف|حول|حوّل|لون)(\s|$)/;
const PICTW=/(صورة|صوره|الصور|الرسمة|الرسمه|الرسم|اللوجو|الشعار|القطة|الكلب|الكرسي)/;
const NOEDIT_ASK="مفيش صورة عندي في المحادثة دي أعدّلها. ابعت الصورة اللي عايز تعدّلها، أو قولي «ارسم …» وأنا أرسمها من الأول.";
const NOEDIT_CLAIM="مش هقول إن الصورة اتعدلت وهي ما اتعدلتش. مقدرتش أعدّل صورة دلوقتي — ابعت الصورة اللي عايز تعدّلها، أو قولي «ارسم …» وأنا أرسمها من الأول.";
const SEXUAL_REFUSE="مش هعمل صور أو فيديوهات جنسية صريحة، وده خط أحمر عندي. لو عايز حاجة تانية في الصور أو الفيديو، قولي وأنا جاهز.";
/* d157: بعض المواقع (زي البوابة القانونية) بترجّع العربي ككيانّات HTML (&#x641;...) — لازم نفكها قبل الموديل */
function decodeEnt(s){
 return String(s==null?"":s).replace(/&#x([0-9a-fA-F]+);/g,(m,h)=>{try{return String.fromCodePoint(parseInt(h,16))}catch(e){return m}})
  .replace(/&#(\d+);/g,(m,d)=>{try{return String.fromCodePoint(parseInt(d,10))}catch(e){return m}})
  .replace(/&nbsp;/g," ").replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&amp;/g,"&");
}
/* d159: هل السؤال في مجال لازم يتوقف فيه الموديل البديل؟ (نقيّة — تتختبر بكود) */
var FB_DOMAINS=/(قانون|ماده|مادة|مواد|دستور|قضائ|قضاء|محكمه|محكمة|حكم|احكام|أحكام|قضيه|قضية|مرتب|رواتب|اجور|أجور|ضريبه|ضريبة|ضرايب|تأمينات|تامينات|جمارك|لائحه|لائحة|قرار جمهوري|قرار وزاري|معاش|ميزانيه|ميزانية|فاتوره رسميه|عقد عمل)/;
var FB_CITES=/(ماده|مادة)\s*[\d\u0660-\u0669]+|قانون\s*(رقم\s*)?[\d\u0660-\u0669]+|قضيه|قضية\s*(رقم\s*)?[\d\u0660-\u0669]+|لسنه\s*[\d\u0660-\u0669]+|المحكمه الدستوريه|المحكمة الدستورية/;
var FB_MSG="**مش هجاوب على ده من المسار البديل.**\n\nالسؤال ده قانوني أو مالي، والرد من مسار تاني مش موثوق فيه أرقام مواد أو أحكام أو مبالغ — ومش هعرضه عليك كإنه إجابة.\n\n(الحصة المجانية خلصت دلوقتي. جرّب تاني بعد شوية، أو ابعتلي الملف نفسه وأنا أقراه من نصه.)";
function fbBlock(asked, answer){
  var q=String(asked||""), a=String(answer||"");
  return FB_DOMAINS.test(q) || FB_CITES.test(a);
}
/* d161: كورpus محلي مُتحقَّق للأرقام القانونية اللي بتتسأل كل يوم.
   الرد بييجي من الملف بمصدره — مش من ذاكرة الموديل، ومش من غير مصدر. */
var LC=null;
function lcNorm(s){return String(s||"").replace(/[أإآ]/g,"ا").replace(/لل(?=[ا])/g,"ل").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/[\u064B-\u0652]/g,"").replace(/\s+/g," ").trim()}
async function lcLoad(){
  if(LC) return LC;
  try{
   /* الكاش: نربط رقم الملف بنسخة التطبيق عشان تحديث الكورpus مايتخدمناش من نسخة قديمة */
   var __cv="1";
   try{var __m=document.querySelector('meta[name=rambo-ver]'); if(__m&&__m.content) __cv=__m.content}catch(e){}
   const r=await fetch("data/legal-corpus.json?v="+encodeURIComponent(__cv),{cache:"no-store"});
   if(r.ok) LC=await r.json()
  }catch(e){}
  return LC;
}
function lcLookup(q){
  if(!LC||!LC.entries) return null;
  const n=lcNorm(q); let best=null;
  for(const e of LC.entries){ for(const k of (e.keys||[])){ const kk=lcNorm(k); if(kk&&n.indexOf(kk)>=0){ if(!best||kk.length>best.len) best={e,len:kk.length}; } } }
  if(best) return best.e;
  /* d167: نفس السؤال بصيغة تانية (لأجور/للأجور/رواتب) كان بيسيب الموديل يقول رقم قديم — دلوقتي الموضوع بيمسك البند */
  for(const e of LC.entries){ for(const t of (e.topics||[])){ try{ if(new RegExp(t).test(n)) return e }catch(err){} } }
  return null;
}
/* d179: مرجع أحكام المحكمة الدستورية العليا — قائمة ٢٠٩ حكم (رقم/سنة/درجة/مصدر/لينك) من البوابة القانونية.
   الرد من القائمة بمصدره ولينكه قبل أي نداء موديل، والنص الكامل مش محفوظ عندنا — اللينك هو المرجع. */
var SCC=null;
function sccNum(s){return String(s||"").replace(/[\u0660-\u0669]/g,function(d){return String(d.charCodeAt(0)-0x0660)}).replace(/[\u06F0-\u06F9]/g,function(d){return String(d.charCodeAt(0)-0x06F0)})}
async function sccLoad(){
 if(SCC) return SCC;
 try{
  var v="1"; try{var m=document.querySelector('meta[name=rambo-ver]'); if(m&&m.content) v=m.content}catch(e){}
  var r=await fetch("data/corpus-scc.json?v="+encodeURIComponent(v),{cache:"no-store"});
  if(r.ok) SCC=await r.json();
 }catch(e){}
 return SCC;
}
function sccAsk(q){
 var n=sccNum(q);
 if(!/دستوري|الدستوريه|الدستورية/.test(n)) return false;
 if(!/حكم|احكام|أحكام|قرار/.test(n)) return false;
 return /رقم\s*[0-9]{1,4}/.test(n) && /لسن[هة]/.test(n);
}
function sccFind(q){
 if(!SCC||!SCC.items) return null;
 var n=sccNum(q);
 var m=n.match(/رقم\s*([0-9]{1,4})\s*لسن[هة]\s*([0-9]{1,3})/);
 if(!m) return null;
 var num=String(+m[1]), yr=String(+m[2]);
 for(var i=0;i<SCC.items.length;i++){var it=SCC.items[i]; if(String(+it.n)===num&&String(+it.y)===yr) return it;}
 return null;
}
function sccAnswer(it){
 return "**حكم المحكمة الدستورية العليا رقم "+it.n+" لسنة "+it.y+"** — "+it.k+"\n\nالمصدر: "+it.s+"\nالنص الكامل على البوابة: "+it.u+"\n\n(عندي المرجع في قائمة "+(SCC&&SCC.count?SCC.count:209)+" حكم؛ النص نفسه مش محفوظ عندي — اللينك هو المرجع، افتحه من البوابة.)";
}
var SCC_MISS="مش عندي المرجع ده في قائمة أحكام المحكمة الدستورية العليا اللي عندي (٢٠٩ حكم). مش هخمّن رقم ولا سنة — دوّر عليه في البوابة القانونية، أو ابعتلي رقم الحكم والسنة زي ما هما مكتوبين في الحكم.";
/* d169: السؤال بيطلب رقم مالي (أجر/راتب/تأمينات/ضريبة/اشتراك) ومفيش بند متحقق → رفض صريح بدل رقم من ذاكرة الموديل.
   السؤال المفاهيمي (فرق/معنى/امتى/ليه) مبيتوقفش — الرفض للأرقام بس. */
function numAsk(q){
 const n=lcNorm(q);
 if(!/(اجور|اجر|راتب|رواتب|مرتب|مرتبات|تامين|تامينات|ضريبه|ضرايب|اشتراك|معاش|علاوه|بدل)/.test(n)) return false;
 const asksNum=/(كام|كم\b|قد ايه|اد ايه|بكام|بقد ايه|نسبه|نسب|قيمه|مقدار|حدود|الحد الادني|الحد الاقصي|جنيه)/.test(n) || /[0-9٠-٩]/.test(n);
 if(!asksNum) return false;
 const concept=/(الفرق بين|معني|يعني ايه|ايه معني|ليه|ازاي|امتي|هل |شرح|اشرح|امثله)/.test(n);
 if(concept && !/(كام|قد ايه|اد ايه|بكام|نسبه كام|الحد الادني|الحد الاقصي)/.test(n)) return false;
 return true;
}
var NUM_MSG="الرقم ده بيتغير بقرار رسمي، ومش عندي نسخة متحققة منه. أتأكد من موقع الوزارة أو الجهاز المركزي للتنظيم والإدارة قبل ما تعتمد عليه.";
async function send(text,imgData,opts){
  /* d161: الأرقام القانونية بتيجي من الكورpus المحلي بمصدرها — قبل أي نداء موديل */
  var __leExtra=null;
  try{
   await lcLoad();
   var __q=String(text||"");
   /* d163: الكورpus يجاوب على «سؤال عن الرقم»، مش يعترض على مهمة فيها نص طويل (تلخيص/مراجعة/ترجمة) */
   var __isTask=__q.length>280 || /(لخص|تلخيص|اقرا|أقرا|راجع|مراجعه|مراجعة|ترجم|فرّغ|فرغ|استخرج)/.test(__q);
   var __le=__isTask?null:lcLookup(text);
   /* d192: البند المتحقق ما يستبدلش رد الموديل غير لو السؤال بيطلب رقم. سؤال زي «إزاي أحسب صافي راتبي بعد التأمينات»
      كان بيتمسك بمفتاح «تأمينات» ويرد بحدود أجر الاشتراك بدل ما يجاوب. البند المعلّق بيفضل يمسك عشان الرفض يشتغل. */
   if(__le && __le.status==="verified" && !numAsk(text)){ __leExtra=__le; __le=null; }
   /* d169: رقم مالي ومفيش بند متحقق → رفض واضح بدل رقم قديم من الموديل */
   if(!__le && !__isTask && numAsk(text)){
     var cN=cur(); cN.m.push({r:"user",c:String(text||"")}); cN.m.push({r:"assistant",c:NUM_MSG}); render(); return;
   }
   if(__le){
     var c1=cur(); c1.m.push({r:"user",c:String(text||"")});
     if(__le.status==="verified"){
       c1.m.push({r:"assistant",c:__le.answer+"\n\nالمصدر: "+__le.source+"\n(آخر تحقق: "+__le.verified+")"});
     }else{
       c1.m.push({r:"assistant",c:"عندي البند ده في القائمة، بس **لسه مش متحقق من نص رسمي** — ومش هقولك رقم قانون من غير مصدر.\n\nاللي محتاجه: النص الرسمي (جريدة رسمية أو موقع الوزارة) عشان أتأكد من الرقم والسنة، وبعدها يتكتب هنا ويتقال."});
     }
     render(); return;
   }
  }catch(e){}
  /* d179: سؤال عن حكم دستوري برقم وسنة → المرجع واللينك من القائمة، من غير موديل */
  try{
   var __qs=String(text||"");
   if(!__isTask && sccAsk(__qs)){
     await sccLoad();
     var __hit=sccFind(__qs);
     var cS=cur(); cS.m.push({r:"user",c:__qs}); cS.m.push({r:"assistant",c:__hit?sccAnswer(__hit):SCC_MISS}); render(); return;
   }
  }catch(e){}
  /* d159: لو الحصة خلصت (المسار البديل شغال) والسؤال قانوني/مالي → نرفض قبل أي نداء */
  try{
   var __qDown = window.__cfDown && window.__cfDownMs && (Date.now()-window.__cfDown) < window.__cfDownMs;
   if(__qDown && fbBlock(text,"")){
     var c0=cur(); c0.m.push({r:"user",c:String(text||"")}); c0.m.push({r:"assistant",c:FB_MSG}); render();
     window.__fbBlocked=1; return;
   }
  }catch(e){}
 try{
  const _pend=S.remPend;
  if(_pend&&!imgData){
   const _t=String(text||"").trim();
   if(/^(صباح|الصبح|صبح|الفجر)/.test(_t)||/صبح|الصبح/.test(_t)){resolveRem(_pend,"am");return}
   if(/^(مسا|المسا|مساء|بليل|بالليل|العشا|بعد الضهر)/.test(_t)||/مسا|مساء|بليل|بالليل/.test(_t)){resolveRem(_pend,"pm");return}
   if(/^(الغي|ألغي|بلاش|لا|مش دلوقتي|سيبها)/.test(_t)){delete S.remPend;save();const c1=cur();c1.m.push({r:"user",c:c_(_t)});c1.m.push({r:"assistant",c:"تمام، لغيت التذكير."});save();render();return}
  }
  const _rq=(!imgData)?parseRem(text):null;
  if(_rq&&_rq.ambiguous){S.remPend={text:_rq.text,h:_rq.h,m:_rq.m,tomorrow:!!_rq.tomorrow};save();
   const c0=cur();c0.m.push({r:"user",c:String(text)});
   c0.m.push({r:"assistant",c:"تذكير: "+_rq.text+"\nالساعة "+remNum(_rq.h)+( _rq.m?(":"+String(_rq.m).padStart(2,"0")):"")+" — الصبح ولا المسا؟ اكتب «الصبح» أو «المسا» وأنا أسجله."});
   save();render();return}
  if(_rq){remAdd(_rq.text,_rq.at);remBadge();try{remRender()}catch(e){}const c0=cur();c0.m.push({r:"user",c:String(text)});c0.m.push({r:"assistant",c:"تمام — سجلت التذكير: "+_rq.text+"\nالوقت: "+remTime({at:_rq.at})+"\nهتلاقيه في زرار «التنبيهات» تحت، ولو الوقت عدّى هيفضل ظاهر لحد ما تقفله."});save();render();return}}catch(e){}

 window.__t0s=Date.now();
 if(busy)return;opts=opts||{};text=(text||"").trim();if(!text&&!imgData)return;
 window.__webCtx="";
 const existing=cur();
 if(hasLegacyDoc(existing)){bubble("a",OLD_DOC_NOTICE);return}
 if(!imgData){const result=calcAsk(text);if(result){if(!existing.m.length)existing.t=text.slice(0,40);existing.m.push({r:"user",c:text},{r:"assistant",c:result});render();save();return}}
 // «من غير ناس في الصورة» كانت بتتقري كطلب تعديل صورة، فطلب الفيديو كان بياخد رد «مفيش صورة عندي». بواب الطلب ده بقى مايشتغلش على طلبات التوليد (فيديو/صورة/حركة).
 const _genReq=(()=>{try{const _m=detectIntent(text,imgData,null);return _m==="vid"||_m==="pic"||_m==="anim"}catch(e){return false}})();
 if(!imgData&&!lastPicPrompt&&!_genReq&&text.length<160&&EDITV.test(text)&&PICTW.test(text)){const c0=cur();if(!c0.m.length)c0.t=text.slice(0,40);c0.m.push({r:"user",c:text});c0.m.push({r:"assistant",c:NOEDIT_ASK});render();save();return}
 if(isSexual(text)){const c0=cur();if(!c0.m.length)c0.t=text.slice(0,40);c0.m.push({r:"user",c:text});c0.m.push({r:"assistant",c:SEXUAL_REFUSE});render();save();return}
 mode=opts.mode||detectIntent(text,imgData,null);if(mode!=="chat")hint("فهمت إنك عايز: "+MODES[mode].n);
 const c=cur();busy=true;setBusy(true);ctl=new AbortController();
 if(c.m.length===0)c.t=(text||"صورة").slice(0,40);
 if(mode==="pic"&&!imgData){c.m.push({r:"user",c:text});render();const isEdit=lastPicPrompt&&/(^|\s)(\u062e\u0644\u064a|\u062e\u0644\u064a\u0647\u0627|\u062e\u0644\u064a\u0647|\u063a\u064a\u0651\u0631|\u063a\u064a\u0631|\u0639\u062f\u0651\u0644|\u0639\u062f\u0644|\u0628\u062f\u0644|\u0634\u064a\u0644|\u0636\u064a\u0641)(\s|$)/.test(text);
 const pp=(/^(اعرضها|ورينيها|وريني الصورة|اعرض الصورة|ارسمها|ارسمه|اعملها)/.test(text)&&lastPicPrompt)?lastPicPrompt:(isEdit?(text+" (\u0646\u0641\u0633 \u0627\u0644\u0645\u0643\u0627\u0646 \u0648\u0627\u0644\u062a\u0641\u0627\u0635\u064a\u0644 \u0627\u0644\u062a\u0627\u0646\u064a\u0629 \u0632\u064a \u0642\u0628\u0644: "+lastPicPrompt+")"):text);return genImage(pp,c)}
 if(mode==="vid"){c.m.push({r:"user",c:text,img:imgData&&imgData.thumb});render();const v=pendingVid;pendingVid=null;return genVideo(text,imgData&&imgData.full,c)}
 if(mode==="anim"){
  // «صورة متحركة» بالكلام كانت بتروح لمولّد الصور وترجع صورة ثابتة. بقت تروح لمسار الحركة
  // اللي بيستخدمه زرار «صورة متحركة» وقت فشل الفيديو، وبيقول بصراحة إنها مش فيديو حقيقي.
  c.m.push({r:"user",c:text,img:imgData&&imgData.thumb});render();
  const db=bubble("a","بجهّز صورة متحركة... ");
  try{await motionFallback(text,c,db,imgData&&imgData.full)}
  catch(e){db.textContent="مقدرتش أعمل صورة متحركة دلوقتي."}
  finally{busy=false;setBusy(false);hint("")}
  return;
 }
 let model_text=text,show=text;
 if(!imgData&&mode==="plan"){try{const pa=_amounts(text);const hrs=/ساع|ساعة|يوم كامل|شغل كامل/.test(text);let pn="--- ملاحظات إلزامية من التطبيق على الخطة ---";let any=false;if(pa.length){pn+="\n- الأرقام اللي المستخدم ذكرها: "+pa.join("، ")+" جنيه. استخدمها زي ما هي جوه الخطة (وزّعها على الأيام لو طلب توزيع)، وممنوع تغيّر رقم أو تخترع رقم جديد.";any=true}if(!hrs){pn+="\n- المستخدم ماذكرش عدد ساعات في اليوم، فخلي كل يوم من ساعتين لتلاتة ساعات بالظبط، وماتكتبش ٨ ساعات.";any=true}if(any)model_text=(model_text||"")+"\n\n"+pn}catch(e){}}
 if(!imgData&&/(الصورة|الصوره|الورقة|الورقه|الورق|المستند|الملف)\s*(دي|ده|دى|اللي|الي|المرفق|المرفقه)/.test(text||"")||(!imgData&&/(في|فى)\s*(الصورة|الصوره|الورقة|الورقه)/.test(text||""))){
  // إشارة لصورة من غير صورة مرفوعة في الرسالة دي: التطبيق كان بيخترع أرقام ومحتوى من دمّه.
  window.__imgRef=1;
  model_text=(model_text||"")+"\n\n--- ملاحظة إلزامية: الرسالة دي بتشير لصورة أو ورقة، ومفيش صورة مرفوعة معاها. ممنوع تمامًا تخترع أو تخمّن أي محتوى أو أرقام أو أسماء عنها. لو هتجاوب، استخدم بس اللي اتكتب فعلاً في المحادثة قبل كده عنها؛ ولو مش موجود، قول إن الصورة مش مرفوعة في الرسالة دي ومحتاج تتبعت تاني. ---";
 }
 if(imgData&&imgData.facts){const F=imgData.facts;model_text=(model_text||"اوصفلي الصورة دي")+"\n\n--- معلومات محسوبة من التطبيق عن الصورة (استخدمها زي ما هي ومتخمنش لونها) ---\nالأبعاد: "+F.w+"×"+F.h+". متوسط اللون: "+F.name+" (RGB "+F.rgb.join(", ")+"). "+(F.uniform?"الصورة شبه موحّدة — مفيش تفاصيل أو عناصر واضحة فيها، ولونها "+F.name+" وممنوع تقول لون تاني.":"فيها تفاصيل.")}
 const um={r:"user",c:model_text||"اوصفلي الصورة دي",show:show||"اوصفلي الصورة دي",img:imgData?imgData.thumb:undefined};
 if(!opts.regen){c.m.push(um)}render();
 const d=bubble("a","...");let sources=null,linkSrc=[],partialRead=false,plainResearch=false;
 try{
  let msgs=[{role:"system",content:sysPrompt(MODES[mode].p||BASE)},...c.m.slice(-12).map(m=>m.media?({role:"system",content:"ملاحظة داخلية للسياق فقط، ممنوع تكررها أو تذكرها: المستخدم شاف "+(m.media.type==="video"?"فيديو":"صورة")+" اتعملت عن: "+(m.prompt||m.vprompt||String(m.c).replace(/^\[[^\]]*\]\s*/,""))}):({role:m.r,content:m.c}))];
  let lastUser=msgs[msgs.length-1];
  if(imgData){lastUser.content=[{type:"text",text:text||"اوصف الصورة دي بشكل عام في سطرين أو تلاتة: نوع الشاشة أو المشهد وإيه فكرته. ماتحاولش تنقل أي نص مكتوب جواها، وماتخمّنش اسم تطبيق."},{type:"image_url",image_url:{url:imgData.full}}]}
  else{
   const uq=(text||"").trim();
   // «حول» لوحدها حرف جر («مناقشة حول …»)، وكانت بتخلي أي نص طويل فيه الكلمة دي ياخد رد
   // «مش بقدر أحجز ولا أدفع». التحويل بقى محتاج قرينة فلوس، والفحص كله على الرسائل القصيرة بس.
   const BOOKRE=/(^|[\s،.:؛!؟])(احجز|أحجز|تحجز|نحجز|اشتري|أشتري|تشتري|اشترى|ادفع|أدفع|تدفع|بوك)(لي|لى|لّي|ه|ها|\s|$)/;
   // حوّل 500 جنيه لفودافون كاش كانت بتعدي والتطبيق يسأل مين اللي هيتحول له، كأنه بيعرف يحوّل.
   const MONEYMV=/(تحويل|حوّ?ل)[^\n]{0,20}?(مبلغ|فلوس|جنيه|دولار|يورو|رصيد|كاش|فودافون|انستا|إنستا|محفظة)|اعمل تحويل|تحويل بنكي/;
   const HOWTO=/(ازاي|إزاي|كيف|طريقة|اعمل ايه|أعمل إيه)/;
   if(uq.length<400&&(BOOKRE.test(uq)||MONEYMV.test(uq))&&!HOWTO.test(uq)){const bm="أنا مش بقدر أحجز ولا أدفع حاجة بنفسي — مفيش عندي وسيلة دفع أو حجز. اللي أقدر أعمله إني أدورلك على الخيارات والأسعار والمواعيد، وتنت تحجز وتدفع من الموقع أو التطبيق بنفسك. تحب أدورلك؟";setA(d,bm);c.m.push({r:"assistant",c:bm});save();return}
   // read links the user pasted
   const urls=(uq.match(/https?:\/\/[^\s]+/g)||[]).slice(0,2);
   if(urls.length&&!cur().priv){setA(d,"بقرا اللينك... ");let add="",failed=0,js=0;for(const u of urls){try{
     /* d189: اللينك الملزوق كان بيمر على Jina بس. صفحة زي x.com بترجع من Jina سطرين
        («JavaScript is not available») فبتعدّي كنص، والمستخدم ياخد الرسالة العامة.
        دلوقتي: لو النص رفيع، بنسأل سيرفر رامبو كمان، وحيطة الجافاسكريبت بتغلب. */
     let r=readPage(await jina(u,15000),6000,3000);
     /* d189 (5.117): بنسأل سيرفر رامبو في كل لينك، مش بس لما النص يبقى رفيع —
        لأن Jina بيرجّع صفحة الدخول كنص طويل، والشرط القديم كان بيخلّي الفحص ما يحصلش.
        وأي ظهور لعبارة الجافاسكريبت من أي مسار بيغلب. */
     /* d189 (5.118): شيلنا قاعدة «الأطول يفوز» — كانت بتستبدل مقال Jina الحقيقي
        بصفحة حجب طويلة. سيرفر رامبو بقى مصدر بديل بس لما Jina مايجيبش نص،
        و«حيطة الجافاسكريبت» بس هي اللي بتغلب. */
     let jsShell=false;
     try{const rr=await post(CF+"/fetch",{url:u},null,9000);const j=await rr.json();
      if(j&&j.text&&String(j.text).length>200){const pr=readPage(decodeEnt(String(j.text)),6000,3000);
       if(pr.js)jsShell=true;else if(!r.text&&pr.text)r=pr}
     }catch(e){}
     if(jsShell)r={text:"",js:true};
     if(!r.text){failed++;if(r.js)js++;continue}add+="\n\n--- محتوى "+u+" ---\n"+r.text;linkSrc.push({u:u})}catch(e){failed++}}
    if(!linkSrc.length){const lm=unreadPage(js===urls.length);setA(d,lm);c.m.push({r:"assistant",c:lm});save();return}
    partialRead=failed>0;
    lastUser.content+=add+"\n\n(المطلوب منك: لخّص من محتوى الصفحة اللي فوق بس. ممنوع تضيف أسباب أو تفاصيل أو نتايج مش مكتوبة فيها، ولو حاجة مهمة مش موجودة فيها قول إنها مش مذكورة في الخبر.)"}
   else if((mode==="web"||urls.length)&&uq&&cur().priv){
    // محادثة فيها تسجيل خاص: ممنوع تتبعت لمزوّد تالت، فالسؤال اللي محتاج نت لازم يقول السبب
    // بدل ما الموديل يرد رد مبهم زي «مقدرش أأكد الوضع الحالي».
    // استثناء d152 (قرار Main، ٢٤ ديسمبر): سؤال أخبار موضوعه من مواضيع المتابعة بيتجاوب من المخزن
    // المحلي من غير أي نداء موديل ومن غير ما أي محتوى يطلع من الجهاز — المحتوى مش خارج أصلًا.
    // لو الإجابة احتاجت موديل أو شبكة، الرفض بيفضل زي ما هو. متقلبش القاعدة دي.
    let _wf=null;
    try{ if(isNews(uq)) _wf=await watchFirst(uq); }catch(e){}
    if(_wf&&_wf.fromWatch&&_wf.digest){
     setA(d,_wf.digest);
     if(_wf.res&&_wf.res.length){const sb=document.createElement("div");sb.className="src";
      sb.innerHTML="المصادر: "+_wf.res.map(function(r,i){return "["+(i+1)+"] <a href=\""+esc(r.u)+"\" target=\"_blank\" rel=\"noopener\">"+esc(hostOf(r.u)||r.s)+"</a>"+(r.date?" — "+esc(r.date):"")}).join(" · ");
      d.appendChild(sb)}
     c.m.push({r:"assistant",c:_wf.digest});save();return;
    }
    const pv="المحادثة دي فيها تسجيل صوتي خاص، فمش ببعت محتواها لمزوّد تالت — يعني مش هقدر أدور في النت من هنا. افتح محادثة جديدة واسألني نفس السؤال هناك وأنا هجيبلك الأخبار بمصادرها وتواريخها.";
    setA(d,pv);d.style.borderColor="var(--err)";
    const nb2=document.createElement("button");nb2.className="chip";nb2.textContent="محادثة جديدة";nb2.onclick=()=>{const b=$("bNew");if(b)b.click()};d.appendChild(nb2);
    c.m.push({r:"assistant",c:pv});save();return;
   }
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
    if(!isN&&(!rc||rc.thin)){const msg=rc?unreadPage(rc.js):"معرفتش أوصل لمصادر أقدر أتأكد منها دلوقتي، فمش هخمّن. جرّب لينك مباشر أو ابعت النص هنا.";setA(d,msg);c.m.push({r:"assistant",c:msg});save();return}
    if(rc){if(!isN){partialRead=!!rc.partial;plainResearch=true}sources=rc.res;if(isN)newsInfo=rc;lastUser.content=rc.ctx+"\n\nسؤال المستخدم: "+uq;try{window.__webCtx=String(rc.ctx||"")}catch(e){}}
    else if(isN){window.__ms=Date.now()-(window.__t0s||Date.now());const msg="دورت في المواقع المصرية النهارده ("+todayAr()+") وملقتش خبر عن «"+uq+"». مش هجاوب من معرفتي القديمة ومش هقدّم خبر قديم كأنه حصل النهارده. لو عندك لينك للخبر ابعتهولي وأنا أقراه.";
     setA(d,msg);c.m.push({r:"assistant",c:msg});save();return}
   }
   else if(mode==="meet"&&lastUser.content.length>14000){lastUser.content=await mapReduce(lastUser.content,d)}
  }
  if(newsInfo)msgs=[{role:"system",content:sysPrompt(MODES.web.p)},{role:"user",content:lastUser.content}];
  const readWarn=partialRead?"تنبيه: مقدرتش أقرا كل الصفحات. الرد مبني على اللي قدرت أقراه بس.":"";
  const trimModelSources=t=>{
   if(!sources&&!linkSrc.length)return t;
   const cut=t.search(/(?:^|\n)[ \t]*(?:#{1,6}[ \t]*)?(?:\*\*)?(?:المصادر|مصادر|المراجع|مراجع|sources|references)(?:\*\*)?[ \t]*(?:[:\uFF1A]|(?=\n|$))/i);
   return cut<0?t:t.slice(0,cut).trim();
  };
  const showAnswer=t=>{const shown=trimModelSources(t);setA(d,readWarn?readWarn+"\n\n"+shown:shown);};
  try{
   // صورة اتبعتت قبل كده في نفس المحادثة، والسؤال الحالي نصّي: الصورة مش مرفقة دلوقتي،
   // فمينفعش يخمّن رقم أو اسم جواها من وصفه القديم. (١٥ ديسمبر)
   if(!imgData&&c.m.some(function(m){return m&&m.img})){
    const lu=msgs[msgs.length-1];
    if(lu&&lu.role==="user"&&typeof lu.content==="string"&&lu.content.indexOf("مش مرفقة دلوقتي")<0){
     lu.content+="\n\n(ملاحظة: في المحادثة دي صورة اتبعتت قبل كده، وهي مش مرفقة في الرسالة الحالية. لو السؤال عن تفصيلة جوه الصورة زي رقم أو اسم أو تاريخ أو سعر، ومش متأكد منها من كلامك السابق، قول إنك محتاج تبعت الصورة تاني بدل ما تخمّن.)"
    }
   }
  }catch(e){}
  const out=await askRetry(msgs,showAnswer,{vision:!!imgData,signal:ctl.signal});
  let outF=out;const LAT=/(^|[^A-Za-z])([A-Za-z]{3,})(?![A-Za-z])/g;const okL=/^(iphone|ios|whatsapp|facebook|instagram|tiktok|youtube|google|wifi|app|gmail|excel|word|pdf|ok|http|https|www|com|api|usb|gps|ai|chatgpt|claude|pocketpal|aiko|rambo|safari|apple|android|windows)$/i;
  const stripped=out.replace(/```[\s\S]*?```/g,'').replace(/`[^`]*`/g,'').replace(/https?:\/\S+/g,'');const bad=[...stripped.matchAll(LAT)].map(x=>x[2]).filter(w=>!okL.test(w));
  const ALIENRE=/[\u0400-\u04FF\u0370-\u03FF\u3000-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF\u0900-\u097F\u00C0-\u024F\u1E00-\u1EFF]/;const alien=ALIENRE.test(stripped);
  const aN=(String(out).match(/[\u0600-\u06FF]/g)||[]).length,lN=(String(out).match(/[A-Za-z]/g)||[]).length;
  if((bad.length||alien)&&aN>0&&aN>=lN*0.4&&['chat','deep','web','plan','msg','study','sum'].includes(mode)&&!ctl.signal.aborted){hint('بصحّح اللغة...');try{outF=await askRetry([{role:'system',content:sysPrompt(BASE)},{role:'user',content:'أعد كتابة النص التالي بعامية مصرية سليمة بحروف عربية فقط، احذف أي كلمة أجنبية أو غريبة وسط الكلام، وصحح الإملاء، من غير ما تغير المعنى أو المعلومات. اكتب النص المصحح فقط:\n\n'+out}],showAnswer,{signal:ctl.signal,temp:0.2})}catch(e){outF=out}}
  let outN=String(outF||"").trim();
  // شبكة أمان إملائية: خطأ عربي متكرر بنشوفه فعلاً في ردود المذاكرة
  try{outN=outN.replace(/نفسة/g,"نفسه")}catch(e){}
  if(window.__imgRef){try{outN=legalWarn(outN,msgs)}catch(e){}window.__imgRef=0}
  try{ // لو رقم من النص الطويل ماظهرش في الملخص، نقوله بصراحة بدل ما يضيع في صمت
   const miss=(window.__mrNums||[]).filter(function(n){return outN.indexOf(n)<0});
   if(miss.length)outN+="\n\n(أرقام وردت في النص ومالقتهاش في الملخص: "+miss.join("، ")+" — راجعها.)";
   window.__mrNums=null}catch(e){}
  try{
   // سؤال عن سعر الفائدة: الجدول الرسمي فيه عائد إيداع وعائد إقراض (في صف واحد أحيانًا)،
   // والإجابة كانت بتاخد رقم واحد بس وتسيبه يبان كأنه السعر الوحيد.
   if(/سعر\s*الفائدة|الفايدة|العائد|الفائدة/.test(String(text||""))&&window.__webCtx){
    const C=String(window.__webCtx);
    const hasDepLab=/(الإيداع|الايداع|إيداع|ايداع)/.test(C), hasLenLab=/(الإقراض|الاقراض|إقراض|اقراض)/.test(C);
    let dep=null,len=null;
    const m1=C.match(/(?:الإيداع|الايداع|إيداع|ايداع)[^0-9%]{0,30}(\d{1,2}(?:\.\d{1,2})?)\s*%/i);
    const m2=C.match(/(?:الإقراض|الاقراض|إقراض|اقراض)[^0-9%]{0,30}(\d{1,2}(?:\.\d{1,2})?)\s*%/i);
    if(m1)dep=parseFloat(m1[1]);
    if(m2)len=parseFloat(m2[1]);
    if((dep==null||len==null)&&hasDepLab&&hasLenLab){
     const row=C.split("\n").find(function(x){return /\|\s*\d{1,2}(?:\.\d{1,2})?\s*%\s*\|\s*\d{1,2}(?:\.\d{1,2})?\s*%/.test(x)});
     if(row){const ns=(row.match(/(\d{1,2}(?:\.\d{1,2})?)\s*%/g)||[]).map(function(x){return parseFloat(x)});if(ns.length>=2){dep=ns[0];len=ns[1]}}
    }
    if(dep!=null&&len!=null&&dep!==len){
     const ans=(outN.match(/(\d{1,2}(?:\.\d{1,2})?)\s*%/g)||[]).map(function(x){return parseFloat(x)});
     const hasD=ans.some(function(v){return Math.abs(v-dep)<0.01});
     const hasL=ans.some(function(v){return Math.abs(v-len)<0.01});
     const f=function(v){return String(v).replace(/\.0+$/,"")};
     if(hasD&&!hasL)outN+="\n\n(وفي نفس الجدول الرسمي: عائد الإقراض لليلة واحدة "+f(len)+"٪ — مختلف عن عائد الإيداع "+f(dep)+"٪.)";
     else if(hasL&&!hasD)outN+="\n\n(وفي نفس الجدول الرسمي: عائد الإيداع لليلة واحدة "+f(dep)+"٪ — مختلف عن عائد الإقراض "+f(len)+"٪.)";
    }
   }
  }catch(e){}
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
  const __fbUsed=!!(window.__weak||window.__quotaNote), askedAll=String(text||"")+" "+String(show||"");
  if(window.__weak){outN=outN+"\n\n(ملحوظة: الموديل الأقوى مش متاح دلوقتي — الحصة المجانية ضربت سقف — فالجواب ده من موديل أصغر وممكن يكون أقل تفصيل.)";window.__weak=0}
  if(window.__quotaNote){outN=outN+"\n\n(الحصة المجانية اليومية خلصت — الرد ده من مسار تاني، وممكن يبقى أبسط أو أقل تفصيل. بترجع بكرة.)";window.__quotaNote=0}
  /* d159: رد من موديل بديل في سؤال قانوني/مالي/أرقام رسمية = ميتعرضش كإجابة.
     القرار في دالة نقيّة عشان تتختبر لوحدها. */
  if(__fbUsed){try{if(fbBlock(askedAll,outN)){outN=FB_MSG;window.__fbBlocked=1}}catch(e){}}

  if(mode==="tr")outN=fixLatinNum(outN);
  if(newsInfo){
   const nw=newsInfo.newest;
   if(nw&&nw.age!==null){const pre=nw.age>3?("أحدث حاجة لقيتها بتاريخ "+nw.date+" — مفيش حاجة أحدث من كده النهارده.\n\n"):("أحدث مصدر لقيته بتاريخ "+nw.date+".\n\n");if(outN.indexOf("أحدث")!==0)outN=pre+outN}
   else if(newsInfo.res&&newsInfo.res.length){outN="الصفحات اللي فتحتها مش مكتوب فيها تاريخ نشر واضح، فالخبر ده محتاج تتأكد منه.\n\n"+outN}
  }
  // حارس الكتابة المختلطة: كلمة عربية جواها حروف لاتينية (أو العكس) بترجع رد مش نظيف — بنعيد مرة واحدة
  try{
   // حروف صينية/يابانية/كورية في رد عربي = خلط برضه (١٩ ديسمبر: «هت\u5f00\u59cb ترتيب»)
   if(/[\u0600-\u06FF][A-Za-z]|[A-Za-z][\u0600-\u06FF]|[\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF]/.test(outN)){
    const fixM=[{role:"system",content:sysPrompt(MODES[mode].p||BASE)},{role:"user",content:"الرد ده فيه كلمة مختلطة (حروف عربية ولاتينية في نفس الكلمة) أو حروف من لغة تانية (صيني/ياباني/كوري) جوه الجملة العربية. أعد كتابته بنفس المعنى وبنفس الأرقام والأسماء، بحروف سليمة من غير خلط:\n\n"+outN}];
    const out2=await askRetry(fixM,null,{temp:.2,signal:ctl&&ctl.signal});
    if(out2&&!/[\u0600-\u06FF][A-Za-z]|[A-Za-z][\u0600-\u06FF]|[\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF]/.test(out2))outN=out2;
   }
  }catch(e){}
  outF=outN;
  // تقرير الاجتماع: قرار اتحسم مايتكررش في النقاط المفتوحة (d141)
  if(mode==="meet"&&!ctl.signal.aborted){try{outF=dedupeOpenPoints(outF)}catch(e){}}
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
  // خطة بميزانية: الموديل ما بيعرفش يحسب ولا يوزّع (١٩ ديسمبر: ميزانية ٥٠٠٠، الخطة جمعت ٦٨٧٨، وبعدين
  // الأرقام اختفت خالص). فالتوزيع والمجموع بقوا في الكود، والموديل بيكتب المهام بس.
  if(mode==="plan"&&!ctl.signal.aborted){
   try{
    const bud=_amounts(text);
    const need=wantDays(text);
    const f=function(n){try{return new Intl.NumberFormat("ar-EG",{maximumFractionDigits:2}).format(n)}catch(e){return String(n)}};
    const dayRe=/^\s*(?:[-*•]\s*)?(?:اليوم|يوم)\s*[٠-٩0-9]+\s*[:\uFF1A]/;
    const dayTask=function(l){return String(l||"").replace(/^\s*(?:[-*•]\s*)?(?:اليوم|يوم)\s*[٠-٩0-9]+\s*[:\uFF1A]\s*/,"").replace(/\s+/g," ").trim()};
    const tasksOf=function(txt){return txt.split("\n").filter(function(l){return dayRe.test(l)}).map(dayTask).filter(function(t){return t.length>12})};
    // (١) منع تكرار نفس اليوم: محاولة إصلاح واحدة بس
    try{
     const ts=tasksOf(outF);
     // التشابه بين الأيام بيتقاس على كلمات الجملة مش تطابق السطر: «مكان جديد» و«مكان ممتع» سطرين مختلفين ونفس اليوم
     const wsets=ts.map(function(x){return new Set(String(x).replace(/^اليوم\s*[0-9\u0660-\u0669]+\s*:?/,"").split(/[^\u0621-\u064Aa-zA-Z0-9]+/).filter(function(w){return w.length>2}))});
     let maxJ=0;
     for(let i2=0;i2<wsets.length;i2++)for(let j2=i2+1;j2<wsets.length;j2++){
      const a=wsets[i2],b=wsets[j2];let inter=0;a.forEach(function(w){if(b.has(w))inter++});
      const uni=a.size+b.size-inter;const jc=uni?inter/uni:0;if(jc>maxJ)maxJ=jc;
     }
     const dup=ts.length>1&&(new Set(ts).size<ts.length||maxJ>=0.5);
     if(dup){
      hint("الخطة فيها أيام متكررة، بعدلها...");
      const r=await askRetry([{role:"system",content:sysPrompt(MODES.plan.p)},{role:"user",content:"أعد كتابة الخطة دي بحيث كل يوم فيه مهمة مختلفة فعلاً عن باقي الأيام — ممنوع تكرار نفس الجملة في أكتر من يوم. نفس عدد الأيام ونفس عدد الساعات اليومية. متذكرش أي مبالغ أو أرقام فلوس خالص (التطبيق بيوزّع الميزانية). اكتب الأيام بس بالشكل «اليوم N: ...».\n\nالخطة الحالية:\n"+outF}],t=>setA(d,t),{signal:ctl.signal,temp:.5});
      if(r){const r2=String(r).trim();const t2=tasksOf(r2);if(t2.length>=need&&(new Set(t2).size>=t2.length-0))outF=r2}
     }
    }catch(e){}
    // (٢) شيل أي مبالغ من سطور الخطة، وبعدها وزّع الميزانية بالكود
    if(bud.length===1&&need>1){
     const target=bud[0];
     outF=outF.split("\n").map(function(l){
      return l.replace(/[،,]?\s*و?ميزانيتك\s+(?:اليوم|اليومية|لليوم|اليومى)\s*\.?/g,"")
              .replace(/[،,]?\s*(?:و?ندفع|ودفع|بندفع|بمبلغ|بميزانية|ميزانية|بتكلفة)\s*[0-9\u0660-\u0669][^.\n]*?(?:جنيه|جنيها|جنيهًا|ج\.م)/g,"")
              .replace(/\(?\s*[0-9\u0660-\u0669][0-9\u0660-\u0669٬,.]*\s*(?:جنيه|جنيها|جنيهًا|ج\.م)\s*\)?/g,"")
              .replace(/\s{2,}/g," ").trim();
     }).join("\n").replace(/\n{3,}/g,"\n\n").trim();
     // سطور الميزانية الفاضية اللي الموديل بيسيبها (عنوان + «اليوم N:» فاضي + «المجموع:») كانت
     // بتظهر كجدول فاضي قبل الجدول المحسوب. بتتشال قبل إضافة البلوك المحسوب.
     outF=outF.split("\n").filter(function(l){
      const s2=String(l).trim();
      if(/^الميزانية\s*:?\s*$/.test(s2))return false;
      if(/^الميزانية\s*[(\uFF08:]/.test(s2)&&!/[0-9\u0660-\u0669]/.test(s2))return false;
      if(/^اليوم\s*\d+\s*:?\s*$/.test(s2))return false;
      if(/^المجموع\s*:?\s*$/.test(s2))return false;
      return true;
     }).join("\n").replace(/\n{3,}/g,"\n\n").trim();
     // التوزيع بيتبع اليوم: يوم فيه خروج/مطعم/سوق/متحف أغلى من يوم في البيت
     const dayLines=outF.split("\n").filter(function(l){return /^اليوم\s*[0-9\u0660-\u0669]+/.test(String(l).trim())});
     const wts=[];
     for(let i3=0;i3<need;i3++){
      const ln=String(dayLines[i3]||"");
      // أوزان متدرجة: مطعم/سوق أغلى، متحف/سينما في النص، مشي/كورنيش أرخص، ويوم في البيت أرخص الكل
      const light=/البيت|في البيت|راحة|راحه|مذاكرة|مذاكره|شغل|نوم/.test(ln);
      const top=/مطعم|سوق|تسوق|مول|كافيه|قهوة|قهوه|خان|عشاء|غدا|غداء/.test(ln);
      const mid=/متحف|سينما|نادي|شاطئ|شاطي|مسرح|معرض/.test(ln);
      wts.push(light?0.5:(top?1.7:(mid?1.3:1.0)));
     }
     const wsum=wts.reduce(function(a,b){return a+b},0)||need;
     const vals=[];let acc=0;
     for(let i4=0;i4<need;i4++){const v=Math.round(target*wts[i4]/wsum);vals.push(v);acc+=v}
     const diff=Math.round((target-acc)*100)/100;
     if(diff!==0){let bi=0;for(let i5=1;i5<need;i5++)if(vals[i5]>vals[bi])bi=i5;vals[bi]=Math.round((vals[bi]+diff)*100)/100}
     let block="الميزانية (موزعة على الأيام حسب نشاط كل يوم، والمجموع محسوب):";
     for(let i=1;i<=need;i++){block+="\nاليوم "+i+": "+f(vals[i-1])+" جنيه"}
     block+="\nالمجموع: "+f(target)+" جنيه";
     outF=outF+"\n\n"+block;
    }
    // (٣) ساعات الشغل: لو المستخدم قال إنه بيشتغل، أي فترة بين ٩ و٥ بتتحول لـ«بعد الشغل» في الكود
    try{
     const works=/بشتغل|شغلي|شغل|دوام|مواعيد شغل/.test(String(text||""));
     if(works){
      const arH=function(v){let o="";for(const ch of String(v)){const i=AR_D.indexOf(ch);o+=i>=0?String(i):ch}return o};
      const inWork=function(h,mark){
       h=parseInt(h,10); if(!(h>=0&&h<=23))return false;
       if(/^(م|مساء|مساءً|ظهر|ظهراً|ظهرا)$/.test(mark||""))return false;
       return h>=9&&h<=16;
      };
      let changed=false;
      const fix=function(txt){
       // «من ٩ لـ ١١» / «من ١٠ صباحًا لـ ١٢ ظهرًا»
       txt=txt.replace(/(من\s*)([٠-٩0-9]{1,2})(?::[٠-٩0-9]{2})?\s*(صباح(?:اً|ا)?|صباحا|مساء(?:اً|ا)?|مساءا|ظهر(?:اً|ا)?|ظهرا|ص|م)?\s*(ل|لـ|إلى|الي|حتى|ـ)\s*([٠-٩0-9]{1,2})(?::[٠-٩0-9]{2})?\s*(صباح(?:اً|ا)?|صباحا|مساء(?:اً|ا)?|مساءا|ظهر(?:اً|ا)?|ظهرا|ص|م)?/g,
        function(m,p1,h1,mk1,sep,h2,mk2){
         const H1=arH(h1),H2=arH(h2);
         if(inWork(H1,mk1)||inWork(H2,mk2)){changed=true;return "بعد ما تنزل من الشغل "}
         return m;
        });
       // «٩:٠٠ صباحاً» لوحده
       txt=txt.replace(/([٠-٩0-9]{1,2}):([٠-٩0-9]{2})\s*(صباح(?:اً|ا)?|صباحا|مساء(?:اً|ا)?|مساءا|ظهر(?:اً|ا)?|ظهرا|ص|م)?/g,
        function(m,h,mn,mk){ const H=arH(h); if(inWork(H,mk)){changed=true;return "بعد الشغل"} return m; });
       return txt;
      };
      const fixed=fix(outF);
      if(changed)outF=fixed.replace(/\s{2,}/g," ").replace(/\s+([،.:])/g,"$1");
     }
    }catch(e){}
   }catch(e){}
  }
  outF=trimModelSources(outF);
  try{if(imgData&&imgData.facts&&imgData.facts.uniform){const __n=imgData.facts.name;if(COLOR_WORDS.test(outF)&&outF.indexOf(__n)<0){
   const mm=outF.match(COLOR_WORDS);const fem=!!(mm&&/(اء|ية|ة)$/.test(mm[0]));const target=fem?(FEMC[__n]||__n):__n;
   const fixed=outF.replace(COLOR_WORDS,target);
   if(fixed!==outF&&fixed.indexOf(__n)>=0){outF=fixed}else{outF+="\n\n(ملاحظة: لون الصورة فعلاً "+__n+" — ده محسوب من الصورة نفسها مش تخمين.)"}
  }}}catch(e){}
  outF=fixSums(outF);
  /* d193: سؤال مالي/شرح وفيه بند متحقق — الشرح للموديل، والأرقام الرسمية تتزقّ جنبه
     عشان رقم «مثلاً» في الشرح ما يتقريش كنسبة حقيقية. */
  try{ if(__leExtra){ outF=String(outF||"").trim()+"\n\n**الأرقام الرسمية المتحققة** (أي رقم في الشرح فوق مجرد مثال، مش النسب الحقيقية):\n"+__leExtra.answer+"\nالمصدر: "+__leExtra.source+"\n(آخر تحقق: "+__leExtra.verified+")"; __leExtra=null; } }catch(e){}
  outF=arSpace(outF);
  // ممنوع الرد يدّعي تعديل صورة في مسار المحادثة، لأن مسار المحادثة ما بيرسمش صور.
  if(!imgData&&/(تم تعديل الصورة|عدّلت الصورة|عدلت الصورة|اتعدلت الصورة|الصورة اتعدلت|تم تعديلها لتصبح)/.test(outF))outF=NOEDIT_CLAIM;
  if(readWarn)outF=readWarn+"\n\n"+outF;
  let full=outF;
  const pageRefs=linkSrc.length?linkSrc:plainResearch?sources:[];
  if(pageRefs.length){
   const refs=pageRefs.map((r,i)=>"["+(i+1)+"] "+new URL(r.u).href.replaceAll('"','%22')+(r.date?"\nتاريخ المصدر: "+r.date:""));
   full+="\n\nالمصادر:\n"+refs.join("\n");
  }
  setA(d,full);
  if(sources&&!plainResearch){const s=document.createElement("div");s.className="src";s.innerHTML="المصادر: "+sources.slice(0,4).map((r,i)=>`[${i+1}] <a href="${esc(r.u)}" target="_blank" rel="noopener">${esc(new URL(r.u).hostname.replace(/^www\./,""))}</a>`+(r.date?" — "+esc(r.date):"")).join(" · ");d.appendChild(s);full+="\n\nالمصادر:\n"+sources.slice(0,4).map((r,i)=>`[${i+1}] `+String(r.u||"").replace(/^https?:\/\/(www\.)?/,"").split("/")[0]+(r.date?" — "+r.date:"")).join("\n")}
  if(newsInfo&&newsInfo.scanNote){const sc=document.createElement("div");sc.className="src";sc.textContent=newsInfo.scanNote;d.appendChild(sc)}
  acts(d,full,true);c.m.push({r:"assistant",c:full});save();if(S.voice==="1")speak(outF);
 }catch(e){
  if(/stopped/.test(e.message)){d.innerHTML+="<br><span class='src'>(اتوقف)</span>"}
  else if(cur().priv){d.textContent="المحادثة دي فيها تسجيل صوتي خاص، فمش ببعت محتواها لمزوّد تالت. المزوّد الوحيد المسموح شغال عليه ضغط دلوقتي — افتح محادثة جديدة واسأل هناك.";d.style.borderColor="var(--err)";const nb=document.createElement("button");nb.className="chip";nb.textContent="محادثة جديدة";nb.onclick=()=>{const b=$("bNew");if(b)b.click()};d.appendChild(nb)}
  else{d.textContent="السيرفرات المجانية مشغولة شوية دلوقتي. استنى دقيقة وداس إعادة المحاولة، أو ابعت تاني.";d.style.borderColor="var(--err)"}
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
const OLD_DOC_NOTICE="المحادثة القديمة دي فيها نص مستند. افتح محادثة جديدة عشان النص ما يتبعتش لمزوّد خارجي. لو عايز تقرا مستند، افتح صفحة قراءة المستندات من زر المشبك.";
function hasLegacyDoc(c){return c.m.some(m=>m.r==="user"&&/\n--- محتوى الملف \(.*?\) ---\n/.test(String(m.c||"")))}
function regenerate(){if(busy)return;const c=cur();if(hasLegacyDoc(c)){bubble("a",OLD_DOC_NOTICE);return}while(c.m.length&&c.m[c.m.length-1].r!=="user")c.m.pop();const u=c.m.pop();if(!u)return;send(u.c,null,{})}
function setBusy(b){const s=$("bSend");s.textContent=b?"وقف":"➤";s.classList.toggle("stop",b)}
// الأرقام المهمة في نص طويل: خانتين وأكتر (عشان «24 جهاز» متضيعش)، مع استثناءات ضجيج
// محدودة: الساعات، أجزاء التواريخ، وأرقام الصفحات/السطور/البنود.
function keyNums(text){
 const t=String(text||"");const out=[];const seen={};
 const re=/[0-9\u0660-\u0669][0-9\u0660-\u0669.,\u066B\u066C]*/g;let m;
 while((m=re.exec(t))){
  const raw=m[0].replace(/[.,\u066B\u066C]+$/,"");
  const val=raw.replace(/[\u0660-\u0669]/g,d=>String(d.charCodeAt(0)&0xF));
  const digits=val.replace(/[^0-9]/g,"");
  if(digits.length<2)continue;
  const before=t.slice(Math.max(0,m.index-14),m.index), after=t.slice(m.index+raw.length,m.index+raw.length+2);
  if(/[:.]$/.test(before)||/^[:]/.test(after))continue;                 // وقت زي 2:30
  if(/[\/\-]$/.test(before)&&/^[0-9\/\-]/.test(after))continue;         // جزء من تاريخ
  if(/(صفحة|صفحه|سطر|بند|فقرة|فقره|صفحات|سطور|الفصل|المادة|الماده|رقم)\s*$/.test(before))continue; // ترقيم
  if(seen[val])continue;seen[val]=1;
  out.push(val);
  if(out.length>=30)break;
 }
 return out}
async function mapReduce(text,d){const parts=[];for(let i=0;i<text.length;i+=9000)parts.push(text.slice(i,i+9000));const notes=[];
 for(let i=0;i<parts.length;i++){setA(d,`النص طويل، بقرا الجزء ${i+1} من ${parts.length}...`);
  notes.push(await askRetry([{role:"system",content:BASE},{role:"user",content:"استخرج من هذا الجزء كل: المواضيع، القرارات، المهام (مين/إيه/امتى)، الأرقام والأسماء المذكورة. نقاط مختصرة ودقيقة، بدون إضافة:\n\n"+parts[i]}],null,{signal:ctl&&ctl.signal})); await sleep(1500)}
 // الأرقام والأسماء هي أول حاجة بتضيع في التلخيص على أجزاء: بنلمّها من الملاحظات
 // وبنحطها قدام الموديل كقايمة إلزامية، وبعدين بنتأكد إنها ظهرت في الرد.
 const nums=keyNums(text);
 try{window.__mrNums=nums}catch(e){}
 const lock=nums.length?("أرقام ومبالغ وردت في النص — كل واحد فيها لازم يظهر في الرد بنفس قيمته، وممنوع تسيب واحد منهم:\n"+nums.join(" · ")+"\n\n"):"";
 return "ده ملخص الأجزاء المستخرجة من نص طويل، اكتب منه الرد المطلوب:\n\n"+lock+notes.map((n,i)=>`[جزء ${i+1}]\n${n}`).join("\n\n")}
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
 const sys=kind==="video"?"You write prompts for a text-to-video model. Translate the user's idea (Egyptian Arabic) into ONE detailed English prompt: subject, action, setting, lighting, camera movement. Keep every item the user named and add NOTHING the user did not name: no extra people, no extra vehicles, no extra objects in the frame. If the user named only a car in a street, there is no person in the shot. If the user said cartoon/animation (كرتون/كرتوني/انيميشن/رسوم متحركة), the prompt MUST start with: 3D animated cartoon style like a Pixar movie, colorful, stylized characters, NOT realistic, NOT live action, NOT a photo. If no style is given, use a natural cinematic look. No brand names or real people. Output only the prompt."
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
async function genImage(prompt,c){const d=bubble("a","برسم الصورة... (ممكن توصل لدقيقة)");
 try{
  const en=addLandmarks(await toEnglish(prompt),prompt);let src=null;const errs=[];
  const seed=()=>Math.floor(Math.random()*1e6);
  const pol=(m)=>"https://image.pollinations.ai/prompt/"+encodeURIComponent(en)+"?width=768&height=768&nologo=true"+(m?"&model="+m:"")+"&seed="+seed();
  const flux=async()=>{setA(d,"برسم الصورة... ");const o=await gradioQ("https://black-forest-labs-flux-1-schnell.hf.space/gradio_api",2,[en,0,true,768,768,4],ctl.signal);const f=o[0];const u=f.url||("https://black-forest-labs-flux-1-schnell.hf.space/gradio_api/file="+f.path);const b=await (await fetch(u,{signal:ctl.signal})).blob();return await new Promise(ok=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.readAsDataURL(b)})};
  const ovh=async()=>{setA(d,"بجرب مصدر تاني... ");const r=await post(OVH+"/images/generations",{model:"stable-diffusion-xl-base-v10",prompt:en,n:1,response_format:"b64_json"},ctl.signal);const j=await r.json();return "data:image/png;base64,"+j.data[0].b64_json};
  const pl=async()=>{let u=null;for(const m of ["flux",""]){if(u)break;try{setA(d,"بجرب مصدر تالت... ");u=await loadImg(pol(m),70000)}catch(e){}}if(!u)throw 0;return u};
  const cf=async()=>{setA(d,"برسم الصورة... ");const r=await post(CF+"/image",{prompt:en},ctl.signal);const b=await r.blob();return await new Promise(ok=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.readAsDataURL(b)})};
  const horde=async()=>{setA(d,"بجرب مصدر مجاني تاني (ممكن ياخد دقيقة)... ");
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
  d.textContent="";d.appendChild(mediaEl({type:"image",url:store}));lastPicPrompt=prompt; // عشان طلب تعديل بعد كده يبقى له أساس
  const a=document.createElement("div");a.className="acts";const sv=document.createElement("button");sv.textContent="حفظ/مشاركة";sv.onclick=async()=>{try{const b=await (await fetch(store)).blob();const f=new File([b],"rambo.jpg",{type:b.type});if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f]});else window.open(store)}catch(e){}};a.appendChild(sv);
  const ed=document.createElement("button");ed.textContent="عدّل الوصف";ed.onclick=()=>{$("in").value="ارسم "+en;$("in").focus()};a.appendChild(ed);
  const kp=document.createElement("button");kp.textContent="احتفظ بالصورة";kp.onclick=async()=>{try{const u=imgUrls[imgId]||store;await iPut(imgId,u);imgUrls[imgId]=u;const mm=(cur().m||[]).find(x=>x.media&&x.media.id===imgId);if(mm){mm.media.kept=true;delete mm.media.notKept}save();kp.textContent="اتحفظت ✓"}catch(e){kp.textContent="مقدرتش أحفظ"}};a.appendChild(kp);
  const rg=document.createElement("button");rg.textContent="ارسم تاني";rg.onclick=()=>{if(busy)return;lastPicPrompt=prompt;send("ارسمها تاني")};a.appendChild(rg);d.appendChild(a);try{fitImgBubbles()}catch(e){}
  if(/(مكتوب|مكتوبة|مكتوب عليه|لافتة|يفطة|بوستر|كلمة|نص|عربي|اسم مكتوب)/.test(prompt)&&/[\u0600-\u06FF]/.test(prompt)){const w=document.createElement("div");w.className="src";w.textContent="(ملحوظة: موديلات الصور المجانية مش بتكتب عربي صح جوه الصورة — الحروف اللي جوه الصورة ممكن تطلع غلط. لو النص مهم، اكتبه انت فوق الصورة أو اطلب صورة من غيره.)";d.appendChild(w)}
  // الصورة بتفضل في الذاكرة بس. الحفظ في المتصفح بقى باختيار المستخدم لكل صورة.
  let imgId="i"+Date.now().toString(36)+Math.random().toString(36).slice(2,7),chatUrl=store;
  try{imgUrls[imgId]=store}catch(e){}
  c.m.push({r:"assistant",c:"[صورة] "+prompt,media:{type:"image",url:chatUrl,id:imgId,live:true},prompt:en});save();
 }catch(e){if(ctl&&ctl.signal.aborted){d.textContent="اتوقف."}else{d.textContent=e.message==="down"?downMsg("image"):"معرفتش أرسم الصورة دلوقتي (المصادر المجانية مشغولة أو الحد بتاعها خلص). ";const b=document.createElement("button");b.className="chip";b.textContent="جرّب تاني";b.onclick=()=>{if(busy)return;lastPicPrompt=prompt;send("ارسمها تاني")};d.appendChild(b)}}
 finally{busy=false;setBusy(false);hint("")}
}
// ---------- media store: video bytes kept on the phone
// الصور المولّدة: النقلة لـIndexedDB بتتنفّذ على الصور الجديدة بس، والقديمة بتفضل زي ما هي.
// الشغل مشغّل بمفتاح لحد المراجعة: ?imgidb=1 أو rambo.imgidb=1
const IMG_IDB=(function(){try{return /(?:^|[?&])imgidb=1/.test(location.search)||localStorage.getItem("rambo.imgidb")==="1"}catch(e){return false}})();
const vidUrls={};
function mdb(){return new Promise((ok,no)=>{const r=indexedDB.open("rambo-media",2);r.onupgradeneeded=()=>{const db=r.result;if(!db.objectStoreNames.contains("vid"))db.createObjectStore("vid",{keyPath:"id"});if(!db.objectStoreNames.contains("img"))db.createObjectStore("img",{keyPath:"id"})};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
const imgUrls={};
async function iPut(id,dataUrl){try{const d=await mdb();await new Promise((ok,no)=>{const t=d.transaction("img","readwrite");t.objectStore("img").put({id,dataUrl,ts:Date.now()});t.oncomplete=ok;t.onerror=no})}catch(e){}}
async function iGet(id){try{const d=await mdb();return await new Promise((ok,no)=>{const q=d.transaction("img").objectStore("img").get(id);q.onsuccess=()=>ok(q.result&&q.result.dataUrl);q.onerror=no})}catch(e){return null}}
async function loadImgs(){try{const d=await mdb();const all=await new Promise((ok,no)=>{const q=d.transaction("img").objectStore("img").getAll();q.onsuccess=()=>ok(q.result);q.onerror=no});for(const r of all){if(r.dataUrl&&!imgUrls[r.id])imgUrls[r.id]=r.dataUrl}}catch(e){}}
async function mPut(id,blob){try{const d=await mdb();await new Promise((ok,no)=>{const t=d.transaction("vid","readwrite");t.objectStore("vid").put({id,blob,ts:Date.now()});t.oncomplete=ok;t.onerror=no})}catch(e){}}
async function mAll(){try{const d=await mdb();return await new Promise((ok,no)=>{const q=d.transaction("vid").objectStore("vid").getAll();q.onsuccess=()=>ok(q.result);q.onerror=no})}catch(e){return[]}}
async function mTrim(keep){try{const all=(await mAll()).sort((a,b)=>b.ts-a.ts);if(all.length<=keep)return 0;const d=await mdb();const del=all.slice(keep);await new Promise(ok=>{const t=d.transaction("vid","readwrite");for(const o of del)t.objectStore("vid").delete(o.id);t.oncomplete=ok;t.onerror=ok});return del.length}catch(e){return 0}}
async function loadVids(){try{const all=await mAll();for(const r of all){if(r.blob&&!vidUrls[r.id])vidUrls[r.id]=URL.createObjectURL(r.blob)}}catch(e){}}
function dataUrlBlob(u){ // data: URL -> Blob من غير fetch (الـCSP بيمنع fetch على data:)
 const m=String(u||"").match(/^data:([^;,]*)(;base64)?,([\s\S]*)$/);
 if(!m)return null;const mime=m[1]||"application/octet-stream";
 if(m[2]){const bin=atob(m[3]);const a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return new Blob([a],{type:mime})}
 return new Blob([decodeURIComponent(m[3])],{type:mime})}
async function uploadGradio(base,dataUrl){
 // الرفع كان بيفشل دايمًا (Failed to fetch) لسببين: fetch على data: URL (الـCSP بيمنعها)،
 // و?upload_id في اللينك (المساحة بترفضه). الاتنين اتصلحوا.
 let b=null;
 try{b=dataUrlBlob(dataUrl)}catch(e){}
 if(!b){try{b=await (await fetch(dataUrl)).blob()}catch(e){throw new Error("baddata")}}
 const fd=new FormData();fd.append("files",b,"in.jpg");
 const r=await fetch(base+"/upload",{method:"POST",body:fd,signal:ctl&&ctl.signal});
 if(!r.ok)throw new Error("upload "+r.status);
 const j=await r.json();return {path:j[0],meta:{_type:"gradio.FileData"}}}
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
 {id:"freeai",name:"Free.ai (Qwen3)",kind:"chat",what:"مسار مجاني إضافي بدون مفتاح — احتياطي مستقل عن التلاتة التانيين",limit:"مجاني بدون مفتاح، من غير كارت، وحصته مستقلة",verified:true,pri:4},
 {id:"pol-text",name:"Pollinations (شات)",kind:"chat",what:"احتياطي لو اللي فوق وقعوا",limit:"مجاني بدون مفتاح، أبطأ وبيرجع ٤٢٩ لو الزحمة عالية",verified:true,pri:3},
 {id:"cf-image",name:"Cloudflare FLUX schnell (صور)",kind:"image",what:"رسم الصور من كلاود فلير",limit:"نفس حصة Cloudflare اليومية — مؤجّل لآخر مسار لحد ما الحصة ترتاح (قرار ٢٧ ديسمبر)",verified:true,pri:6},
 {id:"flux",name:"FLUX.1 schnell (Hugging Face)",kind:"image",what:"رسم الصور — أول مسار دلوقتي",limit:"مجاني بدون مفتاح، طابور على جهاز مشترك وممكن ياخد دقيقة",verified:true,pri:1},
 {id:"horde",name:"Stable Horde (صور)",kind:"image",what:"شبكة تطوعية مجانية لرسم الصور — احتياطي بعيد",limit:"مجاني بدون مفتاح، الطابور ممكن يوصل دقيقتين",verified:true,pri:3},
 {id:"ovh-img",name:"OVH SDXL (صور)",kind:"image",what:"احتياطي للصور على OVH",limit:"مجاني بدون مفتاح مع حد للطلبات",verified:true,pri:4},
 {id:"pol-img",name:"Pollinations (صور)",kind:"image",what:"آخر احتياطي للصور",limit:"مجاني بدون مفتاح، جودة أقل",verified:true,pri:5},
 {id:"wan",name:"Wan 2.2 (فيديو)",kind:"video",what:"فيديو حقيقي من صورة — ٨٣٢×٤٨٠ أو ٦٤٠×٦٤٠، حوالي ٤ ثواني",limit:"مجاني على ZeroGPU: الحصة حوالي دقيقتين شغل في اليوم لكل IP = فيديو أو اتنين",verified:true,pri:1},
 {id:"ltx",name:"LTX (فيديو)",kind:"video",what:"احتياطي لتوليد الفيديو",limit:"مجاني على ZeroGPU بنفس الحصة اليومية",verified:false,pri:2},
 {id:"cf-vision",name:"قراءة الصور (Llama 4 Scout)",kind:"vision",what:"يشوف الصورة اللي تبعتها ويوصفها أو يقرا اللي فيها",limit:"مجاني على حصة Cloudflare اليومية",verified:true,pri:1},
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
 const t=TOOLS.find(x=>x.id===id)||{};
 // 429 على الشات = زحمة مؤقتة، فتبريد قصير عشان التدوير يفضل شغال. الحصة الحقيقية (402/403/quota) هي اللي تستاهل ١٢ دقيقة.
 // «exceeded» لوحدها مش دليل حصة خلصت — OVH بيرد «API rate limit exceeded» وده زحمة مؤقتة
 const spent=/used up|daily|allocation|quota/i.test(msg)&&!/rate limit/i.test(msg);
 const mins=(t.kind==="chat")?(spent?240:(/402|403|429|busy|rate/i.test(msg)?0.2:0.5)):(/429|402|403|quota|busy|no result/i.test(msg)?12:3);
 if(spent)try{hint((t.name||"المسار")+" حصته خلصت — بجرب مسار تاني")}catch(e){}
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
 const kinds=[["chat","شات"],["image","صور"],["video","فيديو"],["vision","قراءة صور"],["speech","صوت"],["search","بحث"],["read","قراءة صفحات"]];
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
 b.dataset.busy="";b.textContent="افحص الأدوات دلوقتي";renderTools();hint("خلصت الفحص — شوف حالة كل أداة تحت")}
const VID_NEG="blurry, static, low quality, subtitles, watermark, deformed, distorted, extra fingers, bad hands";
const VID_ROUTES=[
 {name:"wan",land:false,base:WAN,fn:0,mk:(img,en,sec,land)=>[img,en,6,VID_NEG,Math.min(5,Math.max(2,sec)),1,1,Math.floor(Math.random()*1e9),false]},
 {name:"ltx",land:true,base:VSPACE,fn:2,mk:(img,en,sec,land)=>[en,img,land?512:832,land?832:512,Math.min(5,Math.max(2,sec)),Math.floor(Math.random()*1e9),"conv",false,false,false]}
];
// الفيديو بيتبني من صورة أول لقطة، وموديل الصور بيحط بنت في الكادر من نفسه (١٩ ديسمبر: طلب عربية في
// شارع بالليل، طلعت بنت في المقدمة في فيديوهين ورا بعض). لو المستخدم مذكرش شخص، بنقولها صريح.
const PERSONRE=/شخص|أشخاص|اشخاص|بنت|راجل|ست\b|ولد|طفل|اطفال|أطفال|ناس|رجل|امرأة|امراه|عروسة|عريس|شاب|فتاة|شابة|عيل|بشر|انسان|إنسان|person|people|man\b|woman|boy|girl|child|pedestrian|human/i;
function noPeople(en,q){
 try{ if(PERSONRE.test(String(q||"")))return en;
  const t=String(en||"").replace(/[.\s]+$/,"");
  if(/no people|empty street|no pedestrians/i.test(t))return t+".";
  return t+". Completely empty scene: no people, no pedestrians, no figures in the frame.";
 }catch(e){return en}
}
async function stillForVideo(prompt){
 const clean=String(prompt||"").replace(/فيديو|فيديوهات|مقطع|ريل/g,"صورة");
 const en=noPeople(addLandmarks(await toEnglish(clean,"image"),prompt),prompt);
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
 setA(d,"بحوّل الصورة لفيديو متحرك... ");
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
async function genVideo(prompt,imgFull,c){const d=bubble("a","بجهّز الفيديو... ");
 try{
  // «٥ ثواني» بأرقام عربية كانت بتتقري ٤ لأن \d مابيمسكش ٥. بنحوّل الأرقام الأول.
  const pNum=String(prompt||"").replace(/[\u0660-\u0669\u06F0-\u06F9]/g,d=>String(d.charCodeAt(0)&0xF));
  const sec=Math.min(5,Math.max(2,parseInt((pNum.match(/(\d)\s*(ثواني|ثانية|ثانيه|ثانيتين|sec|s\b)/)||[])[1])||4));
  const land=/أفقي|افقي|landscape|عريض/.test(prompt||"");
  const cart=/كرتون|انيميشن|أنيميشن|رسوم متحركة|animat|cartoon/i.test(prompt||"");
  let en=noPeople(addLandmarks((await toEnglish(prompt,"video")).slice(0,520),prompt),prompt).slice(0,900);
  if(cart&&!/cartoon|animated/i.test(en))en="3D animated cartoon style like a Pixar movie, NOT realistic, NOT live action. "+en;
  let src=imgFull;
  if(!src){setA(d,"برسم أول لقطة للفيديو... ");src=await stillForVideo(prompt)}
  setA(d,"برفع الصورة وبهيّئ التوليد... ");
  let blob=null,quota=false,lastErr="",directUrl=null,usedRoute=null;
  const vRoutes=VID_ROUTES.filter(r=>tAvail(r.name));
  // لو المستخدم طلب أفقي، نجرّب المسار اللي بيدعم الأفقي الأول بدل ما نطلّع مربع ونسكت.
  if(land)vRoutes.sort(function(a,b){return (b.land?1:0)-(a.land?1:0)});
  if(!vRoutes.length)throw new Error("down");
  for(const rt of vRoutes){if(blob||directUrl)break;
   let step="upload";
   try{
    setA(d,"بتولّد الفيديو... (ممكن ياخد دقيقة)");
    const img=await uploadGradio(rt.base,src);
    step="join";
    const data=rt.mk(img,en+(cart?", smooth cartoon animation, vibrant colors":", cinematic, natural motion"),sec,land);
    const out=await gradioRun(rt.base,rt.fn,data,ctl&&ctl.signal);
    step="file";
    const f=out&&out[0];const u=f&&(f.url||(f.path&&rt.base+"/file="+f.path));
    if(!u)throw new Error("nofile");
    step="download";
    try{blob=await fetchVid(u,ctl&&ctl.signal)}
    catch(e){if(/stopped|abort/i.test(String(e.message||e)))throw e;
     if(await probeVideo(u,12000))directUrl=u;else throw e}
    if(blob||directUrl){tOk(rt.name);usedRoute=rt}
   }catch(e){if(/stopped|abort/i.test(String(e.message||e)))throw e;
    if(e.message==="quota"){quota=true;const st=tEnt(rt.name);st.cool=Date.now()+6*3600000;st.fail=(st.fail||0)+1;st.err="quota";tSave()}else{const tagged=new Error(step+" | "+String(e.message||e).slice(0,80));tFail(rt.name,tagged);lastErr=String(tagged.message).slice(0,110)}}
  }
  if(!blob&&!directUrl)throw new Error(quota?"quota":"fail");
  let id=null,url=directUrl;
  if(blob){
   id="v"+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
   await mPut(id,blob);window.__vidDropped=await mTrim(8);
   url=URL.createObjectURL(blob);vidUrls[id]=url;
   vidBlobs[url]=new File([blob],"rambo.mp4",{type:blob.type});
  }
  d.textContent="";const v=mediaEl({type:"video",id,url});d.appendChild(v);
  const cap=document.createElement("div");cap.className="src";
  cap.textContent=blob?"فيديو حقيقي — بيتشغّل لوحده، ومحفوظ عندك جوه التطبيق":"فيديو حقيقي — بيتشغّل لوحده (النسخة دي مش محفوظة عندك، حمّلها لو عايز تحتفظ بيها)";
  d.appendChild(cap);
  if(window.__vidDropped>0){const dn=document.createElement("div");dn.className="src";dn.textContent="(المساحة بتسيب ٨ فيديوهات بس — أقدم فيديو اتشال عشان الجديد يتحفظ. نزّل اللي محتاجه.)";d.appendChild(dn);window.__vidDropped=0}
  if(land&&usedRoute&&usedRoute.land===false){
   const nn=document.createElement("div");nn.className="src";
   nn.textContent="(طلبت أفقي، والمسار اللي اشتغل دلوقتي مابيدعمش الأفقي — الفيديو طلع مربع. جرّب تاني لو لازم أفقي.)";
   d.appendChild(nn);
  }
  vidActs(d,url,prompt);
  const nm={r:"assistant",c:"[فيديو] "+prompt,media:{type:"video",id:id,url:url},vprompt:prompt};
  c.m.push(nm);save();
 }catch(e){
  if(/stopped|abort/i.test(String(e.message||e))){d.textContent="اتوقف."}
  else{
   d.textContent=e.message==="down"?downMsg("video"):e.message==="quota"
    ?"حصة توليد الفيديو المجانية خلصت دلوقتي (بتتجدّد بعد ٢٤ ساعة تقريبًا). مش هعرضلك صورة وأقولك دي فيديو. جرّب بعدين، أو اطلب مني صورة متحركة وانا هقولك صريح إنها صورة متحركة."
    :"مقدرتش أولّد فيديو حقيقي دلوقتي. مش هعرضلك صورة وأقولك دي فيديو.";
   const rg=document.createElement("button");rg.className="chip";rg.textContent="جرّب تاني";
   rg.onclick=()=>{if(busy)return;send(prompt,imgFull?{full:imgFull,thumb:null}:null,{mode:"vid"})};d.appendChild(rg);
   const mv=document.createElement("button");mv.className="chip";mv.textContent="صورة متحركة (مش فيديو حقيقي)";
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
function cleanTx(t){let s=String(t||"");for(const re of HALLU)s=s.replace(re," ");s=s.replace(/\s{2,}/g," ").replace(/\s+([،.!؟])/g,"$1").trim();if(/^(you|bye|ok|okay|thanks|thank you|thank you so much|the end|music|translation)[.!]?$/i.test(s))s="";return s}
async function transcribe(blob,name,onWait){
 if(blob.size<=6*1024*1024&&!window.__cfQuotaStt){for(let k=0;k<2;k++){try{
  const b64=await new Promise((ok,no)=>{const fr=new FileReader();fr.onload=()=>ok(String(fr.result).split(",")[1]);fr.onerror=no;fr.readAsDataURL(blob)});
  const r=await post(CF+"/stt",{audio:b64,language:(S.alang||"auto")});const j=await r.json();
  if(j&&typeof j.text==="string"){const t=cleanTx(j.text);window.__sttEmpty=t.trim()?"":1;return t}
  break}catch(e){if(/429|quota/i.test(String(e&&e.message||""))){window.__cfQuotaStt=Date.now();throw new Error("حصة التفريغ المجانية خلصت النهاردة — جرّب تاني بكره، أو اكتب النص بنفسك.")}if(k==1)break;onWait&&onWait(k+1);await sleep(2500)}}}
 // البديل OVH بقى طلب واحد في السنة للـIP (429 وretry-after أسبوع)، فمحاولة واحدة بس ومن غير انتظار
 if(blob.size<=6*1024*1024){try{const fd=new FormData();fd.append("file",blob,name||"a.m4a");fd.append("model","whisper-large-v3");if(S.alang&&S.alang!=="auto")fd.append("language",S.alang);fd.append("response_format","json");const r=await fetch(OVH+"/audio/transcriptions",{method:"POST",body:fd});if(r.ok)return cleanTx((await r.json()).text||"")}catch(e){}}
 throw new Error("خدمة التفريغ مش متاحة دلوقتي — جرّب تاني بعد شوية، أو اكتب النص بنفسك.")}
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
function audioDur(f){return new Promise(ok=>{try{const a=new Audio();let done=false;const u=URL.createObjectURL(f);
 const fin=v=>{if(done)return;done=true;try{URL.revokeObjectURL(u)}catch(e){};ok(v)};
 a.preload="metadata";a.onloadedmetadata=()=>fin(isFinite(a.duration)&&a.duration>0?a.duration:null);
 a.onerror=()=>fin(null);a.src=u;setTimeout(()=>fin(null),3000)}catch(e){ok(null)}})}
async function transcribeLong(file,onProg,secs,onWait){
 secs=secs||240;
 let chunks=[];
 if(/\.(m4a|mp4|mov|qta)$/i.test(file.name)||/mp4|m4a|quicktime/i.test(file.type)){
  try{const ix=await mp4Index(file),per=Math.round(secs*ix.sr/1024);for(let a=0;a<ix.samples.length;a+=per)chunks.push((a=>()=>aacChunk(file,ix,a,Math.min(ix.samples.length,a+per)))(a))}catch(e){chunks=[]}}
 if(!chunks.length){
  if(file.size<=6*1024*1024)chunks=[()=>file];
  else if(/mp3|mpeg|\.mp3$|\.aac$|audio\/aac/i.test(file.type+file.name)){const sz=4*1024*1024;for(let a=0;a<file.size;a+=sz)chunks.push((a=>()=>file.slice(a,a+sz,file.type||"audio/mpeg"))(a))}
  else throw new Error("الملف ده صيغته مش مدعومة للتقسيم. ارفعه بصيغة m4a (تسجيلات Voice Memos) أو mp3.")}
 const N=chunks.length,out=new Array(N);let next=0,fin=0,fail=0;
 const one=async i=>{
  const b=await chunks[i]();let t=null;
  for(let k=0;k<4&&t==null;k++){try{t=await transcribe(b,"part"+i+(b.type==="audio/aac"?".aac":".m4a"),onWait)}catch(e){if(/حصت|خلصت|مش متاحة/i.test(String(e&&e.message||"")))break;await sleepMs(6000*(k+1))}}
  if(t==null){fail++;out[i]="[جزء "+(i+1)+" مفقود]"}else{out[i]=t}
  fin++;onProg&&onProg(fin,N)};
 const worker=async()=>{while(next<N){const i=next++;await one(i)}};
 await Promise.all([worker(),worker()]);
 if(N>=3&&out.join("").replace(/\[جزء \d+ مفقود\]/g,"").trim().length<30)throw new Error("التفريغ رجع فاضي. غالبا حصة Cloudflare المجانية خلصت النهاردة، والبديل (OVH) مش بيقرا الملف الطويل. ماتعتبرش ده إن مفيش كلام. جرّب تاني بعد كام ساعة أو بكرة، والتقدم مش بيتحفظ، فلو انقطع لازم تبدأ من الأول.");
 return {text:out.join("\n"),fail,N}}

// ---------- keep screen on + saved segments
let WL=null;
async function wlOn(){try{if(navigator.wakeLock&&!WL){WL=await navigator.wakeLock.request("screen");WL.addEventListener("release",()=>{WL=null})}}catch(e){}}
function wlOff(){try{WL&&WL.release()}catch(e){}WL=null}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&typeof REC!=="undefined"&&REC){wlOn();REC.resume&&REC.resume()}});
function idb(){return new Promise((ok,no)=>{const r=indexedDB.open("rambo-rec",1);r.onupgradeneeded=()=>r.result.createObjectStore("seg",{keyPath:"id"});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
function audioSegment({id,sid,n,blob,ts}){return {id,sid,n,blob,ts}}
async function idbPut(o){try{const d=await idb();await new Promise((ok,no)=>{const t=d.transaction("seg","readwrite");t.objectStore("seg").put(audioSegment(o));t.oncomplete=ok;t.onerror=no})}catch(e){}}
async function idbAll(){try{const d=await idb();return await new Promise((ok,no)=>{const q=d.transaction("seg").objectStore("seg").getAll();q.onsuccess=()=>ok(q.result);q.onerror=no})}catch(e){return[]}}
async function idbDelS(sid){try{const all=await idbAll();const d=await idb();const t=d.transaction("seg","readwrite");all.filter(x=>x.sid===sid).forEach(x=>t.objectStore("seg").delete(x.id))}catch(e){}}
async function recoverRec(){if(REC||busy)return;const all=await idbAll();if(!all.length)return;
 const sid=all.map(x=>x.sid).sort().pop(),segs=all.filter(x=>x.sid===sid).sort((a,b)=>a.n-b.n);
 const c=cur();const d=bubble("a","لقيت تسجيل اجتماع متحفظ على الموبايل ("+segs.length+" جزء) ولسه ماخدش تقرير. تحب أكمّل التفريغ والتقرير؟");
 const b1=document.createElement("button");b1.className="ib";b1.textContent="كمّل التفريغ";const b2=document.createElement("button");b2.className="ib";b2.textContent="امسحه";
 b2.onclick=async()=>{await idbDelS(sid);d.textContent="اتمسح."};
 b1.onclick=async()=>{if(busy)return;busy=true;await wlOn();try{const tx=[];for(let i=0;i<segs.length;i++){setA(d,"بفرّغ الجزء "+(i+1)+" من "+segs.length+"...");let t=null;for(let k=0;k<3&&t==null;k++){try{t=await transcribe(segs[i].blob,"seg"+i+(segs[i].blob.type.includes("webm")?".webm":".m4a"))}catch(e){await sleep(6000)}}
   tx.push(t==null?"[جزء "+(i+1)+" مفقود]":t);}
   wlOff();const t=tx.join("\n");d.textContent="";busy=false;c.m.length||(c.t="اجتماع (مسترجع)");c.m.push({r:"user",c:"تسجيل اجتماع مسترجع"});if(!t.includes("[جزء")&&t.trim())idbDelS(sid);if(segs.length>=2&&t.replace(/\[جزء \d+ مفقود\]/g,"").trim().length<30){d.textContent=window.__sttEmpty?"التفريغ رجع فاضي — الخدمة ردّت ومفيش كلام مسموع في التسجيل. التسجيل لسه متحفظ على الموبايل.":"التفريغ رجع فاضي. غالبا حصة Cloudflare المجانية خلصت النهاردة. التسجيل لسه متحفظ على الموبايل، جرّب تاني بعد كام ساعة.";return}await afterTranscript(t,d,c)}catch(e){wlOff();busy=false;d.textContent="معرفتش أكمّل: "+(e.message||e)}};
 d.appendChild(document.createElement("br"));d.append(b1,b2)}
async function transcribeBig(file){ // OVH limit is per request; split big files by bytes is unsafe for m4a, so warn above 24MB
 if(file.size>24*1024*1024)throw new Error("الملف أكبر من 24 ميجا. قسّمه لأجزاء أقل (مثلاً ساعة لكل جزء) أو سجّله من داخل رامبو.");
 return transcribe(file,file.name)}
function attachmentNotice(message,isPdf=false){
 $("attachmentNotice").hidden=!message;
 $("attachmentMessage").textContent=message||"";
 $("attachmentReader").hidden=!isPdf;
}
function rejectPdfAttachment(f){
 if(!/^application\/pdf(?:\s*;|$)/i.test(f.type||"")&&!/\.pdf$/i.test(f.name||""))return false;
 attachmentNotice("شات السحابة ما بيقبلش ملفات PDF. الملف ما اتبعتش ولا اتحفظ.",true);
 return true;
}
$("fAud").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(!f||rejectPdfAttachment(f)||busy)return;attachmentNotice("");busy=true;const c=cur();c.m.length||(c.t="تفريغ: "+f.name.slice(0,30));
 c.m.push({r:"user",c:"تسجيل: "+f.name+" ("+(f.size<1048576?Math.max(1,Math.round(f.size/1024))+" كيلو":Math.round(f.size/1048576)+" ميجا")+")"});render();const d=bubble("a","بجهّز الملف وأقسّمه...");
 const __dur=await audioDur(f);
 await wlOn();
 try{const r=await transcribeLong(f,(a,n)=>setA(d,"بفرّغ التسجيل... "+a+" من "+n+" ("+Math.round(a*100/n)+"%) سيب الشاشة شغالة ومتقفلش التطبيق. لو التفريغ وقف، هتحتاج تبدأ من الأول."),240,n=>setA(d,"بحاول أفرّغ التسجيل... خدمة التفريغ المجانية بترد ببطء دلوقتي (محاولة "+n+"). سيب الصفحة مفتوحة."));
  wlOff();const t=r.text;const __w=(String(t).match(/[\u0621-\u064A]{2,}|[A-Za-z]{2,}/g)||[]).length;
  const __tx=String(t).replace(/\[جزء \d+ مفقود\]/g,"").trim();
  if(!__tx){if(r.fail)throw new Error("مش قادر أوصل لخدمة التفريغ المجانية دلوقتي — مفيش ولا جزء اتفّرغ، فمش هعمل تقرير من نص مش موجود. جرّب تاني بعد شوية.");throw new Error("مفيش كلام مفهوم في التسجيل (التفريغ رجع فاضي). مش هعمل تقرير من غير كلام حقيقي.")}
  if(__w<12&&!(__dur!=null&&__dur<=20))throw new Error("مفيش كلام مفهوم كفاية في التسجيل — اللي طلع منه: «"+__tx.slice(0,80)+"». مش هعمل تقرير من غير كلام حقيقي.");
  d.textContent="";busy=false;if(r.fail)hint("تنبيه: "+r.fail+" جزء مفقود من التفريغ. لو اخترت نفس الملف تاني، هيتفرّغ من الأول.");
  await afterTranscript(t,d,c)}
 catch(er){wlOff();d.textContent="معرفتش أفرّغ التسجيل: "+(er.message||er);busy=false}};

async function askOK(sys,user,min,needN){needN=needN==null?1:needN;const tries=[{},{key:"think"},{noCF:true},{key:"strong"},{noCF:true,key:"think"},{noCF:true}];
 for(const o of tries){try{const r=await askRetry([{role:"system",content:sys},{role:"user",content:user}],null,Object.assign({temp:.3,noPOL:true,signal:ctl&&ctl.signal},o));
  if(r&&r.trim().length>=min&&(r.match(/\n/g)||[]).length>=needN)return r.trim()}catch(e){if(/stopped/.test(e.message))throw e}
  await sleep(2500)}
 return null}
const NO_MEETING_DEC="مفيش قرارات نهائية واضحة.";
function tidyDec(x){
 const s=String(x||"").trim();
 if(!s)return "";
 // If the report found no decision, never promote discussion notes to decisions.
 return /مفيش قرارات نهائية واضحة|لا توجد قرارات نهائية|لم يتم اتخاذ (?:أي )?قرار|لم يُتخذ (?:أي )?قرار/.test(s)?NO_MEETING_DEC:s;
}

// ==== فحص الأرقام والمهام في تقرير الاجتماع (d148) ====
// قاعدة: رقم مش موجود في نص التفريغ = اختراع. بنحوّل كلام الأرقام («ألف وتسعمائة وثمانية وتسعين») لأرقام
// عشان المقارنة تبقى على القيمة مش على شكل الكتابة.
function meetArNorm(s){return String(s||"")
 .replace(/[\u064B-\u0652\u0640]/g,"")
 .replace(/[\u0623\u0625\u0622\u0671]/g,"\u0627").replace(/\u0649/g,"\u064A").replace(/\u0629/g,"\u0647").replace(/\u0624/g,"\u0648").replace(/\u0626/g,"\u064A")
 .replace(/[\u0660-\u0669]/g,function(d){return String("\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669".indexOf(d))})
 .replace(/[\u06F0-\u06F9]/g,function(d){return String("\u06F0\u06F1\u06F2\u06F3\u06F4\u06F5\u06F6\u06F7\u06F8\u06F9".indexOf(d))})
 .replace(/[^\u0600-\u06FF0-9A-Za-z\s.,%]/g," ")
 .replace(/\s+/g," ").trim().toLowerCase()}
var MEET_WU_RAW={"صفر":0,"واحد":1,"واحده":1,"اثنان":2,"اثنين":2,"اثنتان":2,"اثنتين":2,"ثلاثه":3,"اربعه":4,"خمسه":5,"سته":6,"سبعه":7,"ثمانيه":8,"تسعه":9,"عشره":10,"احدعشر":11,"اثناعشر":12,"عشرون":20,"عشرين":20,"ثلاثون":30,"ثلاثين":30,"اربعون":40,"اربعين":40,"خمسون":50,"خمسين":50,"ستون":60,"ستين":60,"سبعون":70,"سبعين":70,"ثمانون":80,"ثمانين":80,"تسعون":90,"تسعين":90,"مائه":100,"مائتان":200,"مائتين":200,"ثلاثمائه":300,"اربعمائه":400,"خمسمائه":500,"ستمائه":600,"سبعمائه":700,"ثمانمائه":800,"تسعمائه":900};
var MEET_WU={};for(var _mk in MEET_WU_RAW)MEET_WU[meetArNorm(_mk)]=MEET_WU_RAW[_mk];
function meetArNums(text){
 var t=meetArNorm(text),out=new Set(),m;
 var re=/[0-9]+(?:[.,][0-9]+)?/g;
 while((m=re.exec(t))){var v=Number(m[0].replace(/,/g,""));if(isFinite(v))out.add(v)}
 var words=t.split(" ").filter(Boolean),total=0,cur=0,run=false;
 function flush(){if(run){out.add(total+cur);total=0;cur=0;run=false}}
 for(var i=0;i<words.length;i++){
  var raw=words[i],keys=[raw];if(raw.length>1&&raw.charAt(0)==="\u0648")keys.push(raw.slice(1));
  var hit=null,j,k;
  for(j=0;j<keys.length;j++){if(Object.prototype.hasOwnProperty.call(MEET_WU,keys[j])){hit={t:"u",v:MEET_WU[keys[j]]};break}}
  if(!hit)for(j=0;j<keys.length;j++){k=keys[j];
   if(k==="\u0627\u0644\u0641"){hit={t:"k",v:1000};break}
   if(k==="\u0627\u0644\u0641\u064a\u0646"){hit={t:"a",v:2000};break}
   if(k==="\u0645\u0644\u064a\u0648\u0646"){hit={t:"k",v:1000000};break}
   if(k==="\u0645\u0644\u064a\u0648\u0646\u064a\u0646"){hit={t:"a",v:2000000};break}
   if(k==="\u0645\u0644\u064a\u0627\u0631"){hit={t:"k",v:1000000000};break}
  }
  if(!hit){flush();continue}
  if(hit.t==="u"){cur+=hit.v;run=true;continue}
  if(hit.t==="a"){total+=hit.v;cur=0;run=true;continue}
  total+=(cur||1)*hit.v;cur=0;run=true;
 }
 flush();
 return out;
}
// قسم «الأرقام»: كل سطر لازم رقمه يتلاقى في نص التفريغ، وإلا بيتشال. لو مفيش ولا سطر يفضل، القسم كله بيتشال.
function meetNumLines(nums,transcript){
 var have=meetArNums(transcript),lines=String(nums||"").split(/\n+/).map(function(x){return x.trim()}).filter(Boolean),keep=[];
 for(var i=0;i<lines.length;i++){
  var ln=lines[i];
  if(/^(\u0645\u0641\u064a\u0634 \u0623\u0631\u0642\u0627\u0645|\u0645\u0641\u064a\u0634 \u0627\u0631\u0642\u0627\u0645|\u0644\u0627 \u064a\u0648\u062c\u062f)/.test(ln)){keep.push(ln);continue}
  var ns=Array.from(meetArNums(ln));
  if(!ns.length)continue;
  var okAll=true;for(var j=0;j<ns.length;j++){if(!have.has(ns[j])){okAll=false;break}}
  if(!okAll)continue;
  keep.push(ln);
 }
 if(!keep.length)return "";
 return keep.join("\n");
}
// قسم «المهام»: لو نص التفريغ مافيهوش أي صيغة تكليف صريحة، القسم يفضل فاضي — السيرة الذاتية مش مهام.
var MEET_TASKMARK=/\u0647\u064a\u0639\u0645\u0644|\u0647\u062a\u0639\u0645\u0644|\u0647\u064a\u062a\u0627\u0628\u0639|\u0647\u062a\u062a\u0627\u0628\u0639|\u0647\u064a\u062c\u0647\u0632|\u0647\u062a\u062c\u0647\u0632|\u0647\u064a\u0628\u0639\u062a|\u0647\u062a\u0628\u0639\u062a|\u0647\u064a\u0631\u0633\u0644|\u0647\u062a\u0631\u0633\u0644|\u0647\u064a\u0633\u0644\u0645|\u0647\u062a\u0633\u0644\u0645|\u0647\u064a\u0631\u0627\u062c\u0639|\u0647\u0646\u0639\u0645\u0644|\u0647\u0646\u062a\u0627\u0628\u0639|\u0647\u0646\u062c\u0647\u0632|\u0647\u0646\u0628\u0639\u062a|\u0645\u0633\u0624\u0648\u0644|\u0645\u0633\u0626\u0648\u0644|\u0645\u0637\u0644\u0648\u0628|\u0644\u0627\u0632\u0645|\u062a\u0643\u0644\u064a\u0641|\u0645\u0643\u0644\u0641|\u064a\u062a\u0627\u0628\u0639|\u062a\u0628\u0639\u062a|\u064a\u0628\u0639\u062a|\u064a\u0633\u0644\u0645|\u062a\u0633\u0644\u0645|\u062a\u062c\u0647\u064a\u0632|\u0627\u0644\u0645\u0648\u0639\u062f \u0627\u0644\u0646\u0647\u0627\u0626\u064a|deadline|assign|follow up/i;
function meetTaskGate(act,transcript){
 if(!String(act||"").trim())return "";
 if(MEET_TASKMARK.test(String(transcript||"")))return act;
 return "";
}
// قسم المهام: «مش جاهز» تتحط بس لو الموديل رجع فاضي (سيرفر مشغول). لو النص مافيهوش مهام، القسم يبقى فاضي
// بقرار من الكود ومفيش أي تنبيه «حاول تاني» — التنبيه معناه فشل، ومفيش فشل هنا.
function meetTaskSection(act,transcript){
 var raw=String(act||"").trim();
 if(!raw)return {text:"",missing:true};
 var gated=meetTaskGate(raw,transcript);
 if(!gated)return {text:"مفيش مهام مذكورة في النص",missing:false};
 return {text:gated,missing:false};
}
// ==== نهاية فحص d148 ====


// ==== منع تكرار القرار في النقاط المفتوحة (d141) ====
// القاعدة كانت في البرومبت بس («أي نقطة اتحسمت بتحط في القرارات بس، ومتتكررش في النقاط المفتوحة»).
// بقى ليها فحص في الكود: أي سطر في النقاط المفتوحة بيشبه قرار بنسبة ≥ 0.6 بيتشال.
var OPEN_HEADS=["ملخص تنفيذي","الملخص التنفيذي","المواضيع","القرارات","المهام","الأرقام","النقاط المفتوحة","الحاضرون","التوصيات"];
function openHeadOf(line){
 var t=String(line||"").trim().replace(/^#+\s*/,"").replace(/^[-*•]\s*/,"").replace(/[:\uFF1A]\s*$/,"").trim();
 for(var i=0;i<OPEN_HEADS.length;i++){var h=OPEN_HEADS[i];if(t===h||(t.indexOf(h)===0&&t.length<=h.length+6))return h}
 return "";
}
function openWords(line){
 var t=String(line||"").replace(/^[-*•\d.]+\s*/,"").replace(/[\u064B-\u0652\u0640]/g,"")
  .replace(/[\u0623\u0625\u0622]/g,"\u0627").replace(/\u0649/g,"\u064A").replace(/\u0629/g,"\u0647")
  .replace(/[^\u0600-\u06FF0-9A-Za-z\s]/g," ").replace(/\s+/g," ").trim();
 var w=t.split(" ").filter(function(x){return x.length>1});
 return new Set(w);
}
function openSim(a,b){
 var A=openWords(a),B=openWords(b);if(!A.size||!B.size)return 0;
 var inter=0;A.forEach(function(x){if(B.has(x))inter++});
 return inter/(A.size+B.size-inter);
}
function dedupeOpenPoints(txt){
 var lines=String(txt||"").split("\n");
 var iDec=-1,iOpen=-1,endOpen=lines.length,i;
 for(i=0;i<lines.length;i++){var h=openHeadOf(lines[i]);
  if(h==="القرارات")iDec=i;
  if(h==="النقاط المفتوحة")iOpen=i;}
 if(iDec<0||iOpen<0||iOpen<iDec)return String(txt||"");
 for(i=iOpen+1;i<lines.length;i++){if(openHeadOf(lines[i])){endOpen=i;break}}
 var decs=[],opens=[];
 for(i=iDec+1;i<iOpen;i++){var l=lines[i].trim();if(l&&/^[-*•]/.test(l))decs.push(l)}
 for(i=iOpen+1;i<endOpen;i++){var l2=lines[i].trim();if(l2&&/^[-*•]/.test(l2))opens.push(l2)}
 if(!decs.length||!opens.length)return String(txt||"");
 var kept=opens.filter(function(o){for(var k=0;k<decs.length;k++){if(openSim(o,decs[k])>=0.6)return false}return true});
 if(kept.length===opens.length)return String(txt||"");
 var out=lines.slice(0,iOpen+1);
 if(kept.length)out=out.concat(kept);else out.push("- مفيش نقاط مفتوحة");
 return out.concat(lines.slice(endOpen)).join("\n");
}
// ==== نهاية d141 ====


// ==== فحوصات نص الاجتماع على نص مكتوب (d141) ====
// سطور التوقيعات مش مهام، وقايمة الحاضرين بترجع من نص المحضر. دوال نقيّة عشان تتجرّب على نص حقيقي
// (محضر رويدة) من غير تسجيل صوتي.
function meetSigLine(line){return /^[-•]?\s*(إعداد|اعداد|مراجعة|موافقة|اعتماد)\s*[:\uFF1A]/.test(String(line||"").trim())}
function meetDropSigLines(txt){return String(txt||"").split("\n").filter(function(l){return !meetSigLine(l)}).join("\n").trim()}
function meetAttendees(text){
 var sl=String(text||"").split("\n");
 var hi=sl.findIndex(function(l){return /أعضاء المجلس|اعضاء المجلس|الحاضرين|الحاضرون/.test(l)});
 var names=[];
 if(hi<0)return names;
 for(var k=hi+1;k<Math.min(sl.length,hi+30);k++){
  var l=sl[k].trim();
  if(/^(األجندة|الأجندة|الموضوع|الموازنة|الجدول)/.test(l))break;
  var mm=l.match(/^\.?\s*\d+\s*\.?\s*(.+)$/);if(!mm)continue;
  var nm=mm[1].replace(/اإل/g,"الإ").replace(/األ/g,"الأ").replace(/\./g," ").replace(/\s+/g," ").trim()
    .replace(/^(د|أ|م|سمو الأميرة|سمو الاميرة)\s+/,"").trim();
  var ar=(nm.match(/[\u0621-\u064A]/g)||[]).length;
  var digits=(nm.match(/[0-9\u0660-\u0669]/g)||[]).length;
  // سطر تاريخ زي «/03/2024الموافق 1445-09-08» مش اسم: فيه شرطة وتاريخ و«الموافق»
  if(/[\/\\]/.test(nm)||digits>2||/الموافق|هـــ|هــــ/.test(nm))continue;
  if(nm.length>=5&&ar>=8&&!/^[\d\s\/\-:.]+$/.test(nm))names.push(nm);
 }
 return names;
}
// ==== نهاية نص الاجتماع ====

async function meetingReport(text,c){
 const d=bubble("a","بجهّز تقرير الاجتماع... ");const SY="أنت مساعد مصري بيكتب تقارير اجتماعات. اكتب بعربي مبسط وواضح، من غير أي كلمة أجنبية.\nقاعدة ثابتة: كل معلومة أو رقم أو اسم أو قرار أو مهمة في التقرير لازم يكون مذكور حرفياً في نص الاجتماع. ممنوع تكمل من عندك أو تخترع تفاصيل (زي «سيتم متابعة الأداء بشكل دوري» أو جهة أو فريق مش مذكور). لو حاجة مش مذكورة، اكتب: مش مذكور.\nممنوع أي تعليق أو تقييم من عندك على المعلومة (زي «وهو موعد حاسم»، «جزء أساسي من الاستراتيجية»، «بشكل فعال»، «لضمان التقدم»). انقل المعلومة زي ما هي من غير تزيين.\nممنوع تكتب سطر عن حاجة مش موجودة في النص (زي «لم يتم ذكر تفاصيل أخرى عن…»). كلمة «مش مذكور» للحاجات المطلوبة بس: القرارات والمهام.\nقاعدة الفصل: كل سطر يخص معلومة واحدة بس. لو جملتين ورا بعض بيتكلموا عن حاجات مختلفة، افصلهم في سطرين وماتدمجهمش. وممنوع تنسب مهمة أو مسؤولية لشخص أو فريق مش منسوبة له صريح في النص — لو النص ماقالش مين المسؤول، اكتب: مش مذكور.";
 try{
  let notes=text;
  if(text.length>9000){const parts=[];for(let i=0;i<text.length;i+=7000)parts.push(text.slice(i,i+7000));const ns=[];
   for(let i=0;i<parts.length;i++){setA(d,"بقرا الاجتماع... جزء "+(i+1)+" من "+parts.length+" ");
    const r=await askOK(SY,"ده جزء من نص اجتماع. استخرج منه نقاط مختصرة ودقيقة: المواضيع، القرارات، المهام (مين/إيه/امتى لو اتذكر)، الأرقام والأسماء. سطر لكل نقطة.\n\n"+parts[i],40);ns.push(r||parts[i].slice(0,1500))}
   notes=ns.map((n,i)=>"[جزء "+(i+1)+"]\n"+n).join("\n\n");
   if(notes.length>12000){const g=[];for(let i=0;i<notes.length;i+=10000)g.push(notes.slice(i,i+10000));const m=[];for(let i=0;i<g.length;i++){setA(d,"بجمّع النقاط... "+(i+1)+" من "+g.length);m.push(await askOK(SY,"اجمع واختصر النقاط دي من غير ما تضيّع أي قرار أو مهمة أو رقم أو اسم:\n\n"+g[i],40)||g[i].slice(0,3000))}notes=m.join("\n\n")}}
  setA(d,"بكتب الملخص... ");
  const sum=await askOK(SY,"قاعدة إلزامية: اكتب بالعربي بالكامل، وممنوع أي حروف لاتينية أو كلمة إنجليزية جوه الجمل العربي.\nاكتب ملخص تنفيذي للاجتماع ده: نقطة واحدة لكل معلومة جديدة في النص، من غير تكرار ومن غير تزيين. كل نقطة جملة كاملة مفيدة، وكل نقطة في سطر جديد بتبدأ بشرطة. لو الاجتماع قصير، 3 نقاط كفاية.\n\n"+notes,60);
  setA(d,"بطلّع القرارات... ");
  const dec=tidyDec(await askOK(SY,"قاعدة إلزامية: اكتب بالعربي بالكامل، وممنوع أي حروف لاتينية أو كلمة إنجليزية جوه الجمل العربي.\nاكتب القرارات اللي اتاخدت في الاجتماع من النص بس (موافقة أو تخصيص أو تعيين). المعلومات اللي اتقالت كخلفية أو وصف للحالة متتحطش كقرار.\nقاعدة: القرار مش مهمة — أي جملة بتكلّف حد بحاجة («هتابع»، «هجهّز»، «هبعت») دي مهمة ومكانها قسم المهام مش القرارات. واكتب القرار بصيغة الغائب وبضمير واحد («منى تتابع المورد وترد على الحاضرين»). وممنوع تكتب «مش مذكور» في القرارات — لو مفيش قرار اكتب بس: مفيش قرارات نهائية واضحة. نقطة لكل قرار، كل نقطة في سطر جديد بتبدأ بشرطة. لو مفيش قرار صريح، اكتب بس: مفيش قرارات نهائية واضحة. ممنوع تكتب الاتجاه العام أو موضوع النقاش في خانة القرارات.\n\n"+notes,15,0));
  setA(d,"بطلّع المهام... ");
  const TASKP="قاعدة إلزامية: اكتب بالعربي بالكامل، وممنوع أي حروف لاتينية أو كلمة إنجليزية جوه الجمل العربي.\nقاعدة صياغة المهام: كل مهمة في سطر لوحده وتبدأ باسم المسؤول زي ما هو في النص، ولو حد اتذكر في الاجتماع من غير مهمة متكتبهوش في قسم المهام خالص. وسطور التوقيع (إعداد/مراجعة/موافقة/اعتماد ومعاها اسم) مش مهام — متحطهاش في المهام. ضمير واحد لكل سطر — حوّل كلام المتكلم للغائب من غير خلط («أنا هتابع المورد وأرد عليكم» → «تتابع المورد وترد عليهم»)، ومتشيلش كلمة أو حرف جر، ومتضيفش اسم حد كطرف في المهمة لو مش مذكور كده، واكتب الكلمات المشتقة صح («المبلغ المصروف»).\nاكتب قائمة المهام المطلوبة بعد الاجتماع، من النص بس. كل مهمة في سطر جديد بالشكل: - المسؤول: المهمة (الموعد لو مذكور). لو المسؤول أو الموعد مش مذكور اكتب: مش مذكور. متخترعش مسؤول ولا فريق ولا موعد.\n\n"+notes;
  let act=await askOK(SY,TASKP,40);
  // لو قسم المهام رجع فاضي بسبب انشغال السيرفر، بنعيد المحاولة مرتين قبل ما نسلّم تقرير ناقص.
  for(let k=0;k<1&&!act;k++){await sleep(3000);setA(d,"المهام مش جاهزة، بحاول تاني...");act=await askOK(SY,TASKP,40)}
  setA(d,"بجمع الأرقام... ");
  const nums=await askOK(SY,"قاعدة إلزامية: اكتب بالعربي بالكامل، وممنوع أي حروف لاتينية أو كلمة إنجليزية جوه الجمل العربي.\nاستخرج كل رقم في نص الاجتماع — مبلغ، نسبة، تاريخ، كمية، وقت — واكتب كل رقم في سطر بالشكل: الرقم — إيه اللي بيخصه. التاريخ يتكتب كامل في سطر واحد (٢٠ ديسمبر ٢٠٢٦) ومتقسمهوش لسطر يوم وسطر سنة، والنسبة تتكتب كاملة (١٥٪). ممنوع تكتب رقم مش في النص وممنوع تحسب حاجة. لو مفيش أرقام خالص اكتب: مفيش أرقام.\n\n"+notes,40);
  const missNames=[];
  const fmtB=function(v){return String(v||"").replace(/\s+-\s+/g,"\n- ").replace(/\n{2,}/g,"\n").trim()};
  const actSec=meetTaskSection(act,text);
  const sum2=arClean(fmtB(sum)),dec2=arClean(fmtB(dec)),act2=arClean(fmtB(actSec.text));
  // (d141) سطور التوقيع مش مهام — القاعدة كانت في البرومبت بس، بقى ليها فحص في الكود
  const _actClean=meetDropSigLines(act2);
  let actF=_actClean||act2;
  // (d140) ضمير واحد في المهام: قاعدة كانت في البرومبت بس. لو فيه سطر بصيغة المتكلم،
  // بيتطلب تصحيح مرة واحدة، وبيتقبل بس لو عدد المخالفات قل.
  try{
   const _pron=/^[-•]?\s*(?:.+?:)?\s*(أنا|انا|هتابع|هجهّز|هجهز|هرد|هبعت|هعمل|هكلم|هسأل|هروح|هجيب|هشوف)(\s|$|،)/;
   const _bad=function(t){return String(t||"").split("\n").filter(function(l){return _pron.test(String(l).trim())}).length};
   const _n0=_bad(actF);
   if(_n0>0){
    const _r=await askRetry([{role:"system",content:"حوّل كل سطر مهمة لصيغة الغائب بضمير واحد من أول السطر لآخره، من غير ما تشيل أي كلمة أو حرف جر ومن غير ما تضيف اسم حد. مثال: «هتابع المورد وأرد عليكم» → «تتابع المورد وترد عليهم». سيب المسؤول والموعد زي ما هما، وسيب السطور اللي مش فيها مشكلة."},{role:"user",content:actF}],null);
    if(_r){const _r2=String(_r).trim();if(_r2&&_bad(_r2)<_n0)actF=_r2}
   }
  }catch(e){}
  const sec=function(title,val,missing){if(val&&String(val).trim())return title+"\n"+String(val).trim();if(missing!==false)missNames.push(title.replace(/^[^\u0600-\u06FF]+/,"").trim());return title+"\n—"};
  const rep0=sec("ملخص تنفيذي",sum2)+"\n\n"+sec("القرارات",dec2)+"\n\n"+sec("المهام",actF,actSec.missing);
  // (d141) قايمة الحاضرين: لو النص فيه قايمة أعضاء والتقرير ضيّعها، بترجع من النص نفسه
  let attSec="";
  try{
   const _names=meetAttendees(text);
   if(_names.length){
    const _miss=_names.filter(function(n){const core=n.split(" ").filter(function(w){return w.length>2});
      if(!core.length)return false;
      const hit=core.filter(function(w){return rep0.indexOf(w)>=0}).length;
      return hit<Math.ceil(core.length*0.6)});
    if(_miss.length)attSec="الحاضرون:\n"+_names.map(function(n){return "- "+n}).join("\n");
   }
  }catch(e){}
  const repFull=attSec?rep0+"\n\n"+attSec:rep0;
  const numsF=meetNumLines(nums,text);
  const numSec=(numsF&&!/^\s*مفيش أرقام\s*$/.test(String(numsF).trim()))?sec("الأرقام",arClean(fmtB(numsF))):"";
  const rep=repFull+(numSec?"\n\n"+numSec:"")+(missNames.length?"\n\n(تنبيه: مش جاهز دلوقتي: "+missNames.join("، ")+" — السيرفر المجاني كان مشغول. اضغط «حاول تاني».)":"");
  c.m.push({r:"assistant",c:rep});save();d.textContent=rep;d.classList.add("meeting-report");acts(d,rep);
  if(missNames.length){
   const btn=document.createElement("button");btn.className="chip";btn.textContent="حاول تاني";
   btn.onclick=async()=>{if(busy)return;btn.disabled=true;btn.textContent="بحاول...";
    try{
     const r2=await askOK(SY,TASKP,40);
     if(r2){const fixed=rep0.replace(/المهام\n—\s*$/,"المهام\n"+arClean(fmtB(r2)).trim())+(numSec?"\n\n"+numSec:"");d.textContent=fixed;d.classList.add("meeting-report");c.m[c.m.length-1].c=fixed;save();btn.remove();hint("تمام — قسم المهام اتعمله")}
     else{btn.disabled=false;btn.textContent="حاول تاني";hint("السيرفر لسه مشغول — جرّب بعد شوية")}
    }catch(e){btn.disabled=false;btn.textContent="حاول تاني"}
   };
   d.appendChild(btn);
  }
 }catch(e){d.textContent=/stopped/.test(e.message)?"اتوقف.":"معرفتش أكمّل التقرير دلوقتي. اكتب: اعمل ملخص تنفيذي للاجتماع ده، وهحاول تاني."}
}
// لزق عربي/رقم من غير مسافة (زي «هو20.00%») بيخلّي الرقم يبان مش مضبوط. (١٢ ديسمبر)
function arSpace(t){return String(t||"").replace(/([\u0600-\u06FF])([0-9])/g,"$1 $2").replace(/([0-9%])([\u0600-\u06FF])/g,"$1 $2")}
function arClean(t){return String(t||"").split("\n").map(function(line){
 if(!/[\u0600-\u06FF]/.test(line))return line;
 return line.replace(/[\u0600-\u06FF\u0660-\u0669]+[A-Za-z][A-Za-z0-9]*/g,"").replace(/[A-Za-z][A-Za-z0-9]*[\u0600-\u06FF\u0660-\u0669]+/g,"").replace(/[ \t]{2,}/g," ").replace(/[ \t]+([،.:؛!؟])/g,"$1").trim();
}).join("\n")}
const arRatio=x=>{const l=(x.match(/[A-Za-z\u0600-\u06FF\u00C0-\u024F\u0400-\u04FF\u0900-\u097F\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]/g)||[]);const a=(x.match(/[\u0600-\u06FF]/g)||[]);return l.length?a.length/l.length:1};
async function translateAr(t,onP){const parts=[];let cur="";for(const ln of t.split(/\n+/)){if((cur+ln).length>3500&&cur){parts.push(cur);cur=""}cur+=(cur?"\n":"")+ln}if(cur)parts.push(cur);
 const out=[];for(let i=0;i<parts.length;i++){onP&&onP(i+1,parts.length);
  out.push(await askRetry([{role:"system",content:"أنت مترجم محترف. ترجم النص التالي للعربية الفصحى المبسطة اللي أي مصري يفهمها بسهولة. حافظ على المعنى والأسماء والأرقام بالظبط، من غير أي إضافة أو حذف أو شرح. اكتب العربية فقط."},{role:"user",content:parts[i]}],null,{temp:.2,signal:ctl&&ctl.signal}));await sleep(800)}
 return out.join("\n")}
async function afterTranscript(t,d,c){
 if(!sessionTranscriptHistory.has(c))sessionTranscriptHistory.set(c,c.m.slice());
 c.priv=true;
 let ar=null;
 if(t.trim()&&arRatio(t)<0.4){setA(d,"النص بلغة أجنبية، بترجمه للعربي... ");try{ar=await translateAr(t,(i,n)=>setA(d,"بترجم للعربي... جزء "+i+" من "+n+" "))}catch(e){ar=null}}
 const shown=ar?("النص الأصلي:\n"+t+"\n\nالترجمة العربية:\n"+ar):("التفريغ:\n"+t)+(arRatio(t)<0.4?"\n\n(معرفتش أترجمه دلوقتي، السيرفر مشغول. جرب كمان شوية.)":"");
 const ephemeral="التفريغ والتقرير والردود اللي بعدهم في نفس المحادثة مش بيتحفظوا بعد تحديث الصفحة أو قفلها. انسخ اللي محتاجه أو نزّله قبل ما تقفل.";
 c.m.push({r:"assistant",c:shown+"\n\n"+ephemeral});save();d.textContent=shown;
 const notice=document.createElement("p");notice.className="src";notice.textContent=ephemeral;d.appendChild(notice);acts(d,shown);
 {const ac=d.querySelector(".acts");
  if(ar){const b=document.createElement("button");b.textContent="نسخ العربي بس";b.onclick=async()=>{try{await navigator.clipboard.writeText(ar);b.textContent="اتنسخ ✓"}catch(e){b.textContent="مش قادر"}};ac&&ac.appendChild(b)}
  const fb=document.createElement("button");fb.textContent="ملف";fb.onclick=()=>{const f=new File([shown],"transcript.txt",{type:"text/plain"});if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f]}).catch(()=>{});else{const a=document.createElement("a");a.href=URL.createObjectURL(f);a.download="transcript.txt";a.click()}};ac&&ac.appendChild(fb)}
 // فحص وضوح التفريغ قبل بناء أي تقرير: التفريغ الغلط مايتبنيش عليه تقرير من غير ما المستخدم يعرف
 try{
  const _v=await askRetry([{role:"system",content:"أنت مراجع نص عربي. لو النص فيه كلمة غريبة أو مش مفهومة أو جملة مكسورة، اكتب «غير واضح» وبس. لو النص مفهوم اكتب «واضح» وبس."},{role:"user",content:String(t||"").slice(0,1200)}],null,{temp:0});
  if(/غير واضح|مش واضح/.test(String(_v||""))){
   const w=document.createElement("p");w.className="src";w.style.color="#b3261e";w.textContent="⚠️ التفريغ مش واضح في أجزاء — راجع النص فوق قبل ما تعتمد التقرير.";
   try{d.appendChild(w)}catch(e){}
   try{c.m.push({r:"assistant",c:"⚠️ التفريغ مش واضح في أجزاء — راجع النص قبل ما تعتمد التقرير."})}catch(e){}
  }
 }catch(e){}
 await meetingReport(ar||t,c)}
let recBlobs=[],REC=null,MR=null,recParts=[],recTxt=[],recTimer=null,recStart=0,stream=null;
function mime(){for(const m of ["audio/mp4","audio/webm;codecs=opus","audio/webm"])if(window.MediaRecorder&&MediaRecorder.isTypeSupported(m))return m;return ""}
async function toggleRec(){
 if(REC){REC.stop2();return}
 if(!window.MediaRecorder){hint("التسجيل مش مدعوم هنا. سجّل بتطبيق Voice Memos وارفعه من زر رفع التسجيل");return}
 try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){hint("لازم تدي Safari إذن الميكروفون");return}
 await wlOn();showRecBar(true);
 recTxt=[];recBlobs=[];recStart=Date.now();let seg=0,pend=[],stopping=false;const sid="m"+Date.now();
 const mt=mime();
 const startSeg=()=>{const m=new MediaRecorder(stream,mt?{mimeType:mt,audioBitsPerSecond:32000}:{audioBitsPerSecond:32000});const ch=[];const n0=seg+1;
  m.ondataavailable=e=>{if(e.data.size){ch.push(e.data);idbPut({id:sid+"_"+n0,sid,n:n0,blob:new Blob(ch,{type:m.mimeType||mt||"audio/mp4"}),ts:Date.now()})}};
  m.onstop=()=>{const b=new Blob(ch,{type:m.mimeType||mt||"audio/mp4"});const ext=(b.type.includes("webm")?"webm":"m4a");const n=++seg;recBlobs.push(b);idbPut({id:sid+"_"+n,sid,n,blob:b,ts:Date.now()});
   pend.push((async()=>{for(let i=0;i<3;i++){try{recTxt[n]=await transcribe(b,"seg"+n+"."+ext);return}catch(e){await sleep(8000)}}recTxt[n]="[جزء مفقود]"})());
   if(!stopping)startSeg();};
  m.start(30000);MR=m;};
 REC={stop2:async()=>{stopping=true;wlOff();clearInterval(recTimer);try{MR.stop()}catch(e){}stream.getTracks().forEach(t=>t.stop());MR=null;REC=null;showRecBar(false);
   const c=cur();c.m.length||(c.t="اجتماع "+new Date().toLocaleString("ar-EG"));c.m.push({r:"user",c:"سجلت اجتماع"});render();const d=bubble("a","بفرّغ التسجيل... استنى لحظات.");
   await sleep(800);await Promise.all(pend);const t=recTxt.filter(Boolean).join("\n");
   if(!t.trim()||t.includes("[جزء مفقود]")){d.textContent="التفريغ التلقائي فشل أو ناقص (السيرفر المجاني مشغول). التسجيل لسه معاك: اضغط الزرار تحت واحفظه، وفرّغه في تطبيق Aiko، وبعدها الصق النص هنا.";const b=document.createElement("button");b.className="ib";b.textContent="حفظ التسجيل";b.onclick=()=>{const fs=recBlobs.map((x,i)=>new File([x],"meeting"+(i+1)+(x.type.includes("webm")?".webm":".m4a"),{type:x.type}));if(navigator.canShare&&navigator.canShare({files:fs}))navigator.share({files:fs}).catch(()=>{});else hint("المتصفح مش بيدعم المشاركة هنا")};d.appendChild(document.createElement("br"));d.appendChild(b);if(!t.trim())return}
   if(!t.includes("[جزء مفقود]"))idbDelS(sid);await afterTranscript(t,d,c)},
  resume:async()=>{if(stopping)return;try{if(!stream||stream.getTracks().some(t=>t.readyState==="ended"))stream=await navigator.mediaDevices.getUserMedia({audio:true});if(!MR||MR.state!=="recording")startSeg()}catch(e){}}};
 startSeg();
 recTimer=setInterval(()=>{const s=Math.floor((Date.now()-recStart)/1000);hint("بسجّل "+Math.floor(s/60)+":"+String(s%60).padStart(2,"0")+(WL?" — الشاشة هتفضل شغالة، سيب الموبايل على الشاحن":" — تنبيه: قفل الشاشة هيوقف التسجيل، سيب الشاشة مفتوحة"));
  if(MR&&MR.state==="recording"&&s%240===239){MR.stop()} },1000);
}
// ---------- ui
function imageUploadBusy(){
 if(!busy)return false;
 attachmentNotice("رامبو لسه شغّال على طلب تاني. استنى لما يخلص وبعدين اختار الصورة تاني. المسودة زي ما هي.");
 return true;
}
$("bImg").onclick=()=>{if(imageUploadBusy())return;attachmentNotice("");$("fImg").click()};
$("fImg").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(!f||rejectPdfAttachment(f)||imageUploadBusy())return;
 attachmentNotice("");
 let img;const url=URL.createObjectURL(f);
 try{img=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=url})}
 catch(e){attachmentNotice("معرفتش أفتح الملف كصورة. اختار صورة زي JPG أو PNG وجرب تاني.");return}
 finally{URL.revokeObjectURL(url)}
 if(imageUploadBusy())return;
 const sc=(m)=>{const k=Math.min(1,m/Math.max(img.width,img.height));const c=document.createElement("canvas");c.width=img.width*k;c.height=img.height*k;c.getContext("2d").drawImage(img,0,0,c.width,c.height);return c.toDataURL("image/jpeg",.82)};
 const full=sc(mode==="vid"?1024:1400),thumb=sc(300);
 const t=$("in").value;$("in").value="";autosize();
 send(t,{full,thumb,facts:imgFacts(img)})};
$("bMeet").onclick=()=>$("shMeet").classList.add("on");$("mClose").onclick=()=>$("shMeet").classList.remove("on");$("mRec").onclick=()=>{$("shMeet").classList.remove("on");toggleRec()};$("mUp").onclick=()=>{$("shMeet").classList.remove("on");$("fAud").click()};
function autosize(){const t=$("in");t.style.height="auto";t.style.height=Math.min(140,t.scrollHeight)+"px"}
$("in").oninput=autosize;
$("bSend").onclick=()=>{if(busy){ctl&&ctl.abort();return}const t=$("in").value;$("in").value="";autosize();send(t)};
$("in").onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey&&e.ctrlKey){e.preventDefault();$("bSend").click()}};
$("bNew").onclick=()=>{S.cur=null;cur();render();save()};
$("bMenu").onclick=()=>{const h=$("hist");h.innerHTML="";CH.forEach(c=>{const r=document.createElement("div");r.className="li";const b=document.createElement("b");b.textContent=c.t;b.onclick=()=>{S.cur=c.id;save();render();$("shHist").classList.remove("on")};const x=document.createElement("button");x.className="ib";x.textContent="حذف";x.onclick=()=>{CH=CH.filter(z=>z.id!==c.id);if(S.cur===c.id)S.cur=null;save();$("bMenu").onclick()};r.append(b,x);h.appendChild(r)});if(!CH.length)h.textContent="لا يوجد محادثات";$("shHist").classList.add("on")};
$("cH").onclick=()=>$("shHist").classList.remove("on");
$("bSet").onclick=()=>{$("sModel").value=S.model;$("sVoice").value=S.voice;$("sLang").value=S.lang;$("sMem").value=S.mem||"";$("shSet").classList.add("on")};
$("cS").onclick=()=>{S.model=$("sModel").value;S.voice=$("sVoice").value;S.lang=$("sLang").value;S.mem=$("sMem").value.slice(0,800);save();$("shSet").classList.remove("on")};
$("bTools").onclick=()=>{$("shSet").classList.remove("on");renderTools();$("shTools").classList.add("on")};
$("tClose").onclick=()=>$("shTools").classList.remove("on");
$("tProbe").onclick=()=>{probeTools()};
$("bClr").onclick=()=>{if($("bClr").dataset.s){CH=[];S.cur=null;save();render();$("bClr").dataset.s="";$("bClr").textContent="مسح كل المحادثات";$("shSet").classList.remove("on")}else{$("bClr").dataset.s=1;$("bClr").textContent="اضغط تاني للتأكيد"}};
addEventListener("offline",()=>hint("مفيش إنترنت. رامبو أونلاين محتاج نت. "));
fixVerDates(["verLine","verSet"]);
async function loadWatch(){try{
 const j=await watchTopicJson("beit-elwatan");const allItems=(j.items||[]);const items=allItems.slice(0,10);if(!items.length)return;
 const latest=latestWatchDate(j.items||[]);
 try{var __h=await watchHealth(); if(__h&&__h.checkedAt&&(!j.checkedAt||Date.parse(__h.checkedAt)>Date.parse(j.checkedAt))) j.checkedAt=__h.checkedAt;}catch(e){}
 const bar=document.createElement("div");bar.className="watchbar";
 // «جديد» = الأخبار اللي اتضافت بعد آخر مرة رامي فتح المتابعة، مش رقم ثابت من الملف
 const SK="rambo.watch.seen."+(j.topic||"beit-elwatan");let seen=0;try{seen=Number(localStorage.getItem(SK)||0)||0}catch(e){}
 // d186: العدّاد كان بيعد جوه أول ١٠ بس (حد العرض)، فكان بيسقّف الرقم على ١٠
 // ويقول «جديد: ١٠» وفيه ١٨. دلوقتي بيعد على كل الأخبار، والعرض بس هو اللي ١٠.
 const unseen=allItems.filter(x=>{const t=Date.parse(x.firstSeen||"")||0;return !seen||t>seen}).length;
 const cnt=seen?unseen:(j.newCount||0);
 const sp=document.createElement("span");sp.textContent="متابعة بيت الوطن | "+(cnt?"جديد: "+cnt:"مفيش جديد")+" | آخر تاريخ نشر: ";
 const day=document.createElement("bdi");day.dir="ltr";day.textContent=latest||"مش معروف";sp.appendChild(day);
 // آخر فحص: بيفرّق بين «مفيش جديد» و«المتابعة واقفة» — من غيره الاتنين شكلهم واحد
 const fr=watchFreshOf(j.checkedAt);
 if(fr.date){const cs=document.createElement("span");cs.textContent=" | آخر فحص: ";const cb=document.createElement("bdi");cb.dir="ltr";cb.textContent=fr.date+(fr.time?" · "+fr.time:"");sp.appendChild(cs);sp.appendChild(cb)}
 if(fr.stale){const cw=document.createElement("span");cw.textContent=" | الأخبار متأخرة";cw.style.cssText="color:#ffb347;font-weight:700";sp.appendChild(cw)}
 const b=document.createElement("button");b.textContent="اعرض";
 b.onclick=()=>{try{localStorage.setItem(SK,String(Date.now()))}catch(e){}let txt="متابعة بيت الوطن\nآخر تاريخ نشر: "+watchDateInline(latest)+"\n\n";
  items.forEach((x,i)=>{txt+=(i+1)+". "+x.t+"\n   المصدر: "+(x.src||"")+" | تاريخ النشر: "+watchDateInline(watchDate(x.date))+"\n"});
  const c=cur();c.m.push({r:"assistant",c:txt});render();bar.remove();
  // لينكات المصادر بتتضاف كأزرار حقيقية، مش URL مشفّر وسط الكلام
  const lastB=$("log").lastElementChild;
  if(lastB){items.forEach((x)=>{let host=x.src||"";try{host=new URL(x.u).hostname.replace(/^www\./,"")}catch(e){}
   if(!host)return;const a=document.createElement("a");a.href=x.u;a.target="_blank";a.rel="noopener";
   a.textContent="افتح الخبر: "+host;a.style.cssText="display:inline-block;margin:4px 6px 0 0;color:#f4a11a;font-size:13px;text-decoration:none";
   lastB.appendChild(document.createElement("br"));lastB.appendChild(a)})}};
 bar.appendChild(sp);bar.appendChild(b);
 const log=$("log");if(log&&log.parentNode)log.parentNode.insertBefore(bar,log);
}catch(e){}}
modesUI();try{remInit()}catch(e){}render();loadVids().then(()=>loadImgs()).then(()=>render());loadWatch();
setTimeout(()=>{try{recoverRec()}catch(e){}},2500);
{const al=$("aLang");al.value=S.alang||"auto";al.onchange=()=>{S.alang=al.value;save()}}

// تكبير الصورة بالدوس: دوسة = الصورة على الشاشة كاملة، دوسة تانية = تقفل
document.addEventListener('click',function(e){
 const t=e.target;
 if(!t||t.tagName!=="IMG"||!t.closest||!t.closest("#log"))return;
 e.preventDefault();e.stopPropagation();
 const ov=document.createElement("div");
 ov.id="imgZoom";
 ov.style.cssText="position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.93);display:flex;align-items:center;justify-content:center;padding:8px;cursor:zoom-out";
 const im=document.createElement("img");
 im.src=t.src;im.alt="";
 im.style.cssText="max-width:100%;max-height:100%;object-fit:contain;border-radius:8px";
 ov.appendChild(im);
 const close=function(){try{ov.remove()}catch(e){};try{document.removeEventListener("keydown",onKey)}catch(e){}};
 const onKey=function(ev){if(ev.key==="Escape")close()};
 ov.addEventListener("click",close);
 document.addEventListener("keydown",onKey);
 document.body.appendChild(ov);
},true);
// أقصى ارتفاع للصورة = ارتفاع منطقة المحادثة الفعلي (مش نسبة ثابتة من الشاشة)
// فقاعة فيها صورة بس: تاخد عرض الصورة مش عرض الشاشة
function fitImgBubbles(){
 try{
  document.querySelectorAll("#log .m").forEach(function(el){
   if(!el.querySelector("img"))return;
   const c=el.cloneNode(true);
   c.querySelectorAll("button,a,video").forEach(function(n){try{n.remove()}catch(e){}});
   const t=(c.textContent||"").replace(/\s+/g," ").trim();
   if(t.length<30)el.classList.add("imgonly");else el.classList.remove("imgonly");
  });
 }catch(e){}
}
function imgMaxFit(){
 try{
  const log=$("log");if(!log)return;
  const h=Math.max(180,Math.floor(log.clientHeight-70));
  document.documentElement.style.setProperty("--imgmax",h+"px");
 }catch(e){}
}
try{imgMaxFit();addEventListener("resize",imgMaxFit);setTimeout(imgMaxFit,800);setTimeout(imgMaxFit,2500)}catch(e){}
function __vsync(){try{var a=document.getElementById('verSet'),b=document.getElementById('verLine');if(a&&b)a.textContent=b.textContent}catch(e){}}
try{if(document.readyState!=='loading')__vsync();else document.addEventListener('DOMContentLoaded',__vsync)}catch(e){}
