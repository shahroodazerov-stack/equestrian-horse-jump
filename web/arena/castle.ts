// The castle of Chantilly, half a kilometre behind the east end of the ring. It stands in its lake, eight metres
// lower than the lawn, so that the turf hides its foot. Plans from OpenStreetMap (ODbL). Every height is measured in
// four photographs of the shows, each with its camera worked out from the corners of the plan: the chapel with its thin
// spire on the right, the long worn roof of the main house in the middle with tall windows and balconies under it, the
// low wing with its dormers in front of both, round towers with a gallery, a dome and a lantern, the wall of the terrace.
import * as T from 'three'
import {rand} from '../mesh'
import {Body,type P3} from './body'
import {Coat,type Strip,type Thing} from './castle-coat'
import {Face} from './joinery'
import {ball} from './masonry'
import {habit,paint} from './surfaces'

const {PI,abs,atan2,cos,hypot,max,min,round,sin}=Math
type Q=readonly [number,number]
type Ink=readonly [number,number,number]
const FOOT=-8.6
const mix=(p:Q,q:Q,t:number):Q=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]
// What each window shows of itself round its light: sill, head and both sides, as parts of the light.
const rims={tall:[.154,.05,.075],round:[.22,.068,.114],small:[.185,.086,.11]} as const
export function castle(g:T.Object3D,low:boolean){
 const stone=paint('precast',0xd6b88e),trim=paint('precast',0xd3c3a2),worn=paint('stone',0x77736a),slate=paint('stone',0x5c606b),lead=paint('zinc',0x7d7f78),glass=paint('stone',0x23272b),copper=paint('zinc',0x4f6b5e),turf=paint('stone',0x77805a),pot=paint('brick',0x9a5a44),r=rand(1484)
 // The far side of the street has no need of the rain that the shared walls get: this one brings its own (castle-coat.ts).
 const b=new Body(),coat=new Coat(low),was={body:habit.body,age:habit.age};habit.body=0;habit.age=0
 const spike=(x:number,y:number,z:number,h:number,w=.13)=>b.pipe(lead,[[x,y,z],[x,y+h,z]],w,3,.03)
 // Walls round a plan, each with its rows of windows. `n` windows to a wall, as many as fit when it says nothing.
 const walls=(P:readonly Q[],top:number,rows:readonly (readonly [number,number])[],o:{gap?:number,w?:number,foot?:number,at?:readonly number[],ws?:readonly number[],kinds?:readonly (keyof typeof rims)[],band?:boolean,piers?:boolean,tint?:Ink,balcony?:readonly (readonly [number,number,number])[]}={})=>{
  const cx=P.reduce((a,p)=>a+p[0],0)/P.length,cz=P.reduce((a,p)=>a+p[1],0)/P.length,T_=o.tint??[.90,.89,.88]
  P.forEach((p,i)=>{
   let q=P[(i+1)%P.length],a=p,back=false;const l=hypot(q[0]-a[0],q[1]-a[1]);let yaw=atan2(-(q[1]-a[1]),q[0]-a[0]);if(sin(yaw)*(a[0]-cx)+cos(yaw)*(a[1]-cz)<0){[a,q]=[q,a];back=true;yaw=atan2(-(q[1]-a[1]),q[0]-a[0])}
   const f=new Face(b,a[0],0,a[1],yaw),foot=o.foot??FOOT,shift=50*r(),tint=(v:number):Ink=>{const k=.80+.20*min(1,(v-foot)/7);return [k*T_[0],k*T_[1],k*T_[2]]}
   if(cos(yaw)<-.2&&abs(sin(yaw))<.9||l<3.4){coat.field(f,'wall',0,foot,l,top,top,shift,tint);return}
   // Half a kilometre away nothing that lies a hand's breadth before something else is told apart from it. So the wall is cut
   // into fields that do not cover each other: stone and window. A ledge ties the storeys together, and each has its own rain.
   const own=i===0&&o.at?back?o.at.map(u=>l-u).reverse():o.at:null,wide=i===0&&o.ws?back?[...o.ws].reverse():o.ws:null,n=own?.length??max(1,round(l/(o.gap??4.4))),W=o.w??1.5,us=own??Array.from({length:n},(_,j)=>l*(j+.5)/n),mark=rows.map((m,j)=>({v:m[0],h:m[1],kind:o.kinds?.[j]??'small' as const})).sort((p,q)=>p.v-q.v),ledge=mark.length>1?mark[1].v-.9:null
   const stone_=(p:number,q:number,v0:number,v1:number)=>{if(ledge!==null&&v0<ledge-.05){coat.field(f,o.band?'band':'wall',p,v0,q,min(v1,ledge),ledge,shift+17,tint);v0=ledge}if(v1>v0+.02)coat.field(f,'wall',p,v0,q,v1,top,shift,tint)}
   for(let j=0;j<n;j++){
    const c0=j?(us[j-1]+us[j])/2:0,c1=j<n-1?(us[j]+us[j+1])/2:l,u=us[j],w=wide?.[j]??W,x0=max(c0,u-w*.66),x1=min(c1,u+w*.66)
    stone_(c0,x0,foot,top);stone_(x1,c1,foot,top);let y=foot
    for(const {v,h,kind} of mark){const [s,sill,head]=rims[kind],a0=max(x0,u-w/2-w*s),a1=min(x1,u+w/2+w*s),y0=v-h*sill,y1=v+h*(1+head);stone_(x0,x1,y,y0);if(a0>x0+.02){stone_(x0,a0,y0,y1);stone_(a1,x1,y0,y1)}
     const k=.92+.12*r();coat.thing(f,`${kind}${kind==='small'?(r()*4|0):(r()*3|0)}` as Thing,a0,y0,a1,y1,0,[k*T_[0],k*T_[1],k*T_[2]]);y=y1}
    stone_(x0,x1,y,top)
    if(!low&&o.piers)f.box(trim,c0-.3,c0+.3,foot,top-.55,0,.36,'kbt')
   }
   // Balconies with stone railings before the tall windows, and the ledge that ties them together.
   if(i===0)for(const [u,v,w] of o.balcony??[]){const c=back?l-u:u;f.box(trim,c-w/2,c+w/2,v+.1,v+1.15,0,.95,'kbf');coat.thing(f,'rail',c-w/2,v+.1,c+w/2,v+1.2,.96,[1,1,1],min(1,w/20));b.hue=[.44,.42,.40];f.box(trim,c-w/2+.2,c+w/2-.2,v-.5,v+.1,0,.7,'kb');b.hue=undefined}
   b.hue=[1.02*T_[0],T_[1],.97*T_[2]];f.box(trim,-.2,l+.2,top-.5,top,-.1,.66,'k');if(ledge!==null)f.box(trim,-.1,l+.1,ledge-.02,ledge+.28,0,.45,'k');b.hue=undefined
  })
 }
 // A slope of a roof: u runs along its gutter, v down from the ridge.
 const slope=(part:Strip,P:readonly P3[],tint:Ink=[1,1,1])=>{
  const [a,c]=P,l=hypot(c[0]-a[0],c[2]-a[2]),w:Q=[(c[0]-a[0])/l,(c[2]-a[2])/l],top=max(...P.map(p=>p[1])),s=max(0,50-l)*r(),e=P[2],off=abs((e[0]-a[0])*w[1]-(e[2]-a[2])*w[0]),k=hypot(off,top-a[1])/max(.1,top-a[1]),n=(c[0]-a[0])*(P[2][2]-c[2])-(c[2]-a[2])*(P[2][0]-c[0]),q=P.map(p=>({p,m:[s+(p[0]-a[0])*w[0]+(p[2]-a[2])*w[1],(top-p[1])*k] as const}));if(n>0)q.reverse();coat.quad(part,q.map(x=>x.p),q.map(x=>x.m),tint)}
 // A roof with four slopes. The first two corners are the ends of a long side.
 const roof=(P:readonly [Q,Q,Q,Q],y:number,ridge:number,part:Strip,inset:number,o:{over?:number,tint?:Ink}={})=>{
  const cx=(P[0][0]+P[1][0]+P[2][0]+P[3][0])/4,cz=(P[0][1]+P[1][1]+P[2][1]+P[3][1])/4,e=P.map(([x,z]):Q=>{const l=hypot(x-cx,z-cz);return [x+(x-cx)/l*(o.over??.5),z+(z-cz)/l*(o.over??.5)]}),L=hypot(P[1][0]-P[0][0],P[1][1]-P[0][1])
  const s=mix(e[0],e[3],.5),t=mix(e[1],e[2],.5),a=mix(s,t,min(.5,inset/L)),c=mix(t,s,min(.5,inset/L)),A:P3=[a[0],ridge,a[1]],C:P3=[c[0],ridge,c[1]],E=e.map(([x,z]):P3=>[x,y,z])
  slope(part,[E[0],E[1],C,A],o.tint);slope(part,[E[1],E[2],C],o.tint);slope(part,[E[2],E[3],A,C],o.tint);slope(part,[E[3],E[0],A],o.tint);b.hue=[2.3,2.2,1.7];b.bar(lead,[A[0],A[1]+.2,A[2]],[C[0],C[1]+.2,C[2]],.6,.35);b.hue=[1.5,1.45,1.2];if(!low)for(const [p,q] of [[E[0],A],[E[3],A],[E[1],C],[E[2],C]])b.bar(lead,p,q,.26,.18,false);b.hue=undefined
  return {A,C}
 }
 // A window in the roof: its painted front with the gable, stone cheeks and two small slopes of slate.
 const dormer=(p:Q,q:Q,t:number,y:number,s:number,back=2)=>{
  const [x,z]=mix(p,q,t),f=new Face(b,x,y,z,atan2(-(q[1]-p[1]),q[0]-p[0])),k=.94+.1*r();f.box(trim,-1.15*s,1.15*s,0,2.9*s,-back,.3,'bfk');coat.cut(f,`dormer${r()*3|0}` as Thing,-1.4*s,0,2.8*s,4.05*s,[[.09,0],[.91,0],[.91,.74],[.09,.74]],.32,[k,k,k]);coat.cut(f,'dormer0',-1.4*s,0,2.8*s,4.05*s,[[0,.74],[1,.74],[1,.79],[.86,.885],[.68,.94],[.5,.96],[.32,.94],[.14,.885],[0,.79]],.36,[k,k,k])
  for(const k of [-1,1]){const p=[[1.4,3.2],[.95,3.62],[0,3.88]] as const;for(let i=1;i<3;i++){const [u,v]=p[i-1],[w,h]=p[i],a=f.at(k*u*s,v*s,.3),c=f.at(k*u*s,v*s,-back),d=f.at(k*w*s,h*s,-back),e=f.at(k*w*s,h*s,.3);if(k>0)b.quad(slate,a,c,d,e);else b.quad(slate,c,a,e,d)}}
 }
 const stack=(x:number,y:number,z:number,h:number,w=2.2)=>{const k=.86+.12*r();b.hue=[k,k*.98,k*.94];b.slab(stone,x,y+h/2,z,w,h,1.3,'b');b.hue=undefined;b.slab(trim,x,y+h,z,w+.3,.3,1.6)}
 // A high window that breaks through the edge of a roof: a round pediment on it and an urn on top.
 let carved=0
 const crown=(p:Q,q:Q,t:number,y:number)=>{
  const f=new Face(b,...((m:Q)=>[m[0],y,m[1]] as const)(mix(p,q,t)),atan2(-(q[1]-p[1]),q[0]-p[0])),k=.9+.12*r(),arc=Array.from({length:low?5:9},(_,i)=>{const a=PI*i/(low?4:8);return [.5+.5*cos(a),.365+.24*sin(a)] as const})
  f.box(trim,-1.6,1.6,-.1,1.6,-1.6,.25,'bkf');f.box(trim,-.45,.45,2.5,3.7,-.5,.35,'bkf');for(let i=1;i<arc.length;i++){const [a,v]=arc[i-1],[c,w]=arc[i];b.quad(trim,f.at(-2.1+4.2*a,-.3+5.2*v,.5),f.at(-2.1+4.2*c,-.3+5.2*w,.5),f.at(-2.1+4.2*c,-.3+5.2*w,-1.7),f.at(-2.1+4.2*a,-.3+5.2*v,-1.7))}
  coat.cut(f,`crown${carved++%2}` as Thing,-2.1,-.3,4.2,5.2,[[.12,0],[.88,0],[.88,.32],[1,.365],...arc.slice(1,-1),[0,.365],[.12,.32]],.52,[k,k,k*.98]);coat.cut(f,`crown${carved%2}` as Thing,-2.1,-.3,4.2,5.2,[[.38,.56],[.62,.56],[.62,.79],[.58,.86],[.57,.97],[.43,.97],[.42,.86],[.38,.79]],.56,[k,k,k*.98])
 }
 const T0:Q=[-124.8,-491.2],T1:Q=[-80,-507.7],main:[Q,Q,Q,Q]=[T0,T1,[-83.3,-517.7],[-128.4,-500.7]],long=hypot(T1[0]-T0[0],T1[1]-T0[1]),tall=[4.6,12.3,20,28.4,35.8,43.2]
 walls(main,12.1,[[5.75,5.6],[-1.9,4.6]],{at:tall,w:1.95,gap:7.6,kinds:['tall','round'],band:true,balcony:tall.map(u=>[u,4.4,3.9] as const)})
 // Between the windows a medallion above and a statue in its niche below.
 if(!low){const f=new Face(b,T0[0],0,T0[1],atan2(-(T1[1]-T0[1]),T1[0]-T0[0]));for(const u of [8.45,16.1,32.1,39.5]){coat.thing(f,'medal',u-.95,7.1,u+.95,10.3,.34);coat.thing(f,'niche',u-.9,-.3,u+.9,3.6,.34)}}
 {const {A,C}=roof(main,12.1,22.2,'lead',5);const on=(t:number):Q=>[A[0]+(C[0]-A[0])*t,A[2]+(C[2]-A[2])*t];for(const t of [.11,.27,.5,.66,.9]){const [x,z]=on(t);b.hue=[.95,.93,.88];b.slab(stone,x,22.4,z,3.0,1.3,1.5,'b');b.hue=undefined;b.slab(trim,x,23.15,z,3.4,.3,1.9)}
  for(const u of tall)if(u<24||u>40)crown(T0,T1,u/long,12.1)
  if(!low)for(let i=0;i<8;i++){const t=(8.45+i*3.85)/long,p=mix(T0,T1,t),q=mix(main[3],main[2],t),[x,z]=mix(p,q,.215);if(i===3)continue;b.slab(trim,x,16.2,z,1.0,1.3,1.1,'b');coat.thing(new Face(b,x,16.2,z,atan2(-(T1[1]-T0[1]),T1[0]-T0[0])),'eye',-.55,-.68,.55,.7,.85)}
  for(const t of [.0,1]){const [x,z]=on(t);spike(x,22,z,7,.10)}}
 // The tall chimney at its left end, and the steep gable in the corner of the court.
 {b.hue=[.96,.95,.91];b.slab(stone,-127.2,16.6,-499,2.0,9.4,1.6,'b');b.hue=undefined;b.slab(trim,-127.2,21.5,-499,2.5,.5,2.1)}
 {const f=new Face(b,...((m:Q)=>[m[0],0,m[1]] as const)(mix(T0,T1,30.2/long)),atan2(-(T1[1]-T0[1]),T1[0]-T0[0])),top=f.at(0,18.9,.6),end=f.at(0,18.9,-4.6);b.tri(stone,f.at(-3.4,12.1,.5),f.at(3.4,12.1,.5),top);for(const k of [-1,1]){const p=f.at(k*3.6,12,.6),q=f.at(k*3.6,12,-1);if(k>0)slope('lead',[p,q,end,top]);else slope('lead',[p,q,end,top]);b.bar(trim,p,top,.4,.35,false)}}
 const wing:[Q,Q,Q,Q]=[[-136.7,-529.8],[-117.9,-561.7],[-105.5,-554.6],[-129,-525.2]];walls(wing,12.1,[[5.7,5.4]],{gap:7,w:1.9,kinds:['tall']});{const {A,C}=roof(wing,12.1,21.2,'lead',5);for(const t of [.1,.5,.9])stack(A[0]+(C[0]-A[0])*t,20,A[2]+(C[2]-A[2])*t,2.8)}
 const inner:[Q,Q,Q,Q]=[[-91.7,-472.2],[-101.1,-500.9],[-86.7,-505.4],[-77.5,-476.6]];walls(inner,7.4,[[3.2,3.4]],{gap:5});roof(inner,7.4,14.2,'slate',6)
 // The round stair that stands in the corner of the court with a clock on it, and a small lantern of lead.
 b.turn(stone,-101.4,-496.2,[[1.9,FOOT],[1.9,15.3],[2.25,15.6],[2.25,16.3]],low?8:14);b.turn(worn,-101.4,-496.2,[[2.25,16.3],[2.0,17.9],[1.3,19.6],[.6,20.4],[.6,21.2],[.1,22.3]],low?8:14)
 if(!low)for(const a of [-.75,.12])coat.thing(new Face(b,-101.4+sin(a)*1.93,0,-496.2+cos(a)*1.93,a),'eye',-.65,12.9,.65,14.6,.3)
 b.turn(lead,-92,-503,[[1.1,14],[1.1,19.4],[1.5,19.6],[1.3,21],[.5,21.9],[.1,22.7]],low?6:10)
 // ---- the low wing before it, six dormers between a pavilion at each end
 const front:[Q,Q,Q,Q]=[[-81.2,-467.8],[-45,-481.2],[-47.2,-487.1],[-83.3,-474.1]];walls(front,5.8,[[-1.4,3.2]],{gap:6.4,w:1.4});roof(front,5.8,10.1,'slate',1,{tint:[1.34,1.27,1.18]});for(let i=0;i<6;i++)dormer(front[0],front[1],(i+.5)/6,3.05,1.25,3)
 for(const P of [[[-88.7,-463],[-80.6,-465.7],[-83.7,-474.9],[-91.7,-472.2]],[[-44,-479.2],[-36.3,-481.9],[-45.2,-506.7],[-52.9,-504]]] as [Q,Q,Q,Q][]){
  walls(P,5.9,[[-1.4,3.2]],{gap:6,w:2});const long=hypot(P[1][0]-P[0][0],P[1][1]-P[0][1])<hypot(P[2][0]-P[1][0],P[2][1]-P[1][1]),S:[Q,Q,Q,Q]=long?[P[1],P[2],P[3],P[0]]:P;const {A,C}=roof(S,5.9,14.2,'slate',4.4,{tint:[1.16,1.12,1.08]});for(const E of [A,C])spike(E[0],14,E[2],2.2);dormer(P[0],P[1],.5,2.9,1.45,3)}
 stack(-90.2,8,-477,7,1.7);stack(-82.3,8,-479.5,7,1.7);stack(-51,8,-486,9.3,1.9)
 // ---- the long house on the left, its terrace with a railing and the pavilion of slate on it, the open pavilion, the towers
 const flat=(P:readonly Q[],y:number,rows:readonly (readonly [number,number])[],o:Parameters<typeof walls>[3]={gap:4.8,w:2})=>{walls(P,y,rows,o);const [a,c,d,e]=P;for(const [p,q] of [[a,c],[c,d],[d,e],[e,a]] as const)b.bar(trim,[p[0],y+.5,p[1]],[q[0],y+.5,q[1]],.3,1.0)}
 flat([[-144.5,-494.7],[-126.3,-494.7],[-126.3,-498],[-144.6,-497.6]],12.1,[[6.1,4.2],[-1.6,3.6]],{at:[2.7,6.0,9.0,11.9,15.2],ws:[1.05,.9,1.75,.9,1.05],kinds:['small','round'],band:true,balcony:[[9,4.4,8.6]]})
 if(!low){const f=new Face(b,-144.5,0,-494.7,0);for(const u of [4.6,7.6,10.4,13.4])f.box(trim,u-.24,u+.24,5.6,10.9,0,.42,'kb');f.box(trim,4.2,13.8,10.9,11.5,0,.5,'k')}
 flat([[-147.4,-496.2],[-139.9,-525.2],[-135.9,-523.9],[-143.7,-495.1]],12.1,[[6.1,4.2]]);flat([[-91.7,-540.9],[-82.4,-535.4],[-64.9,-525.2],[-62.3,-528.9]],12,[[6,3.6]])
 {const x=-135.2,z=-501,n=low?6:8;b.turn(stone,x,z,[[5.3,12],[5.3,15.3]],n);b.turn(trim,x,z,[[5.3,15.2],[5.9,15.4],[5.9,15.8],[5.4,15.9]],n);b.turn(slate,x,z,[[5.7,15.8],[5.0,17.9],[4.7,18.5]],n);b.turn(lead,x,z,[[5.0,18.4],[4.9,18.7],[1.9,19.7],[.2,20]],n);if(!low){const f=new Face(b,x,0,z+5.05,0);f.box(trim,-1.2,1.2,14.6,17,-.6,.35,'bk');coat.thing(f,'eye',-.95,14.8,.95,17.1,.66)}}
 {const x=-86,z=-538.5,R=4.6;for(let i=0;i<8;i++){const a=PI/8+i*PI/4;b.pipe(stone,[[x+R*cos(a),11,z+R*sin(a)],[x+R*cos(a),16.3,z+R*sin(a)]],.8,4)}b.turn(stone,x,z,[[R+.9,FOOT],[R+.9,12.2]],8);b.turn(trim,x,z,[[R+.5,15.6],[R+.9,16.2],[R+.9,17],[R+.3,17.2]],low?8:16);b.turn(worn,x,z,[[R+.3,17.2],[R,18.6],[R*.72,20],[R*.3,20.9],[.9,21]],low?8:16);b.turn(trim,x,z,[[.95,21],[.9,22.5],[1.2,22.7]],8);b.turn(worn,x,z,[[1.2,22.7],[.7,23.4],[.1,23.9]],8);spike(x,23.8,z,1.2)}
 // Round the drum of a tower stand tall windows of stone, each with a pediment, and a chimney leans against it.
 const tower=(x:number,z:number,R:number,o:{by?:number,seen?:boolean}={})=>{
  const n=low?10:20,m=low?6:10;if(o.seen!==false)b.turn(stone,x,z,[[R,FOOT],[R,12.7],[R+.55,13.2],[R+.55,13.5]],n);b.turn(trim,x,z,[[R+.45,13.4],[R+.45,14.35],[R+.1,14.4],[R-.3,14.4]],n);b.turn(stone,x,z,[[R-.3,14.3],[R-.3,16.9],[R-.1,17.2]],n)
  b.turn(worn,x,z,[[R-.1,17.1],[R*.93,18.3],[R*.76,19.9],[R*.48,21.3],[1.05,21.9]],n);b.turn(trim,x,z,[[1.2,21.8],[1.2,22.2],[.55,22.3],[.55,24.9],[1.15,25.1],[1.2,25.4]],m);if(!low)for(let i=0;i<6;i++){const a=i*PI/3+.3;b.pipe(trim,[[x+.92*cos(a),22.1,z+.92*sin(a)],[x+.92*cos(a),25.1,z+.92*sin(a)]],.26,4)}
  b.turn(lead,x,z,[[1.2,25.4],[1.0,26.3],[.45,27],[.3,27.6],[.08,28]],m);spike(x,27.8,z,3.2,.10)
  if(o.seen!==false)for(const a of [-.95,.32,1.45]){const f=new Face(b,x+sin(a)*(R-.35),0,z+cos(a)*(R-.35),a);f.box(trim,-.95,.95,14.3,19.2,-1.6,.25,'bk');coat.thing(f,'small0',-.75,14.5,.75,18.8,.5);b.tri(trim,f.at(-1.2,19.1,.55),f.at(1.2,19.1,.55),f.at(0,20.2,.55));f.box(trim,-1.15,1.15,18.9,19.2,-1.2,.55,'bk')
   const g=new Face(b,x+sin(a)*R,0,z+cos(a)*R,a);coat.thing(g,'tall0',-1.05,5.5,1.05,11.5,.32);g.box(trim,-1.4,1.4,11.4,11.9,-.3,.45,'k');coat.thing(g,'round1',-1,-2.2,1,2.8,.32)}
  if(o.by){b.hue=[.94,.92,.87];b.slab(stone,x+o.by,16.6,z-1.2,2.0,9.2,1.7,'b');b.hue=undefined;b.slab(trim,x+o.by,21.3,z-1.2,2.5,.5,2.2)}
 }
 tower(-147.8,-492,4.3,{by:5.2});tower(-136.9,-528.6,4.3,{by:5});tower(-117.2,-560.9,4.3,{seen:false})
 // The tower beside the chapel is lower and stouter than the others.
 {const x=-47.8,z=-521.8,R=4.1,n=low?10:18;b.turn(stone,x,z,[[R-.3,FOOT],[R-.3,11.4],[R+.1,11.7],[R+.1,12.5]],n);b.turn(worn,x,z,[[R,12.5],[R*.98,13.8],[R*.82,15.3],[R*.5,16.6],[1.1,17]],n);b.turn(trim,x,z,[[1.2,17],[1.1,17.3],[1.1,18.7],[1.4,18.9]],low?6:10);b.turn(worn,x,z,[[1.4,18.9],[1,19.9],[.3,20.6],[.1,21]],low?6:10);spike(x,20.8,z,1.6)}
 // ---- the chapel: a tall steep roof, turrets at its corners, and the spire of lead that one sees from everywhere
 {
  const x=-58.8,z=-522,w=6.9,d=5.2,Y=19,f=new Face(b,x,0,z+d,0),P:[Q,Q,Q,Q]=[[x-w,z+d],[x+w,z+d],[x+w,z-d],[x-w,z-d]];walls(P,Y,[],{});f.box(trim,-w-.4,w+.4,Y-.2,Y+.9,-2*d-.4,.4,'b')
  // One tall window with a round head, tracery in it.
  coat.thing(f,'chapel',-.9,8.5,3.5,16.9,.34)
  {const y0=Y+.7,y1=Y+10.2,k1=.45,c=(sx:number,sz:number,k:number,y:number):P3=>[x+sx*w*k,y,z+sz*d*k];for(const [p,q] of [[[-1,1],[1,1]],[[1,1],[1,-1]],[[1,-1],[-1,-1]],[[-1,-1],[-1,1]]] as const)slope('lead',[c(p[0],p[1],1.05,y0),c(q[0],q[1],1.05,y0),c(q[0],q[1],k1,y1),c(p[0],p[1],k1,y1)],[.86,.86,.88]);b.slab(lead,x,y1+.2,z,2*w*k1+.5,.4,2*d*k1+.5);if(!low)for(let i=0;i<=6;i++)for(const s of [-1,1])spike(x+(i/3-1)*w*k1,y1+.3,z+s*d*k1,1.5,.09)}
  // The lantern: open between eight thin posts, gables above them, then the needle.
  const top=Y+10.4;b.turn(lead,x,z,[[1.9,top],[1.6,top+1],[1.5,top+1.2]],8);for(let i=0;i<8;i++){const a=i*PI/4;b.pipe(lead,[[x+1.35*cos(a),top+1,z+1.35*sin(a)],[x+1.35*cos(a),top+5.2,z+1.35*sin(a)]],.2,3);spike(x+1.6*cos(a),top+5,z+1.6*sin(a),1.9,.14)}
  b.turn(lead,x,z,[[.8,top+1],[.8,top+5]],6);b.turn(lead,x,z,[[1.75,top+5],[1.7,top+5.5],[1.15,top+6.4],[.62,top+9.4],[.1,top+12.6]],8);spike(x,top+12.4,z,2.6)
  for(const [sx,sz] of [[-1,1],[1,1],[1,-1],[-1,-1]] as const){
   const X=x+sx*(w+.1),Z=z+sz*(d+.1),n=low?6:8;b.hue=[.93,.92,.88];b.turn(stone,X,Z,[[1.05,FOOT],[1.05,Y-3.2],[1.3,Y-2.9],[1.3,Y-2.6],[1.0,Y-2.5],[1.0,Y+1.4],[1.25,Y+1.6],[1.2,Y+1.9]],n);b.hue=[.66,.67,.69]
   if(sx>0||sz<0){b.turn(trim,X,Z,[[.62,Y+1.9],[.58,Y+4.6],[.86,Y+4.8],[.86,Y+5.1]],n);b.turn(worn,X,Z,[[1.0,Y+5.1],[.72,Y+6.1],[.3,Y+6.9],[.12,Y+7.6]],n);if(!low)for(let i=0;i<4;i++){const a=.4+i*PI/2,f=new Face(b,X+sin(a)*.72,0,Z+cos(a)*.72,a);b.quad(glass,f.at(-.22,Y+2.4,.3),f.at(.22,Y+2.4,.3),f.at(.22,Y+4.2,.3),f.at(-.22,Y+4.2,.3))}}
   else{b.turn(trim,X,Z,[[.7,Y+1.9],[.6,Y+4.4],[.8,Y+4.6]],6);b.pipe(copper,[[X,Y+4.5,Z],[X+.05,Y+6.2,Z],[X-.05,Y+7.0,Z]],.38,5,.2);ball(b,copper,X,Y+7.3,Z,.28,5)}
   b.hue=undefined
  }
  if(!low){
   for(const u of [-4.7,-2.9,2.9,4.7])f.box(trim,u-.22,u+.22,FOOT,Y-1,0,.3,'kb');for(const v of [Y-3.1,Y-7.6]){f.box(trim,-w+.9,-2.2,v,v+.35,0,.42,'k');f.box(trim,2.2,w-.9,v,v+.35,0,.42,'k')}
   for(let i=0;i<=8;i++){const u=-w+1.2+(2*w-2.4)*i/8,p=f.at(u,Y+.9,.1);b.bar(trim,p,[p[0],p[1]+1.25,p[2]],.22,.22,false);if(i%2===0)spike(p[0],p[1]+1.2,p[2],1.1,.12);if(i<8){const q=f.at(u+(2*w-2.4)/8,Y+1.95,.1);b.bar(trim,[p[0],p[1]+1.05,p[2]],q,.16,.18,false)}}
   // A gable of carved stone stands before the foot of its wall, over the roof of the low wing.
   {const g=[-4.8,.4,6.9] as const;b.tri(worn,f.at(g[0],g[2],1.4),f.at(g[1],g[2],1.4),f.at((g[0]+g[1])/2,g[2]+2.3,1.4));b.hue=[.8,.79,.76];f.box(trim,g[0]-.3,g[1]+.3,g[2]-1.4,g[2],0,1.5,'kb');b.hue=undefined}
  }
  // The choir lies lower behind it, round at its end.
  b.turn(stone,x+9,z-1,[[4,FOOT],[4,11],[4.4,11.3]],low?8:12);b.turn(slate,x+9,z-1,[[4.4,11.3],[.3,15.6]],low?8:12)
 }
 // The terrace of the Constable on the right: a high wall along the lake, dark with damp, a paler one before it with two
 // doors, and the ramp by which one drives up. Lamps stand on it.
 {
  const wall=(p:Q,q:Q,y0:number,y1:number,k:number)=>{const l=hypot(q[0]-p[0],q[1]-p[1]),f=new Face(b,p[0],0,p[1],atan2(-(q[1]-p[1]),q[0]-p[0])),n=low?3:max(2,round(l/3.4)),h=(u:number)=>y0+(y1-y0)*u/l
   for(let i=0;i<n;i++){const a=l*i/n,c=l*(i+1)/n;for(const [v0,v1,m] of [[0,.45,.82],[.45,.86,1],[.86,1,.72]] as const){const t=k*m*(.9+.2*r()),y=(u:number,v:number)=>FOOT+(h(u)-FOOT)*(.5+.5*v);b.hue=[t,t*.99,t*.95];b.quad(stone,f.at(a,y(a,v0)),f.at(c,y(c,v0)),f.at(c,y(c,v1)),f.at(a,y(a,v1)))}}b.hue=undefined
   b.bar(trim,[p[0],y0+.15,p[1]],[q[0],y1+.15,q[1]],.7,.35);return f}
  wall([-36.2,-483],[-19,-484],5.1,5.1,.56);const f=wall([-19,-478],[-4.6,-472],5.2,5.2,.84);wall([-19,-484],[-19,-478],5.1,5.2,.9);wall([-4.6,-472],[10,-436],5.2,1.6,.74)
  if(!low)for(const u of [4.6,13.4]){const n=6;b.quad(glass,f.at(u-.9,-1,.3),f.at(u+.9,-1,.3),f.at(u+.9,2.1,.3),f.at(u-.9,2.1,.3));for(let i=0;i<n;i++){const p=(k:number):P3=>f.at(u-.9*cos(PI*k/n),2.1+.9*sin(PI*k/n),.3);b.tri(glass,f.at(u,2.1,.3),p(i+1),p(i))}}
  b.slab(stone,-31.5,6.7,-486,3.2,3.2,2.6,'b');b.slab(trim,-31.5,8.4,-486,3.7,.35,3.1)
  for(const [x,z] of [[-22,-484],[-5,-472.5],[-1,-463]] as const){b.pipe(trim,[[x,5.2,z],[x,8.3,z]],.16,5);ball(b,trim,x,8.7,z,.34,6)}
 }
 // ---- the house of Enghien on its own terrace beyond the bridge: a hundred metres of small windows under a flat roof
 {
  const P:[Q,Q,Q,Q]=[[18.8,-636.4],[110,-600.4],[114.2,-609.4],[23.1,-645.3]];walls(P,17.2,[[13.0,2.7],[8.2,2.9]],{foot:7.2,gap:4.4,w:1.25});roof(P,17.2,18.9,'lead',3,{over:-.6});b.bar(trim,[P[0][0],17.7,P[0][1]],[P[1][0],17.7,P[1][1]],.3,.9)
  for(let i=0;i<9;i++){const [x,z]=mix(mix(P[0],P[3],.5),mix(P[1],P[2],.5),(i+.6)/9.4);b.slab(stone,x,19.2,z,1.3,2.0,1.1,'b');b.slab(paint('brick',0x9a5a44),x,20.4,z,.9,.45,.5,'b')}
  const a:Q=[4,-622],c:Q=[116,-578],n=low?6:28;b.hue=undefined;for(let i=0;i<n;i++){const p=mix(a,c,i/n),q=mix(a,c,(i+1)/n),k=.62+.16*r();b.hue=[k,k*1.0,k*.98];b.quad(stone,[p[0],-9,p[1]],[q[0],-9,q[1]],[q[0],7,q[1]],[p[0],7,p[1]])}b.hue=undefined;b.bar(trim,[a[0],7.1,a[1]],[c[0],7.1,c[1]],.6,.3)
  b.quad(paint('stone',0x77805a),[a[0],7,a[1]],[c[0],7,c[1]],[114,7,-606],[18,7,-640])
 }
 // All of it goes under one skin.
 const flat_=new T.Group();b.into(flat_);habit.body=was.body;habit.age=was.age
 coat.take(flat_,new Map<T.Material,readonly [Strip|'plain',Ink]>([[stone,['wall',[.90,.89,.88]]],[trim,['plain',[.94,.92,.87]]],[worn,['lead',[.92,.90,.88]]],[slate,['slate',[.95,.95,.97]]],[lead,['plain',[.25,.31,.50]]],[glass,['plain',[.025,.026,.029]]],[copper,['plain',[.13,.20,.17]]],[turf,['plain',[.22,.28,.11]]],[pot,['plain',[.45,.16,.09]]]]));coat.into(g)
}
