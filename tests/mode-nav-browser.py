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
  fixture=Path(profile)/'synthetic-nav.txt';fixture.write_text('Private synthetic marker: CORALBIRD. Closing accounts and finance minutes.')
  cmd('Page.enable');cmd('DOM.enable');cmd('Runtime.enable');cmd('Network.enable');cmd('Emulation.setDeviceMetricsOverride',width=390,height=844,deviceScaleFactor=1,mobile=True)
  cmd('Page.navigate',url=url);until('!!window.DocSearch && document.fonts.status==="loaded"');assert expected in js('document.querySelector(".ver").innerText');
  def nav_visible(mode):
   v=js('(()=>{const n=document.querySelector(".modeNav");const r=n.getBoundingClientRect();return [n.querySelector("[aria-current]").textContent,r.top,r.bottom,innerHeight]})()');assert v[0].startswith(mode) and v[1]>=-1 and v[2]<v[3], v
  nav_visible('محلي');capture(proof.replace('.png','-local.png'))
  select('#f',str(fixture));until('!document.querySelector("#out").hidden');js('document.querySelector("#bAskDoc").click();document.querySelector("#docQuestion").value="finance minutes";document.querySelector("#docAsk").requestSubmit();window.readerAlive=true;true');until('document.querySelector("#docHits").childElementCount');
  js('window.scrollTo(0,document.body.scrollHeight);true');nav_visible('محلي');pos=len(events)
  js('document.querySelector("#modeSwitch").click();true');until('document.documentElement.dataset.mode==="cloud" && document.fonts.status==="loaded"');nav_visible('سحابي');capture(proof.replace('.png','-cloud.png'))
  assert js('!document.body.innerText.includes("CORALBIRD") && !Object.values(localStorage).some(v=>v.includes("CORALBIRD")) && !Object.values(sessionStorage).some(v=>v.includes("CORALBIRD"))');
  js('document.querySelector("#modeSwitch").click();true');until('!!window.DocSearch && document.documentElement.dataset.mode!=="cloud"');nav_visible('محلي');
  status=js('({preserved:!!window.readerAlive, file:document.querySelector("#fname").innerText, query:document.querySelector("#docQuestion").value, hits:document.querySelector("#docHits").childElementCount})');print('return',status,flush=True);
  assert not any(e.get('method')=='Network.requestWillBeSent' and (e['params']['request']['method']!='GET' or 'CORALBIRD' in e['params']['request']['url'] or 'finance%20minutes' in e['params']['request']['url']) for e in events[pos:]);
  assert status=={'preserved':True,'file':'synthetic-nav.txt','query':'finance minutes','hits':1},status
  # Direct cloud entry never navigates back to an unrelated prior address.
  cmd('Page.navigate',url=url.rsplit('/',1)[0]+'/cloud.html');until('document.documentElement.dataset.mode==="cloud"');js('document.querySelector("#modeSwitch").click();true');until('!!window.DocSearch && document.documentElement.dataset.mode!=="cloud"');nav_visible('محلي');
  print('PASS both bars visible, sticky local mode, private round trip retained in memory, direct cloud link opens reader');
 finally:p.terminate();p.wait(timeout=5)
