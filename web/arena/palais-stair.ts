// The great stair across the ring from the gate. A wide flight of stone goes up
// to a landing, parts to both sides and reaches a balcony that swings out over
// it, carried by columns that open like plants: ochre ribs on green shafts.
import {gallery as walk,ring,type P3} from './palais-form'
import {lot,extinguisher} from './lived'
import type {Body} from './body'
import type {Iron} from './palais-iron'
import type {Work} from './parts'
import {paint} from './surfaces'
import type * as T from 'three'

const {sin,cos,PI,hypot,max,min,abs,exp,round,floor}=Math
export const ochre=0x857648,leaf=0x5c7862,gallery=walk.floor+.03
// The wall behind it. Every measure into the depth is taken from there.
const W0=-walk.d[0]
// The service rooms behind the end stand fill the place up to 6.16 m: the landing is their roof.
const back=W0+.4,mid=6.26,land=W0+7.1,foot=W0+14.25,podium=11.25,front=W0+8.02
// Front edge of the balcony: it runs with the gallery at the ends and swings out in the middle.
export const lip=(x:number)=>W0+9.1+1.9*cos(PI*x/21)**2
const half=walk.stair
// For the opening shot of television: the middle of the stair, and how high it reaches.
export const middle={z:(foot+back)/2,tall:13}
// Steps of the lower flight, wider towards the sand.
const spread=(t:number)=>6.9-2.6*t**.6
export type Place={x:number,y:number,z:number,turn:number}
// The lower flight: how many steps, how high each is, where it stands and how far it bulges.
const flightOf=28,rise=(mid-.02)/flightOf,zt=(t:number)=>foot+(land-foot)*t,bow=(x:number,t:number)=>.55*(1-t)*(1-(x/7)**2)
// Step i of it: its tread, its nosing at the edge or at x, and half its width.
export const step=(i:number,x?:number)=>{const t=i/flightOf,w=spread(t);return {y:.02+(i+1)*rise,z:zt(t)+bow(x??w,t),w}}

// A volute in the plane of X and Y around c, from the outside in.
export const volute=(c:P3,X:P3,Y:P3,r0:number,r1:number,from:number,turns:number,n:number):P3[]=>Array.from({length:n+1},(_,i)=>{const t=i/n,a=from+turns*2*PI*t,r=r0*(r1/r0)**t;return [0,1,2].map(q=>c[q]+r*(cos(a)*X[q]+sin(a)*Y[q])) as unknown as P3})
const U:P3=[0,1,0]

// One length of balustrade: two volutes that turn away from each other, a bud between them.
// `low` is also for what hangs eleven metres up: no collars, fewer turns.
export function scrolls(k:Iron,a:P3,b:P3,h:number,low:boolean){
 const l=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),X=[(b[0]-a[0])/l,(b[1]-a[1])/l,(b[2]-a[2])/l] as P3,N=[-X[2],0,X[0]] as P3,m=max(1,round(l/1.35)),w=l/m,at=(u:number,v:number):P3=>[a[0]+X[0]*u,a[1]+X[1]*u+v,a[2]+X[2]*u]
 k.bar(at(0,h),at(l,h),.12,.07);k.bar(at(0,h-.13),at(l,h-.13),.05,.03);k.bar(at(0,.13),at(l,.13),.06,.05)
 for(let i=0;i<=m;i++){k.bar(at(i*w,.0),at(i*w,h),.05,.05);if(!low){k.bar(at(i*w,h*.56),at(i*w,h*.62),.085,.085);k.bar(at(i*w,h*.27),at(i*w,h*.31),.08,.08)}}
 for(let i=0;i<m;i++){const u=(i+.5)*w,n=low?6:9,r=w*.235;for(const s of [-1,1]){const S=[X[0]*s,X[1]*s,X[2]*s] as P3
  k.ribbon(volute(at(u+s*w*.23,h*.60),S,U,r,r*.22,-.5*PI,1.35,n),.05,.028,N);k.ribbon(volute(at(u+s*w*.27,h*.29),S,U,r*.62,r*.18,.6*PI,-1.1,low?4:6),.045,.024,N)
  if(!low)k.ribbon([at(u,.14),at(u+s*.05,h*.3),at(u+s*w*.10,h*.48),at(u+s*w*.05,h*.72),at(u,h*.86)],.05,.028,N)}
  // Where two strips touch the smith has laid a collar round them, and hammered a bud on top.
  if(!low){k.bar(at(u-.055,h*.31),at(u+.055,h*.31),.075,.05);k.bar(at(u-.045,h*.83),at(u+.045,h*.83),.07,.045);k.bar(at(u,h*.86),at(u,h*.93),.06,.05)}}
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
   for(let i=1;i<m;i++)for(const s of [-1,1])w.b.turn(paint('steel',0xa38c4e),arc[i][0]+s*N[0]*.066,arc[i][2]+s*N[2]*.066,[[.034,arc[i][1]-.012],[.006,arc[i][1]+.026]],5)}
 }
 // Rings between the ribs tie the branch.
 if(!low){const r=.30,c:P3=[x+u*(reach*.30+.45),shaft+2.55,z+v*(reach*.30+.45)];k.ribbon(volute(c,D,U,r,r,0,1,12),.09,.05,N);k.bar([c[0]-u*.55,c[1]+.1,c[2]-v*.55],[c[0]-u*.3,c[1],c[2]-v*.3],.08,.06)}}
 k.own=undefined
}

// Two arms sweep down from the ends of the balcony to the sand, as wide as four people.
type Knot=[number,number]
const way:Knot[]=[[10.2,W0+5.6],[12.6,W0+5.4],[15.4,W0+5.4],[17.7,W0+6.8],[18.5,W0+9.4],[18.2,W0+12],[17.2,W0+14.1]]
const arm=(t:number):{x:number,z:number,nx:number,nz:number}=>{
 // Catmull-Rom through the knots, and the way across it.
 const f=Math.min(way.length-1.0001,max(0,t*(way.length-1))),i=floor(f),u=f-i,g=(j:number)=>way[Math.min(way.length-1,max(0,j))],[a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)]
 const at=(q:0|1)=>.5*(2*b[q]+(c[q]-a[q])*u+(2*a[q]-5*b[q]+4*c[q]-d[q])*u*u+(3*b[q]-a[q]-3*c[q]+d[q])*u*u*u),dt=(q:0|1)=>.5*(c[q]-a[q]+2*(2*a[q]-5*b[q]+4*c[q]-d[q])*u+3*(3*b[q]-a[q]-3*c[q]+d[q])*u*u),l=hypot(dt(0),dt(1))||1
 return {x:at(0),z:at(1),nx:dt(1)/l,nz:-dt(0)/l}
}
function arms(w:Work,k:Iron,low:boolean,places:Place[]){
 const {b}=w,S=paint('stone',0xddd2b8),D=paint('stone',low?0x9c9072:0xb9ab86),under=paint('steel',0x5c4d2a),n=low?26:54,wide=1.75,q=(gallery-.02)/n
 for(const s of [-1,1]){const P=(t:number,o:number,y:number):P3=>{const {x,z,nx,nz}=arm(t);return [s*(x+nx*o),y,z+nz*o]},turn=(v:P3[])=>s>0?v:[...v].reverse() as P3[],Y=(t:number)=>gallery-(gallery-.02)*t
  for(let i=0;i<n;i++){const t=i/n,u=(i+1)/n,y=Y(u),a=turn([P(t,wide,y),P(u,wide,y),P(u,-wide,y),P(t,-wide,y)]);const g=.88+.22*lot([i,s,4]);b.hue=[g*.92,g*.90,g*.84];b.quad(S,a[3],a[2],a[1],a[0],[1,0,0]);
   // As on the great flight: soot at the foot of each riser, shade under the nosing, the nosing worn bright.
   for(const [m,f,h,v] of [[D,0,.62,.60],[D,.62,.78,.20],[S,.78,1,1.26]] as const){const r=turn([P(t,wide,y+q*f),P(t,-wide,y+q*f),P(t,-wide,y+q*h),P(t,wide,y+q*h)]);b.hue=[g*v,g*v*.98,g*v*.93];b.quad(m,r[3],r[2],r[1],r[0],[1,0,0])}b.hue=undefined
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

// Wool, three metres wide, with a border of gold thread. It is held by a rod in every
// corner and nowhere else, so it bellies over the nosings and has crept a little to the left.
function runner(b:Body,low:boolean){
 const n=flightOf,R=paint('canvas',0x6e1926),brass=paint('zinc',0xd3ab58),wine:P3=[1,1,1],gold:P3=[2.4,20,4.2],rim:P3=[.55,.9,.95]
 const X=low?[-1.55,-1.44,-1.35,-.50,.42,1.35,1.44,1.55]:[-1.55,-1.43,-1.37,-1.0,-.62,-.22,.2,.6,1.0,1.37,1.43,1.55],dye=(j:number)=>{const c=abs((X[j]+X[j+1])/2);return c>1.43?rim:c>(low?1.35:1.37)?gold:wine}
 const pt=(i:number,x:number,k:number):P3=>{const t=i/n,y=.02+(i+1)*rise,z0=zt(t)+bow(0,t),z1=zt((i+1)/n)+bow(0,(i+1)/n)-.02,s=.018*sin(i*.55)+.01*sin(i*1.9)-.012*i/n,f=.5+.5*sin(x*4.1+i*1.31)*sin(x*1.7-i*.7),e=abs(x)>1.4?1:0
  return k===0?[x+s,y-rise+.035,z0+.014]:k===1?[x+s,y-rise*.5,z0+.026+.030*f]:k===2?[x+s,y-.012,z0+.040+.014*f]:k===3?[x+s,y+.016,z0+.006]:k===4?[x+s,y+.012+.015*f*(1-e),z0+(z1-z0)*.5]:[x+s,y+.010,z1+.008]}
 // Trodden flat and pale in the middle, dark where a fold turns away.
 // The pile was brushed up on one side of the seam and down on the other, and a foot turns it.
 const nap=(i:number,x:number)=>1+.13*(sin(x*2.1+.9+.35*sin(i*.6))>0?1:-1)*(abs(x)<1.36?1:0)+.07*sin(i*1.7+x*3)
 const tone=(i:number,x:number,k:number)=>[.24,.62,.84,1.52,1.02,.34][k]*(1+.20*exp(-((x/.55)**2))*(k>1&&k<5?1:0))*nap(i,x)*(1-.26*min(1,max(0,(i/n-.55)/.45)))*(.94+.12*lot([i,floor(x*3),k])),own=(c:P3,v:number):P3=>[c[0]*v,c[1]*v*(1+.25*(v-1)),c[2]*v]
 const cell=(p:P3,q:P3,r:P3,o:P3,c:P3,v:number[])=>{b.tri(R,p,q,r,[1,0,0],undefined,undefined,undefined,[own(c,v[0]),own(c,v[1]),own(c,v[2])]);b.tri(R,p,r,o,[1,0,0],undefined,undefined,undefined,[own(c,v[0]),own(c,v[2]),own(c,v[3])])}
 for(let i=0;i<n;i++){for(let j=0;j+1<X.length;j++)for(let k=0;k<5;k++){if(low&&(k===1||k===4))continue;const u=low&&k===0?2:low&&k===3?5:k+1;cell(pt(i,X[j],k),pt(i,X[j+1],k),pt(i,X[j+1],u),pt(i,X[j],u),dye(j),[tone(i,X[j],k),tone(i,X[j+1],k),tone(i,X[j+1],u),tone(i,X[j],u)])}
  // From the ring a rod is one bright line on a dark one.
  if(low){const t=i/n,y=.02+i*rise+.036,z=zt(t)+bow(0,t)+.040,o=.004*(lot([i,1,1])-.5);b.hue=[1.5,1.45,1.3];b.quad(brass,[-1.66,y-.013+o,z],[1.66,y-.013,z],[1.66,y+.017,z-.006],[-1.66,y+.017+o,z-.006],[1,0,0]);b.hue=undefined;continue}
  // The rod in its two eyes, with a turned knob at either end. One has slipped out on the left.
  const t=i/n,y=.02+i*rise+.037,z=zt(t)+bow(0,t)+.034,q=1.66,a=i===9?.055:.004*(lot([i,1,1])-.5),A:P3=[-q,y+a,z+(i===9?.05:0)],B:P3=[q,y,z];b.pipe(brass,[A,B],.0115,6)
  for(const [p,s] of [[A,-1],[B,1]] as const)b.pipe(brass,[[p[0]-s*.01,p[1],p[2]],[p[0]+s*.012,p[1],p[2]],[p[0]+s*.035,p[1],p[2]]],.021,6,.010,true)
  for(const x of [-1.60,1.60])b.slab(brass,x,y+.002,z-.014,.022,.045,.03,'b')}
 // Its end lies on the floor, taped down along the front, with a wave where somebody pushed a barrow over it.
 {const z0=zt(0)+bow(0,0)+.02,l=1.75,m=low?2:9,P=(x:number,v:number):P3=>[x+.018*sin(v*3)+.05*v*v,.034+.030*exp(-(((v*l-.95-.12*x)/.11)**2))+.012*exp(-(((v*l-.55+.2*x)/.09)**2)),z0+l*v],h=(x:number,v:number)=>.92+.10*sin(v*9+x)+.5*(P(x,v)[1]-.034)/.03*(sin(v*70)>.0?.3:-.3)
  for(let j=0;j+1<X.length;j++)for(let i=0;i<m;i++)cell(P(X[j],(i+1)/m),P(X[j+1],(i+1)/m),P(X[j+1],i/m),P(X[j],i/m),dye(j),[h(X[j],(i+1)/m),h(X[j+1],(i+1)/m),h(X[j+1],i/m),h(X[j],i/m)])
  b.slab(paint('fibre',0x2a2c2d),.03,.038,z0+l,3.16,.006,.07,'b')}
}
// What one sees through the arch in the stone: a passage as deep as the podium with a lamp
// at its end, on one side with steps that go down, on the other with coats along the wall.
function corridor(c:CanvasRenderingContext2D,W:number,H:number,down:boolean){
 const far=[W*(down?.34:.42),H*.40,W*.30,H*.36],P=(u:number,v:number,t:number):[number,number]=>{const k=1-1/(1+2.4*t)*1,q=k/(1-1/3.4);return [u*W+(far[0]+u*far[2]-u*W)*q,v*H+(far[1]+v*far[3]-v*H)*q]}
 const wall=(a:[number,number],b:[number,number],n:number,f:(t:number)=>string)=>{for(let i=0;i<n;i++){const t=i/n,u=(i+1.03)/n;c.fillStyle=f(t);c.beginPath();for(const [q,k] of [[a,t],[b,t],[b,u],[a,u]] as const)c.lineTo(...P(q[0],q[1],k));c.fill()}},g=(t:number,r:number,G:number,b:number)=>{const k=(.10+.62*t**1.5)*.9;return `rgb(${r*k|0},${G*k|0},${b*k|0})`}
 c.fillStyle='#0d0d0b';c.fillRect(0,0,W,H);wall([0,0],[1,0],16,t=>g(t*.6,190,150,100));wall([0,1],[1,1],16,t=>g(t*.9,150,128,96));wall([0,0],[0,1],16,t=>g(t,214,184,132));wall([1,0],[1,1],16,t=>g(t*.85,206,170,118))
 // Dado, joints, the end wall and the lamp on it.
 c.strokeStyle='rgba(20,14,8,.5)';c.lineWidth=1.2;for(const x of [0,1])for(const y of [.3,.52,.74]){c.beginPath();c.moveTo(...P(x,y,0));c.lineTo(...P(x,y,1));c.stroke()}
 const [x0,y0]=P(0,0,1),[x1,y1]=P(1,1,1),m=c.createRadialGradient((x0+x1)/2,y0+18,2,(x0+x1)/2,y0+30,70);m.addColorStop(0,'#fff0c8');m.addColorStop(.25,'#d9b478');m.addColorStop(1,'#5b452b');c.fillStyle=m;c.fillRect(x0,y0,x1-x0,y1-y0);c.fillStyle='rgba(30,22,14,.8)';c.fillRect(x0+(x1-x0)*.56,y0+(y1-y0)*.40,(x1-x0)*.30,(y1-y0)*.60)
 if(down)for(let i=0;i<6;i++){const [a,y]=P(.04,1,.10+.15*i),[b]=P(.96,1,.10+.15*i);c.fillStyle=`rgba(8,6,4,${.55-.06*i})`;c.fillRect(a,y-3,b-a,3)}
 else for(let i=0;i<11;i++){const t=.12+.075*i,[a,y]=P(1,.36,t),[,e]=P(1,.74+.05*(i%3),t);c.fillStyle=['#14161a','#1f2a38','#3c2f20','#2a1517'][i%4];c.fillRect(a-9+4*t,y,11*(1-.6*t),e-y)}
 c.fillStyle='#fff6da';c.beginPath();c.arc((x0+x1)/2,y0+16,4,0,7);c.fill()
}

export function grandStair(w:Work,k:Iron,low:boolean):Place[]{
 const {b}=w,S=paint('stone',0xddd2b8),D=paint('stone',low?0x9c9072:0xb9ab86),n=flightOf,places:Place[]=[]
 // Lower flight. A hundred and twenty years of soles have hollowed the steps beside the
 // runner; dirt stays in the corner behind each of them, and the nosing is polished pale.
 // The flood of the ceremony lights riser and tread alike, so what tells one step from the
 // next is in the stone itself: a line of shade under the nosing, soot in the corner, less
 // light beside the cheeks and under the bridge.
 for(let i=0;i<n;i++){const t=i/n,y=.02+(i+1)*rise,W=spread(t),z0=zt(t),z1=zt((i+1)/n)-.02,roof=1-.34*min(1,max(0,(t-.55)/.45))**1.4
  // Four or five stones to a step, the joints never above one another.
  const joints=[-W,W];for(let q=0,c=low?3:4;q<c;q++)joints.push(W*(-.72+(low?.62:.48)*q+.30*(lot([i,q,3])-.5)));joints.sort((a,b)=>a-b)
  for(let q=1;q<joints.length;q++){const A=joints[q-1],B=joints[q],g=.86+.26*lot([i,q,7]),c=max(1,round((B-A)/(low?2:.72))),gap=low?0:.006
   for(let j=0;j<c;j++){const a=A+gap+(B-A-2*gap)*j/c,e=A+gap+(B-A-2*gap)*(j+1)/c,za=z0+bow(a,t),ze=z0+bow(e,t)
    const w=(x:number)=>exp(-(((abs(x)-2.55)/.75)**2))*(.75+.4*lot([i,x>0?1:0,5])),h=(x:number)=>low?y:y-.016*w(x)-.004*lot([i,q,floor(x*2)]),dim=(x:number)=>roof*(1-.46*exp(-(W-abs(x))/.42))*(1-.20*exp(-max(0,abs(x)-1.6)/.16)),tint=(x:number,v:number,d=0):P3=>{const l=g*v*dim(x);return [l,l*(.985-.03*d),l*(.95-.13*d)]}
    const face=(m:T.Material,z:(p:number)=>P3,x:(p:number)=>P3,v0:number,v1:number,d0=0,d1=0,k0=0,k1=0)=>{const p=z(a),r=z(e),o=x(e),u=x(a),cp=tint(a,v0+k0*w(a),d0),cr=tint(e,v0+k0*w(e),d0),co=tint(e,v1+k1*w(e),d1),cu=tint(a,v1+k1*w(a),d1);b.tri(m,p,r,o,[1,0,0],undefined,undefined,undefined,[cp,cr,co]);b.tri(m,p,o,u,[1,0,0],undefined,undefined,undefined,[cp,co,cu])}
    const at=(x:number)=>x===a?za:ze,on=(Y:(x:number)=>number,o:number)=>(x:number):P3=>[x,Y(x),at(x)+o],deep=(k:number)=>(x:number):P3=>[x,k<1?y-.002:y,at(x)+(z1-at(x))*k]
    if(low){
     face(S,on(()=>y,-.01),deep(1),1.0,.40,.3,1,-.08,-.10);face(S,on(()=>y-.055,0),on(()=>y,0),1.12,1.34,0,0,.05,.12)
     face(D,on(()=>y-.115,-.03),on(()=>y-.05,-.03),.62,.15,.5,1);face(D,on(()=>y-rise,-.03),on(()=>y-.115,-.03),.36,.70,1,.4,-.05,-.08);continue}
    face(S,on(h,-.02),deep(.62),1.08,.90,0,.4,.10,-.06);face(S,deep(.62),deep(1),.90,.44,.4,1,-.06,-.04)
    // A round nosing in two cuts, a shadow under it, and the riser with the marks of boots.
    face(S,on(x=>h(x)-.022,.004),on(h,-.02),1.10,1.30,0,0,.04,.12);face(S,on(()=>y-.055,-.004),on(x=>h(x)-.022,.004),.58,1.10,.3,0,0,.04)
    face(D,on(()=>y-.12,-.035),on(()=>y-.055,-.035),.72,.17,.4,1,-.06);face(D,on(()=>y-rise,-.035),on(()=>y-.12,-.035),.38,.72,1,.4,0,-.06)
   }
   // The stone below shows in the joint.
   if(!low&&q<joints.length-1){const z=z0+bow(B,t);b.quad(paint('stone',0x5d5442),[B-gap,y-.006,z-.004],[B+gap,y-.006,z-.004],[B+gap,y-.006,z1],[B-gap,y-.006,z1],[0,0,1]);b.quad(paint('stone',0x5d5442),[B-gap,y-rise,z-.012],[B+gap,y-rise,z-.012],[B+gap,y-.006,z-.012],[B-gap,y-.006,z-.012],[0,1,0])}
  }}
 runner(b,low)
 // Cheeks of stone follow the flight and end in a plinth with a lamp.
 const c=low?6:12;for(const s of [-1,1]){for(let i=0;i<c;i++){const p=(t:number,o:number,y:number):P3=>[s*(spread(t)+o),y,zt(t)+.3*(1-t)],T0=i/c,T1=(i+1)/c,h=(t:number)=>.75+(mid-.02)*t;const face=(o:number,out:boolean)=>{const q=[p(T0,o,0),p(T1,o,0),p(T1,o,h(T1)),p(T0,o,h(T0))];s>0===out?b.quad(D,q[0],q[1],q[2],q[3],[0,0,1]):b.quad(D,q[1],q[0],q[3],q[2],[0,0,1])};face(.62,true);face(0,false);const u=[p(T0,-.06,h(T0)),p(T0,.70,h(T0)),p(T1,.70,h(T1)),p(T1,-.06,h(T1))];s>0?b.quad(S,u[0],u[1],u[2],u[3],[0,0,1]):b.quad(S,u[1],u[0],u[3],u[2],[0,0,1])}
  const x=s*(spread(0)+.35),z=foot;b.slab(S,x,.75,z,1.3,1.5,1.3,'b');b.slab(D,x,1.56,z,1.5,.14,1.5);b.slab(D,x,.14,z,1.5,.28,1.5,'b')
  if(!low){const J=paint('stone',0x6f654f),G=paint('stone',0xc9bd9e);for(const [y,o] of [[.62,.18],[1.08,-.22]] as const){b.slab(J,x,y,z+.652,1.3,.013,.006,'bkt');b.slab(J,x+s*-.652,y,z,.006,.013,1.3,'bt',[0,0,1]);b.slab(J,x+s*.652,y,z,.006,.013,1.3,'bt',[0,0,1]);b.slab(J,x+o,y+.23,z+.652,.012,.45,.006,'bkt')}
   // One corner was broken by a cart in some other century and set in again, whiter.
   if(s>0)b.slab(G,x-.42,1.33,z+.60,.47,.34,.12,'kb')
   // Joints of the cheek run level, so each comes out where the slope lets it.
   for(let q=1;q<11;q++){const y=.75+q*.52,a=max(0,(y-.75)/(mid-.02)),e=6;for(let i=0;i<e;i++){const p=(j:number,v:number):P3=>{const t=min(1,a+(1-a)*j/e);return [s*(spread(t)+.624),v,zt(t)+.3*(1-t)]},u=[p(i,y-.007),p(i+1,y-.007),p(i+1,y+.007),p(i,y+.007)];s>0?b.quad(J,u[0],u[1],u[2],u[3],[0,0,1]):b.quad(J,u[1],u[0],u[3],u[2],[0,0,1])}}}
  k.own=ochre;const P=(t:number):P3=>[s*(spread(t)+.31),.75+(mid-.02)*t,zt(t)+.3*(1-t)];for(let i=0;i<4;i++)scrolls(k,P(.12+.22*i),P(.12+.22*(i+1)),1.0,low);k.own=undefined}
 // Felt on the floor of the hall, two metres to a length, rolled out from the ring and cut where
 // it met the stone. No two rolls were dyed on one day, and sand has been carried in over the front.
 {const F=paint('canvas',0x46534b),Z0=foot+.02,Z1=W0+.6,n=low?11:21,m=low?2:9;for(let i=0;i<n;i++){const x=-21+42*i/n,e=x+42/n-.012,t=.86+.26*lot([i,3,1]);for(let j=0;j<m;j++){const a=Z0+(Z1-Z0)*j/m,c=Z0+(Z1-Z0)*(j+1)/m,h=(z:number,u:number):P3=>{const q=exp(-(Z0-z)/1.1)*(.6+.8*lot([i,u,5])),k=t*(.95+.10*lot([i,j,u]));return [k+1.5*q,k+1.25*q,k+.95*q]}
  b.tri(F,[x,.006,a],[e,.006,a],[e,.006,c],[0,0,1],undefined,undefined,undefined,[h(a,i),h(a,i+1),h(c,i+1)]);b.tri(F,[x,.006,a],[e,.006,c],[x,.006,c],[0,0,1],undefined,undefined,undefined,[h(a,i),h(c,i+1),h(c,i)])}}}
 // Landing, and what carries it.
 for(const s of [-1,1]){const f=(a:number,z:number,y0:number,y1:number,m=D)=>{const q:[P3,P3,P3,P3]=[[s*4.6,y0,z],[s*a,y0,z],[s*a,y1,z],[s*4.6,y1,z]];s>0?b.quad(m,...q,[1,0,0]):b.quad(m,q[1],q[0],q[3],q[2],[1,0,0])};f(podium,front,0,mid-.02);b.slab(D,s*8,.35,front+.06,2*(podium-8)+.3,.7,.22,'bk');b.slab(S,s*7.9,mid-.16,front-.1,6.9,.34,.62);b.slab(S,s*7.9,mid-.52,front-.02,6.8,.12,.3)
  const e:[P3,P3,P3,P3]=[[s*podium,0,front],[s*podium,0,back],[s*podium,mid,back],[s*podium,mid,front]];s>0?b.quad(D,...e,[0,0,1]):b.quad(D,e[1],e[0],e[3],e[2],[0,0,1])
  // The side that guests at the tables look at: a plinth, courses, a cornice, and what a house needs and nobody shows.
  {const X=s*podium,l=front-back,zm=(front+back)/2,J=paint('stone',0x8f8468);b.slab(D,X+s*.06,.35,zm,.14,.7,l+.1,'b',[0,0,1]);b.slab(S,X+s*.09,mid-.16,zm,.3,.34,l+.3,'',[0,0,1]);b.slab(S,X+s*.04,mid-.52,zm,.16,.12,l+.1,'',[0,0,1]);for(let i=1;i<(low?4:9);i++)b.slab(J,X+s*.004,.7+i*.56*(low?2:1),zm,.012,.03,l,'bt',[0,0,1]);if(!low)for(let i=0;i<9;i++)for(let q=0;q<5;q++){const z=back+.6+(q+(i%2)*.5+.18*lot([i,q,s]))*1.55;if(z<front-.2)b.slab(J,X+s*.004,.98+i*.56,z,.012,.53,.016,'bt',[0,1,0])}
   // A steel door the colour of the wall it is not, with a kick plate, and a lamp that burns day and night.
   const dz=front-2.35-(s>0?.9:0),M=paint('steel',s>0?0x59655c:0x6b6a5a),K=paint('steel',0x23292a);b.slab(K,X+s*.03,1.16,dz,.06,2.34,1.26,'b',[0,1,0]);b.slab(M,X+s*.06,1.12,dz,.05,2.16,1.08,'b',[0,1,0]);if(!low){b.slab(paint('zinc',0x9da3a2),X+s*.088,.17,dz,.01,.24,.98,'',[0,0,1]);b.pipe(paint('zinc',0xb9bcb8),[[X+s*.09,1.05,dz+.40],[X+s*.14,1.05,dz+.40],[X+s*.14,1.05,dz+.26]],.012,5);b.slab(K,X+s*.09,2.62,dz,.16,.12,.42,'',[0,0,1])
    // On one side the reel for the firemen, on the other a chalk board on two nails.
    if(s>0){const hz=dz-1.75;b.slab(paint('steel',0xa3221d),X+s*.11,1.25,hz,.22,.8,.8,'',[0,1,0]);b.pipe(paint('steel',0xc23a30),Array.from({length:13},(_,i):P3=>[X+s*.225,1.25+.27*sin(i*PI/6),hz+.27*cos(i*PI/6)]),.022,5);b.pipe(K,[[X+s*.225,1.0,hz+.1],[X+s*.24,.62,hz+.16],[X+s*.2,.52,hz+.05]],.02,5);extinguisher(b,X+s*.24,0,hz+.72)}
    else{b.slab(paint('timber',0x5e4630),X+s*.05,1.62,dz-1.6,.05,.78,.6,'',[0,1,0]);b.slab(paint('render',0x20282a),X+s*.078,1.62,dz-1.6,.01,.68,.5,'',[0,1,0]);w.print.quad([X+s*.085,1.30,dz-1.6+s*-.23],[X+s*.085,1.30,dz-1.6+s*.23],[X+s*.085,1.94,dz-1.6+s*.23],[X+s*.085,1.94,dz-1.6+s*-.23],w.print.face('service slate',92,128,(c,W,H)=>{c.fillStyle='#20282a';c.fillRect(0,0,W,H);c.fillStyle='#d9d8cc';c.font='500 15px Georgia,serif';for(const [i,t] of ['JEUDI','42 couverts','','VENDREDI','56 + 8'].entries())c.fillText(t,9+(i%3),24+i*22);c.fillStyle='rgba(217,216,204,.14)';c.fillRect(20,44,60,16)}))}}}
  // Courses cut deep enough to throw a line of shade, and an arch with the way to the cloakrooms.
  for(let i=1;i<(low?4:9);i++)b.slab(paint('stone',0x8f8468),s*8,.7+i*.56*(low?2:1),front+.004,6.5,.035,.012,'bk')
  const x=s*8.05,q=low?6:12,K=paint('render',0x0d0f0e),v=(r:number,i:number):P3=>[x+r*cos(PI*i/q),2.75+r*sin(PI*i/q),front+.03];b.quad(K,[x-1.05,0,front+.03],[x+1.05,0,front+.03],[x+1.05,2.75,front+.03],[x-1.05,2.75,front+.03]);if(!low){const f=w.print.face(s>0?'way down':'way to the coats',210,380,(c,W,H)=>corridor(c,W,H,s>0));w.print.poly([[x-1.05,0,front+.036],[x+1.05,0,front+.036],...Array.from({length:q+1},(_,i):P3=>[x+1.05*cos(PI*i/q),2.75+1.05*sin(PI*i/q),front+.036])],[[f[0],f[1]],[f[2],f[1]],...Array.from({length:q+1},(_,i):[number,number]=>[f[0]+(f[2]-f[0])*(.5+.5*cos(PI*i/q)),f[1]+(f[3]-f[1])*(2.75+1.05*sin(PI*i/q))/3.8])])}
  for(let i=0;i<q;i++){b.tri(K,[x,2.75,front+.03],v(1.05,i),v(1.05,i+1));const A=v(1.06,i),B=v(1.06,i+1),C=v(1.5,i+1),E=v(1.5,i),o=(p:P3):P3=>[p[0],p[1],front+.13];b.quad(S,o(E),o(C),o(B),o(A));b.quad(S,E,C,o(C),o(E))}b.slab(S,x,2.75+1.32,front+.12,.42,.62,.24,'k');for(const e of [-1,1])b.slab(S,x+e*1.28,1.37,front+.07,.44,2.75,.13,'kb')
  k.own=ochre;for(const z of [front+.05])scrolls(k,[s*4.9,mid,z],[s*10.9,mid,z],1.0,low);k.own=undefined}
 b.quad(S,[-podium,mid,front],[podium,mid,front],[podium,mid,back],[-podium,mid,back],[1,0,0]);b.quad(D,[-5,mid-1,land-.02],[5,mid-1,land-.02],[5,mid,land-.02],[-5,mid,land-.02],[1,0,0])
 // Upper flights go up sideways behind the columns, stone treads between ochre strings.
 const N=26,Q=(gallery-mid)/N,x0=2.7,x1=half-.3;for(const s of [-1,1]){for(let i=0;i<N;i++){const X=(j:number)=>s*(x0+(x1-x0)*j/N),y=mid+(i+1)*Q,a=X(i),e=X(i+1),zf=W0+3.85,zb=W0+1.5,q:P3[]=[[a,y,zf],[e,y,zf],[e,y,zb],[a,y,zb]],v:P3[]=[[a,y-Q,zb],[a,y-Q,zf],[a,y,zf],[a,y,zb]];if(s<0){q.reverse();v.reverse()}b.quad(S,q[0],q[1],q[2],q[3],[0,0,1]);b.hue=[.52,.50,.46];b.quad(D,v[3],v[2],v[1],v[0],[0,0,1]);b.hue=undefined}
  k.own=ochre;for(const z of [W0+3.9,W0+1.5]){k.bar([s*x0,mid-.05,z],[s*x1,gallery-.05,z],.12,.62);if(z>W0+3)for(let i=0;i<3;i++){const p=(t:number):P3=>[s*(x0+(x1-x0)*t),mid+.22+(gallery-mid)*t,z];scrolls(k,p(i/3),p((i+1)/3),.95,true)}}k.own=undefined
  for(let i=0;i<3;i++){const t=.12+.3*i+.1*w.r();places.push({x:s*(x0+(x1-x0)*t),y:mid+Math.ceil(t*N)*Q,z:W0+2.7-.6*w.r(),turn:s*.6})}}
 // The balcony. Its beam is one long ochre plate that follows the curve.
 const g=low?14:30,E=(i:number):number=>-half+2*half*i/g;for(let i=0;i<g;i++){const a=E(i),c=E(i+1),za=lip(a),zc=lip(c);if(Math.abs((a+c)/2)<20)b.quad(S,[a,gallery,za],[c,gallery,zc],[c,gallery,back],[a,gallery,back],[1,0,0]);b.quad(paint('steel',0x5c4d2a),[c,gallery-.3,zc],[a,gallery-.3,za],[a,gallery-.3,back],[c,gallery-.3,back],[0,0,1])
  k.own=ochre;k.tone=.5;k.bar([a,gallery-.34,za],[c,gallery-.34,zc],.10,.78);k.bar([a,gallery+.03,za+.05],[c,gallery+.03,zc+.05],.34,.09);k.bar([a,gallery-.73,za+.04],[c,gallery-.73,zc+.04],.30,.07);if(i%2===0){const e=E(i+2);scrolls(k,[a,gallery+.05,za],[e,gallery+.05,lip(e)],1.12,true)}
  // Joists below the deck, close to one another.
  if(!low)k.bar([a,gallery-.42,za],[a,gallery-.42,back+1],.10,.26);k.own=undefined}
 const side=(x:number):[P3,P3]=>{const e=.05,d=(lip(x+e)-lip(x-e))/(2*e),l=hypot(1,d);return [[1/l,0,d/l],[-1/l,0,-d/l]]}
 for(const x of [-9.6,-6.5,6.5,9.6]){const [a,c]=side(x),z=lip(x)-.32,near=Math.abs(x)<7,ways=[{dir:a,reach:x>7?.75:near&&x<0?4.6:1.4,ribs:x<0&&near?7:3},{dir:c,reach:x<-7?.75:near&&x>0?4.6:1.4,ribs:x>0&&near?7:3},{dir:[0,0,1] as P3,reach:.42,ribs:2},{dir:[0,0,-1] as P3,reach:2.3,ribs:3}];plant(k,w,x,z,0,ways,low)}
 // Where the two long branches meet hangs a shield of ribs around a lamp.
 if(!low){k.own=ochre;const z=lip(0)+.02;for(const s of [-1,1]){k.ribbon(volute([s*.62,gallery-1.05,z],[s,0,0],U,.46,.10,PI*.5,-1.5,16),.12,.05,[0,0,1]);k.ribbon(volute([s*.34,gallery-1.75,z],[s,0,0],U,.26,.07,PI*.5,-1.4,11),.10,.04,[0,0,1])}k.own=undefined}
 arms(w,k,low,places)
 for(let i=0,q=low?3:8;i<q;i++){const x=-8.6+17.2*(i+.7*w.r())/q;places.push({x,y:gallery+.02,z:lip(x)-.42-.5*w.r()*w.r(),turn:(w.r()-.5)*.7})}
 for(let i=0,q=low?3:7;i<q;i++){const t=.1+.8*w.r(),j=floor(t*n),s=w.r()<.5?-1:1;places.push({x:s*(1.95+max(0,spread(t)-(s<0?3.7:3.9))*w.r()),y:.02+(j+1)*rise,z:zt((j+.55)/n),turn:(w.r()-.5)*1.3+(w.r()<.3?PI:0)})}
 // And the landing. They come last, so that everybody else keeps his place and his coat.
 places.push({x:-3.35,y:mid,z:land-.62,turn:.12},{x:-2.62,y:mid,z:land-.86,turn:.75},{x:2.45,y:mid,z:land-.55,turn:-.1},{x:3.5,y:mid,z:land-1.35,turn:-.5})
 return places
}
