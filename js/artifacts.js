/* CAPRI's Digital Artifacts: the card viewer and the pack. Kevin Cornejo · OFF/AXIS.
   OAArtifacts.mount(element,{gift,torn,done,change}) puts it anywhere; used by cards.html and by CAPRI's offer (js/cards.js).
   Card images load one at a time from images/artifacts/. The collection is kept in this browser only. */
(function(){
const DIR=new URL('../images/artifacts/',document.currentScript.src).href,ATL=DIR+'capri-poses.png';
const IMGS={};[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 21, 22, 23, 24, 25, 26, 27].forEach(i=>IMGS[i]=[DIR+'obj-'+i+'.webp',DIR+'obj-'+i+'-n.webp']);
const KEY='oa-cards-own',store={read(){try{const o=JSON.parse(localStorage.getItem(KEY)||'{}'),c={};Object.keys(o).forEach(k=>{if(+k>=0&&+k<28&&o[k]>0)c[+k]=o[k]&15});return c}catch(e){return{}}},write(o){try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}};
const MARK=`<div class="af-st" data-a="st"><canvas data-a="cv" class="af-cv" width="625" height="875" role="img"></canvas><canvas data-a="bk" class="af-bk" width="500" height="700" role="img" aria-label="The back of the card: a hole dug through old browser windows, with CAPRI at the bottom" hidden></canvas><div class="af-pack" data-a="pack" role="img" aria-label="A purple foil card pack with CAPRI on the front" hidden><canvas data-a="pkc"></canvas><canvas data-a="pfx"></canvas></div></div><p class="af-ro" data-a="ro" role="status"></p><div class="af-bt"><button type="button" class="button" data-a="pv" aria-label="Previous card">Back</button><button type="button" class="button button-primary" data-a="go">Auto decrypt</button><button type="button" class="button" data-a="nx" aria-label="Next card">Next</button></div><div class="af-bt af-xt"><button type="button" class="button" data-a="fl">See the back</button><button type="button" class="button" data-a="fn"></button><button type="button" class="button" data-a="sn" aria-pressed="false">Sound: off</button><button type="button" class="button" data-a="op">Open a pack</button></div>`;
// ---- the back: she dug straight through the old internet. The windows are named after where this series came from, and a legendary glows brighter. ----
const HOLE=[[9,['index.html','guestbook','webring','my_links','home2_old','under construction']],[17,['free_ringtones','you_won','invoice','do not open','install_me','pop-up 4 of 99']],[21,['history','cache','cookies','last session','~/capri','saved pages']],[24,['null','undefined','no title','null','?','who opened this']],[28,['firewall.log','updates','restore point','safe mode','backup','quarantine']]];
const DIGS=['search','surprised'].map(n=>{const i=new Image();i.src=new URL('../capri-scene/'+n+'.png',DIR).href;return i});
const mixc=(a,b,t)=>{const h=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),p=h(a),q=h(b);return'rgb('+p.map((v,i)=>v+(q[i]-v)*t|0)+')'};
function hole(x,W,H,t,X,Y,card,leg){
  const K='#08080A',P='#7657FF',O='#F1F1EF',NM=HOLE.find(h=>card<h[0])[1],z=t*.16%1,base=Math.floor(t*.16)+100+card,dx=X*-.43*W,dy=Y*-.37*H,u=W/600;x.fillStyle=K;x.fillRect(0,0,W,H);
  for(let i=-3;i<14;i++){const d=i+1-z,q=Math.pow(.815,d),id=i+base,w=W*1.16*q,h=H*1.13*q,dk=Math.max(0,Math.min(1,d/10.5)),bar=Math.max(3,52*u*q),m=26*u*q;
    x.save();x.translate(W/2+dx*(1-q)+((id*53%9)-4)*5*u*q,H/2+dy*(1-q)+((id*29%9)-4)*5*u*q);x.rotate(((id*37%11)-5)*.011*Math.max(-1,Math.min(1,d)));
    if(d<5){x.shadowColor='rgba(0,0,0,.75)';x.shadowBlur=26*u*q}x.fillStyle=mixc([O,P,'#2B1C74'][id%3],K,dk*.86);x.fillRect(-w/2,-h/2,w,h);x.shadowColor='transparent';x.shadowBlur=0;
    x.fillStyle=mixc([P,K,O][id%3],K,dk*.82);x.fillRect(-w/2,-h/2,w,bar);
    if(q>.16){x.fillStyle=x.strokeStyle=mixc(id%3===2?K:O,K,dk*.7);x.font='700 '+bar*.56+'px Arial,sans-serif';x.textBaseline='middle';x.fillText(NM[id%NM.length],-w/2+bar*.5,-h/2+bar*.54,w*.66);const b=bar*.5;x.lineWidth=Math.max(1,3.4*u*q);for(let j=0;j<3;j++)x.strokeRect(w/2-bar*.8-j*b*1.45,-h/2+bar*.25,b,b)}
    x.strokeStyle=K;x.lineWidth=Math.max(1,5*u*q);x.strokeRect(-w/2,-h/2,w,h);x.fillStyle=mixc('#15101f',K,dk);x.fillRect(-w/2+m,-h/2+bar+m*.6,w-m*2,h-bar-m*1.6);x.restore()}
  const cx=W/2+dx*.94,cy=H/2+dy*.94,R=(leg?250+14*Math.sin(t*3):130)*u,g=x.createRadialGradient(cx,cy,4*u,cx,cy,R);g.addColorStop(0,leg?'#ffffff':'#d9cfff');g.addColorStop(leg?.3:.35,leg?'#cfc4ff':P);g.addColorStop(1,'rgba(118,87,255,0)');x.fillStyle=g;x.fillRect(cx-R,cy-R,R*2,R*2);
  const im=DIGS[leg?1:0];if(im.complete&&im.width){const h=(118+Math.sin(t*2)*3)*u,w=h*im.width/im.height;x.drawImage(im,cx-w/2,cy-h/2+Math.sin(t*1.6)*4*u,w,h)}
}
function mount(root,opt){opt=opt||{};root.innerHTML=MARK;let dead=false,vis=true;

const W=750,H=1050,P='#7657FF',K='#08080A',O='#F1F1EF',$=i=>root.querySelector('[data-a="'+i+'"]');
const mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c.getContext('2d',{willReadFrequently:true})};
const a=mk(),b=mk(),m=mk(),e=mk();
let ol=0;const fl=c=>{if(ol){c.lineWidth=10;c.lineJoin='round';c.stroke()}else c.fill()},rr=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r);fl(c)},pl=(c,p)=>{c.beginPath();p.forEach((q,i)=>c[i?'lineTo':'moveTo'](q[0],q[1]));c.closePath();fl(c)},ci=(c,x,y,r)=>{c.beginPath();c.arc(x,y,r,0,7);c.fill()},ln=(c,p,w)=>{c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.beginPath();p.forEach((q,i)=>c[i?'lineTo':'moveTo'](q[0],q[1]));c.stroke()};
const keys=(c,g)=>{for(let i=0;i<3;i++)for(let j=0;j<4;j++)rr(c,-76+i*54+g,92+j*38+g,44-2*g,28-2*g,8)};
const crk=[[14,-160],[2,-110],[26,-62],[8,-20],[34,30],[12,72],[24,130]];
const D=[
{s:'CURSOR',t:'Cursor, flint',f:'under a popup ad',c:'still sharp',q:'It was pointing at something.',
 l:[[0,c=>pl(c,[[-175,-245],[205,78],[78,90],[78,130],[118,130],[118,172],[158,172],[158,242],[84,242],[84,202],[44,202],[44,160],[-6,160],[-6,104],[-122,212]])]]},
{s:'RINGTONE',t:'Phone, flip',f:'a ringtone download site',c:'one missed call',q:'I let it ring.',r:-.3,z:.3,
 l:[[0,c=>pl(c,[[-150,-190],[-60,-268],[60,-250],[118,-150],[120,-20],[176,70],[158,220],[70,286],[-60,282],[-150,220],[-178,90],[-140,-40]])],[14,c=>rr(c,-96,-246,192,228,34)],[14,c=>rr(c,-100,22,200,244,36)],[20,c=>rr(c,-84,-24,168,50,22)],[25,c=>keys(c,1)]],
 e:c=>{rr(c,-70,-212,140,160,14);rr(c,-24,-234,48,8,4);ci(c,0,62,9)},p:c=>{c.fillStyle=P;rr(c,-70,-212,140,160,14);c.fillStyle=K;rr(c,-63,-205,126,146,9)}},
{s:'UNSENT',t:'Message, unsent',f:'an abandoned chat room',c:'still typing',q:'They never hit send.',
 l:[[0,c=>{rr(c,-230,-150,460,270,104);pl(c,[[-190,70],[-226,214],[-60,112]])}]],
 e:c=>{[-122,0,122].forEach(x=>ci(c,x-6,-14,36));ln(c,crk.map(q=>[q[0]+54,q[1]]),11)},p:c=>{c.strokeStyle=K;ln(c,crk.map(q=>[q[0]+54,q[1]]),7);[-122,0,122].forEach(x=>{c.fillStyle=K;ci(c,x-6,-14,33);c.fillStyle=P;ci(c,x-6,-14,15)})}},
{s:'LOW POWER',t:'Battery, 1%',f:'a charger forum, page 40',c:'one percent left',q:'Nobody let it die.',
 l:[[0,c=>{rr(c,-125,-196,250,440,58);rr(c,-58,-250,116,90,22)}]],e:c=>rr(c,-72,-142,144,332,24),p:c=>{c.fillStyle=K;rr(c,-70,-140,140,328,22);c.fillStyle=P;rr(c,-54,156,108,14,4)}},
{s:'UNTITLED',t:'Folder, fossil',z:.42,f:'a desktop, six folders deep',c:'new folder (7)',q:'All of it was called final.',
 l:[[0,c=>pl(c,[[-236,-40],[-206,-196],[-60,-214],[-10,-168],[176,-160],[216,-60],[226,120],[150,206],[-60,222],[-200,178]])],[12,c=>pl(c,[[-190,-188],[-70,-192],[-38,-146],[176,-140],[172,120],[-188,120]])],[19,c=>pl(c,[[-158,-118],[146,-140],[156,80],[-160,80]])],[26,c=>pl(c,[[-166,-84],[160,-100],[158,80],[-168,80]])],[33,c=>pl(c,[[-172,-50],[172,-62],[160,80],[-172,80]])],[46,c=>pl(c,[[-146,-14],[226,-28],[180,172],[-196,178]])]]},
{s:'NOT FOUND',t:'Image, missing',f:'a page with no pictures',c:'failed to load',z:.6,q:'I think it was a beach.',
 l:[[0,c=>pl(c,[[-206,-196],[84,-206],[110,-150],[148,-138],[166,-92],[208,-80],[204,196],[-200,206]])]],
 e:c=>{ln(c,[[74,-140],[-146,-140],[-146,136],[148,136],[148,-40]],15);ln(c,[[-140,124],[-46,-4],[26,78],[70,30],[142,118]],15);c.beginPath();c.arc(62,-56,32,0,7);c.stroke()},dk:.55},
{s:'PASSWORD',t:'Note, slate',z:.45,f:'the side of a monitor',c:'do not share',q:'It was 123456.',
 l:[[0,c=>pl(c,[[-206,-206],[206,-206],[206,40],[40,206],[-206,206]])],[30,c=>{c.beginPath();c.moveTo(206,40);c.quadraticCurveTo(110,34,62,62);c.quadraticCurveTo(74,130,40,206);c.closePath();fl(c)}]],
 e:c=>{for(let i=0;i<6;i++)ci(c,-150+i*60,-20,17)},p:c=>{c.fillStyle=K;for(let i=0;i<6;i++)ci(c,-150+i*60,-20,14)}}];
const sm=(c,p)=>{const n=p.length,h=(u,v)=>[(u[0]+v[0])/2,(u[1]+v[1])/2];c.beginPath();let s=h(p[n-1],p[0]);c.moveTo(s[0],s[1]);p.forEach((q,i)=>{const z=h(q,p[(i+1)%n]);c.quadraticCurveTo(q[0],q[1],z[0],z[1])});c.closePath();fl(c)};
const el=(c,x,y,u,v,a)=>{c.beginPath();c.ellipse(x,y,u,v,a||0,0,7);fl(c)};
const bar=(c,p,w)=>{if(ol)return;c.strokeStyle=c.fillStyle;ln(c,p,w)};
const V={k:1,s:1},Q={k:3,s:2},Z={k:4,s:3};
D.push(
{...V,w:70,s1:1,s:1,S:'INFECTED',t:'Virus, common',f:'an email from a friend',c:'spreading',q:'Do not shake it.',
 l:[[0,c=>{c.beginPath();for(let i=0;i<12;i++){const a0=i*Math.PI/6-.2,a1=a0+Math.PI/12,a2=a0+Math.PI/6,o=i%2?200:258;if(!i)c.moveTo(112*Math.cos(a0-Math.PI/12),112*Math.sin(a0-Math.PI/12));c.quadraticCurveTo(118*Math.cos(a0-.1),118*Math.sin(a0-.1),o*Math.cos(a0),o*Math.sin(a0));c.quadraticCurveTo(118*Math.cos(a0+.1),118*Math.sin(a0+.1),112*Math.cos(a1),112*Math.sin(a1))}c.closePath();fl(c)}]],e:c=>ci(c,0,0,52),p:c=>{c.fillStyle=K;ci(c,0,0,48);c.fillStyle=P;ci(c,0,0,24)}},
{...V,w:48,S:'TROJAN',t:'Horse, gifted',f:'free_screensaver.zip',c:'something inside',q:'It was a present.',
 l:[[0,c=>{sm(c,[[30,-262],[78,-196],[150,-130],[196,-10],[176,150],[60,150],[-110,150],[-104,92],[-28,40],[-26,-2],[-70,-14],[-128,34],[-196,52],[-232,6],[-212,-58],[-146,-130],[-76,-182],[0,-206]]);pl(c,[[-112,110],[178,110],[178,150],[-112,150]])}],[6,c=>rr(c,-138,142,344,46,14)],[2,c=>rr(c,-40,186,148,78,8)]],
 e:c=>{ln(c,[[62,-170],[112,-96],[132,-10],[122,90]],9);ln(c,[[26,-130],[70,-60],[84,20],[76,96]],9);ci(c,-198,-8,10);rr(c,-14,212,32,26,3);rr(c,50,212,32,26,3)},p:c=>{c.fillStyle=K;ci(c,-74,-108,22);rr(c,-12,214,28,22,2);rr(c,52,214,28,22,2);c.fillStyle=P;ci(c,-74,-108,11)}},
{...V,w:46,S:'WORM',t:'Worm, network',f:'every PC in a school',c:'well fed',q:'It waved first.',
 l:[[0,c=>{for(let i=8;i>=0;i--){const x=-206+i*50,y=64*Math.sin(i*.82+.5);ci(c,x,y,i===8?66:42+i%2*6)}}]],
 p:c=>{const y=64*Math.sin(8*.82+.5);c.fillStyle=K;ci(c,180,y-12,17);ci(c,224,y-12,17);c.fillStyle=P;ci(c,180,y-12,8);ci(c,224,y-12,8)}},
{...V,w:18,r:-.12,S:'SAVE ME',t:'Floppy, unlabeled',f:'a drawer in a dead office',c:'1.44 MB of regret',q:'I can fit one photo on it.',
 l:[[0,c=>pl(c,[[-214,-214],[170,-214],[214,-170],[214,214],[-214,214]])],[12,c=>rr(c,-110,-216,200,142,8)],[8,c=>rr(c,-156,4,312,214,12)]],
 e:c=>rr(c,20,-198,46,104,5),p:c=>{c.fillStyle=K;rr(c,22,-196,42,100,4);c.fillStyle=O;rr(c,-140,20,280,182,4);c.fillStyle=K;c.font='bold 40px monospace';c.fillText('final_',-118,86);c.fillText('FINAL(3)',-118,134);c.fillStyle=P;rr(c,-118,158,236,18,2)}},
{...V,k:2,w:12,S:'BURNED',t:'Disc, mixtape',f:'under a car seat',c:'skips on track 7',q:'Track 7 was the good one.',
 l:[[0,c=>{c.beginPath();c.arc(0,0,240,0,7);c.moveTo(38,0);c.arc(0,0,38,0,7,true);c.fill('evenodd')}],[7,c=>{if(ol)return;c.beginPath();c.arc(0,0,92,0,7);c.moveTo(38,0);c.arc(0,0,38,0,7,true);c.fill('evenodd')}]],
 e:c=>{c.lineWidth=5;[104,222].forEach(q=>{c.beginPath();c.arc(0,0,q,0,7);c.stroke()})}},
{...V,w:64,S:'HUNGRY',t:'Pet, virtual',f:'a backpack from 1999',c:'starving, loyal',q:'I fed it. It cried.',
 l:[[0,c=>{sm(c,[[0,-262],[120,-230],[196,-60],[204,110],[110,252],[-110,252],[-204,110],[-196,-60],[-120,-230]])}],[14,c=>rr(c,-112,-128,224,200,34)]],
 e:c=>{rr(c,-92,-108,184,160,16);[-70,0,70].forEach(x=>{c.lineWidth=7;c.beginPath();c.arc(x,142-Math.abs(x)*.2,24,0,7);c.stroke()})},
 p:c=>{c.fillStyle=K;rr(c,-92,-108,184,160,14);c.fillStyle=P;['0011111100','0111111110','1101111011','1101111011','1111111111','1110000111','1101111011','0111111110','0010000100'].forEach((w,j)=>[...w].forEach((b,i)=>{if(+b)c.fillRect(-65+i*13,-86+j*13,12,12)}))}},
{...V,w:16,S:'IMPLANT',t:'Chip, neural',f:'a clinic with no address',c:'still warm',q:'It knew my name.',
 l:[[0,c=>{for(let i=0;i<6;i++){const x=-125+i*50;rr(c,x-13,-236,26,472,8);rr(c,-236,x-13,472,26,8)}}],[14,c=>rr(c,-172,-172,344,344,26)],[26,c=>rr(c,-84,-84,168,168,20)]],
 e:c=>{[[-84,-40,-150,-110],[-84,40,-150,110],[84,-40,150,-110],[84,40,150,110]].forEach(q=>ln(c,[[q[0]*1.15,q[1]],[q[2]*.85,q[1]],[q[2]*.95,q[3]]],8));ci(c,-140,-140,11)},p:c=>{c.fillStyle=K;rr(c,-60,-60,120,120,14);c.fillStyle=P;rr(c,-38,-38,76,76,38);c.fillStyle=K;ci(c,0,0,17)}},
{...V,w:44,S:'UNCLOSED',t:'Tag, unclosed',f:'line 404 of a homepage',c:'breaking everything',q:'I closed it. You are welcome.',
 l:[[0,c=>{bar(c,[[-128,-120],[-222,0],[-128,120]],56);bar(c,[[128,-120],[222,0],[128,120]],56);bar(c,[[44,-160],[-44,160]],52)}]],p:c=>{c.fillStyle=P;rr(c,-60,212,120,26,3)},x:1},
{...Q,S:'CAPRI',t:'CAPRI, online',f:'she found you first',c:'always awake',q:'Careful. That one bites.',l:[],pose:[[0,280],[1,280],[0,280],[1,280],[0,280],[1,500],[2,2400],[3,1000],[4,700],[5,1100],[6,1400],[7,1400],[8,1700],[9,2000]]},
{...Q,S:'REMNANT',t:'Remnant, searching',f:'a search with no results',c:'still looking',q:'I was sure it was here.',l:[],fr:1,pose:[[2,3000],[3,1400]]},
{...Q,S:'REMNANT',t:'Remnant, loading',f:'a page that never opened',c:'stuck at 70%',q:'I got bored and left.',l:[],fr:1,pose:[[10,5000]]},
{...Q,S:'REMNANT',t:'Remnant, goodbye',f:'the last guestbook entry',c:'fading',q:'Sign it before you go.',l:[],fr:1,pose:[[0,420],[1,420],[0,420],[1,420],[0,420],[1,2600]]},
{...Z,w:40,S:'THE NULL',t:'Hand, unsigned',f:'the other side',c:'pressing back',q:'I did not draw this one.',
 l:[[0,c=>{rr(c,-104,-30,208,230,80);bar(c,[[-80,20],[-104,-150]],50);bar(c,[[-26,0],[-34,-212]],52);bar(c,[[30,0],[40,-206]],52);bar(c,[[82,20],[110,-140]],46);bar(c,[[80,130],[186,30]],52);rr(c,-76,150,152,120,30)}]]},
{...Z,w:60,S:'THE NULL',t:'Eye, open',f:'behind the firewall',c:'aware of you',q:'Stop scanning it.',
 l:[[0,c=>{c.beginPath();c.moveTo(-240,0);c.quadraticCurveTo(0,-250,240,0);c.quadraticCurveTo(0,250,-240,0);c.closePath();fl(c)}],[70,c=>ci(c,0,0,84)]],e:c=>ci(c,0,0,34)},
{...Z,w:16,S:'THE NULL',t:'Door, ajar',f:'a port nobody opened',c:'do not close',q:'I locked it. Twice.',
 l:[[0,c=>pl(c,[[-150,-250],[150,-250],[150,250],[-150,250]])],[44,c=>pl(c,[[-112,-214],[70,-176],[70,206],[-112,250]])],[64,c=>ci(c,40,20,17)]]});
const LG={s:4,lg:1};
D.push(
{...LG,k:3,w:34,S:'GUARDIAN',t:'CAPRI, guardian',f:'between you and all of it',c:'0 threats allowed',q:'Not on my network.',pose:[[12,2600],[8,2000],[2,1700],[4,600],[12,2400],[9,1700]],
 l:[[0,c=>{c.beginPath();c.moveTo(0,-272);c.quadraticCurveTo(110,-214,226,-222);c.lineTo(226,0);c.quadraticCurveTo(216,176,0,276);c.quadraticCurveTo(-216,176,-226,0);c.lineTo(-226,-222);c.quadraticCurveTo(-110,-214,0,-272);c.closePath();fl(c)}]],
 e:c=>{c.save();c.scale(.84,.84);c.lineWidth=9;c.beginPath();c.moveTo(0,-272);c.quadraticCurveTo(110,-214,226,-222);c.lineTo(226,0);c.quadraticCurveTo(216,176,0,276);c.quadraticCurveTo(-216,176,-226,0);c.lineTo(-226,-222);c.quadraticCurveTo(-110,-214,0,-272);c.closePath();c.stroke();c.restore()}},
{...LG,k:1,w:44,S:'FIREWALL',t:'Firewall, standing',f:'port 443, still lit',c:'has never blinked',q:'It is warm. I sleep here.',
 l:[[0,c=>{c.beginPath();c.moveTo(14,-280);c.bezierCurveTo(30,-190,120,-150,96,-60);c.bezierCurveTo(130,-80,140,-120,136,-160);c.bezierCurveTo(220,-70,230,60,190,150);c.bezierCurveTo(160,230,80,262,0,262);c.bezierCurveTo(-80,262,-160,230,-190,150);c.bezierCurveTo(-226,50,-190,-50,-130,-110);c.bezierCurveTo(-126,-70,-112,-50,-88,-40);c.bezierCurveTo(-104,-130,-40,-200,14,-280);c.closePath();fl(c)}]],
 e:c=>{[-6,56,118,180].forEach((y,i)=>{ln(c,[[-260,y],[260,y]],9);for(let x=-240+(i%2)*60;x<260;x+=120)ln(c,[[x,y],[x,y+62]],9)})},
 p:c=>{const z=(k,f)=>{c.save();c.translate(0,150);c.scale(k,k);c.fillStyle=f;c.beginPath();c.moveTo(6,-150);c.bezierCurveTo(16,-90,84,-40,70,30);c.bezierCurveTo(56,78,-56,78,-70,30);c.bezierCurveTo(-82,-30,-20,-70,6,-150);c.fill();c.restore()};z(1,K);z(.68,P)}},
{...LG,k:1,w:40,S:'PATCH',t:'Patch, final',f:'version 9.9.9',c:'fixes everything once',q:'Do not waste it.',
 l:[[0,c=>{[.785,-.785].forEach(v=>{c.save();c.rotate(v);rr(c,-82,-268,164,536,80);c.restore()})}],[20,c=>{c.save();c.rotate(.785);rr(c,-84,-84,168,168,30);c.restore()}]],
 e:c=>{[.785,-.785].forEach(v=>{c.save();c.rotate(v);[-1,1].forEach(d=>{for(let i=0;i<3;i++)for(let j=0;j<3;j++)ci(c,-38+i*38,d*(130+j*38),9)});c.restore()})},
 p:c=>{c.fillStyle=K;ci(c,0,0,56);c.strokeStyle=P;ln(c,[[-26,2],[-6,22],[30,-20]],14)}},
{...LG,k:1,w:26,S:'PATIENT 0',t:'Patient zero',f:'the first popup ever opened',c:'contained. For now',q:'It asked me to click OK.',
 l:[[0,c=>{pl(c,[[-200,-130],[-236,-268],[-96,-170]]);pl(c,[[200,-130],[236,-268],[96,-170]]);rr(c,-226,-186,452,400,40);[-150,-50,50,150].forEach(x=>pl(c,[[x-42,200],[x+42,200],[x,272]]))}],[12,c=>rr(c,-200,-104,400,292,24)]],
 e:c=>{[150,106,62].forEach(x=>ci(c,x,-144,14));ln(c,[[-186,-144],[10,-144]],10)},
 p:c=>{c.fillStyle=K;rr(c,-182,-86,364,256,14);c.strokeStyle=P;[-86,86].forEach(x=>{ln(c,[[x-32,-50],[x+32,14]],17);ln(c,[[x+32,-50],[x-32,14]],17)});ln(c,[[-120,84],[-80,124],[-40,84],[0,124],[40,84],[80,124],[120,84]],15)}});
const RAR=['','Common','Uncommon','Rare','Legendary'],FIN=['Standard','Scanned','Quarantined','Zero-day'];let fin=0;
D.splice(0,0,{S:'BUFFERING',t:'Wheel, stone',f:'a video nobody finished',c:'still turning',q:'I waited with it for a while.',l:[]});
D.splice(8,0,{S:'DEAD PIXEL',t:'Pixel, dead',f:'a monitor, lower left',c:'very well protected',q:'I polish the glass on Sundays.',l:[]});
Object.entries(IMGS).forEach(([i,u])=>{D[i].src=u;D[i].l=[];D[i].e=D[i].p=null;D[i].dk=D[i].x=0});
const SER=[['Artifacts',0,9],['Malware',9,8],['Remnants',17,4],['The Null',21,3],['Antivirus',24,4]];D.forEach((o,i)=>{o.S=o.S||o.s;o.s=SER.findIndex(q=>i>=q[1]&&i<q[1]+q[2]);o.k=o.k||0;o.ra=[1,2,3,3,4][o.s];if(o.src&&o.k<3)o.k=5;if(o.src&&o.lg&&o.k<3)o.k=5;o.me=i===0?2:o.k===5&&i>8?1:0;o.no=String(i-SER[o.s][1]+1).padStart(3,'0')+'/'+String(SER[o.s][2]).padStart(3,'0');o.id='KC-'+['DA','MW','RM','NL','AV'][o.s]+'26-'+o.no.slice(0,3)});
const at=(c,o,f)=>{c.save();c.translate(434,400);c.rotate(o.r||0);f(c);c.restore()};
const dist=(o,fn,inv)=>{m.fillStyle='#000';m.fillRect(0,0,W,H);m.fillStyle=m.strokeStyle='#fff';at(m,o,fn);const s=m.getImageData(0,0,W,H).data,d=new Float32Array(W*H);
 for(let i=0;i<d.length;i++)d[i]=s[i*4]>127?99:0;
 for(let y=1;y<800;y++)for(let i=y*W+1,n=y*W+W-1;i<n;i++)if(d[i])d[i]=Math.min(d[i],d[i-1]+1,d[i-W]+1,d[i-W-1]+1.41,d[i-W+1]+1.41);
 for(let y=800;y>0;y--)for(let i=y*W+W-2,n=y*W;i>n;i--)if(d[i])d[i]=Math.min(d[i],d[i+1]+1,d[i+W]+1,d[i+W+1]+1.41,d[i+W-1]+1.41);
 return[d,s]};
const F=(f,s,t,x,y,w)=>{a.fillStyle=f;a.font=s;a.fillText(t,x,y,w||700)},R=(c,f,x,y,w,h)=>{c.fillStyle=f;c.fillRect(x,y,w,h)},dpx=new Uint8Array(W*H*4);
const npx=new Uint8Array(W*H*4);
const blur=(v,q)=>{const o=new Float32Array(W*H),n=2*q+1;for(let y=0;y<800;y++){let c=0,j=y*W;for(let x=0;x<q;x++)c+=v[j+x];for(let x=0;x<W;x++){c+=(x+q<W?v[j+x+q]:0)-(x-q-1>=0?v[j+x-q-1]:0);o[j+x]=c/n}}
 for(let x=100;x<W;x++){let c=0;for(let y=0;y<q;y++)c+=o[y*W+x];for(let y=0;y<800;y++){c+=(y+q<800?o[(y+q)*W+x]:0)-(y-q-1>=0?o[(y-q-1)*W+x]:0);v[y*W+x]=c/n}}};
const rc=mk(),nc=mk();const place=o=>{(o.im?[[rc,o.im[0]],[nc,o.im[1]]]:[]).forEach(([c,m])=>{c.clearRect(0,0,W,H);c.save();c.beginPath();c.rect(118,0,W-118,800);c.clip();if(m.complete&&m.naturalWidth)c.drawImage(m,...(o===D[2]?[94,-32,696,870]:[114,0,640,800]));c.restore()});
 const s=nc.getImageData(0,0,W,H).data;npx.fill(128);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,j=((H-1-y)*W+x)*4,al=s[i+3];npx[j]=al>20?s[i]:128;npx[j+1]=al>20?255-s[i+1]:128;npx[j+2]=al;npx[j+3]=255}};
const smooth=(h,es)=>{const e2=new Float32Array(W*H);for(let i=0;i<h.length;i++)e2[i]=es[i*4]/255*9;blur(h,3);blur(h,3);blur(e2,2);for(let i=0;i<h.length;i++)h[i]-=e2[i];
 npx.fill(128);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,j=((H-1-y)*W+x)*4;let u=0,v=0;if(y>1&&y<799&&x>101&&x<W-1){u=(h[i-1]-h[i+1])/2;v=(h[i-W]-h[i+W])/2}const l=Math.hypot(u,v,1);npx[j]=128+u/l*127;npx[j+1]=128+v/l*127;npx[j+2]=dpx[i*4+2];npx[j+3]=255}};
const art=(o,n)=>{const k=o.k,lg=o.lg,ch=k===1||k===2||lg||(k===5&&o.s===1),nu=k===4,bgc=ch||nu?K:k===3?O:P,inc=ch||nu?P:K,pc=ch&&!lg&&fin!==3?P:K,tc=ch?K:O;
 R(a,bgc,0,0,W,H);R(b,'#000',0,0,W,H);if((ch||k===3)&&!lg){a.fillStyle=P;for(let y=8,q=0;y<800;y+=15,q++)for(let x=126+(q%2)*7.5;x<W;x+=15){const z=(k===3?7.4:6)*(1-Math.hypot(x-434,y-400)/(k===3?430:400));if(z>.6)ci(a,x,y,z)}}R(a,nu&&fin!==3?P:O,0,0,118,H);R(b,'#a00',0,0,118,H);R(a,pc,118,800,W-118,250);if(nu||lg)R(a,P,118,800,W-118,3);
 [[a,K],[b,'#f00']].forEach(([c,f])=>{c.save();c.translate(98,1030);c.rotate(-Math.PI/2);c.fillStyle=f;c.font='bold 118px Arial,sans-serif';c.fillText(o.S,0,0,745);c.restore()});
 for(let i=n*3,y=36;y<232;i++){const h=3+((i*7)%4)*3;R(a,K,26,y,66,h);y+=h+4+((i*5)%3)*3}
 a.strokeStyle=inc;a.lineWidth=2;[[150,36],[714,36],[150,764],[714,764]].forEach(([x,y])=>{a.beginPath();a.moveTo(x-14,y);a.lineTo(x+14,y);a.moveTo(x,y-14);a.lineTo(x,y+14);a.stroke()});
 a.beginPath();a.arc(434,400,268,0,7);a.stroke();for(let i=0;i<60;i++){const t=i*Math.PI/30,q=i%5?278:292;a.beginPath();a.moveTo(434+268*Math.cos(t),400+268*Math.sin(t));a.lineTo(434+q*Math.cos(t),400+q*Math.sin(t));a.stroke()}
 const hc=ch||nu||(fin===3&&k!==3)?O:K;F(hc,'bold 22px Arial,sans-serif',["C.A.P.R.I.'s Digital Artifacts",'Malware','Remnants of C.A.P.R.I.','The Null','Antivirus'][o.s],182,44);F(hc,'20px monospace',o.no,182,772);a.fillStyle=lg?O:inc===K?K:P;for(let i=0;i<o.ra;i++){const x=682-i*22;a.beginPath();a.moveTo(x,28);a.lineTo(x+8,37);a.lineTo(x,46);a.lineTo(x-8,37);a.fill()}if(fin>1){const w=fin===2?206:150;R(a,K,434-w/2,690,w,36);a.textAlign='center';F(O,'bold 22px Arial,sans-serif',FIN[fin],434,716);a.textAlign='left'}a.textAlign='right';F(hc,'20px monospace',o.id,682,772);a.textAlign='left';
 F(ch?O:O,'bold 58px Arial,sans-serif',o.t,150,872,560);F(O,'25px monospace','Found: '+o.f,150,922,560);F(O,'25px monospace','Condition: '+o.c,150,960,560);F(ch&&!lg&&fin!==3?K:'#A995FF','25px monospace','"'+o.q+'"',150,1010,560);
 const h=new Float32Array(W*H);dpx.fill(0);
 o.l.forEach(([lv,fn],k)=>{const[d,s]=dist(o,fn),w=o.k?(k?Math.min(o.w,16):o.w):k&&o.l.length>1?9:17;for(let i=0;i<h.length;i++){if(d[i]){const t=Math.min(d[i]/w,1);h[i]=Math.max(h[i],lv+w*.85*Math.sqrt(1-(1-t)*(1-t)))}if(s[i*4]>dpx[i*4+2])dpx[i*4+2]=s[i*4]}});
 R(e,'#000',0,0,W,H);e.fillStyle=e.strokeStyle='#fff';if(o.e)at(e,o,o.e);const es=e.getImageData(0,0,W,H).data;
 for(let i=0;i<h.length;i++){dpx[i*4]=Math.min(255,h[i]*4);dpx[i*4+1]=es[i*4];dpx[i*4+3]=255}
 o.l.forEach((l,k)=>{if(k&&!nu){ol=1;a.strokeStyle='#2c2721';a.save();a.translate(3,4);at(a,o,l[1]);a.restore();ol=0}a.fillStyle='#fff';if(!nu)at(a,o,l[1])});
 if(o.dk){a.fillStyle=a.strokeStyle='#5a5348';at(a,o,o.e)}if(o.x){a.fillStyle='#fff';ch&&at(a,o,c=>{})}if(o.p)at(a,o,o.p);if(o.src)place(o);else if(k&&(k!==3||lg))smooth(h,es);
 $('cv').setAttribute('aria-label',o.t+' card, a stone carving. Found: '+o.f)};
const cv=$('cv'),st=$('st'),g=cv.getContext('webgl');if(!g){   // no 3D graphics here: packs can't run, so every card is simply open, as a still picture
  const all={};D.forEach((_,i)=>all[i]=15);const im=document.createElement('img');im.className='af-cv';im.width=300;im.height=420;st.replaceChildren(im);st.style.cursor='default';root.querySelectorAll('.af-bt').forEach(b=>b.hidden=true);
  const sh=(i,f=0)=>{im.src=DIR+'v/'+i+'-'+f+'.webp';im.alt=D[i].t+', '+FIN[f];$('ro').textContent=D[i].t+'\n'+RAR[D[i].ra]+(f?', '+FIN[f]:'');opt.change&&opt.change(all,i,f)};sh(27,3);
  return{show:sh,pack(){},destroy(){root.innerHTML=''}}}
const vs='attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const nz=`precision highp float;varying vec2 u;const vec2 Z=vec2(750.,1050.);
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}`;
const f0=nz+`uniform sampler2D B,D;uniform float I,Y;
float wo(vec2 p){vec2 i=floor(p),f=fract(p);float d=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y)),c=i+o;vec2 r=o+vec2(h1(c),h1(c+37.))-f;d=min(d,dot(r,r));}return d;}
vec2 wp(vec2 p){return p+((vec2(n(p*.045+I*9.),n(p*.045+50.))-.5)*11.+(vec2(n(p*.17),n(p*.17+30.))-.5)*5.)*(.35+.65*Y);}
float hg(vec2 p){vec2 w=wp(p);vec4 d=texture2D(D,w/Z);float en=(texture2D(D,(p+vec2(2.))/Z).g+texture2D(D,(p+vec2(-2.,2.))/Z).g+texture2D(D,(p+vec2(2.,-2.))/Z).g+texture2D(D,(p-vec2(2.))/Z).g)*.25;
 vec2 q=p+vec2(n(p*.03),n(p*.03+9.))*26.+I*71.;
 return texture2D(B,p/Z).r*2.4+n(p*.4)*.18+d.r*64.+d.b*(wo(q*vec2(.015,.021))*17.*Y+wo(q*.043)*3.2*(.4+.6*Y)+n(p*.3)*1.2)-en*11.;}
void main(){vec2 p=u*Z;vec2 g=vec2(hg(p+vec2(1.5,0.))-hg(p-vec2(1.5,0.)),hg(p+vec2(0.,1.5))-hg(p-vec2(0.,1.5)));vec3 N=normalize(vec3(-g*.34,1.));
 gl_FragColor=vec4(N.xy*.5+.5,smoothstep(.3,.7,texture2D(D,wp(p)/Z).b),1.);}`;
const f1=nz+`uniform sampler2D A,M,Q,D,G,R;uniform float J;uniform vec4 E;uniform vec2 V2;uniform float Me;uniform vec2 t;uniform float T,S;uniform vec3 C;
vec4 pq(vec2 q){return texture2D(Q,vec2(q.x,1.-q.y));}
vec4 sp(vec2 p){vec2 l=(p-vec2(438.,392.)+t*vec2(20.,14.)-vec2(0.,sin(T*1.7)*8.))/2.4;l.y=(l.y-118.)/E.z+118.;l.x*=E.z;
 l.x+=(h1(vec2(floor(l.y/8.),floor(T*24.)))-.5)*E.y*80.;
 if(E.w>.5){vec2 b=floor(l/10.);float r=h1(b+7.),a=smoothstep(-30.,100.,l.x+(r-.5)*90.+sin(T*.9)*14.);if(r<a*.8)return vec4(0.);l.x-=a*(14.+r*30.);l.y+=a*(r-.5)*34.;}
 l+=128.;if(l.x<1.||l.y<1.||l.x>255.||l.y>255.)return vec4(0.);return texture2D(G,(vec2(mod(E.x,4.),floor(E.x/4.))*256.+l)/1024.);}
vec3 che(vec2 N,vec2 q,vec2 tt){float f=N.y*.95+N.x*.3-.24-tt.y*.62+tt.x*.40+.05*sin(N.x*8.+q.y*5.);vec3 c=mix(vec3(1.),vec3(.60,.52,1.),smoothstep(-1.1,-.12,f));c=mix(c,vec3(.04,.02,.12),smoothstep(-.10,.0,f));c=mix(c,vec3(.42,.36,.72),smoothstep(.04,.30,f));return mix(c,vec3(.97,.96,1.),smoothstep(.3,.78,f));}
vec3 ray(vec2 q){vec2 w=q*Z-vec2(434.,400.);float an=atan(w.y,w.x),z=length(w);vec3 V=vec3(.46,.34,1.);
 float a=pow(.5+.5*sin(an*14.+T*.35+t.x*2.6),3.),b=pow(.5+.5*sin(an*9.-T*.22-t.y*2.4),5.);float s=step(.985,h1(floor(q*Z/5.)))*pow(.5+.5*sin(h1(floor(q*Z/5.)+3.)*40.+t.x*14.+t.y*11.+T*2.),8.);
 return (V*(.10+.75*a)+mix(vec3(.75,.68,1.),vec3(.5,.85,1.),.5+.5*sin(an*3.+t.x*5.+z*.01))*b*.55)*smoothstep(40.,330.,z)+s*.9;}
vec3 chr(vec2 N,vec2 q);
float star(vec2 p,float s){float a=atan(p.y,p.x),z=length(p);return step(z,s*(.55+.45*pow(abs(cos(a*4.+T)),3.)));}
vec3 guard(vec2 q){vec2 p=q*Z,w=p-vec2(434.,400.);vec3 V=vec3(.46,.34,1.),c=texture2D(A,q).rgb;float inn=step(.157,q.x)*step(q.y,.7619);
 vec4 k=pq(q);vec2 N=k.xy*2.-1.;float sw=T*1.1,an=atan(w.y,w.x),dl=mod(sw-an,6.2832);
 if(inn>.5){c+=ray(q)*(1.-max(c.r,c.g));c+=V*.5*smoothstep(1.1,0.,dl)*step(length(w),300.)*(1.-k.b);}
 vec4 rb=texture2D(R,q);k.b=rb.a;if(k.b>.01){vec3 m=rb.rgb*1.12+(che(N,q,t)-che(N,q,vec2(0.)))*.4;m*=.86+.14*step(.5,fract(p.y/7.));m+=vec3(.9,.86,1.)*.35*smoothstep(.5,0.,dl);c=mix(c,m,k.b);}
 vec2 ld=vec2(24.,28.)-t*34.;c=mix(c,vec3(.06,.03,.2),sp(p-ld).a*.55*inn);
 if(inn>.5)for(int i=0;i<4;i++){float f=float(i),aa=f*1.62+.5+T*.16,hi=mod(sw-aa,6.2832);vec2 o=vec2(cos(aa),sin(aa)*1.02)*(262.+8.*sin(T*2.+f))-t*26.,d=w-o;float al=smoothstep(1.9,2.6,hi);
  float st=star(d,24.*al);c=mix(c,mix(vec3(.04),V,.0),star(d,30.*al));c=mix(c,vec3(.97,.95,1.),st*step(6.,length(d)));
  float br=hi/.55;if(br<1.){float z=length(d);c=mix(c,vec3(1.),step(abs(z-br*46.),3.)*(1.-br));vec2 e=abs(d);float bx=max(e.x,e.y);c=mix(c,vec3(1.),step(34.,bx)*step(bx,37.)*step(18.,min(e.x,e.y))*(1.-br));}}
 float ol=0.;for(int i=0;i<8;i++){float a=float(i)*.7854;ol=max(ol,sp(p+vec2(cos(a),sin(a))*6.).a);}
 vec4 m=sp(p);c=mix(c,vec3(.97,.96,1.),step(.5,ol));return mix(c,m.rgb,step(.5,m.a));}
vec3 cap(vec2 q){if(V2.y>.5)return guard(q);vec2 p=q*Z;vec3 c=texture2D(A,q).rgb,V=vec3(.46,.34,1.);float in_=step(.157,q.x)*step(q.y,.7619);
 if(in_>.5&&E.w<.5){float w=q.x*1.3+q.y*1.9+t.x*1.3-t.y*1.1+T*.05;float f=.5+.5*sin(w*7.),g=.5+.5*sin(w*17.+n(p*.01)*5.);vec3 fo=mix(mix(vec3(.97,.96,1.),vec3(.70,.60,1.),f),vec3(.50,.86,1.)*.55+V*.5,pow(g,5.)*.6);
  c=c*fo;c+=step(.975,h1(floor(p/6.)))*pow(.5+.5*sin(h1(floor(p/6.)+3.)*40.+t.x*14.+t.y*11.+T*1.5),8.)*.8;}
 vec2 ld=vec2(26.,30.)-t*34.;vec4 m=sp(p);if(E.w>.5)for(int i=3;i>0;i--){float a=sp(p-vec2(float(i)*34.,float(i)*-5.)).a;c=mix(c,V,a*(.46-.11*float(i)));}
 c=mix(c,vec3(.10,.05,.32),sp(p-ld).a*(E.w>.5?.12:.38)*step(q.y,.7619));return mix(c,m.rgb*(1.+.08*sin(p.y*1.3-T*3.)),step(.5,m.a));}
float gly(vec2 p,out float tr){vec2 cs=vec2(12.,18.),id=floor(p/cs),f=floor(fract(p/cs)*vec2(5.,7.));float sd=h1(vec2(id.x,3.)),y=id.y*.035-T*(.12+sd*.3)+sd*9.;tr=pow(1.-fract(-y),3.);
 return step(.48,h1(f+id*5.+floor(T*2.+sd*9.)*1.7))*step(.5,f.x)*step(f.x,3.5)*step(.5,f.y)*step(f.y,5.5);}
vec3 nul(vec2 q){vec4 k=pq(q);vec2 N=k.xy*2.-1.,p=q*Z;vec3 V=vec3(.46,.34,1.),c=texture2D(A,q).rgb;if(q.x<.157||q.y>.7619)return c;
 float br=1.+.03*sin(T*1.3),tr;float bit=gly(p+N*44.*br,tr);vec2 L=normalize(vec2(-.6,-.65)+t*1.6);float d=dot(N,L);
 vec4 rb=texture2D(R,q);float li=k.b*(.10+1.15*max(d,0.)+.35*pow(length(N),2.)+.55*dot(rb.rgb,vec3(.33)));return c*.9+mix(V*.22,V*.75,tr)*bit+mix(V,vec3(1.),smoothstep(.3,1.1,li))*li*(bit*.95+.10);}
vec3 chr(vec2 N,vec2 q){float f=N.y*.95+N.x*.3-.24-t.y*.42+t.x*.22+.05*sin(N.x*8.+q.y*5.);
 vec3 c=mix(vec3(1.),vec3(.60,.52,1.),smoothstep(-1.1,-.12,f));c=mix(c,vec3(.04,.02,.12),smoothstep(-.10,.0,f));c=mix(c,vec3(.42,.36,.72),smoothstep(.04,.30,f));c=mix(c,vec3(.97,.96,1.),smoothstep(.3,.78,f));
 return c;}
vec3 rend(vec2 q){vec3 c=texture2D(A,q).rgb;if(q.x<.157||q.y>.7619)return c;if(V2.y>.5)c+=ray(q)*(1.-max(c.r,c.g));vec2 s=q+t*vec2(.013,.010);vec4 b=texture2D(R,s),k=pq(s);vec2 xy=k.xy*2.-1.;vec3 N=vec3(xy,sqrt(max(0.,1.-dot(xy,xy))));
 vec3 L0=normalize(vec3(-.62,-.66,.72)),L=normalize(vec3(vec2(-.62,-.66)+t*1.3,.72));float d=max(dot(N,L),0.)-max(dot(N,L0),0.);
 vec2 l2=vec2(-.62,-.66)+t*1.5;float sh=0.;for(int i=1;i<=22;i++){float f=float(i);sh=max(sh,smoothstep(.2,.8,pq(s+l2*f*3.2/Z).b)*(1.-.5*f/22.));}if(V2.x>1.5&&abs(q.x*Z.x-434.)<105.&&abs(q.y*Z.y-708.)<20.)sh=0.;c=mix(c,vec3(.035,.025,.09),sh*.9);float m=clamp(b.a*1.02,0.,1.);if(V2.x>1.5){float w=V2.x>2.5?77.:105.;m*=1.-step(688.,q.y*Z.y)*step(q.y*Z.y,728.)*step(abs(q.x*Z.x-434.),w);}float mt=step(.5,Me)*step(Me,1.5),lm=dot(b.rgb,vec3(.33));vec3 o=mix(pow(b.rgb,vec3(.86))*(1.2+1.25*d*step(.3,k.b)),b.rgb*(1.06+.35*d)+(che(xy,q,t)-che(xy,q,vec2(0.)))*.42*smoothstep(.10,.45,lm),mt);if(Me>1.5){vec2 w=s*Z-vec2(434.,400.);float an=fract(floor(atan(w.x,-w.y)/.62832+.5)/10.-floor(T*9.)/10.+.05);o*=.50+.85*pow(an,1.6);}o=o+pow(max(dot(N,normalize(L+vec3(0,0,1))),0.),30.)*.07;
 float gl=smoothstep(.2,.3,b.b-b.g)*smoothstep(.68,.78,b.r)*smoothstep(.85,.95,b.b);o=mix(o,mix(b.rgb,vec3(1.),.15)*(.98+.16*sin(T*3.)),gl);return mix(c,o,m);}
vec3 sc0(vec2 q){if(J>4.5)return rend(q);if(J>3.5)return nul(q);if(J>2.5)return cap(q);vec4 k=pq(q);vec2 xy=k.xy*2.-1.;vec3 N=vec3(xy,sqrt(max(0.,1.-dot(xy,xy))));vec2 l2=vec2(-.62,-.66)+t*1.5;
 vec3 L=normalize(vec3(l2,.72));float d=max(dot(N,L),0.),s=max(dot(N,normalize(L+vec3(0,0,1))),0.);vec3 c=texture2D(A,q).rgb;vec2 p=q*Z;
 float sh=0.;for(int i=1;i<=16;i++)sh=max(sh,pq(q+l2*float(i)*3.1/Z).b);
 vec3 bc=c;c=mix(vec3(1.),c,step(.5,texture2D(D,q).b));vec3 bg=bc*(.6+.52*max(dot(N,normalize(vec3(l2,.8))),0.));bg=mix(bg,vec3(.03,.03,.04),sh*.93*step(q.y,.7619)*step(.157,q.x));
 float gl=smoothstep(.25,.5,c.b-c.g);vec3 al=vec3(.86,.83,.79)*(.84+.22*n(p*.02)+.1*n(p*.11));
 vec3 ro=al*c*(.1+1.22*d)+pow(s,26.)*.1*c.g+vec3(.46,.34,1.)*pow(1.-N.z,2.)*.12*c.g;
 if(J>.5){vec3 m=chr(xy,q);if(J>1.5){vec2 w=q*Z-vec2(434.,400.);float an=atan(w.y,w.x),z=length(w);float e=pow(abs(sin(an*1.+t.x*1.4-t.y*.9+.7)),5.),e2=pow(abs(sin(an*2.+t.x*2.6+t.y*1.5+z*.004)),9.);vec3 ds=mix(vec3(.50,.47,.62),vec3(1.),e)+mix(vec3(.46,.34,1.),vec3(.45,.9,1.),fract(z*.011+t.x*.4))*e2*.6;m=mix(ds*(.94+.06*sin(z*1.9)),m,smoothstep(.12,.4,length(xy)));}
  ro=m*c+pow(s,40.)*.35*c.g;}ro=mix(ro,vec3(.50,.38,1.)*(.75+.65*sin(T*3.6-q.x*13.)),gl);if(V2.y>.5&&q.x>.157&&q.y<.7619)bg+=ray(q)*(1.-max(bg.r,bg.g))*(1.-sh*.6);return mix(bg,ro,k.b);}
vec3 sc(vec2 q){vec3 c=sc0(q),V=vec3(.46,.34,1.);vec2 p=q*Z;float fd=step(.157,q.x)*step(q.y,.7619),mk=J>2.5&&J<3.5?max(step(.5,sp(p).a),V2.y*pq(q).b):pq(q).b;
 float w=q.x*1.4+q.y*1.8+t.x*1.4-t.y*1.1+T*.04;vec3 fo=mix(mix(vec3(.50,.36,1.),vec3(.95,.92,1.),.5+.5*sin(w*8.)),vec3(.42,.85,1.),.45*pow(.5+.5*sin(w*19.+n(p*.01)*5.),4.));
 if(V2.y>.5){if(q.x<.157)c*=fo*1.12;vec2 e=min(p,Z-p);float b=min(e.x,e.y);if(b<15.){float s=sin(p.x*.011+p.y*.013+t.x*5.-t.y*4.);c=mix(vec3(.22,.14,.6),vec3(1.),pow(.5+.5*s,2.))*(.75+.25*step(4.,b))*(b>12.?.3:1.);}}
 if(V2.x>.5&&V2.x<1.5){float l=max(c.r,c.g);c=mix(c,c*.45+fo*.62,(1.-mk)*fd*.85);c+=fo*.12*(1.-fd);c+=step(.98,h1(floor(p/6.)))*fd*(1.-mk)*pow(.5+.5*sin(h1(floor(p/6.)+3.)*40.+t.x*14.+t.y*11.+T),6.);
  float y=fract(T*.16)*1.5-.2;c+=vec3(.8,.75,1.)*(smoothstep(.006,0.,abs(q.y-y))+.28*smoothstep(.12,0.,y-q.y)*step(q.y,y))*fd;if(l>2.)c=V;}
 else if(V2.x>1.5&&V2.x<2.5&&fd>.5){vec2 a=p-vec2(118.,0.),e=min(a,vec2(632.,800.)-a);float b=min(e.x,e.y);float ct=step(690.,p.y)*step(p.y,726.)*step(abs(p.x-434.),103.);
  if(ct<.5){float g0=dot(c,vec3(.33));c=mix(c,vec3(g0)*vec3(.80,.76,1.),.45)*.82;vec2 o=p+t*vec2(34.,30.);float cx=abs(mod(o.x-434.+39.,78.)-39.);float cy=abs(mod(o.y,196.)-98.);
   float bs=step(abs(mod(o.x+12.-434.+39.,78.)-39.),7.);c*=1.-.45*bs*step(7.,cx);
   if(cy<8.){float z=cy/8.;c=mix(vec3(.92,.90,1.),vec3(.16,.12,.34),z);}if(cx<7.){float z=(mod(o.x-434.+39.,78.)-39.)/7.;c=mix(vec3(.10,.07,.24),vec3(1.),smoothstep(.95,.0,abs(z+.3)));}
   if(b<22.)c=mix(vec3(.04),vec3(.95),step(.5,fract((p.x+p.y)/44.)));}}
 else if(V2.x>2.5){float l=dot(c,vec3(.33));if(J>2.5&&J<3.5&&V2.y<.5&&fd>.5)l=1.-l*(1.-.2*mk);if(J>4.5&&fd>.5&&mk>.5)l*=1.28;float ed=smoothstep(.62,.98,l);float g=.75+.25*sin(T*2.-q.y*9.);if(q.y>.7619&&q.x>.157)ed=smoothstep(.08,.6,l)*1.25;c=vec3(.012,.01,.022)+V*ed*g*1.15+vec3(.5)*pow(ed,6.)*g+V*.10*step(.94,fract(p.y/24.))*fd;}
 return c;}
void main(){vec4 mm=texture2D(M,u);float pv=mm.r,kk=pv<.02?1.:0.;vec2 q=u;float tk=floor(T*3.);
 vec2 g1=vec2(25.,35.),c1=floor(u*g1),c2=floor(u*vec2(5.,21.));float r=h1(c1+3.),r2=h1(c2+tk);
 if(kk>.5){q=mix(q,(c1+.5)/g1+(u-(c1+.5)/g1)*.12,step(.45,r));q.x+=(r2-.5)*.34*step(.5,r2);q.y+=(h1(c1+9.)-.5)*.07;q=clamp(q,.002,.998);}
 vec3 c;if(kk>.5)c=vec3(sc(q+vec2(.022,0.)).r,sc(q).g,sc(q-vec2(.022,0.)).b);else c=sc(q);
 vec3 V=vec3(.46,.34,1.),Wt=vec3(.95);c=mix(c,mix(V,vec3(.03),step(.5,h1(c1+1.))),kk*step(.86,h1(c1+tk*.5+5.))*.9);c*=1.-kk*.22*step(.5,fract(u.y*175.));
 vec2 cp=u*g1,cf=fract(cp);
 if(pv>.02&&pv<.98){float st=floor(pv*5.);vec2 gp=floor(cf*vec2(5.,6.));float bit=step(.5,h1(gp+c1*7.+st*3.))*step(.5,gp.x)*step(gp.x,3.5)*step(.5,gp.y)*step(gp.y,4.5);c=mix(mix(vec3(.03),V,step(3.,st)),Wt,bit);}
 c=mix(c,mix(V,Wt,.45),step(.9,max(abs(cf.x-.5),abs(cf.y-.5))*2.)*mm.g*.9);
 if(C.z>.01){vec2 dc=abs(cp-C.xy-.5);float bx=max(dc.x,dc.y),mn=min(dc.x,dc.y);c=mix(c,Wt,clamp(step(2.5,bx)*step(bx,2.66)*step(1.5,mn)+(step(dc.y,.035)+step(dc.x,.035))*step(2.6,bx)*.55,0.,1.)*C.z);}
 gl_FragColor=vec4(c,1.);}`;
const prog=f=>{const p=g.createProgram();[[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,f]].forEach(([y,s])=>{const h=g.createShader(y);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(h));g.attachShader(p,h)});g.bindAttribLocation(p,0,'p');g.linkProgram(p);return p},p0=prog(f0),p1=prog(f1);
g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
const GX=25,GY=35,N=GX*GY,px=new Uint8Array(N*4),val=new Float32Array(N),wait=new Float32Array(N),heat=new Float32Array(N);
const raw=(w,h,d)=>g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,d),img=c=>g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,c.canvas),un=i=>g.activeTexture(g.TEXTURE0+i);
const tex=[0,1,2,3,4,5,6].map(i=>{un(i);const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);const f=i===2||i===5?g.NEAREST:g.LINEAR;[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,f],[g.TEXTURE_MAG_FILTER,f]].forEach(q=>g.texParameteri(g.TEXTURE_2D,...q));if(i===3)raw(W,H,null);return t});
un(5);raw(1,1,new Uint8Array(4));const im=new Image();im.onload=()=>{un(5);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im)};im.src=ATL;
const fb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,tex[3],0);g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,625,875);
g.useProgram(p0);g.uniform1i(g.getUniformLocation(p0,'B'),1);g.uniform1i(g.getUniformLocation(p0,'D'),4);const uI=g.getUniformLocation(p0,'I'),uY=g.getUniformLocation(p0,'Y');
g.useProgram(p1);const U=s=>g.getUniformLocation(p1,s);[['A',0],['M',2],['Q',3],['D',4],['G',5],['R',6]].forEach(q=>g.uniform1i(U(q[0]),q[1]));
const ut=U('t'),uT=U('T'),uC=U('C'),uJ=U('J'),uE=U('E'),uV=U('V2'),uM=U('Me'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let pi=0,pt=0,gj=0,X=0,Y=0,tx=0,ty=0,vx=0,vy=0,on=0,lx,ly,done=0,pop=0,cx=12,cy=17,ca=0,last=0,shown='',cur=0,hx=0,hy=0;
const deal=n=>{fc=1;fa=1;$('go').textContent='Flip it';say('Card '+n+' of 3. Tap to flip it')};
const turn=()=>{if(pk){if(!fc)return;fc=0;$('go').textContent='Auto decrypt';say('Card '+(pk.c.indexOf(cur)+1)+' of 3. Drag to scan');if(snd){tone(392,.12,.05,0);tone(587,.16,.05,.07)}}else{fc^=1;$('fl').textContent=fc?'See the front':'See the back'}};
const say=t=>{if(t!==shown)$('ro').textContent=shown=t};
const arm=(x,y,d)=>{if(x<0||y<0||x>=GX||y>=GY)return;const i=y*GX+x;if(val[i]>0)return;if(wait[i]<0||d<wait[i])wait[i]=d};
const bury=()=>{val.fill(0);heat.fill(0);wait.fill(-1);done=0;say('Drag to scan');$('go').textContent='Auto decrypt'};
const load=(i,keep)=>{cur=i;D.forEach((o,j)=>{if(o.src&&j!==i)o.im=null});const oo=D[i];if(oo.src&&!oo.im){oo.im=oo.src.map(v=>{const m=new Image();m.src=v;return m});Promise.all(oo.im.map(m=>m.decode().catch(()=>0))).then(()=>{if(cur===i&&oo.im)load(i,1)})}pi=0;pt=0;art(D[i],i);un(0);img(a);un(1);img(b);un(4);raw(W,H,dpx);if(D[i].src){un(6);img(rc)}if(D[i].k){if(D[i].k!==3||D[i].lg){un(3);raw(W,H,npx)}}else{g.useProgram(p0);g.uniform1f(uI,i+1);g.uniform1f(uY,D[i].z||1);g.bindFramebuffer(g.FRAMEBUFFER,fb);un(3);g.bindTexture(g.TEXTURE_2D,null);g.viewport(0,0,W,H);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.bindFramebuffer(g.FRAMEBUFFER,null);g.bindTexture(g.TEXTURE_2D,tex[3]);g.viewport(0,0,625,875);g.useProgram(p1)}g.uniform1f(uJ,D[i].k);g.uniform2f(uV,fin,D[i].lg||0);g.uniform1f(uM,D[i].me||0);if(!keep)bury();dots()};
const win=()=>{done=1;for(let y=0;y<GY;y++)for(let x=0;x<GX;x++)arm(x,y,y*16+Math.random()*70);$('go').textContent='Corrupt it again'};
const hit=(x,y)=>{cx=x;cy=y;if(done)return;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)arm(x+i,y+j,(Math.abs(i)+Math.abs(j))*22+Math.random()*50);
 if(Math.random()<.4){const d=Math.random()<.5?-1:1,n=3+Math.random()*6|0,yy=y+(Math.random()*5|0)-2;for(let i=3;i<3+n;i++)arm(x+i*d,yy,90+i*26)}};
const rub=(x,y)=>{const a0=lx??x,b0=ly??y,n=Math.max(Math.abs(x-a0),Math.abs(y-b0),1);if(lx===x&&ly===y)return;for(let i=1;i<=n;i++)hit(Math.round(a0+(x-a0)*i/n),Math.round(b0+(y-b0)*i/n));lx=x;ly=y};
const tick=dt=>{let c=0;for(let i=0;i<N;i++){if(wait[i]>=0&&val[i]===0){wait[i]-=dt;if(wait[i]<0){val[i]=.05;heat[i]=1}}
  else if(val[i]>0&&val[i]<1){val[i]=Math.min(1,val[i]+dt/320);if(val[i]===1)heat[i]=1}else if(heat[i]>0)heat[i]=Math.max(0,heat[i]-dt/260);
  c+=val[i]===1;px[i*4]=val[i]*255;px[i*4+1]=heat[i]*255;px[i*4+3]=255}
 const p=Math.round(c/N*100);if(done){if(c===N){if(shown.indexOf('\n')<0){pop=1;if(!own[cur]||!(own[cur]>>fin&1)){own[cur]=(own[cur]||0)|1<<fin;store.write(own)}ui();opt.change&&opt.change(own,cur,fin);if(D[cur].lg)pop=3;say(D[cur].t+'\n'+RAR[D[cur].ra]+(fin?', '+FIN[fin]:''));if(pk)step()}}else say('Decrypting '+p+'%')}
 else if(c){say('Sector '+String(cx).padStart(2,'0')+':'+String(cy).padStart(2,'0')+'  '+p+'% decrypted');if(p>=70)win()}};
const bk=$('bk'),bx=bk.getContext('2d');let fc=0,fa=0,mvd=0,dnx=0,dny=0;
const mv=v=>{const r=st.getBoundingClientRect(),x=(v.clientX-r.left)/r.width,y=(v.clientY-r.top)/r.height;tx=Math.max(-1,Math.min(1,x*2-1));ty=Math.max(-1,Math.min(1,y*2-1));if(on&&Math.hypot(v.clientX-dnx,v.clientY-dny)>8)mvd=1;if(fc||fa>.01)return;if(on)rub(Math.max(0,Math.min(24,x*25|0)),Math.max(0,Math.min(34,y*35|0)))};
st.onpointerdown=v=>{on=1;mvd=0;dnx=v.clientX;dny=v.clientY;lx=ly=undefined;st.setPointerCapture(v.pointerId);mv(v)};st.onpointermove=v=>{if(on||v.pointerType==='mouse')mv(v)};
st.onpointerup=st.onpointercancel=v=>{const tap=on&&!mvd&&v.type==='pointerup';on=0;if(tap&&(fc||done))turn();if(v.pointerType!=='mouse'||!fc)tx=ty=0};st.onpointerleave=()=>{if(!on)tx=ty=0};
const own=store.read();let pk=null,ser=0;
const dots=()=>{};
const pick=(L,n)=>L[Math.floor(Math.random()*n)];
const tier=()=>{const x=Math.random();return x<.05?[24,25,26,27]:x<.23?[17,18,19,20,21,22,23]:x<.55?[9,10,11,12,13,14,15,16]:[0,1,2,3,4,5,6,7,8]};
const draw3=()=>{const c=[];while(c.length<3){let T=tier();if(c.length===2&&T[0]===0)T=[9,10,11,12,13,14,15,16];const i=pick(T,T.length);if(!c.includes(i))c.push(i)}return c};
const rollF=()=>{const x=Math.random();return x<.04?3:x<.14?2:x<.34?1:0};
const step=()=>{const i=pk.c.indexOf(cur);$('go').textContent=i<2?'Next card':opt.gift?'Keep them':'Open another'};
const list=()=>D.map((_,i)=>i).filter(i=>own[i]),fins=()=>[0,1,2,3].filter(f=>own[cur]>>f&1);
const ui=()=>{const n=list().length;$('pv').hidden=$('nx').hidden=!!pk||n<2;$('fn').hidden=!!pk||fins().length<2;$('fn').textContent='Finish: '+FIN[fin];$('sn').hidden=!pk;$('fl').hidden=!!pk||!n;$('op').hidden=!!opt.gift||(!!pk&&!n);$('op').textContent=pk?'Back to my cards':'Open a pack';$('op').classList.toggle('button-primary',!pk)};
const show=(i,f)=>{pk=null;fc=0;$('fl').textContent='See the back';pa.hidden=true;fin=f;load(i);val.fill(1);wait.fill(-1);heat.fill(0);done=1;$('go').textContent='Corrupt it again';say(D[i].t+'\n'+RAR[D[i].ra]+(f?', '+FIN[f]:''));ui();opt.change&&opt.change(own,i,f)};
const pack=()=>{const c=draw3();pk={c,f:c.map(rollF)};fin=pk.f[0];load(c[0]);ui();fc=1;fa=1;shut();opt.change&&opt.change(own,-1)};
let tr=0;const pa=$('pack'),pc=$('pkc'),fx=$('pfx'),fxc=fx.getContext('2d');
const Pk=(()=>{const g=pc.getContext('webgl',{alpha:true,premultipliedAlpha:false});
 const ac=document.createElement('canvas');ac.width=750;ac.height=1050;const a=ac.getContext('2d');a.fillStyle='#7657FF';a.fillRect(0,0,750,1050);
 for(let x=0;x<750;x+=26){a.fillStyle='#5E42DC';a.fillRect(x,0,13,117)}
 a.strokeStyle='#F1F1EF';a.lineWidth=5;a.setLineDash([14,12]);a.beginPath();a.moveTo(0,117);a.lineTo(750,117);a.stroke();
 a.fillStyle='#08080A';a.font='bold 112px Arial,sans-serif';a.fillText('Digital',50,256);a.fillText('Artifacts',50,360);
 a.fillRect(50,920,330,66);a.fillStyle='#F1F1EF';a.font='bold 34px Arial,sans-serif';a.fillText('3 corrupted cards',74,965);
 const vs='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
 const fs=`precision highp float;varying vec2 v;uniform sampler2D A,G;uniform vec2 t;uniform float T,c,D,o,ce,hi;
 float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
 const float Y0=.1115;vec2 rot(vec2 p,float a){float s=sin(a),k=cos(a);return vec2(p.x*k+p.y*s,p.y*k-p.x*s);}
 float jag(float x){return (n(vec2(x*46.,2.))-.5)*.020+(n(vec2(x*150.,7.))-.5)*.008;}
 float rg(vec2 p){return 1.-abs(n(p)*2.-1.);}
 float H(vec2 u){vec2 p=vec2(u.x,u.y*1.4);p+=(vec2(n(p*3.),n(p*3.+9.))-.5)*.22;float top=exp(-max(u.y-Y0,0.)*9.),bot=exp(-max(.975-u.y,0.)*11.);
  float cr=pow(rg(p*vec2(4.2,3.1)),5.)*.030+pow(rg(rot(p,.9)*6.3+4.),6.)*.018+n(p*11.)*.004;
  float pl=(n(vec2(u.x*20.+sin(u.y*9.)*.6,u.y*1.6))*.6+n(vec2(u.x*41.,u.y*2.))*.35)*.034*(top+bot);
  float puff=.11*(1.-pow(abs(u.x*2.-1.),3.2))*smoothstep(Y0,.34,u.y)*smoothstep(.985,.72,u.y);
  return (u.y<Y0?sin(u.x*181.)*.0030:cr+pl)+puff;}
 vec3 env(float f){vec3 k=mix(vec3(.16,.10,.42),vec3(.50,.40,1.),smoothstep(-.9,-.25,f));k=mix(k,vec3(1.35,1.3,1.5),smoothstep(-.22,-.02,f)*(1.-smoothstep(.02,.20,f)));k=mix(k,vec3(.38,.28,.86),smoothstep(.06,.28,f));k=mix(k,vec3(1.05,.98,1.3),smoothstep(.38,.62,f)*(1.-smoothstep(.62,.85,f)));return mix(k,vec3(.30,.20,.72),smoothstep(.72,1.1,f));}
 vec3 foil(vec2 u,float sl){float e=.0022;vec2 gr=vec2(H(u+vec2(e,0.))-H(u-vec2(e,0.)),(H(u+vec2(0.,e))-H(u-vec2(0.,e)))/1.4)/(2.*e);vec3 N=normalize(vec3(-gr*1.5,1.));
  vec3 ar=texture2D(A,u).rgb;vec2 cp=(u-vec2(.70,.725)+t*vec2(.014,.010))*vec2(1.,1.4)/.66;cp.y+=sin(T*1.9)*.012;vec2 cc=cp+.5;float ma=0.;if(u.y>Y0&&cc.x>.03&&cc.y>.03&&cc.x<.97&&cc.y<.97){vec2 cl=vec2(mod(ce,4.),floor(ce/4.));float ol=0.;for(int i=0;i<12;i++){float a=float(i)*.5236;ol=max(ol,texture2D(G,(cl+cc+vec2(cos(a),sin(a))*.021)/4.).a);}ol=step(.5,ol);ar=mix(ar,vec3(.96,.95,.99),ol);ma=ol;vec4 m=texture2D(G,(cl+cc)/4.);ar=mix(ar,m.rgb,step(.5,m.a));}
  float f=N.x*1.15+N.y*.95+t.x*.85+t.y*.62+(u.x-.5)*.55+(u.y-.5)*.5+sl*.6;vec3 E=env(f);
  float di=N.x*3.+N.y*2.+u.x*2.2-u.y*3.1+t.x*3.-t.y*2.2;vec3 hol=mix(vec3(.46,.34,1.),vec3(.42,.92,1.),.5+.5*sin(di*5.))*(.5+.5*sin(di*9.+1.));
  float lum=dot(ar,vec3(.33)),ink=smoothstep(.12,.4,lum);
  vec3 k=ar*(.38+E*.80)*mix(.75,1.,ink);k+=hol*.22*ink*(.4+E.r);k=mix(k,ar*(.80+.26*E.g),ma*.82);k+=pow(max(dot(N,normalize(vec3(-.35+t.x*.9,-.45+t.y*.9,1.))),0.),70.)*vec3(.75)*(.35+.65*ink);
  k+=vec3(1.)*pow(max(0.,1.-abs((u.x+u.y*.5)-hi)*7.),3.)*.55*ink;return k;}
 float zig(float x){return .982+.018*abs(fract(x*20.)*2.-1.);}
 void main(){vec2 u=v*vec2(1.3,1.5)-vec2(.15,.25);vec4 O=vec4(0.);
  float an=smoothstep(0.,.10,o)*(1.-smoothstep(.10,.22,o)),go=max(0.,o-.14);
  vec2 b=u-vec2(.5,.55);b.y*=1.4;b-=vec2(-D*.22*go*go,2.7*go*go);b=rot(b,-D*.75*go*go);b/=vec2(1.+.05*an,1.-.06*an);b.y/=1.4;b+=vec2(.5,.55);
  float X=D>0.?b.x:1.-b.x,ej=Y0+jag(b.x);
  if(b.x>0.&&b.x<1.&&b.y<zig(b.x)&&b.y>ej){vec3 k=foil(b,0.);float ed=(b.y-ej);if(X<c){k=mix(vec3(.96,.95,1.),k,smoothstep(.002,.0065,ed));k*=1.-.35*smoothstep(.03,.006,ed)*step(.0065,ed);}O=vec4(k,1.);}
  float gl=(1.-smoothstep(0.,.07,ej-b.y))*step(b.y,ej)*smoothstep(c,c-.10,X)*step(0.,b.x)*step(b.x,1.)*(1.-smoothstep(.25,.6,o));if(gl>0.&&c>.01)O=vec4(mix(vec3(.62,.5,1.),vec3(1.),gl),gl*.85);
  vec2 s=u-vec2(.5,.06);s.y*=1.4;s-=vec2(D*.95*o,-1.35*o+2.5*o*o);s=rot(s,D*2.6*o);s.y/=1.4;s+=vec2(.5,.06);
  float Xs=D>0.?s.x:1.-s.x,d=max(0.,c-Xs),li=.34*d*d+.030*smoothstep(0.,.12,d),sl=.84*d+.2*smoothstep(0.,.06,d)*(1.-smoothstep(.06,.2,d));float ys=s.y+li,es=Y0+jag(s.x);
  if(s.x>0.&&s.x<1.&&ys>0.&&ys<es){vec3 k=foil(vec2(s.x,ys),sl);k*=1.-.25*sin(min(sl*2.2,3.1));k+=vec3(.5,.45,.7)*pow(max(0.,sin(min(sl*2.6+.2,3.14))),8.)*.6;if(Xs<c)k=mix(vec3(.97,.96,1.),k,smoothstep(.002,.0075,es-ys));O=vec4(k,1.);}
  gl_FragColor=O;}`;
 const p=g.createProgram();[[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,fs]].forEach(([y,q])=>{const h=g.createShader(y);g.shaderSource(h,q);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(h));g.attachShader(p,h)});g.bindAttribLocation(p,0,'p');g.linkProgram(p);g.useProgram(p);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
 const U=q=>g.getUniformLocation(p,q),u={t:U('t'),T:U('T'),c:U('c'),D:U('D'),o:U('o'),ce:U('ce'),hi:U('hi')};
 const tx=(i,src,f)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,g.createTexture());[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,f],[g.TEXTURE_MAG_FILTER,f]].forEach(q=>g.texParameteri(g.TEXTURE_2D,...q));src?g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src):g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4))};
 tx(0,ac,g.LINEAR);tx(1,null,g.NEAREST);g.uniform1i(U('A'),0);g.uniform1i(U('G'),1);
 const m=new Image();m.onload=()=>{g.activeTexture(g.TEXTURE1);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,m)};m.src=ATL;
 return(v)=>{g.viewport(0,0,pc.width,pc.height);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.uniform2f(u.t,v.x,v.y);['T','c','D','o','ce','hi'].forEach(q=>g.uniform1f(u[q],v[q]));g.drawArrays(g.TRIANGLE_STRIP,0,4)}})();
let snd=false,AC=null;const noise=(du,f,vol,q=1.2,dl=0)=>{if(!snd||!AC)return;const t0=AC.currentTime+dl,n=AC.sampleRate*du|0,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.2)*(Math.random()<.35?1:.35);const s=AC.createBufferSource(),k=AC.createBiquadFilter(),v=AC.createGain();s.buffer=b;k.type='bandpass';k.frequency.value=f;k.Q.value=q;v.gain.value=vol;s.connect(k);k.connect(v);v.connect(AC.destination);s.start(t0)};
const tone=(f,du,vol,dl)=>{if(!snd||!AC)return;const t0=AC.currentTime+dl,s=AC.createOscillator(),v=AC.createGain();s.type='triangle';s.frequency.value=f;v.gain.setValueAtTime(0,t0);v.gain.linearRampToValueAtTime(vol,t0+.015);v.gain.exponentialRampToValueAtTime(.0005,t0+du);s.connect(v);v.connect(AC.destination);s.start(t0);s.stop(t0+du)};
let pb=[],KK={c:0,g:0,D:1,o:0,op:0,x:0,y:0,tx:0,ty:0,n:0,auto:0,h:0,l:0,run:0},x0=0,hold=0;
const chips=(x,y,n,f)=>{if(still)return;for(let i=0;i<n;i++)pb.push({x,y,u:(Math.random()-.5)*f+KK.D*f*.25,v:-Math.random()*f*.9-.1*f,r:Math.random()*6.3,w:(Math.random()-.5)*.5,s:2+Math.random()*5,l:1,k:Math.random()})};
const shut=()=>{pa.hidden=false;tr=0;Object.assign(KK,{c:0,g:0,o:0,op:0,n:0,auto:0});pb=[];$('go').textContent='Tear it open';say('Swipe across the top to tear');if(!KK.run){KK.run=1;KK.l=0;requestAnimationFrame(pf)}};
const boom=()=>{if(tr>=2)return;tr=2;KK.op=1;opt.torn&&opt.torn();deal(1);const q=fx.width;for(let i=0;i<9;i++)chips(q*(.14+.09*i),fx.height*.235,5,q*.022);noise(.32,2600,.55,.6);noise(.5,900,.3,.5,.03);[392,523,784].forEach((f,i)=>tone(f,.5,.10,.16+i*.07));try{navigator.vibrate?.([12,30,24])}catch(e){}pop=2.2};
const tear=()=>{if(tr<2&&!KK.auto){KK.auto=1;tr=1}};
const pf=T=>{if(dead||pa.hidden){KK.run=0;return}const dt=KK.l?Math.min(40,T-KK.l):16;KK.l=T;
 const w=Math.round(pa.clientWidth*1.3*Math.min(2,devicePixelRatio||1)),h=Math.round(pa.clientHeight*1.5*Math.min(2,devicePixelRatio||1));if(pc.width!==w||pc.height!==h){pc.width=fx.width=w;pc.height=fx.height=h}
 if(KK.auto&&tr===1)KK.g=Math.min(1,KK.g+dt/430);
 const st0=Math.floor(KK.g*22)/22,go=tr===0?0:KK.op?1.15:st0;KK.c+=(go-KK.c)*(1-Math.exp(-dt/(tr===0?70:26)));
 if(tr===1&&Math.floor(KK.g*22)>KK.n){const z=Math.floor(KK.g*22)-KK.n;KK.n+=z;const X=KK.D>0?KK.n/22:1-KK.n/22;chips(w*(.15+X)/1.3,h*(.25+.1115)/1.5,3+z,w*.013);noise(.05+Math.random()*.03,2200+Math.random()*2400,.34,1.6);try{navigator.vibrate?.(7)}catch(e){}}
 if(tr===1&&KK.g>=1)boom();
 if(KK.op){KK.o+=dt/(still?1:620);if(KK.o>1.25){pa.hidden=true;fxc.clearRect(0,0,w,h)}}
 const idle=!hold&&!KK.op&&!still;const gx=idle&&!KK.tx?Math.sin(T/1300)*.38:KK.tx,gy=idle&&!KK.ty?Math.cos(T/1700)*.26:KK.ty;KK.x+=(gx-KK.x)*.12;KK.y+=(gy-KK.y)*.12;
 const pull=tr===1?Math.sin(T/22)*.25*(KK.auto?0:1):0;pc.style.transform=`rotateY(${KK.x*15}deg) rotateX(${-KK.y*11}deg) rotate(${(tr===1?KK.D*KK.c*1.6:0)+pull}deg)`;
 const ce=KK.op?12:tr===1?(KK.g>.55?7:5):(T%7600<5200?10:Math.floor(T/270)%2);
 Pk({x:KK.x,y:KK.y,T:still?0:T/1000%900,c:KK.c,D:KK.D,o:KK.o,ce,hi:still?-9:(T%4200)/1500-.4});
 fxc.clearRect(0,0,w,h);pb=pb.filter(q=>{q.v+=dt*w*.00009;q.x+=q.u*dt/16;q.y+=q.v*dt/16;q.u*=.985;q.r+=q.w;q.l-=dt/900;if(q.l<=0)return false;fxc.save();fxc.translate(q.x,q.y);fxc.rotate(q.r);fxc.scale(1,Math.abs(Math.cos(q.r*1.7))*.9+.1);fxc.globalAlpha=Math.min(1,q.l*2.5);fxc.fillStyle=q.k<.45?'#7657FF':q.k<.75?'#F1F1EF':'#B9A6FF';const z=q.s*w/640;fxc.fillRect(-z,-z*.6,z*2,z*1.2);fxc.restore();return true});
 requestAnimationFrame(pf)};
const at2=v=>{const r=pa.getBoundingClientRect();return[(v.clientX-r.left)/r.width,(v.clientY-r.top)/r.height]};
pa.onpointerdown=v=>{v.stopPropagation();pa.setPointerCapture(v.pointerId);hold=1;const[x,y]=at2(v);x0=v.clientX;if(tr===0&&y<.34){tr=1;KK.D=x<.5?1:-1;KK.n=0;KK.g=0}else{KK.tx=x*2-1;KK.ty=y*2-1}};
pa.onpointermove=v=>{v.stopPropagation();const[x,y]=at2(v);if(tr===1&&!KK.auto){const z=(v.clientX-x0)*KK.D/(pa.clientWidth*.74);KK.g=Math.max(KK.g,Math.min(1,z))}else if(hold||v.pointerType==='mouse'){KK.tx=Math.max(-1,Math.min(1,x*2-1));KK.ty=Math.max(-1,Math.min(1,y*2-1))}};
pa.onpointerup=pa.onpointercancel=v=>{v.stopPropagation();hold=0;KK.tx=KK.ty=0;if(tr===1&&!KK.auto){if(KK.g>.5)KK.auto=1;else{tr=0;KK.g=0;KK.n=0}}};pa.onpointerleave=()=>{if(!hold)KK.tx=KK.ty=0};
$('sn').onclick=()=>{snd=!snd;if(snd){AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume()}$('sn').textContent='Sound: '+(snd?'on':'off');$('sn').setAttribute('aria-pressed',snd);if(snd)tone(523,.2,.08,0)};
$('go').onclick=()=>{if(pk){if(tr<2)return tear();const i=pk.c.indexOf(cur);if(fc)return turn();if(!done)return win();if(shown.indexOf('\n')<0)return;if(i<2){fin=pk.f[i+1];load(pk.c[i+1]);deal(i+2)}else if(opt.gift)opt.done&&opt.done();else pack();return}if(fc)return turn();done?bury():win()};$('fl').onclick=turn;
$('fn').onclick=()=>{const L=fins();show(cur,L[(L.indexOf(fin)+1)%L.length])};
const last1=()=>{const L=list();return L.length?L[L.length-1]:-1};
$('op').onclick=()=>{if(pk){const i=pk.c.find(i=>own[i])??last1();i<0?pack():show(i,fins1(i))}else pack()};
const fins1=i=>[3,2,1,0].find(f=>own[i]>>f&1)||0;
const mvS=d=>{const L=list(),i=L.indexOf(cur);show(L[(i+d+L.length)%L.length],fins1(L[(i+d+L.length)%L.length]))};$('nx').onclick=()=>mvS(1);$('pv').onclick=()=>mvS(-1);
root.addEventListener('keydown',v=>{if(pk||list().length<2)return;if(v.key==='ArrowRight')mvS(1);if(v.key==='ArrowLeft')mvS(-1)});
opt.gift||last1()<0?pack():show(last1(),fins1(last1()));
const io=new IntersectionObserver(e=>{vis=e[0].isIntersecting});io.observe(st);
(function fr(T){if(dead)return;if(!vis||document.hidden){last=T;requestAnimationFrame(fr);return}const dt=Math.min(50,T-last);last=T;const dn=fa>.99&&fc;if(!dn)tick(dt);un(2);raw(GX,GY,px);ca+=((on&&!done?1:0)-ca)*.3;pop*=.9;
 vx=(vx+(tx-X)*.08)*.74;vy=(vy+(ty-Y)*.08)*.74;X+=vx;Y+=vy;if(fa!==fc){if(still)fa=fc;else{fa+=Math.sign(fc-fa)*dt/300;fa=Math.max(0,Math.min(1,fa));if(fa===0)pop=Math.max(pop,1.2)}}
 const ez=fa*fa*(3-2*fa),lift=1+pop*.05+Math.sin(ez*Math.PI)*.09;cv.style.transform=`rotateX(${-Y*14}deg) rotateY(${X*18-ez*180}deg) scale(${lift})`;cv.style.visibility=ez<.5?'':'hidden';bk.hidden=ez<.5;
 if(ez>=.5){const s=T/1000%900,ix=still||tx||ty?0:Math.sin(s*.6)*.4,iy=still||tx||ty?0:Math.cos(s*.45)*.34;hx+=(X+ix-hx)*.1;hy+=(Y+iy-hy)*.1;bk.style.transform=`rotateX(${-Y*14}deg) rotateY(${X*18+180-ez*180}deg) scale(${lift})`;hole(bx,500,700,still?1:s,hx,hy,cur,!!D[cur].lg);if(dn){requestAnimationFrame(fr);return}}
 const o=D[cur];if(o.pose&&!still){pt+=dt;if(pt>o.pose[pi][1]){const a=o.pose[pi][0];pt=0;pi=(pi+1)%o.pose.length;const b=o.pose[pi][0];gj=(a<2&&b<2)?0:1}gj=Math.max(0,gj-dt/190)}
 const sq=o.pose?1+.05*Math.sin(gj*Math.PI):1;g.uniform4f(uE,o.pose?o.pose[pi][0]:0,gj,sq,o.fr?1:0);g.uniform2f(ut,X,Y);g.uniform1f(uT,still?0:T/1000%600);g.uniform3f(uC,cx,cy,ca);g.drawArrays(g.TRIANGLE_STRIP,0,4);requestAnimationFrame(fr)})(0);

return{show:(i,f)=>show(i,f===undefined?fins1(i):f),pack,destroy(){dead=true;io.disconnect();[cv,pc].forEach(c=>{const x=c.getContext('webgl');const e=x&&x.getExtension('WEBGL_lose_context');e&&e.loseContext()});root.innerHTML=''}};
}
window.OAArtifacts={mount,store,hole};
})();
