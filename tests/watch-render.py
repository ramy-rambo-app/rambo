"""Release gate: python tests/watch-render.py PAGE_URL VERSION EXPECTED_DD_MM_YYYY OUTPUT_DIR.
Needs Google Chrome, requests, websocket-client. Inspect both output PNGs after assertions.
Pass the verified publisher dates in card order, comma-separated.
"""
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
  cmd('Page.enable');ver,expected,output=sys.argv[2:5];expected_dates=expected.split(",");expected=max(expected_dates,key=lambda d:d[6:]+d[3:5]+d[:2]);Path(output).mkdir(parents=True,exist_ok=True)
  for viewport,width,height in [('mobile',390,844),('desktop',1440,900)]:
   cmd('Emulation.setDeviceMetricsOverride',width=width,height=height,deviceScaleFactor=1,mobile=viewport=='mobile');cmd('Page.navigate',url=url);until('!!document.querySelector(".watchbar button")');
   assert ver in js('document.querySelector("#verLine").textContent');assert js('document.querySelector(".watchbar bdi").textContent')==expected; assert js('getComputedStyle(document.querySelector(".watchbar bdi")).whiteSpace')=='nowrap';
   js('document.querySelector(".watchbar button").click();true');
   checks=js("""(()=>{const card=document.querySelector('#log .m.a:last-child');const dates=[...card.querySelectorAll('code')];return {nums:[...card.querySelectorAll("ol")].flatMap(o=>[...o.children].map((_,i)=>o.start+i)),dates:dates.map(d=>d.textContent),isolated:dates.every(d=>getComputedStyle(d).direction==='ltr'&&getComputedStyle(d).unicodeBidi==='isolate'&&d.getClientRects().length===1),square:/[□�]|\\p{Extended_Pictographic}/u.test(card.innerText+document.querySelector('header h1').innerText),overflow:card.scrollWidth>card.clientWidth}})()""");
   print(viewport,checks);assert checks=={'nums':list(range(1,len(expected_dates)+1)),'dates':[expected,*expected_dates],'isolated':True,'square':False,'overflow':False};open(Path(output)/('rambo-watch-'+viewport+'.png'),'wb').write(base64.b64decode(cmd('Page.captureScreenshot',format='png')['data']))

 finally:p.terminate();p.wait(timeout=5)
