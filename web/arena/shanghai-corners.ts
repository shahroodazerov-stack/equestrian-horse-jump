// The four corners of the ring in Shanghai: the wall with the big screen over the place of the prize-giving, a small screen
// opposite, two round towers of glass, and the way in for the horses under the seats of the gate end.
import {pieces} from './real/pieces'
import {group} from '../mesh'
import {along,Body,type P3} from './body'
import {clear} from './parts'
import type {Stage,Wall} from './real/stage'
import {black} from './real/tiers'
import {bank,middle,cheek,clay,dark,deck,dim,pale,rail,wall} from './shanghai-bowl'
import {lintel,long,podium,post_,strip,type Boards} from './shanghai-boards'
import {paint,settle} from './surfaces'

const {PI,sin,cos,max,round,hypot,floor}=Math
type Glass=ReturnType<typeof group>
// A wall that faces into the ring from a corner: x runs along it, z towards the sand.
const corner=(x:number,z:number,yaw:number)=>{const c=cos(yaw),s=sin(yaw);return (u:number,v:number,d=0):P3=>[x+u*c+d*s,v,z-u*s+d*c]}
const world=(p:P3):P3=>[p[0],p[1],p[2]+middle]
export function corners(s:Stage,q:Boards,panes:Glass,rooms:Glass):Wall[]{
 const {low}=s,b=new Body(),root=group(s.root,0,0,middle);root.name='Corners';const paper=(at:ReturnType<typeof corner>,x0:number,x1:number,y0:number,y1:number,d:number,f:number[])=>q.print.quad(...([at(x0,y0,d),at(x1,y0,d),at(x1,y1,d),at(x0,y1,d)].map(world) as [P3,P3,P3,P3]),f)
 const plane=(m:Parameters<Body['quad']>[0],at:ReturnType<typeof corner>,x0:number,x1:number,y0:number,y1:number,d=0)=>b.quad(m,at(x0,y0,d),at(x1,y0,d),at(x1,y1,d),at(x0,y1,d))
 const ledge=(at:ReturnType<typeof corner>,x0:number,x1:number,y:number,out:number)=>{b.quad(deck(),at(x0,y,out),at(x1,y,out),at(x1,y,0),at(x0,y,0));plane(wall(),at,x0,x1,y-.5,y,out);b.quad(dim(),at(x1,y-.5,out),at(x0,y-.5,out),at(x0,y-.5,0),at(x1,y-.5,0));for(const h of [.55,1.05])b.pipe(rail(),[at(x0,y+h,out-.08),at(x1,y+h,out-.08)],.02,low?3:5);const n=max(1,round((x1-x0)/1.5));for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;b.pipe(rail(),[at(x,y,out-.08),at(x,y+1.05,out-.08)],.017,low?3:4)}}
 // ---- the big screen. The wall under it stands open to the yard behind; there the winners get their rugs.
 const yaw=.575,A=corner(-31.2,-45.7,yaw)
 plane(wall(),A,-8.4,8.2,5.6,14.3);plane(clay(),A,-8.4,8.2,2.95,3.3,.02);plane(wall(),A,-8.4,8.2,3.3,5.6);plane(dark(),A,-8.4,8.2,0,2.95,-4.5);b.quad(dim(),A(8.2,2.95,0),A(-8.4,2.95,0),A(-8.4,2.95,-4.5),A(8.2,2.95,-4.5));b.quad(deck(),A(-8.4,.03,.6),A(8.2,.03,.6),A(8.2,.03,-4.5),A(-8.4,.03,-4.5))
 for(const [x,k] of [[-8.4,-1],[8.2,1]] as const){const Q=[A(x,0,0),A(x,0,-12),A(x,14.3,-12),A(x,14.3,0)];k>0?b.quad(cheek(),Q[0],Q[1],Q[2],Q[3]):b.quad(cheek(),Q[1],Q[0],Q[3],Q[2]);b.quad(cheek(),...(k>0?[Q[1],Q[0],Q[3],Q[2]]:[Q[0],Q[1],Q[2],Q[3]]) as [P3,P3,P3,P3])}
 for(const [x0,x1,y0,y1] of [[-4.95,8,11.93,12.14],[-4.95,8,6.72,6.93],[-4.95,-4.72,6.9,11.95],[7.77,8,6.9,11.95]])plane(paint('steel',0x1c1e22),A,x0,x1,y0,y1,.42)
 for(const k of [-1,1]){const x=k>0?8:-4.95,Q=[A(x,6.72,.42),A(x,6.72,0),A(x,12.14,0),A(x,12.14,.42)];k>0?b.quad(paint('steel',0x1c1e22),Q[0],Q[1],Q[2],Q[3]):b.quad(paint('steel',0x1c1e22),Q[1],Q[0],Q[3],Q[2])}
 ledge(A,-5.5,7.6,5.1,1.5);paper(A,-2.4,7,3.45,4.76,1.54,q.one('strip0',700,98,strip(0)))
 {const P=corner(-27.4,-44.4,yaw);b.quad(paint('fibre',0x1f315f),P(-5,.5,1.7),P(5,.5,1.7),P(5,.5,-.2),P(-5,.5,-.2));plane(paint('fibre',0x1b2a55),P,-5,5,0,.5,1.7);paper(P,-3.8,3.8,.5,3.13,0,q.one('podium',560,194,podium));plane(dim(),P,-3.8,3.8,.5,3.13,-.12);b.quad(dim(),P(3.8,.5,-.12),P(-3.8,.5,-.12),P(-3.8,3.13,-.12),P(3.8,3.13,-.12));for(const x of [-3,0,3])b.bar(black(),P(x,0,-1.7),P(x,2.9,-.14),.05,.05)
  // The steps for one, two and three, white, and flowers in tubs.
  for(const [x,h] of [[-1.5,.42],[0,.66],[1.5,.3]]){const c=P(x,.5+h/2,.75);b.bar(paint('fibre',0xe9ebee),P(x-.72,.5+h/2,.75),P(x+.72,.5+h/2,.75),.8,h);void c}}
 // Left and right of it the walk behind the seats goes on to the wall: a parapet with a rail, a line of clay red under it, a second
 // floor of clay below, a pier where walk and wall meet. Behind both one sees out to the park and to the street.
 for(const [u0,u1,k] of [[-15.6,-8.4,-1],[8.2,14.6,1]] as const){
  plane(wall(),A,u0,u1,6.9,8.55,-1.9);b.quad(pale(),A(u0,8.55,-1.9),A(u1,8.55,-1.9),A(u1,8.55,-2.2),A(u0,8.55,-2.2));plane(clay(),A,u0,u1,6.35,6.9,-1.86);b.quad(deck(),A(u0,7.4,-2.2),A(u1,7.4,-2.2),A(u1,7.4,-7.2),A(u0,7.4,-7.2));b.quad(dim(),A(u1,6.35,-1.9),A(u0,6.35,-1.9),A(u0,6.35,-7.2),A(u1,6.35,-7.2))
  plane(wall(),A,u0,u1,12.4,14.5,-2.1);b.quad(dim(),A(u1,12.4,-2.1),A(u0,12.4,-2.1),A(u0,12.4,-7.2),A(u1,12.4,-7.2));plane(clay(),A,u0,u1,3.3,4.1,-7);plane(dark(),A,u0,u1,4.1,6.35,-7.15);for(const h of [.42,.84])b.pipe(rail(),[A(u0,8.55+h,-2),A(u1,8.55+h,-2)],.02,low?3:5);for(let i=0;i<=5;i++){const u=u0+(u1-u0)*i/5;b.pipe(rail(),[A(u,8.5,-2),A(u,9.39,-2)],.017,low?3:4)}
  const e=k<0?u0:u1-1.5;plane(dark(),A,e,e+1.5,6.9,14.5,-1.2);b.bar(wall(),A(k<0?-9.1:8.9,3.3,-1.6),A(k<0?-9.1:8.9,14.4,-1.6),1.3,1.1)}
 // Through the gap left of the screen one looks at the red render of the next house, a line of windows under its roof (531 and 605).
 {const red=paint('render',0x985a46);plane(red,A,-27,-7.5,0,10.4,-17);plane(red,A,-27,-7.5,11.6,12.5,-17);plane(paint('render',0x39332f),A,-27,-7.5,10.4,11.6,-17.3);if(!low)for(let u=-26.4;u<-7.6;u+=2.1)b.bar(red,A(u,10.4,-16.9),A(u,11.6,-16.9),.35,.3,false);b.quad(red,A(-7.5,0,-17),A(-7.5,0,-27),A(-7.5,12.5,-27),A(-7.5,12.5,-17))}
 // ---- the small screen over the corner by the guests
 const yawB=-2.78,B=corner(27.7,55.1,yawB)
 plane(wall(),B,-6.3,5.3,5.2,14.3);plane(clay(),B,-6.3,5.3,4.7,5,.02);plane(wall(),B,-6.3,5.3,5,5.2);plane(dark(),B,-6.3,5.3,0,4.7,-5);b.quad(dim(),B(5.3,4.7,0),B(-6.3,4.7,0),B(-6.3,4.7,-5),B(5.3,4.7,-5));b.quad(deck(),B(-6.3,.03,.6),B(5.3,.03,.6),B(5.3,.03,-5),B(-6.3,.03,-5))
 for(const [x,k] of [[-6.3,-1],[5.3,1]] as const){const Q=[B(x,0,0),B(x,0,-9),B(x,14.3,-9),B(x,14.3,0)];b.quad(cheek(),...(k>0?[Q[0],Q[1],Q[2],Q[3]]:[Q[1],Q[0],Q[3],Q[2]]) as [P3,P3,P3,P3]);b.quad(cheek(),...(k>0?[Q[1],Q[0],Q[3],Q[2]]:[Q[0],Q[1],Q[2],Q[3]]) as [P3,P3,P3,P3])}
 for(const [x0,x1,y0,y1] of [[-4.4,4.4,12.72,12.92],[-4.4,4.4,7.8,8],[-4.4,-4.2,8,12.72],[4.2,4.4,8,12.72]])plane(paint('steel',0x1c1e22),B,x0,x1,y0,y1,.2);ledge(B,-6.2,3.5,6,1.8)
 paper(B,-4.6,2.2,5.12,5.88,1.84,q.one('strip1',700,98,strip(1)));b.bar(cheek(),B(-1.6,0,-.4),B(-1.6,4.7,-.4),.5,.5)
 // ---- the two round towers: floors of glass between bands, each pane flat
 const tower=(x:number,z:number,r:number,y0:number,floors:readonly number[],from:number,to:number)=>{
  const n=max(6,round(r*(to-from)/(low?3:1.7))),p=(a:number,k=r):[number,number]=>[x+k*sin(a),z+k*cos(a)],chord=(t:number):[number,number]=>{const [fx,fz]=p(from),[gx,gz]=p(to);return [fx+(gx-fx)*t,fz+(gz-fz)*t]}
  for(let i=0;i<n;i++){const a=from+(to-from)*i/n,c=from+(to-from)*(i+1)/n,[ax,az]=p(a),[cx,cz]=p(c),m=(a+c)/2,w=hypot(cx-ax,cz-az)
   let y=y0;for(const h of floors){const [gx,gz]=p(m,r*cos((c-a)/2)-.09);clear(panes,gx,y+h/2+.18,gz+middle,w,h-.36,m);{const up=y>y0+.1,k=.93+.12*((i*7)%5)/5,l=up?.65:.8,o=up?.85:.8;b.hue=[k,k,k];b.quad(paint('glass',0x2a363c),[ax,y-l,az],[cx,y-l,cz],[cx,y+o,cz],[ax,y+o,az]);b.hue=undefined}b.bar(rail(),[ax,y+.1,az],[ax,y+h,az],.07,.12,false);if(!low&&(i*5+round(y))%4)b.bar(rail(),[ax,y+h*.72,az],[cx,y+h*.72,cz],.05,.07,false);
    // Inside: a floor, a ceiling, a wall far back. Somebody stands at the glass.
    const [bx,bz]=chord((i)/n),[ex,ez]=chord((i+1)/n);if(q.evening){const up=y>y0+.1,g=(up?[1.75,1.7,.5,1.6]:[.55,.95,.7,.62])[floor(4*i/n)],o=.03,B:P3=[bx+(ax-bx)*o,y+.86,bz+(az-bz)*o+middle],E:P3=[ex+(cx-ex)*o,y+.86,ez+(cz-ez)*o+middle];q.glow.wall(B,E,h-1.2,g,{room:20,dark:0,foot:.78,tone:[.235,.25,.245]});if(i%2)q.glow.lamps([(ax+bx)/2,y+h-.26,(az+bz)/2+middle],[(cx+ex)/2,y+h-.26,(cz+ez)/2+middle],1.2)}b.quad(paint('timber',0x6a5b4c),[ax,y+.12,az],[cx,y+.12,cz],[ex,y+.12,ez],[bx,y+.12,bz]);b.quad(paint('render',0x6f6b66),[cx,y+h-.2,cz],[ax,y+h-.2,az],[bx,y+h-.2,bz],[ex,y+h-.2,ez]);b.quad(paint('render',[0x5d5e5c,0x4c4e50,0x303235,0x585653][floor(4*i/n)]),[bx,y,bz],[ex,y,ez],[ex,y+h,ez],[bx,y+h,bz]);if(!low&&i%3===1){const [qx,qz]=p(m,r*.62);b.slab(paint('render',0x9a948a),qx,y+.55,qz,.7,.8,.7,'b');b.slab(paint('fibre',0x3a3f47),qx+.9,y+.6,qz+.2,.5,.95,.5,'b')}if(!low&&q.evening)for(let w=0;w<2;w++){const v=(i*5+w*3+round(y))%7;if(v>4)continue;const [hx,hz]=p(m+(w-.5)*.09,r*(.80-.05*v)),D=paint('canvas',[0x1b1d22,0x23262d,0x2b2622,0x3a3d42,0x1a1f2c][v]);if(v<3)b.turn(D,hx,hz,[[.15,y+.12],[.17,y+.95],[.23,y+1.35],[.21,y+1.50],[.08,y+1.56],[.11,y+1.68],[.09,y+1.82],[.02,y+1.86]],6);else b.slab(D,hx,y+.55,hz,1.5,.86,.7,'b')}y+=h}
   b.quad(paint('render',0x55595d),[ax,y-.2,az],[cx,y-.2,cz],[cx,y+.7,cz],[ax,y+.7,az])}
 }
 // The far one, after photo 605: an open terrace with the glass set back behind it, over it a broad band of pale panels, then one high
 // storey of glass up to the roof.
 {const x=30,z=-58.5,from=-1.9,to=1.15,n=low?6:9,p=(a:number,k:number,y:number):P3=>[x+k*sin(a),y,z+k*cos(a)],y0=5.3,y1=8.75,y2=10.1,y3=14.2,t=bank(s,0,middle,0,31,'Terrace of the glass tower')
  const ring=(m:Parameters<Body['quad']>[0],k:number,l:number,a:number,c:number,y:number,h:number)=>b.quad(m,p(a,k,y),p(c,k,y),p(c,l,h),p(a,l,h))
  for(let i=0;i<n;i++){const a=from+(to-from)*i/n,c=from+(to-from)*(i+1)/n,m=(a+c)/2,w=(k:number)=>2*k*sin((c-a)/2),g=(k:number)=>k*cos((c-a)/2),h=.93+.10*((i*5)%7)/7
   b.quad(deck(),p(a,4.9,y0+.02),p(c,4.9,y0+.02),p(c,1,y0+.02),p(a,1,y0+.02));b.quad(paint('render',0xb3aea5),p(c,4.7,y1),p(a,4.7,y1),p(a,1,y1),p(c,1,y1));if(i%2)b.pipe(paint('concrete',0x9aa0a4),[p(a,4.3,0),p(a,4.3,y0)],.22,low?6:10)
   // The band in panels as broad as the panes, no two of quite the same grey, a dark joint between them.
   b.hue=[h,h,h];ring(paint('render',0xb4bdbe),4.72,4.72,a,c,y1-.05,y2);b.hue=undefined;ring(pale(),4.72,4.5,a,c,y2,y2+.01);b.bar(rail(),p(a,4.74,y1),p(a,4.74,y2),.03,.02,false);ring(paint('render',0xd8d6cf),4.74,4.74,a,c,y1-.17,y1-.05)
   for(const [k,u,v] of [[3.6,y0,y1],[4.55,y2,y3]]){const [q,,o]=p(m,g(k),0);clear(panes,q,(u+v)/2,o+middle,w(k)-.05,v-u-.08,m);b.bar(rail(),p(a,k,u),p(a,k,v),.06,.12,false);if(!low)b.bar(rail(),p(a,k,v-(k>4?1.1:.7)),p(c,k,v-(k>4?1.1:.7)),.05,.08,false)}
   // Rail of the terrace.
   for(const v of [.55,1.05])b.pipe(rail(),[p(a,4.82,y0+v),p(c,4.82,y0+v)],.018,3);b.pipe(rail(),[p(a,4.82,y0),p(a,4.82,y0+1.05)],.018,3)
   // Inside, above: a pale room with doors, a dark opening and a lamp or two.
   b.quad(paint('timber',0x7a6b5a),p(a,4.5,y2+.05),p(c,4.5,y2+.05),p(c,.6,y2+.05),p(a,.6,y2+.05));b.quad(paint('render',0xc9c5bc),p(c,4.6,y3-.1),p(a,4.6,y3-.1),p(a,.6,y3-.1),p(c,.6,y3-.1))
   for(const [k,u,v] of [[1.1,y0,y1],[1.5,y2,y3]])ring(paint('render',[0xcfccc4,0x3a3c3f,0xb7b2a8,0x55524d,0xc6c2b8][(i*3+(k>1.2?1:0))%5]),k,k,a,c,u,v)
   if(!low&&i%2)b.bar(paint('fibre',0xf4f1e6),p(m,2.6,y1-.06),p(m,3.4,y1-.06),.5,.05)
   if(i%4!==3){const f=p(m+.08*(i%3-1),4.45-.4*((i*7)%5)/5,y0);t.person(f[0],y0,f[2],false)}}
  // The room behind the terrace is dark by day: a bar along its back, bottles, a door.
  const K=corner(30,-60.1,-.38);plane(paint('render',0x3a3c3e),K,-4.3,4.3,y0,y1);plane(paint('timber',0x54402e),K,-2.6,.9,y0,y0+1.1,.5);plane(paint('render',0x8d877c),K,-2.8,1.1,y0+1.75,y0+2.5,.06);plane(dark(),K,2,3,y0,y0+2.2,.03)
  t.end()}
 // The one beside the way in (505, camera solved from the gaps in the roof): two storeys of glass over an open ground floor, dark glass between them.
 {const x=-31,z=43,k=9.5,n=low?8:18;tower(x,z,k,5,[4.55,4.2],.7,4.0)
  for(let i=0;i<n;i++){const a=.7+3.3*i/n,c=.7+3.3*(i+1)/n,p=(q:number,l:number):P3=>[x+l*sin(q),4.2,z+l*cos(q)];b.tri(dim(),p(c,k),p(a,k),[x,4.2,z],[1,0,0])}
  for(const q of [1.25,2.0,2.75,3.5]){const l=k-1.0;b.pipe(paint('concrete',0xa4a9ad),[[x+l*sin(q),0,z+l*cos(q)],[x+l*sin(q),4.2,z+l*cos(q)]],.28,low?6:12)}
  // The ground floor is white and lit, with two doors in it.
  for(let i=0;i<9;i++){const a=.8+.35*i,c=.8+.35*(i+1),l=k-2.4,A:P3=[x+l*sin(a),0,z+l*cos(a)],E:P3=[x+l*sin(c),0,z+l*cos(c)],door=i===3||i===6;b.quad(door?dark():paint('render',0xb7babc),E,A,[A[0],4.2,A[2]],[E[0],4.2,E[2]]);if(q.evening&&!door)q.glow.wall(world([E[0]*.995+x*.005,1.1,E[2]]),world([A[0]*.995+x*.005,1.1,A[2]]),3.0,.62,{room:20,dark:0,foot:.85,tone:[.24,.25,.26]})}}
 // Between it and the back of the long side: a parapet with a low pane, a piece of clay under it, dark glass behind the terrace.
 {const L=corner(-43.35,38.65,2.051),u0=-6.9,u1=6.6,Y=9.875;plane(pale(),L,u0,u1,8.5,Y);b.quad(pale(),L(u0,Y,0),L(u1,Y,0),L(u1,Y,-.3),L(u0,Y,-.3));plane(clay(),L,u0,-.9,7.65,8.5,.02);plane(wall(),L,-.9,u1,7.65,8.5);plane(dark(),L,u0-2,u1+1,0,7.65,-.6);b.quad(dim(),L(u1,7.65,0),L(u0,7.65,0),L(u0,7.65,-.6),L(u1,7.65,-.6));b.quad(deck(),L(u0,8.6,-.3),L(u1,8.6,-.3),L(u1,8.6,-5),L(u0,8.6,-5));plane(paint('glass',0x232b31),L,u0-3,u1+4,8.6,14.3,-4.4)
  const [gx,,gz]=L(0,0,-.14);clear(panes,gx-.07,Y+.52,gz+middle,u1-u0,.96,2.051);b.pipe(rail(),[L(u0,Y+1.05,-.14),L(u1,Y+1.05,-.14)],.028,low?3:5);if(q.evening)q.glow.lamps(world(L(u0,13.7,-2)),world(L(u1,13.7,-2)),2.7,1.6)}
 void rooms
 // Left of the far one the glass of the walk goes on to it, a clay red band below.
 {const G=corner(22.8,-60.3,0),n=low?2:5;plane(wall(),G,-3.4,3.2,0,7.5);plane(clay(),G,-3.4,3.2,7.5,8.4,.02);plane(paint('render',0x5c5752),G,-3.4,3.2,8.4,14.4,-3);b.quad(paint('render',0x9a948b),G(3.2,14.3,0),G(-3.4,14.3,0),G(-3.4,14.3,-3),G(3.2,14.3,-3));for(let i=0;i<=n;i++)b.bar(rail(),G(-3.4+6.6*i/n,8.4,.05),G(-3.4+6.6*i/n,14.3,.05),.06,.12,false);b.bar(rail(),G(-3.4,12.2,.05),G(3.2,12.2,.05),.06,.1,false);clear(panes,22.7,11.35,-60.3+middle,6.6,5.9)}
 // Right of it a bare wall goes up behind the end of the terraces: a door on their level, two lamps.
 {const W=corner(33.75,-54.75,-.3),l=2.2;plane(wall(),W,-l,l,0,12.7);for(const u of [-1.1,.9])plane(dim(),W,u,u+.03,0,12.7,.012);plane(dark(),W,.1,1.4,5.6,7.8,.03);for(const u of [-1.7,-1.05])b.bar(paint('render',0xc9ccce),W(u,7.35,.08),W(u+.32,7.35,.08),.12,.2)}
 // By the small screen a strip of the same wall between it and the terraces.
 {const W=corner(34.7,53.6,Math.PI-Math.atan2(1.1,2.4)),l=1.4;plane(wall(),W,-l,l,0,12.4)}
 // Between the far seats and the terraces a passage out to the yard: a slab on its way to the drum with a blue strip on it, a lean
 // wall of ribbed sheet on the right, and in the days of the show a low grey screen with a gate in it (photo 605).
 {const C=corner(25.6,-50.3,-.4),h=4.4;ledge(C,-4.4,4.35,5.3,.5);plane(wall(),C,-4.4,4.35,h,5.3,.5);b.quad(pale(),C(-4.4,5.3,.52),C(4.35,5.3,.52),C(4.35,5.3,.3),C(-4.4,5.3,.3));paper(C,-4.1,3.9,4.05,5.17,.56,q.one('strip1',700,98,strip(1)))
  b.quad(dim(),C(4.35,h,.5),C(-4.4,h,.5),C(-4.4,h,-8),C(4.35,h,-8));b.quad(deck(),C(-4.4,.03,4),C(4.6,.03,3),C(4.35,.03,-14),C(-4.4,.03,-14));b.quad(wall(),C(-4.4,0,-9),C(-4.4,0,.4),C(-4.4,h,.4),C(-4.4,h,-9));plane(dark(),C,-4.4,-1.3,0,h,-3);// At its end one sees out into the day between posts.
  b.quad(deck(),C(-4.4,.02,-14),C(4.35,.02,-14),C(4.35,.02,-30),C(-4.4,.02,-30));for(const u of [-1.3,.4,2.1,4.2])b.bar(rail(),C(u,0,-8),C(u,h,-8),.12,.12);b.bar(rail(),C(-1.3,2.5,-8),C(4.2,2.5,-8),.07,.12);
  for(const [u,y,w,k] of [[-.95,1.3,.5,0x2c3440],[-.6,1.35,.42,0x8d2f2a]] as const)b.bar(paint('canvas',k),C(u,y-.5,-6.8),C(u,y+.5,-6.8),w,.25)
  const rib=paint('sheet',0x9da3a8),n=low?3:14;for(let i=0;i<n;i++){const a=i/n,c=(i+1)/n,P=(t:number,y:number)=>C(1.6+2.6*t,y,-5.5+5.6*t+(low?0:.05*(round(t*n)%2)));b.quad(rib,P(a,0),P(c,0),P(c,h),P(a,h))}
  const S=corner(24.4,-46.3,-.12),grey=paint('render',0x8a9096);plane(grey,S,-2.95,2.95,.02,1.72);plane(grey,corner(24.4,-46.42,Math.PI-.12),-2.95,2.95,.02,1.72);b.quad(pale(),S(-2.95,1.72,0),S(2.95,1.72,0),S(2.95,1.72,-.12),S(-2.95,1.72,-.12));for(const u of [-1.95,-.95,.1,1.35,2.2])plane(dim(),S,u,u+.025,.02,1.72,.012);for(const u of [.1,1.35])b.bar(rail(),S(u,.02,.05),S(u,1.95,.05),.07,.07)}
 // ---- the way in: a low broad opening under the upper seats of the gate end, a beam over it with a line of clay under it
 {const G=corner(-20.2,45,PI);const x0=-8.2,x1=8.8,z0=-4.6
  b.slab(wall(),-20.5,4.78,45-z0+.35,17,1.6,.9,'');b.slab(clay(),-20.5,3.85,45-z0+.4,17,.2,.7,'');b.quad(dim(),G(x1,3.75,z0),G(x0,3.75,z0),G(x0,3.75,z0-11),G(x1,3.75,z0-11));b.quad(deck(),G(x0,.03,.3),G(x1,.03,.3),G(x1,.03,z0-14),G(x0,.03,z0-14));plane(dark(),G,x0,-2.9,0,3.75,z0-7);plane(dark(),G,2.7,x1,0,3.75,z0-7);plane(paint('render',0x2b2e31),G,-2.9,2.7,2.9,3.75,z0-7)
  for(const [x,k] of [[x0,1],[x1,-1]] as const){const Q=[G(x,0,.2),G(x,0,z0-11),G(x,4.4,z0-11),G(x,1.78,.2)];b.quad(wall(),...(k<0?[Q[1],Q[0],Q[3],Q[2]]:[Q[0],Q[1],Q[2],Q[3]]) as [P3,P3,P3,P3])}
  // The gate the riders come through: a square frame of lit panels, 6.8 m wide and 5.3 high (505, 95 m away in a solved camera). Under the seats
  // beside it hangs a cloth in the same blue.
  const N=corner(-17.4,45.6,PI),navy=paint('steel',0x16254f),W=3.4,w=1.8,H=5.35,h=3.8,D=.42
  for(const k of [-1,1]){const x=k*(W+w)/2;b.bar(navy,N(x,0,0),N(x,H,0),W-w,2*D)}b.bar(navy,N(-w,(H+h)/2,0),N(w,(H+h)/2,0),2*D,H-h)
  const lit=(x0:number,x1:number,y0:number,y1:number,f:number[])=>{for(const k of [1,-1])q.lit.quad(...([N(x0*k,y0,k*(D+.02)),N(x1*k,y0,k*(D+.02)),N(x1*k,y1,k*(D+.02)),N(x0*k,y1,k*(D+.02))].map(world) as [P3,P3,P3,P3]),f)}
  lit(-W,W,h,H,q.lit.face('lintel',300,68,lintel));for(const [a,c] of [[-W,-w],[w,W]] as const)lit(a,c,0,h,q.lit.face('post',62,148,post_))
  paper(G,-8.2,8.7,4.0,5.52,z0+.14,q.one('long',1100,62,long))
 }
 b.into(root);pieces(settle(root,{cell:70}));void along
 const face=(at:ReturnType<typeof corner>,y:number,d:number,yaw:number,w:number,h:number,u=0):Wall=>{const [x,,z]=at(u,y,d);return {x,y,z:z+middle,yaw,w,h}}
 return [face(A,9.43,.44,yaw,12.5,5,1.52),face(B,10.36,.22,yawB,8.4,4.72)]
}
