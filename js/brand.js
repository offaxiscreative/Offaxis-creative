/* OFF/AXIS brand page
   1. plays the three motion tokens at real speed
   2. CAPRI introduces herself, only when asked: the button starts her voice, her sprite talks along,
      and the line she is on is highlighted. The words are on the page either way. */
(function(){
  var box=document.getElementById('b-motion'), btn=document.getElementById('b-play');
  if(box&&btn) btn.addEventListener('click',function(){ box.classList.toggle('go'); btn.textContent=box.classList.contains('go')?'PLAY BACK':'PLAY ALL THREE'; });

  // gesture tiles: step through four frames while the tile is on screen
  var stillAll=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  [].slice.call(document.querySelectorAll('.b-anim')).forEach(function(el,n){
    var ms=el.dataset.ms.split(',').map(Number), f=0, on=false, tm=null;
    function show(){ el.style.backgroundPositionX=(f*100/3)+'%'; }
    function run(){ show(); tm=setTimeout(function(){ f=(f+1)%4; if(on) run(); },ms[f]+(f===3?600+n*90:0)); }
    if(stillAll){ f=2; show(); return; }
    if('IntersectionObserver' in window) new IntersectionObserver(function(es){ var v=es[0].isIntersecting; if(v&&!on){ on=true; run(); } else if(!v){ on=false; clearTimeout(tm); } }).observe(el);
    else { on=true; run(); }
  });

  var stage=document.getElementById('b-stage'), sprite=document.getElementById('b-sprite'), meet=document.getElementById('b-meet'),
      audio=document.getElementById('b-audio'), lineEl=document.getElementById('b-line'), stateEl=document.getElementById('b-state'),
      lines=[].slice.call(document.querySelectorAll('#b-script li'));
  if(!stage||!meet||!audio) return;
  var still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // [start, end] of each spoken line, in seconds
  var CUES=[[0,4.94],[4.94,11.15],[11.15,16.56],[16.56,19.53]], GAP=.4;
  // her dithered sheets, four frames each. At rest she hovers, and every few seconds does something friendly.
  var SHEETS={ rest:{ms:[410,320,170,420],order:[0,1,2,3],label:'STANDING BY'},
               wave:{ms:[210,120,170,400],order:[0,1,2,3],label:'SAYING HI',times:2},
               hop:{ms:[180,110,120,460],order:[0,1,2,3],label:'HAPPY YOU\'RE HERE',times:2},
               speak:{ms:[110,110,110,120],order:[0,1,2,3],label:'TALKING'} };
  var FRIENDLY=['wave','hop'], nextFriendly=0, loops=0, talking=false;
  var sheet='', step=0, timer=null, label=meet.querySelector('span');
  function frame(f){ sprite.style.backgroundPositionX=(f*100/3)+'%'; }
  function tick(){
    var S=SHEETS[sheet], f=S.order[step]; frame(f);
    if(still) return;
    timer=setTimeout(function(){ step++;
      if(step>=S.order.length){ step=0; loops++;
        if(S.times&&loops>=S.times){ set(talking?'speak':'rest'); return; }
        if(sheet==='rest'&&!talking&&loops>=4){ set(FRIENDLY[nextFriendly++%FRIENDLY.length]); return; } }
      tick(); },S.ms[f]);
  }
  function set(name){ if(name===sheet&&(timer||still)) return; clearTimeout(timer); timer=null; sheet=name; step=0; loops=0; stage.dataset.sheet=name; stateEl.textContent=SHEETS[name].label; if(still) frame(name==='rest'?0:2); else tick(); }
  function mark(i){ lines.forEach(function(l,k){ l.classList.toggle('on',k===i); }); if(i>=0) lineEl.textContent='“'+lines[i].textContent+'”'; }
  function ui(playing){ meet.setAttribute('aria-pressed',String(playing)); label.textContent=playing?'PAUSE':(audio.currentTime>0&&!audio.ended?'KEEP GOING':(audio.ended?'PLAY IT AGAIN':'MEET CAPRI')); }
  // preload her other sheets so the first switch doesn't flash
  ['d-welcome-wave','d-small-victory-hop','d-body-talk'].forEach(function(n){ var i=new Image(); i.src='images/capri-v3/'+n+'.png'; });
  audio.addEventListener('timeupdate',function(){
    var t=audio.currentTime, i=-1; CUES.forEach(function(c,k){ if(t>=c[0]&&t<c[1]) i=k; });
    mark(i); if(audio.paused) return;
    if(t<1.5){ if(sheet!=='wave') set('wave'); return; }          // she waves on "Hi!"
    if(sheet==='wave'&&t<3) return;                                 // let the wave finish
    set(i>=0&&t<CUES[i][1]-GAP?'speak':'rest');
  });
  audio.addEventListener('play',function(){ talking=true; ui(true); });
  audio.addEventListener('pause',function(){ if(!audio.ended){ talking=false; set('rest'); ui(false); } });
  audio.addEventListener('ended',function(){ talking=false; mark(-1); lineEl.textContent='“I’ll be around.”'; set('wave'); ui(false); });
  audio.addEventListener('error',function(){ meet.disabled=true; label.textContent='SOUND UNAVAILABLE'; });
  meet.addEventListener('click',function(){ if(audio.paused){ var p=audio.play(); if(p&&p.catch) p.catch(function(){ ui(false); }); } else audio.pause(); });
  set('rest');
})();

/* page nav: mark the section in view, and keep its link visible in the row */
(function(){
  var links=[].slice.call(document.querySelectorAll('.brand-toc a')); if(!links.length||!('IntersectionObserver' in window)) return;
  var secs=links.map(function(a){ return document.getElementById(a.getAttribute('href').slice(1)); }), row=document.querySelector('.brand-toc ol'), cur=-1;
  function set(i){ if(i===cur) return; cur=i; links.forEach(function(a,k){ if(k===i) a.setAttribute('aria-current','true'); else a.removeAttribute('aria-current'); });
    if(i>=0){ var a=links[i]; row.scrollTo({left:a.offsetLeft-row.offsetLeft-40,behavior:'auto'}); } }
  function pick(){ var y=160, best=-1; secs.forEach(function(s,i){ if(s&&s.getBoundingClientRect().top<=y) best=i; }); set(best); }
  var t; addEventListener('scroll',function(){ if(t) return; t=setTimeout(function(){ t=0; pick(); },80); },{passive:true}); pick();
})();

/* 3. hero: one picture of a newsstand shown three ways, in the order of the name: halftone, cyber, noir.
      The scene itself is printed by scenes.js; this runs the passes, the tech layer over the picture and the three rows beside it.

   STORYBOARD (ms from the start of each pass)
   HALFTONE     0  the print head crosses left to right and lays the picture down in even dots
             1100  the whole photo is printed; hold
   CYBER        0  tape glitch on the picture, CAPRI arrives by the lamp
              120  brackets on the stand, 200 signal tag, 300 her tag, 380 tape readout
   NOIR         0  the lights go down, the tech layer dims with them
             1100  the black light comes in along the wall and finds the mark above the stand
             2700  it crosses the stand to CAPRI, who lights up; 5000 it leaves                                          */
(function(){
  var box=document.getElementById('b-pass'); if(!box) return;
  var cv=box.querySelector('canvas'), rows=[].slice.call(document.querySelectorAll('.b-style .b-why li')), play=document.getElementById('b-pass-play'), tc=document.getElementById('b-pass-tc');
  if(!cv||rows.length!==3) return;
  var OA=window.OA=window.OA||{}, still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TIMING={ pass:[4100,3800,5800], print:1100, capIn:400, capOut:180, lightsUp:300, lightsDown:900, glitch:420 };
  // the black light's path in the noir pass: [time, x, y, radius], in the picture's own pixels
  var UV=[[1100,250,150,0],[1350,285,158,88],[1900,410,168,88],[2700,410,168,88],[4000,690,440,96],[5000,690,440,96],[5300,712,440,0]];
  var A1=[0,1,1], B1=[0,0,1];                                  // where each pass ends: tech layer in, lights down
  var k=2, s=TIMING.pass[2], a0=1, b0=1, auto=!still, frozen=false, seen=false, last=0, raf=0, P=OA.pass={k:2,s:99,a:1,b:1,sweep:-1,uv:null}, hudKey='', tcSec=-1, ptr=null, glT=0;
  function eo(x){ x=x<0?0:x>1?1:x; return 1-Math.pow(1-x,3); }
  function eio(x){ x=x<0?0:x>1?1:x; return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2; }
  function mix(a,b,f){ return a+(b-a)*f; }

  // the words become the controls
  var btns=rows.map(function(li,i){ var b=li.querySelector('b'), bt=document.createElement('button'); bt.type='button'; bt.className='b-pass-btn'; bt.textContent=b.textContent;
    bt.setAttribute('aria-pressed','false'); bt.setAttribute('aria-label','Show the '+b.textContent.toLowerCase()+' pass on the picture');
    b.textContent=''; b.appendChild(bt); bt.addEventListener('click',function(){ auto=false; frozen=false; go(i); label(); kick(); }); return bt; });
  function label(){ if(play) play.textContent=(auto&&!frozen)?'PAUSE':'PLAY'; }
  if(play&&!still){ play.hidden=false; play.addEventListener('click',function(){ if(auto&&!frozen){ frozen=true; } else { auto=true; frozen=false; if(s>=TIMING.pass[k]) go((k+1)%3); } label(); kick(); }); }

  function go(n){ a0=P.a; b0=P.b; k=n; s=0; mark(); if(n===1&&!still&&!OA.motionOff){ box.classList.remove('gl'); void box.offsetWidth; box.classList.add('gl'); clearTimeout(glT); glT=setTimeout(function(){ box.classList.remove('gl'); },TIMING.glitch); } }
  function mark(){ rows.forEach(function(li,i){ li.classList.toggle('on',i===k); btns[i].setAttribute('aria-pressed',i===k?'true':'false'); if(i!==k) li.style.setProperty('--p','0'); });
    box.classList.toggle('cy',k>=1); box.classList.toggle('no',k===2); }

  // where the pass is at time s
  function state(){ P.k=k; P.s=s/1000; P.sweep=-1; P.uv=null;
    if(k===0){ var pr=s/TIMING.print; P.a=mix(a0,0,Math.min(1,s/TIMING.capOut)); if(pr<1){ P.sweep=pr; P.b=b0; } else P.b=0; }
    else if(k===1){ P.a=mix(a0,1,eo(s/TIMING.capIn)); P.b=mix(b0,0,eo(s/TIMING.lightsUp)); }
    else { P.a=mix(a0,1,eo(s/TIMING.capIn)); P.b=mix(b0,1,eio(s/TIMING.lightsDown));
      if(ptr){ P.uv=[ptr[0],ptr[1],96,1]; }
      else for(var i=0;i<UV.length-1;i++){ var u=UV[i], v=UV[i+1]; if(s>=u[0]&&s<v[0]){ var f=eio((s-u[0])/(v[0]-u[0])); P.uv=[mix(u[1],v[1],f),mix(u[2],v[2],f),mix(u[3],v[3],f)]; break; } } }
    rows[k].style.setProperty('--p',Math.min(1,s/TIMING.pass[k]).toFixed(3)); }
  function end(n){ k=n; s=TIMING.pass[n]; a0=A1[n]; b0=B1[n]; mark(); P.k=n; P.s=99; P.a=A1[n]; P.b=B1[n]; P.sweep=-1; P.uv=null; rows[n].style.setProperty('--p','1'); }   // a pass with no motion: straight to how it ends

  // the tech layer follows the picture: the scene says where the stand, CAPRI and the black light are
  function hud(){ var H=cv._hud; if(!H) return; var key=H.slice(0,6).map(function(v){ return v|0; }).join(',');
    if(key!==hudKey){ hudKey=key; var st=box.style; st.setProperty('--kx',H[0].toFixed(1)+'px'); st.setProperty('--ky',H[1].toFixed(1)+'px'); st.setProperty('--kw',(H[2]-H[0]).toFixed(1)+'px'); st.setProperty('--kh',(H[3]-H[1]).toFixed(1)+'px');
      st.setProperty('--cx',H[4].toFixed(1)+'px'); st.setProperty('--cy',H[5].toFixed(1)+'px'); }
    var on=k===2&&P.uv&&H[8]>2; box.classList.toggle('uv',!!on);
    if(on){ box.style.setProperty('--ux',H[6].toFixed(1)+'px'); box.style.setProperty('--uy',H[7].toFixed(1)+'px'); box.style.setProperty('--ud',(H[8]*2).toFixed(1)+'px'); }
    if(tc&&k>=1){ var sec=Math.floor((k===1?s:TIMING.pass[1]+s)/1000); if(sec!==tcSec){ tcSec=sec; tc.textContent='SP 00:00:'+(sec<10?'0':'')+sec; } } }

  function running(){ return seen&&!document.hidden&&!frozen&&!OA.motionOff&&!still; }
  function frame(now){ raf=0; var dt=Math.min(100,now-(last||now)), run=running(); last=now;
    if(run){ s+=dt; if(s>=TIMING.pass[k]){ if(auto) go((k+1)%3); else s=TIMING.pass[k]; } }
    if(run||ptr) state();
    hud(); if((run&&(auto||s<TIMING.pass[k]))||ptr) raf=requestAnimationFrame(frame); else last=0; }
  function kick(){ if(still||OA.motionOff){ end(k); if(OA.reprint) OA.reprint(); requestAnimationFrame(hud); return; } if(!raf){ last=0; raf=requestAnimationFrame(frame); } }

  // with motion off, a word still shows its pass: the picture is simply reprinted the way that pass ends
  if(still){ end(2); requestAnimationFrame(function(){ requestAnimationFrame(hud); }); }
  else { end(2); go(0); auto=true; }
  label();
  if('IntersectionObserver' in window) new IntersectionObserver(function(es){ seen=es[0].isIntersecting; if(seen) kick(); },{threshold:.35}).observe(box); else { seen=true; kick(); }
  document.addEventListener('visibilitychange',function(){ if(!document.hidden) kick(); });
  addEventListener('resize',function(){ hudKey=''; requestAnimationFrame(hud); },{passive:true});
  // on a mouse, the cursor is the black light: inside the picture during the noir pass it takes over from the scripted one
  addEventListener('pointermove',function(e){ if(e.pointerType!=='mouse'||still) return; var r=cv.getBoundingClientRect(), x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
    var was=ptr; ptr=(k===2&&!OA.motionOff&&x>=0&&x<=1&&y>=0&&y<=1)?[x,y]:null; if(was&&!ptr){ state(); hud(); } if(ptr||was) kick(); },{passive:true});
  addEventListener('oa:motion',function(){ kick(); });   // the footer's motion switch
})();
