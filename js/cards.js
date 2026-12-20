/* CAPRI shows off her cards, offers a spare pack, and opening it unlocks CARDS in the menu.
   Runs on every page. Any link to #cards starts it. Unlocked state: localStorage "oa-cards". */
(function(){
  var me=document.currentScript.src, BASE=new URL('../',me).href, IMG=BASE+'images/', VER=new URL(me).search;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('no-motion');
  var onCards=/\/cards(\.html)?$/.test(location.pathname);
  function get(){ try{ return localStorage.getItem('oa-cards')==='1'; }catch(e){ return false; } }
  function set(){ try{ localStorage.setItem('oa-cards','1'); }catch(e){} }

  // ---- the menu item ----
  function nav(fresh){
    var n=document.getElementById('site-nav'); if(!n||n.querySelector('.nav-cards')) return;
    var a=document.createElement('a'); a.href='/cards'; a.className='nav-cards'; a.textContent='CARDS'; if(onCards) a.setAttribute('aria-current','page');
    var before=[].filter.call(n.children,function(x){ return /ABOUT/.test(x.textContent); })[0]||null; n.insertBefore(a,before);
    if(fresh&&!reduce){ a.classList.add('fresh'); setTimeout(function(){ a.classList.remove('fresh'); },2600); }
    if(fresh&&innerWidth<=760){ var t=document.querySelector('.nav-toggle'); if(t&&!document.body.classList.contains('nav-open')) setTimeout(function(){ t.click(); },reduce?0:500); }
  }
  if(onCards) set();
  if(get()) nav(false);

  // ---- the offer ----
  function gl(){ try{ var c=document.createElement('canvas').getContext('webgl'); if(!c) return false; var x=c.getExtension('WEBGL_lose_context'); if(x) x.loseContext(); return true; }catch(e){ return false; } }   // the pack needs 3D graphics
  var FAN=['patient-zero','horse','capri','pixel','firewall','chip','hand','phone'], dlg=null, app=null, torn=false, timer=0, lastFocus=null;
  function card(n){ var i=new Image(); i.src=IMG+'artifacts/card-'+n+'.webp'; i.alt=''; i.width=500; i.height=700; i.decoding='async'; return i; }
  function script(src){ return new Promise(function(ok,no){ if(window.OAArtifacts) return ok(); var s=document.createElement('script'); s.src=src; s.onload=ok; s.onerror=no; document.head.appendChild(s); }); }
  function layout(){ [].forEach.call(dlg.querySelectorAll('.cz-fan img'),function(im){ im.style.setProperty('--p',((+im.dataset.p+9)%8)); }); }
  function open(direct){
    if(get()&&!direct){ location.href='/cards'; return; }
    if(dlg) return; if(!gl()){ set(); location.href='/cards'; return; } lastFocus=document.activeElement; torn=false;
    dlg=document.createElement('dialog'); dlg.className='cz'; dlg.setAttribute('aria-labelledby','cz-t');
    dlg.innerHTML='<button type="button" class="cz-x" aria-label="Close"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2" fill="none"/></svg></button>'+
      '<div class="cz-show"><div class="cz-fan" aria-hidden="true"></div><div class="cz-talk"><img class="capri-img" src="'+IMG+'capri/capri-present.png" alt=""><div><h2 id="cz-t">THESE ARE MINE.</h2><p>Twenty-eight things I dug out of the old internet. Some of them still bite.</p><p>I have a spare pack. You want it?</p><div class="cz-acts"><button type="button" class="button button-primary cz-take">TAKE THE PACK</button><button type="button" class="button cz-no">MAYBE LATER</button></div></div></div></div><div class="cz-app" hidden></div>';
    var fan=dlg.querySelector('.cz-fan'); FAN.forEach(function(n,i){ var c=card(n); c.dataset.p=i; c.style.setProperty('--p',i); fan.appendChild(c); });
    document.body.appendChild(dlg); dlg.showModal(); document.documentElement.classList.add('cz-lock');
    var turn=0; if(!reduce) timer=setInterval(function(){ turn++; [].forEach.call(fan.children,function(c,i){ c.style.setProperty('--p',(i-turn%8+8)%8); }); },1500);
    script(BASE+'js/artifacts.js'+VER).catch(function(){});
    dlg.querySelector('.cz-x').onclick=dlg.querySelector('.cz-no').onclick=function(){ close(); };
    dlg.addEventListener('cancel',function(e){ e.preventDefault(); close(); });
    dlg.querySelector('.cz-take').onclick=function(){
      var b=this; b.disabled=true; b.textContent='ONE SECOND...';
      script(BASE+'js/artifacts.js'+VER).then(function(){ clearInterval(timer);
        dlg.querySelector('.cz-show').hidden=true; var box=dlg.querySelector('.cz-app'); box.hidden=false;
        app=OAArtifacts.mount(box,{gift:true,torn:function(){ torn=true; },done:function(){ close(); }});
        box.querySelector('[data-a="go"]').focus({preventScroll:true});
      }).catch(function(){ b.disabled=false; b.textContent='TRY AGAIN'; dlg&&dlg.classList.remove('cz-direct'); });
    };
    dlg.querySelector('.cz-take').focus();
    if(direct===true){ dlg.classList.add('cz-direct'); dlg.querySelector('.cz-take').click(); }   // entering Work goes straight to the pack
  }
  function close(){
    if(!dlg) return; clearInterval(timer); var d=dlg; dlg=null; if(app){ app.destroy(); app=null; }
    d.close(); d.remove(); document.documentElement.classList.remove('cz-lock'); if(lastFocus&&lastFocus.isConnected) lastFocus.focus({preventScroll:true});
    if(!torn){ if(window.OAcapriSay) OAcapriSay({pose:'sleeping',title:'SUIT YOURSELF.',text:"I'll keep it warm. Ask me if you change your mind."},6000); return; }
    set(); nav(true);
    if(window.OAcapriSay) OAcapriSay({pose:'celebrate',title:'CARDS UNLOCKED.',text:'They have their own spot in the menu now. Come back for more packs.',links:[{label:'SEE MY CARDS',href:'/cards'}]},14000);
  }
  document.addEventListener('click',function(e){ var a=e.target.closest&&e.target.closest('a[href$="#cards"]'); if(a){ e.preventDefault(); e.stopPropagation(); if(window.OAcapriQuiet) OAcapriQuiet(); open(); } },true);
  if(location.hash==='#cards') addEventListener('load',function(){ if(!onCards) open(); });
  // entering Work: CAPRI hands over a pack straight away, once per visit, until the cards are unlocked
  else if(/\/work(\.html)?$/.test(location.pathname)&&!get()){ var seen=null; try{ seen=sessionStorage.getItem('oa-cards-gift'); sessionStorage.setItem('oa-cards-gift','1'); }catch(e){}
    if(!seen&&gl()) setTimeout(function(){ if(window.OAcapriQuiet) OAcapriQuiet(); open(true); },500); }
})();
