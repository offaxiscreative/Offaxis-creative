// Easter eggs: achievements, the bodega cat, Pizza Rat, the halal cart, and live NYC weather.
// Achievements are remembered in this browser only (localStorage), nothing is sent anywhere.
(function(){
  var OA=window.OA=window.OA||{cat:0,rat:0,ratBig:false};
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LIST={
    cat:  'Pet the bodega cat',
    rat:  'Feed Pizza Rat',
    cart: 'Grab a bite',
    map:  'Mind the gap',
    ride: 'Stand clear of the closing doors',
    code: 'Up, up, down, down…',
    bagel:'Meet Bagel Rat',
    morse:'Copy that',
    xp:   'Express service',
    rin:  'Press start',
    nat20:'Natural 20',
    chat: 'Small talk'
  };
  // shown total is one more than what's built, so there's always one more to look for
  var TOTAL=Object.keys(LIST).length+1;
  function load(){try{return JSON.parse(localStorage.getItem('oa-achievements')||'{}');}catch(e){return {};}}
  function save(o){try{localStorage.setItem('oa-achievements',JSON.stringify(o));}catch(e){}}

  // toast
  var toast=document.createElement('div'); toast.className='oa-toast'; toast.setAttribute('role','status'); toast.setAttribute('aria-live','polite'); document.body.appendChild(toast);
  var tTimer=0;
  function show(name,n){
    var m=''; for(var k=0;k<TOTAL;k++) m+='<span'+(k<n?' class="on"':'')+'></span>';
    toast.innerHTML='<i aria-hidden="true"></i><span><small>ACHIEVEMENT UNLOCKED · '+n+'/'+TOTAL+'</small><b>'+name+'</b><span class="oa-meter" aria-hidden="true">'+m+'</span></span>';
    toast.classList.remove('on'); void toast.offsetWidth; toast.classList.add('on');
    clearTimeout(tTimer); tTimer=setTimeout(function(){toast.classList.remove('on');},3400);
    try{ dispatchEvent(new CustomEvent('oa:unlock',{detail:{name:name,n:n,total:TOTAL}})); }catch(e){}   // CAPRI pops up beside it (capri.js)
  }
  // tiny found counter in the footer: says there's something to find, not what or where
  var counter=null, foot=document.querySelector('footer p:last-child');
  if(foot){ counter=document.createElement('span'); counter.className='oa-found'; foot.appendChild(document.createTextNode(' / ')); foot.appendChild(counter); }
  // only secrets that exist today count, so an old save can never push the number past what is built
  function found(){ var g=load(), n=0; for(var k in LIST) if(g[k]) n++; return n; }
  function count(){ if(!counter) return; var n=found(); counter.textContent='\u25C7 '+n+'/'+TOTAL+' FOUND'; counter.classList.toggle('all',n>=TOTAL-1); }
  count();
  function unlock(id){
    if(!LIST[id]) return; var got=load(); if(got[id]) return; got[id]=1; save(got);
    show(LIST[id],found()); count();
    if(counter){ counter.classList.remove('tick'); void counter.offsetWidth; counter.classList.add('tick'); }
  }
  window.OAunlock=unlock;
  // an achievement earned right before leaving the page (the subway ride) shows on arrival
  try{var pend=sessionStorage.getItem('oa-pending'); if(pend){sessionStorage.removeItem('oa-pending'); setTimeout(function(){unlock(pend);},700);}}catch(e){}


  // little sounds for the eggs, made live with Web Audio (no files). Only ever after a click.
  var SFX={
    ctx:function(ac){ if(ac) return ac; var AC=window.AudioContext||window.webkitAudioContext; if(!AC) return null; SFX._ac=SFX._ac||new AC(); if(SFX._ac.state==='suspended') SFX._ac.resume(); return SFX._ac; },
    meow:function(ac){ ac=SFX.ctx(ac); if(!ac) return; var t=ac.currentTime+.01, out=ac.createGain(); out.gain.value=1.8; out.connect(ac.destination);
      var p=1+(Math.random()-.5)*.16, o=ac.createOscillator(), o2=ac.createOscillator(), g=ac.createGain(), mix=ac.createGain(), m2=ac.createGain(); m2.gain.value=.35; o.type='triangle'; o2.type='sawtooth';
      [o,o2].forEach(function(x,i){ var m=i?1.003:1; x.frequency.setValueAtTime(880*p*m,t); x.frequency.linearRampToValueAtTime(1250*p*m,t+.13); x.frequency.linearRampToValueAtTime(1150*p*m,t+.24); x.frequency.exponentialRampToValueAtTime(760*p*m,t+.5); if(i) x.connect(m2).connect(mix); else x.connect(mix); });
      var vib=ac.createOscillator(), vd=ac.createGain(); vib.frequency.value=6; vd.gain.value=18; vib.connect(vd); vd.connect(o.frequency); vd.connect(o2.frequency);
      // mouth: "mi" (bright) opening to "ow" (darker)
      var f1=ac.createBiquadFilter(), f2=ac.createBiquadFilter(), fg2=ac.createGain(); f1.type=f2.type='bandpass'; f1.Q.value=f2.Q.value=5;
      f1.frequency.setValueAtTime(1300,t); f1.frequency.linearRampToValueAtTime(1800,t+.15); f1.frequency.linearRampToValueAtTime(1250,t+.5);
      f2.frequency.setValueAtTime(3800,t); f2.frequency.linearRampToValueAtTime(3000,t+.25); f2.frequency.linearRampToValueAtTime(2300,t+.5); fg2.gain.value=.6;
      g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.9,t+.06); g.gain.setValueAtTime(.9,t+.26); g.gain.exponentialRampToValueAtTime(.0001,t+.52);
      mix.connect(f1).connect(g); mix.connect(f2).connect(fg2).connect(g); g.connect(out);
      [o,o2,vib].forEach(function(x){x.start(t); x.stop(t+.7);}); },
    squeak:function(ac){ ac=SFX.ctx(ac); if(!ac) return; var t=ac.currentTime+.01, out=ac.createGain(); out.gain.value=.9; out.connect(ac.destination);
      // two or three quick high chirps that bend up then down, like a rat
      var n=2+(Math.random()<.5?1:0), p=1+(Math.random()-.5)*.12;
      for(var k=0;k<n;k++){ var a=t+k*.11, o=ac.createOscillator(), g=ac.createGain(), bp=ac.createBiquadFilter(); o.type='triangle';
        var f=(k===n-1?3300:2900)*p; o.frequency.setValueAtTime(f*.8,a); o.frequency.exponentialRampToValueAtTime(f*1.25,a+.03); o.frequency.exponentialRampToValueAtTime(f*.85,a+.08);
        bp.type='bandpass'; bp.frequency.value=f; bp.Q.value=1.2;
        g.gain.setValueAtTime(.0001,a); g.gain.exponentialRampToValueAtTime(.5,a+.008); g.gain.exponentialRampToValueAtTime(.0001,a+.09);
        o.connect(bp).connect(g).connect(out); o.start(a); o.stop(a+.1); } },
    cart:function(ac){ ac=SFX.ctx(ac); if(!ac) return; var t=ac.currentTime+.01, out=ac.createGain(); out.gain.value=1.1; out.connect(ac.destination);
      // sizzle on the flat-top grill
      var n=Math.ceil(ac.sampleRate*.7), b=ac.createBuffer(1,n,ac.sampleRate), d=b.getChannelData(0);
      for(var i=0;i<n;i++){ d[i]=(Math.random()*2-1)*(Math.random()<.08?1:.25); }
      var src=ac.createBufferSource(), hp=ac.createBiquadFilter(), sg=ac.createGain(); src.buffer=b; hp.type='highpass'; hp.frequency.value=3200;
      sg.gain.setValueAtTime(.0001,t); sg.gain.exponentialRampToValueAtTime(.22,t+.03); sg.gain.setValueAtTime(.22,t+.35); sg.gain.exponentialRampToValueAtTime(.0001,t+.7);
      src.connect(hp).connect(sg).connect(out); src.start(t); src.stop(t+.7);
      // +1 HP: a quick 8-bit pickup jingle
      [659,784,988,1319].forEach(function(f,k){ var o=ac.createOscillator(), g=ac.createGain(), a=t+.12+k*.07; o.type='square'; o.frequency.value=f;
        g.gain.setValueAtTime(.0001,a); g.gain.exponentialRampToValueAtTime(.22,a+.008); g.gain.exponentialRampToValueAtTime(.0001,a+(k===3?.28:.08)); o.connect(g).connect(out); o.start(a); o.stop(a+.3); }); },
    power:function(ac){ ac=SFX.ctx(ac); if(!ac) return; var t=ac.currentTime+.01, out=ac.createGain(); out.gain.value=.5; out.connect(ac.destination);
      [392,523,659,784,1047,1319,1568].forEach(function(f,k){ var o=ac.createOscillator(), g=ac.createGain(), a=t+k*.05; o.type='square'; o.frequency.value=f;
        g.gain.setValueAtTime(.0001,a); g.gain.exponentialRampToValueAtTime(.18,a+.006); g.gain.exponentialRampToValueAtTime(.0001,a+(k===6?.35:.06)); o.connect(g).connect(out); o.start(a); o.stop(a+.4); }); },
    // shared helpers for the newer sounds
    _out:function(ac,v){ var o=ac.createGain(); o.gain.value=v; o.connect(ac.destination); return o; },
    _tone:function(ac,out,type,f,a,dur,vol,f2){ var o=ac.createOscillator(), g=ac.createGain(); o.type=type; o.frequency.setValueAtTime(f,a); if(f2) o.frequency.exponentialRampToValueAtTime(f2,a+dur);
      g.gain.setValueAtTime(.0001,a); g.gain.exponentialRampToValueAtTime(vol,a+.008); g.gain.exponentialRampToValueAtTime(.0001,a+dur); o.connect(g).connect(out); o.start(a); o.stop(a+dur+.02); },
    _noise:function(ac,out,a,dur,vol,type,f,q){ var n=Math.ceil(ac.sampleRate*dur), b=ac.createBuffer(1,n,ac.sampleRate), d=b.getChannelData(0); for(var i=0;i<n;i++) d[i]=Math.random()*2-1;
      var s=ac.createBufferSource(), fl=ac.createBiquadFilter(), g=ac.createGain(); s.buffer=b; fl.type=type||'highpass'; fl.frequency.value=f||1000; if(q) fl.Q.value=q;
      g.gain.setValueAtTime(.0001,a); g.gain.exponentialRampToValueAtTime(vol,a+.005); g.gain.exponentialRampToValueAtTime(.0001,a+dur); s.connect(fl).connect(g).connect(out); s.start(a); s.stop(a+dur); },
    // boombox beat for the Showtime flips
    show:function(ac){ ac=SFX.ctx(ac); if(!ac) return; var t=ac.currentTime+.01, o=SFX._out(ac,.8), b=.22;
      for(var i=0;i<8;i++){ var a=t+i*b; if(i%4===0||i===6) SFX._tone(ac,o,'sine',150,a,.22,.9,45); if(i%4===2) SFX._noise(ac,o,a,.16,.45,'bandpass',1800,.8); SFX._noise(ac,o,a+b/2,.04,.12,'highpass',7000); }
      SFX._tone(ac,o,'sawtooth',660,t+1.3,.35,.08,1320); },
    // crowd groan for the delayed train
    groan:function(ac){ ac=SFX.ctx(ac); if(!ac) return; var t=ac.currentTime+.01, out=SFX._out(ac,.9);
      [[150,0],[118,.05],[178,.09],[132,.14],[100,.03]].forEach(function(v){ var o=ac.createOscillator(), g=ac.createGain(), f=ac.createBiquadFilter(), a=t+v[1]; o.type='sawtooth';
        o.frequency.setValueAtTime(v[0]*1.12,a); o.frequency.exponentialRampToValueAtTime(v[0]*.78,a+.9); f.type='bandpass'; f.frequency.value=620; f.Q.value=2.5;
        g.gain.setValueAtTime(.0001,a); g.gain.exponentialRampToValueAtTime(.14,a+.12); g.gain.exponentialRampToValueAtTime(.0001,a+1); o.connect(f).connect(g).connect(out); o.start(a); o.stop(a+1.05); });
      SFX._tone(ac,out,'sine',880,t,.25,.12); SFX._tone(ac,out,'sine',698,t+.22,.4,.12); },   // station chime before the groan
    bagel:function(ac){ ac=SFX.ctx(ac); if(!ac) return; var t=ac.currentTime+.01, o=SFX._out(ac,.7);
      SFX._noise(ac,o,t,.18,.25,'bandpass',600,1.5);                                                   // lid rattle
      [0,.12].forEach(function(d,k){ SFX._tone(ac,o,'triangle',2100+k*300,t+.2+d,.09,.35,2700+k*300); }); },
    morse:function(ac){ ac=SFX.ctx(ac); if(!ac) return; var t=ac.currentTime+.01, o=SFX._out(ac,.6);
      SFX._noise(ac,o,t,.7,.25,'bandpass',2200,.6);
      (OA.MORSE||[]).forEach(function(m){ SFX._tone(ac,o,'sine',700,t+m[0],m[1],.35); }); },
    horn:function(ac){ ac=SFX.ctx(ac); if(!ac) return; var t=ac.currentTime+.01, o=SFX._out(ac,.5);
      [[0,.32],[.42,.55]].forEach(function(h){ [311,370,466].forEach(function(f){ var x=ac.createOscillator(), g=ac.createGain(), lp=ac.createBiquadFilter(); x.type='sawtooth'; x.frequency.value=f; lp.type='lowpass'; lp.frequency.value=1400;
        g.gain.setValueAtTime(.0001,t+h[0]); g.gain.exponentialRampToValueAtTime(.12,t+h[0]+.03); g.gain.setValueAtTime(.12,t+h[0]+h[1]-.06); g.gain.exponentialRampToValueAtTime(.0001,t+h[0]+h[1]); x.connect(lp).connect(g).connect(o); x.start(t+h[0]); x.stop(t+h[0]+h[1]+.02); }); }); },
    chime:function(ac){ ac=SFX.ctx(ac); if(!ac) return; var t=ac.currentTime+.01, o=SFX._out(ac,.55);
      [659,523,587,392].forEach(function(f,i){ var a=t+i*.45; [1,2.76,5.4].forEach(function(m,k){ SFX._tone(ac,o,'sine',f*m,a,k?.6:1.4,k?.08/k:.32); }); }); },
    steps:function(ac){ ac=SFX.ctx(ac); if(!ac) return; var t=ac.currentTime+.01, o=SFX._out(ac,.5);
      for(var i=0;i<6;i++) SFX._noise(ac,o,t+i*.28,.07,.3*(1-i*.13),'lowpass',500); },
    gg:function(ac){ ac=SFX.ctx(ac); if(!ac) return; var t=ac.currentTime+.01, o=SFX._out(ac,.5);
      [[523,0,.1],[659,.1,.1],[784,.2,.1],[1047,.32,.5]].forEach(function(n){ SFX._tone(ac,o,'square',n[0],t+n[1],n[2],.16); SFX._tone(ac,o,'triangle',n[0]/2,t+n[1],n[2],.2); }); },
    pops:function(ac){ ac=SFX.ctx(ac); if(!ac) return; var t=ac.currentTime+.01, o=SFX._out(ac,.6);
      [0,.12,.24,.36,.48].forEach(function(d,i){ SFX._tone(ac,o,'sine',500+i*120,t+d,.07,.4,1400+i*200); }); }
  };
  window.OAsfx=SFX;

  // the code: up up down down left right left right B A anywhere flips the site into glitch mode for 10 seconds
  (function(){
    var scr=0, SEQ=['arrowup','arrowup','arrowdown','arrowdown','arrowleft','arrowright','arrowleft','arrowright','b','a'], i=0, timer=0;
    addEventListener('keydown',function(e){
      if(e.target&&/input|textarea|select/i.test(e.target.tagName)) return;
      var k=(e.key||'').toLowerCase(); i=(k===SEQ[i])?i+1:(k===SEQ[0]?1:0);
      if(i<SEQ.length) return; i=0;
      var root=document.documentElement, old=document.querySelector('.oa-glitch-fx'); if(old) old.remove();
      var fx=document.createElement('div'); fx.className='oa-glitch-fx jolt'; fx.setAttribute('aria-hidden','true'); document.body.appendChild(fx); root.classList.add('oa-glitch');
      try{SFX.power();}catch(err){} unlock('code');
      // scramble the hero's EXPECTED. in short bursts (only the split-color copies change, the real text stays readable for screen readers)
      var word=document.querySelector('.hero h1 span'), WORD='EXPECTED.', G='#%&$@!?/\\<>01▓▒░¥Ξ', tick=0;
      clearInterval(scr);
      if(word){ word.setAttribute('data-g',WORD);
        scr=setInterval(function(){ tick++; var burst=(tick%22)<6;
          word.setAttribute('data-g', burst? WORD.split('').map(function(ch){return Math.random()<.45?G[Math.floor(Math.random()*G.length)]:ch;}).join('') : WORD); },70); }
      clearTimeout(timer); timer=setTimeout(function(){ root.classList.remove('oa-glitch'); fx.remove(); clearInterval(scr); if(word) word.removeAttribute('data-g'); },10000);
    });
  })();

  // hotspot buttons that follow a moving thing drawn on a scene canvas
  function hotspot(cv,boxKey,label,onHit){
    var host=cv.parentNode; if(host.classList.contains('ht-slot')) host=host.parentNode;   // slots sit under the page content, so the button goes one level up
    var b=document.createElement('button'); b.type='button'; b.className='oa-hot'; b.setAttribute('aria-label',label); b.innerHTML='<span class="uv" aria-hidden="true"></span>';
    host.appendChild(b);
    function place(){
      var box=OA[boxKey]; if(!box){requestAnimationFrame(place);return;}
      var cr=cv.getBoundingClientRect(), hr=host.getBoundingClientRect();
      var off=!cr.width||box[0]<0; b.style.display=off?'none':''; if(off){requestAnimationFrame(place);return;}
      b.style.left=(cr.left-hr.left+box[0]*cr.width)+'px'; b.style.top=(cr.top-hr.top+box[1]*cr.height)+'px';
      b.style.width=Math.max(44,box[2]*cr.width)+'px'; b.style.height=Math.max(44,box[3]*cr.height)+'px';
      requestAnimationFrame(place);
    }
    requestAnimationFrame(place);
    b.addEventListener('click',function(e){e.stopPropagation(); onHit(b,cv,host);});
    return b;
  }
  function floatText(host,b,text,kind){
    // lives on <body>, not inside the faded scene, so it pops at full contrast
    var f=document.createElement('span'); f.className='oa-float'+(kind?' oa-float--'+kind:''); f.textContent=text; f.setAttribute('aria-hidden','true');
    var r=b.getBoundingClientRect(), br=document.body.getBoundingClientRect();   // body is position:relative
    f.style.left=(r.left-br.left+document.body.scrollLeft+r.width/2)+'px'; f.style.top=(r.top-br.top+document.body.scrollTop-8)+'px';
    document.body.appendChild(f); setTimeout(function(){f.remove();},1300);
  }

  // one-shot scene egg: starts the scene animation (OA[key] = now), plays its sound, pops a label, unlocks the achievement
  function egg(cv,boxKey,label,key,cool,snd,text,kind){
    return hotspot(cv,boxKey,label,function(b,c,host){
      if(performance.now()-(OA[key]||0)<cool*1000) return; OA[key]=performance.now();
      try{ SFX[snd](); }catch(e){} if(text) floatText(host,b,text,kind); unlock(key);
    });
  }

  var street=document.querySelector('canvas[data-scene="street"]');
  if(street){
    var pets=0;
    var catBtn=hotspot(street,'catBox','Pet the bodega cat',function(b,cv,host){OA.cat=performance.now(); floatText(host,b,'\u2665','heart'); try{SFX.meow();}catch(e){} pets++; if(pets===1) unlock('cat');});
    // one-time hint: if the street is on screen and nobody moves for 8s, the star over the cat sparks once like a dying neon sign
    (function(){
      var done=false; try{done=!!sessionStorage.getItem('oa-twinkle')||!!load().cat;}catch(e){}
      if(done||reduce) return;
      var seen=false, idle=0;
      function arm(){ clearTimeout(idle); if(!done&&seen) idle=setTimeout(fire,8000); }
      function fire(){ done=true; try{sessionStorage.setItem('oa-twinkle','1');}catch(e){} catBtn.classList.add('oa-twinkle'); setTimeout(function(){catBtn.classList.remove('oa-twinkle');},1600); stop(); }
      function stop(){ clearTimeout(idle); ['pointermove','scroll','keydown','pointerdown'].forEach(function(e){removeEventListener(e,arm);}); io.disconnect(); }
      var io=new IntersectionObserver(function(en){ seen=en[0].isIntersecting; arm(); },{threshold:.6});
      io.observe(street);
      ['pointermove','scroll','keydown','pointerdown'].forEach(function(e){addEventListener(e,arm,{passive:true});});
    })();
    hotspot(street,'cartBox','Get food from the halal cart',function(b,cv,host){floatText(host,b,'+1 HP'); try{SFX.cart();}catch(e){} unlock('cart');});
  }
  // ---- RIN: Kevin's game, hidden on the TV in the bodega window and as a ghost stop on the line map ----
  var GAME_URL='/play/rin-64def5/';   // where the web build of RIN lives on the site
  function playRin(){
    unlock('rin'); try{SFX.power();}catch(e){}
    if(reduce){ location.href=GAME_URL; return; }
    // boot screen, then the game
    var boot=document.createElement('div'); boot.className='oa-boot'; boot.setAttribute('role','status');
    boot.innerHTML='<div class="oa-boot-in"><b data-g="RIN">RIN</b><span>A GAME BY KEVIN CORNEJO · OFF/AXIS CREATIVE</span><i><u></u></i><em>LOADING SECTOR 1</em></div>';
    document.body.appendChild(boot); setTimeout(function(){ location.href=GAME_URL; },1300);
  }
  window.OAplayRin=playRin;
  var tvBtn=document.querySelector('.ht-tv'); if(tvBtn) tvBtn.addEventListener('click',playRin);
  // ---- Netrun Deck: Kevin's cyberpunk D&D companion app, hidden as a d20 dropped on the subway platform ----
  var DECK_URL='/deck/demo';   // where Netrun Deck lives on the site
  var die=document.querySelector('.ht-d20');
  if(die) die.addEventListener('click',function(){
    if(die.classList.contains('rolling')) return;
    unlock('nat20');
    try{ var ac=SFX.ctx(); if(ac){ var t0=ac.currentTime;   // dice clatter: a few short clicks that slow down
      [0,.07,.15,.26,.4].forEach(function(d,i){ var o=ac.createOscillator(), g=ac.createGain(); o.type='square'; o.frequency.value=900-i*90; g.gain.setValueAtTime(.12,t0+d); g.gain.exponentialRampToValueAtTime(.0001,t0+d+.04); o.connect(g).connect(ac.destination); o.start(t0+d); o.stop(t0+d+.05); }); } }catch(e){}
    if(reduce){ location.href=DECK_URL; return; }
    die.classList.add('rolling');
    setTimeout(function(){ floatText(die.parentNode,die,'NAT 20!'); try{SFX.power();}catch(e){}
      var boot=document.createElement('div'); boot.className='oa-boot oa-boot--deck'; boot.setAttribute('role','status');
      boot.innerHTML='<div class="oa-boot-in"><b data-g="NETRUN DECK">NETRUN DECK</b><span>JACKING IN · CYBERPUNK D&amp;D COMPANION BY KEVIN CORNEJO</span><i><u></u></i><em>ROLL FOR INITIATIVE</em></div>';
      setTimeout(function(){ document.body.appendChild(boot); setTimeout(function(){ location.href=DECK_URL; },1300); },500);
    },650);
  });

  addEventListener('pageshow',function(e){ if(e.persisted){ var b=document.querySelector('.oa-boot'); if(b) b.remove(); } });   // coming back with the Back button

  var station=document.querySelector('canvas[data-scene="station"]');
  if(station){
    hotspot(station,'ratBox','Feed Pizza Rat',function(b){ if(performance.now()-OA.rat<1400) return; OA.rat=performance.now(); OA.ratBig=true; try{SFX.squeak();}catch(e){} unlock('rat'); });
    egg(station,'trashBox','Look in the trash can','bagel',2.6,'bagel','BAGEL RAT');
  }
  // scenes on other pages
  function scene(name){ return document.querySelector('canvas[data-scene="'+name+'"]'); }
  if(scene('signal')) egg(scene('signal'),'towerBox','Tune the radio tower','morse',2.4,'morse','\u00B7\u00B7\u00B7\u00B7 \u00B7\u00B7  HI');
  if(scene('train')) egg(scene('train'),'trainBox','Wave at the train','xp',1.2,'horn','+XP');

  // ---- live NYC weather: rain, snow or clear (Open-Meteo, no key, no cookies) ----
  // Every page dresses its people for it (umbrellas, beanies; a snowman on the home street).
  // The falling rain or snow itself only plays on the home page.
  (function(){
    var hero=document.querySelector('.hero'), q=new URLSearchParams(location.search).get('weather')||(/^#(rain|snow|clear)$/.test(location.hash)?location.hash.slice(1):null);   // ?weather=rain or #rain to preview
    function code2(k){ if(k>=71&&k<=77||k===85||k===86) return 'snow'; if(k>=51&&k<=67||k>=80&&k<=82||k>=95) return 'rain'; return 'clear'; }
    function start(kind){
      OA.weather=kind; document.documentElement.classList.toggle('oa-rain',kind==='rain'); document.documentElement.classList.toggle('oa-snow',kind==='snow');
      if(kind==='clear'||!hero||reduce) return;
      [hero,document.querySelector('.ht-street')].forEach(function(host){ if(host) weather(host,kind); });
    }
    if(q) start(q);
    else{
      var cached=null; try{cached=JSON.parse(sessionStorage.getItem('oa-wx')||'null');}catch(e){}
      if(cached&&Date.now()-cached.at<30*60*1000) start(cached.kind);
      else fetch('https://api.open-meteo.com/v1/forecast?latitude=40.71&longitude=-74.01&current=weather_code')
        .then(function(r){return r.json();}).then(function(d){var kind=code2(d.current.weather_code);
          try{sessionStorage.setItem('oa-wx',JSON.stringify({kind:kind,at:Date.now()}));}catch(e){} start(kind);})
        .catch(function(){});
    }
  })();
  function weather(host,kind){
    var cv=document.createElement('canvas'); cv.className='oa-weather'; cv.setAttribute('aria-hidden','true'); host.appendChild(cv);
    var ctx=cv.getContext('2d'), W=0,H=0, P=[], vis=true, last=0, DPR=Math.min(devicePixelRatio||1,2);
    function size(){var r=cv.getBoundingClientRect(); W=r.width; H=r.height; cv.width=W*DPR; cv.height=H*DPR;
      var n=Math.round(W*H/(kind==='snow'?5200:3600)); P=[]; for(var i=0;i<n;i++) P.push([Math.random()*W,Math.random()*H,.5+Math.random()]);}
    size(); new ResizeObserver(size).observe(cv);
    new IntersectionObserver(function(e){vis=e[0].isIntersecting;}).observe(cv);
    (function loop(now){ requestAnimationFrame(loop); if(!vis||document.hidden||OA.motionOff){ last=now; return; } var dt=Math.min((now-last)/1000,.05); last=now;
      ctx.setTransform(DPR,0,0,DPR,0,0); ctx.clearRect(0,0,W,H);
      P.forEach(function(p){
        if(kind==='snow'){ p[1]+=dt*28*p[2]; p[0]+=Math.sin(now/900+p[2]*9)*dt*10; ctx.fillStyle='rgba(220,230,255,'+(.35+.3*p[2])+')'; ctx.beginPath(); ctx.arc(p[0],p[1],1.2+p[2],0,6.2832); ctx.fill(); }
        else { p[1]+=dt*420*p[2]; p[0]-=dt*60*p[2]; ctx.fillStyle='rgba(95,230,255,'+(.25+.25*p[2])+')'; for(var k=0;k<4;k++){ ctx.beginPath(); ctx.arc(p[0]+k*1.2,p[1]-k*7,1,0,6.2832); ctx.fill(); } }
        if(p[1]>H+20){p[1]=-20;p[0]=Math.random()*W*1.1;} if(p[0]<-20) p[0]=W+10;
      });
    })(0);
  }
})();
// Black light: the cursor glow works like a UV lamp. Easter eggs near it fluoresce, the closer the brighter.
(function(){
  if(!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var R=260, mx=-9999, my=-9999, raf=0;
  function eggs(){return document.querySelectorAll('.oa-hot,.ht-stop');}
  function update(){ raf=0;
    eggs().forEach(function(el){ var r=el.getBoundingClientRect(); if(!r.width) return;
      var cx=r.left+r.width/2, cy=r.top+r.height/2, d=Math.hypot(mx-cx,my-cy);
      var uv=Math.max(0,1-d/R); el.style.setProperty('--uv',(uv*uv).toFixed(3)); });
  }
  addEventListener('pointermove',function(e){mx=e.clientX; my=e.clientY; if(!raf) raf=requestAnimationFrame(update);},{passive:true});
  addEventListener('scroll',function(){if(!raf) raf=requestAnimationFrame(update);},{passive:true});
  document.addEventListener('pointerleave',function(){mx=my=-9999; update();});
})();
