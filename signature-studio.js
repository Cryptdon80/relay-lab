(function(){
if(window.__signatureStudio)return;window.__signatureStudio=1;
var sc=document.currentScript||{};
var name=(sc.dataset&&sc.dataset.name)||document.title.split(/[.|]/)[0].trim()||'This build';
var mech=(sc.dataset&&sc.dataset.mechanism)||'Signature proof studio';
var key='signature-studio:'+location.pathname;
function load(){try{return JSON.parse(localStorage.getItem(key)||'[]')}catch(e){return[]}}
function hash(t){var h=0x811c9dc5;for(var i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return h.toString(16).padStart(8,'0')}
var st=document.createElement('style');
st.textContent='.sig-btn{position:fixed;right:18px;bottom:18px;z-index:9999;border:0;border-radius:999px;padding:13px 18px;font:700 14px system-ui;color:#fff;background:linear-gradient(135deg,#7c3aed,#06b6d4);box-shadow:0 14px 36px rgba(0,0,0,.35);cursor:pointer}.sig-wrap{position:fixed;right:18px;bottom:76px;z-index:9999;width:min(360px,calc(100vw - 36px));perspective:900px;display:none}.sig-wrap.open{display:block}.sig-card{background:linear-gradient(160deg,rgba(17,24,39,.97),rgba(49,10,101,.97));color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:22px;padding:18px;box-shadow:0 28px 70px rgba(0,0,0,.45);transform-style:preserve-3d;transition:transform .18s ease}.sig-card h2{color:#fff!important;margin:0 0 4px;font:800 21px system-ui}.sig-card p{color:#fff!important;margin:0 0 12px;opacity:.86;font:14px/1.45 system-ui}.sig-card label{color:#fff!important;font:700 13px system-ui}.sig-card textarea{color:#111827;background:#fff;width:100%;box-sizing:border-box;min-height:72px;border-radius:12px;border:1px solid rgba(255,255,255,.3);padding:10px;font:14px system-ui}.sig-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.sig-row button{border:0;border-radius:999px;padding:9px 13px;font:700 13px system-ui;cursor:pointer;background:#fff;color:#111827}.sig-row button.alt{background:rgba(255,255,255,.16);color:#fff}.sig-meta{margin-top:12px;font:12px ui-monospace,monospace;opacity:.9;word-break:break-all}.sig-spark{position:fixed;z-index:10000;width:8px;height:8px;border-radius:50%;pointer-events:none;animation:sigpop .9s ease-out forwards}@keyframes sigpop{to{transform:translate(var(--x),var(--y)) scale(0);opacity:0}}@media(prefers-reduced-motion:reduce){.sig-card{transition:none}.sig-spark{display:none}}';
document.head.appendChild(st);
var btn=document.createElement('button');btn.className='sig-btn';btn.type='button';btn.textContent='✦ '+name+' Studio';btn.setAttribute('aria-expanded','false');
var wrap=document.createElement('section');wrap.className='sig-wrap';wrap.setAttribute('aria-label',name+' signature studio');
wrap.innerHTML='<div class="sig-card"><h2>'+name+' ✦</h2><p><strong>'+mech+'</strong><br>Use it for real, save a timestamped proof, export it, or share this live build.</p><label>Real usage proof<textarea placeholder="What did you just do with '+name+'? What happened?"></textarea></label><div class="sig-row"><button data-a="save">Save proof</button><button data-a="export" class="alt">Export JSON</button><button data-a="share" class="alt">Share live</button><button data-a="copy" class="alt">Copy proof</button></div><div class="sig-meta" role="status"></div></div>';
document.body.appendChild(btn);document.body.appendChild(wrap);
var card=wrap.querySelector('.sig-card'),ta=wrap.querySelector('textarea'),meta=wrap.querySelector('.sig-meta');
function render(){var a=load(),last=a[a.length-1];meta.textContent=a.length+' saved proof(s) on this device'+(last?' · last '+last.at+' · #'+last.hash:' · save your first real-use proof')}
function proof(){var note=ta.value.trim();var p={build:name,mechanism:mech,note:note||'Used the live build',url:location.href,title:document.title,at:new Date().toISOString()};p.hash=hash(JSON.stringify(p));return p}
function spark(){for(var i=0;i<22;i++){var d=document.createElement('span');d.className='sig-spark';d.style.right='54px';d.style.bottom='54px';d.style.background=['#a78bfa','#22d3ee','#facc15','#fb7185'][i%4];d.style.setProperty('--x',(Math.random()*220-110)+'px');d.style.setProperty('--y',(-40-Math.random()*180)+'px');document.body.appendChild(d);setTimeout(function(x){x.remove()},950,d)}}
btn.onclick=function(){var open=wrap.classList.toggle('open');btn.setAttribute('aria-expanded',open);if(open){render();ta.focus()}};
document.addEventListener('keydown',function(e){if(e.key==='Escape'){wrap.classList.remove('open');btn.setAttribute('aria-expanded','false')}});
card.addEventListener('pointermove',function(e){var r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.transform='rotateY('+(x*10)+'deg) rotateX('+(-y*10)+'deg) translateZ(0)'});
card.addEventListener('pointerleave',function(){card.style.transform=''});
wrap.addEventListener('click',function(e){var a=e.target.dataset&&e.target.dataset.a;if(!a)return;var p=proof();
if(a==='save'){var arr=load();arr.push(p);localStorage.setItem(key,JSON.stringify(arr));ta.value='';render();spark()}
if(a==='export'){var blob=new Blob([JSON.stringify({build:name,exportedAt:new Date().toISOString(),proofs:load()},null,2)],{type:'application/json'});var u=URL.createObjectURL(blob),l=document.createElement('a');l.href=u;l.download=name.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-proof.json';l.click();setTimeout(function(){URL.revokeObjectURL(u)},500)}
if(a==='share'){var data={title:name,text:mech+' — try the live build',url:location.href};if(navigator.share)navigator.share(data).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(data.text+' '+data.url).then(function(){meta.textContent='Live link copied for sharing.'})}
if(a==='copy'&&navigator.clipboard)navigator.clipboard.writeText(JSON.stringify(p,null,2)).then(function(){meta.textContent='Proof copied · #'+p.hash});
});
render();
})();
