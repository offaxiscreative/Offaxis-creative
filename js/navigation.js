document.addEventListener("DOMContentLoaded", () => {
  const button = document.querySelector(".nav-toggle");
  const nav = document.querySelector("header nav");

  if (!button || !nav) return;

  const setMenu = open => {
    document.body.classList.toggle("nav-open", open);
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  };

  button.addEventListener("click", event => {
    event.stopPropagation();
    setMenu(!document.body.classList.contains("nav-open"));
  });

  nav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => setMenu(false));
  });

  document.addEventListener("click", event => {
    if (!event.target.closest("header")) setMenu(false);
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") setMenu(false);
  });

  window.addEventListener("resize", () => {
    if (innerWidth > 760) setMenu(false);
  });
});
/* ---- nav logo: the O/A mark. On each page load it stands up as a stick figure
   (O head, slash arms, A legs), waves once and folds into the mark, in about 1.3 s.
   The picture is swapped for the same drawing as live shapes, in the same box, so the header never moves.
   With reduced motion the mark just sits there. ---- */
(function(){
  var logo=document.querySelector('header .logo'), img=logo&&logo.querySelector('img.logo-mark');
  if(!img||!img.animate) return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var start=function(){
    var r=img.getBoundingClientRect(); if(!r.height) return;
    var NS='http://www.w3.org/2000/svg', svg=document.createElementNS(NS,'svg');
    svg.setAttribute('viewBox','5.2 6.88 25.2 16.57'); svg.setAttribute('aria-hidden','true'); svg.setAttribute('class','logo-mark');
    svg.style.overflow='visible';
    svg.innerHTML='<g><circle cx="12.06" cy="16.36" r="3.804" fill="none" stroke="#F1F1EF" stroke-width="1.907"/></g>'+
      '<g><polygon points="19.016,11.475 21.049,12.041 18.534,21.284 16.522,20.739" fill="#7657FF"/></g>'+
      '<g><polygon points="24.046,8.981 28.3,20.718 26.519,21.346 24.046,14.514 21.573,21.346 19.812,20.718" fill="#F1F1EF"/></g>';
    img.replaceWith(svg);
    var g=svg.querySelectorAll('g'), O={duration:1300,fill:'both',easing:'linear'}, move='cubic-bezier(.77,0,.175,1)';
    [].forEach.call(g,function(x){ x.style.transformBox='fill-box'; x.style.transformOrigin='center'; });
    var A='translate(-6.72px,-3.78px) rotate(';
    g[0].animate([{transform:'translate(0,-10.86px)',offset:0},{transform:'translate(0,-10.86px)',offset:.55,easing:move},{transform:'none',offset:1}],O);
    g[1].animate([{transform:A+'75.7deg)',offset:0},{transform:A+'62deg)',offset:.15},{transform:A+'85deg)',offset:.3},{transform:A+'66deg)',offset:.44},{transform:A+'75.7deg)',offset:.55,easing:move},{transform:'none',offset:1}],O);
    g[2].animate([{transform:'translate(-11.99px,6.34px)',offset:0},{transform:'translate(-11.99px,6.34px)',offset:.55,easing:move},{transform:'none',offset:1}],O);
    svg.animate([{opacity:0},{opacity:1}],{duration:150,easing:'ease-out'});
  };
  if(img.complete&&img.naturalWidth) start(); else img.addEventListener('load',start,{once:true});
})();
