// The lie of the land around a cross-country track. Under the hooves it is
// exactly the ground of the simulation. From there it eases into hills, a
// river bed, a lake or dunes. One grid serves drawing, planting and water.
import {wholeOf} from '../content/stretch'
import * as T from 'three'
import {groundAt,stepsAt,suggested,terrain,len,type Course,type P} from '../content/courses'
import {riverOf,tide,inWater,waterAt} from '../content/country'
import {biomes,type Biome} from './wild-lands'
import {cascadeOf} from './nature/cascade'
import {kept} from './nature/apron'
import {ofCourse,ofLand} from './nature/of-land'
import {cutCreeks,raiseBanks} from './nature/rooms'

export const step=2.5,corridor=10.5
const smooth=(a:number,b:number,x:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
export {smooth}
const hash=(i:number,j:number)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296}
export function noise(x:number,y:number){
 const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),a=hash(i,j),b=hash(i+1,j),c=hash(i,j+1)
 return a+(b-a)*u+(c-a)*v+(a-b-c+hash(i+1,j+1))*u*v
}
export const hills=(x:number,y:number)=>noise(x,y)*.52+noise(x*2.13+7.7,y*2.13)*.27+noise(x*4.3,y*4.3+3.1)*.14+noise(x*8.9+1.2,y*8.9)*.07
// The step a waterfall comes down, in ledges. One above, nothing below.
// Metres downstream of the rock wall that the river falls over. The wall bends
// forward on both sides like the seats of a theatre.
export const ledge=(t:number,c0:number,wide:number)=>{const e=Math.abs(t-c0);return 16*smooth(wide+1,wide+42,e)-6*(noise(t*.07,3.3)-.5)*smooth(wide*.7,wide+12,e)}
// How high the rock stands at a distance from the river: low where the water
// comes over, broken towers beside it, down to the meadow at both ends.
export const crest=(e:number,side:number,wide:number,tall:number)=>(1+tall*smooth(wide+2,wide+30,e)*(.25+1.5*hills(e*.026+side*7.7,5.5)))*smooth(118,62,e)
const cliff=(d:number)=>smooth(-1.6,-7,d)
export type Relief={c:Course,b:Biome,x0:number,z0:number,nx:number,nz:number,h:Float32Array,level:Float32Array,route:Float32Array,inside:Uint8Array,
 height:(x:number,v:number)=>number,
 // How much higher the land lies here than the ground that the riding knows. Nought all along the track.
 lift?:(x:number,v:number)=>number,near:(x:number,v:number)=>number,
 // How well a place is looked after for a fence, from 0 to 1: nothing grows wild where it is mown.
 kept:(x:number,v:number)=>number,chart:Uint8Array,cx:number,cz:number,box:T.Vector4,ground:T.DataTexture,map?:T.DataTexture}
const made=new Map<string,Relief>()
export function relief(from:Course):Relief|undefined{
 // A part of a course lies in the landscape of all of it.
 const c=wholeOf(from),id=c.land
 if(!id)return
 const old=made.get(id);if(old&&old.c===c)return old
 const b=biomes[id],{f,r,l}=riverOf(c)!
 let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9
 for(const [x,v] of c.route){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,-v);z1=Math.max(z1,-v)}
 const rim=470;x0=Math.floor((x0-rim)/step)*step;z0=Math.floor((z0-rim)/step)*step
 const nx=Math.ceil((x1+rim-x0)/step/64)*64+1,nz=Math.ceil((z1+rim-z0)/step/64)*64+1,N=nx*nz
 const {h,level,route,inside,rise_,half}=ofCourse('relief',c,[],()=>{
 const route=new Float32Array(N).fill(1e4),inside=new Uint8Array(N)
 // Distance to the track, exact near it and by sweeps farther out.
 const at=(x:number,v:number)=>Math.round((-v-z0)/step)*nx+Math.round((x-x0)/step)
 const reach=Math.ceil(30/step)
 // The pair waits fourteen metres before the start and pulls up after the
 // finish, so the level strip runs on for thirty metres at both ends.
 const last=c.route.length-1,on=(p:P,q:P):P[]=>{const l=len(p,q);return Array.from({length:12},(_,i)=>[p[0]+(p[0]-q[0])*(i+1)*2.5/l,p[1]+(p[1]-q[1])*(i+1)*2.5/l] as P)}
 for(const [x,v] of [...c.route.filter((_,k)=>k%2===0),...suggested(c,true).filter((q,k)=>k%2===0&&q!==c.route[k]),...on(c.route[0],c.route[8]),...on(c.route[last],c.route[last-8])]){
  const ci=Math.round((x-x0)/step),cj=Math.round((-v-z0)/step)
  for(let j=-reach;j<=reach;j++)for(let i=-reach;i<=reach;i++){const n=(cj+j)*nx+ci+i,d=Math.hypot(x0+(ci+i)*step-x,z0+(cj+j)*step+v);if(d<route[n])route[n]=d}
 }
 {const a=step,d=step*Math.SQRT2
  for(let j=1;j<nz-1;j++)for(let i=1;i<nx-1;i++){const n=j*nx+i;route[n]=Math.min(route[n],route[n-1]+a,route[n-nx]+a,route[n-nx-1]+d,route[n-nx+1]+d)}
  for(let j=nz-2;j>0;j--)for(let i=nx-2;i>0;i--){const n=j*nx+i;route[n]=Math.min(route[n],route[n+1]+a,route[n+nx]+a,route[n+nx+1]+d,route[n+nx-1]+d)}
  for(let i=0;i<nx;i++){route[i]=route[nx+i]+a;route[(nz-1)*nx+i]=route[(nz-2)*nx+i]+a}
  for(let j=0;j<nz;j++){route[j*nx]=route[j*nx+1]+a;route[j*nx+nx-1]=route[j*nx+nx-2]+a}}
 // Which side of the loop a point lies on, one row at a time.
 const R=c.route.filter((_,i)=>i%6===0)
 for(let j=0;j<nz;j++){
  const z=z0+j*step,cut:number[]=[]
  for(let i=0,k=R.length-1;i<R.length;k=i++){const za=-R[i][1],zb=-R[k][1];if(za>z!==zb>z)cut.push(R[i][0]+(R[k][0]-R[i][0])*(z-za)/(zb-za))}
  cut.sort((p,q)=>p-q)
  for(let k=0;k+1<cut.length;k+=2)for(let i=Math.max(0,Math.ceil((cut[k]-x0)/step));i<=Math.min(nx-1,Math.floor((cut[k+1]-x0)/step));i++)inside[j*nx+i]=1
 }
 const h=new Float32Array(N),raw_=new Float32Array(N),rise_=new Float32Array(N),level=new Float32Array(N).fill(-60),wane=new Float32Array(N).fill(-60),{near:n0,far:n1,knoll,crag}=b.hills
 // The hills step aside where a great view opens.
 let mx=0,mv=0;for(const [x,v] of R){mx+=x/R.length;mv+=v/R.length}
 const open=(x:number,v:number)=>{if(!b.view)return 1;const [at,half,left]=b.view;let a=Math.abs(Math.atan2(x-mx,v-mv)*180/Math.PI-at)%360;if(a>180)a=360-a;return left+(1-left)*smooth(half*.62,half*1.35,a)}
 const fall=cascadeOf(c)
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const n=j*nx+i,x=x0+i*step,v=-(z0+j*step),raw=terrain(x,v),rise=b.hills.rise*open(x,v),d=route[n],keep=smooth(corridor,corridor+20,d)
  let y=raw
  if(l.strand){
   const q=v-l.strand
   if(q>-42)level[n]=tide
   if(d>corridor){
    const dune=smooth(20,58,-q)*smooth(-16,-70,q)
    let g=raw+dune*knoll*(.25+1.5*Math.pow(1-Math.abs(2*hills(x*.017,v*.024)-1),2.2))
    if(q>4)g=Math.min(raw,tide+.30-.034*(q-4))
    if(!inside[n]&&q<0){const e=smooth(n0,n1,d);g+=e*rise*(.4+1.1*hills(x*.006,v*.006))}
    y=raw+(g-raw)*keep
   }
  }else{
   const [s,t]=f.local(x,v),c0=r.centre(s),wide=r.wide(s),e=Math.min(Math.abs(t-c0),fall?wide+fall.bay(x,v):1e4),fs=b.falls?-f.half-b.falls.back:0,up=b.falls?cliff(s-fs-ledge(t,r.centre(fs),r.wide(fs))):0,L=r.level(s)+up*(b.falls?.rise??0)
   if(e<wide+15)level[n]=up>.02&&up<.98?-60:L
   // A flat bank dries out by and by. For the picture alone the level sinks away here, where it would end along a ruled line.
   else if(e<wide+48&&(up<=.02||up>=.98))wane[n]=L-2.6*smooth(15,48,e-wide)
   if(d>corridor-3){
    let g=raw*.55+1.2+knoll*(hills(x*.011+3,v*.011)-.5)*2*smooth(14,60,d)
    // A step in the valley for the water to fall over.
    if(b.falls)g+=up*(1+.16*(hills(x*.03,v*.03)-.5))*b.falls.rise*crest(e,Math.sign(t-c0),wide,b.falls.tall)
    if(!inside[n]){
     const out=Math.min(d,Math.max(0,e-46)*1.6),k=smooth(n0,n1,out),lump=hills(x*.0043+l.seed,v*.0043)
     g+=rise*k*(.30+1.05*lump)+rise*.35*smooth(n1*.6,n1*1.5,out)
     if(crag)g+=k*rise*.22*crag*(1-Math.abs(2*noise(x*.017,v*.017+9)-1))*(.5+noise(x*.06,v*.06))
    }
    // Banks lie back by the water and grow into the meadow behind.
    const bank=smooth(wide,wide+(inside[n]?52:36),e);g=L+.35+.9*smooth(wide,wide+9,e)*noise(x*.09,v*.09)+(g-L-.35)*bank
    if(e<wide+3.5){const q=e/wide,w=wide>24?2.6:1.5,bed=L-w*(1-Math.pow(Math.min(1,q),2.6))-.02-.22*noise(x*.23,v*.23);g=bed+(g-bed)*smooth(wide-2.4,wide+3.5,e)}
    const tight=e<wide+22?smooth(corridor-3,corridor+7,d):keep
    y=raw+(g-raw)*tight
    // The rock of a fall that stands beside the crossing (nature/cascade.ts). It ends before the ground he rides on.
    const stone=fall?.up(x,v)??0;if(stone>0){y+=stone*smooth(corridor,corridor+6.5,d);if(stone>.4)level[n]=-60}
   }
  }
  h[n]=y;raw_[n]=raw
 }
 // Banks beside a sunken way. Whoever rides up one is carried like on any other hill.
 raiseBanks(c,{x0,z0,nx,nz,step,route,level,h});cutCreeks(c,{x0,z0,nx,nz,step,route,level,h});for(let n=0;n<N;n++)rise_[n]=Math.max(h[n],level[n]-.95)-raw_[n]
 const half=new Uint16Array(2*N)
 // Banks and drops belong to every height that is asked for (nature/ground-steps.ts draws them). The map that grass
 // and water read has a point every two and a half metres: by the water it keeps the bed, or the river would end a metre before the wall.
 const dry=(c.steps??[]).filter(q=>!inWater(c,q.p[0]+3*q.d[0],q.p[1]+3*q.d[1])&&!c.steps!.some(o=>len(o.p,q.p)<30&&inWater(c,o.p[0]+3*o.d[0],o.p[1]+3*o.d[1])))
 for(let n=0;n<N;n++){half[2*n]=T.DataUtils.toHalfFloat(h[n]+(dry.length&&route[n]<24?stepsAt({steps:dry} as Course,x0+n%nx*step,-(z0+Math.floor(n/nx)*step)):0));half[2*n+1]=T.DataUtils.toHalfFloat(Math.max(level[n],wane[n]))}
 return {h,level,route,inside,rise_,half}
 })
 const sample=(a:Float32Array,x:number,v:number)=>{const u=Math.min(nx-1.001,Math.max(0,(x-x0)/step)),w=Math.min(nz-1.001,Math.max(0,(-v-z0)/step)),i=Math.floor(u),j=Math.floor(w),p=u-i,q=w-j,n=j*nx+i;return (a[n]*(1-p)+a[n+1]*p)*(1-q)+(a[n+nx]*(1-p)+a[n+nx+1]*p)*q}
 const ground=new T.DataTexture(half,nx,nz,T.RGFormat,T.HalfFloatType);ground.minFilter=ground.magFilter=T.LinearFilter;ground.needsUpdate=true
 const cx=Math.ceil((nx-1)*step/2),cz=Math.ceil((nz-1)*step/2)
 // Texel centres of the height map lie on the grid points.
 const out:Relief={c,b,x0,z0,nx,nz,h,level,route,inside,height:(x,v)=>sample(h,x,v)+(c.steps?stepsAt(c,x,v):0),lift:(x,v)=>sample(rise_,x,v),near:(x,v)=>sample(route,x,v),kept:(x,v)=>kept(c,x,v),chart:new Uint8Array(cx*cz*4),cx,cz,box:new T.Vector4(x0,z0,(nx-1)*step,(nz-1)*step),ground}
 while(made.size>1){const k=made.keys().next().value!,g=made.get(k)!;g.ground.dispose();g.map?.dispose();made.delete(k)}
 made.set(id,out);return out
}
// Height under anything that stands beside a track.
export const heightOn=(c:Course,x:number,v:number)=>c.land?relief(c)!.height(x,v):groundAt(c,x,v)
// The riding knows the soft waves of the ground and the banks, but not the hills, dunes and rivers beyond the
// track. Whoever leaves the track is carried over them in the picture: through water he wades up to the belly.
export const liftOn=(c:Course|undefined,x:number,v:number)=>c?.land?relief(c)?.lift?.(x,v)??0:0
export const standOn=(c:Course,x:number,v:number)=>groundAt(c,x,v)+liftOn(c,x,v)
// Metres of water where he stands.
export const deepOn=(c:Course,x:number,v:number)=>inWater(c,x,v)?Math.max(0,waterAt(c,x,v)!-standOn(c,x,v)):0
export function carried(c:Course,s:Float32Array){
 const up=liftOn(c,s[1],s[2]);if(!up)return s
 const out=s.slice();out[33]+=up;return out
}
export {inWater}

// Four numbers for every two metres: the way to the track, how deep the
// wood is, how much sun gets through and how tall the trees stand.
export function survey(r:Relief,trees:readonly {x:number,z:number,w:number,h:number,low?:boolean}[],sun:T.Vector3){
 const {chart,cx,cz,x0,z0}=r
 const [told,deep]=ofLand('shade of the woods',r,[Float32Array.from({length:4*trees.length},(_,i)=>{const t=trees[i>>2];return [t.x,t.z,t.w,t.h][i&3]}),sun.toArray()],()=>{
 const chart=new Uint8Array(4*cx*cz),wood=new Float32Array(cx*cz),shade=new Float32Array(cx*cz),tall=new Float32Array(cx*cz),k=-1/Math.max(.12,sun.y)
 const stamp=(a:Float32Array,x:number,z:number,w:number,y:number,add:boolean)=>{
  const ci=(x-x0)/2,cj=(z-z0)/2,R=Math.ceil(w/2)
  for(let j=Math.max(0,Math.floor(cj)-R);j<=Math.min(cz-1,Math.ceil(cj)+R);j++)for(let i=Math.max(0,Math.floor(ci)-R);i<=Math.min(cx-1,Math.ceil(ci)+R);i++){
   const d=1-Math.hypot(i-ci,j-cj)*2/w;if(d<=0)continue
   const n=j*cx+i;if(add)a[n]+=Math.min(1,d*1.8)*y;else a[n]=Math.max(a[n],y*Math.sqrt(Math.min(1,d*1.6)))
  }
 }
 for(const t of trees){
  stamp(wood,t.x,t.z,t.w*1.5+1,.62,true);stamp(tall,t.x,t.z,t.w+1,t.h,false)
  const n=Math.max(1,Math.min(7,Math.round(t.h*Math.hypot(sun.x,sun.z)/Math.max(.12,sun.y)/(t.w+.5))))
  for(let i=0;i<=n;i++){const y=t.h*(.25+.65*i/n);stamp(shade,t.x+sun.x*k*y,t.z+sun.z*k*y,t.w*.95,.55,true)}
 }
 const deep=new Uint8Array(cx*cz)
 for(let j=0;j<cz;j++)for(let i=0;i<cx;i++){
  const n=j*cx+i,x=x0+2*i,v=-(z0+2*j)
  chart[4*n]=Math.min(255,r.near(x,v)*255/16);deep[n]=255*(1-Math.exp(-wood[n]));
  chart[4*n+1]=deep[n];chart[4*n+2]=255*Math.exp(-1.7*shade[n]);chart[4*n+3]=Math.min(255,tall[n]*255/40)
 }
 return [chart,deep]
 })
 chart.set(told)
 const t=new T.DataTexture(chart,cx,cz,T.RGBAFormat);t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true
 r.map?.dispose();r.map=t;return {map:t,wood:(x:number,v:number)=>{const i=Math.round((x-x0)/2),j=Math.round((-v-z0)/2);return i<0||j<0||i>=cx||j>=cz?0:deep[j*cx+i]/255}}
}
