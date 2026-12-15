/* CAPRI, the OFF/AXIS mascot, hiding around the site.
   Kevin Cornejo · OFF/AXIS. Her art is pre-dithered into the site purple (images/capri/).
   - pops up next to achievement toasts (eggs.js fires "oa:unlock")
   - holds the progress bar on the subway map ride (subway.js calls OAcapriRide)
   - footer status line that follows NYC time
   - pops out from under the big buttons (resume, work, contact, send...)
   - a quick loading screen between pages
   - sits on the fire escape in rain or snow (scenes.js + eggs.js)
   - rarely glitches a headline into "CAPRI WAS HERE."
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


  // ---- hello: on the first page of a visit she glitches in at the bottom left and says hi.
  // she stays about 9s (longer while you hover or tab onto her), click her to send her off.
  // after she leaves, a small CAPRI button stays in the corner so anyone can call her back.
  if(!document.body.classList.contains('capri-404')){
    try{ var seenHi=sessionStorage.getItem('oa-capri-hi'); }catch(e){ seenHi=null; }
    if(location.hash==='#hi') seenHi=null;   // #hi replays the hello (for testing)
    var call=document.createElement('button'); call.type='button'; call.className='capri-call'; call.setAttribute('aria-label','Say hi to CAPRI');
    call.appendChild(pose('tab-icon','','')); document.body.appendChild(call);
    var hi=null, hiT=null;
    var hideHi=function(){ if(!hi) return; var el=hi; hi=null; clearTimeout(hiT); el.classList.add('out'); setTimeout(function(){ el.remove(); },reduce?0:320); call.classList.add('on'); };
    var arm=function(ms){ clearTimeout(hiT); hiT=setTimeout(hideHi,ms); };
    var showHi=function(again){ if(hi) return; call.classList.remove('on');
      hi=document.createElement('div'); hi.className='capri-hi'; hi.setAttribute('role','status'); hi.title='Click to dismiss';
      hi.appendChild(pose(again?'point':'bye','',''));
      var tx=document.createElement('p'); tx.innerHTML=again?'<b>BACK AGAIN!</b>I\'m CAPRI, Kevin\'s agentic AI. Look around, there are secrets in the dots.':'<b>HI, I\'M CAPRI.</b>Kevin\'s agentic AI. Welcome to OFF/AXIS.'; hi.appendChild(tx);
      hi.addEventListener('click',hideHi);
      hi.addEventListener('mouseenter',function(){ clearTimeout(hiT); }); hi.addEventListener('mouseleave',function(){ arm(3000); });
      document.body.appendChild(hi); glitch(hi.firstChild); arm(9000); };
    call.addEventListener('click',function(){ showHi(true); });
    if(!seenHi){ try{ sessionStorage.setItem('oa-capri-hi','1'); }catch(e){} setTimeout(function(){ showHi(false); },900); }
    else call.classList.add('on');
  }
})();
