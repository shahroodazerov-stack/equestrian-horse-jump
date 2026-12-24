// The great stair across the ring from the gate. A wide flight of stone goes up
// to a landing, parts to both sides and reaches a balcony that swings out over
// it, carried by columns that open like plants: ochre ribs on green shafts.
import type {P3} from './palais-form'
import type {Iron} from './palais-iron'
import type {Work} from './parts'
import {paint} from './surfaces'

const {sin,cos,PI,hypot,max,round,floor}=Math
export const ochre=0xc4842a,leaf=0x5c7862,gallery=10.45
// The service rooms behind the end stand fill the place up to 6.16 m: the landing is their roof.
const back=-77.6,mid=6.26,land=-70.9,foot=-63.75,podium=11.25,front=-69.98
// Front edge of the balcony: it runs with the gallery at the ends and swings out in the middle.
export const lip=(x:number)=>-68.9+1.9*cos(PI*x/21)**2
const half=10.4
// Steps of the lower flight, wider towards the sand.
const spread=(t:number)=>6.9-2.6*t**.6
export type Place={x:number,y:number,z:number,turn:number}

// A volute in the plane of X and Y around c, from the outside in.
export const volute=(c:P3,X:P3,Y:P3,r0:number,r1:number,from:number,turns:number,n:number):P3[]=>Array.from({length:n+1},(_,i)=>{const t=i/n,a=from+turns*2*PI*t,r=r0*(r1/r0)**t;return [0,1,2].map(q=>c[q]+r*(cos(a)*X[q]+sin(a)*Y[q])) as unknown as P3})
const U:P3=[0,1,0]

// One length of balustrade: two volutes that turn away from each other, a bud between them.
export function scrolls(k:Iron,a:P3,b:P3,h:number,low:boolean){
 const l=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),X=[(b[0]-a[0])/l,(b[1]-a[1])/l,(b[2]-a[2])/l] as P3,N=[-X[2],0,X[0]] as P3,m=max(1,round(l/1.35)),w=l/m,at=(u:number,v:number):P3=>[a[0]+X[0]*u,a[1]+X[1]*u+v,a[2]+X[2]*u]
 k.bar(at(0,h),at(l,h),.12,.07);k.bar(at(0,h-.13),at(l,h-.13),.05,.03);k.bar(at(0,.13),at(l,.13),.06,.05)
 for(let i=0;i<=m;i++)k.bar(at(i*w,.0),at(i*w,h),.05,.05)
 for(let i=0;i<m;i++){const u=(i+.5)*w,n=low?6:13,r=w*.235;for(const s of [-1,1]){const S=[X[0]*s,X[1]*s,X[2]*s] as P3
  k.ribbon(volute(at(u+s*w*.23,h*.60),S,U,r,r*.22,-.5*PI,1.35,n),.05,.028,N);k.ribbon(volute(at(u+s*w*.27,h*.29),S,U,r*.62,r*.18,.6*PI,-1.1,low?5:9),.045,.024,N)
  if(!low)k.ribbon([at(u,.14),at(u+s*.05,h*.3),at(u+s*w*.10,h*.48),at(u+s*w*.05,h*.72),at(u,h*.86)],.05,.028,N)}}
}
// A column of 1900: stone foot, green shaft with ochre cords, and ribs that leave it one after the other.
function plant(k:Iron,w:Work,x:number,z:number,y0:number,fan:{dir:P3,reach:number,ribs:number}[],low:boolean){
 const {b}=w,S=paint('stone',0xd8ccb0),n=low?8:16,shaft=y0+4.35,top=gallery-.72
 b.turn(S,x,z,[[.76,y0],[.76,y0+.5],[.68,y0+.62],[.64,y0+.95],[.56,y0+1.02],[.56,y0+1.12]],n);b.turn(paint('steel',0x4e6858),x,z,[[.44,y0+1.1],[.40,y0+1.35],[.34,shaft]],n)
 k.own=ochre
 const cords=low?4:8;for(let i=0;i<cords;i++){const a=(i+.5)*2*PI/cords,o=(r:number,y:number):P3=>[x+r*cos(a),y,z+r*sin(a)];k.bar(o(.43,y0+1.2),o(.36,shaft),.09,.07);if(!low){const O=[cos(a),0,sin(a)] as P3,N=[-sin(a),0,cos(a)] as P3;k.ribbon(volute(o(.50,shaft+.05),O,U,.15,.05,-PI/2,1.1,7),.10,.03,N);k.ribbon(volute(o(.50,y0+1.42),O,U,.12,.04,PI/2,-1.1,6),.09,.03,N)}}
 for(const [y,r] of [[y0+1.25,.50],[shaft-.12,.42],[shaft+.32,.44],[y0+3.0,.41]]){const m=low?8:14;for(let i=0;i<m;i++){const p=(j:number):P3=>[x+r*cos(2*PI*j/m),y,z+r*sin(2*PI*j/m)];k.bar(p(i),p(i+1),.09,.12)}}
 // Square stock above the collar, where all ribs are riveted together.
 k.bar([x,shaft,z],[x,top,z],.42,.42)
 for(const {dir:[u,,v],reach,ribs} of fan){const N=[-v,0,u] as P3,D=[u,0,v] as P3;for(let j=0;j<ribs;j++){
  // The outermost leaves first and goes furthest. Each ends in a curl in front of the beam.
  const f=(j+1)/ribs,R=reach*f,y=shaft+.25+(1-f)*1.75,h=top-y,m=low?5:10,arc=Array.from({length:m+1},(_,i):P3=>{const a=PI/2*.93*i/m,r=.20+.05*j+R*(1-cos(a));return [x+u*r,y+h*sin(a),z+v*r]})
  k.tone=(.3+.13*j+x*.07+9)%1;k.ribbon(arc,.13,.15,N)
  if(!low){const e=arc[m];k.ribbon(volute([e[0]+u*.10,e[1]+.27,e[2]+v*.10],D,U,.27,.07,-PI/2,1.2,9),.12,.05,N);const c=arc[2];k.ribbon(volute([c[0]+u*.20,c[1]-.02,c[2]+v*.20],D,U,.19,.05,PI*.9,-1.25,8),.10,.035,N)
   // Heads of rivets as the hand would feel them.
   for(let i=1;i<m;i++)for(const s of [-1,1])w.b.turn(paint('steel',0xcb8e34),arc[i][0]+s*N[0]*.066,arc[i][2]+s*N[2]*.066,[[.034,arc[i][1]-.012],[.026,arc[i][1]+.018],[0,arc[i][1]+.03]],5)}
 }
 // Rings between the ribs tie the branch.
 if(!low){const r=.30,c:P3=[x+u*(reach*.30+.45),shaft+2.55,z+v*(reach*.30+.45)];k.ribbon(volute(c,D,U,r,r,0,1,12),.09,.05,N);k.bar([c[0]-u*.55,c[1]+.1,c[2]-v*.55],[c[0]-u*.3,c[1],c[2]-v*.3],.08,.06)}}
 k.own=undefined
}

// Two arms sweep down from the ends of the balcony to the sand, as wide as four people.
type Knot=[number,number]
const way:Knot[]=[[10.2,-72.4],[12.6,-72.6],[15.4,-72.6],[17.7,-71.2],[18.5,-68.6],[18.2,-66.0],[17.2,-63.9]]
const arm=(t:number):{x:number,z:number,nx:number,nz:number}=>{
 // Catmull-Rom through the knots, and the way across it.
 const f=Math.min(way.length-1.0001,max(0,t*(way.length-1))),i=floor(f),u=f-i,g=(j:number)=>way[Math.min(way.length-1,max(0,j))],[a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)]
 const at=(q:0|1)=>.5*(2*b[q]+(c[q]-a[q])*u+(2*a[q]-5*b[q]+4*c[q]-d[q])*u*u+(3*b[q]-a[q]-3*c[q]+d[q])*u*u*u),dt=(q:0|1)=>.5*(c[q]-a[q]+2*(2*a[q]-5*b[q]+4*c[q]-d[q])*u+3*(3*b[q]-a[q]-3*c[q]+d[q])*u*u),l=hypot(dt(0),dt(1))||1
 return {x:at(0),z:at(1),nx:dt(1)/l,nz:-dt(0)/l}
}
function arms(w:Work,k:Iron,low:boolean,places:Place[]){
 const {b}=w,S=paint('stone',0xddd2b8),D=paint('stone',low?0x9c9072:0xb9ab86),under=paint('steel',0x7a4f1c),n=low?26:54,wide=1.75,q=(gallery-.02)/n
 for(const s of [-1,1]){const P=(t:number,o:number,y:number):P3=>{const {x,z,nx,nz}=arm(t);return [s*(x+nx*o),y,z+nz*o]},turn=(v:P3[])=>s>0?v:[...v].reverse() as P3[],Y=(t:number)=>gallery-(gallery-.02)*t
  for(let i=0;i<n;i++){const t=i/n,u=(i+1)/n,y=Y(u),a=turn([P(t,wide,y),P(u,wide,y),P(u,-wide,y),P(t,-wide,y)]);b.quad(S,a[3],a[2],a[1],a[0],[1,0,0]);const r=turn([P(t,wide,y),P(t,-wide,y),P(t,-wide,y+q),P(t,wide,y+q)]);b.quad(D,r[3],r[2],r[1],r[0],[1,0,0])
   const e=turn([P(t,wide,y-.28),P(t,-wide,y-.28),P(u,-wide,y-.28-q),P(u,wide,y-.28-q)]);if(y>1)b.quad(under,e[3],e[2],e[1],e[0],[1,0,0])}
  // Strings and balustrades on both sides.
  k.own=ochre;const m=low?8:16;for(const o of [-wide,wide])for(let i=0;i<m;i++){const t=i/m,u=(i+1)/m;k.tone=(.3+i*.07+o)%1;k.bar(P(t,o,Y(t)-.2),P(u,o,Y(u)-.2),.10,.78);k.bar(P(t,o,Y(t)+.17),P(u,o,Y(u)+.17),.30,.08);k.bar(P(t,o,Y(t)-.58),P(u,o,Y(u)-.58),.26,.07);if(i<m-1||!low)scrolls(k,P(t,o,Y(t)+.2),P(u,o,Y(u)+.2),1.08,low)}
  // Ribs under the arm reach out from two columns, each lower than the last.
  for(const [t,h] of [[.30,0],[.60,1]] as const){const c=arm(t),X=arm(t-.02),Z=arm(t+.02),l=hypot(Z.x-X.x,Z.z-X.z),T=[(Z.x-X.x)/l,(Z.z-X.z)/l],top=Y(t)-.62,x=s*c.x,z=c.z,base=h?.9:1.1,shaft=max(base+.7,top-(h?1.9:3.0)),N=low?8:16
   k.own=undefined;b.turn(paint('stone',0xd8ccb0),x,z,[[.80,0],[.80,.42],[.68,.55],[.56,base-.1],[.56,base]],N);b.turn(paint('steel',0x4e6858),x,z,[[.40,base],[.33,shaft]],N);k.own=ochre;k.bar([x,shaft,z],[x,top,z],.36,.36);for(let i=0;i<(low?4:8);i++){const a=(i+.5)*PI/(low?2:4);k.bar([x+.40*cos(a),base+.1,z+.40*sin(a)],[x+.34*cos(a),shaft,z+.34*sin(a)],.08,.06)}
   for(const y of [base+.12,shaft-.1])for(let i=0;i<N;i++){const p=(j:number):P3=>[x+.43*cos(2*PI*j/N),y,z+.43*sin(2*PI*j/N)];k.bar(p(i),p(i+1),.09,.14)}
   for(const e of [-1,1])for(const o of [-.9,.9])for(let j=0;j<(low?2:4);j++){const f=(j+1)/(low?2:4),R=(h?1.5:2.5)*f,y0=shaft+(1-f)*.9,M=low?4:9,pts=Array.from({length:M+1},(_,i):P3=>{const a=PI/2*.92*i/M,r=.15+R*(1-cos(a)),v=arm(t+e*r/19),off=o*(i/M)**.6*(wide-.25),lift=Y(t+e*r/19)-.62;return [s*(v.x+v.nx*off),y0+(lift-y0)*sin(a),v.z+v.nz*off]});k.ribbon(pts,.12,.14,[s*c.nx,0,c.nz])
    if(!low){const g=pts[M],W=[s*T[0]*e,0,T[1]*e] as P3;k.ribbon(volute([g[0]+W[0]*.08,g[1]+.22,g[2]+W[2]*.08],W,U,.22,.06,-PI/2,1.2,8),.11,.05,[-W[2],0,W[0]])}}}
  k.own=undefined;for(let i=0,c=low?2:5;i<c;i++){const j=floor((.12+.8*w.r())*n),o=(w.r()<.5?-1:1)*(.4+.7*w.r()),p=P((j+.5)/n,o,Y((j+1)/n));places.push({x:p[0],y:p[1],z:p[2],turn:s*-.4*w.r()})}
 }
}

export function grandStair(w:Work,k:Iron,low:boolean):Place[]{
 const {b}=w,S=paint('stone',0xddd2b8),D=paint('stone',low?0x9c9072:0xb9ab86),R=paint('canvas',0x8d2230),brass=paint('zinc',0xd3ab58),n=28,rise=(mid-.02)/n,places:Place[]=[]
 // Lower flight. Bull-nosed steps, a runner of crimson held by brass rods.
 const zt=(t:number)=>foot+(land-foot)*t,bow=(x:number,t:number)=>.55*(1-t)*(1-(x/7)**2),m=low?6:14
 for(let i=0;i<n;i++){const t=i/n,y=.02+(i+1)*rise,W=spread(t),z0=zt(t),z1=zt((i+1)/n)-.02;for(let j=0;j<m;j++){
  const a=-W+2*W*j/m,c=-W+2*W*(j+1)/m,za=z0+bow(a,t),zc=z0+bow(c,t),Q=S;b.quad(Q,[a,y,za],[c,y,zc],[c,y,z1],[a,y,z1],[1,0,0]);b.quad(D,[a,y-rise,za-.03],[c,y-rise,zc-.03],[c,y,zc-.03],[a,y,za-.03],[1,0,0]);if(!low)b.quad(S,[a,y-.05,za],[c,y-.05,zc],[c,y,zc],[a,y,za],[1,0,0])}
  const zr=z0+bow(0,t)+.012,q=1.55;b.quad(R,[-q,y+.012,zr],[q,y+.012,zr],[q,y+.012,z1],[-q,y+.012,z1],[1,0,0]);b.quad(R,[-q,y-rise,zr],[q,y-rise,zr],[q,y+.012,zr],[-q,y+.012,zr],[1,0,0]);if(!low)b.bar(brass,[-q-.08,y-rise+.04,zr+.02],[q+.08,y-rise+.04,zr+.02],.025,.025)}
 // Cheeks of stone follow the flight and end in a plinth with a lamp.
 const c=low?6:12;for(const s of [-1,1]){for(let i=0;i<c;i++){const p=(t:number,o:number,y:number):P3=>[s*(spread(t)+o),y,zt(t)+.3*(1-t)],T0=i/c,T1=(i+1)/c,h=(t:number)=>.75+(mid-.02)*t;const face=(o:number,out:boolean)=>{const q=[p(T0,o,0),p(T1,o,0),p(T1,o,h(T1)),p(T0,o,h(T0))];s>0===out?b.quad(D,q[0],q[1],q[2],q[3],[0,0,1]):b.quad(D,q[1],q[0],q[3],q[2],[0,0,1])};face(.62,true);face(0,false);const u=[p(T0,-.06,h(T0)),p(T0,.70,h(T0)),p(T1,.70,h(T1)),p(T1,-.06,h(T1))];s>0?b.quad(S,u[0],u[1],u[2],u[3],[0,0,1]):b.quad(S,u[1],u[0],u[3],u[2],[0,0,1])}
  const x=s*(spread(0)+.35),z=foot;b.slab(S,x,.75,z,1.3,1.5,1.3,'b');b.slab(D,x,1.56,z,1.5,.14,1.5);b.slab(D,x,.14,z,1.5,.28,1.5,'b')
  k.own=ochre;const P=(t:number):P3=>[s*(spread(t)+.31),.75+(mid-.02)*t,zt(t)+.3*(1-t)];for(let i=0;i<4;i++)scrolls(k,P(.12+.22*i),P(.12+.22*(i+1)),1.0,low);k.own=undefined}
 // Landing, and what carries it.
 for(const s of [-1,1]){const f=(a:number,z:number,y0:number,y1:number,m=D)=>{const q:[P3,P3,P3,P3]=[[s*4.6,y0,z],[s*a,y0,z],[s*a,y1,z],[s*4.6,y1,z]];s>0?b.quad(m,...q,[1,0,0]):b.quad(m,q[1],q[0],q[3],q[2],[1,0,0])};f(podium,front,0,mid-.02);b.slab(D,s*8,.35,front+.06,2*(podium-8)+.3,.7,.22,'bk');b.slab(S,s*7.9,mid-.16,front-.1,6.9,.34,.62);b.slab(S,s*7.9,mid-.52,front-.02,6.8,.12,.3)
  const e:[P3,P3,P3,P3]=[[s*podium,0,front],[s*podium,0,back],[s*podium,mid,back],[s*podium,mid,front]];s>0?b.quad(D,...e,[0,0,1]):b.quad(D,e[1],e[0],e[3],e[2],[0,0,1])
  // Courses cut deep enough to throw a line of shade, and an arch with the way to the cloakrooms.
  for(let i=1;i<(low?4:9);i++)b.slab(paint('stone',0x8f8468),s*8,.7+i*.56*(low?2:1),front+.004,6.5,.035,.012,'bk')
  const x=s*8.05,q=low?6:12,K=paint('render',0x1a1e1c),v=(r:number,i:number):P3=>[x+r*cos(PI*i/q),2.75+r*sin(PI*i/q),front+.03];b.quad(K,[x-1.05,0,front+.03],[x+1.05,0,front+.03],[x+1.05,2.75,front+.03],[x-1.05,2.75,front+.03]);for(let i=0;i<q;i++){b.tri(K,[x,2.75,front+.03],v(1.05,i),v(1.05,i+1));const A=v(1.06,i),B=v(1.06,i+1),C=v(1.5,i+1),E=v(1.5,i),o=(p:P3):P3=>[p[0],p[1],front+.13];b.quad(S,o(E),o(C),o(B),o(A));b.quad(S,E,C,o(C),o(E))}b.slab(S,x,2.75+1.32,front+.12,.42,.62,.24,'k');for(const e of [-1,1])b.slab(S,x+e*1.28,1.37,front+.07,.44,2.75,.13,'kb')
  k.own=ochre;for(const z of [front+.05])scrolls(k,[s*4.9,mid,z],[s*10.9,mid,z],1.0,low);k.own=undefined}
 b.quad(S,[-podium,mid,front],[podium,mid,front],[podium,mid,back],[-podium,mid,back],[1,0,0]);b.quad(D,[-5,mid-1,land-.02],[5,mid-1,land-.02],[5,mid,land-.02],[-5,mid,land-.02],[1,0,0])
 // Upper flights go up sideways behind the columns, stone treads between ochre strings.
 const N=26,Q=(gallery-mid)/N,x0=2.7,x1=half-.3;for(const s of [-1,1]){for(let i=0;i<N;i++){const X=(j:number)=>s*(x0+(x1-x0)*j/N),y=mid+(i+1)*Q,a=X(i),e=X(i+1),zf=-74.15,zb=-76.5,q:P3[]=[[a,y,zf],[e,y,zf],[e,y,zb],[a,y,zb]],v:P3[]=[[a,y-Q,zb],[a,y-Q,zf],[a,y,zf],[a,y,zb]];if(s<0){q.reverse();v.reverse()}b.quad(S,q[0],q[1],q[2],q[3],[0,0,1]);b.quad(D,v[3],v[2],v[1],v[0],[0,0,1])}
  k.own=ochre;for(const z of [-74.1,-76.5]){k.bar([s*x0,mid-.05,z],[s*x1,gallery-.05,z],.12,.62);if(z>-75)for(let i=0;i<3;i++){const p=(t:number):P3=>[s*(x0+(x1-x0)*t),mid+.22+(gallery-mid)*t,z];scrolls(k,p(i/3),p((i+1)/3),.95,low)}}k.own=undefined
  for(let i=0;i<3;i++){const t=.12+.3*i+.1*w.r();places.push({x:s*(x0+(x1-x0)*t),y:mid+Math.ceil(t*N)*Q,z:-75.3-.6*w.r(),turn:s*.6})}}
 // The balcony. Its beam is one long ochre plate that follows the curve.
 const g=low?14:30,E=(i:number):number=>-half+2*half*i/g;for(let i=0;i<g;i++){const a=E(i),c=E(i+1),za=lip(a),zc=lip(c);if(Math.abs((a+c)/2)<20)b.quad(S,[a,gallery,za],[c,gallery,zc],[c,gallery,back],[a,gallery,back],[1,0,0]);b.quad(paint('steel',0x7a4f1c),[c,gallery-.3,zc],[a,gallery-.3,za],[a,gallery-.3,back],[c,gallery-.3,back],[0,0,1])
  k.own=ochre;k.tone=.5;k.bar([a,gallery-.34,za],[c,gallery-.34,zc],.10,.78);k.bar([a,gallery+.03,za+.05],[c,gallery+.03,zc+.05],.34,.09);k.bar([a,gallery-.73,za+.04],[c,gallery-.73,zc+.04],.30,.07);if(i%2===0){const e=E(i+2);scrolls(k,[a,gallery+.05,za],[e,gallery+.05,lip(e)],1.12,low)}
  // Joists below the deck, close to one another.
  if(!low)k.bar([a,gallery-.42,za],[a,gallery-.42,back+1],.10,.26);k.own=undefined}
 const side=(x:number):[P3,P3]=>{const e=.05,d=(lip(x+e)-lip(x-e))/(2*e),l=hypot(1,d);return [[1/l,0,d/l],[-1/l,0,-d/l]]}
 for(const x of [-9.6,-6.5,6.5,9.6]){const [a,c]=side(x),z=lip(x)-.32,near=Math.abs(x)<7,ways=[{dir:a,reach:x>7?.75:near&&x<0?4.6:1.4,ribs:x<0&&near?7:3},{dir:c,reach:x<-7?.75:near&&x>0?4.6:1.4,ribs:x>0&&near?7:3},{dir:[0,0,1] as P3,reach:.42,ribs:2},{dir:[0,0,-1] as P3,reach:2.3,ribs:3}];plant(k,w,x,z,0,ways,low)}
 // Where the two long branches meet hangs a shield of ribs around a lamp.
 if(!low){k.own=ochre;const z=lip(0)+.02;for(const s of [-1,1]){k.ribbon(volute([s*.62,gallery-1.05,z],[s,0,0],U,.46,.10,PI*.5,-1.5,16),.12,.05,[0,0,1]);k.ribbon(volute([s*.34,gallery-1.75,z],[s,0,0],U,.26,.07,PI*.5,-1.4,11),.10,.04,[0,0,1])}k.own=undefined}
 arms(w,k,low,places)
 for(let i=0,q=low?3:8;i<q;i++){const x=-8.6+17.2*(i+.7*w.r())/q;places.push({x,y:gallery+.02,z:lip(x)-.42-.5*w.r()*w.r(),turn:(w.r()-.5)*.7})}
 for(let i=0,q=low?3:7;i<q;i++){const t=.1+.8*w.r(),j=floor(t*n),s=w.r()<.5?-1:1;places.push({x:s*(2.0+(spread(t)-2.7)*w.r()),y:.02+(j+1)*rise,z:zt((j+.55)/n),turn:(w.r()-.5)*1.3+(w.r()<.3?PI:0)})}
 return places
}
