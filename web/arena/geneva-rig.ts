// What hangs over the ring in Geneva. The roof is a flat space frame of an exhibition hall and
// stays in the dark. Under it the show has flown its own steel: four trusses across, two along
// the rows, the halo, speakers, a walkway for the followspots, and all the cable between them.
import type {Making} from '../tribunes'
import {along,type Body,type P3} from './body'
import {bridges,frame,halo,headAt,lake,ring} from './geneva-form'
import type {Glow} from './geneva-light'
import {lot,wire} from './lived'
import {paint} from './surfaces'
const {sin,cos,PI,hypot,round,sqrt}=Math
const alu=()=>paint('zinc',0x8b9399),iron=()=>paint('steel',0x3b424a),dark=()=>paint('steel',0x14171a),glass=()=>paint('glass',0xcfd8e6),cord=()=>paint('fibre',0x101214)

// Two grids of tube, the upper one half a field further, and the diagonals between them.
export function spaceFrame(b:Body,low:boolean){
 const {x,z0,z1,low:y0,high:y1}=frame,s=low?10:5,nx=round(2*x/s),nz=round((z1-z0)/s),m=iron(),A=(i:number,j:number):P3=>[-x+i*s,y0,z0+j*s],B=(i:number,j:number):P3=>[-x+(i+.5)*s,y1,z0+(j+.5)*s],r=low?.10:.075
 for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){if(i<nx)b.pipe(m,[A(i,j),A(i+1,j)],r,3);if(j<nz)b.pipe(m,[A(i,j),A(i,j+1)],r,3);if(i>=nx||j>=nz)continue
  if(i<nx-1)b.pipe(m,[B(i,j),B(i+1,j)],r,3);if(j<nz-1)b.pipe(m,[B(i,j),B(i,j+1)],r,3)
  for(const [u,v] of [[0,0],[1,0],[0,1],[1,1]])b.pipe(m,[A(i+u,j+v),B(i,j)],r*.8,3)
  // The ball in which eight tubes meet.
  if(!low)b.turn(m,A(i,j)[0],A(i,j)[2],[[0,y0-.15],[.15,y0-.06],[.15,y0+.06],[0,y0+.15]],5)}
}
// Box truss from a to c: four chords and lacing on its four faces.
export function truss(b:Body,a:P3,c:P3,w:number,h:number,low:boolean,m=alu()){
 const l=hypot(c[0]-a[0],c[2]-a[2]),ux=(c[0]-a[0])/l,uz=(c[2]-a[2])/l,n=round(l/(low?3:1.15)),P=(t:number,i:number,j:number):P3=>{const p=along(a,c,t);return [p[0]-uz*i*w/2,p[1]+j*h/2,p[2]+ux*i*w/2]}
 for(const i of [-1,1])for(const j of [-1,1])b.pipe(m,[P(0,i,j),P(1,i,j)],.03,low?3:5)
 for(let q=0;q<n;q++){const s=q%2?1:-1,t=q/n,e=(q+1)/n;for(const i of [-1,1])b.pipe(m,[P(t,i,-s),P(e,i,s)],.016,3);if(low)continue;for(const j of [-1,1])b.pipe(m,[P(t,-s,j),P(e,s,j)],.016,3)
  // Where two lengths are pinned together, every three metres.
  if(q%3===0)for(const i of [-1,1])b.pipe(m,[P(t,i,-1),P(t,i,1)],.02,3)}
}
// A chain hoist: the motor, its bag, and the chain up to a node of the roof.
function hoist(b:Body,x:number,y:number,z:number,low:boolean){
 const t=lot([x,y,z]),top=frame.low;b.pipe(dark(),[[x,y+.7,z],[x,top,z]],.012,3);if(low)return
 b.slab(paint('steel',t<.3?0xc99a1e:0x22272b),x,y+.55,z,.26,.42,.22);b.pipe(cord(),[[x+.18,y+.62,z],[x+.2,y+.35,z]],.09,5,.07,true);b.pipe(dark(),[[x,y,z-.3],[x,y+.34,z],[x,y,z+.3]],.012,3)
}
// A moving head on its yoke, turned to where it last pointed.
function head(b:Body,x:number,y:number,z:number,low:boolean,big=1){
 const k=big;b.slab(dark(),x,y-.13*k,z,.38*k,.17*k,.30*k);if(low){b.slab(dark(),x,y-.5*k,z,.26*k,.5*k,.26*k);return}
 for(const s of [-1,1])b.slab(dark(),x+s*.22*k,y-.42*k,z,.05*k,.46*k,.16*k);const t=lot([x,y,z],3)*2.2-1.1,v=lot([x,y,z],4)*.8-.2,d:P3=[.32*sin(t)*v,-.34*cos(v),.32*cos(t)*v],c:P3=[x,y-.52*k,z],o=(q:number):P3=>[c[0]+d[0]*q*k,c[1]+d[1]*q*k,c[2]+d[2]*q*k]
 b.pipe(dark(),[o(-.62),o(-.2),o(.9)],.135*k,8,.155*k,true);b.pipe(glass(),[o(.9),o(.93)],.13*k,8,.125*k,true)
}
// Fourteen boxes in a curve that covers the hall from the first row to the last.
function array(b:Body,x:number,y:number,z:number,yaw:number,n:number,low:boolean){
 const c=cos(yaw),s=sin(yaw),at=(u:number,v:number,w:number):P3=>[x+c*u+s*w,v,z-s*u+c*w];let Y=y,Z=0
 b.bar(iron(),at(-.6,y+.28,-.5),at(-.6,y+.28,.9),.08,.12);b.bar(iron(),at(.6,y+.28,-.5),at(.6,y+.28,.9),.08,.12);b.bar(iron(),at(-.6,y+.28,.2),at(.6,y+.28,.2),.08,.12);for(const w of [-.3,.7])hoistTo(b,at(0,y+.3,w))
 for(let i=0;i<n;i++){const a=.012+.011*i,h=.35,d:[number,number]=[h*cos(a*i*.62),h*sin(a*i*.62)],mid=(u:number,q:number,w:number):P3=>at(u,Y-d[0]*q-w*sin(a*i*.62),Z-d[1]*q+w*cos(a*i*.62))
  const F=[mid(-.63,.04,.42),mid(-.63,.96,.42),mid(.63,.96,.42),mid(.63,.04,.42)],K=[mid(-.5,.06,-.32),mid(-.5,.94,-.32),mid(.5,.94,-.32),mid(.5,.06,-.32)],k=dark()
  b.quad(k,F[0],F[1],F[2],F[3]);b.quad(k,K[3],K[2],K[1],K[0]);b.quad(k,F[1],K[1],K[2],F[2]);b.quad(k,F[3],K[3],K[0],F[0]);b.quad(k,K[0],K[1],F[1],F[0]);b.quad(k,F[3],F[2],K[2],K[3])
  if(!low){b.quad(paint('sheet',0x262b30),mid(-.58,.12,.43),mid(-.58,.88,.43),mid(.58,.88,.43),mid(.58,.12,.43));b.quad(dark(),mid(-.06,.1,.436),mid(-.06,.9,.436),mid(.06,.9,.436),mid(.06,.1,.436))}
  Y-=d[0];Z-=d[1]}
}
const hoistTo=(b:Body,p:P3)=>b.pipe(dark(),[p,[p[0],frame.low,p[2]]],.014,3)
// A loom of cable that swags from hanger to hanger.
const loom=(b:Body,pts:P3[],drop:number,r:number)=>{for(let i=1;i<pts.length;i++)wire(b,pts[i-1],pts[i],drop*(.7+.7*lot(pts[i],6)),r)}

export function rig(m:Making,b:Body,glow:Glow,person:(p:P3,yaw:number)=>void){
 const {low}=m,long=[[-29.6,18.7],[30.2,18.4]] as const
 // Without smoothing a thin bright tube breaks up into dots, so on Performance the steel is darker.
 if(low)b.hue=[.32,.33,.36]
 spaceFrame(b,low)
 for(const [i,{z,y}] of bridges.entries()){
  truss(b,[-34.5+.8*i,y,z],[35-.5*i,y,z],.62,.62,low)
  for(const x of [-26,-9.5,8,25.5])hoist(b,x+1.1*lot([x,z,1]),y+.31,z,low)
  const seen=new Set<number>();for(let x=-26;x<=26;x+=4.5){const h=headAt(x);if(!seen.has(h)){seen.add(h);head(b,h,y-.31,z,low)}}
  // Between them what a lighting designer adds in the last week: bars of lamps for the public, a camera.
  if(!low)for(let q=0;q<7;q++){const x=-30+60*(q+.2+.6*lot([q,z,7]))/7;if([...seen].some(h=>Math.abs(h-x)<.7))continue;const t=lot([q,z,8]);if(t<.6){b.slab(dark(),x,y-.47,z,.92,.22,.2);for(let e=0;e<4;e++)b.slab(glass(),x-.34+e*.226,y-.585,z,.15,.012,.15,'t')}else if(t<.8){b.slab(dark(),x,y-.5,z+.05,.2,.3,.42);b.turn(glass(),x,z+.05,[[.0,y-.67],[.07,y-.66]],7)}}
  if(!low){loom(b,Array.from({length:9},(_,q):P3=>[-32+8*q,y+.33,z+.2]),.16,.028);loom(b,[[-34,y+.3,z],[-41,frame.low,z+2.5]],.7,.045)}
 }
 for(const [x,y] of long){
  const z0=ring.far+3.4,z1=ring.near+1.5;truss(b,[x,y,z0],[x,y,z1],.52,.52,low);for(const z of [-24,-3,19,41,58])hoist(b,x,y+.26,z,low)
  // The light that runs along here comes from the ribbon of the gate and ends at the lake.
  const s=x>0?1:-1;for(let q=0,n=12,w=(z1-z0)/n;q<n;q++)if(q!==4||s>0)glow.bar([x-s*.34,y-.33,z0+q*w+.06],[x-s*.34,y-.33,z0+(q+1)*w-.06],.17,s>0?z0+q*w-ring.far:200-(z0+q*w),s>0?z0+(q+1)*w-ring.far:200-(z0+(q+1)*w),1.15)
  if(!low){for(let q=0;q<9;q++){const z=z0+4+(z1-z0-8)*(q+.5*lot([q,x,2]))/9;head(b,x+s*.1,y-.26,z,low,.86)}loom(b,Array.from({length:12},(_,q):P3=>[x+s*.24,y+.27,z0+q*(z1-z0)/11]),.2,.034)}
 }
 // The walkway of the followspots along the left side: grating, rails, and who works there.
 {const x=-39.5,y=21.1,z0=-30,z1=54,k=iron();b.quad(paint('sheet',0x33393f),[x-.45,y,z1],[x+.45,y,z1],[x+.45,y,z0],[x-.45,y,z0]);b.quad(dark(),[x-.45,y-.06,z0],[x+.45,y-.06,z0],[x+.45,y-.06,z1],[x-.45,y-.06,z1]);for(const s of [-1,1])for(const h of [.05,.55,1.08])b.pipe(k,[[x+s*.45,y+h,z0],[x+s*.45,y+h,z1]],.022,3)
  for(let z=z0;z<=z1;z+=low?12:4)for(const s of [-1,1])b.pipe(k,[[x+s*.45,y-.06,z],[x+s*.45,frame.low,z]],.018,3)
  if(!low)for(const z of [-8.4,27.2]){person([x-.1,y,z],PI/2);b.pipe(k,[[x+.4,y,z],[x+.4,y+1.12,z]],.03,5);b.pipe(dark(),[[x-.25,y+1.42,z+.05],[x+1.0,y+1.08,z+.1]],.17,9,.2,true)}}
 // Speakers: two large hangs at the lake, two smaller ones over the riders.
 for(const [x,y,z,yaw,n] of [[-20.6,19.2,-30.2,.16,14],[21.8,19.0,-29.4,-.2,14],[-23.4,18.6,38.2,PI-.5,9],[24.6,18.8,40.1,PI+.42,9]] as const)array(b,x,y,z,yaw,low?round(n/2)*2:n,low)
 haloSteel(b,low);b.hue=undefined
 // The black borders of the stage: cloth from the roof to the floor on both sides, one across the top.
 const c=paint('canvas',0x101317),z=lake.shore+2.4;for(const [x0,x1] of [[-58,-31.6],[31,58]]){const n=low?1:26;for(let i=0;i<n;i++){const a=x0+(x1-x0)*i/n,e=x0+(x1-x0)*(i+1)/n,f=(v:number)=>low?0:.16*sin(v*4.1)+.07*sin(v*9.7);b.leaf(c,[a,0,z+f(a)],[e,0,z+f(e)],[e,frame.low,z+f(e)*.4],[a,frame.low,z+f(a)*.4],[0,1,0])}}
 // The same cloth runs back beside the mountains, so that nobody sees where they end.
 for(const [x,e] of [[-31.6,-33],[31,32.6]])b.leaf(c,[x,0,z],[e,0,lake.sky],[e,frame.low,lake.sky],[x,frame.low,z],[0,0,1])
 truss(b,[-33,22.9,z+.75],[32,22.7,z+.75],.52,.52,low)
 // The score hangs on a truss of its own, on four chains.
 truss(b,[-29.4,19.0,z+.85],[-8.8,19.0,z+.85],.42,.42,low);for(const x of [-27,-20.4,-11.4])hoist(b,x,19.2,z+.85,low);for(const x of [-26.4,-18.6,-11.8])b.pipe(dark(),[[x,18.8,z+.85],[x,18.2,z+.85]],.02,4)
}
// A point of the halo: t once round, k metres outward, h up. It hangs lower towards the lake,
// so that whoever rides in looks into it.
export const haloAt=(t:number,k=0,h=0):P3=>{const s=sin(2*PI*t),c=cos(2*PI*t),nx=s/halo.rx,nz=c/halo.rz,l=sqrt(nx*nx+nz*nz);return [halo.x+halo.rx*s+k*nx/l,halo.y+halo.tilt*c+h,halo.z+halo.rz*c+k*nz/l]}
function haloSteel(b:Body,low:boolean){
 const n=low?36:88,m=alu();for(const k of [-.42,.42])for(const h of [1.35,1.95])b.pipe(m,Array.from({length:n+1},(_,i)=>haloAt(i/n,k,h)),.03,low?3:5)
 for(let i=0;i<n;i++){const s=i%2?1:-1,t=i/n,e=(i+1)/n;for(const k of [-.42,.42])b.pipe(m,[haloAt(t,k,s>0?1.35:1.95),haloAt(e,k,s>0?1.95:1.35)],.016,3);if(!low)b.pipe(m,[haloAt(t,-.42*s,1.35),haloAt(e,.42*s,1.35)],.016,3)
  for(const k of [-.62,.62])for(const h of [-1.03,1.22])b.bar(dark(),haloAt(t,k,h),haloAt(e,k,h),.1,.09,false)}
 for(let i=0;i<9;i++){const p=haloAt((i+.3*lot([i,3,5]))/9,0,1.95);b.pipe(dark(),[p,[p[0]*.97,frame.low,p[2]]],.02,3)}
 if(!low)for(let i=0;i<17;i++){const p=haloAt((i+.4*lot([i,9,1]))/17,0,1.3);head(b,p[0],p[1],p[2],low,.8)}
}
