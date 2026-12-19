/* OFF/AXIS brand page: the O/A mark as a 3D stick figure that folds into the logo.
   Built from the real mark's outlines. three.js (MIT, in js/vendor) loads only when this
   panel comes near the screen, and drawing stops when it is off screen.
   With reduced motion it shows the logo and the buttons switch poses without the wave. */
(function(){
  var box=document.getElementById('oa3d'); if(!box) return;
  var host=box.querySelector('.oa3d-stage'), me=document.currentScript;
  function boot(){
  // the real mark, straight from the vector file (SVG units, y down)
  var O_OUT=[[16.815, 16.358], [16.774, 16.979], [16.653, 17.59], [16.453, 18.179], [16.178, 18.737], [15.832, 19.255], [15.421, 19.723], [14.954, 20.133], [14.436, 20.479], [13.878, 20.754], [13.289, 20.954], [12.678, 21.075], [12.057, 21.116], [11.437, 21.075], [10.826, 20.954], [10.237, 20.754], [9.679, 20.479], [9.161, 20.133], [8.693, 19.723], [8.283, 19.255], [7.937, 18.737], [7.662, 18.179], [7.462, 17.59], [7.341, 16.979], [7.3, 16.358], [7.341, 15.737], [7.462, 15.127], [7.662, 14.538], [7.937, 13.98], [8.283, 13.462], [8.693, 12.994], [9.161, 12.584], [9.679, 12.238], [10.237, 11.963], [10.826, 11.763], [11.437, 11.642], [12.057, 11.601], [12.678, 11.642], [13.289, 11.763], [13.878, 11.963], [14.436, 12.238], [14.954, 12.584], [15.421, 12.994], [15.832, 13.462], [16.178, 13.98], [16.453, 14.538], [16.653, 15.127], [16.774, 15.737]], O_IN=[[14.908, 16.358], [14.883, 16.73], [14.811, 17.096], [14.691, 17.449], [14.526, 17.784], [14.319, 18.094], [14.073, 18.374], [13.793, 18.62], [13.483, 18.827], [13.148, 18.992], [12.795, 19.112], [12.43, 19.184], [12.057, 19.209], [11.685, 19.184], [11.32, 19.112], [10.967, 18.992], [10.632, 18.827], [10.322, 18.62], [10.042, 18.374], [9.796, 18.094], [9.589, 17.784], [9.424, 17.449], [9.304, 17.096], [9.232, 16.73], [9.207, 16.358], [9.232, 15.986], [9.304, 15.621], [9.424, 15.268], [9.589, 14.933], [9.796, 14.623], [10.042, 14.343], [10.322, 14.097], [10.632, 13.89], [10.967, 13.725], [11.32, 13.605], [11.685, 13.533], [12.057, 13.508], [12.43, 13.533], [12.795, 13.605], [13.148, 13.725], [13.483, 13.89], [13.793, 14.097], [14.073, 14.343], [14.319, 14.623], [14.526, 14.933], [14.691, 15.268], [14.811, 15.621], [14.883, 15.986]], SLASH=[[19.016, 11.475], [21.049, 12.041], [18.534, 21.284], [16.522, 20.739]], LEGS=[[24.046, 8.981], [28.3, 20.718], [26.519, 21.346], [24.046, 14.514], [21.573, 21.346], [19.812, 20.718]];
  var CX=17.8, CY=15.16;                       // centre of the whole mark
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  
  var R=new THREE.WebGLRenderer({antialias:true,alpha:true}); R.setPixelRatio(Math.min(devicePixelRatio||1,2)); R.setClearColor(0x08080a,0); host.appendChild(R.domElement);
  var scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(32,1,0.1,400);
  scene.add(new THREE.HemisphereLight(0xffffff,0x1a1040,0.75));
  var key=new THREE.DirectionalLight(0xffffff,0.95); key.position.set(-14,22,30); scene.add(key);
  var rim=new THREE.PointLight(0x7657ff,1.6,120); rim.position.set(22,6,-14); scene.add(rim);
  var fill=new THREE.PointLight(0x5fe6ff,0.25,120); fill.position.set(-24,-6,18); scene.add(fill);
  function shape(pts,hole){ var s=new THREE.Shape(pts.map(function(p){ return new THREE.Vector2(p[0],-p[1]); }));
    if(hole) s.holes.push(new THREE.Path(hole.map(function(p){ return new THREE.Vector2(p[0],-p[1]); }))); return s; }
  var EX={depth:2.4,bevelEnabled:true,bevelThickness:0.28,bevelSize:0.22,bevelSegments:4,curveSegments:24};
  var white=new THREE.MeshStandardMaterial({color:0xf1f1ef,roughness:0.42,metalness:0.05});
  var purple=new THREE.MeshStandardMaterial({color:0x7657ff,roughness:0.35,metalness:0.1,emissive:0x2a1a6e,emissiveIntensity:0.35});
  function piece(pts,hole,mat){
    var g=new THREE.ExtrudeGeometry(shape(pts,hole),EX); g.computeBoundingBox();
    var c=new THREE.Vector3(); g.boundingBox.getCenter(c); g.translate(-c.x,-c.y,-c.z);
    var m=new THREE.Mesh(g,mat), grp=new THREE.Group(); grp.add(m);
    grp.userData.logo=new THREE.Vector3(c.x-CX,c.y+CY,0); return grp; }
  var head=piece(O_OUT,O_IN,white), arms=piece(SLASH,null,purple), legs=piece(LEGS,null,white);
  var body=new THREE.Group(); body.add(head,arms,legs); scene.add(body);
  // where each part sits when it is a person
  var FIG={ head:{p:new THREE.Vector3(0,9.6,0)}, arms:{p:new THREE.Vector3(0,1.3,0),rz:-1.33}, legs:{p:new THREE.Vector3(0,-7.7,0)} };
  // soft contact shadow under the feet
  var cv=document.createElement('canvas'); cv.width=cv.height=128; var g2=cv.getContext('2d'), gr=g2.createRadialGradient(64,64,4,64,64,62);
  gr.addColorStop(0,'rgba(118,87,255,.55)'); gr.addColorStop(1,'rgba(118,87,255,0)'); g2.fillStyle=gr; g2.fillRect(0,0,128,128);
  var shadow=new THREE.Mesh(new THREE.PlaneGeometry(22,7),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2; shadow.position.set(0,-14.5,0); scene.add(shadow);
  function size(){ var w=host.clientWidth,h=host.clientHeight; R.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix(); }
  addEventListener('resize',size); size();
  function ease(x){ return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2; }   // ease in-out, for things moving on screen
  var mode='auto', k=0, target=0, t0=performance.now(), last=t0;
  var LOOP=9.2;                                                      // 0-3.4 person, then logo until 8.1, then back
  function setMode(m){ mode=m; ['auto','fig','logo'].forEach(function(id){ box.querySelector('[data-mode="'+id+'"]').setAttribute('aria-pressed',String(id===m)); }); if(m==='auto') t0=performance.now(); }
  ['auto','fig','logo'].forEach(function(id){ box.querySelector('[data-mode="'+id+'"]').addEventListener('click',function(){ setMode(id); }); });
  if(still) setMode('logo');
  function lerp(a,b,x){ return a+(b-a)*x; }
  function draw(now){
    var dt=Math.min(.05,(now-last)/1000); last=now; var t=(now-t0)/1000; if(still&&mode!=='auto') t=0;
    if(mode==='auto'){ var u=t%LOOP; target=u<3.4?0:(u<8.1?1:0); } else target=mode==='logo'?1:0;
    k+=Math.sign(target-k)*Math.min(Math.abs(target-k),dt/(still?0.01:1.1));   // 1.1 s to fold or unfold
    var e=ease(k), f=1-e, arc=Math.sin(Math.PI*k);                   // arc: 0 at both ends, 1 mid-flight
    
    var bob=Math.sin(t*2.1)*.35*f, wave=Math.sin(t*6.2)*.13*f*(0.5+0.5*Math.sin(t*1.3));
    // head
    head.position.lerpVectors(FIG.head.p,head.userData.logo,e); head.position.y+=bob*.6; head.position.z=arc*5;
    head.rotation.set(0,arc*1.2,Math.sin(t*1.7)*.08*f);
    // arms: the slash turns from a level bar back to its slant, and rocks when the figure waves
    arms.position.lerpVectors(FIG.arms.p,arms.userData.logo,e); arms.position.y+=bob*.8; arms.position.z=arc*-4;
    arms.rotation.set(0,0,lerp(FIG.arms.rz,0,e)+wave);
    // legs: a small squash on each bob so the figure has weight
    legs.position.lerpVectors(FIG.legs.p,legs.userData.logo,e); legs.position.z=arc*3;
    var sq=1-bob*.03; legs.scale.set(2-sq,sq,1); legs.rotation.set(0,arc*-.9,0);
    body.rotation.y=lerp(-.5+Math.sin(t*.7)*.18,Math.sin(t*.6)*.1,e);
    body.position.y=lerp(2.4,0,e);
    shadow.material.opacity=f; shadow.scale.setScalar(1-bob*.06);
    var a=cam.aspect, dist=a<1?lerp(100,84,e):(a>2?lerp(64,40,e):lerp(66,48,e));
    cam.position.set(0,lerp(1,0,e),dist); cam.lookAt(0,0,0);
    R.render(scene,cam); if(vis) raf=requestAnimationFrame(draw); else raf=0;
  }
  var vis=true, raf=requestAnimationFrame(draw);
  new IntersectionObserver(function(es){ vis=es[0].isIntersecting; if(vis&&!raf){ last=performance.now(); raf=requestAnimationFrame(draw); } }).observe(host);

  }
  function load(){ if(window.THREE) return boot(); var s=document.createElement('script'); s.src=new URL('vendor/three.min.js',me.src).href; s.onload=boot; s.onerror=function(){ box.classList.add('oa3d-off'); }; document.head.appendChild(s); }
  var ok=false; try{ var c=document.createElement('canvas'); ok=!!(window.WebGLRenderingContext&&(c.getContext('webgl')||c.getContext('experimental-webgl'))); }catch(e){}
  if(!ok||!('IntersectionObserver' in window)){ box.classList.add('oa3d-off'); return; }
  var io=new IntersectionObserver(function(es){ if(es[0].isIntersecting){ io.disconnect(); load(); } },{rootMargin:'600px'}); io.observe(box);
})();
