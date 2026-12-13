/* Switch documents by navigation only. Never carry reader state across pages. */
(function(){
 const doc=document.documentElement;
 try{if(navigator.standalone)doc.classList.add("pwa")}catch(e){}
 if(doc.dataset.mode!=="cloud")return;
 const link=document.getElementById("modeSwitch");
 let readerEntry=false;
 try{
  const from=new URL(document.referrer);
  const nav=performance.getEntriesByType("navigation")[0];
  readerEntry=location.hash==="#from-reader"&&from.origin===location.origin&&from.pathname===new URL(link.href).pathname&&nav?.type==="navigate"&&history.length>1;
 }catch(e){}
 if(!readerEntry)return;
 link.addEventListener("click",e=>{
  if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();history.back();
 });
})();
