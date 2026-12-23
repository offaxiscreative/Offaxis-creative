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
  var run=document.getElementById('interest'),link=run&&run.querySelector('.cl-ks'),url=run&&(run.dataset.kickstarter||'').trim();
  if(link&&/^https:\/\/(www\.)?kickstarter\.com\//.test(url)){
    link.href=url;link.target='_blank';link.rel='noopener noreferrer';
    link.firstChild.nodeValue='SEE IT ON KICKSTARTER ';
    var sr=document.createElement('span');sr.className='sr-only';sr.textContent='(opens in a new tab)';link.appendChild(sr);
    run.querySelector('.cl-status').textContent='Drop One is raising funds for a small first run on Kickstarter. You can back it there.';
    run.querySelector('.cl-ask').hidden=true;
  }
})();
