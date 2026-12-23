// Afterimage: stills pick a poster for the live stage; the stage can go full screen.
// Without JS the still links open the live poster page itself.
(function(){
  var picks=[].slice.call(document.querySelectorAll('.ai-pick')),stage=document.querySelector('.ai-stage-live'),
      dlg=document.querySelector('.ai-dialog'),sec=document.getElementById('motion');
  if(!picks.length||!stage)return;
  var at=2,seen=false,calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function paint(){picks.forEach(function(b,i){b.setAttribute('aria-pressed',i===at?'true':'false')});
    var b=picks[at];stage.title=b.dataset.title+', live poster';
    if(seen&&!(dlg&&dlg.open)&&stage.getAttribute('src')!==b.dataset.src)stage.src=b.dataset.src}
  function pick(i){at=(i+picks.length)%picks.length;paint()}
  // load the live poster only when its section is close
  if('IntersectionObserver' in window){new IntersectionObserver(function(es,io){if(es.some(function(e){return e.isIntersecting})){seen=true;paint();io.disconnect()}},{rootMargin:'300px 0px'}).observe(sec)}
  else{seen=true;paint()}
  picks.forEach(function(b,i){b.addEventListener('click',function(){seen=true;pick(i)})});
  [].forEach.call(document.querySelectorAll('.ai-open'),function(a){a.addEventListener('click',function(e){
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();seen=true;pick(+a.dataset.i);
    sec.scrollIntoView({behavior:calm?'auto':'smooth',block:'start'});picks[at].focus({preventScroll:true})})});
  var full=document.querySelector('.ai-full');
  if(!dlg||!dlg.showModal){if(full)full.hidden=true;return}
  var frame=dlg.querySelector('.ai-live'),num=document.getElementById('ai-num'),name=document.getElementById('ai-name');
  function show(){var b=picks[at];num.textContent=b.dataset.n;name.textContent=b.dataset.title;frame.title=b.dataset.title+', live poster';frame.src=b.dataset.src}
  full.addEventListener('click',function(){stage.removeAttribute('src');show();dlg.showModal();document.body.classList.add('dialog-open')});
  dlg.addEventListener('click',function(e){var b=e.target.closest('.ai-btn');if(!b)return;
    if(b.dataset.step){at=(at+ +b.dataset.step+picks.length)%picks.length;show()}else dlg.close()});
  dlg.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){at=(at+(e.key==='ArrowRight'?1:-1)+picks.length)%picks.length;show()}});
  dlg.addEventListener('close',function(){frame.removeAttribute('src');document.body.classList.remove('dialog-open');paint();full.focus()});
})();
