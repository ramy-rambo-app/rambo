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
  import wave
  audio=Path(profile)/'synthetic-audio.wav'
  with wave.open(str(audio),'wb') as wav:
   wav.setparams((1,2,16000,0,'NONE','not compressed'));wav.writeframes(bytes(64000))
  cmd('Page.enable');cmd('DOM.enable');cmd('Runtime.enable');cmd('Network.enable');cmd('Emulation.setDeviceMetricsOverride',width=390,height=844,deviceScaleFactor=1,mobile=True)
  cmd('Page.navigate',url=url);until('!!document.querySelector("#fAud")?.onchange && document.fonts.status==="loaded"');assert expected in js('document.querySelector("#verLine").innerText')
  js("""window.reports=0;afterTranscript=async()=>{reports++};transcribeLong=async(file,progress)=>{progress(1,2);return await new Promise(resolve=>window.finishTranscription=resolve)};true""");pos=len(events);select('#fAud',str(audio));until('!!window.finishTranscription');
  assert js('document.querySelector("#log").textContent.includes("تبدأ من الأول") && !document.querySelector("#log").textContent.includes("هيكمل")');
  js('finishTranscription({text:"[جزء 1 مفقود]",fail:1,N:1});true');until('document.querySelector("#log").innerText.includes("معرفتش أفرّغ")');assert js('!reports');
  js('window.finishTranscription=null;true');select('#fAud',str(audio));until('!!window.finishTranscription');
  js('finishTranscription({text:"نص تجريبي لا يحتوي على معلومات حقيقية وهو لاختبار ظهور التحذير فقط [جزء 2 مفقود]",fail:1,N:2});true');until('reports===1');
  assert js('document.querySelector("#hint").innerText.includes("مفقود") && document.querySelector("#hint").innerText.includes("من الأول")');
  js('document.querySelector("#hint").scrollIntoView({block:"center"});true');capture(proof);
  assert not any(e.get('method')=='Network.requestWillBeSent' and e['params']['request']['method']!='GET' for e in events[pos:]);
  print('PASS synthetic WAV, isolated model: progress and partial alert say restart; missing text generates no report and no POST');
 finally:p.terminate();p.wait(timeout=5)
