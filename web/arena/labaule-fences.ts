// The fences of the Jumping International de La Baule, after photographs of 2022 to 2026: the fishing huts on stilts of
// that coast, small sailing boats, dark green trestles under a pitched roof, blue and yellow fins, stacks of white
// slats, a navy tower with turquoise rings opposite, white posts with a gold disc at their foot, a grey plinth with a
// horse's head, navy boards with a white lozenge, loops of violet tube, blades of red and white, brick-brown posts,
// white lattice. The marks of the real firms are left out: the names are the ones of our own show.
import {M,type Craft,type Mat,type P2} from './fences-craft'
import {arc,cos,feet,max,min,PI,round,sin,tube,type Job} from './fences-parts'
import {stroke,type Dots} from './chantilly-cloth'
import {art,both,coat,disc,ellipse,on,turned,type Cell,type Pic,type Wing} from './versailles-fences'

type Pen=CanvasRenderingContext2D
const face='"Barlow Condensed","Arial Narrow",Arial,sans-serif'
const words=(c:Pen,t:string,x:number,y:number,size:number,ink:string,gap=.06,weight=600)=>{c.fillStyle=ink;c.textAlign='center';c.textBaseline='alphabetic';c.font=`${weight} ${size}px ${face}`;c.letterSpacing=size*gap+'px';c.fillText(t,x+size*gap/2,y)}
const spark=(c:Pen,x:number,y:number,r:number,ink:string)=>{c.fillStyle=ink;c.beginPath();for(let i=0;i<8;i++){const a=i*PI/4,q=i%2?r*.28:r;c.lineTo(x+q*sin(a),y-q*cos(a))}c.fill()}
// ---- the pictures
const gold='#b08d45'
const coin=on(512,512,c=>{c.fillStyle='#f7f6f2';c.fillRect(0,0,512,512);disc(c,256,256,236,undefined,gold,5);c.strokeStyle=gold;c.lineWidth=20;c.lineCap='round';c.beginPath();c.moveTo(214,150);c.lineTo(214,344);c.lineTo(316,344);c.stroke();spark(c,300,220,38,gold)})
const chest=on(512,256,c=>{c.fillStyle='#f7f6f2';c.fillRect(0,0,512,256);words(c,'LE GALL',256,142,112,'#23262b',.05);words(c,'CRÊPERIE · LA BAULE',256,206,46,gold,.10,500)})
const stars=on(128,960,(c,r)=>{c.fillStyle='#f7f6f2';c.fillRect(0,0,128,960);for(let i=0;i<9;i++)spark(c,64+(i%2?22:-20)+8*(r()-.5),70+i*102,15+9*r(),gold)})
const lozenge=on(512,768,c=>{
 c.fillStyle='#16233f';c.fillRect(0,0,512,768);c.save();c.translate(256,384);c.rotate(PI/4);c.fillStyle='#f4f4f0';c.beginPath();c.roundRect(-158,-158,316,316,38);c.fill();c.restore()
 words(c,'Sel de',256,352,54,'#16233f',.02,500);words(c,'GUÉNAND',256,424,82,'#16233f',.02);c.strokeStyle='#16233f';c.lineWidth=9;c.beginPath();for(let x=0;x<=120;x+=6)c.lineTo(196+x,470+9*sin(x*.105));c.stroke()
})
const plinth=on(512,384,c=>{c.fillStyle='#cfd2d2';c.fillRect(0,0,512,384);words(c,'LA BAULE',256,150,104,'#24509a',.04);c.fillStyle='#24509a';c.fillRect(70,186,372,6);words(c,'STADE',256,262,62,'#24509a',.22,500);words(c,'FRANÇOIS ANDRÉ',256,330,58,'#24509a',.05,500)})
// The name of the town with a brush, for the boards over the white slats.
const hand:readonly Dots[]=[
 [[34,8],[14,60],[8,104],[22,112],[60,102]],[[104,66],[82,62],[70,84],[76,106],[96,102],[108,66],[104,98],[116,108],[128,100]],
 [[178,10],[160,64],[150,112]],[[170,14],[206,2],[218,24],[196,48],[176,54],[212,54],[222,84],[192,112],[156,110]],[[270,66],[248,62],[236,84],[242,106],[262,102],[274,66],[270,98],[282,108]],[[292,66],[288,98],[300,108],[320,92],[326,66],[322,98],[334,108]],[[366,6],[350,70],[348,104],[362,108]],[[374,92],[400,82],[400,64],[382,64],[372,90],[384,110],[412,98]]]
const brush=(c:Pen,x:number,y:number,s:number,ink:string,w:number)=>{for(const p of hand)stroke(c,p.map(([a,b])=>[x+(a-b*.12)*s,y+b*s] as const),w,ink,.6)}
const town=on(512,128,c=>{c.fillStyle='#f3f2ee';c.fillRect(0,0,512,128);brush(c,62,14,.88,'#1d2c57',9)})
const line=on(1024,256,c=>{c.fillStyle='#1b3f8f';c.fillRect(0,0,1024,256);words(c,'LA BAULE',512,118,112,'#f4f4f0',.08);for(let i=0;i<5;i++)spark(c,424+i*44,154,14,'#f4f4f0');words(c,'OFFICIEL DE FRANCE',512,222,54,'#f4f4f0',.08,500)})
const prize=on(1024,192,c=>{c.fillStyle='#f3f2ee';c.fillRect(0,0,1024,192);c.fillStyle='#b3242c';c.fillRect(0,0,1024,12);c.fillRect(0,180,1024,12);words(c,'GRAND PRIX DE LA VILLE DE',330,112,54,'#b3242c',.04,500);brush(c,640,34,.86,'#b3242c',10)})
const yard=on(512,512,c=>{
 c.fillStyle='#a8202b';c.fillRect(0,0,512,512);c.fillStyle='#f4f2ee';c.beginPath();c.moveTo(266,60);c.quadraticCurveTo(388,190,392,320);c.lineTo(266,320);c.fill();c.beginPath();c.moveTo(246,96);c.quadraticCurveTo(206,220,132,320);c.lineTo(246,320);c.fill();c.beginPath();c.moveTo(112,336);c.lineTo(404,336);c.quadraticCurveTo(372,382,326,384);c.lineTo(184,384);c.quadraticCurveTo(130,378,112,336);c.fill();words(c,'KERVADEC',256,458,72,'#f4f2ee',.05)})
const yardLine=on(1024,256,c=>{c.fillStyle='#a8202b';c.fillRect(0,0,1024,256);words(c,'CHANTIER KERVADEC',512,142,116,'#f4f2ee',.04);words(c,'VOILES ET BOIS · LE POULIGUEN',512,214,50,'#f4f2ee',.10,500)})
const clock=on(384,768,c=>{
 c.fillStyle='#12161f';c.fillRect(0,0,384,768);disc(c,192,300,118,undefined,'#e9e7e0',8);for(let i=0;i<12;i++){const a=i*PI/6;c.strokeStyle='#e9e7e0';c.lineWidth=i%3?4:9;c.beginPath();c.moveTo(192+96*sin(a),300-96*cos(a));c.lineTo(192+110*sin(a),300-110*cos(a));c.stroke()}
 c.lineCap='round';c.lineWidth=9;c.beginPath();c.moveTo(192,300);c.lineTo(192-56,300-34);c.moveTo(192,300);c.lineTo(192+42,300-76);c.stroke();words(c,'TRÉMAZAN',192,520,66,'#e9e7e0',.10);words(c,'DEPUIS 1887',192,568,30,'#e9e7e0',.22,500)})
export const pictures:Record<string,Cell>={coin:[0,6,2,2,coin],chest:[2,7,2,1,chest],town:[2,6.5,2,.5,town],line:[4,7,4,1,line],prize:[4,6.25,4,.75,prize],stars:[0,2,.4,3,stars],lozenge:[.5,3,2,3,lozenge],plinth:[2.6,4.4,2,1.5,plinth],yard:[4.7,4.2,2,2,yard],yardLine:[4,3,4,1,yardLine],clock:[2.6,.4,2,4,clock],
 'line La Baule':[4,2,4,1,line],'mark La Baule':[4.7,0,2,1.5,plinth]}

// ---- the wings, each drawn as the right one, outwards from the post
export type Baulois='hut'|'boat'|'trestles'|'keel'|'louvre'|'beacon'|'roundel'|'plinth'|'lozenge'|'loops'|'blade'|'stake'|'wicket'|'sailcloth'|'clockface'
const white=()=>coat(0xf5f5f1,.12),pine=()=>coat(0x1d4b3b,.28),bark=()=>M('wood',0x5a3a28,{rough:.9,wear:.45}),old=()=>M('wood',0x9a948a,{rough:.92,wear:.6}),sack=()=>M('iron',0x24282b,{rough:.8,wear:.3})
// What a man leaves on the foot of a wing so that the wind does not take it.
const bag=(k:Craft,x:number,z:number)=>{if(!k.low)k.ball(M('stone',0xa79b84,{rough:.95,wear:.2}),x,.05,z,[.15,.055,.10],8)}
const horse:Dots=[[-46,60],[-40,30],[-30,4],[-14,-22],[-6,-46],[-2,-62],[6,-50],[14,-62],[18,-44],[30,-26],[46,2],[54,20],[48,34],[36,34],[26,22],[10,16],[2,28],[4,46],[12,60]]
const shape=(p:Dots,x:number,y:number,s:number):P2[]=>p.map(([a,b]):P2=>[x+a*s,y-b*s]).reverse()
export const labaule:Record<Baulois,Wing>={
 // A hut from which the nets are let down: planks gone brown, a roof of tarred board that has bleached, four legs and a brace.
 hut({k,H},seed){
  const g=pine(),b=bark(),y=H-.30,h=.72,x0=.64,x1=1.19,d=.62;for(const x of [.36,1.12])for(const z of [-.24,.24])k.box(g,x,(y+.02)/2,z,.085,y-.02,.085,{b:.006})
  for(const z of [-.24,.24]){k.beam(g,[.36,.16],[1.12,y-.12],z,.055,.05,.004);k.box(g,.74,y*.52,z,.80,.075,.05,{b:.004});k.box(g,.74,y-.05,z,.92,.085,.07,{b:.005})}for(const x of [.36,1.12]){k.beam(g,[x,.10],[x,.16],0,.05,.40,.003);k.box(g,x,y*.52,0,.05,.075,.46,{b:.004})}k.box(old(),.86,y+.005,0,.72,.035,.74,{b:.004})
  // The hut: upright boards of uneven width, one is newer than the rest.
  const n=k.low?4:8,top=(x:number)=>y+h-.15*(x1-x)/(x1-x0);for(let i=0;i<n;i++){const a=x0+(x1-x0)*i/n,c=x0+(x1-x0)*(i+1)/n-.006,m=i===(seed*3+2)%n?M('wood',0x7d553a,{rough:.85,wear:.3}):b;for(const z of [-d/2,d/2])k.cut(m,[[a,y+.02],[c,y+.02],[c,top(c)],[a,top(a)]],z,.022,{b:.002})}
  for(const [x,t] of [[x0+.005,top(x0)],[x1-.005,top(x1)]] as const){const q=k.low?3:7;for(let i=0;i<q;i++)k.box(b,x,(y+.02+t)/2,-d/2+d*(i+.5)/q,.022,t-y-.02,d/q-.006,{b:.002})}
  k.beam(old(),[x0-.055,top(x0)-.004],[x1+.035,top(x1)+.020],0,.030,d+.16,.004);if(!k.low)for(let i=0;i<4;i++)k.beam(bark(),[x0-.055,top(x0)+.016],[x1+.035,top(x1)+.040],-d/2-.02+(d+.04)*i/3,.012,.03,.002)
  for(const z of [-d/2-.013,d/2+.013]){k.box(sack(),x0+.36,y+.31,z,.17,.17,.006,{b:.001});k.box(old(),x0+.36,y+.31,z,.022,.18,.012,{b:.001});k.box(old(),x0+.36,y+.215,z,.21,.022,.024,{b:.002})}
 },
 // A dinghy that children learn in, cut from board: the hull with its waves, a mast, two sails sewn from four colours.
 boat({k,H},seed){
  const c=[0xd6332b,0x1f62b8,0xf0c02a,0x2b9a4b].map(v=>coat(v)),hull=coat(0x2f7fb0),w=white(),n=k.low?6:12,s=(i:number)=>c[(i+seed)%4],mast=.62,h=H+.03
  k.cut(w,[[.10,.12],[1.10,.12],[1.24,.36],[.05,.33]].map(([a,b]):P2=>[a,b]),0,.085,{b:.006});k.cut(hull,[[.03,.03],[1.22,.03],...Array.from({length:n+1},(_,i):P2=>{const t=1-i/n;return [.03+1.19*t,.155+.030*sin(t*15+seed)]})],0,.112,{b:.004})
  // The sails: bands that follow the boom, the seams a finger apart.
  const strip=(x0:number,x1:number,y0:number,tip:P2,m:number,z:number)=>{for(let i=0;i<m;i++){const a=i/m+.004,b=(i+1)/m-.004,L=(t:number,x:number):P2=>[x+(tip[0]-x)*t,y0+(tip[1]-y0)*t];k.cut(s(i*3+(x1>mast?1:0)),[L(a,x0),L(a,x1),L(b,x1),L(b,x0)],z,.026,{b:.002})}}
  strip(mast+.03,1.16,.43,[mast+.045,h],k.low?3:5,-.01);strip(.27,mast-.05,.45,[mast-.035,h-.24],k.low?2:4,.02);k.rod(w,[mast,.16,0],[mast,h+.01,0],.020,.015,k.low?5:9);k.rod(w,[mast,.40,0],[1.18,.42,0],.014,.012,k.low?4:7)
  for(const x of [.24,1.0])k.box(hull,x,.03,0,.09,.05,.62,{b:.008})
 },
 // Four legs, braces on every side, and a roof of open rafters over them.
 trestles({k,H},seed){
  const m=pine(),x0=.32,x1=1.06,h=H-.10,Z=.27;for(const x of [x0,x1])for(const z of [-Z,Z])k.box(m,x,h/2,z,.080,h,.080,{b:.006})
  for(const z of [-Z,Z]){for(const [y,t] of [[.14,.07],[h*.52,.07],[h-.04,.09]] as const)k.box(m,(x0+x1)/2,y,z,x1-x0+.10,t,.055,{b:.004});for(const [a,b] of [[.18,h*.52-.03],[h*.52+.03,h-.09]] as const){k.beam(m,[x0+.04,a],[x1-.04,b],z+.012,.050,.030,.003);k.beam(m,[x1-.04,a],[x0+.04,b],z-.022,.050,.030,.003)}}
  for(const x of [x0,x1])k.in(x,0,0,()=>{for(const [a,b] of [[.18,h*.52-.03],[h*.52+.03,h-.09]] as const){k.beam(m,[-Z+.04,a],[Z-.04,b],.012,.050,.030,.003);k.beam(m,[Z-.04,a],[-Z+.04,b],-.022,.050,.030,.003)}for(const y of [.14,h*.52,h-.04])k.box(m,0,y,0,2*Z-.06,.07,.05,{b:.004})},{ry:PI/2})
  // The ridge runs away from the poles, five pairs of rafters lean on it.
  const c=.98,top=H+.50,n=k.low?3:5;for(let i=0;i<n;i++){const z=-Z-.05+(2*Z+.10)*i/(n-1);k.beam(m,[c-.36,h-.02],[c,top],z,.062,.045,.004);k.beam(m,[c+.24,h-.02],[c,top],z,.062,.045,.004);if(i%2===0)k.box(m,c,h+.30,z,.36,.05,.035,{b:.003})}k.box(m,c,top+.005,0,.075,.06,2*Z+.26,{b:.005});for(const s of [-1,1])k.box(m,c+(s<0?-.18:.12),(h+top)/2+.02,0,.05,.04,2*Z+.18,{b:.003})
  bag(k,x1-.06,.36*(seed%2?1:-1))
 },
 // Three horns one before the other, sea blue, yellow and green, on a white post.
 keel({k,H},seed){
  const n=k.low?8:20,horn=(x:number,h:number,w:number,bend:number):P2[]=>{const a:P2[]=[],b:P2[]=[];for(let i=0;i<=n;i++){const t=i/n,X=x+bend*(1-(1-t)**1.7)+.04*sin(t*PI*2.2),W=w*(1-t)**.62*(1-.18*sin(t*PI*3));a.push([X,.07+(h-.07)*t]);if(t<1)b.push([X+W+.004,.07+(h-.07)*t])}return [...b,...a.reverse()]}
  const o=seed%2;for(const [x,h,w,e,z,c] of [[.30,H+.02,.52,.20,-.040,0x2c9f86],[.27,H+.02,.36,.10,0,o?0xf2c935:0x2a86c8],[.255,H-.20,.20,.03,.036,o?0x2a86c8:0xf2c935]] as const)k.cut(coat(c),horn(x,h,w,e),z,.032,{b:.004})
  k.box(coat(0x2a86c8),.62,.045,0,.86,.07,.16,{b:.010});k.turn(coat(0xf2c935),[[.0,-.09],[.12,-.09],[.12,.09],[0,.09]],.98,.13,0,{n:k.low?8:20,rx:PI/2});feet(k,white(),[.36,.92],.70,.07,.09)
 },
 // White slats, a hand high, bent round like a barrel; the name of the town on the topmost board.
 louvre({k,H},seed,pic){
  const m=white(),n=k.low?7:16,x=.72,w=.40,h=H-.02,y1=h-.24;k.box(coat(0x6f7f94),x,(y1+.05)/2,0,.62,y1-.05,.16,{b:.004})
  for(let i=0;i<n;i++){const y=.09+(y1-.09)*(i+.5)/n,t=(y1-.09)/n*.80,j=.006*sin(i*7.3+seed);k.skin(m,k.low?6:14,1,(u,v)=>{const a=PI*(1.06*u-.03);return [x+j-(w+.012*(1-v))*cos(a),y-t/2+t*v,.02+(.205+.018*(1-v))*sin(a)]},{t:.006});k.skin(m,k.low?6:14,1,(u,v)=>{const a=PI*(1.06*u-.03);return [x+j+(w+.012*(1-v))*cos(a),y-t/2+t*v,-.02-(.205+.018*(1-v))*sin(a)]},{t:.006})}
  k.box(m,x,h-.115,0,.86,.225,.46,{b:.010});both(k,art(pic('town')),x,h-.115,.2315,.80,.20);k.box(m,x,.045,0,.86,.08,.50,{b:.010})
 },
 // On one side a navy tower that grows broad at its head and foot, on the other rings of turquoise tube like a wave that rolls in.
 beacon({k,H},seed){
  const navy=coat(0x1c3f66,.12),aqua=coat(0x35c3c0,.08),n=k.low?10:26
  if(!turned(k)){k.turn(navy,[[.0,0],[.25,0],[.25,.05],[.205,.10],[.165,.36],[.150,H*.55],[.155,H-.36],[.185,H-.15],[.245,H-.09],[.245,H-.01],[0,H]],.56,0,0,{n});k.turn(navy,[[0,0],[.21,0],[.21,.05],[.17,.10],[.135,.34],[.125,H*.52],[.13,H-.44],[.155,H-.24],[.205,H-.19],[.205,H-.12],[0,H-.11]],1.02,0,-.12,{n});return}
  const m=k.low?4:7;for(let i=0;i<m;i++){const y=.13+(H-.24)*i/(m-1),R=.43-.07*Math.abs(sin(i*1.9+seed)),X=.76+.05*sin(i*2.3+seed),t=.055*sin(i*1.7+.6);tube(k,aqua,v=>{const a=PI*(.18+1.70*v)+i*.5;return [X+R*cos(a),y+t*cos(a),.30*sin(a)]},v=>.030*Math.max(.25,Math.sin(PI*Math.min(1,.12+.9*v))),k.low?12:30,k.low?4:8,1)}
  k.box(aqua,.31,H/2,0,.07,H-.03,.07,{b:.006});k.box(aqua,.76,.035,0,1.0,.06,.44,{b:.010});k.rod(aqua,[.80,.05,-.10],[.80,H-.05,-.10],.022,.022,k.low?5:9)
 },
 // A square white post with gold stars on it and at its foot a disc on a chest.
 roundel({k,H},seed,pic){
  const m=white(),n=k.low?14:34,R=.315,y=.24+R;for(const [x,z,h] of [[.36,-.06,H],[1.02,-.14,H-.10]] as const){k.box(m,x,h/2,z,.17,h,.17,{b:.008});if(k.low)continue;for(const s of [1,-1])k.in(x,h/2+.03,z+s*.0858,()=>k.face(art(pic('stars')),0,0,0,.13,h-.14,{}),{ry:s<0?PI:0})}
  k.cut(m,ellipse(.70,y,R,R,n),.09,.060,{b:.008});both(k,art(pic('coin'),.35),.70,y,.1215,.44,.44);k.skin(art(pic('coin'),.35),n,k.low?1:2,(u,v)=>{const t=2*PI*u;return [.70+R*.97*v*cos(t),y+R*.97*v*sin(t),.1213]},{back:false,uv:(u,v)=>[.5+.5*v*cos(2*PI*u)*(turned(k)?-1:1),.5+.5*v*sin(2*PI*u)]})
  k.box(m,.70,.115,.06,.88,.23,.30,{b:.012});both(k,art(pic('chest')),.70,.118,.2115,.42,.20);void seed
 },
 // Pale grey, two blocks of different width, and a white head with a mane of blue and red on top.
 plinth({k,H},seed,pic){
  const g=coat(0xc6cac9,.10),w=white(),y=min(H-.52,.96),s=.0056,X=.70;k.box(g,X,.05,0,.94,.10,.52,{b:.014});k.box(g,X,y*.42,0,.78,y*.66,.30,{b:.014});k.box(g,X,y*.86,0,.90,y*.24,.38,{b:.018});both(k,art(pic('plinth',[0,.45,1,.55])),X,y*.86,.1915,.60,y*.21);both(k,art(pic('plinth',[0,0,1,.52])),X,y*.44,.1515,.64,.26)
  const o=shape(horse,X+.02,y+60*s,s*1.02);k.cut(w,o,0,.085,{b:.014});for(const z of [.046,-.046])for(const [i,c] of [0x24509a,0xf5f5f1,0xc22c33,0x24509a].entries())k.bar(coat(c),([[-8+i*5,-44+i*9],[-20+i*5,-10+i*8],[-34+i*6,22+i*6],[-40+i*8,54]] as Dots).map(([a,b]):P2=>[X+.02+a*s,y+60*s-b*s]),z,.016,.008);for(const z of [.050,-.050])k.turn(sack(),[[.010,0],[0,.003]],X+.02+15*s,y+60*s+20*s,z,{n:7,rx:z>0?PI/2:-PI/2});void seed
 },
 // A thick navy board that leans on two feet, the white lozenge fills it from edge to edge.
 lozenge({k,H},seed,pic){
  const m=coat(0x16233f,.08),h=H-.03;k.box(m,.72,h/2+.05,0,.88,h-.10,.24,{b:.016});both(k,art(pic('lozenge',[0,.12,1,.76])),.72,h/2+.05,.1215,.84,h-.20);for(const x of [.38,1.06])k.box(m,x,.05,0,.14,.10,.74,{b:.020});if(!k.low)for(const x of [.38,1.06])for(const z of [-.30,.30])k.turn(M('zinc',0xa9afb2,{rough:.4,metal:.7}),[[.018,0],[.018,.01],[0,.014]],x,.10,z,{n:6});void seed
 },
 // Violet tube, blown up hard, knotted in loops as high as the poles.
 loops({k,H},seed){
  const v=M('paint',0x6b35b5,{rough:.16,wear:.02}),n=k.low?18:46,q=k.low?6:12;for(const [x,z,h,d] of [[.52,.06,H-.02,1],[.93,-.08,H-.26,-1]] as const)tube(k,v,t=>{const a=2*PI*t;return [x+.185*sin(2*a+.3*d)+.02*sin(a*5+seed),.10+(h-.20)*(.5-.5*cos(a)),z+.12*sin(a*3)*d]},t=>.064+.010*sin(t*PI*22),n,q)
  k.box(white(),.70,.03,0,.98,.05,.56,{b:.010});k.box(white(),.31,H/2,-.02,.05,H-.04,.05,{b:.004})
 },
 // Blades that lean outwards: white with a red head and a black edge.
 blade({k,H},seed){
  const w=white(),r=coat(0xc8202a),d=coat(0x17191d);for(const [x,z,h,a] of [[.30,.07,H,.09],[.70,-.07,H-.16,.14]] as const){const o=(y0:number,y1:number,g=0):P2[]=>{const X=(y:number)=>x+a*y,W=(y:number)=>.20+.10*(1-y/h);return [[X(y0)+g,y0],[X(y0)+W(y0)-g,y0],[X(y1)+W(y1)-g,y1],[X(y1)+g,y1]]};k.cut(d,o(.05,h),z,.060,{b:.004});k.cut(w,o(.09,h*.70,.026),z,.068,{b:.003});k.cut(r,o(h*.73,h-.03,.026),z,.068,{b:.003});if(!k.low)for(const s of [1,-1])for(let i=0;i<3;i++)k.bar(d,[[x+a*h*.3+.06,h*(.30+.11*i)],[x+a*h*.3+.20,h*(.33+.11*i)]],z+s*.035,.022,.004)}
  feet(k,d,[.42,.86],.80,.07,.09);bag(k,.86,.30*(seed%2?-1:1))
 },
 // Two heavy posts the colour of brick, nothing on them. What catches the eye there is the flowers.
 stake({k,H},seed){
  const m=M('wood',0x7a3a2b,{rough:.62,wear:.22});for(const [x,z,h] of [[.37,.02,H],[.90,-.06,H-.03-.02*(seed%2)]] as const){k.box(m,x,h/2,z,.20,h,.20,{b:.010});k.box(m,x,h+.008,z,.23,.03,.23,{b:.006});k.box(m,x,.05,z,.30,.10,.44,{b:.012})}for(const y of [.42,H*.70])k.box(m,.635,y,-.02,.36,.12,.045,{b:.005})
 },
 // White laths laid crosswise in a frame, with a taller post.
 wicket({k,H},seed){
  const m=white(),x0=.29,x1=1.17,h=min(H-.10,1.02),n=k.low?3:6;k.box(m,x0,(H+.03)/2,0,.085,H+.0,.085,{b:.007});k.turn(m,[[.0,.0],[.036,.0],[.04,.03],[.0,.062]],x0,H-.02,0,{n:8});k.box(m,x1,h/2+.05,0,.075,h+.06,.075,{b:.006});for(const y of [.16,h])k.box(m,(x0+x1)/2,y,0,x1-x0,.065,.05,{b:.005})
  const W=x1-x0-.08,D=h-.24,s=W/n;for(let i=-Math.ceil(D/s);i<n;i++){const a=x0+.04+i*s,c0=max(0,-i*s),c1=min(D,W-i*s);if(c1-c0<.03)continue;k.beam(m,[a+c0,.20+c0],[a+c1,.20+c1],.012,.034,.014,.002);k.beam(m,[x0+x1-a-c0,.20+c0],[x0+x1-a-c1,.20+c1],-.012,.034,.014,.002)}feet(k,m,[x0,x1],.72,.08,.08);void seed
 },
 // The red board of the boatyard with its two sails.
 sailcloth({k,H},seed,pic){
  const r=coat(0xa8202b),h=H-.02;for(const [x,z,w,g] of [[.52,.05,.50,h],[1.01,-.08,.36,h-.10]] as const){k.box(r,x,g/2+.04,z,w,g-.08,.20,{b:.010});k.box(sack(),x,.03,z,w+.06,.05,.42,{b:.008});if(x<.6)k.in(0,0,z,()=>both(k,art(pic('yard')),x,g-.36,.1015,.47,.47));else if(!k.low)for(const s of [1,-1])k.in(x,g*.5,z+s*.1015,()=>k.face(art(pic('yardLine')),0,0,0,.96,.24,{rz:PI/2}),{ry:s<0?PI:0,flip:turned(k)})}void seed
 },
 // A white frame, black board, the face of a clock.
 clockface({k,H},seed,pic){
  const w=white(),h=H-.02,x=.70,W=.70;k.box(coat(0x12161f),x,h/2+.10,0,W-.06,h-.26,.05,{b:.003});for(const s of [-1,1]){k.box(w,x+s*W/2,h/2+.03,0,.08,h-.02,.10,{b:.007});k.box(w,x+s*W/2,.045,0,.12,.09,.66,{b:.012})}for(const y of [.24,h-.02])k.box(w,x,y,0,W-.05,.085,.09,{b:.006});both(k,art(pic('clock',[0,.22,1,.62])),x,h*.60,.0265,.62,.62*1.24*.62/.62*.62/.62);k.box(w,.30,H/2,-.03,.05,H,.05,{b:.004});void seed
 }
}
void arc;void round
// ---- under the poles
export function floor(form:Baulois,{k,w,F}:Job,pic:Pic):boolean{
 const h=F-.015,W=2*w-.03,foot=()=>{for(const x of [-w*.7,w*.7])k.box(M('wood',0x7b6852,{rough:.85,wear:.6}),x,.02,.02,.07,.04,.46,{b:.006})}
 const board=(name:string,m:Mat,H1:number,ratio:number)=>{k.box(m,0,H1/2+.01,.02,W,H1-.02,.045,{b:.004});const t=H1-.05,x=min(W-.05,t*ratio);for(const s of [1,-1])k.in(0,H1/2+.01,.02+s*.0235,()=>k.face(art(pic(name)),0,0,0,x,x/ratio),{ry:s<0?PI:0});foot();return true}
 if(form==='wicket')return board('prize',coat(0xf3f2ee),min(h,.44),5.33)
 if(form==='boat'||form==='plinth'||form==='lozenge'||form==='clockface')return board('line',coat(0x1b3f8f),min(h,.50),4)
 if(form==='sailcloth')return board('yardLine',coat(0xa8202b),min(h,.46),4)
 if(form==='trestles'||form==='hut'){const m=form==='hut'?bark():pine(),H1=min(h,.60),n=max(2,round(W/.72));for(const y of [.07,H1-.04])k.box(m,0,y,.02,W,.08,.06,{b:.005});for(let i=0;i<=n;i++)k.box(m,-W/2+.04+(W-.08)*i/n,H1/2,.02,.08,H1-.04,.066,{b:.005});for(let i=0;i<n;i++){const a=-W/2+.08+(W-.08)*i/n,b=a+(W-.08)/n-.08;k.beam(m,[a,.11],[b,H1-.08],.032,.05,.026,.003);k.beam(m,[b,.11],[a,H1-.08],.004,.05,.026,.003)}return true}
 const [a,b]=({keel:[0x2a86c8,0xf2c935],louvre:[0xf5f5f1,0x1d2c57],beacon:[0x35c3c0,0x1c3f66],roundel:[0xf5f5f1,0xb08d45],loops:[0xf5f5f1,0x6b35b5],blade:[0xc8202a,0xf5f5f1],stake:[0x7a3a2b,0xe9e0d0]} as Record<string,[number,number]>)[form],H1=min(h,.50),n=max(1,round(H1/.17))
 for(let i=0;i<n;i++)k.box(coat(i%2?b:a),0,.03+(H1-.03)*(i+.5)/n,.01+.012*(i%2),W-.03*(i%2),(H1-.03)/n-.024,.028,{b:.004});for(const x of [-w*.62,w*.58])k.box(M('wood',0x7b6852,{rough:.85,wear:.6}),x,H1/2,-.018,.06,H1-.02,.03,{b:.003});return true
}
