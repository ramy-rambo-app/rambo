"""Check tool buttons are outside the transcript at narrow and desktop widths."""
from pathlib import Path
import subprocess,tempfile,time,requests,websocket,json,base64,sys
url=sys.argv[1]
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profile:
 p=subprocess.Popen(['google-chrome','--headless=new','--no-sandbox','--no-proxy-server','--remote-debugging-port=9234','--remote-allow-origins=*','--disable-background-networking',f'--user-data-dir={profile}','about:blank'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
 try:
  for _ in range(50):
   try:
    tabs=requests.get('http://127.0.0.1:9234/json/list',timeout=1).json();break
   except requests.RequestException:time.sleep(.1)
  ws=websocket.create_connection(tabs[0]['webSocketDebuggerUrl'],timeout=10);events=[];n=0
  def cmd(method,**params):
   global n
   n+=1;ws.send(json.dumps(dict(id=n,method=method,params=params)))
   while True:
    r=json.loads(ws.recv())
    if r.get('id')==n:
     if 'error' in r:raise RuntimeError(r['error'])
     return r.get('result',{})
    events.append(r)
  def js(s):return cmd('Runtime.evaluate',expression=s,returnByValue=True)['result'].get('value')
  def until(s):
   for _ in range(90):
    if v:=js(s):return v
    time.sleep(.15)
   raise RuntimeError(js('document.body?.innerText') or s)
  cmd('Page.enable');ver,output=sys.argv[2:4];Path(output).mkdir(parents=True,exist_ok=True)
  for view,width,height in [('mobile',360,800),('desktop',1440,900)]:
   cmd('Emulation.setDeviceMetricsOverride',width=width,height=height,deviceScaleFactor=1,mobile=view=='mobile');cmd('Page.navigate',url=url)
   until('!!document.querySelector("#fbBtn") && document.fonts.status==="loaded" && !!document.querySelector(".watchbar")');assert ver in js('document.querySelector("#verLine").innerText')
   js("""(()=>{const c=cur();c.m=Array.from({length:9},(_,i)=>({r:'assistant',c:'رد تجريبي رقم '+(i+1)+'.\\nالمجموع 7500 + 8500 = 16000.'}));render();return true})()""")
   js('document.querySelector("#log").scrollTop=1e9;true');
   status=js("""(()=>{const log=document.querySelector('#log').getBoundingClientRect();const last=document.querySelector('#log .m.a:last-child').getBoundingClientRect();const tools=[...document.querySelectorAll('#extraTools button')];return {count:tools.length,below:tools.every(t=>t.getBoundingClientRect().top>=log.bottom),isFixed:tools.some(t=>getComputedStyle(t).position==='fixed'),tailVisible:last.bottom<=log.bottom,overflow:document.documentElement.scrollWidth>innerWidth}})()""");print(view,status);assert status=={'count':2,'below':True,'isFixed':False,'tailVisible':True,'overflow':False};
   open(Path(output)/('rambo-d83-'+view+'.png'),'wb').write(base64.b64decode(cmd('Page.captureScreenshot',format='png')['data']))
   js('document.querySelector("#fbBtn").click();true');until('document.querySelector("#fbP").classList.contains("on")');js('document.querySelector("#fbClose").click();document.querySelector("#raBtn").click();true');until('document.querySelector("#raP").innerText.includes("ربط جوجل")')

 finally:p.terminate();p.wait(timeout=5)
