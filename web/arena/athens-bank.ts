// The ground at Markopoulo. The lawn lies in a hollow: dry banks on the left and at the far end, two walls of concrete with a bed
// between them at the gate, a paved square nearly five metres up behind all of it. On the right the path before the stand is level.
import {pieces} from './real/pieces'
import type * as T from 'three'
import {Color} from 'three'
import {height,placeOf} from '../estate'
import {paving} from './real/paving'
import {group} from '../mesh'
import {bent,centre,ends,far,hash,left,rail,square} from './athens-plan'
import {Body,type P3} from './body'
import {Leaves} from './planters-leaves'
import type {Stage} from './real/stage'
import {paint,settle} from './surfaces'
import {ripple,skins,turfed} from './sward'

const {PI,hypot,max,min,round,floor,sin}=Math
export type P2=readonly [number,number]
type Edge=readonly (readonly [number,number,number,number,number,number])[]
// Foot of the slope and its crest [x, y, z, x, y, z], from the gate along the left, round the corner and across the far end.
const slope:Edge=[
 [-38.7,4.5,77.6,-46,4.7,78],[-38.7,3.4,73.4,-46.6,4.7,74.6],[-38.7,1.9,68.2,-49.6,4.7,69],[-38.9,.35,62.6,-52,4.72,61.5],[-41.2,.06,55,-54,4.75,54],[-43.6,.05,45,-56.2,4.8,45],[-46.6,.05,28,-58.6,4.85,28],[-48.2,.05,12,-59.8,4.85,12],[-48.6,.05,-4,-60,4.8,-4],
 [-47.8,.05,-22,-59.3,4.7,-22],[-45.9,.05,-38,-57.8,4.5,-40],[-43.2,.05,-52,-55.6,4.2,-56],[-41.4,.05,-60,-52.8,3.9,-66],[-39.4,.05,-64.6,-48.6,3.6,-73],[-35.6,.05,-66.8,-41,3.5,-76.6],[-26,.05,-67.3,-28,3.5,-77.6],[-8,.05,-67.5,-9,3.5,-77.4],[12,.05,-67.6,12,3.45,-77.8],[33,.05,-67.4,33,3.4,-77.2]]
// The top behind the crest: grass as far as the paving.
const crown:Edge=slope.map((r,i)=>{const o:readonly P2[]=[[-58,96],[-60.5,86],[-63.5,74],[-66,61],[-68,54],[-69.6,45],[-71.6,28],[-73,12],[-73.2,-4],[-72.4,-22],[-70.4,-40],[-67.6,-56],[-65,-70],[-61.5,-84],[-52,-91.4],[-30,-91.8],[-9,-91.9],[12,-91.9],[33,-91.8]];const [x,z]=o[i];return [r[3],r[4],r[5],x,i<12?4.72:4.1,z]})
const at=(l:Edge,u:number)=>{const n=l.length-1,i=min(n-1,floor(u*n)),t=u*n-i;return l[i].map((v,k)=>v+(l[i+1][k]-v)*t)}
function face(l:Edge,low:boolean,bend:number,rough:number){
 // Cut by a machine and mown askew ever since. It is steepest in the middle and has slumped a little here and there.
 const P=(u:number,v:number)=>{const [a,b,c,d,e,f]=at(l,u),x=a+(d-a)*v,z=c+(f-c)*v,s=v*v*(3-2*v),h=b+(e-b)*(v+(s-v)*bend);return [x,h+sin(PI*v)*((ripple(x*.17,z*.17)-.5)*rough+(ripple(x*.8,z*.8)-.5)*rough*.22),z]}
 return {P,nu:(l.length-1)*(low?2:6),nv:low?4:12}
}
// Level ground as strips between two lines.
export function level(b:Body,m:T.Material,a:readonly P2[],c:readonly P2[],y:number|((x:number,z:number)=>number)){const h=typeof y==='number'?()=>y:y;for(let i=1;i<a.length;i++){const [p,q,r,s]=[a[i-1],a[i],c[i],c[i-1]],v=(o:P2):P3=>[o[0],h(o[0],o[1]),o[1]],up=(r[0]-p[0])*(s[1]-q[1])-(r[1]-p[1])*(s[0]-q[0])<0;up?b.quad(m,v(p),v(q),v(r),v(s)):b.quad(m,v(s),v(r),v(q),v(p))}}
// ---------------------------------------------------------------- the white rail
// Square posts with a ball on each, three rails. White paint, the lower one always the dirtier.
// What the mower and the hose throw against the foot of a post: earth below, gone a hand and a half further up.
function splash(b:Body,m:T.Material,x:number,z:number,t:number,r:number){
 const e=.062,h=.15+.16*r,k:P3=[t*(.40+.16*r),t*(.40+.17*r),t*(.27+.14*r)],w:P3=[t,t,t*.985],c:readonly P2[]=[[-e,e],[e,e],[e,-e],[-e,-e]]
 for(let i=0;i<4;i++){const p=c[i],q=c[(i+1)%4],up=h*(.7+.6*hash(i,r*9)),v=(o:P2,y:number):P3=>[x+o[0],y,z+o[1]],n:P3=[(p[0]+q[0])/2/e,0,(p[1]+q[1])/2/e],l:P3=[0,1,0];b.tri(m,v(p,-.06),v(q,-.06),v(q,up),l,n,n,n,[k,k,w]);b.tri(m,v(p,-.06),v(q,up),v(p,h),l,n,n,n,[k,w,w])}
}
// The mower does not reach under the lowest rail: there the grass stands long, thin in some places, gone where people lean on the rail.
function verge(l:Leaves,line:readonly P2[]){
 let s=0;for(let i=1;i<line.length;i++){const p=line[i-1],q=line[i],d=hypot(q[0]-p[0],q[1]-p[1]),nx=-(q[1]-p[1])/d,nz=(q[0]-p[0])/d,n=round(d/.085)
  for(let k=0;k<n;k++,s++){const a=hash(s,1),c=hash(s,2),f=hash(s,3),thin=ripple(s*.021,2.5);if(a>1.3-thin*.9)continue;const t=(k+a)/n,o=.03-.30*c,h=(.09+.15*f*f)*(.7+.6*thin)*(1-.4*c),g=hash(s,4)>.82;l.tuft('grass',p[0]+(q[0]-p[0])*t+nx*o,-.05,p[1]+(q[1]-p[1])*t+nz*o,.09+.07*f,h+.04,1,{sway:.5,tint:g?new Color(.86,.69,.35):new Color(.44+.18*f,.56+.14*f,.23)})}}
}
export function whiteRail(b:Body,line:readonly P2[],low:boolean,h=1.22){
 const m=paint('timber',0xf0efe9);for(let i=1;i<line.length;i++){const p=line[i-1],q=line[i],l=hypot(q[0]-p[0],q[1]-p[1]),n=max(1,round(l/2.5)),v=(t:number,y:number,o=0):P3=>[p[0]+(q[0]-p[0])*t-(q[1]-p[1])/l*o,y,p[1]+(q[1]-p[1])*t+(q[0]-p[0])/l*o]
  for(let k=0;k<=n;k++){if(k===n&&i<line.length-1)continue;const t=.88+.16*hash(k,p[0]+i),e=.022*(hash(k*3,i)-.5),[x,,z]=v(k/n,0);b.hue=[t,t,t*.985];b.bar(m,[x,-.05,z],[x+e,h,z+e],.115,.115,false);if(!low)splash(b,m,x+e*.1,z+e*.1,t,hash(k*7,i+3));if(low)b.slab(m,x+e,h+.03,z+e,.14,.07,.14,'b');else{b.slab(m,x+e,h+.012,z+e,.15,.03,.15);b.turn(m,x+e,z+e,[[.035,h+.02],[.062,h+.05],[.07,h+.09],[.05,h+.135],[0,h+.155]],6)}
   if(k<n)for(const y of [.36,.72,1.08]){const r=(y<.5?.82:.92)+.13*hash(k+y,i);b.hue=[r,r,r*.98];b.bar(m,v(k/n,y+.012*(hash(k,y)-.5)),v((k+1)/n,y+.012*(hash(k+1,y)-.5)),.045,.12,false)}}
  b.hue=undefined}
}
// Galvanised hurdles hooked into each other, no two quite in line.
export function hurdles(b:Body,line:readonly P2[],low:boolean,y=0){
 const m=paint('zinc',0xb4b9ba);for(let i=1;i<line.length;i++){const p=line[i-1],q=line[i],l=hypot(q[0]-p[0],q[1]-p[1]),n=max(1,round(l/2.3)),dx=(q[0]-p[0])/l,dz=(q[1]-p[1])/l
  for(let k=0;k<n;k++){const s=l*k/n,o=.07*(hash(k,i)-.5),w=l/n-.06,v=(u:number,h:number):P3=>[p[0]+dx*(s+u)-dz*(o+.05*u),y+h,p[1]+dz*(s+u)+dx*(o+.05*u)];b.pipe(m,[v(0,.08),v(0,1.08),v(w,1.08),v(w,.08)],.019,low?3:5);b.pipe(m,[v(0,.22),v(w,.22)],.016,3);for(let j=1,c=low?5:15;j<c;j++)b.pipe(m,[v(w*j/c,.22),v(w*j/c,1.08)],.008,3)
   for(const u of [.12,w-.12]){const a=v(u,0);b.bar(m,[a[0]-dz*.3,y+.02,a[2]+dx*.3],[a[0]+dz*.3,y+.02,a[2]-dx*.3],.05,.02,false)}}}
}
// ---------------------------------------------------------------- the walls at the gate end
// Cast against sheets of ply three metres long: joints, holes of the ties, brown runs under the coping. What shows in the joints lies
// a hand behind the face: any nearer, and from across the ring the two flicker into each other.
function cast(b:Body,p:P2,q:P2,y0:number|readonly [number,number],y1:number|readonly [number,number],low:boolean,o:{cap?:number,thick?:number,seed?:number}={}){
 const {cap=.12,thick=.3,seed=1}=o,wall=paint('precast',0xb9a88f),top=paint('concrete',0xc4b8a2),l=hypot(q[0]-p[0],q[1]-p[1]),d:P2=[(q[0]-p[0])/l,(q[1]-p[1])/l],n:P2=[-d[1],d[0]],v=(s:number,y:number,out=0):P3=>[p[0]+d[0]*s+n[0]*out,y,p[1]+d[1]*s+n[1]*out]
 const [a0,a1]=typeof y0==='number'?[y0,y0]:y0,[b0,b1]=typeof y1==='number'?[y1,y1]:y1,lo=(t:number)=>a0+(a1-a0)*t,hi=(t:number)=>b0+(b1-b0)*t,k=max(1,round(l/3)),rows=low?1:max(1,round((max(b0,b1)-min(a0,a1))/1.25))
 for(let i=0;i<k;i++)for(let j=0;j<rows;j++){const t0=i/k,t1=(i+1)/k,h=(t:number,f:number)=>lo(t)+(hi(t)-lo(t))*f,g=low?1:.9+.17*hash(i+seed*7,j),e=low?0:.006;b.hue=[g,g*(.985+.02*hash(j,i)),g*(.95+.05*hash(i,j+4))];b.quad(wall,v(t0*l+e,h(t0,j/rows)+e),v(t1*l-e,h(t1,j/rows)+e),v(t1*l-e,h(t1,(j+1)/rows)-e),v(t0*l+e,h(t0,(j+1)/rows)-e),[d[0],0,d[1]])}
 b.hue=undefined;if(!low){b.quad(paint('render',0x675b4b),v(0,lo(0),-.2),v(l,lo(1),-.2),v(l,hi(1)-.02,-.2),v(0,hi(0)-.02,-.2),[d[0],0,d[1]]);const hole=paint('render',0x54483a);for(let i=0;i<k*2;i++)for(let j=0;j<rows;j++){const t=(i+.5)/(k*2),y=lo(t)+(hi(t)-lo(t))*(j+.5)/rows,s=t*l;b.quad(hole,v(s-.022,y-.022,.004),v(s+.022,y-.022,.004),v(s+.022,y+.022,.004),v(s-.022,y+.022,.004))}}
 b.quad(top,v(0,hi(0),.05),v(l,hi(1),.05),v(l,hi(1)+cap,.05),v(0,hi(0)+cap,.05),[d[0],0,d[1]]);b.quad(top,v(0,hi(0)+cap,.05),v(l,hi(1)+cap,.05),v(l,hi(1)+cap,-thick),v(0,hi(0)+cap,-thick),[d[0],0,d[1]]);b.quad(top,v(l,hi(1),.05),v(0,hi(0),.05),v(0,hi(0),0),v(l,hi(1),0))
}
export const lower=82.2
// The way in from the stables comes down beside the high wall: the lane begins here on its left side.
const lane_=29.8
// Where it was dug through, the land behind the ring lies as deep as the lawn and climbs from there at one in nine.
export const dug=(x:number,z:number,y:number)=>x>20&&x<66&&z>80?Math.min(y,max(0,.11*(z-102.1))):y
// The ground as it is drawn: straight between the points of the survey, which stand fifteen metres apart.
function drawn(x:number,z:number){
 const p=placeOf('athens');if(!p)return 0
 const k=2*p.half/(p.grid-1),u=(x+p.half)/k,v=(z+p.half)/k,i=floor(u),j=floor(v),f=u-i,g=v-j,y=(a:number,c:number)=>{const X=a*k-p.half,Z=c*k-p.half;return dug(X,Z,height(p,X,Z))}
 return (y(i,j)*(1-f)+y(i+1,j)*f)*(1-g)+(y(i,j+1)*(1-f)+y(i+1,j+1)*f)*g
}
function gateEnd(b:Body,low:boolean){
 // Faces look to the ring, so each wall runs from the right to the left.
 const bed=paint('render',0xa58a68),h=2.95
 cast(b,[24.2,lower],[3.4,lower],-.15,h,low,{seed:1});cast(b,[.1,lower],[-38.7,lower],-.15,[h,3.05],low,{seed:2});cast(b,[3.4,lower],[3.4,85.9],0,h,low,{seed:3});cast(b,[.1,85.9],[.1,lower],0,h,low,{seed:4})
 // Towards the way in it is as high as the square, and turns back along the road.
 cast(b,[lane_-.1,lower+.1],[24.2,lower+.1],-.15,4.62,low,{seed:5,cap:.16});cast(b,[lane_,113],[lane_,lower+.1],-.2,4.62,low,{seed:6,cap:.16});cast(b,[24.2,lower+.1],[24.2,86.2],2.9,4.62,low,{seed:7})
 b.hue=[.94,.93,.91];b.slab(paint('precast',0xb9a88f),lane_-.12,2.22,lower+.23,.3,4.8,.3,'tb');b.slab(paint('concrete',0xc4b8a2),lane_-.1,4.7,lower+.22,.36,.165,.36,'b');b.hue=undefined
 // The bed between the walls, and the upper wall in pieces, with bushes hanging over the gaps.
 for(const [x0,x1] of [[3.4,24.2],[-38.7,.1]] as const){const n=low?6:18;for(let i=0;i<n;i++){const a=x0+(x1-x0)*i/n,c=x0+(x1-x0)*(i+1)/n,y=(x:number,v:number)=>h-.05+v*.32+.16*(ripple(x*.9,v*3)-.5);b.quad(bed,[a,y(a,0),lower+.3],[a,y(a,1),86.2],[c,y(c,1),86.2],[c,y(c,0),lower+.3])}}
 for(const [i,[x0,x1]] of ([[24.2,19.2],[18.4,12.9],[11.5,4.6],[3.4,3.3],[-.4,-7.2],[-9.4,-13.8],[-15,-21.4],[-22.2,-27.6],[-28.6,-38.7]] as const).entries())if(x0-x1>1)cast(b,[x0,86.1],[x1,86.1],3,4.95,low,{seed:i+8,cap:.08,thick:.24})
 // What the gaps show is the earth of the square.
 b.quad(bed,[24.2,3,86.3],[-38.7,3,86.3],[-38.7,4.7,86.5],[24.2,4.7,86.5])
}
export function grounds(s:Stage){
 const {low}=s,b=new Body(),root=group(s.root),green=group(s.sc);root.name='Hollow of Markopoulo'
 // Grass that is watered as far as the rail and left to July from there on. The masts are aimed at the lawn: at dusk the banks are dark (0132).
 skins(green,turfed('attica',{bare:0xa08560,wild:1.25,long:.55,dim:s.evening?.40:1,as:'markopoulo'}),[face(slope,low,.55,.5),face(crown,low,0,.22)],'Dry banks')
 const lane=paint('concrete',0xc9bfae),grit=paint('concrete',0xd7c4a2),earth=paint('render',0xa98a66),pale=paint('concrete',0xd9cfbd),grey=paint('render',0x8f8a80)
 // ---- the path before the stand: concrete in fields of five metres
 const n=low?17:43,[e0,e1]=ends;for(let i=0;i<n;i++){const p=e0-3+(e1-e0+4.5)*i/n,c=e0-3+(e1-e0+4.5)*(i+1)/n,g=low?1:.93+.12*hash(i,5);b.hue=[g,g,g*.98];b.quad(grey,bent(c,.03,rail+.1),bent(c,.03,274.6),bent(p,.03,274.6),bent(p,.03,rail+.1))}b.hue=undefined
 // Beyond its ends the ground is swept earth, and behind the stand gravel.
 // Fine gravel, pressed down where they ride and drive. Between the wall and the mast the lane goes up to the road from the stables.
 const dust=paving({kind:'gravel',tone:0xb09f83,strewn:0xc0aa87,cover:.16,low}),yard=new Body()
 level(yard,dust,[[39.8,60],[33.1,60.4],[33.1,82.2]],[[51,60],[56,72],[62,82.2]],.015);level(yard,dust,[[lane_,82.2],[lane_,102]],[[62,82.2],[62,102]],.015)
 for(const [x0,x1] of [[lane_,33.4],[33.4,37.5]] as const)level(yard,dust,[102,109,116.6,124,131.2].map(z=>[x0,z] as P2),[102,109,116.6,124,131.2].map(z=>[x1,z] as P2),(x,z)=>z<103?.015:drawn(x,z)+.02)
 level(b,grit,[[33.2,-91],[33.2,-67.4],[43.6,far]],[[62,-91],[58,-67],[47,-60]],.015)
 // ---- a strip of old asphalt and kerbs between the rail and the foot of the bank
 const run=Array.from({length:low?10:26},(_,i)=>62.5-124.5*i/(low?9:25)),foot=(z:number)=>{let a=slope[0];for(const r of slope){if(r[2]<=z){const t=(a[2]-z)/max(.001,a[2]-r[2]);return a[0]+(r[0]-a[0])*t}a=r}return -41}
 level(b,lane,run.map(z=>[left(min(60,z))-.1,z] as P2),run.map(z=>[foot(z)-.25,z] as P2),.035)
 for(let i=1;i<run.length;i++)b.bar(pale,[foot(run[i-1]),.07,run[i-1]],[foot(run[i]),.07,run[i]],.16,.18,false)
 level(b,pale,[[-37.2,far-.1],[33.2,far-.1]],[[-40.4,-67],[33.2,-67.6]],.03);level(b,pale,[[-37.2,far],[-37.1,-60]],[[-40.4,-67],[-42.6,-58]],.032)
 // ---- the yard at the gate end: two strips of paving, then what lorries have ground to powder; earth behind the screen
 level(b,pale,[[39.9,60.1],[-37.3,60.1]],[[39.9,62.9],[-38.6,62.9]],.02);level(yard,dust,[[33.1,62.9],[-4.6,62.9]],[[33.1,82.2],[-4.6,82.2]],.012);{const g=yard.into(group(s.sc));g.name='Yard at the gate';for(const o of g.children)o.castShadow=false}
 level(b,earth,[[-4.6,62.9],[-38.7,62.9]],[[-4.6,82.2],[-38.7,82.2]],(x,z)=>.012+(z>70?.25*max(0,-x-6)/33:0))
 // The wall that holds the bank on the left: its head comes down with the slope, a steel tube on it.
 const w=slope.slice(0,4);for(let i=w.length-1;i>0;i--){const p=w[i],e=w[i-1];cast(b,[p[0]+.12,p[2]-(i===3?1.2:0)],[e[0]+.12,e[2]],-.1,[p[1]+(i===3?-.1:.12),e[1]+.12],low,{seed:i+30,cap:.1,thick:.34})}
 cast(b,[-38.58,77.6],[-38.58,82.2],-.1,4.6,low,{seed:40})
 b.pipe(paint('zinc',0xb9bdbd),[[-38.75,1.4,62.6],[-38.75,2.95,68.2],[-38.75,4.45,73.4],[-38.75,5.6,77.6],[-38.75,5.65,82]],.024,low?3:5);for(const [y,z] of [[.4,62.6],[1.95,68.2],[3.45,73.4],[4.6,77.6],[4.7,82]] as const)b.pipe(paint('zinc',0xb9bdbd),[[-38.75,y,z],[-38.75,y+1.02,z]],.024,low?3:5)
 gateEnd(b,low)
 // The wall at the right end of the far bank.
 {const cut:readonly (readonly [number,number])[]=[[-91,4.2],[-84,3.95],[-77.2,3.45],[-73.5,2.2],[-70,.95],[-67.4,.25]];for(let i=1;i<cut.length;i++)cast(b,[33.2,cut[i][0]],[33.2,cut[i-1][0]],-.15,[cut[i][1],cut[i-1][1]],low,{seed:50+i})}
 // ---- the square: bays of pink and of sand-coloured blocks, ten metres by six, never quite square with the ring
 const pink=paint('stone',0x9d897f),sand=paint('stone',0xa89f93),tile=(x0:number,x1:number,z0:number,z1:number,k:number,y=square+.05)=>{const g=.92+.14*hash(k,3);b.hue=[g,g,g];b.quad(k%3===1?sand:pink,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],[1,0,0])}
 const outer=(z:number)=>{let a=crown[0];for(const r of crown){if(r[5]<=z)return a[3]+(r[3]-a[3])*(a[5]-z)/max(.001,a[5]-r[5]);a=r}return -61};for(let j=0;j<20;j++){const z1=98-10*j,z0=z1-10,x=(outer(z1)+outer(z0))/2+.6;tile(-84,x,z0,z1,j*2);tile(-98,-84,z0,z1,j*2+1)}
 for(let i=0;i<13;i++){const x0=-61+7.3*i,x1=min(lane_-.1,x0+7.3);tile(x0,x1,92,102,i*2+3);tile(x0,x1,102,112,i*2);if(x0<35){tile(x0,x0+7.3,-103,-94.2,i*2+1,square);tile(x0,x0+7.3,-114,-103,i*2+4,square)}}b.hue=undefined
 // The square goes on past the second stand as far as the road to the stables and climbs a metre on the way.
 {const p=placeOf('athens'),at=(x:number,z:number)=>max(square+.05,(p?height(p,x,z):0)+.14);if(p&&!low)for(let i=0;i<13;i++)for(let j=0;j<5;j++){const x1=-98-7.4*i,x0=x1-7.4,z1=40-8.4*j,z0=z1-8.4,k=i*5+j*7+(j>>1),g=.92+.14*hash(i*3+j*7,5);if(i>9&&j>3)continue;b.hue=[g,g,g];b.quad(k%3===1?sand:pink,[x0,at(x0,z1),z1],[x1,at(x1,z1),z1],[x1,at(x1,z0),z0],[x0,at(x0,z0),z0],[1,0,0])}b.hue=undefined}
 level(b,earth,[[lane_-.1,86.4],[-60,86.4]],[[lane_-.1,92.1],[-60,92.1]],square+.04)
 // Seven steps, a planter, seven steps: how the far bank meets the square.
 const step=paint('concrete',0xd3c9b8);for(const [x0,x1] of [[-28.6,-26],[-13,-10.4],[4.8,8],[20.2,23.4]] as const)for(let i=0;i<4;i++)b.slab(step,(x0+x1)/2,4.05+.17*i,-91.9-.42*i,x1-x0,.18,.44,'b');for(const [x0,x1] of [[-26,-13],[-10.4,4.8],[8,20.2],[23.4,33]] as const){cast(b,[x0,-92],[x1,-92],3.9,4.75,low,{seed:round(x0)});b.quad(paint('render',0x6d5a3f),[x0,4.72,-92.3],[x1,4.72,-92.3],[x1,4.72,-94.3],[x0,4.72,-94.3])}
 // ---- the rail: all the way round but for the way in
 const arc=(z0:number,z1:number,k:number):P2[]=>Array.from({length:k+1},(_,i)=>{const z=z0+(z1-z0)*i/k,a=Math.asin((z-centre[1])/rail);return [centre[0]+rail*Math.cos(a)+.12,z] as P2})
 const fence:P2[]=[[34.7,60.15],...arc(60.15,far-.1,low?10:24),[43.7,far-.12],[-37.3,far-.12],...Array.from({length:low?9:20},(_,i)=>{const z=far+(60.15-far)*(i+1)/(low?9:20);return [left(z)-.12,z] as P2}),[-27.4,60.2]];whiteRail(b,fence,low)
 if(!low){const l=new Leaves(low,61);verge(l,fence);const m=l.build();m.name='Long grass under the rail';m.castShadow=false;s.sc.add(m)}
 b.into(root);pieces(settle(root,{cell:64}))
}
