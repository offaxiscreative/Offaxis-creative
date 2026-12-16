/* CAPRI, the OFF/AXIS mascot, hiding around the site.
   Kevin Cornejo · OFF/AXIS. Her art is pre-dithered into the site purple (images/capri/).
   - pops up next to achievement toasts (eggs.js fires "oa:unlock")
   - holds the progress bar on the subway map ride (subway.js calls OAcapriRide)
   - footer status line that follows NYC time
   - pops out from under the big buttons (resume, work, contact, send...)
   - a quick loading screen between pages
   - sits on the fire escape in rain or snow (scenes.js + eggs.js)
   - rarely glitches a headline into "CAPRI WAS HERE."
   - hello on the first page of a visit, in words that fit the page
   - "ask CAPRI": the corner button opens a scripted helper (js/capri-chat.json) that ends at the contact form
   - one peek per page: reaching the end of a page, scrolling very fast, or sitting idle
   - changes the tab title and icon when you leave the tab
   - says hi in the developer console */
(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var me=document.currentScript&&document.currentScript.src;
  var IMG=me?new URL('../images/capri/',me).href:'images/capri/';
  function pose(name,cls,alt){ var i=new Image(); i.src=IMG+'capri-'+name+'.png'; i.alt=alt||''; i.decoding='async'; i.className='capri-img '+(cls||''); i.draggable=false; return i; }
  // glitch-in: restart the CSS animation every time she appears
  function glitch(el){ if(reduce) return; el.classList.remove('capri-in'); void el.offsetWidth; el.classList.add('capri-in'); }

  // ---- achievements: she floats up beside the toast ----
  var ach=document.createElement('div'); ach.className='capri-ach'; ach.setAttribute('aria-hidden','true');
  var achImg=pose('celebrate'); ach.appendChild(achImg); document.body.appendChild(ach);
  var achT;
  addEventListener('oa:unlock',function(e){
    var all=e.detail&&e.detail.n>=e.detail.total;
    var want=IMG+'capri-'+(all?'thumbs-up':'celebrate')+'.png'; if(achImg.src!==want) achImg.src=want;
    ach.classList.add('on'); glitch(achImg);
    clearTimeout(achT); achT=setTimeout(function(){ ach.classList.remove('on'); },3400);
  });

  // ---- subway map ride: she loads the next stop, the train still runs ----
  window.OAcapriRide=function(swipe,stop){
    var box=document.createElement('div'); box.className='capri-ride';
    box.innerHTML='<span><small>NEXT STOP</small><b></b><i><u></u></i></span>';
    box.querySelector('b').textContent=stop||'';
    box.insertBefore(pose('loading','',''),box.firstChild);
    swipe.parentNode.insertBefore(box,swipe.nextSibling); glitch(box.firstChild);
  };

  // ---- footer status line, on NYC time ----
  var foot=document.querySelector('footer p:last-child');
  if(foot){
    var STATES=[[0,6,'sleeping','ASLEEP'],[6,10,'loading','BOOTING UP'],[10,18,'coding','CODING'],[18,22,'gaming','GAMING'],[22,24,'latenight','UP LATE']];
    var nyHour=function(){ try{ return +new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',hour12:false}).format(new Date())%24; }catch(e){ return new Date().getHours(); } };
    var cur=function(){ var h=nyHour(); return STATES.filter(function(s){ return h>=s[0]&&h<s[1]; })[0]; };
    var st=document.createElement('button'); st.type='button'; st.className='capri-status'; st.setAttribute('aria-expanded','false');
    var pop=document.createElement('div'); pop.className='capri-pop'; pop.setAttribute('role','status');
    var paint=function(){ var s=cur(); st.textContent='CAPRI: '+s[3]; st.setAttribute('aria-label','CAPRI is '+s[3].toLowerCase()+'. Show her'); return s; };
    paint(); setInterval(paint,60000);
    foot.appendChild(document.createTextNode(' / ')); foot.appendChild(st); document.body.appendChild(pop);
    var popT;
    st.addEventListener('click',function(){
      var s=paint(); pop.innerHTML=''; pop.appendChild(pose(s[2],'',"CAPRI, "+s[3].toLowerCase()));
      var cap=document.createElement('span'); cap.textContent='CAPRI · '+s[3]; pop.appendChild(cap);
      pop.classList.add('on'); st.setAttribute('aria-expanded','true'); glitch(pop.firstChild);
      clearTimeout(popT); popT=setTimeout(function(){ pop.classList.remove('on'); st.setAttribute('aria-expanded','false'); },3200);
    });
  }

  // ---- buttons: she pops out from under the big buttons, with a pose that fits each one ----
  function poseFor(el){
    var h=(el.getAttribute('href')||''), t=el.textContent.toUpperCase();
    if(el.hasAttribute('download')) return 'search';                        // checks the resume before you grab it
    if(el.matches('.send-button')) return 'heart';                           // sending Kevin a message
    if(/contact|mailto:/.test(h)||/TOUCH|TALK|CONTACT/.test(t)) return 'oncall';
    if(/resume/.test(h)) return 'salute';
    if(/work/.test(h)||/WORK/.test(t)) return 'present';
    if(h.charAt(0)==='#') return 'point';                                    // "see the design" jumps on the same page
    if(h==='/'||/index/.test(h)||/HOME/.test(t)) return 'bye';
    return null;
  }
  var fine=matchMedia('(hover: hover) and (pointer: fine)').matches;
  [].forEach.call(document.querySelectorAll('a.button, .send-button, .resume-actions a, .hero a[href*="contact"]'),function(el){
    var name=poseFor(el); if(!name||el.querySelector('.capri-scan')) return;
    var pop=document.createElement('span'); pop.className='capri-scan'; pop.setAttribute('aria-hidden','true'); pop.appendChild(pose(name));
    el.classList.add('capri-has-scan'); el.appendChild(pop);
    var on=function(){ pop.classList.add('on'); glitch(pop.firstChild); }, off=function(){ pop.classList.remove('on'); };
    if(fine){ el.addEventListener('mouseenter',on); el.addEventListener('mouseleave',off); }
    el.addEventListener('focus',on); el.addEventListener('blur',off);
  });

  // ---- loading screen between pages: she holds the bar while the next page loads ----
  var NAMES={'':'HOME','index':'HOME','work':'WORK','resume':'RESUME','contact':'CONTACT','privacy':'PRIVACY','bubble-keyboard':'BUBBLE KEYBOARD','campusconnect':'CAMPUSCONNECT','lifeline':'LIFELINE','mw4-menu':'MENU ZERO'};
  var load=document.createElement('div'); load.className='capri-load'; load.setAttribute('role','status'); load.setAttribute('aria-live','polite');
  load.innerHTML='<div><img class="capri-img" alt="" src="'+IMG+'capri-loading-lg.png"><small>LOADING</small><b></b><i><u></u></i></div>';
  document.body.appendChild(load);
  document.addEventListener('click',function(e){
    if(reduce||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
    var a=e.target.closest('a[href]'); if(!a||a.target==='_blank'||a.hasAttribute('download')) return;
    if(a.closest('.subway-map')) return;                                     // the subway ride has its own show
    var url; try{ url=new URL(a.href,location.href); }catch(err){ return; }
    if(url.origin!==location.origin||!/(\.html|\/|\/[^\/.]+)$/.test(url.pathname)) return;   // pages: /, /work, /work.html (not files like .pdf)
    if(url.pathname===location.pathname&&url.hash) return;                   // same-page jump
    var key=url.pathname.split('/').pop().replace('.html','');
    e.preventDefault();
    load.querySelector('b').textContent=NAMES[key]||key.toUpperCase().replace(/-/g,' ');
    load.classList.add('on'); glitch(load.querySelector('img'));
    setTimeout(function(){ location.href=url.href; },320);                     // short: the bar is a beat, not a wait
  });
  addEventListener('pageshow',function(e){ if(e.persisted) load.classList.remove('on'); });   // back button

  // ---- glitch takeover: about 1 in 50 page loads, a headline becomes hers for 2s ----
  var h1=document.querySelector('main h1, h1');
  if(h1&&!reduce&&!document.body.classList.contains('capri-404')&&(Math.random()<.02||location.hash==='#capri')){
    setTimeout(function(){
      var html=h1.innerHTML; h1.setAttribute('aria-label',h1.textContent.replace(/\s+/g,' ').trim());
      h1.classList.add('capri-hijack'); h1.innerHTML='CAPRI<br><span>WAS HERE.</span>';
      setTimeout(function(){ h1.innerHTML=html; h1.classList.remove('capri-hijack'); void h1.offsetWidth; h1.classList.add('capri-unhijack'); h1.removeAttribute('aria-label');
        setTimeout(function(){ h1.classList.remove('capri-unhijack'); },400); },2000);
    },1400);
  }

  // ---- tab tug: when you leave, she notices ----
  var icon=document.querySelector('link[rel~="icon"]'), title=document.title, oldIcon=icon&&icon.href;
  document.addEventListener('visibilitychange',function(){
    if(document.hidden){ title=document.title; document.title='CAPRI misses you'; if(icon){ icon.type='image/png'; icon.href=IMG+'capri-tab-icon.png'; } }
    else { document.title=title; if(icon){ icon.type='image/svg+xml'; icon.href=oldIcon; } }
  });

  // ---- hello, developer console ----
  try{
    console.log('%c OFF/AXIS // CAPRI ONLINE \n%cHi, recruiter. Kevin built all of this by hand.\nSay hi: offaxiscreative@gmail.com\nPsst: there are secrets in the dots.',
      'font:700 14px monospace;color:#f1f1ef;background:#7657ff;padding:4px 8px',
      'font:12px monospace;color:#9a85ff;line-height:1.6');
  }catch(e){}


  // ---- her script: page lines, peeks and the "ask CAPRI" questions live in js/capri-chat.json,
  // so the words can change without touching this file. If it fails to load she still says hi.
  var PAGE=location.pathname.split('/').pop().replace(/\.html$/,'')||'home'; if(PAGE==='index') PAGE='home';
  var SCRIPT={hello:{'default':{pose:'bye',title:'HI, I\'M CAPRI.',text:'Kevin\'s mascot. Welcome to OFF/AXIS.'}},peeks:{end:{}},panel:null,questions:[]};
  var scriptUrl=me?new URL('capri-chat.json'+new URL(me).search,me).href:'js/capri-chat.json';
  var ready=(window.fetch?fetch(scriptUrl).then(function(r){ return r.ok?r.json():null; }).then(function(j){ if(j) SCRIPT=j; }):Promise.resolve()).catch(function(){});
  function ss(k,v){ try{ if(v===undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k,v); }catch(e){ return null; } }
  function el(tag,cls,txt){ var e=document.createElement(tag); if(cls) e.className=cls; if(txt!=null) e.textContent=txt; return e; }
  function linkEl(l,cls){ var a=el('a',cls||'capri-link',l.label); a.href=l.href; if(l.download) a.setAttribute('download',''); return a; }

  if(!document.body.classList.contains('capri-404')){
    // ---- the corner button: calls her back and opens "ask CAPRI" ----
    var call=el('button','capri-call'); call.type='button'; call.setAttribute('aria-label','Ask CAPRI'); call.setAttribute('aria-expanded','false'); call.setAttribute('aria-controls','capri-chat');
    call.appendChild(pose('tab-icon','','')); var tip=el('span','capri-call-tip','ASK CAPRI'); tip.setAttribute('aria-hidden','true'); call.appendChild(tip);
    document.body.appendChild(call);

    // ---- speech bubble: hello, plus the one-off peeks (end of page, speed reading, idle) ----
    var hi=null, hiT=null, panelOpen=false, peeked=false;
    var hideHi=function(){ if(!hi) return; var b=hi; hi=null; clearTimeout(hiT); b.classList.add('out'); setTimeout(function(){ b.remove(); },reduce?0:320); if(!panelOpen) call.classList.add('on'); };
    var arm=function(ms){ clearTimeout(hiT); hiT=setTimeout(hideHi,ms); };
    var say=function(line,ms){ if(!line||panelOpen) return; if(hi){ hi.remove(); hi=null; } call.classList.remove('on');
      hi=el('div','capri-hi'); hi.setAttribute('role','status'); hi.title='Click to dismiss';
      hi.appendChild(pose(line.pose||'bye','',''));
      var tx=el('div','capri-say'); if(line.title) tx.appendChild(el('b',null,line.title)); tx.appendChild(el('span',null,line.text));
      if(line.ask||line.links){ var act=el('span','capri-acts');
        (line.links||[]).forEach(function(l){ act.appendChild(linkEl(l)); });
        if(line.ask&&SCRIPT.panel){ var ask=el('button','capri-link','ASK CAPRI'); ask.type='button'; ask.addEventListener('click',function(e){ e.stopPropagation(); openChat(); }); act.appendChild(ask); }
        tx.appendChild(act); }
      hi.appendChild(tx);
      hi.addEventListener('click',function(e){ if(!e.target.closest('a,button')) hideHi(); });
      hi.addEventListener('mouseenter',function(){ clearTimeout(hiT); }); hi.addEventListener('mouseleave',function(){ arm(3000); });
      hi.addEventListener('focusin',function(){ clearTimeout(hiT); }); hi.addEventListener('focusout',function(){ arm(3000); });
      document.body.appendChild(hi); glitch(hi.firstChild); arm(ms||9000); };
    // a peek happens at most once per page, and each kind only once per visit (per page for "end")
    var peek=function(kind,line,key){ if(!line||peeked||hi||panelOpen||ss(key)) return; peeked=true; ss(key,'1'); say(line,8000); };

    // ---- hello: first page of a visit, in words that fit the page. #hi replays it ----
    var seenHi=location.hash==='#hi'?null:ss('oa-capri-hi');
    if(!seenHi){ ss('oa-capri-hi','1');
      var go=function(){ var h=SCRIPT.hello||{}, line=h[PAGE]||h['default']; if(line){ line=Object.assign({},line); if(SCRIPT.panel) line.ask=true; } say(line,9000); };
      Promise.race([ready,new Promise(function(r){ setTimeout(r,1500); })]).then(function(){ setTimeout(go,300); });
    } else call.classList.add('on');

    // ---- reacting while you read ----
    ready.then(function(){
      var P=SCRIPT.peeks||{}, end=P.end&&P.end[PAGE], foot=document.querySelector('footer');
      // reached the end of the page (only after actually scrolling, so short pages stay quiet)
      if(end&&foot&&'IntersectionObserver' in window){
        var io=new IntersectionObserver(function(es){ if(es[0].isIntersecting&&scrollY>innerHeight*.6){ io.disconnect(); peek('end',end,'oa-capri-end-'+PAGE); } });
        io.observe(foot);
      }
      // scrolling really fast through a long page
      if(P.fast&&document.documentElement.scrollHeight>innerHeight*3){
        var lastY=scrollY, lastT=performance.now(), fastHits=0, flick=0;   // only wheel or finger scrolling counts, not the End key or a jump link
        addEventListener('wheel',function(){ flick=performance.now(); },{passive:true}); addEventListener('touchmove',function(){ flick=performance.now(); },{passive:true});
        var onScroll=function(){ var t=performance.now(), dt=t-lastT; if(dt<120) return; if(t-flick>250){ fastHits=0; lastY=scrollY; lastT=t; return; }
          var v=Math.abs(scrollY-lastY)/dt*1000; lastY=scrollY; lastT=t;
          fastHits=v>5000?fastHits+1:0;
          if(fastHits>=3){ removeEventListener('scroll',onScroll); peek('fast',P.fast,'oa-capri-fast'); } };
        addEventListener('scroll',onScroll,{passive:true});
      }
      // nobody has touched anything for a while
      if(P.idle){ var idleT, idleMs=(P.idle.after||75)*1000;
        var nudge=function(){ clearTimeout(idleT); idleT=setTimeout(function(){ if(!document.hidden) peek('idle',P.idle,'oa-capri-idle'); },idleMs); };
        ['pointerdown','keydown','scroll','touchstart'].forEach(function(t){ addEventListener(t,nudge,{passive:true}); }); nudge(); }
    });

    // ---- ask CAPRI: a scripted helper. Pre-written answers only, nothing is sent anywhere ----
    var box=null, log, chips, face, asked={};
    var mine=function(q){ var p=q.pages||['*']; return p.indexOf('*')>-1||p.indexOf(PAGE)>-1; };
    var line=function(who,text,links){ var m=el('div','capri-msg '+who); m.appendChild(el('p',null,text));
      if(links&&links.length){ var a=el('span','capri-acts'); links.forEach(function(l){ a.appendChild(linkEl(l)); }); m.appendChild(a); }
      log.appendChild(m); log.scrollTop=log.scrollHeight; return m; };
    var setFace=function(name){ var want=IMG+'capri-'+name+'.png'; if(face.src!==want){ face.src=want; glitch(face); } };
    var drawChips=function(focus){ chips.innerHTML='';
      var qs=SCRIPT.questions.filter(function(q){ return !asked[q.id]&&mine(q); });
      qs.sort(function(a,b){ var rank=function(q){ return (q.pin?2:0)+((q.pages||[]).indexOf(PAGE)>-1?1:0); }; return rank(b)-rank(a); });   // pinned questions ("pin": true) first, then this page's
      qs.slice(0,SCRIPT.panel.chips||4).forEach(function(q){ var b=el('button','capri-chip',q.q); b.type='button'; b.addEventListener('click',function(){ ask(q); }); chips.appendChild(b); });
      var H=SCRIPT.panel.handoff; if(H){ var h=el('button','capri-chip hand',H.label); h.type='button'; h.addEventListener('click',handoff); chips.appendChild(h); }
      if(!qs.length&&SCRIPT.panel.done&&!asked._done){ asked._done=1; line('capri',SCRIPT.panel.done); }
      if(focus&&chips.firstChild) chips.firstChild.focus({preventScroll:true}); };
    var think=function(then){ chips.setAttribute('aria-busy','true'); [].forEach.call(chips.children,function(b){ b.disabled=true; });
      var dots=line('capri thinking',SCRIPT.panel.thinking||'...'); dots.setAttribute('aria-hidden','true');
      setTimeout(function(){ dots.remove(); chips.removeAttribute('aria-busy'); then(); },reduce?60:360); };   // under 400ms: feels quick, still reads as a reply
    var hinted={};
    var hintFor=function(q){   // an easter egg hint, only for achievements this browser hasn't found yet (eggs.js keeps them)
      var pick=function(v){ return Array.isArray(v)?v[Math.floor(Math.random()*v.length)]:v; };
      var used=+ss('oa-capri-hints')||0; if(q.max&&used>=q.max) return pick(q.noMore||q.a);   // only a few hints per visit, the rest stay secret
      var got={}; try{ got=JSON.parse(localStorage.getItem('oa-achievements')||'{}'); }catch(e){}
      var open=Object.keys(q.hints).filter(function(k){ return !got[k]; }); if(!open.length) return pick(q.allFound||q.a);
      var fresh=open.filter(function(k){ return !hinted[k]; }); if(!fresh.length){ hinted={}; fresh=open; }
      var k=fresh[Math.floor(Math.random()*fresh.length)]; hinted[k]=1; ss('oa-capri-hints',used+1); return q.hints[k]; };
    var ask=function(q){ if(!q.repeat) asked[q.id]=1; line('you',q.q);
      var ans=q.hints?hintFor(q):Array.isArray(q.a)?q.a[Math.floor(Math.random()*q.a.length)]:q.a;   // hints, or a list of answers she picks from
      think(function(){ setFace(q.pose||'point'); line('capri',ans,q.links); drawChips(true); });
      var tot=(+ss('oa-capri-asked')||0)+1; ss('oa-capri-asked',tot);
      if(tot>=3&&window.OAunlock) setTimeout(function(){ OAunlock('chat'); },700); };
    var handoff=function(){ var H=SCRIPT.panel.handoff; line('you',H.label);
      think(function(){ setFace(H.pose||'oncall');
        if(PAGE==='contact'){ line('capri',H.text); closeChat(true); var f=document.getElementById('name'); if(f) f.focus(); }
        else { line('capri',H.text,[{label:'OPEN THE FORM',href:H.href||'/contact'}]); drawChips(false); log.lastChild.querySelector('a').focus(); } }); };
    var build=function(){ var P=SCRIPT.panel;
      box=el('div','capri-chat'); box.id='capri-chat'; box.setAttribute('role','dialog'); box.setAttribute('aria-labelledby','capri-chat-title'); box.hidden=true;
      var head=el('div','capri-chat-head'); face=pose('point','capri-chat-face',''); head.appendChild(face);
      var hd=el('div'); var t=el('b',null,P.title||'ASK CAPRI'); t.id='capri-chat-title'; hd.appendChild(t); if(P.note) hd.appendChild(el('small',null,P.note)); head.appendChild(hd);
      var x=el('button','capri-chat-x'); x.type='button'; x.setAttribute('aria-label','Close CAPRI'); x.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2" fill="none"/></svg>';
      x.addEventListener('click',function(){ closeChat(); }); head.appendChild(x);
      log=el('div','capri-chat-log'); log.setAttribute('aria-live','polite'); log.tabIndex=0; log.setAttribute('aria-label','Conversation');
      chips=el('div','capri-chat-chips'); chips.setAttribute('role','group'); chips.setAttribute('aria-label','Questions for CAPRI');
      box.appendChild(head); box.appendChild(log); box.appendChild(chips); document.body.appendChild(box);
      box.addEventListener('keydown',function(e){ if(e.key==='Escape'){ e.stopPropagation(); closeChat(); } });
      var O=P.open||{}; line('capri',O[PAGE]||O['default']||'Ask me something.'); drawChips(false); };
    var openChat=function(){ ready.then(function(){ if(!SCRIPT.panel||!SCRIPT.questions.length) return say({pose:'point',title:'BACK AGAIN!',text:'Look around, there are secrets in the dots.'});
      if(!box) build(); if(panelOpen) return; panelOpen=true; if(hi){ var b=hi; hi=null; clearTimeout(hiT); b.remove(); }
      box.hidden=false; call.classList.remove('on'); call.setAttribute('aria-expanded','true');
      box.classList.remove('out'); void box.offsetWidth; box.classList.add('on'); glitch(face);
      (chips.firstChild||box.querySelector('.capri-chat-x')).focus({preventScroll:true}); }); };
    var closeChat=function(quiet){ if(!panelOpen) return; panelOpen=false; box.classList.remove('on'); box.classList.add('out'); call.setAttribute('aria-expanded','false'); call.classList.add('on');
      setTimeout(function(){ if(!panelOpen) box.hidden=true; },reduce?0:200); if(!quiet) call.focus({preventScroll:true}); };
    call.addEventListener('click',function(){ panelOpen?closeChat():openChat(); });
    // clicking anywhere else on the page closes the panel, like a menu
    document.addEventListener('pointerdown',function(e){ if(panelOpen&&!box.contains(e.target)&&!call.contains(e.target)) closeChat(true); });
  }
})();
