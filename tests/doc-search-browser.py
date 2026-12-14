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
  pdf=str(Path(profile)/'synthetic-agenda.pdf')
  c=canvas.Canvas(pdf)
  c.drawString(20,720,'Sunday 13 December 2026'); c.drawString(20,690,'Transport committee hears the transport minister on road safety.'); c.showPage()
  c.drawString(20,720,'Monday 14 December 2026'); c.drawString(20,690,'Budget committee: minister of finance explains the closing accounts.'); c.save()
  replacement=Path(profile)/'second-test.txt';replacement.write_text('Synthetic replacement. No prior content.')
  date_mix=Path(profile)/"synthetic-date-trap.txt";date_mix.write_text("الاثنين ١٣ ديسمبر ٢٠٢٦\nالخطة والموازنة\nلائحة ١٤",encoding="utf-8")
  cmd('Page.enable');cmd('DOM.enable');cmd('Runtime.enable');cmd('Network.enable')
  for view,width,height in [('mobile',390,844),('desktop',1360,850)]:
   cmd('Emulation.setDeviceMetricsOverride',width=width,height=height,deviceScaleFactor=1,mobile=view=='mobile');cmd('Page.navigate',url=url)
   until('!!window.DocSearch && !!window.EXTRACT && document.fonts.status==="loaded"'); assert expected in js('document.querySelector(".ver").innerText');
   select('#f',pdf);until('!document.querySelector("#out").hidden');assert js('document.querySelector("#stats").innerText.includes("2")');
   js('document.querySelector("#bAskDoc").click();document.querySelector("#docPage").value="2";true');pos=len(events)
   js('window.before=JSON.stringify([Object.entries(localStorage),Object.entries(sessionStorage)]);window.askTest=q=>{document.querySelector("#docQuestion").value=q;document.querySelector("#docAsk").requestSubmit();return true};askTest("Transport")');
   assert js('document.querySelector("#docSearchStatus").textContent.includes("مش لاقي دليل") && !document.querySelector("#docHits").childElementCount');
   js('askTest("closing accounts")');until('document.querySelector("#docHits").childElementCount');assert js('document.querySelector("#docHits").innerText.includes("صفحة 2") && !document.querySelector("#docHits").innerText.includes("Transport")');
   assert js('before===JSON.stringify([Object.entries(localStorage),Object.entries(sessionStorage)])');assert not any(e.get('method')=='Network.requestWillBeSent' for e in events[pos:]);
   js('document.querySelector("#docAsk").scrollIntoView({block:"center"});true');capture(proof.replace(".png","-"+view+".png"));
   select('#f',str(replacement));until('!document.querySelector("#out").hidden && document.querySelector("#text").textContent.includes("Synthetic replacement")');
   assert js('document.querySelector("#docAsk").hidden && !document.querySelector("#docHits").childElementCount && !document.querySelector("#docQuestion").value');
   select("#f",str(date_mix));until('!document.querySelector("#out").hidden && document.querySelector("#text").textContent.includes("لائحة")');
   js('document.querySelector("#bAskDoc").click();askTest("الاثنين ١٤ ديسمبر ٢٠٢٦")');
   assert js('document.querySelector("#docSearchStatus").innerText.includes("مش لاقي دليل") && !document.querySelector("#docHits").childElementCount');
   print(view,'PASS real synthetic PDF, local match and source page, no-match, no search requests or storage, fresh file clears old results');
 finally:p.terminate();p.wait(timeout=5)
