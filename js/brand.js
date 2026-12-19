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
