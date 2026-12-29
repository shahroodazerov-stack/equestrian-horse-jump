// The house at the far end of the terrace at AlFursan village: kitchen, stores and the crew. The aerial picture gives its outline and
// its flat white roof, seventeen metres by twenty-one. No photograph from the ground shows it, so it is built like the hall beside
// it and the terrace before it: upright pine on a black frame, a roof that stands out over the ring side for the shade, black doors.
import type {Body,P3} from './body'
import {deck,hash} from './alula-plan'
import type {Signs} from './alula-signs'
import {paint} from './surfaces'

const X0=35.7,X1=52.4,Z0=-84,Z1=-63.2,H=6.1,floor=.35
const pine=()=>paint('timber',0xb8905c),black=()=>paint('steel',0x1f2022),dark=()=>paint('render',0x15161a),white=()=>paint('sheet',0xe9e8e2),stone=()=>paint('concrete',0x9d9484)
type Hole=readonly [a:number,b:number,y0:number,y1:number,kind:'door'|'glass'|'shutter'|'louvre']
// One wall from p to q, seen from the side on the left of p to q. The holes are given in metres along it.
function wall(b:Body,low:boolean,p:readonly [number,number],q:readonly [number,number],holes:readonly Hole[],seed:number){
 const l=Math.hypot(q[0]-p[0],q[1]-p[1]),d=[(q[0]-p[0])/l,(q[1]-p[1])/l],n=[-d[1],d[0]],at=(u:number,y:number,o=0):P3=>[p[0]+d[0]*u+n[0]*o,y,p[1]+d[1]*u+n[1]*o]
 // The frame and the paper behind the boards.
 b.quad(dark(),at(0,floor),at(l,floor),at(l,H),at(0,H));b.quad(stone(),at(0,0,.05),at(l,0,.05),at(l,floor,.05),at(0,floor,.05));b.quad(stone(),at(0,floor,.05),at(l,floor,.05),at(l,floor),at(0,floor))
 const w=low?.96:.16,m=Math.round(l/w),v=l/m
 for(let i=0;i<m;i++){const a=i*v+(low?.02:.009),c=(i+1)*v-(low?.02:.009),mid=(a+c)/2,open=holes.filter(h=>mid>h[0]-.05&&mid<h[1]+.05),o=low?.03:.026+.010*hash(i,seed)
  // Every board has come from another tree. Those at the foot have gone grey where the sand is blown against them.
  const k=.80+.34*hash(i,seed+1),g=.12*hash(i,seed+2);let y=floor+.06
  const ys:[number,number][]=[];for(const h of [...open].sort((a,b)=>a[2]-b[2])){if(h[2]-.06>y)ys.push([y,h[2]-.06]);y=Math.max(y,h[3]+.06)}ys.push([y,H-.04])
  for(const [y0,y1] of ys){if(y1-y0<.1)continue;const foot=y0<floor+.1;for(const [r0,r1,s] of foot&&!low?[[y0,y0+.55+.3*hash(i,seed+3),.80],[y0+.55+.3*hash(i,seed+3),y1,1]] as const:[[y0,y1,1]] as const){b.hue=[k*s*(1-g*.2),k*s*(1+g*.2),k*s*(1+g*(s<1?2.6:.9))];b.quad(pine(),at(a,r0,o),at(c,r0,o),at(c,r1,o),at(a,r1,o),[0,1,0])}
   b.hue=[k*.7,k*.7,k*.7];if(!low){b.quad(pine(),at(a,y0,0),at(a,y0,o),at(a,y1,o),at(a,y1,0),[0,1,0]);b.quad(pine(),at(c,y0,o),at(c,y0,0),at(c,y1,0),at(c,y1,o),[0,1,0])}}
  b.hue=undefined}
 // Posts of the frame stand proud of the boards.
 for(let i=0,k=Math.round(l/4.2);i<=k;i++){const u=Math.min(l-.06,Math.max(.06,l*i/k));if(holes.some(h=>u>h[0]-.1&&u<h[1]+.1))continue;b.bar(black(),at(u,0,.06),at(u,H,.06),.10,.12,false)}
 if(!low)b.bar(black(),at(0,3.36,.05),at(l,3.36,.05),.05,.07,false)
 for(const [a,c,y0,y1,kind] of holes){
  const F=(u0:number,v0:number,u1:number,v1:number,t=.07)=>b.bar(black(),at(u0,v0,.05),at(u1,v1,.05),t,.10,false);F(a,y0,a,y1);F(c,y0,c,y1);F(a,y1,c,y1);if(y0>.5)F(a,y0,c,y0)
  if(kind==='glass'||kind==='door'){const e=Math.max(1,Math.round((c-a)/(kind==='door'?1:1.35)));b.quad(paint('glass',0x232b2e),at(a,y0,-.03),at(c,y0,-.03),at(c,y1,-.03),at(a,y1,-.03));for(let i=1;i<e;i++)F(a+(c-a)*i/e,y0,a+(c-a)*i/e,y1,.05);if(!low){F(a,y0+(kind==='door'?2.12:(y1-y0)*.72),c,y0+(kind==='door'?2.12:(y1-y0)*.72),.045)
    if(kind==='door')for(let i=0;i<e;i++){const u=a+(c-a)*(i+(i%2?.14:.86))/e;b.bar(paint('zinc',0xb9bcbc),at(u,y0+.86,.11),at(u,y0+1.32,.11),.03,.03)}
    // Paper and boxes behind the glass, one blind half down.
    b.quad(paint('canvas',0xb7ab93),at(a+.1,y0+(y1-y0)*(.45+.3*hash(a,seed)),-.02),at(a+(c-a)/e-.06,y0+(y1-y0)*(.45+.3*hash(a,seed)),-.02),at(a+(c-a)/e-.06,y1-.06,-.02),at(a+.1,y1-.06,-.02))}}
  if(kind==='shutter'){const n_=low?1:Math.round((y1-y0)/.11);for(let i=0;i<n_;i++){const u=y0+(y1-y0)*i/n_,u2=y0+(y1-y0)*(i+1)/n_;b.quad(paint('sheet',0x8f918e),at(a,u,.0),at(c,u,.0),at(c,u2,.028),at(a,u2,.028),[1,0,0])}b.bar(black(),at(a-.12,y1+.16,.12),at(c+.12,y1+.16,.12),.34,.30);if(!low){for(const u of [a-.10,c+.10])b.bar(paint('sheet',0xd9b13a),at(u,0,.16),at(u,1.05,.16),.09,.09);b.quad(stone(),at(a-.3,0,1.9),at(c+.3,0,1.9),at(c+.2,floor,.06),at(a-.2,floor,.06))}}
  if(kind==='louvre'){b.quad(dark(),at(a,y0,.0),at(c,y0,.0),at(c,y1,.0),at(a,y1,.0));for(let y=y0+.08;y<y1;y+=low?.3:.12)b.quad(paint('steel',0x4a4b4c),at(a,y,.07),at(c,y,.07),at(c,y+.10,.01),at(a,y+.10,.01),[1,0,0])}
 }
 return at
}
export function lodge(b:Body,_q:Signs,low:boolean){
 // The side to the ring: doors to the terrace, the kitchen hatch, a store with a rolled door.
 const ring=wall(b,low,[X0,Z0],[X0,Z1],[[1.6,4.6,floor,3.1,'shutter'],[6.2,7.3,floor,2.55,'door'],[8.6,12.2,1.35,2.7,'glass'],[13.6,17.0,floor,2.95,'door'],[18.0,19.9,4.0,5.4,'louvre'],[2.2,5.8,4.1,5.3,'glass'],[9.0,14.4,4.1,5.3,'glass']],3)
 const front=wall(b,low,[X0,Z1],[X1,Z1],[[1.3,3.5,floor+deck-.3,floor+deck+2.2,'door'],[5.0,9.8,floor+deck+.5,floor+deck+2.0,'glass'],[11.6,12.6,floor,2.5,'door'],[13.8,15.6,4.1,5.3,'louvre']],11)
 wall(b,low,[X1,Z0],[X0,Z0],[[2.4,5.4,floor,3.1,'shutter'],[9,12,4.0,5.2,'glass']],17);wall(b,low,[X1,Z1],[X1,Z0],[[3,4,floor,2.5,'door'],[12,15,4.0,5.2,'louvre']],23)
 // ---- the roof: a black edge, white sheet with a fall to the back, out over the walls, on raking struts along the ring
 const o=2.3,s=.9,A=X0-o,B=X1+s,C=Z0-s,D=Z1+1.5,y=H+.02,t=.34
 b.quad(white(),[A+.1,y+t+.06,D-.1],[B-.1,y+t-.02,D-.1],[B-.1,y+t-.02,C+.1],[A+.1,y+t+.06,C+.1],[1,0,0]);b.quad(paint('timber',0x8a6a42),[B,y,D],[A,y,D],[A,y,C],[B,y,C],[1,0,0])
 for(const [p,q] of [[[A,D],[B,D]],[[B,C],[A,C]],[[A,C],[A,D]],[[B,D],[B,C]]] as const){b.bar(black(),[p[0],y+t/2,p[1]],[q[0],y+t/2,q[1]],t+.02,.07);if(!low)b.bar(white(),[p[0],y+t+.05,p[1]],[q[0],y+t+.05,q[1]],.05,.16)}
 // Joists under the overhang, and every fourth of them on a strut from the wall.
 const n=low?6:22;for(let i=0;i<=n;i++){const z=C+.3+(D-C-.6)*i/n;b.bar(pine(),[A+.05,y-.09,z],[X0+.02,y-.09,z],.17,.07,false)}
 for(let i=0;i<=5;i++){const z=Z0+.1+(Z1-Z0-.2)*i/5;b.bar(black(),[X0-.08,H-1.75,z],[A+.35,y-.18,z],.09,.09);if(!low)b.slab(black(),X0-.07,H-1.75,z,.05,.34,.16)}
 // ---- on the roof: machines on rails, a duct, vents, a dish and the mast with its stays
 const zinc=paint('zinc',0xa8adad),top=y+t+.02
 for(const [x,z,w,h,l] of [[40.2,-68.4,1.1,1.25,2.3],[40.6,-71.6,1.1,1.25,2.3],[43.4,-78.2,1.7,1.5,1.7],[47.8,-69.6,.9,.8,.9],[49.2,-70.9,.9,.8,.9]] as const){b.slab(zinc,x,top+.18+h/2,z,w,h,l);for(const e of [-1,1])b.bar(black(),[x+e*w*.4,top+.09,z-l*.62],[x+e*w*.4,top+.09,z+l*.62],.10,.08);if(!low){for(let i=0;i<8;i++)b.slab(paint('steel',0x55595a),x-w/2-.01,top+.32+(h-.3)*i/8,z,.02,.03,l*.88,'r');b.pipe(paint('steel',0x3b3e40),[[x,top+.18+h,z],[x,top+.26+h,z]],w*.36,10,w*.36,true)}}
 if(!low){b.pipe(zinc,[[43.4,top+.95,-77.3],[43.4,top+.95,-73.6],[43.4,top+.55,-73.0],[43.4,top,-73.0]],.24,8);for(const [x,z] of [[38.4,-81.2],[45.8,-66.0],[50.6,-79.4]] as const){b.pipe(zinc,[[x,top,z],[x,top+.62,z]],.09,7);b.pipe(zinc,[[x,top+.62,z],[x,top+.70,z],[x,top+.86,z]],.19,7,.03)}
  b.pipe(white(),[[38.0,top+.95,-65.2],[37.9,top+1.03,-65.05],[37.72,top+1.16,-64.8]],.10,12,.52);b.pipe(zinc,[[38.05,top,-65.3],[38.05,top+.95,-65.25]],.03,5)}
 const mx=50.2,mz=-65.4;b.pipe(zinc,[[mx,top,mz],[mx,top+6.4,mz]],.045,low?4:6,.03);if(!low){for(const a of [.4,2.5,4.6])b.pipe(paint('zinc',0x8d8f8f),[[mx+2.1*Math.cos(a)*.9,top,mz-1.2+1.6*Math.sin(a)],[mx,top+4.4,mz]],.007,3);b.bar(zinc,[mx-.7,top+5.7,mz],[mx+.7,top+5.7,mz],.03,.03);for(let i=0;i<7;i++)b.bar(zinc,[mx-.6+i*.2,top+5.7,mz-.32+.02*i],[mx-.6+i*.2,top+5.7,mz+.32-.02*i],.012,.012);b.pipe(white(),[[mx,top+6.0,mz],[mx,top+6.9,mz]],.03,5)}
 // ---- what hangs and stands on the walls
 if(!low){
  for(const u of [.55,5.4,12.9])b.pipe(paint('steel',0x2a2b2d),[ring(u,H-.1,.14),ring(u,.1,.14)],.045,6)
  for(const u of [5.4,13.1,17.5]){const p=ring(u,2.72,.08),q=ring(u,2.62,.30);b.pipe(black(),[p,q],.02,4);b.pipe(black(),[ring(u,2.70,.26),ring(u,2.52,.30)],.05,8,.12);b.pipe(paint('render',0xf5ecd8),[ring(u,2.53,.30),ring(u,2.515,.30)],.11,8,.11,true)}
  // Hose on its reel, the meters, two bottles of gas in a cage, crates and a trolley by the rolled door.
  b.pipe(paint('steel',0xa8261f),[ring(7.9,1.25,.08),ring(7.9,1.25,.24)],.26,12,.26,true);b.slab(paint('steel',0xc9c7bf),...ring(5.75,1.45,.14),.18,.9,.6);b.slab(paint('steel',0x8b8d8c),...ring(12.75,1.5,.10),.14,.55,.4)
  for(const [u,v] of [[4.95,.45],[5.35,.45]] as const)b.pipe(paint('steel',0xb8bbb8),[ring(u,.02,v),ring(u,.1,v),ring(u,1.22,v),ring(u,1.36,v),ring(u,1.44,v)],.15,9,.05)
  for(const [u,v,w,h,c] of [[.7,.9,.62,.32,0x2f5a86],[.72,.92,.6,.32,0x9b8a64],[.66,.86,.62,.32,0x2f5a86],[-.2,.8,.6,.34,0x4b4f3c]] as const){const i=[.7,.72,.66,-.2].indexOf(u),p=ring(u,(i<3?i*.33:0)+.18,v);b.slab(paint('render',c),p[0],p[1],p[2],w*.7,h,w)}
  b.quad(paint('render',0xf0efe9),front(4.0,floor+deck+1.0,.07),front(4.62,floor+deck+1.0,.07),front(4.62,floor+deck+1.85,.07),front(4.0,floor+deck+1.85,.07));for(let i=0;i<6;i++)b.slab(dark(),...front(4.31,floor+deck+1.7-.11*i,.08),.40-.12*hash(i,4),.022,.01)
 }
 // A gangway of planks joins the terrace to its door.
 b.slab(pine(),X0+2.4,deck-.06,-61.75,2.9,.10,2.9,'');for(const x of [X0+1.0,X0+3.8]){b.bar(black(),[x,deck+1.02,-60.3],[x,deck+1.02,-63.15],.05,.05);for(const z of [-60.4,-61.8,-63.1])b.bar(black(),[x,0,z],[x,deck+1.02,z],.05,.05,false)}
 // An awning over the way in from the terrace, two poles, its hem uneven.
 {const cloth=paint('canvas',0x6d2a2a),y0=floor+deck+2.95,y1=floor+deck+2.35,m=low?3:9;for(let i=0;i<m;i++){const u=.7+3.6*i/m,v=.7+3.6*(i+1)/m,f=(a:number)=>.05*Math.sin(a*5.3)+.03*Math.sin(a*2.1+1);b.quad(cloth,front(u,y1+f(u),2.4),front(v,y1+f(v),2.4),front(v,y0,.06),front(u,y0,.06),[0,1,0]);b.quad(cloth,front(u,y1+f(u)-.20-.05*hash(i,8),2.42),front(v,y1+f(v)-.20-.05*hash(i+1,8),2.42),front(v,y1+f(v),2.4),front(u,y1+f(u),2.4),[0,1,0])}for(const u of [.75,4.25])b.pipe(black(),[front(u,floor,2.36),front(u,y1+.02,2.36)],.028,low?4:7)}
}
