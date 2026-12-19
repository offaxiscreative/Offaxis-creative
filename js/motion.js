// Pause control for everything that loops (WCAG 2.2.2). Loaded first, in the <head>, so a saved
// "paused" choice applies before anything starts moving. The choice is kept in this browser only.
// Loops check OA.motionOff each frame; CSS loops are paused by html.motion-off (see global.css).
(function(){
  var OA=window.OA=window.OA||{};
  var off=false; try{ off=localStorage.getItem('oa-motion')==='off'; }catch(e){}
  function apply(v,save){
    OA.motionOff=v; document.documentElement.classList.toggle('motion-off',v);
    if(save){ try{ localStorage.setItem('oa-motion',v?'off':'on'); }catch(e){} }
    try{ dispatchEvent(new CustomEvent('oa:motion',{detail:{off:v}})); }catch(e){}
    [].forEach.call(document.querySelectorAll('.motion-toggle'),function(b){
      b.querySelector('b').textContent=v?'PAUSED':'ON'; b.title=v?'Play animations':'Pause animations'; });
  }
  apply(off,false);
  document.addEventListener('DOMContentLoaded',function(){
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;   // nothing loops for these visitors already
    var foot=document.querySelector('footer p:last-child'); if(!foot) return;
    var b=document.createElement('button'); b.type='button'; b.className='motion-toggle';
    b.innerHTML='MOTION: <b>ON</b>';
    b.addEventListener('click',function(){ apply(!OA.motionOff,true); });
    foot.appendChild(document.createTextNode(' / ')); foot.appendChild(b);
    apply(OA.motionOff,false);
  });
})();
