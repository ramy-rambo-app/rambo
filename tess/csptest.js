const o=document.getElementById('o');const log=(k,v)=>{o.textContent+=k+": "+v+"\n"};
const viol=[];
document.addEventListener("securitypolicyviolation",e=>{viol.push(e.violatedDirective+" <- "+e.blockedURI);log("VIOLATION",e.violatedDirective+" <- "+e.blockedURI)});
(async()=>{
 try{await fetch("https://text.pollinations.ai/openai",{method:"POST",body:"{}"});log("FETCH","went through (NOT blocked)")}
 catch(e){log("FETCH","blocked: "+e.message)}
 try{const b=new Uint8Array([0,97,115,109,1,0,0,0]);new WebAssembly.Module(b);log("WASM","compile ok")}
 catch(e){log("WASM","failed: "+e.message)}
 try{const b=new Uint8Array([0,97,115,109,1,0,0,0]);await WebAssembly.compile(b);log("WASM-async","ok")}
 catch(e){log("WASM-async","failed: "+e.message)}
 log("DONE","violations="+viol.length);
 document.title="csp-done-"+viol.length;
})();
