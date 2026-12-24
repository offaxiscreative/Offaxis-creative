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
  // colors for the line: the blocks under a piece change that piece, the bar changes them all. Without JS the black versions show
  var pick=document.querySelector('.cl-colors');
  if(pick){
    var sw=[].slice.call(pick.querySelectorAll('button')),cards=[].slice.call(document.querySelectorAll('.cl-study')),now=pick.querySelector('.cl-colors-now');
    var press=function(set,c){[].forEach.call(set,function(x){x.setAttribute('aria-pressed',x.dataset.c===c?'true':'false')})};
    var dress=function(card,b){
      var im=card.querySelector('img');
      im.src='images/clothing/line/'+im.dataset.d+'-'+b.dataset.c+'-640.webp';im.alt=b.dataset.name+' '+im.dataset.alt;
      press(card.querySelectorAll('.cl-chips button'),b.dataset.c);
    };
    pick.hidden=false;
    sw.forEach(function(b){b.addEventListener('click',function(){press(sw,b.dataset.c);now.textContent=b.dataset.name;cards.forEach(function(k){dress(k,b)})})});
    cards.forEach(function(k){
      var chips=k.querySelector('.cl-chips'); if(!chips) return; chips.hidden=false;
      [].forEach.call(chips.querySelectorAll('button'),function(b){b.addEventListener('click',function(){dress(k,b);press(sw,'');now.textContent='Mixed'})});
    });
  }
  // colors for the line: the blocks under a piece change that piece, the bar changes them all. Without JS the black versions show
  var pick=document.querySelector('.cl-colors');
  if(pick){
    var sw=[].slice.call(pick.querySelectorAll('button')),cards=[].slice.call(document.querySelectorAll('.cl-study')),now=pick.querySelector('.cl-colors-now');
    var press=function(set,c){[].forEach.call(set,function(x){x.setAttribute('aria-pressed',x.dataset.c===c?'true':'false')})};
    var dress=function(card,b){
      var im=card.querySelector('img');
      im.src='images/clothing/line/'+im.dataset.d+'-'+b.dataset.c+'-640.webp';im.alt=b.dataset.name+' '+im.dataset.alt;
      press(card.querySelectorAll('.cl-chips button'),b.dataset.c);
    };
    pick.hidden=false;
    sw.forEach(function(b){b.addEventListener('click',function(){press(sw,b.dataset.c);now.textContent=b.dataset.name;cards.forEach(function(k){dress(k,b)})})});
    cards.forEach(function(k){
      var chips=k.querySelector('.cl-chips'); if(!chips) return; chips.hidden=false;
      [].forEach.call(chips.querySelectorAll('button'),function(b){b.addEventListener('click',function(){dress(k,b);press(sw,'');now.textContent='Mixed'})});
    });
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
