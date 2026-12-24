// Live votes on the clothing pieces. Counts come from /api/votes on this domain (a small Cloudflare Worker).
// One vote per piece per browser: you can switch it or take it back. A random ID is made the first time
// you vote and kept in this browser only. If the counter can't be reached, the row stays out of sight.
(function(){
  var rows=[].slice.call(document.querySelectorAll('.cl-vote')); if(!rows.length||!window.fetch) return;
  var OA=window.OA||{},URL_='/api/votes',KEY='oa-votes',EVERY=5000,SLOW=30000,
      ASK='Upvote it if you’d wear it.',YES='You upvoted this.',NO='You voted no.',
      calm=matchMedia('(prefers-reduced-motion: reduce)'),mem={id:'',v:{}},server=null,seen=0,stamp=0,timer=0,asked=0,fails=0,touched=Date.now(),inView=!window.IntersectionObserver;

  function load(){ try{ var o=JSON.parse(localStorage.getItem(KEY)||'null'); if(o&&typeof o.id==='string'&&o.v) mem=o; }catch(e){} }
  function save(){ try{ localStorage.setItem(KEY,JSON.stringify(mem)); }catch(e){} }
  function makeId(){ var a=crypto.getRandomValues(new Uint8Array(16)); return [].map.call(a,function(b){ return ('0'+b.toString(16)).slice(-2); }).join(''); }
  load();
  window.OAhush=function(){ return rows.some(function(r){ var b=r.getBoundingClientRect(); return b.bottom>0&&b.top<innerHeight; }); };   // CAPRI keeps quiet while the buttons are on screen

  var pieces=rows.map(function(el){
    var p={key:el.dataset.piece,name:el.dataset.name,el:el,say:el.querySelector('.cl-say'),
      btn:{'1':el.querySelector('[data-v="1"]'),'-1':el.querySelector('[data-v="-1"]')},
      sent:mem.v[el.dataset.piece]||0,want:mem.v[el.dataset.piece]||0,busy:false,shown:{},error:''};
    [1,-1].forEach(function(v){ p.btn[v].addEventListener('click',function(){ cast(p,p.want===v?0:v); }); });
    return p;
  });

  // roll only the digits that changed: up when the count grows, down when it drops
  function roll(box,from,to){
    var a=from.toLocaleString('en-US'),b=to.toLocaleString('en-US'),still=calm.matches||OA.motionOff||!box.animate||!inView,dir=to>from?1:-1;
    box.textContent='';
    b.split('').forEach(function(ch,i){
      var old=a.charAt(a.length-b.length+i),s=document.createElement('span'); s.className='cl-d'; s.textContent=ch; box.appendChild(s);
      if(still||old===ch) return;
      s.textContent=''; var n=document.createElement('span'); n.textContent=ch; s.appendChild(n);
      n.animate([{transform:'translateY('+dir*70+'%)',opacity:0},{transform:'none',opacity:1}],{duration:220,easing:'cubic-bezier(.32,.72,0,1)'});
      if(old){ var g=document.createElement('span'); g.className='cl-ghost'; g.textContent=old; s.appendChild(g);
        g.animate([{transform:'none',opacity:1},{transform:'translateY('+dir*-70+'%)',opacity:0}],{duration:160,easing:'cubic-bezier(.55,0,1,.45)',fill:'forwards'}).onfinish=function(){ g.remove(); }; }
    });
  }
  function paint(p){
    var c=server[p.key]||{up:0,down:0},n={'1':c.up,'-1':c.down};
    if(p.want!==p.sent){ if(p.sent) n[p.sent]=Math.max(0,n[p.sent]-1); if(p.want) n[p.want]++; }   // your click shows at once
    [1,-1].forEach(function(v){
      var b=p.btn[v],box=b.querySelector('.cl-n');
      if(p.shown[v]===undefined) box.textContent=n[v].toLocaleString('en-US'); else if(p.shown[v]!==n[v]) roll(box,p.shown[v],n[v]);
      p.shown[v]=n[v];
      b.setAttribute('aria-pressed',p.want===v?'true':'false');
      b.setAttribute('aria-label',(v===1?'Upvote the ':'Downvote the ')+p.name+', '+n[v]+(n[v]===1?' vote':' votes'));
    });
    var t=p.error||(p.want===1?YES:p.want===-1?NO:ASK); if(p.say.textContent!==t) p.say.textContent=t;
    p.el.classList.toggle('cl-err',!!p.error); p.el.classList.add('cl-live');
  }
  function take(counts,at){ if(at<stamp) return; server=counts; pieces.forEach(paint); }

  function cast(p,v){
    touched=Date.now(); p.want=v; p.error=''; paint(p); send(p);
  }
  function send(p){
    if(p.busy||p.want===p.sent) return;
    if(!mem.id) mem.id=makeId();
    var v=p.want,code=0; p.busy=true;
    fetch(URL_,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({piece:p.key,voter:mem.id,v:v})})
      .then(function(r){ code=r.status; if(!r.ok) throw 0; return r.json(); })
      .then(function(c){ p.busy=false; p.sent=v; if(v) mem.v[p.key]=v; else delete mem.v[p.key]; save(); stamp=++seen; take(c,stamp); send(p); })
      .catch(function(){ p.busy=false; p.want=p.sent; p.error=code===429?'Too many votes from here. Try again in an hour.':'That didn’t save. Try again.'; paint(p); });
  }

  // keep it live: ask every few seconds, only while the page is open in front of someone and a piece is on screen
  function poll(){
    clearTimeout(timer); if(document.hidden) return;
    if(server&&!inView){ next(); return; }
    var at=++seen; asked=Date.now();
    fetch(URL_,{cache:'no-store'}).then(function(r){ if(!r.ok) throw 0; return r.json(); })
      .then(function(c){ fails=0; if(c&&c[pieces[0].key]&&!pieces.some(function(p){ return p.busy; })) take(c,at); })
      .catch(function(){ fails++; }).then(next);
  }
  function next(){ clearTimeout(timer); timer=setTimeout(poll,fails>1||Date.now()-touched>600000?SLOW:EVERY); }
  document.addEventListener('visibilitychange',function(){ if(!document.hidden){ touched=Date.now(); poll(); } });
  addEventListener('scroll',function(){ touched=Date.now(); },{passive:true});
  addEventListener('storage',function(e){ if(e.key!==KEY||!server) return; load(); pieces.forEach(function(p){ if(!p.busy) p.sent=p.want=mem.v[p.key]||0; }); poll(); });
  if(window.IntersectionObserver){ var on=new Set(),io=new IntersectionObserver(function(es){ es.forEach(function(e){ on[e.isIntersecting?'add':'delete'](e.target); }); var was=inView; inView=on.size>0; if(inView&&window.OAcapriHush) OAcapriHush(); if(inView&&!was&&server&&Date.now()-asked>600) poll(); }); rows.forEach(function(r){ io.observe(r); }); }
  poll();
})();
