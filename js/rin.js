/* RIN case study: boss carousel. The track scrolls natively (swipe, trackpad, arrow keys);
   this only keeps the tabs, counter and arrows in step and plays the clip on the slide in view. */
(function(){
  var box=document.querySelector('[data-carousel]'); if(!box) return;
  var track=box.querySelector('.rin-track'), slides=[].slice.call(track.children),
      tabs=[].slice.call(box.querySelectorAll('.rin-tab')), arrows=[].slice.call(box.querySelectorAll('.rin-arrow')),
      count=box.querySelector('.rin-count'), cur=0,
      still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function pad(n){ return (n<10?'0':'')+n; }
  function go(i,smooth){ i=Math.max(0,Math.min(slides.length-1,i)); track.scrollTo({left:slides[i].offsetLeft-track.offsetLeft,behavior:(smooth&&!still)?'smooth':'auto'}); }
  function show(i){
    if(i===cur&&show.done) return; cur=i; show.done=true;
    tabs.forEach(function(t,k){ if(k===i) t.setAttribute('aria-current','true'); else t.removeAttribute('aria-current'); });
    count.textContent=pad(i+1)+' / '+pad(slides.length);
    arrows[0].disabled=i===0; arrows[1].disabled=i===slides.length-1;
    slides.forEach(function(s,k){ var v=s.querySelector('video'); if(!v) return;
      if(k===i&&!still&&box._vis){ var p=v.play(); if(p&&p.catch) p.catch(function(){}); } else v.pause(); });
  }
  tabs.forEach(function(t,k){ t.addEventListener('click',function(){ go(k,true); }); });
  arrows.forEach(function(a){ a.addEventListener('click',function(){ go(cur+ +a.dataset.dir,true); }); });
  track.addEventListener('keydown',function(e){ if(e.key==='ArrowRight'){ e.preventDefault(); go(cur+1,true); } if(e.key==='ArrowLeft'){ e.preventDefault(); go(cur-1,true); } });
  var tick; track.addEventListener('scroll',function(){ clearTimeout(tick); tick=setTimeout(function(){ var w=slides[0].offsetWidth+20; show(Math.round(track.scrollLeft/w)); },60); },{passive:true});
  // with reduced motion the clips don't autoplay: give them their own controls
  if(still) slides.forEach(function(s){ var v=s.querySelector('video'); v.controls=true; v.loop=false; });
  if('IntersectionObserver' in window){ new IntersectionObserver(function(es){ box._vis=es[0].isIntersecting; show.done=false; show(cur); },{threshold:.35}).observe(box); }
  else { box._vis=true; }
  show(0);
})();
