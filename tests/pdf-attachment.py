from pathlib import Path
import subprocess,tempfile,time,requests,websocket,json,base64,sys,io
from PIL import Image
url, expected, proof = sys.argv[1:4]
from reportlab.pdfgen import canvas
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profile:
 p=subprocess.Popen(['google-chrome','--headless=new','--no-sandbox','--no-proxy-server','--remote-debugging-port=9238','--remote-allow-origins=*','--disable-background-networking',f'--user-data-dir={profile}','about:blank'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
 try:
  for _ in range(70):
   try:
    tabs=requests.get('http://127.0.0.1:9238/json/list',timeout=1).json();break
   except requests.RequestException:time.sleep(.1)
  ws=websocket.create_connection(tabs[0]['webSocketDebuggerUrl'],timeout=15);events=[];n=0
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
  def until(s,seconds=15):
   end=time.monotonic()+seconds
   while time.monotonic()<end:
    if v:=js(s):return v
    time.sleep(.15)
   raise RuntimeError('not ready')
  def select(sel,file):
   node=cmd('DOM.getDocument')['root']['nodeId']; inp=cmd('DOM.querySelector',nodeId=node,selector=sel)['nodeId'];cmd('DOM.setFileInputFiles',nodeId=inp,files=[file]);
  def capture(name,clip=None):
   raw=base64.b64decode(cmd('Page.captureScreenshot',format='png')['data']); im=Image.open(io.BytesIO(raw)); (im.crop(clip) if clip else im).save(name)
  pdf=str(Path(profile)/'synthetic-private-marker.pdf')
  c=canvas.Canvas(pdf);c.drawString(20,720,'Synthetic private marker. No real document.');c.save()
  png=str(Path(profile)/'synthetic.png');Image.new('RGB',(32,32),(180,20,40)).save(png)
  cmd('Page.enable');cmd('DOM.enable');cmd('Runtime.enable');cmd('Network.enable');cmd('Emulation.setDeviceMetricsOverride',width=390,height=844,deviceScaleFactor=1,mobile=True)
  cmd('Page.navigate',url=url);until('!!document.querySelector("#fImg")?.onchange && document.fonts.status==="loaded"');assert expected in js('document.querySelector("#verLine").innerText')
  assert 'application/pdf' in js('document.querySelector("#fImg").accept')
  js('window.snap=()=>JSON.stringify([Object.entries(localStorage),Object.entries(sessionStorage),document.querySelector("#log").innerText]);window.before=snap();window.rejects=0;addEventListener("unhandledrejection",()=>rejects++);document.querySelector("#in").value="synthetic draft";true'); pos=len(events)
  for inp in ('#fImg','#fAud'):
   select(inp,pdf);until('!document.querySelector("#attachmentNotice").hidden');state=js('({same:before===snap(),draft:document.querySelector("#in").value,href:document.querySelector("#attachmentReader").getAttribute("href"),link:!document.querySelector("#attachmentReader").hidden,msg:document.querySelector("#attachmentMessage").textContent,rejects})');assert state['same'] and state['draft']=='synthetic draft' and state['href']=='./index.html' and state['link'] and 'PDF' in state['msg'] and state['rejects']==0,state
  assert not any(e.get('method')=='Network.requestWillBeSent' and (e['params']['request']['method']!='GET' or 'synthetic-private-marker' in e['params']['request']['url']) for e in events[pos:]);print('PASS PDF on both inputs: clear local-reader notice, draft intact, no request or storage mutation',flush=True)
  js('document.querySelector("#attachmentNotice").scrollIntoView({block:"center"});true');capture(proof)
  js('busy=true;true');select('#fImg',png);until('document.querySelector("#attachmentMessage").innerText.includes("المسودة زي ما هي")');
  assert js('before===snap() && document.querySelector("#in").value==="synthetic draft" && document.querySelector("#attachmentReader").hidden');print('PASS PNG selected while busy: clear notice, no lost draft or chat mutation',flush=True)
  js('document.querySelector("#attachmentNotice").scrollIntoView({block:"center"});true');capture(proof.replace('.png','-busy.png'));js('busy=false;true');
  js('window.caught=null;send=(t,im)=>{caught={t, imageOK:im.full.startsWith("data:image/jpeg")}};true');select('#fImg',png);until('window.caught');assert js('caught.t==="synthetic draft" && caught.imageOK && document.querySelector("#attachmentNotice").hidden');print('PASS PNG reaches existing send handler with the unchanged draft, without a real model call',flush=True)
 finally:p.terminate();p.wait(timeout=5)
