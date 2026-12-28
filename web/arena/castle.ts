// The castle of Chantilly, half a kilometre behind the east end of the ring. It stands in its lake, eight metres
// lower than the lawn, so that the turf hides its foot. Plans from OpenStreetMap (ODbL), heights from photographs
// taken in the ring: the chapel with its thin spire on the right, the long worn roof of the main house in the
// middle, the low wing with its dormers in front of both, a round tower with a dome at every corner.
import * as T from 'three'
import {rand} from '../mesh'
import {Body,type P3} from './body'
import {Face} from './joinery'
import {ball} from './masonry'
import {paint} from './surfaces'

const {PI,abs,atan2,cos,floor,hypot,max,min,round,sin}=Math
type Q=readonly [number,number]
const FOOT=-8.6
const mix=(p:Q,q:Q,t:number):Q=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]
export function castle(b:Body,low:boolean){
 const stone=paint('precast',0xbfa984),trim=paint('precast',0xcdbb98),worn=paint('stone',0x8d8a83),slate=paint('stone',0x5b606b),lead=paint('zinc',0x7b7c78),glass=paint('glass',0x2b3034),r=rand(1484)
 const spike=(x:number,y:number,z:number,h:number,w=.13)=>b.pipe(lead,[[x,y,z],[x,y+h,z]],w,3,.03)
 // Walls round a plan, each with its rows of windows. `n` windows to a wall, as many as fit when it says nothing.
 const walls=(P:readonly Q[],top:number,rows:readonly (readonly [number,number])[],o:{gap?:number,w?:number,foot?:number}={})=>{
  const cx=P.reduce((a,p)=>a+p[0],0)/P.length,cz=P.reduce((a,p)=>a+p[1],0)/P.length
  P.forEach((p,i)=>{
   let q=P[(i+1)%P.length],a=p;const l=hypot(q[0]-a[0],q[1]-a[1]);let yaw=atan2(-(q[1]-a[1]),q[0]-a[0]);if(sin(yaw)*(a[0]-cx)+cos(yaw)*(a[1]-cz)<0){[a,q]=[q,a];yaw=atan2(-(q[1]-a[1]),q[0]-a[0])}
   const f=new Face(b,a[0],0,a[1],yaw),k=.94+.1*r();b.hue=[k,k*.99,k*.96];f.sheet(stone,0,o.foot??FOOT,l,top);b.hue=undefined
   if(cos(yaw)<-.2&&abs(sin(yaw))<.9)return
   f.box(trim,-.2,l+.2,top-.55,top,-.1,.42,'k');const n=max(1,round(l/(o.gap??4.4)));if(l<3.4)return
   for(let j=0;j<n;j++){const u=l*(j+.5)/n;for(const [v,h] of rows){const w=o.w??1.5;f.box(trim,u-w/2-.28,u+w/2+.28,v-.25,v+h+.4,-.05,.12,'kb');f.box(glass,u-w/2,u+w/2,v,v+h,0,.15,'kb');if(!low){f.box(trim,u-.07,u+.07,v,v+h,.1,.2,'kbt');f.box(trim,u-w/2,u+w/2,v+h*.62,v+h*.62+.13,.1,.2,'klr')}}}
  })
 }
 // A roof with four slopes. The first two corners are the ends of a long side.
 const roof=(P:readonly [Q,Q,Q,Q],y:number,ridge:number,m:T.Material,inset:number,o:{over?:number,crest?:boolean}={})=>{
  const cx=(P[0][0]+P[1][0]+P[2][0]+P[3][0])/4,cz=(P[0][1]+P[1][1]+P[2][1]+P[3][1])/4,e=P.map(([x,z]):Q=>{const l=hypot(x-cx,z-cz);return [x+(x-cx)/l*(o.over??.5),z+(z-cz)/l*(o.over??.5)]}),L=hypot(P[1][0]-P[0][0],P[1][1]-P[0][1])
  const s=mix(e[0],e[3],.5),t=mix(e[1],e[2],.5),a=mix(s,t,min(.5,inset/L)),c=mix(t,s,min(.5,inset/L)),A:P3=[a[0],ridge,a[1]],C:P3=[c[0],ridge,c[1]],E=e.map(([x,z]):P3=>[x,y,z])
  const up=(p:P3,q:P3,...rest:P3[])=>{const F=[p,q,...rest],n=(q[0]-p[0])*(rest[0][2]-p[2])-(q[2]-p[2])*(rest[0][0]-p[0]),k=n>0?F.reverse():F;if(k.length===4)b.quad(m,k[0],k[1],k[2],k[3]);else b.tri(m,k[0],k[1],k[2])}
  up(E[0],E[1],C,A);up(E[1],E[2],C);up(E[2],E[3],A,C);up(E[3],E[0],A);b.bar(lead,A,C,.5,.35);if(!low)for(const [p,q] of [[E[0],A],[E[3],A],[E[1],C],[E[2],C]])b.bar(lead,p,q,.3,.2,false)
  return {A,C}
 }
 const dormer=(p:Q,q:Q,t:number,y:number,s:number,back=2)=>{
  const yaw=atan2(-(q[1]-p[1]),q[0]-p[0]),[x,z]=mix(p,q,t),f=new Face(b,x,y,z,yaw);f.box(trim,-1.15*s,1.15*s,0,2.9*s,-back,.18,'b');f.box(glass,-.72*s,.72*s,.3*s,2.5*s,0,.22,'kb')
  b.tri(trim,f.at(-1.4*s,2.9*s,.2),f.at(1.4*s,2.9*s,.2),f.at(0,4.0*s,.2));for(const k of [-1,1]){const a=f.at(k*1.4*s,2.9*s,.22),c=f.at(k*1.4*s,2.9*s,-back),d=f.at(0,4*s,-back),e=f.at(0,4*s,.22);if(k>0)b.quad(slate,a,c,d,e);else b.quad(slate,c,a,e,d)}
 }
 const stack=(x:number,y:number,z:number,h:number,w=2.2)=>{const k=.86+.12*r();b.hue=[k,k*.98,k*.94];b.slab(stone,x,y+h/2,z,w,h,1.3,'b');b.hue=undefined;b.slab(trim,x,y+h,z,w+.3,.3,1.6)}
 // A round tower: a gallery on brackets, a dome of slate, a small lantern and a needle on it.
 const tower=(x:number,z:number,R:number,eave:number,dome:number,o:{lantern?:number,needle?:number,m?:T.Material}={})=>{
  const n=low?10:20,l=o.lantern??3.4,h=dome-eave;b.turn(stone,x,z,[[R,FOOT],[R,eave-1.7],[R+.5,eave-1.4],[R+.5,eave-.4],[R+.2,eave-.3],[R+.2,eave]],n)
  b.turn(o.m??worn,x,z,[[R+.1,eave],[R*.98,eave+h*.35],[R*.84,eave+h*.62],[R*.58,eave+h*.85],[R*.27,dome]],n);b.turn(trim,x,z,[[R*.27,dome],[R*.24,dome+.2],[R*.24,dome+l*.6],[R*.34,dome+l*.65]],low?6:10);b.turn(worn,x,z,[[R*.34,dome+l*.65],[R*.26,dome+l*.85],[.12,dome+l]],low?6:10);spike(x,dome+l,z,o.needle??5)
  for(let i=0;i<9;i++){const a=-1.6+i*.4,X=x+sin(a)*(R+.02),Z=z+cos(a)*(R+.02),f=new Face(b,X,0,Z,a);if(i%2)continue;for(const [v,H] of [[eave-6.2,2.6],[eave-12,2.6]]){f.box(trim,-.95,.95,v-.25,v+H+.35,-.4,.1,'kb');f.box(glass,-.62,.62,v,v+H,-.4,.14,'kb')}if(!low)dormer([X-cos(a)*.1,Z+sin(a)*.1],[X+cos(a)*.1,Z-sin(a)*.1],.5,eave,.62,1)}
 }
 // ---- the main house: a long high roof, lead along its ridge, stone chimneys that have lost their edges
 const main:[Q,Q,Q,Q]=[[-124.8,-491.2],[-80,-507.7],[-83.3,-517.7],[-128.4,-500.7]];walls(main,10.4,[[4.6,4.6],[-1.6,3.6]],{gap:5.6,w:2.1})
 {const {A,C}=roof(main,10.4,20.2,worn,5);for(const t of [.02,.2,.38,.62,.80,.99])stack(A[0]+(C[0]-A[0])*t,18.8,A[2]+(C[2]-A[2])*t,3.1);for(const t of [.14,.32,.5,.68,.86])dormer(main[0],main[1],t,10.2,1.15,3);if(!low)for(let i=0;i<9;i++){const t=.1+.09*i,p=mix(main[0],main[1],t),q=mix(main[3],main[2],t),[x,z]=mix(p,q,.24);b.slab(trim,x,14.6,z,.9,1.1,1)}for(const t of [.24,.93])spike(A[0]+(C[0]-A[0])*t,20,A[2]+(C[2]-A[2])*t,9.5,.16)}
 const wing:[Q,Q,Q,Q]=[[-136.7,-529.8],[-117.9,-561.7],[-105.5,-554.6],[-129,-525.2]];walls(wing,10.4,[[4.6,4.4]],{gap:6});{const {A,C}=roof(wing,10.4,19.2,worn,5);for(const t of [.1,.5,.9])stack(A[0]+(C[0]-A[0])*t,18,A[2]+(C[2]-A[2])*t,2.8)}
 const inner:[Q,Q,Q,Q]=[[-91.7,-472.2],[-101.1,-500.9],[-86.7,-505.4],[-77.5,-476.6]];walls(inner,7.4,[[2.2,3.6]],{gap:5});roof(inner,7.4,14.6,slate,6)
 // The round stair that stands in the corner of the court, and a small lantern of lead.
 b.turn(stone,-103,-497.5,[[2.6,FOOT],[2.6,14.4],[3.0,14.7],[3.0,15.3]],low?8:14);b.turn(worn,-103,-497.5,[[3.0,15.3],[2.5,17.4],[1.4,19.3],[.7,20.2],[.7,21.2],[.1,22.2]],low?8:14);b.turn(lead,-92,-503,[[1.1,14],[1.1,18.4],[1.5,18.6],[1.0,20.6],[.1,21.8]],low?6:10)
 // ---- the low wing before it, with a pavilion at each end
 const front:[Q,Q,Q,Q]=[[-81.2,-467.8],[-45,-481.2],[-47.2,-487.1],[-83.3,-474.1]];walls(front,5.0,[[1.0,2.9],[-3.6,2.6]],{gap:5.1,w:1.7});roof(front,5,10.2,slate,1);for(let i=0;i<7;i++)dormer(front[0],front[1],(i+.5)/7,4.3,1.0,3)
 for(const P of [[[-88.7,-463],[-80.6,-465.7],[-83.7,-474.9],[-91.7,-472.2]],[[-44,-479.2],[-36.3,-481.9],[-45.2,-506.7],[-52.9,-504]]] as [Q,Q,Q,Q][]){
  walls(P,6.2,[[1.0,3.1],[-3.6,2.6]],{gap:5.4,w:2});const long=hypot(P[1][0]-P[0][0],P[1][1]-P[0][1])<hypot(P[2][0]-P[1][0],P[2][1]-P[1][1]),S:[Q,Q,Q,Q]=long?[P[1],P[2],P[3],P[0]]:P;const {A,C}=roof(S,6.2,14.8,slate,4.4);for(const E of [A,C])spike(E[0],14.6,E[2],2.2);dormer(P[0],P[1],.5,5.8,1.15,3)}
 stack(-88,8,-476,9.5,1.9);stack(-51,8,-486,9,1.9)
 // ---- terraces, the open pavilion with its dome, the towers
 const flat=(P:readonly Q[],y:number)=>{walls(P,y,[[y-5.4,3.2]],{gap:4.8,w:2});const [a,c,d,e]=P;for(const [p,q] of [[a,c],[c,d],[d,e],[e,a]] as const)b.bar(trim,[p[0],y+.55,p[1]],[q[0],y+.55,q[1]],.3,1.1)}
 flat([[-126.3,-494.7],[-144.5,-494.7],[-144.6,-497.6],[-126.3,-498]],7);flat([[-147.4,-496.2],[-139.9,-525.2],[-135.9,-523.9],[-143.7,-495.1]],7);flat([[-91.7,-540.9],[-82.4,-535.4],[-64.9,-525.2],[-62.3,-528.9]],9)
 walls([[-131,-496.4],[-139,-497.6],[-140,-505],[-131.4,-505.6]],11,[[5.6,3.6]],{gap:3.8});b.turn(slate,-135.2,-501,[[6.6,11],[5.6,15.4],[5.9,15.7],[2.2,17.2],[.2,17.4]],low?6:8,[0,1,0])
 {const x=-86,z=-538.5,R=5.2;for(let i=0;i<8;i++){const a=PI/8+i*PI/4;b.pipe(stone,[[x+R*cos(a),6,z+R*sin(a)],[x+R*cos(a),14,z+R*sin(a)]],.75,4)}b.turn(stone,x,z,[[R+.9,FOOT],[R+.9,8]],8);b.turn(trim,x,z,[[R+.6,13.4],[R+1,14],[R+1,14.9],[R+.3,15]],low?8:16);b.turn(worn,x,z,[[R+.4,15],[R+.1,17.3],[R*.7,19.6],[R*.3,20.8],[.9,21]],low?8:16);b.turn(trim,x,z,[[.95,21],[.9,23],[1.3,23.2]],8);b.turn(worn,x,z,[[1.3,23.2],[.8,24.2],[.1,25]],8);spike(x,25,z,1.8)}
 tower(-147.8,-492,4.6,14.8,19.8,{needle:6});tower(-136.9,-528.6,4.4,14.6,19.6);tower(-117.2,-560.9,4.5,15.4,20.6,{needle:6});tower(-47.8,-521.8,4.4,12.6,17,{lantern:4,needle:2.4})
 // ---- the chapel: a tall steep roof, turrets at its corners, and the spire of lead that one sees from everywhere
 {
  const x=-58.8,z=-522,w=6.9,d=5.2,Y=19,f=new Face(b,x,0,z+d,0),P:[Q,Q,Q,Q]=[[x-w,z+d],[x+w,z+d],[x+w,z-d],[x-w,z-d]];walls(P,Y,[],{});f.box(trim,-w-.4,w+.4,Y-.2,Y+.9,-2*d-.4,.4,'b')
  // One tall window with a round head, tracery in it.
  f.box(trim,-1.9,1.9,6.6,13.2,0,.3,'kb');f.box(glass,-1.4,1.4,7.1,12.9,0,.36,'kb');const n=low?5:9;for(let i=0;i<n;i++){const a=PI*i/n,e=PI*(i+1)/n,p=(R:number,t:number,o:number)=>f.at(-R*cos(t),13.0+R*sin(t),o);b.quad(trim,p(1.4,a,.3),p(1.4,e,.3),p(2.0,e,.3),p(2.0,a,.3));b.tri(glass,f.at(0,13,.32),p(1.4,e,.32),p(1.4,a,.32))}
  for(const u of [-.47,.47])f.box(trim,u-.08,u+.08,7.1,13.8,.3,.42,'kbt')
  for(const [y0,m,k0,y1,k1] of [[Y+.9,worn,1,Y+9.2,.42]] as const){const c=(sx:number,sz:number,k:number,y:number):P3=>[x+sx*w*k,y,z+sz*d*k];for(const [p,q] of [[[-1,1],[1,1]],[[1,1],[1,-1]],[[1,-1],[-1,-1]],[[-1,-1],[-1,1]]] as const)b.quad(m,c(p[0],p[1],k0,y0),c(q[0],q[1],k0,y0),c(q[0],q[1],k1,y1),c(p[0],p[1],k1,y1));b.slab(lead,x,y1+.2,z,2*w*k1+.5,.4,2*d*k1+.5);if(!low)for(let i=0;i<=6;i++)for(const s of [-1,1])spike(x+(i/3-1)*w*k1,y1+.3,z+s*d*k1,1.5,.09)}
  // The lantern: open between eight thin posts, gables above them, then the needle.
  const top=Y+9.4;b.turn(lead,x,z,[[1.9,top],[1.6,top+1],[1.5,top+1.2]],8);for(let i=0;i<8;i++){const a=i*PI/4;b.pipe(lead,[[x+1.35*cos(a),top+1,z+1.35*sin(a)],[x+1.35*cos(a),top+5.2,z+1.35*sin(a)]],.2,3);spike(x+1.6*cos(a),top+5,z+1.6*sin(a),1.9,.14)}
  b.turn(lead,x,z,[[.8,top+1],[.8,top+5]],6);b.turn(lead,x,z,[[1.75,top+5],[1.7,top+5.5],[1.15,top+6.4],[.62,top+9.4],[.1,top+12.6]],8);spike(x,top+12.4,z,2.6)
  for(const [sx,sz] of [[-1,1],[1,1],[1,-1],[-1,-1]] as const){const X=x+sx*(w+.1),Z=z+sz*(d+.1);b.turn(stone,X,Z,[[1.25,FOOT],[1.25,Y+2.6],[1.6,Y+2.9],[1.5,Y+3.2]],low?6:8);if(sx>0||sz<0)b.turn(trim,X,Z,[[.95,Y+3.2],[.9,Y+5.4],[1.25,Y+5.6],[.7,Y+7],[.1,Y+8]],low?6:8);else{b.turn(trim,X,Z,[[.7,Y+3.2],[.55,Y+4.4]],6);b.pipe(paint('zinc',0x4f6b5e),[[X,Y+4.4,Z],[X+.05,Y+6.1,Z],[X-.05,Y+6.9,Z]],.38,5,.2);ball(b,paint('zinc',0x4f6b5e),X,Y+7.2,Z,.28,5)}}
  // The choir lies lower behind it, round at its end.
  b.turn(stone,x+9,z-1,[[4,FOOT],[4,11],[4.4,11.3]],low?8:12);b.turn(slate,x+9,z-1,[[4.4,11.3],[.3,15.6]],low?8:12)
 }
 // Walls along the lake, to the right as far as the bridge.
 {const f=new Face(b,-36,0,-482,.18);f.box(stone,0,62,FOOT,-.4,-1.2,0,'b');f.box(trim,0,62,-.4,-.05,-1.3,.15,'b');b.slab(stone,-6,3.0,-489,7,6.5,6,'b');b.slab(slate,-6,6.4,-489,7.6,.5,6.6)}
 void floor
}
