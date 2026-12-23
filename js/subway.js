// Easter egg: click the footer station sign to open the OFF/AXIS line map. Pick a stop and a train
// rolls through the platform, then you arrive at that page. The real nav stays the main way around.
(function(){
  var sign=document.querySelector('.ht-stop'), band=document.querySelector('.ht-band'); if(!sign||!band) return;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root=document.querySelector('script[src^="/js/"]')?'/':'';
  var STOPS=[['Home','/'],['Work','/work'],['Clothing','/clothing'],['Resume','/resume'],['About','/#about'],['Brand','/brand'],['Contact','/contact']];   // same order as the main nav
  var here=(location.pathname.split('/').pop()||'index').replace(/\.html$/,'');   // works for /work and /work.html
  var current=({'index':'Home','work':'Work','clothing':'Clothing','brand':'Brand','resume':'Resume','contact':'Contact'})[here]||(/bubble|campus|lifeline|mw4|netrun|rin/.test(here)?'Work':'');
  var map=document.createElement('div'); map.className='subway-map'; map.hidden=true; map.setAttribute('role','dialog'); map.setAttribute('aria-label','OFF/AXIS line map');
  map.innerHTML='<p class="subway-title"><span class="bullet">O</span><span class="bullet">A</span> OFF/AXIS LINE · PICK A STOP</p><ol class="subway-line">'+
    STOPS.map(function(s){var on=s[0]===current; return '<li'+(on?' class="here"':'')+'><button type="button" data-href="'+root+s[1]+'"'+(on?' aria-current="page"':'')+'><i aria-hidden="true"></i><span>'+s[0]+'</span>'+(on?'<em>YOU ARE HERE</em>':'')+'</button></li>';}).join('')+
    // SUSTAIN: a stop that isn't on any map. Not in service, but the train goes there anyway (to RIN)
    '<li class="ghost"><button type="button" data-href="'+root+'play/rin-64def5/" data-rin="1" aria-label="SUSTAIN, not in service. Opens RIN, a game by Kevin Cornejo"><i aria-hidden="true"></i><span>SUSTAIN</span><em>NOT IN SERVICE</em></button></li></ol>';
  sign.insertAdjacentElement('afterend',map);
  function open(v){map.hidden=!v; sign.setAttribute('aria-expanded',String(v)); if(v&&window.OAunlock) OAunlock('map'); if(v){var b=map.querySelector('li:not(.here) button'); b&&b.focus();}}
  sign.addEventListener('click',function(e){e.stopPropagation(); open(map.hidden);});
  document.addEventListener('click',function(e){if(!map.hidden&&!map.contains(e.target)) open(false);});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!map.hidden){open(false); sign.focus();}});

  // sound: made live with Web Audio (no files to load). Card swipe, the turnstile beep, then the train.
  function sfx(ac){
    var own=!ac; if(own){ var AC=window.AudioContext||window.webkitAudioContext; if(!AC) return; ac=new AC(); }
    var t0=ac.currentTime+.02, out=ac.createGain(), comp=ac.createDynamicsCompressor(); out.gain.value=.5; out.connect(comp).connect(ac.destination);
    function noise(sec,kind){ var n=Math.ceil(ac.sampleRate*sec), b=ac.createBuffer(1,n,ac.sampleRate), d=b.getChannelData(0), l=0, b0=0,b1=0,b2=0;
      for(var i=0;i<n;i++){ var w=Math.random()*2-1;
        if(kind==='brown'){ l=(l+.02*w)/1.02; d[i]=l*3.5; }
        else if(kind==='pink'){ b0=.99765*b0+w*.099; b1=.963*b1+w*.2965; b2=.57*b2+w*1.0527; d[i]=(b0+b1+b2+w*.1848)*.18; }
        else d[i]=w; }
      var s=ac.createBufferSource(); s.buffer=b; return s; }
    function env(g,a,peak,hold,rel){ g.gain.setValueAtTime(.0001,a); g.gain.exponentialRampToValueAtTime(peak,a+.012); g.gain.setValueAtTime(peak,a+hold); g.gain.exponentialRampToValueAtTime(.0001,a+hold+rel); }
    function filt(type,f,q){ var x=ac.createBiquadFilter(); x.type=type; x.frequency.value=f; if(q) x.Q.value=q; return x; }
    // 1. MetroCard swipe: a quick scratchy slide through the reader
    var sw=noise(.4), bp=filt('bandpass',1800,2.5), sg=ac.createGain();
    bp.frequency.setValueAtTime(1800,t0); bp.frequency.exponentialRampToValueAtTime(5200,t0+.3);
    env(sg,t0,.35,.24,.08); sw.connect(bp).connect(sg).connect(out); sw.start(t0); sw.stop(t0+.4);
    // 2. turnstile "GO" beep
    var bo=ac.createOscillator(), bg=ac.createGain(); bo.type='square'; bo.frequency.value=1250;
    env(bg,t0+.62,.07,.11,.04); bo.connect(filt('lowpass',2600)).connect(bg).connect(out); bo.start(t0+.62); bo.stop(t0+.85);
    // 3. the train pulling in: roar + rattle + motor whine + wheels over rail joints + a little brake squeal
    var T=t0+.8, D=1.25;
    // roar: pink noise through a band that opens up as it gets closer
    var rn=noise(D+.2,'pink'), rf=filt('lowpass',400,.7), rh=filt('highpass',60), rg=ac.createGain();
    rf.frequency.setValueAtTime(400,T); rf.frequency.exponentialRampToValueAtTime(2600,T+.8);
    rg.gain.setValueAtTime(.0001,T); rg.gain.exponentialRampToValueAtTime(1.1,T+.75); rg.gain.setValueAtTime(1.1,T+D-.25); rg.gain.exponentialRampToValueAtTime(.0001,T+D);
    // rattle: chop the roar at ~22Hz so it shakes like cars on rails
    var trem=ac.createGain(), lfo=ac.createOscillator(), ld=ac.createGain(); trem.gain.value=.7; lfo.frequency.value=22; ld.gain.value=.3; lfo.connect(ld).connect(trem.gain); lfo.start(T); lfo.stop(T+D);
    rn.connect(rh).connect(rf).connect(trem).connect(rg).connect(out); rn.start(T); rn.stop(T+D+.2);
    // low body rumble
    var bn=noise(D,'brown'), bgn=ac.createGain(); env(bgn,T+.1,.9,D-.45,.3); bn.connect(filt('lowpass',140)).connect(bgn).connect(out); bn.start(T); bn.stop(T+D);
    // traction motor whine, rising in pitch like a subway car
    [1,2].forEach(function(h){ var m=ac.createOscillator(), mg=ac.createGain(); m.type='sawtooth';
      m.frequency.setValueAtTime(220*h,T); m.frequency.exponentialRampToValueAtTime(620*h,T+D);
      mg.gain.setValueAtTime(.0001,T); mg.gain.exponentialRampToValueAtTime(.05/h,T+.6); mg.gain.setValueAtTime(.05/h,T+D-.25); mg.gain.exponentialRampToValueAtTime(.0001,T+D);
      m.connect(filt('bandpass',900*h,3)).connect(mg).connect(out); m.start(T); m.stop(T+D); });
    // wheels: "ka-chunk ka-chunk" pairs over each rail joint, closer together as it speeds through
    function clack(at,vol){ var k=noise(.09), kg=ac.createGain(), o=ac.createOscillator(), og=ac.createGain();
      env(kg,at,vol,.004,.06); k.connect(filt('bandpass',1400,1.2)).connect(kg).connect(out); k.start(at); k.stop(at+.1);
      o.type='sine'; o.frequency.setValueAtTime(160,at); o.frequency.exponentialRampToValueAtTime(70,at+.08); env(og,at,vol*1.4,.004,.08); o.connect(og).connect(out); o.start(at); o.stop(at+.12); }
    var gap=.26, c=T+.2, i=0; while(c<T+D-.15){ var v=Math.min(.9,.25+(c-T)*.7); clack(c,v); clack(c+.055,v*.85); c+=gap; gap=Math.max(.13,gap*.88); i++; }
    // brake squeal at the end
    var sq=ac.createOscillator(), sqg=ac.createGain(), vib=ac.createOscillator(), vd=ac.createGain(); sq.type='sine'; sq.frequency.value=3100; vib.frequency.value=7; vd.gain.value=40; vib.connect(vd).connect(sq.frequency);
    sqg.gain.setValueAtTime(.0001,T+.75); sqg.gain.exponentialRampToValueAtTime(.035,T+.95); sqg.gain.exponentialRampToValueAtTime(.0001,T+D);
    sq.connect(sqg).connect(out); sq.start(T+.75); sq.stop(T+D); vib.start(T+.75); vib.stop(T+D);
    if(own) setTimeout(function(){ ac.close(); },2400);
  }
  window.OAsubwaySfx=sfx;
  map.addEventListener('click',function(e){
    var b=e.target.closest('button[data-href]'); if(!b) return; e.stopPropagation();
    var href=b.dataset.href; if(b.closest('.here')){open(false); return;}
    if(b.dataset.rin&&window.OAunlock) OAunlock('rin');
    try{ if(!JSON.parse(localStorage.getItem('oa-achievements')||'{}').ride) sessionStorage.setItem('oa-pending','ride'); }catch(err){}
    if(reduce){location.href=href; return;}
    try{ sfx(); }catch(err){}
    map.classList.add('departing'); b.closest('li').classList.add('picked');
    // MetroCard swipe first, then the train
    var swipe=document.createElement('div'); swipe.className='metrocard'; swipe.setAttribute('role','status');
    swipe.innerHTML='<span class="reader" aria-hidden="true"><span class="card">OFF/AXIS</span></span><b>SWIPE CARD…</b>';
    map.appendChild(swipe);
    if(window.OAcapriRide) try{ OAcapriRide(swipe,b.querySelector('span')?b.querySelector('span').textContent:''); }catch(err){}
    setTimeout(function(){ swipe.querySelector('b').textContent='GO · STAND CLEAR'; swipe.classList.add('ok'); },650);
    setTimeout(function(){ band.style.opacity='1'; map.classList.add('riding');
      if(window.OA&&OA.stationArt&&!OA.motionOff) OA.express=performance.now();   // the platform's own train does the ride (scenes.js)
      else { var train=document.createElement('div'); train.className='express'; band.appendChild(train); } },850);
    setTimeout(function(){location.href=href;},1950);
  });
  // coming back with the Back button: the page is restored mid-ride, so put the platform and the map back as they were
  addEventListener('pageshow',function(e){ if(!e.persisted) return;
    [].forEach.call(document.querySelectorAll('.metrocard,.capri-ride,.express'),function(n){ n.remove(); });
    map.classList.remove('departing'); map.classList.remove('riding'); [].forEach.call(map.querySelectorAll('.picked'),function(n){ n.classList.remove('picked'); });
    band.style.opacity=''; if(window.OA) OA.express=0; open(false); });
})();
