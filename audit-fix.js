/* Master audit fix: Escape closes menus, remove injected email pills. */
(function(){
 clean();
 document.addEventListener('keydown',function(ev){
  if(ev.key!=='Escape')return;
  document.querySelectorAll('#menu.open,#siteMenu,.menu.open,.cl-panel.open,.bold-overlay.open,.mobile-menu.open,.menu-panel:not([hidden])').forEach(function(p){
    if(p.id==='siteMenu'&&!document.body.classList.contains('menuOpen')&&!p.classList.contains('open'))return;
    p.classList.remove('open'); if(p.classList.contains('menu-panel'))p.hidden=true;
  });
  document.body.classList.remove('menu-open','menuOpen','cl-open','nav-open');
  document.querySelectorAll('[aria-expanded="true"]').forEach(function(b){if(/menu/i.test(b.getAttribute('aria-label')||'')||/menu/i.test(b.id))b.setAttribute('aria-expanded','false');});
  document.querySelectorAll('.menu-btn.open,.menuBtn.open,#menuBtn.open').forEach(function(b){b.classList.remove('open');});
 });
})();
/* Menu links go straight to section, burger state resets */
(function(){
 var burger=document.getElementById('burger'),menu=document.getElementById('menu');
 if(!burger||!menu)return;
 function closeMenu(){menu.classList.remove('open');burger.classList.remove('open');burger.setAttribute('aria-expanded','false');burger.setAttribute('aria-label','Open menu');document.body.style.overflow='';}
 menu.querySelectorAll('a[href^="#"]').forEach(function(a){
  a.addEventListener('click',function(ev){
   var id=a.getAttribute('href');var target=document.querySelector(id);if(!target)return;
   ev.preventDefault();ev.stopImmediatePropagation();closeMenu();
   function jump(){var y=target.getBoundingClientRect().top+window.scrollY-78;window.scrollTo({top:Math.max(0,y),behavior:'instant'});}
   jump();history.pushState(null,'',id);
   [140,380,800].forEach(function(ms){setTimeout(jump,ms);});
  },true);
 });
 document.addEventListener('keydown',function(ev){if(ev.key==='Escape')closeMenu();});
})();
