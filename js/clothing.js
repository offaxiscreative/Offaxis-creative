// Clothing: front/back buttons on each photo, and the Kickstarter link.
// Without JS each piece shows its first photo and the button opens the contact form.
(function(){
  [].forEach.call(document.querySelectorAll('.cl-views'),function(set){
    var btns=[].slice.call(set.querySelectorAll('button')),pics=[].slice.call(set.closest('.cl-piece').querySelectorAll('.cl-photo img'));
    set.hidden=false;
    btns.forEach(function(b,i){b.addEventListener('click',function(){
      btns.forEach(function(x,n){x.setAttribute('aria-pressed',n===i?'true':'false')});
      pics.forEach(function(p,n){p.classList.toggle('cl-on',n===i)});
    })});
  });
  // the hero moves: the flower opens in short bursts that slow down. It loads after the page, plays only while it is
  // on screen, can be paused, and stays a still picture for reduced motion or data saver.
  var hv=document.querySelector('.cl-print-motion'),ht=document.querySelector('.cl-print-toggle');
  if(hv&&hv.canPlayType&&hv.canPlayType('video/mp4')&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!(navigator.connection&&navigator.connection.saveData)){
    var hWant=true,hSeen=true;
    var hSync=function(){ if(hWant&&hSeen&&!document.hidden){ var p=hv.play(); if(p&&p.catch) p.catch(function(){}); } else hv.pause(); };
    var hStart=function(){ hv.src=innerWidth<=760?hv.dataset.small:hv.dataset.src; hSync(); };
    hv.addEventListener('playing',function(){ hv.classList.add('cl-live'); if(ht) ht.hidden=false; },{once:true});
    if(document.readyState==='complete') hStart(); else addEventListener('load',hStart);
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ hSeen=es[0].isIntersecting; hSync(); }).observe(hv);
    document.addEventListener('visibilitychange',hSync);
    if(ht) ht.addEventListener('click',function(){
      hWant=!hWant; ht.setAttribute('aria-pressed',hWant?'false':'true');
      ht.setAttribute('aria-label',hWant?'Pause the flower animation':'Play the flower animation'); hSync();
    });
  }
  // the line: each card flips front/back and changes color, and opens full screen as the same card moved into a dialog.
  // Without JS every card shows its first photo in black.
  var cards=[].slice.call(document.querySelectorAll('.cl-card'));
  if(cards.length){
    var dlg=document.querySelector('.cl-full'),stage=dlg&&dlg.querySelector('.cl-full-stage'),cur=null,
        CARD='(max-width:760px) 45vw, (max-width:1100px) 30vw, 22vw',FULL='(max-width:900px) 100vw, 64vw';
    cards.forEach(function(card){
      var img=card.querySelector('.cl-photo img'),views=JSON.parse(card.dataset.views),opener=card.querySelector('.cl-open'),
          chipRow=card.querySelector('.cl-chips'),chips=chipRow?[].slice.call(chipRow.querySelectorAll('button')):[],
          sides=[].slice.call(card.querySelectorAll('.cl-views button')),now=card.querySelector('.cl-color-now'),st={c:chips.length?'k':'',v:0};
      var draw=function(){
        var w=views[st.v],b='images/clothing/'+(st.c?'line/'+w.k+'-'+st.c:w.k),nm='';
        chips.forEach(function(x){var on=x.dataset.c===st.c;x.setAttribute('aria-pressed',on?'true':'false');if(on)nm=x.dataset.name});
        sides.forEach(function(x,i){x.setAttribute('aria-pressed',i===st.v?'true':'false')});
        img.srcset=b+'-640.webp 640w, '+b+'-1200.webp 1200w';img.src=b+'-640.webp';img.alt=(nm?nm+' ':'')+w.a;
        if(now)now.textContent=nm;
      };
      chips.forEach(function(x){x.addEventListener('click',function(){st.c=x.dataset.c;draw()})});
      sides.forEach(function(x,i){x.addEventListener('click',function(){st.v=i;draw()})});
      card.clColor=function(c){   // a piece that doesn't come in this color shows its nearest one (same fabric), or stays as it is
        var ok=chips.filter(function(x){return x.dataset.c===c})[0]||chips.filter(function(x){return x.dataset.c.charAt(0)===c.charAt(0)})[0];
        if(ok){st.c=ok.dataset.c;draw()}
      };
      card.clStep=function(d){
        if(!chips.length)return;
        for(var i=0;i<chips.length;i++)if(chips[i].dataset.c===st.c)break;
        st.c=chips[(i+d+chips.length)%chips.length].dataset.c;draw();
      };
      card.clFlip=function(){if(views.length>1){st.v=(st.v+1)%views.length;draw()}};
      card.clTwo=views.length>1;
      opener.addEventListener('click',function(){if(cur===card)card.clFlip();else show(card)});
      if(chipRow)chipRow.hidden=false;
    });
    var all=document.querySelector('.cl-allin');
    if(all){all.hidden=false;[].forEach.call(all.querySelectorAll('button'),function(b){b.addEventListener('click',function(){cards.forEach(function(k){k.clColor(b.dataset.c)})})})}
    var back=function(){   // put the open card back where it lives
      var body=stage&&stage.querySelector('.cl-body'),c=cur;if(!body||!c)return null;
      body.querySelector('img').sizes=CARD;c.appendChild(body);c.style.minHeight='';
      var o=c.querySelector('.cl-open');o.setAttribute('aria-label','Open the '+o.dataset.name+' full screen');cur=null;return c;
    };
    var show=function(card){
      if(!dlg||!dlg.showModal)return;
      back();
      var body=card.querySelector('.cl-body'),o=card.querySelector('.cl-open');
      card.style.minHeight=card.offsetHeight+'px';stage.appendChild(body);body.querySelector('img').sizes=FULL;cur=card;
      o.setAttribute('aria-label',card.clTwo?'Flip the '+o.dataset.name+' over':'The '+o.dataset.name);
      if(!dlg.open){document.documentElement.style.overflow='hidden';dlg.showModal()}
      dlg.scrollTop=0;dlg.querySelector('.cl-x').focus();
    };
    if(dlg){
      var hop=function(d){var i=cards.indexOf(cur);if(i>-1)show(cards[(i+d+cards.length)%cards.length])};
      dlg.querySelector('.cl-x').addEventListener('click',function(){dlg.close()});
      dlg.querySelector('.cl-prev').addEventListener('click',function(){hop(-1)});
      dlg.querySelector('.cl-next').addEventListener('click',function(){hop(1)});
      dlg.addEventListener('close',function(){document.documentElement.style.overflow='';var c=back();if(c)c.querySelector('.cl-open').focus()});
      dlg.addEventListener('keydown',function(e){   // arrows change the color, F flips it over
        if(!cur||e.altKey||e.ctrlKey||e.metaKey)return;
        if(e.key==='ArrowRight'){cur.clStep(1);e.preventDefault()}
        else if(e.key==='ArrowLeft'){cur.clStep(-1);e.preventDefault()}
        else if(e.key==='f'||e.key==='F'){cur.clFlip();e.preventDefault()}
      });
    }
  }
  var run=document.getElementById('interest'),link=run&&run.querySelector('.cl-ks'),url=run&&(run.dataset.kickstarter||'').trim();
  if(link&&/^https:\/\/(www\.)?kickstarter\.com\//.test(url)){
    link.href=url;link.target='_blank';link.rel='noopener noreferrer';
    link.firstChild.nodeValue='SEE IT ON KICKSTARTER ';
    var sr=document.createElement('span');sr.className='sr-only';sr.textContent='(opens in a new tab)';link.appendChild(sr);
    run.querySelector('.cl-status').textContent='Drop One is raising funds for a small first run on Kickstarter. You can back it there.';
    run.querySelector('.cl-ask').hidden=true;
  }
})();
