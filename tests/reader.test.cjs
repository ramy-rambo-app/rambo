// Exercise the actual reader and chat handler with deterministic page/model fixtures.
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const app=readFileSync(process.argv[2]||join(__dirname,'../app.js'),'utf8');
const section=(a,b)=>app.slice(app.indexOf(a),app.indexOf(b));
const good='Markdown Content:\n| الإيداع | الإقراض |\n| --- | --- |\n| 20.00% | 21.00% |';
const shell='Title: Fixture\nMarkdown Content:\nYou need to enable JavaScript to run this app.';
const menu='Title: Fixture\nMarkdown Content:\n# Navigation\n'+Array(15).fill('* Menu option').join('\n');
const cases=[
 ['explicit JavaScript', 'اقرا https://fixture.invalid/js',{js:shell},/بتطلب تشغيل الجافاسكريبت/,0],
 ['menu, cause unknown','اقرا https://fixture.invalid/menu',{menu},/فمش هخمّن/,0],
 ['search failed, no guess','سعر الفائدة',{},/فمش هخمّن/,0],
 ['search finds only shell','سعر الفائدة',{search:[{u:'https://fixture.invalid/js',t:'Fixture'}],js:shell},/بتطلب تشغيل الجافاسكريبت/,0],
 ['readable table','اقرا https://fixture.invalid/rate',{rate:good},/هو 20\.00%.*21\.00%/,1],
 ['two exact direct sources','اقرا https://fixture.invalid/rate https://fixture.invalid/rate2',{rate:good,rate2:good},/\[1\] https:\/\/fixture.invalid\/rate\n\[2\] https:\/\/fixture.invalid\/rate2$/,1],
 ['exact search source','سعر الفائدة',{search:[{u:'https://fixture.invalid/rate?edition=2',t:'Fixture'}],rate:good},/\[1\] https:\/\/fixture.invalid\/rate\?edition=2$/,1],
 ['partial warning','اقرا https://fixture.invalid/js https://fixture.invalid/rate',{js:shell,rate:good},/^تنبيه:/,1],
 ['private link not fetched','اقرا https://fixture.invalid/js',{js:shell,priv:true},/محتواها لمزوّد تالت/,0],
];
(async()=>{
 for(const [name,query,pages,expected,wantsModel] of cases){
  const chat={m:[],priv:pages.priv};const d={style:{},appendChild(){}};let calls=0,reads=0;const seen=[];
  const ctx=vm.createContext({window:{},newsInfo:null,busy:false,pendingDoc:null,lastPicPrompt:null,AbortController,URL,console,cur:()=>chat,hasLegacyDoc:()=>false,save(){},render(){},hint(){},setBusy(){},detectIntent:t=>t.includes('http')?'chat':'web',EDITV:/$^/,isSexual:()=>false,calcAsk:()=>null,MODES:{web:{p:'',n:''},chat:{p:''}},sysPrompt:x=>x,BASE:'',bubble:()=>d,hostOf:u=>new URL(u).hostname,findDate:()=>null,isNews:()=>false,setA:(_,t)=>seen.push(t),acts(){},fixSums:x=>x,S:{},jina:async u=>{reads++;return pages[new URL(u).pathname.slice(1)]||'';},webSearch:async()=>pages.search||[], tFail(){},document:{createElement:()=>({})},askRetry:async(msgs,delta)=>{calls++;assert(msgs.at(-1).content.includes('| 20.00% | 21.00% |'));const text='سعر الإيداع هو20.00% والإقراض 21.00%'+(name.includes('exact')?'\n**المصادر:**\nhttps://invented.invalid/page':'');delta(text);return text;}});
  vm.runInContext(section('function pageClean(', '// كلمة وقت')+'\n'+section('async function send(', 'function wantDays(').replace(' }catch(e){\n  if(/stopped/',' }catch(e){console.error(e);\n  if(/stopped/')+'\n'+section('function arSpace(', 'function arClean('),ctx);
  await ctx.send(query,null);
  assert.match(chat.m.at(-1).c,expected,name);assert.equal(calls,wantsModel,name);
  if(pages.priv)assert.equal(reads,0,name);
  if(name==='partial warning'){assert(seen.filter(t=>t.includes('20.00%')).every(t=>t.startsWith('تنبيه:')),name);assert(!chat.m.at(-1).c.includes('fixture.invalid/js'));}
  if(name.includes('exact')){assert(seen.every(t=>!t.includes('invented.invalid')),name);assert.match(seen.at(-1),expected,name);assert.equal(seen.at(-1),chat.m.at(-1).c,name);}
  console.log('PASS '+name);
 }
})().catch(e=>{console.error(e);process.exitCode=1});
