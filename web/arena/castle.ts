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
 const stone=paint('precast',0xb39f80),trim=paint('precast',0xc4b294),worn=paint('stone',0x7d7a74),slate=paint('stone',0x565b66),lead=paint('zinc',0x74756f),glass=paint('glass',0x262b2f),r=rand(1484)
 const spike=(x:number,y:number,z:number,h:number,w=.13)=>b.pipe(lead,[[x,y,z],[x,y+h,z]],w,3,.03)
 // Walls round a plan, each with its rows of windows. `n` windows to a wall, as many as fit when it says nothing.
 const walls=(P:readonly Q[],top:number,rows:readonly (readonly [number,number])[],o:{gap?:number,w?:number,foot?:number}={})=>{
  const cx=P.reduce((a,p)=>a+p[0],0)/P.length,cz=P.reduce((a,p)=>a+p[1],0)/P.length
  P.forEach((p,i)=>{
   let q=P[(i+1)%P.length],a=p;const l=hypot(q[0]-a[0],q[1]-a[1]);let yaw=atan2(-(q[1]-a[1]),q[0]-a[0]);if(sin(yaw)*(a[0]-cx)+cos(yaw)*(a[1]-cz)<0){[a,q]=[q,a];yaw=atan2(-(q[1]-a[1]),q[0]-a[0])}
   const f=new Face(b,a[0],0,a[1],yaw),foot=o.foot??FOOT,cell=(m:T.Material,u0:number,v0:number,u1:number,v1:number,k:number)=>{if(u1-u0<.02||v1-v0<.02)return;b.hue=[k,k*(.985+.015*k),k*(.93+.06*k)];f.sheet(m,u0,v0,u1,v1);b.hue=undefined}
   if(cos(yaw)<-.2&&abs(sin(yaw))<.9||l<3.4){cell(stone,0,foot,l,top,.9+.1*r());return}
   // Half a kilometre away nothing that lies a hand's breadth before something else is told apart from it. So the wall is cut
   // into fields that do not cover each other: stone, frame, glass. Rain has darkened it under the ledges and at its foot.
   const n=max(1,round(l/(o.gap??4.4))),W=o.w??1.5,mark=rows.length?[...rows].sort((p,q)=>p[0]-q[0]):[],tall=top-foot
   for(let j=0;j<n;j++){
    const c0=l*j/n,c1=l*(j+1)/n,u=(c0+c1)/2,w=W*(.96+.08*r()),e=.30,x0=u-w/2-e,x1=u+w/2+e,near_=.92+.12*r()
    const wash=(p:number,q:number,v0:number,v1:number)=>{const n_=low?1:max(1,round((v1-v0)/2.6));for(let i=0;i<n_;i++){const y0=v0+(v1-v0)*i/n_,y1=v0+(v1-v0)*(i+1)/n_,m=((y0+y1)/2-foot)/tall;cell(stone,p,y0,q,y1,near_*(.80+.28*min(1,m*1.6)-.20*max(0,(m-.86)/.14)+.12*(r()-.5)))}}
    wash(c0,x0,foot,top);wash(x1,c1,foot,top);let y=foot
    for(const [v,h] of mark){
     const lift=.42;wash(x0,x1,y,v-.28);const k=.92+.14*r();cell(trim,x0,v-.28,x1,v,k*.96);cell(trim,x0,v,u-w/2,v+h,k);cell(trim,u+w/2,v,x1,v+h,k);cell(trim,x0,v+h,x1,v+h+lift,k*1.04)
     // Some panes have the sky in them and some a curtain, and most are black.
     const g=r();b.hue=g<.2?[2.6,2.8,3.2]:g<.34?[3.4,3.1,2.6]:[.8+.8*g,.8+.8*g,.8+.9*g];if(low||w<1.6)f.sheet(glass,u-w/2,v,u+w/2,v+h);else{const t=.11,m=v+h*.64;for(const [p,q] of [[u-w/2,u-t],[u+t,u+w/2]] as const)for(const [y0,y1] of [[v,m-t],[m+t,v+h]] as const)f.sheet(glass,p,y0,q,y1);b.hue=undefined;cell(trim,u-t,v,u+t,v+h,.95);for(const [p,q] of [[u-w/2,u-t],[u+t,u+w/2]] as const)cell(trim,p,m-t,q,m+t,.95)}b.hue=undefined
     // A ledge on two brackets over the window, and its shadow.
     if(!low)f.box(trim,x0-.12,x1+.12,v+h+lift,v+h+lift+.24,0,.62,'k');y=v+h+lift
    }
    wash(x0,x1,y,top)
    if(!low&&(o.gap??4.4)>4.7)f.box(trim,c0-.28,c0+.28,foot,top-.55,0,.34,'kbt')
   }
   f.box(trim,-.2,l+.2,top-.55,top,-.1,.66,'k');if(!low&&mark.length>1)f.box(trim,-.1,l+.1,mark[1][0]-1.0,mark[1][0]-.72,0,.5,'k')
  })
 }
 // A roof with four slopes. The first two corners are the ends of a long side.
 const roof=(P:readonly [Q,Q,Q,Q],y:number,ridge:number,m:T.Material,inset:number,o:{over?:number,crest?:boolean}={})=>{
  const cx=(P[0][0]+P[1][0]+P[2][0]+P[3][0])/4,cz=(P[0][1]+P[1][1]+P[2][1]+P[3][1])/4,e=P.map(([x,z]):Q=>{const l=hypot(x-cx,z-cz);return [x+(x-cx)/l*(o.over??.5),z+(z-cz)/l*(o.over??.5)]}),L=hypot(P[1][0]-P[0][0],P[1][1]-P[0][1])
  const s=mix(e[0],e[3],.5),t=mix(e[1],e[2],.5),a=mix(s,t,min(.5,inset/L)),c=mix(t,s,min(.5,inset/L)),A:P3=[a[0],ridge,a[1]],C:P3=[c[0],ridge,c[1]],E=e.map(([x,z]):P3=>[x,y,z])
  const up=(p:P3,q:P3,...rest:P3[])=>{const F=[p,q,...rest],n=(q[0]-p[0])*(rest[0][2]-p[2])-(q[2]-p[2])*(rest[0][0]-p[0]),k=n>0?F.reverse():F;if(k.length===4)b.quad(m,k[0],k[1],k[2],k[3]);else b.tri(m,k[0],k[1],k[2])}
  // Slates and lead have weathered in lanes from the ridge to the gutter.
  const lane=(p:P3,q:P3,c:P3,a:P3)=>{const n=low?1:max(2,round(L/2.4)),at=(u:P3,v:P3,t:number):P3=>[u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t,u[2]+(v[2]-u[2])*t];let was=.92;for(let i=0;i<n;i++){was+=.5*(.92-was)+.26*(r()-.5);const k=was;b.hue=[k,k*.995,k*(.97+.05*r())];up(at(p,q,i/n),at(p,q,(i+1)/n),at(a,c,(i+1)/n),at(a,c,i/n))}b.hue=undefined}
  lane(E[0],E[1],C,A);up(E[1],E[2],C);lane(E[2],E[3],A,C);up(E[3],E[0],A);b.bar(lead,A,C,.5,.35);if(!low)for(const [p,q] of [[E[0],A],[E[3],A],[E[1],C],[E[2],C]])b.bar(lead,p,q,.3,.2,false)
  return {A,C}
 }
 const dormer=(p:Q,q:Q,t:number,y:number,s:number,back=2)=>{
  const yaw=atan2(-(q[1]-p[1]),q[0]-p[0]),[x,z]=mix(p,q,t),f=new Face(b,x,y,z,yaw);f.box(trim,-1.15*s,1.15*s,0,2.9*s,-back,.18,'bf');for(const [p,q,v,w] of [[-1.15,-.72,0,2.9],[.72,1.15,0,2.9],[-.72,.72,0,.3],[-.72,.72,2.5,2.9]] as const)f.sheet(trim,p*s,v*s,q*s,w*s,.18);f.sheet(glass,-.72*s,.3*s,.72*s,2.5*s,.18)
  b.tri(trim,f.at(-1.4*s,2.9*s,.2),f.at(1.4*s,2.9*s,.2),f.at(0,4.0*s,.2));for(const k of [-1,1]){const a=f.at(k*1.4*s,2.9*s,.22),c=f.at(k*1.4*s,2.9*s,-back),d=f.at(0,4*s,-back),e=f.at(0,4*s,.22);if(k>0)b.quad(slate,a,c,d,e);else b.quad(slate,c,a,e,d)}
 }
 const stack=(x:number,y:number,z:number,h:number,w=2.2)=>{const k=.86+.12*r();b.hue=[k,k*.98,k*.94];b.slab(stone,x,y+h/2,z,w,h,1.3,'b');b.hue=undefined;b.slab(trim,x,y+h,z,w+.3,.3,1.6)}
 // A round tower: a gallery on brackets, a dome of slate, a small lantern and a needle on it.
 const tower=(x:number,z:number,R:number,eave:number,dome:number,o:{lantern?:number,needle?:number,m?:T.Material}={})=>{
  const n=low?10:20,l=o.lantern??3.4,h=dome-eave;b.turn(stone,x,z,[[R,FOOT],[R,eave-1.7],[R+.5,eave-1.4],[R+.5,eave-.4],[R+.2,eave-.3],[R+.2,eave]],n)
  b.turn(o.m??worn,x,z,[[R+.1,eave],[R*.98,eave+h*.35],[R*.84,eave+h*.62],[R*.58,eave+h*.85],[R*.27,dome]],n);b.turn(trim,x,z,[[R*.27,dome],[R*.24,dome+.2],[R*.24,dome+l*.6],[R*.34,dome+l*.65]],low?6:10);b.turn(worn,x,z,[[R*.34,dome+l*.65],[R*.26,dome+l*.85],[.12,dome+l]],low?6:10);spike(x,dome+l,z,o.needle??5)
  for(let i=0;i<9;i++){const a=-1.6+i*.4,X=x+sin(a)*(R+.02),Z=z+cos(a)*(R+.02),f=new Face(b,X,0,Z,a);if(i%2)continue;for(const [v,H] of [[eave-6.2,2.6],[eave-12,2.6]]){for(const [p,q,y0,y1] of [[-.95,-.62,-.25,H+.35],[.62,.95,-.25,H+.35],[-.62,.62,-.25,0],[-.62,.62,H,H+.35]] as const)f.sheet(trim,p,v+y0,q,v+y1,.12);f.sheet(glass,-.62,v,.62,v+H,.12)}if(!low)dormer([X-cos(a)*.1,Z+sin(a)*.1],[X+cos(a)*.1,Z-sin(a)*.1],.5,eave,.62,1)}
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
  for(const [p,q,v,w_] of [[-1.9,-1.4,6.6,13],[1.4,1.9,6.6,13],[-1.4,1.4,6.6,7.1],[-.55,-.39,7.1,13],[.39,.55,7.1,13]] as const)f.sheet(trim,p,v,q,w_,.3);for(const [p,q] of [[-1.4,-.55],[-.39,.39],[.55,1.4]] as const)f.sheet(glass,p,7.1,q,13,.3);const n=low?5:9;for(let i=0;i<n;i++){const a=PI*i/n,e=PI*(i+1)/n,p=(R:number,t:number,o:number)=>f.at(-R*cos(t),13.0+R*sin(t),o);b.quad(trim,p(1.4,a,.3),p(1.4,e,.3),p(2.0,e,.3),p(2.0,a,.3));b.tri(glass,f.at(0,13,.3),p(1.4,e,.3),p(1.4,a,.3))}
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
