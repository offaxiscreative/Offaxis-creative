// NYC landmark silhouettes for the halftone scenes (original vector drawings, simplified).
// Each draws on any 2D context: x = centre, base = ground y, H = full height incl. spire, col = fill.
(function(){
  function esb(c,x,base,H,col){                       // Empire State Building: setbacks + mast
    c.fillStyle=col;
    c.fillRect(x-.12*H,base-.56*H,.24*H,.56*H);
    c.fillRect(x-.085*H,base-.72*H,.17*H,.17*H);
    c.fillRect(x-.055*H,base-.81*H,.11*H,.1*H);
    c.fillRect(x-.035*H,base-.87*H,.07*H,.07*H);
    c.fillRect(x-.016*H,base-.96*H,.032*H,.1*H);
    c.fillRect(x-.005*H,base-H,.01*H,.05*H);
  }
  function chrysler(c,x,base,H,col){                  // Chrysler Building: shaft, stacked arches, needle spire
    c.fillStyle=col;
    c.fillRect(x-.085*H,base-.68*H,.17*H,.68*H);
    for(var k=0;k<5;k++){var wk=.17*H*(1-k*.16), yk=base-.68*H-k*.045*H;
      c.beginPath(); c.ellipse(x,yk,wk/2,.06*H,0,Math.PI,0); c.lineTo(x+wk/2,yk+.01*H); c.lineTo(x-wk/2,yk+.01*H); c.closePath(); c.fill();}
    c.beginPath(); c.moveTo(x-.022*H,base-.9*H); c.lineTo(x,base-H); c.lineTo(x+.022*H,base-.9*H); c.closePath(); c.fill();
  }
  function owtc(c,x,base,H,col){                      // One World Trade Center: podium, tapered tower, spire
    c.fillStyle=col;
    c.fillRect(x-.11*H,base-.1*H,.22*H,.1*H);
    c.beginPath(); c.moveTo(x-.11*H,base-.1*H); c.lineTo(x-.06*H,base-.78*H); c.lineTo(x+.06*H,base-.78*H); c.lineTo(x+.11*H,base-.1*H); c.closePath(); c.fill();
    c.fillRect(x-.04*H,base-.8*H,.08*H,.025*H);
    c.fillRect(x-.006*H,base-H,.012*H,.21*H);
  }
  // Brooklyn Bridge, drawn as lit lines: two towers with twin gothic arches, deck, main cables + suspenders.
  function bridge(c,x1,x2,deck,towerTop,col,lw){
    var tw=(deck-towerTop)*.42; c.strokeStyle=col; c.lineWidth=lw; c.lineJoin='miter';
    [x1,x2].forEach(function(x){
      c.strokeRect(x-tw/2,towerTop,tw,deck-towerTop+lw*4);
      [-.22,.22].forEach(function(o){var ax=x+o*tw, aw=tw*.26, at=towerTop+(deck-towerTop)*.32;
        c.beginPath(); c.moveTo(ax-aw/2,deck); c.lineTo(ax-aw/2,at+aw*.6); c.quadraticCurveTo(ax-aw/2,at,ax,at-aw*.2); c.quadraticCurveTo(ax+aw/2,at,ax+aw/2,at+aw*.6); c.lineTo(ax+aw/2,deck); c.stroke();});
    });
    c.beginPath(); c.moveTo(x1-(x2-x1)*.6,deck); c.lineTo(x2+(x2-x1)*.6,deck); c.stroke();                   // deck
    var sag=deck-(deck-towerTop)*.08;
    c.beginPath(); c.moveTo(x1,towerTop+lw); c.quadraticCurveTo((x1+x2)/2,sag+(sag-towerTop)*.9,x2,towerTop+lw); c.stroke();     // main span cable
    c.beginPath(); c.moveTo(x1,towerTop+lw); c.quadraticCurveTo(x1-(x2-x1)*.25,deck-(deck-towerTop)*.25,x1-(x2-x1)*.6,deck); c.stroke();
    c.beginPath(); c.moveTo(x2,towerTop+lw); c.quadraticCurveTo(x2+(x2-x1)*.25,deck-(deck-towerTop)*.25,x2+(x2-x1)*.6,deck); c.stroke();
    c.lineWidth=Math.max(1,lw*.5);                                                                              // suspenders
    for(var i=1;i<12;i++){var t=i/12, px=x1+(x2-x1)*t, cy=(1-t)*(1-t)*(towerTop+lw)+2*(1-t)*t*(sag+(sag-towerTop)*.9)+t*t*(towerTop+lw);
      c.beginPath(); c.moveTo(px,cy); c.lineTo(px,deck); c.stroke();}
  }
  // day / night in New York: sunrise and sunset worked out from the date (standard solar formulas, nothing fetched).
  // ?time=night or ?time=day in the address forces one, for testing.
  function sun(date){ var rad=Math.PI/180, lat=40.71*rad, lw=74.01*rad, d=(date-946728000000)/864e5, J0=.0009,
      n=Math.round(d-J0-lw/(2*Math.PI)), ds=J0+lw/(2*Math.PI)+n, M=rad*(357.5291+.98560028*ds),
      C=rad*(1.9148*Math.sin(M)+.02*Math.sin(2*M)+.0003*Math.sin(3*M)), L=M+C+rad*102.9372+Math.PI,
      dec=Math.asin(Math.sin(L)*Math.sin(rad*23.4397)), eq=.0053*Math.sin(M)-.0069*Math.sin(2*L),
      w=Math.acos((Math.sin(-.833*rad)-Math.sin(lat)*Math.sin(dec))/(Math.cos(lat)*Math.cos(dec))),
      tr=2451545+ds+eq, set=2451545+J0+(w+lw)/(2*Math.PI)+n+eq, rise=tr-(set-tr), ms=function(j){return (j+.5-2440588)*864e5;};
    return {rise:ms(rise),set:ms(set)}; }
  var force=(new URLSearchParams(location.search).get('time')||'').toLowerCase();
  function isNight(){ if(force==='night') return true; if(force==='day') return false; var now=Date.now(), s=sun(now); return now<s.rise||now>s.set; }
  window.NYC={esb:esb,chrysler:chrysler,owtc:owtc,bridge:bridge,isNight:isNight,sun:sun};
  // let the scenes know when the sun sets or rises while the page is open
  var was=isNight(); document.documentElement.classList.toggle('oa-night',was);
  setInterval(function(){ var n=isNight(); if(n!==was){ was=n; document.documentElement.classList.toggle('oa-night',n); dispatchEvent(new Event('oa-daynight')); } },60000);
})();
