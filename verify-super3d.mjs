import {spawn} from 'node:child_process';
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';
const root=path.dirname(new URL(import.meta.url).pathname);
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.md':'text/plain'};
const server=http.createServer((req,res)=>{let u=decodeURIComponent(new URL(req.url,'http://x').pathname);if(u==='/')u='/index.html';const f=path.join(root,u);if(!f.startsWith(root)||!fs.existsSync(f)){res.writeHead(404);return res.end('nf')}res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res)});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const profile='/tmp/relaylab-super3d-'+Date.now();
const chrome=spawn('/home/hatch/.cache/ms-playwright/chromium-1259/chrome-linux64/chrome',['--headless=new','--no-sandbox','--disable-gpu','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
let wsUrl;for(let i=0;i<60;i++){try{const t=fs.readFileSync(profile+'/DevToolsActivePort','utf8').trim().split('\n');const list=await (await fetch(`http://127.0.0.1:${t[0]}/json/list`)).json();wsUrl=list[0].webSocketDebuggerUrl;break}catch{await new Promise(r=>setTimeout(r,250))}}
const ws=new WebSocket(wsUrl);await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej});
let id=0;const pending=new Map();const errors=[];
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id)}if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);if(m.method==='Log.entryAdded'&&m.params.entry.level==='error')errors.push(m.params.entry.text)};
const send=(method,params={})=>new Promise(res=>{const i=++id;pending.set(i,res);ws.send(JSON.stringify({id:i,method,params}))});
const ev=async expr=>{const m=await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});if(m.result.exceptionDetails)throw new Error(JSON.stringify(m.result.exceptionDetails));return m.result.result.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0;const check=(n,ok,x='')=>{console.log(ok?'PASS':'FAIL',n,x);ok?pass++:fail++};
await send('Page.enable');await send('Runtime.enable');await send('Log.enable');
await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
await send('Page.navigate',{url:`http://127.0.0.1:${port}/`});await sleep(1600);
fs.mkdirSync(path.join(root,'screenshots'),{recursive:true});
const shot=async n=>{const m=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(root,'screenshots',n),Buffer.from(m.result.data,'base64'));console.log('shot',n)};
const tapXY=async(x,y)=>{await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});await sleep(60);await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(750)};
const tap=async sel=>{const pt=await ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}})()`);await tapXY(pt.x,pt.y)};

const hero=await ev(`(()=>{const q=s=>document.querySelector(s).getBoundingClientRect();
 const stage=q('.stage'),card=q('.card3d'),cta=q('.cta'),baton=q('.baton');
 return{stageTop:Math.round(stage.top),cardTop:Math.round(card.top),cardBottom:Math.round(card.bottom),
 ctaBottom:Math.round(cta.bottom),batonTop:Math.round(baton.top),scrollW:document.documentElement.scrollWidth,
 batonAnim:getComputedStyle(document.querySelector('.baton')).animationName,
 ringAnim:getComputedStyle(document.querySelector('.ring3d')).animationName,
 chipAnim:getComputedStyle(document.querySelector('.chip3d')).animationName,
 cardAnim:getComputedStyle(document.querySelector('.card3d')).animationName,
 batonLeft:getComputedStyle(document.querySelector('.baton')).left,
 heroPick:document.getElementById('heroPick').textContent}})()`);
console.log('hero',hero);
check('3D stage and baton visible in first screen',hero.stageTop<640&&hero.batonTop<844&&hero.cardTop<844);
check('CTA above stage in first screen',hero.ctaBottom<hero.stageTop+30&&hero.ctaBottom<844);
check('3D animations running',hero.batonAnim==='relayPass'&&hero.ringAnim==='relayRing'&&hero.chipAnim==='relayChip'&&hero.cardAnim==='relayFloat');
check('no overflow',hero.scrollW===390,'scrollW='+hero.scrollW);
await shot('home-390.png');
await sleep(2400);
const left2=await ev(`getComputedStyle(document.querySelector('.baton')).left`);
console.log('baton left later',left2);
check('baton actually passes over time',left2!==hero.batonLeft);
await shot('home-390-later.png');

const state=()=>ev(`(()=>{const b=document.getElementById('burger'),m=document.getElementById('menu'),br=b.getBoundingClientRect(),mr=m.getBoundingClientRect(),cs=getComputedStyle(m);
 return{bw:br.width,bgap:Math.round(innerWidth-br.right),by:Math.round(br.top),mw:Math.round(mr.width),mh:Math.round(mr.height),mtop:Math.round(mr.top),
 open:m.classList.contains('open'),opacity:cs.opacity,pe:cs.pointerEvents,vis:cs.visibility,aria:b.getAttribute('aria-expanded'),label:b.getAttribute('aria-label'),
 hash:location.hash,scrollY:Math.round(scrollY),scrollW:document.documentElement.scrollWidth}})()`);
const closed=s=>!s.open&&s.aria==='false'&&s.label==='Open menu'&&s.pe==='none'&&s.vis==='hidden';
let s=await state();console.log('home state',s);
check('burger 44 far right, menu closed',closed(s)&&s.bw===44&&s.bgap>=12&&s.bgap<=20);
for(const href of ['#lab','#research','#tools','#proof','#plan']){
  await ev(`scrollTo({top:document.body.scrollHeight,behavior:'instant'})`);await sleep(600);
  const downY=await ev('Math.round(scrollY)');
  await tap('#burger');s=await state();console.log('open from down',href,downY,s);
  check(`menu opens half page on screen from down ${href}`,s.open&&s.aria==='true'&&s.mh>=400&&s.mh<=450&&s.mw>=340&&s.mtop>=0&&s.mtop<160&&s.by>=0&&s.by<40&&downY>1000);
  if(href==='#lab')await shot('menu-390.png');
  await tap(`#menu a[href="${href}"]`);await sleep(900);s=await state();
  const secTop=await ev(`Math.round(document.querySelector(${JSON.stringify(href)}).getBoundingClientRect().top)`);
  console.log('after',href,s,'secTop',secTop);
  check(`link ${href} closes and lands`,closed(s)&&s.hash===href&&secTop>-40&&secTop<280,'secTop='+secTop);
  await ev(`scrollTo(0,0)`);await sleep(900);s=await state();
  check(`menu still gone at top after ${href}`,closed(s)&&s.scrollY<80,'scrollY='+s.scrollY);
}
await tap('#burger');
await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
await sleep(500);s=await state();check('Escape closes',closed(s),JSON.stringify(s));
await shot('back-at-top-390.png');

// tools smoke
const tools=await ev(`(()=>{document.getElementById('theme').value='education learning students';
 document.getElementById('theme').dispatchEvent(new Event('input',{bubbles:true}));
 document.getElementById('planBtn').click();
 document.getElementById('timerStart').click();
 return{stress:document.getElementById('stressOut').textContent.slice(0,90),
 duel:document.getElementById('duelOut').textContent.slice(0,90),
 script:document.getElementById('scriptOut').textContent.slice(0,90),
 plan:document.getElementById('planOut').textContent.slice(0,90),
 timer:document.getElementById('timerOut').textContent.slice(0,60),
 concepts:document.querySelectorAll('.concept').length,
 heroPick:document.getElementById('heroPick').textContent,
 saved:!!localStorage.getItem('relaylab-prep-v1')}})()`);
console.log('tools',tools);
check('stress duel script plan timer work',tools.stress.includes('Average rank')&&tools.duel.includes('vs')&&tools.script.includes('0:00')&&tools.plan.includes('Build time left: 20')&&tools.timer.includes('60 seconds'));
check('six concepts render, prep saves on device',tools.concepts===6&&tools.saved);
await ev(`document.getElementById('timerStop').click();document.getElementById('tools').scrollIntoView()`);await sleep(900);
await shot('tools-390.png');
// laptop
await send('Emulation.setDeviceMetricsOverride',{width:1280,height:800,deviceScaleFactor:1,mobile:false});
await ev(`scrollTo(0,0)`);await sleep(900);
const lap=await ev(`(()=>({scrollW:document.documentElement.scrollWidth,stageTop:Math.round(document.querySelector('.stage').getBoundingClientRect().top)}))()`);
console.log('laptop',lap);check('laptop no overflow, stage in hero',lap.scrollW<=1280&&lap.stageTop<300);
await shot('home-1280.png');
console.log('errors',errors);check('zero page errors',errors.length===0);
console.log(`RESULT ${pass} pass ${fail} fail`);
ws.close();chrome.kill();server.close();process.exit(fail?1:0);
