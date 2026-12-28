// The fences of the Chantilly Classic, after photographs of 2022 to 2026: two white discs with a knot of rings, frames of
// honey-coloured timber, surfboards on end, dancers in blue, a horse's head with a red edge, dark green piers with
// carving, an arch with a monogram, black pillars with the name on end, rust-brown planks with horses on them, the
// Great Stables in small, a medal in navy, glowing orange arches. The marks of the real firms are left out: what is
// written here is the place itself.
import {M,type Craft,type Mat,type P2} from './fences-craft'
import {arc,cos,feet,min,PI,round,sin,type Job} from './fences-parts'
import {art,both,coat,disc,ellipse,on,scroll,turned,type Cell,type Pic,type Wing} from './versailles-fences'
import {script,stroke,type Dots} from './chantilly-cloth'

type Pen=CanvasRenderingContext2D
const face='"Barlow Condensed","Arial Narrow",Arial,sans-serif'
const words=(c:Pen,t:string,x:number,y:number,size:number,ink:string,gap=.06,weight=600)=>{c.fillStyle=ink;c.textAlign='center';c.textBaseline='alphabetic';c.font=`${weight} ${size}px ${face}`;c.letterSpacing=size*gap+'px';c.fillText(t,x+size*gap/2,y)}
// ---- the pictures
// Five rings that hold each other: drawn with a broad pen, always a little open.
const knot=on(512,512,c=>{
 c.fillStyle='#f6f6f4';c.fillRect(0,0,512,512);const X=256,Y=256,ink='#5d6467'
 for(let i=0;i<5;i++){const a=-PI/2+i*2*PI/5;disc(c,X+84*cos(a),Y+84*sin(a),106,undefined,ink,17)}
 disc(c,X,Y,222,undefined,ink,13);disc(c,X,Y,44,'#f6f6f4',ink,13)
})
const panel=on(512,256,c=>{c.fillStyle='#f6f6f4';c.fillRect(0,0,512,256);words(c,'CHANTILLY',256,138,118,'#5d6467',.03);words(c,'LE DOMAINE',256,204,48,'#5d6467',.16,500)})
const plank=on(1024,256,c=>{c.fillStyle='#ededea';c.fillRect(0,0,1024,256);c.strokeStyle='#5d6467';c.lineWidth=9;c.strokeRect(14,14,996,228);words(c,'DOMAINE DE CHANTILLY',512,122,96,'#4f565a',.05);words(c,'GRANDES ÉCURIES · CHÂTEAU · PARC',512,200,56,'#5d6467',.06,500)})
// Two boards from the beach: a sunset with a palm, a wave.
const palm=on(256,960,(c,r)=>{
 const g=c.createLinearGradient(0,0,0,960);g.addColorStop(0,'#f6c33a');g.addColorStop(.42,'#ee7a26');g.addColorStop(.74,'#d8432c');g.addColorStop(1,'#7c2447');c.fillStyle=g;c.fillRect(0,0,256,960);disc(c,150,400,66,'#fbe08a')
 for(let i=0;i<22;i++){c.fillStyle=`rgba(255,226,150,${.10+.14*r()})`;c.fillRect(256*r()-40,560+300*r(),60+90*r(),5)}
 stroke(c,[[96,980],[104,760],[118,560],[150,380]],20,'#2a1626',.15);for(let i=0;i<9;i++){const a=PI*(1.02+i*.115)+(i%2)*.08,l=96+22*r();stroke(c,[[150,384],[150+l*.55*cos(a),372+l*.62*sin(a)],[150+l*1.05*cos(a),392+l*.30*sin(a)+34]],15,'#2a1626',.7)}
 c.fillStyle='#fbf3e4';c.fillRect(124,0,8,960)
})
const wave=on(256,960,(c,r)=>{
 c.fillStyle='#f3efe4';c.fillRect(0,0,256,960);const t=['#0f4f86','#1c78ae','#46a7cf','#9ed3e2'];for(let i=0;i<9;i++){c.fillStyle=t[i%4];c.beginPath();const y=300+i*76;c.moveTo(0,960);for(let x=0;x<=256;x+=8)c.lineTo(x,y+34*sin(x*.023+i*1.7)+12*sin(x*.06+i));c.lineTo(256,960);c.fill()}
 stroke(c,[[20,330],[70,214],[158,190],[204,256],[168,312],[122,286]],34,'#1c78ae',.35);stroke(c,[[34,322],[82,232],[156,212],[186,256]],9,'#f3efe4',.6);for(let i=0;i<40;i++)disc(c,60+140*r(),180+90*r(),2+4*r(),'#f8f6ee')
 c.fillStyle='#0f4f86';c.fillRect(124,0,8,170)
})
// Black pillar, the word stands on end.
const pillar=on(200,960,c=>{c.fillStyle='#17181c';c.fillRect(0,0,200,960);c.save();c.translate(100,500);c.rotate(-PI/2);c.fillStyle='#f4f4f1';c.textAlign='center';c.textBaseline='middle';c.font=`800 150px ${face}`;c.letterSpacing='22px';c.fillText('ÉCURIES',11,8);c.restore();words(c,'CHANTILLY',100,74,38,'#f4f4f1',.10);c.fillStyle='#3fb5ac';c.fillRect(24,90,152,5)})
const post_=on(160,960,c=>{c.fillStyle='#f7f6f3';c.fillRect(0,0,160,960);c.save();c.translate(80,480);c.rotate(-PI/2);c.fillStyle='#b01f2e';c.textAlign='center';c.textBaseline='middle';c.font=`700 118px ${face}`;c.letterSpacing='34px';c.fillText('CHANTILLY',17,6);c.restore();c.fillStyle='#b01f2e';c.fillRect(0,0,160,16);c.fillRect(0,944,160,16)})
// The middle of the Great Stables as a painter of scenery has it: slate, stone, the great door.
const ecurie=on(768,640,(c,r)=>{
 c.fillStyle='#d9c69c';c.fillRect(0,0,768,640);c.fillStyle='#46618a';c.beginPath();c.moveTo(0,250);c.lineTo(26,176);c.lineTo(742,176);c.lineTo(768,250);c.fill();c.beginPath();c.moveTo(206,270);c.lineTo(230,92);c.lineTo(300,18);c.lineTo(468,18);c.lineTo(538,92);c.lineTo(562,270);c.fill();c.strokeStyle='rgba(20,34,66,.35)';c.lineWidth=2;for(let y=30;y<250;y+=13){c.beginPath();c.moveTo(0,y);c.lineTo(768,y);c.stroke()}
 c.fillStyle='#e8d9b4';c.beginPath();c.moveTo(262,640);c.lineTo(262,300);c.arc(384,300,122,PI,0);c.lineTo(506,640);c.fill();c.strokeStyle='#a98f5c';c.lineWidth=7;for(const q of [122,104]){c.beginPath();c.arc(384,300,q,PI,0);c.stroke()}
 // Three horses in relief over the door.
 for(const x of [330,384,436])stroke(c,[[x-34,284],[x-10,262],[x+12,250],[x+22,226],[x+34,236]],15,'#c3ab78',.3);c.fillStyle='#7d4a3a';c.beginPath();c.moveTo(322,640);c.lineTo(322,430);c.arc(384,430,62,PI,0);c.lineTo(446,640);c.fill();c.strokeStyle='#c9a98c';c.lineWidth=4;c.beginPath();c.moveTo(384,370);c.lineTo(384,640);c.stroke()
 for(const x of [44,126,590,672]){c.fillStyle='#2f3a46';c.beginPath();c.moveTo(x,560);c.lineTo(x,370);c.arc(x+27,370,27,PI,0);c.lineTo(x+54,560);c.fill();c.strokeStyle='#eee2c2';c.lineWidth=8;c.stroke();c.fillStyle='#e8d9b4';c.beginPath();c.arc(x+27,212,24,PI,0);c.lineTo(x+51,246);c.lineTo(x+3,246);c.fill();c.fillStyle='#2f3a46';c.fillRect(x+13,206,28,38)}
 c.fillStyle='#b79c66';c.fillRect(0,250,262,14);c.fillRect(506,250,262,14);c.fillRect(0,606,262,34);c.fillRect(506,606,262,34);c.fillStyle='rgba(90,66,30,.10)';for(let i=0;i<120;i++)c.fillRect(768*r(),270+370*r(),46*r(),3)
})
const mono=on(420,560,c=>{
 c.fillStyle='#e9dcc4';c.fillRect(0,0,420,560);c.strokeStyle='#5b3a24';c.lineWidth=10;c.strokeRect(20,20,380,520);for(const s of [-1,1]){c.lineWidth=26;c.beginPath();c.arc(210+s*34,226,92,s>0?.9:PI-.9+PI*0,s>0?2*PI-.9:PI+.9,s<0);c.stroke()}
 c.lineWidth=5;disc(c,210,226,150,undefined,'#5b3a24',7);words(c,'CHANTILLY',210,456,72,'#5b3a24',.06);words(c,'OISE',210,506,38,'#5b3a24',.30,500)
})
// Where a horse stands or trots: the outline only, as it is sawn from a sheet.
const trot:Dots=[[-52,2],[-46,-10],[-30,-15],[-8,-12],[12,-15],[26,-22],[36,-38],[42,-46],[45,-53],[49,-46],[58,-40],[67,-28],[63,-22],[54,-26],[48,-24],[42,-12],[37,0],[36,8],[48,14],[60,20],[58,30],[53,38],[49,36],[53,27],[40,24],[28,16],[26,30],[28,44],[24,58],[18,58],[20,44],[16,30],[10,14],[-12,14],[-24,12],[-32,22],[-26,34],[-34,48],[-42,54],[-46,50],[-38,42],[-38,32],[-46,24],[-50,34],[-60,42],[-62,54],[-70,54],[-68,38],[-60,28],[-56,14],[-60,4],[-72,12],[-78,28],[-82,22],[-76,4],[-62,-6]]
const head:Dots=[[-40,60],[-34,26],[-20,-6],[-8,-32],[-6,-56],[2,-46],[10,-60],[14,-42],[26,-26],[44,2],[52,20],[46,32],[34,32],[24,22],[8,18],[2,30],[8,60]]
const horses=on(1024,256,c=>{c.fillStyle='#8a4a2a';c.fillRect(0,0,1024,256);const f=(x:number,y:number,s:number,ink:string)=>{c.fillStyle=ink;c.beginPath();trot.forEach(([a,b],i)=>i?c.lineTo(x+a*s,y+b*s):c.moveTo(x+a*s,y+b*s));c.fill()};f(200,120,1.75,'#efe2c8');f(500,124,1.6,'#2c1a12');f(806,120,1.75,'#efe2c8')})
const medal=on(420,520,c=>{
 c.fillStyle='#18284e';c.fillRect(0,0,420,520);const ink='#e8d9b8',P=(x:number,y:number,s:number)=>{c.fillStyle=ink;c.beginPath();head.forEach(([a,b],i)=>i?c.lineTo(x+a*s,y+b*s):c.moveTo(x+a*s,y+b*s));c.fill()};P(200,226,2.1);c.strokeStyle='#18284e';c.lineWidth=6;c.beginPath();c.moveTo(176,226);c.lineTo(286,250);c.moveTo(214,150);c.lineTo(232,250);c.stroke();words(c,'CHANTILLY',210,410,50,ink,.12)
})
const signature=on(1024,256,c=>{c.fillStyle='#6b1a3a';c.fillRect(0,0,1024,256);script(c,150,178,78,'#f4efee')})
export const pictures:Record<string,Cell>={knot:[0,6,2,2,knot],panel:[2,7,2,1,panel],plank:[4,7,4,1,plank],horses:[4,6,4,1,horses],'line Chantilly':[4,5,4,1,signature],'mark Chantilly':[2,5,1.5,2,mono],medal:[0,3.6,1.6,2,medal],palm:[0,.5,.8,3,palm],wave:[.9,.5,.8,3,wave],pillar:[1.8,.5,.625,3,pillar],post:[2.6,.5,.5,3,post_],ecurie:[4,2,2.4,2,ecurie]}

// A picture laid flat on a disc that is drawn from its middle outwards, on the front (s=1) or on the back.
export const flat=(k:Craft,s:number)=>(u:number,v:number):P2=>{const t=2*PI*(s>0?u:1-u);return [.5+.5*v*cos(t)*((s>0)!==turned(k)?1:-1),.5+.5*v*sin(t)]}
// ---- the wings, each drawn as the right one, outwards from the post
export type Domaine='discs'|'ladder'|'boards'|'dancers'|'mare'|'carved'|'monogram'|'pillar'|'planks'|'rosette'|'ecurie'|'post'|'glow'
const white=()=>coat(0xf5f5f2,.10),honey=()=>M('wood',0xd08a35,{rough:.5,wear:.18}),grey=()=>coat(0x5d6467)
const shape=(p:Dots,x:number,y:number,s:number,flip=1):P2[]=>{const o=p.map(([a,b]):P2=>[x+flip*a*s,y-b*s]);let e=0;for(let i=0;i<o.length;i++){const [a,b]=o[i],[c,d]=o[(i+1)%o.length];e+=a*d-c*b}return e<0?o.reverse():o}
export const chantilly:Record<Domaine,Wing>={
 discs({k,H},seed,pic){
  // The near disc and a second one behind it further in, a base like a chest.
  const m=white(),n=k.low?14:34,R=.43,y=H-R+.03,W=pic('knot',[.04,.04,.92,.92]);for(const [x,z] of [[.80,.07],[.60,-.09]] as const){k.cut(m,ellipse(x,min(y,H-R+(x>.7?.10:.02)),R,R,n),z,.032,{b:.004});const Y=min(y,H-R+(x>.7?.10:.02));for(const s of [1,-1])k.skin(art(W),n,k.low?1:2,(u,v)=>{const t=2*PI*(s>0?u:1-u);return [x+R*.985*v*cos(t),Y+R*.985*v*sin(t),z+s*.0185]},{back:false,uv:flat(k,s)})}
  k.box(m,.72,.30,0,.98,.56,.22,{b:.010});both(k,art(pic('panel')),.72,.31,.1115,.92,.46);for(const x of [.26,1.18])k.box(grey(),x,.05,0,.07,.09,.86,{b:.02});void seed
 },
 ladder({k,H},seed){
  // Two uprights a hand apart, rungs, a cross in every second field.
  const m=honey(),h=H+.01,x0=.30,x1=.96,n=4;for(const x of [x0,x1]){k.box(m,x,h/2+.03,0,.082,h-.05,.082,{b:.007});k.box(m,x,h+.005,0,.10,.03,.10,{b:.006})}for(let i=0;i<=n;i++)k.box(m,(x0+x1)/2,.14+(h-.24)*i/n,0,x1-x0-.08,.07,.052,{b:.005})
  for(let i=0;i<n;i++){const a=.14+(h-.24)*i/n+.035,b=.14+(h-.24)*(i+1)/n-.035;if((i+seed)%2)k.beam(m,[x0+.04,a],[x1-.04,b],0,.05,.036,.004);else k.beam(m,[x1-.04,a],[x0+.04,b],0,.05,.036,.004)}feet(k,m,[x0,x1],.76,.08,.085)
 },
 boards({k,H},seed,pic){
  // Two boards stand in a rack of white tube, one is taller.
  const n=k.low?10:26;for(const [i,[x,z,h,w]] of ([[.42,-.05,H-.02,.205],[.90,.06,H+.34,.235]] as const).entries()){
   const o=Array.from({length:2*n},(_,j):P2=>{const t=2*PI*j/(2*n),s=sin(t);return [x+w*cos(t)*(1-.10*s)*(1-.25*Math.max(0,s)**3),.06+(h-.06)/2+(h-.06)/2*Math.sign(s)*Math.abs(s)**.86]}),name=(i+seed)%2?'palm':'wave';k.cut(white(),o,z,.055,{b:.016})
   // The picture lies on it in strips that follow the outline.
   const N=k.low?8:20,at=(v:number)=>{const s=v*2-1,q=Math.sign(s)*Math.abs(s)**(1/.86);return w*Math.sqrt(Math.max(0,1-q*q))*(1-.10*q)*(1-.25*Math.max(0,q)**3)*.93};for(const s of [1,-1])k.skin(art(pic(name),.18),2,N,(u,v)=>{const V=.015+.97*v,e=at(V);return [x+s*e*(2*u-1),.06+(h-.06)*V,z+s*.0292]},{back:false,uv:(u,v)=>[.5+at(.015+.97*v)/w/2*(2*u-1)*(turned(k)?-1:1),.015+.97*v]})
   k.box(white(),x,.03,z,.30,.05,.50,{b:.012})
  }k.box(white(),.66,.46,-.09,.86,.04,.04,{b:.006});void seed
 },
 dancers({k,H},seed){
  // Sawn from board, one before the other: a skirt that flies, arms over the head.
  const n=k.low?10:24,b=[0x1f5fa8,0x3f8fd0,0x16407a];for(const [i,[x,z,s,f]] of ([[.48,-.05,H/1.62,1],[.815,.06,(H+.28)/1.62,-1]] as const).entries()){
   const m=coat(b[(i+seed)%3]),q=coat(b[(i+seed+1)%3]),X=(a:number)=>x+f*a*s,Y=(v:number)=>v*s
   // Skirt.
   const hem=Array.from({length:n+1},(_,j):P2=>{const t=j/n;return [X(-.24+.50*t+.03*sin(t*19)),Y(.30+.16*t*t+.05*sin(t*13))]}),sk:P2[]=[...hem,[X(.13),Y(.70)],[X(.045),Y(.98)],[X(-.05),Y(.98)],[X(-.10),Y(.74)]],area=sk.reduce((a,p,j)=>{const o=sk[(j+1)%sk.length];return a+p[0]*o[1]-o[0]*p[1]},0);k.cut(m,area<0?[...sk].reverse():sk,z,.030,{b:.004});for(const t of [.2,.42,.66,.84])k.beam(q,[X(-.22+.46*t),Y(.36+.12*t)],[X(-.02+.04*t),Y(.94)],z,.014,.036,.003)
   // Legs, trunk, arms, head.
   k.beam(m,[X(-.02),Y(.02)],[X(-.03),Y(.40)],z,.055*s,.030,.004);k.beam(m,[X(.20),Y(.10)],[X(.05),Y(.44)],z,.050*s,.030,.004);k.cut(m,shape([[-50,0],[50,0],[78,-190],[30,-250],[-30,-250],[-72,-190]],X(0),Y(.97),s*.001,f),z,.030,{b:.004});k.cut(m,ellipse(X(.01),Y(1.335),.066*s,.078*s,k.low?8:18),z,.030,{b:.004});k.cut(m,ellipse(X(-.05),Y(1.40),.040*s,.036*s,8),z,.030,{b:.004})
   k.bar(m,[[X(.07),Y(1.19)],[X(.15),Y(1.32)],[X(.13),Y(1.46)],[X(.03),Y(1.58)]],z,.042*s,.030);k.bar(m,[[X(-.07),Y(1.19)],[X(-.23),Y(1.14)],[X(-.31),Y(1.29)]],z,.042*s,.030)
   k.box(coat(0xf2f1ec),x,.03,z,.36,.05,.44,{b:.010})
  }
 },
 mare({k,H},seed){
  // It stands on a white chest, and the red board behind it shows all round.
  const s=.0101,x=.74,y=H+.20-60*s,o=shape(head,x-.02,y,s),r=coat(0xc22430),w=white(),foot=y-60*s+.02,g=o.map(([a,b]):P2=>[x-.02+(a-x+.02)*1.10,y+(b-y)*1.055]);k.cut(r,g.map(([a,b]):P2=>[Math.max(.27,Math.min(1.24,a)),b]),-.018,.030,{b:.004});k.cut(w,o,.018,.034,{b:.004})
  for(const z of [.037,-.035]){k.bar(r,[[x-.02-14*s,y+14*s],[x-.02+20*s,y-2*s],[x-.02+42*s,y-10*s]],z,.018,.006);k.bar(r,[[x-.02+4*s,y+40*s],[x-.02+14*s,y+6*s],[x-.02+22*s,y-18*s]],z,.018,.006);k.turn(r,[[.016,0],[0,.004]],x-.02+14*s,y+20*s,z,{n:8,rx:z>0?PI/2:-PI/2})}
  k.box(w,.755,foot/2+.03,0,.92,foot-.06,.20,{b:.010});k.box(r,.755,foot,0,.95,.03,.23,{b:.004});k.box(r,.755,.055,0,.95,.05,.23,{b:.006});if(foot>.3)for(const z of [.103,-.103])k.box(r,.755,foot/2+.03,z,.70,.022,.008,{b:.001});void seed
 },
 carved({k,H},seed){
  // A pier like a leg of old furniture, scrolls on it in turquoise.
  const g=coat(0x14382c,.2),t=coat(0x35a79c,.25),h=H-.01,x=.62,o:P2[]=[[x-.27,.10],[x+.27,.10],[x+.24,.34],[x+.15,.50],[x+.17,.80],[x+.25,1.0],[x+.21,h-.22],[x+.30,h-.06],[x+.22,h],[x-.22,h],[x-.30,h-.06],[x-.21,h-.22],[x-.25,1.0],[x-.17,.80],[x-.15,.50],[x-.24,.34]];k.cut(g,o,0,.12,{b:.012})
  const n=k.low?8:20;for(const z of [.066,-.066]){for(const s of [-1,1]){k.bar(t,scroll(x+s*.105,.24,.075,1.2,s>0?-PI/2:-PI/2,s,n),z,.018,.016);k.bar(t,scroll(x+s*.115,h-.14,.080,1.25,PI/2,s,n),z,.018,.016);k.bar(t,[[x+s*.05,.46],[x+s*.11,.66],[x+s*.04,.86],[x+s*.13,1.02],[x+s*.05,h-.30]],z,.016,.014)}k.cut(t,ellipse(x,.94,.05,.09,k.low?8:16),z,.014,{b:.003});for(let i=0;i<(k.low?2:5);i++)k.turn(t,[[.018,0],[.014,.010],[0,.013]],x,.54+.075*i,z,{n:8,rx:z>0?PI/2:-PI/2})}
  k.box(g,x,.05,0,.72,.10,.44,{b:.014});k.box(t,x,.105,0,.62,.014,.34,{b:.003});if(seed%2)k.turn(t,[[.05,h],[.09,h+.02],[.10,h+.0],[.05,h+.035],[0,h+.04]],x,0,0,{n:10})
 },
 monogram({k,H},seed,pic){
  // A board with a round head, brown, and in it the paper-coloured field with the two letters.
  const b=coat(0x5b3a24),n=k.low?8:20,x=.70,w=.40,h=H+.02;k.cut(b,[[x-w,.08],[x+w,.08],[x+w,h-w*.9],...arc(x,h-w*.9,w,w*.9,0,PI,n),[x-w,h-w*.9]],0,.06,{b:.006});k.cut(coat(0xe9dcc4),[[x-w+.05,.14],[x+w-.05,.14],[x+w-.05,h-w*.9],...arc(x,h-w*.9,w-.05,w*.9-.05,0,PI,n),[x-w+.05,h-w*.9]],0,.068,{b:.003});both(k,art(pic('mark Chantilly',[.06,.05,.88,.90])),x,.72,.0350,.64,.85);k.box(b,x+w+.14,.42,-.02,.16,.72,.05,{b:.006});k.box(coat(0xd8b98a),x+w+.14,.80,-.02,.19,.03,.09,{b:.004});feet(k,b,[x-w+.08,x+w-.06],.78,.08,.085);void seed
 },
 pillar({k,H},seed,pic){
  const d=coat(0x17181c,.06),h=H+.0;k.box(d,.47,h/2+.02,0,.34,h-.04,.34,{b:.010});for(let q=0;q<4;q++)k.in(.47,h/2+.03,0,()=>k.in(0,0,.1715,()=>k.face(art(pic('pillar'),.3),0,0,0,.325,h-.09),{flip:turned(k)}),{ry:q*PI/2});k.box(coat(0x3fb5ac),.47,.02,0,.44,.04,.44,{b:.006})
  // Beside it a lower one, plain, with a lamp of pierced iron on it.
  k.box(d,.94,.40,-.04,.30,.80,.30,{b:.010});const t=coat(0x9ad7d0);if(!k.low)for(let i=0;i<8;i++){const a=i*PI/4;k.rod(t,[.94+.13*cos(a),.81,-.04+.13*sin(a)],[.94+.03*cos(a+.5),1.34,-.04+.03*sin(a+.5)],.008,.006,4)}for(const [y,r] of [[.82,.135],[1.0,.092],[1.18,.060],[1.34,.034]] as const)k.turn(t,[[r,y],[r+.008,y+.012],[r,y+.024]],.94,0,-.04,{n:k.low?6:14});void seed
 },
 planks({k,H},seed,pic){
  // Old boards between two squared posts, a horse on one of them.
  const m=M('wood',0x8a4a2a,{rough:.8,wear:.4}),d=M('wood',0x4a2a1a,{rough:.8,wear:.4}),x0=.30,x1=1.16,h=H-.02,n=6;for(const x of [x0,x1])k.box(d,x,(x===x0?h:h-.12)/2+.02,0,.095,(x===x0?h:h-.12),.095,{b:.008});for(let i=0;i<n;i++){const y=.20+(h-.36)*(i+.5)/n;k.box(m,(x0+x1)/2,y,0,x1-x0-.10,(h-.36)/n-.014,.030,{b:.004,rz:.006*((i*7+seed)%3-1)})}
  const s=.0045,cx=(x0+x1)/2,cy=h*.55;for(const z of [.020,-.020])k.cut(coat(0xefe2c8),shape(trot,cx,cy,s),z,.008,{b:.001});feet(k,d,[x0,x1],.74,.08,.09)
 },
 rosette({k,H},seed,pic){
  const n=k.low?16:40,x=.74,a=.40,b=min(.58,H*.36),y=H-.005-b,ring=M('paint',0xdcc9a2,{rough:.35,wear:.1}),d=coat(0x18284e);k.cut(ring,ellipse(x,y,a+.045,b+.045,n),0,.070,{b:.010});k.cut(d,ellipse(x,y,a-.01,b-.01,n),0,.078,{b:.004});const p=art(pic('rosette'));for(const s of [1,-1])k.skin(p,n,2,(u,v)=>{const t=2*PI*(s>0?u:1-u);return [x+(a-.02)*v*cos(t),y+(b-.02)*v*sin(t),s*.0402]},{back:false,uv:flat(k,s)})
  k.box(d,x,.34,0,.10,.66,.06,{b:.006});k.box(ring,x,.70,0,.16,.03,.10,{b:.005});k.box(d,x,.05,0,.86,.09,.36,{b:.012});k.box(ring,x,.105,0,.78,.016,.28,{b:.004});void seed
 },
 ecurie({k,H},seed,pic){
  // Painted scenery, cut along the slate.
  const c=.76,w=.485,h=Math.max(1.0,H-.36),o:P2[]=[[c-w,.08],[c+w,.08],[c+w,.08+(h-.08)*.61],[c+w-.035,.08+(h-.08)*.725],[c+w*.46,.08+(h-.08)*.725],[c+w*.40,.08+(h-.08)*.856],[c+w*.22,h-.03],[c-w*.22,h-.03],[c-w*.40,.08+(h-.08)*.856],[c-w*.46,.08+(h-.08)*.725],[c-w+.035,.08+(h-.08)*.725],[c-w,.08+(h-.08)*.61]];k.cut(coat(0xcdb98a),o,0,.045,{b:.003})
  const N=k.low?6:14,t=(u:number)=>{const e=Math.abs(u-.5)*2;return e>.93?.61+.115*(1-e)/.07:e>.46?.725:e>.40?.725+.131*(.46-e)/.06:e>.22?.856+.115*(.40-e)/.18:.971};for(let i=0;i<N;i++){const a=i/N,b=(i+1)/N,v=min(t(a+.001),t(b-.001))-.012,H1=(h-.08)*v;for(const s of [1,-1])k.in(c-w+2*w*(a+b)/2,.08+H1/2,s*.0240,()=>k.face(art(pic('ecurie',[turned(k)!==(s<0)?1-b:a,0,1/N,v])),0,0,0,2*w/N,H1),{ry:s<0?PI:0,flip:turned(k)})}
  // The horse on the roof, black.
  k.cut(coat(0x22262c),shape(trot,c,h+.10,.0022),0,.016,{b:.001});k.rod(coat(0x22262c),[c,h-.05,0],[c,h+.08,0],.010,.008,5);feet(k,coat(0x46618a),[c-w+.10,c+w-.10],.72,.07,.08);k.box(coat(0x46618a),.30,H/2,-.06,.06,H-.02,.06,{b:.006});void seed
 },
 post({k,H},seed,pic){
  const m=white(),h=H+.02;k.box(m,.42,h/2,0,.25,h-.02,.10,{b:.010});both(k,art(pic('post')),.42,h/2+.01,.0515,.232,h-.09);k.box(m,.42,.04,0,.34,.07,.70,{b:.014})
  // Low boards in the same paint go out from it.
  const r=coat(0xb01f2e);for(let i=0;i<3;i++)k.box(i%2?r:m,.86,.20+i*.215,-.01,.60,.185,.030,{b:.005});for(const x of [.62,1.10])k.box(m,x,.36,-.035,.06,.70,.03,{b:.004});feet(k,m,[1.10],.60,.07,.08);void seed
 },
 glow({k,H},seed){
  // Arches of acrylic, one inside the other, orange in all its tones, polished.
  const n=k.low?9:22,t=[0xd9541c,0xec7a22,0xf39a34,0xc23b18];for(const [i,[x,w,h,z]] of ([[.52,.25,H-.02,-.02],[.95,.26,H-.40,.05]] as const).entries())for(let q=0;q<3;q++){const e=w-.075*q,y=h-.10*q;if(e<.06)continue;const m=M('glaze',t[(q+i+seed)%4],{rough:.10,wear:.02}),o:P2[]=[[x-e,.05],[x+e,.05],[x+e,y-e],...arc(x,y-e,e,e,0,PI,n),[x-e,y-e]],g=e-.062;if(g<.03)k.cut(m,o,z+.03*q,.05,{b:.004});else k.cut(m,o,z+.03*q,.05,{b:.004,holes:[[[x-g,.11],[x+g,.11],[x+g,y-e],...arc(x,y-e,g,g,0,PI,n),[x-g,y-e]]]})}
  for(const x of [.52,.95])k.box(coat(0x7a2414),x,.03,.0,.54,.05,.46,{b:.010})
 }
}
// ---- under the poles
export function floor(form:Domaine,{k,w,F}:Job,pic:Pic):boolean{
 const h=F-.015,W=2*w-.03
 const board=(name:string,m:Mat,H1:number,part?:readonly [number,number,number,number],wide=W-.05)=>{k.box(m,0,H1/2+.01,.02,W,H1-.02,.045,{b:.004});for(const s of [1,-1])k.in(0,H1/2+.01,.02+s*.0235,()=>k.face(art(pic(name,part)),0,0,0,wide,H1-.05),{ry:s<0?PI:0});for(const x of [-w*.7,w*.7])k.box(M('wood',0x7b6852,{rough:.85,wear:.6}),x,.02,.02,.07,.04,.46,{b:.006});return true}
 if(form==='discs')return board('plank',coat(0xededea),min(h,.52),undefined,min(W-.05,(min(h,.52)-.05)*4))
 if(form==='planks'||form==='mare')return board('horses',M('wood',0x8a4a2a,{rough:.8,wear:.4}),min(h,.46),undefined,min(W-.05,(min(h,.46)-.05)*4*1.6))
 if(form==='post'||form==='pillar'){const m=form==='post'?coat(0xb01f2e):coat(0x17181c),e=form==='post'?white():coat(0x9ad7d0),H1=min(h,.50),n=round(W/.17);k.box(e,0,.05,.02,W,.07,.05,{b:.004});k.box(e,0,H1-.03,.02,W,.05,.05,{b:.004});for(let i=0;i<n;i++)k.box(i%2?e:m,-W/2+W*(i+.5)/n,H1/2,.02,W/n-.05,H1-.12,.026,{b:.003});return true}
 if(form==='ladder'){const m=honey(),H1=min(h,.58),n=4;for(const y of [.06,H1-.035])k.box(m,0,y,.02,W,.07,.05,{b:.005});for(let i=0;i<=n;i++)k.box(m,-W/2+.035+(W-.07)*i/n,H1/2,.02,.07,H1-.10,.046,{b:.004});for(let i=0;i<n;i++){const a=-W/2+.07+(W-.07)*i/n,b=a+(W-.07)/n-.07;k.beam(m,i%2?[a,.10]:[b,.10],i%2?[b,H1-.07]:[a,H1-.07],.02,.045,.034,.003)}return true}
 if(form==='ecurie'||form==='carved'||form==='rosette'||form==='monogram')return board('line Chantilly',coat(form==='carved'?0x14382c:form==='rosette'?0x18284e:form==='monogram'?0x5b3a24:0x46618a),min(h,.42),undefined,min(W-.05,(min(h,.42)-.05)*4))
 // Planks in the paint of the wings, with air between them.
 const [a,b]=({boards:[0x1c78ae,0xee7a26],dancers:[0x1f5fa8,0xf2f1ec],glow:[0xd9541c,0xf39a34]} as Record<string,[number,number]>)[form],H1=min(h,.54),n=Math.max(1,round(H1/.18));for(let i=0;i<n;i++)k.box(coat(i%2?b:a),0,.03+(H1-.03)*(i+.5)/n,.01+.012*(i%2),W-.03*(i%2),(H1-.03)/n-.024,.028,{b:.004});for(const x of [-w*.62,w*.58])k.box(M('wood',0x7b6852,{rough:.85,wear:.6}),x,H1/2,-.018,.06,H1-.02,.03,{b:.003});return true
}
