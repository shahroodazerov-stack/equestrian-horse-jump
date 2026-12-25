// Mares and foals behind the board fences. They are the horse that is ridden,
// posed once by tools/assets/herd.ts. Every pose is a row in one table, and the
// card reads up to four rows for each point, so a neck comes up from the grass
// and a trot runs through its eight pictures without bones and with two calls.
// In Montana a loose band of ranch horses of every colour breaks out of the trees and races the rider along a rail fence.
import * as T from 'three'
import {rand} from '../mesh'
import {noise,type Relief} from '../wild-relief'
import {noiseShader} from '../wild-ground'
import {riverOf} from '../../content/country'
import {wayOf} from './progress'
import type {Moment} from './moments/cue'
import {lineAt} from './paddocks'

type Told={points:number,near:number,far:number,at:number,poses:Record<string,number>,foal:number,stride:number,steps:number,bound:number,leap:number,leapFoal:number}
let told:Told|undefined,near:T.BufferGeometry,far:T.BufferGeometry,table:T.DataTexture,going:Promise<void>|undefined
export const loadMares=()=>going??=(async()=>{
 const [m,blob]=await Promise.all([fetch('./wild/horses.json').then(r=>r.json() as Promise<Told>),fetch('./wild/horses.bin').then(r=>r.arrayBuffer())]),n=m.points,rest=new Int16Array(blob,0,4*n),p=new Float32Array(3*n),hair=new Float32Array(2*n),rows=Object.keys(m.poses).length
 for(let i=0;i<n;i++){for(let k=0;k<3;k++)p[3*i+k]=rest[4*i+k]/8000;hair[2*i]=rest[4*i+3]>>8;hair[2*i+1]=(rest[4*i+3]&255)/255}
 const from=new Int16Array(blob,m.at,4*n*rows),to=new Float32Array(4*n*rows);for(let i=0;i<n*rows;i++){for(let k=0;k<3;k++)to[4*i+k]=from[4*i+k]/8000;to[4*i+3]=from[4*i+3]&65535}
 table=new T.DataTexture(to,n,rows,T.RGBAFormat,T.FloatType);table.needsUpdate=true
 const make=(at:number,count:number,mane:number,tail:number)=>locks(p,hair,new Uint16Array(blob,8*n+2*at,count),mane,tail)
 near=make(0,m.near,44,30);far=make(m.near,m.far,16,12);told=m
})().catch(e=>{going=undefined;throw e})

// Mane and tail of the model are closed shells that follow the skin. Over them lie single locks: strips that end in a
// point, each rooted at one point of the shell. They hang while the horse stands and stream while it runs.
const stations=13,drops=5,rings=8,around=6,cuts=3
function locks(p:Float32Array,hair:Float32Array,index:Uint16Array,mane:number,tail:number){
 const n=p.length/3,q=rand(4711),tailAt=n-rings*around,maneAt=tailAt-stations*drops,many=mane+tail,each=2*cuts+1,all=n+many*each
 const at=new Float32Array(3*all),part=new Float32Array(2*all),pick=new Float32Array(all),lock=new Float32Array(4*all),tri=[...index];at.set(p);part.set(hair);for(let i=0;i<n;i++)pick[i]=i
 for(let i=0;i<many;i++){
  const back=i>=mane,k=back?0:(i+.7*q())/mane*(stations-1),root=back?tailAt+Math.min(rings-1,1+Math.floor((i-mane+q())/tail*(rings-1)))*around+Math.floor(q()*around):maneAt+Math.round(k)*drops+(q()<.62?1:q()<.5?0:2)
  // The forelock and the hair of the withers are shorter than what grows in the middle of the neck.
  const long=back?.30+.34*q():(.24+.20*q())*(.62+.38*Math.sin(Math.PI*Math.min(1,k/(stations-1)*1.1))),seed=q()*.98+(back?1:0),v0=n+i*each
  for(let j=0;j<each;j++){const v=v0+j,u=Math.floor(j/2)/cuts;at.set(p.subarray(3*root,3*root+3),3*v);part.set([7,hair[2*root+1]],2*v);pick[v]=root;lock.set([j===each-1?1:u,j===each-1?0:j%2?1:-1,seed,long],4*v)}
  for(let j=0;j+2<each;j++)tri.push(v0+j,v0+j+1,v0+j+2)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(at,3));g.setAttribute('hair',new T.BufferAttribute(part,2));g.setAttribute('pick',new T.BufferAttribute(pick,1));g.setAttribute('lock',new T.BufferAttribute(lock,4));g.setIndex(new T.BufferAttribute(new Uint16Array(tri),1));return g
}
export type Paddock={x:number,v:number,along:number,lane?:Lane}
const fence=17.5,close=10.6
// The band that gallops beside the rider: metres along the course where it grazes, on which side, how far
// from the ride, and how long it runs. One for each course.
// A band that is not kept behind boards has a path of its own over the land, `long` metres of it.
export type Lane={from:number,side:number,off:number,long:number,path?:Path,rail?:readonly [number,number,number]}
export type Path={long:number,at:(s:number,off:number,out:[number,number,number])=>void}
// Where the band of a course comes out of the trees, joins the ride, leaves it and comes to rest: metres along the
// course and metres from it. lead: how far before the rider they run. rail: from where to where a fence runs between,
// and how far from the ride. All of it was chosen by riding past, and holds for this one course.
const runs:Partial<Record<string,{side:number,lead:number,way:readonly (readonly [number,number])[],rail:readonly [number,number,number]}>>={
 alps:{side:-1,lead:27,way:[[190,56],[250,15.2],[312,15.2],[446,98]],rail:[206,334,11.9]},
 // Yearlings on the outside of the bend, where they stay before his eyes: along the boards for eight seconds, then up the hill.
 bluegrass:{side:1,lead:18,way:[[668,30],[694,10.4],[757,10.4],[781,46]],rail:[640,792,6.6]}
}
function pathOf(r:Relief,side:number,way:readonly (readonly [number,number])[]):Path&{to:(m:number)=>number}{
 const w=wayOf(r),p:[number,number,number]=[0,0,0],X:number[]=[],Y:number[]=[],S=[0],M:number[]=[],[a,b,c,d]=way
 for(let m=a[0];m<=d[0];m+=.5){
  // In a long curve towards him, along with him, and away in another.
  const off=m<b[0]?b[1]+(a[1]-b[1])*(1-ease((m-a[0])/(b[0]-a[0]))):m<c[0]?b[1]:c[1]+(d[1]-c[1])*((m-c[0])/(d[0]-c[0]))**1.55
  w.point(m,off*side,p);X.push(p[0]);Y.push(p[1]);M.push(m);const n=X.length-1;if(n)S.push(S[n-1]+Math.hypot(X[n]-X[n-1],Y[n]-Y[n-1]))
 }
 const n=X.length,long=S[n-1],find=(s:number)=>{let a=0,b=n-1;while(b-a>1){const c=a+b>>1;if(S[c]<=s)a=c;else b=c}return a}
 return {long,to:m=>S[Math.max(0,Math.min(n-1,Math.round((m-a[0])*2)))],at(s,off,out){
  const i=find(s),f=Math.max(0,Math.min(1,(s-S[i])/(S[i+1]-S[i]))),j=Math.max(4,Math.min(n-6,i)),dx=(X[j+4]-X[j-4])*(1-f)+(X[j+5]-X[j-3])*f,dy=(Y[j+4]-Y[j-4])*(1-f)+(Y[j+5]-Y[j-3])*f,l=Math.hypot(dx,dy)||1,over=s-Math.max(0,Math.min(long,s))
  out[0]=X[i]+(X[i+1]-X[i])*f+over*dx/l+dy/l*off;out[1]=Y[i]+(Y[i+1]-Y[i])*f+over*dy/l-dx/l*off;out[2]=Math.atan2(dy,dx)
 }}
}
const lanes=new WeakMap<Relief,Lane|null>()
export function laneOf(r:Relief,keep:readonly {x:number,v:number,r:number}[]):Lane|undefined{
 const known=lanes.get(r);if(known!==undefined)return known??undefined
 const run=runs[r.c.land!];if(run){
  // He is `lead` metres behind them when they come up beside the ride. From there it is counted back to the moment when they start.
  const path=pathOf(r,run.side,run.way),lane:Lane={from:run.way[1][0]-run.lead-path.to(run.way[1][0])-race.start/2,side:run.side,off:run.way[1][1],long:path.long,path,rail:run.rail};lanes.set(r,lane);return lane
 }
 const way=wayOf(r),{f,r:river}=riverOf(r.c)!,whole=way.metres[way.metres.length-1],p:[number,number,number]=[0,0,0],jumps=r.c.g.filter(g=>g.k).map(g=>{let k=0,b=1e9;r.c.route.forEach((o,i)=>{const e=(o[0]-g.p[0])**2+(o[1]-g.p[1])**2;if(e<b){b=e;k=i}});return way.metres[k]})
 let best:Lane|undefined,score=1e9
 for(const long of [118,104,92,74,60]){for(const off of [13.6])for(const side of [-1,1])for(let from=90;from<whole-long-60;from+=4){
  let w=0,ok=true
  for(let m=-14;ok&&m<=long+16;m+=3){
   way.point(from+m,off*side,p);const [x,v]=p
   if(r.near(x,v)<off-1.6||keep.some(o=>Math.hypot(o.x-x,o.v-v)<o.r+2.5)){ok=false;break}
   const [s,t]=f.local(x,v);if(Math.abs(t-river.centre(s))<river.wide(s)+11){ok=false;break}
   // Best on a bank that rises from the ride: over the boards he sees them from the ears to the hooves.
   way.point(from+m,0,p);const up=r.height(x,v)-r.height(p[0],p[1])
   // And ahead of him, not at the edge of what he sees: where the ride bends away from them they come before his eyes.
   way.point(from+m-32,0,p);const a=Math.atan2(v-p[1],x-p[0])-p[2],aside=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));w+=.35*Math.max(0,aside-.30)+.2*Math.max(0,.14-aside)
   w+=.10*Math.hypot(r.height(x+3,v)-r.height(x-3,v),r.height(x,v+3)-r.height(x,v-3))/6+.09*Math.max(0,1.1-up)+.03*Math.max(0,up-3.4)
  }
  if(!ok)continue
  // Not where he has to look at a fence, and neither at once nor at the very end.
  w+=jumps.reduce((n,j)=>n+(j>from-58&&j<from+long+48?1.6:0),0)+1.5*Math.max(0,.10-from/whole)+.8*Math.max(0,from/whole-.62)
  if(w<score){score=w;best={from,side,off,long}}
 }if(best)break}
 lanes.set(r,best??null);return best
}
// What has to stay open for them: the lane itself, and the view from the ride. The boards run between.
export function laneKeep(r:Relief,lane:Lane){const way=wayOf(r),p:[number,number,number]=[0,0,0],out:{x:number,v:number,r:number}[]=[]
 if(lane.path){
  // Nothing may stand in the way of the band, nor between it and his eye while it runs beside him.
  for(let s=-8;s<lane.path.long+4;s+=5){lane.path.at(s,0,p);out.push({x:p[0],v:p[1],r:5.5})}
  const e:[number,number,number]=[0,0,0];for(let u=lane.path.long*.22;u<lane.path.long*.86;u+=6){lane.path.at(u,0,p);way.point(lane.from+race.start/2+u,0,e);const dx=p[0]-e[0],dv=p[1]-e[1],l=Math.hypot(dx,dv);for(let d=12;d<l-5;d+=5)out.push({x:e[0]+dx/l*d,v:e[1]+dv/l*d,r:2.6})}
  return out
 }
 for(let m=-18;m<=lane.long+22;m+=5){way.point(lane.from+m,(lane.off+1.5)*lane.side,p);out.push({x:p[0],v:p[1],r:5.5})}for(let m=-34;m<=lane.long;m+=5){way.point(lane.from+m,7.5*lane.side,p);out.push({x:p[0],v:p[1],r:2.4})}return out}
export const inLane=(lane:Lane|undefined,side:number,m:number)=>!!lane&&side===lane.side&&(lane.rail?m>lane.rail[0]&&m<lane.rail[1]:m>lane.from-34&&m<lane.from+lane.long+30)
// Along the run the fence swings in towards the ride, and out again behind it. Metres from the middle of the ride.
export const boards=(lane:Lane|undefined,side:number,m:number,far=fence)=>lane?.rail?.[2]===6.6?lineAt(side,m):lane?.rail?side===lane.side?far-(far-lane.rail[2])*ease((m-lane.rail[0]+20)/26)*ease((lane.rail[1]+20-m)/26):far:lane&&side===lane.side?fence-(fence-close)*ease((m-lane.from+66)/42)*ease((lane.from+lane.long+62-m)/42):fence
// Where they stand: the band that will run first, then three quiet groups where a fence runs between them and the ride.
export function paddocks(r:Relief,keep:{x:number,v:number,r:number}[]):Paddock[]{
 const {c}=r,{f,r:river,l}=riverOf(c)!,R=c.route,q=rand(51377),out:Paddock[]=[],lane=laneOf(r,keep),way=wayOf(r),p:[number,number,number]=[0,0,0]
 if(lane?.path){
  lane.path.at(0,0,p);if(!keep.some(o=>o.r===5.5))keep.push(...laneKeep(r,lane));out.push({x:p[0],v:p[1],along:p[2],lane})
  // In Kentucky the others stand in the paddocks all along the way, a few metres behind the boards.
  if(c.land==='bluegrass')for(const [m,side,off] of grazing){way.point(m,off*side,p);if(r.near(p[0],p[1])>lineAt(side,m)+4){out.push({x:p[0],v:p[1],along:p[2]});keep.push({x:p[0],v:p[1],r:7})}}
  return out
 }
 if(lane){way.point(lane.from,lane.off*lane.side,p);out.push({x:p[0],v:p[1],along:p[2],lane});if(!keep.some(o=>o.r===5.5))keep.push(...laneKeep(r,lane))}
 for(let h=0;h<(lane?3:4);h++){
  let best:Paddock|undefined,score=1e9
  for(let i=0;i<220;i++){
   const k=4+Math.floor((R.length-9)*(h+.08+.84*q())/(lane?3:4)),side=q()<.5?-1:1,dx=R[k+2][0]-R[k-2][0],dv=R[k+2][1]-R[k-2][1],n=Math.hypot(dx,dv),d=fence+7+9*q(),x=R[k][0]+dv/n*d*side,v=R[k][1]-dx/n*d*side
   if(r.near(x,v)<fence+6.5||keep.some(o=>Math.hypot(o.x-x,o.v-v)<o.r+9)||lane&&Math.abs(way.metres[k]-lane.from-40)<170)continue
   const [s,t]=f.local(x,v);if(Math.abs(t-river.centre(s))<river.wide(s)+15)continue
   let boards=0;for(let j=-9;j<=9;j+=3)boards+=Number(noise((k+j)*.0042+side*9+l.seed,1.7)>.5)
   const a=Math.atan2(dv,dx),slope=Math.hypot(r.height(x+7,v)-r.height(x-7,v),r.height(x,v+7)-r.height(x,v-7))/14
   const w=slope*6+(7-boards)*.12+.3*q();if(w<score){score=w;best={x,v,along:a}}
  }
  if(best){out.push(best);keep.push({x:best.x,v:best.v,r:11})}
 }
 return out
}
// Quiet groups of Kentucky: metres of the course, side, metres from the ride.
export const grazing:readonly (readonly [number,number,number])[]=[[166,-1,14.5],[428,-1,15],[962,1,17],[1096,-1,13],[1452,-1,17.5],[1512,1,14],[1654,1,14.5],[1872,-1,13.5],[2074,1,13.5],[2246,1,14.5],[2336,-1,13],[2712,1,13.5],[2964,-1,13.5]]
// Bay, chestnut, grey and dark brown: coat, then mane and tail, then the legs.
const coats=[[[.150,.056,.022],[.010,.008,.007],[.012,.010,.009]],[[.215,.078,.028],[.225,.092,.036],[.175,.062,.024]],[[.40,.39,.37],[.33,.32,.31],[.15,.147,.145]],[[.040,.022,.014],[.010,.008,.007],[.014,.010,.009]],[[.118,.040,.018],[.011,.009,.008],[.011,.009,.008]],
 // The colours of a ranch: sorrel with a flaxen mane, buckskin, palomino, grulla, a bay paint and a sorrel one.
 [[.250,.088,.028],[.330,.185,.080],[.205,.078,.027]],[[.345,.215,.090],[.013,.011,.010],[.017,.014,.012]],[[.440,.262,.098],[.620,.560,.440],[.400,.250,.110]],[[.158,.139,.120],[.020,.018,.017],[.022,.019,.018]],[[.136,.048,.019],[.012,.010,.009],[.520,.500,.460]],[[.240,.088,.030],[.480,.440,.380],[.520,.500,.460]]] as const
type Role='graze'|'watch'|'lie'
type One={x:number,z:number,turn:number,foal:boolean,role:Role,coat:number,seed:number,size:number,shy:number,herd:number,go?:{m:number,off:number,from:number,away:number,late:number,last:number}}
// Who stands where: metres along the fence and away from it, and which way it faces.
type Stand=readonly [along:number,off:number,turn:number,role:Role,foal:0|1,coat:number]
const cast:readonly (readonly Stand[])[]=[
 [[0,0,.5,'watch',0,0],[1.5,-1.7,.9,'watch',1,0]],
 [[0,0,-2.5,'graze',0,4],[2.9,-1.2,-1.3,'lie',1,4]],
 [[0,0,2.9,'graze',0,0],[5.2,4.2,-.4,'watch',0,2]]
]
// The band: how it grazes, and then its place in the gallop. A foal runs at the flank of its dam, on the side
// of the fence, its nose at her stifle. A chestnut leads, the grey without a foal comes last and wide.
const band:readonly (readonly [...Stand,m:number,off:number,late:number,last:number])[]=[
 [3.5,1.2,2.6,'graze',0,1,6.4,1.5,0,1.35],[5.2,-.7,.7,'watch',1,1,5.6,.05,.6,1.9],
 [-1.5,3.4,-.7,'graze',0,0,2.0,3.7,1.2,.75],[-3.1,1.9,-2.3,'graze',1,0,1.1,2.35,1.6,1.2],
 [-7.4,.6,1.2,'watch',0,3,-2.4,.9,1.9,1.6],[-6.0,-.9,2.2,'graze',1,4,-3.4,-.55,2.4,2.2],
 [-11.5,3.0,-1.9,'graze',0,2,-5.6,3.2,3.1,1.0]
]
// The band of Montana, as it grazes and then as it runs: in front a palomino, the paint nearest to him, a foal at the
// flank of its dam on the side away from the rails, and a sorrel that comes last and wide.
const loose:typeof band=[
 [2.0,-1.5,1.2,'graze',0,7,6.6,-.9,.0,1.2],[4.4,2.6,-.6,'watch',0,0,4.9,1.9,.3,1.9],[-1.2,-2.2,2.4,'graze',0,9,2.6,-1.1,.9,.7],
 [.4,3.0,-2.2,'graze',0,6,1.2,3.1,.8,1.5],[-3.4,1.0,.3,'watch',0,5,-.6,.7,1.3,2.2],[-5.0,-2.6,1.7,'graze',0,8,-2.6,-1.3,1.9,1.1],
 [-6.2,2.2,-.9,'graze',0,3,-3.5,2.4,1.6,1.7],[-8.6,-.4,2.9,'graze',0,10,-5.6,.4,2.6,.8],[-8.0,2.4,.6,'watch',1,6,-4.7,3.8,2.4,2.4],[-11.4,1.2,-1.6,'graze',0,1,-8.2,2.4,3.6,1.4]
]
// Yearlings of Kentucky, bays and chestnuts, one grey. They are taken by surprise with their heads down, then two and two along the boards.
const young:typeof band=[
 [2.4,-1.6,1.1,'watch',0,1,6.2,-.7,.0,1.3],[3.8,2.2,-.7,'graze',0,0,5.3,1.5,.3,2.0],[-.8,-2.0,2.5,'graze',0,3,2.9,-1.0,.8,.8],
 [.6,2.9,-2.1,'graze',0,4,1.9,1.1,.7,1.6],[-3.2,.8,.4,'watch',0,2,-.5,-.6,1.2,2.2],[-4.8,-2.4,1.6,'graze',0,0,-1.4,1.7,1.7,1.1],
 [-6.4,2.0,-.8,'graze',0,1,-4.0,.3,2.0,1.8],[-8.4,-.2,2.8,'graze',0,4,-5.4,2.3,2.6,1.0]
]
const ease=(x:number)=>{const u=Math.min(1,Math.max(0,x));return u*u*(3-2*u)}
// He is this many metres before them when they go. They need this much of his way to come to his pace and this
// much to pull up. In between they run as fast as he rides, and that is what makes it a race.
const race={lead:27,start:17,stop:27}
// How far one has run when he has come u metres since the start, and what share of his pace that is.
const ran=(u:number,long:number):[number,number]=>{
 const {start:a,stop:b}=race,hold=long-(a+b)/2;if(u<=0)return [0,0];if(u<a)return [u*u/(2*a),u/a];if(u<a+hold)return [a/2+u-a,1]
 const w=u-a-hold;return w<b?[a/2+hold+w-w*w/(2*b),1-w/b]:[long,0]
}
// On which hand of the ride a place lies.
const sideOf=(way:ReturnType<typeof wayOf>,x:number,v:number)=>{const p:[number,number,number]=[0,0,0];way.point(way.nearest(x,v),0,p);return (x-p[0])*Math.sin(p[2])-(v-p[1])*Math.cos(p[2])>0?1:-1}
export function mares(root:T.Object3D,r:Relief,places:readonly Paddock[],clock:T.IUniform,low:boolean){
 if(!told||!places.length)return
 const m=told,row=m.poses,q=rand(61),all:One[]=[],Y=new T.Vector3(0,1,0),n_=new T.Vector3(),P=new T.Vector3(),S=new T.Vector3(),Q=new T.Quaternion(),Q2=new T.Quaternion(),M=new T.Matrix4(),way=wayOf(r),spot:[number,number,number]=[0,0,0]
 places.forEach((p,herd)=>{for(const [i,[a,o,turn,role,foal,coat]] of (p.lane?[]:cast[(herd-Number(!!places[0].lane))%cast.length]).entries()){
  if(low&&herd>2&&herd%3)continue
  // Away from the track, whichever side of the way that is.
  const cs=Math.cos(p.along),sn=Math.sin(p.along),out=r.near(p.x-sn*4,p.v+cs*4)>r.near(p.x+sn*4,p.v-cs*4)?1:-1,x=p.x+a*cs-out*o*sn,v=p.v+a*sn+out*o*cs
  if(r.near(x,v)<(r.c.land==='bluegrass'?boards(places[0].lane,sideOf(way,x,v),way.nearest(x,v))+1.8:fence+2.2))continue
  all.push({x,z:-v,turn:p.along+turn*out,foal:!!foal,role,coat,seed:q(),size:foal?.96+.08*q():.95+.07*q(),shy:role==='watch'?46+8*q():role==='lie'?24:15,herd})
 }
 // On Performance the first two mares and their foals run.
 const {lane}=p;if(lane)for(const [a,o,turn,role,foal,coat,m,off,late,last] of lane.path?(r.c.land==='bluegrass'?young:loose).slice(0,low?5:10):band.slice(0,low?4:7)){
  if(lane.path)lane.path.at(a,o*lane.side,spot);else way.point(lane.from+a,(lane.off+o)*lane.side,spot)
  all.push({x:spot[0],z:-spot[1],turn:spot[2]+turn,foal:!!foal,role,coat,seed:q(),size:foal?.96+.08*q():(r.c.land==='bluegrass'&&lane.path?.87:.95)+.07*q(),shy:62+12*q(),herd,go:{m,off,from:a,away:o,late,last}})
 }})
 if(!all.length)return
 const uniforms={clock,rows:{value:table}},posing=`attribute float pick;attribute vec4 lock;attribute vec2 hair;attribute vec4 row_,part_,coat_;uniform highp sampler2D rows;uniform float clock;
  vec3 facing(float w){vec2 e=vec2(floor(w/256.),mod(w,256.))/254.*2.-1.;vec3 n=vec3(e.x,1.-abs(e.x)-abs(e.y),e.y);if(n.y<0.)n.xz=(1.-abs(n.zx))*vec2(n.x<0.?-1.:1.,n.z<0.?-1.:1.);return n;}
  vec3 posed(out vec3 n){vec3 p=vec3(0.);n=vec3(0.);for(int k=0;k<4;k++){float w=part_[k];if(w<.001)continue;vec4 t=texelFetch(rows,ivec2(int(pick+.5),int(row_[k]+.5)),0);p+=w*t.xyz;n+=w*facing(t.w);}n=normalize(n);return p;}\n`
 const at=`{float s_=coat_.y*40.;if(hair.x>6.5)transformed.z+=(1.-coat_.w)*hair.y*hair.y*.19*sin(clock*3.4+s_)*smoothstep(-.1,.6,sin(clock*.55+s_));
  // A lock hangs from its root, or streams with the wind of the gallop: lock is the way along it, its side, luck (one more for the tail) and its length.
  if(lock.w>0.){float u=lock.x,air=coat_.w*coat_.w,luck=fract(lock.z),tail_=step(1.,lock.z),L=lock.w*(1.-.60*coat_.z),beat=clock*(9.5+4.*luck)+luck*29.+s_;
   vec3 hang=vec3(0.,-1.,(luck-.5)*.4*(1.-tail_)),fly=mix(normalize(vec3(-.84,.62-1.05*u,(luck-.5)*.5)),normalize(vec3(-.94,.30-.74*u,(luck-.5)*.40)),tail_);
   transformed+=L*u*mix(hang*mix(.62,.35,tail_),fly,air)+air*u*L*vec3(.06*sin(beat*.7),.26*sin(beat-u*4.2),.24*cos(beat*.83-u*3.4));
   transformed+=lock.y*(1.-u*.85)*mix(.017,.026,tail_)*mix(vec3(1.,0.,0.),vec3(.42,.90,.2*(luck-.5)),air);}}`
 const mat=new T.MeshStandardMaterial({roughness:.58,side:T.DoubleSide});mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms);s.vertexShader=posing+'varying vec3 body_,fell_;varying vec4 kind_;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal;vec3 posed_=posed(objectNormal);').replace('#include <begin_vertex>',`vec3 transformed=posed_;body_=position;fell_=objectNormal;kind_=vec4(coat_.xyz,hair.x);${at}`)
  s.fragmentShader=`varying vec3 body_,fell_;varying vec4 kind_;${noiseShader}
   const vec3 coats[${3*coats.length}]=vec3[${3*coats.length}](${coats.flat().map(c=>`vec3(${c.map(v=>v.toFixed(3)).join()})`).join()});\n`+s.fragmentShader.replace('#include <map_fragment>',`{vec3 at=body_;int k=int(kind_.x+.5)*3;float seed=kind_.y,young=kind_.z;vec3 fur=coats[k],mane=coats[k+1],legs=coats[k+2];
    // A foal is born in a coat that is duller and greyer than its dam's, woolly, with mouse-coloured legs and a brush of a tail.
    fur=mix(fur,mix(vec3(dot(fur,vec3(.35,.5,.15))),fur,.50)*1.12+vec3(.020,.017,.013),young);legs=mix(legs,fur*.92+vec3(.028,.025,.021),young*.85);mane=mix(mane,fur*.55+vec3(.004),young*.7);
    fur*=1.-young*.22*noise(vec2(at.x*26.+at.z*30.,at.y*17.)+seed*7.);
    float grey=step(5.5,float(k))*step(float(k),6.5);fur*=mix(1.,.70+.52*smoothstep(.30,.62,noise(at.xy*8.5+seed*9.)*.6+noise(at.zy*8.5+3.)*.4),grey);
    // Darker along the back, paler at the belly, the flank and the elbow.
    fur*=mix(.80,1.16,smoothstep(1.62,1.05,at.y));fur=mix(fur,fur*1.18+.006,smoothstep(1.02,.86,at.y)*step(.66,at.y));
    fur=mix(fur,legs,smoothstep(.74+.08*noise(at.xy*9.),.46,at.y));
    // Grulla: a dark line along the back. Paints: white that runs over the back and down the legs, with ragged edges, never over the head.
    if(k==24)fur=mix(fur,mane,smoothstep(.040,.018,abs(at.z))*step(1.30,at.y)*.85);
    if(k>=27){float p=noise(at.xy*vec2(1.9,1.5)+seed*31.+at.z*.7)*.60+noise(vec2(at.z,at.y)*2.7+seed*13.+at.x*1.6)*.32+noise(at.xy*11.+at.z*7.)*.08,white=smoothstep(.485,.505,p+.06*smoothstep(1.2,1.6,at.y))*smoothstep(1.02,.90,at.x);fur=mix(fur,vec3(.56,.54,.50),white);mane=mix(mane,vec3(.52,.50,.46),smoothstep(.45,.55,noise(at.xy*1.9+seed*31.)));}
    // Head: a dark muzzle, eyes, and a star or a blaze on most.
    vec2 d=at.xy-vec2(1.17,2.03);float down=dot(d,vec2(.42,-.907)),front=dot(d,vec2(.907,.42)),face=step(1.10,at.x);
    fur=mix(fur,mix(vec3(.035,.028,.026),fur,.25),smoothstep(.46,.60,down)*face);
    float wide=fract(seed*5.3)<.35?0.:.014+.030*fract(seed*17.1),blaze=face*step(-.075,front)*smoothstep(wide+.008,wide,abs(at.z)+.010*noise(at.xy*30.))*smoothstep(.10,.13,down)*smoothstep(.62,fract(seed*3.7)<.5?.24:.56,down);
    fur=mix(fur,vec3(.52,.50,.47),blaze);
    float eye=length(vec3(at.xy-vec2(1.259,1.847),(abs(at.z)-.109)*.7));fur=mix(fur,vec3(.006),smoothstep(.034,.022,eye));
    // White socks, each its own height, and dark hooves.
    float limb=fract(sin(dot(vec2(step(0.,at.x),step(0.,at.z)),vec2(12.9,78.2))+seed*91.)*4375.),sock=step(limb,.42)*step(grey,.5);fur=mix(fur,vec3(.50,.48,.45),sock*smoothstep(.02,-.02,at.y-(.17+.20*limb/.42)-.02*noise(at.xz*40.)));
    fur=mix(fur,mix(vec3(.030,.026,.023),vec3(.19,.15,.11),sock),smoothstep(.078,.066,at.y));
    float strand=noise(vec2(at.x*70.+at.z*90.,at.y*20.));if(kind_.w>6.5)fur=mane*(.62+.70*strand);
    diffuseColor.rgb=fur*(.90+.20*noise(vec2(at.x*50.+at.z*80.,at.y*22.)));}`)
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.8;')
   .replace('#include <aomap_fragment>','{float open_=.42+.58*smoothstep(-.75,.45,fell_.y);reflectedLight.indirectDiffuse*=open_;reflectedLight.indirectSpecular*=open_*.7;}')}
 mat.customProgramCacheKey=()=>'mares'
 const shade=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});shade.onBeforeCompile=s=>{Object.assign(s.uniforms,uniforms);s.vertexShader=posing+s.vertexShader.replace('#include <begin_vertex>',`vec3 lay_;vec3 transformed=posed(lay_);${at}`)};shade.customProgramCacheKey=()=>'mares-shade'
 const mesh=(low?[far]:[near,far]).map((from,k)=>{
  const g=new T.BufferGeometry();g.setAttribute('position',from.attributes.position);g.setAttribute('hair',from.attributes.hair);g.setIndex(from.index)
  g.setAttribute('pick',from.attributes.pick);g.setAttribute('lock',from.attributes.lock);for(const n of ['row_','part_','coat_']){const a=new T.InstancedBufferAttribute(new Float32Array(4*all.length),4);a.setUsage(T.DynamicDrawUsage);g.setAttribute(n,a)}
  const o=new T.InstancedMesh(g,mat,all.length);o.name='Mares and foals';o.castShadow=!low;o.receiveShadow=true;o.frustumCulled=false;o.customDepthMaterial=shade;o.count=0;o.visible=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(o);void k;return o})
 const torn=low||!places[0].lane?undefined:turf(root,all.filter(o=>o.go).length,!!places[0].lane.path&&r.c.land!=='bluegrass')
 const rider=new T.Vector3(1e9,0,0),row4=new T.Vector4(),part4=new T.Vector4()
 // Where along the course he passes each of them.
 const abreast=places.map(p=>p.lane?p.lane.from+(p.lane.path?40:0):way.nearest(p.x,p.v))
 const parts=(list:[string,number][])=>{row4.set(0,0,0,0);part4.set(0,0,0,0);let sum=0;const some=list.filter(l=>l[1]>.001).sort((a,b)=>b[1]-a[1]).slice(0,4);for(const l of some)sum+=l[1];some.forEach(([n,w],k)=>{row4.setComponent(k,row[n]);part4.setComponent(k,w/sum)})}
 const stride=(kin:string,name:string,steps:number,f:number,w:number):[string,number][]=>{const g=((f%1)+1)%1*steps,i=Math.floor(g),u=g-i;return [[kin+name+i%steps,w*(1-u)],[kin+name+(i+1)%steps,w*u]]}
 const race_=places.find(p=>p.lane)?.lane,told_:Moment|undefined=race_&&{name:'horses',from:race_.from-20,to:race_.from+race_.long+90,at:new T.Vector3(),level:0,step(){}}
 return {moment:told_,
  // Everything below follows from where he is and how fast he goes. Nothing is remembered but how far he has come.
  meet(s:Float32Array){way.follow(s);rider.set(s[1],0,-s[2])},
  roam(eye:T.Vector3){
   const count=mesh.map(()=>0),t=clock.value as number;let runs=0,most=0,mx=0,mz=0,my=0;torn?.begin()
   for(const o of all){
    let {x,z,turn}=o,lift=0,pace=0,gone=0
    const kin=o.foal?'foal-':'mare-',sway=ease(.5+1.1*Math.sin(t*(.10+.06*o.seed)+o.seed*40)),past=way.at-abreast[o.herd]
    if(o.go&&places[o.herd].lane){
     const lane=places[o.herd].lane!,g=o.go,u=way.at-(lane.path?lane.from:lane.from-race.lead)-g.late,[run,share]=ran(u,lane.long+g.last*2-2),w=ease(u/34)
     const burst=lane.path?(r.c.land==='bluegrass'?5:28)*ease((u-114)/100):0;gone=run+burst;pace=(share+(lane.path&&u>114&&u<214?.28:0))*way.speed
     // One gains a metre, another loses one. No two keep the same distance all the way.
     // In Montana they draw ahead of him towards the end, or he would lose them behind his shoulder when they swing away.
     const on=g.from+(g.m-g.from)*w+run+burst+(lane.path?1.7:1.1)*w*Math.sin(run*.043+o.seed*40),aside=g.away+(g.off-g.away)*w+.35*w*Math.sin(run*.031+o.seed*17)
     if(lane.path)lane.path.at(on,aside*lane.side,spot);else way.point(lane.from+on,(lane.off+aside)*lane.side,spot)
     x=spot[0];z=-spot[1]
     const ahead=Math.atan2(Math.sin(spot[2]-o.turn),Math.cos(spot[2]-o.turn));turn=o.turn+ahead*ease(run/4.5+u*.03)
     // They pull up, swing round to the fence and look after him.
     const end=u-lane.long-(race.start+race.stop)/2-g.last*2+2,back=ease((end+3)/15);if(back>0)turn+=back*lane.side*(1.15+.9*o.seed)
    }
    if(Math.hypot(x-eye.x,z-eye.z)>(low?170:places[o.herd].lane?.path?150:places.length>8?300:520))continue
    const rx=rider.x-x,rz=rider.z-z,d=Math.hypot(rx,rz),cs=Math.cos(turn),sn=Math.sin(turn)
    // The head comes up as he comes near, and stays up for longer when he has gone by.
    lift=past>0?ease((o.shy*(o.go?2.3:1.35)-d)/(o.go?26:12)):ease((o.shy-d)/9)
    const a=Math.atan2(rx*sn+rz*cs,rx*cs-rz*sn),side=Math.max(-1,Math.min(1,a/.97))*ease((Math.PI-Math.abs(a))/.7)*lift,up=lift
    if(o.role==='lie')parts([['foal-lying',1-up],['foal-lying-up',up]])
    else{
     const west=Math.max(0,-side),east=Math.max(0,side),head=(w:number):[string,number][]=>[[kin+'up',w*(1-west-east)],[kin+'west',w*west],[kin+'east',w*east]]
     if(pace>.25){
      // From a trot into a gallop at five to seven metres a second, and back again before they stand.
      const k=o.size*(o.foal?m.foal:1),fast=ease((pace-4.2)/2.2),trot=ease((pace-.25)/1.3)*(1-fast)
      parts([...stride(kin,'run',m.bound,gone/((o.foal?m.leapFoal:m.leap)*k)+o.seed,fast),...stride(kin,'trot',m.steps,gone/(m.stride*k)+o.seed,trot),...(fast+trot<.999?head(1-fast-trot):[])])
     }else if(up<.5)parts([[kin+'left',(1-2*up)*(1-sway)],[kin+'right',(1-2*up)*sway],[kin+'half',2*up]])
     else parts([[kin+'half',2-2*up],...head(2*up-1)])
    }
    if(o.go&&pace>.5){const w=pace;runs+=w;most=Math.max(most,Math.min(1,pace/9));mx+=x*w;mz+=z*w;my+=r.height(x,-z)*w}
    if(o.go&&torn&&pace>2.5)torn.strike(o.seed,x,z,turn,gone,pace,o.foal?.45:1,(x,z)=>r.height(x,-z))
    const v=-z,y=r.height(x,v),k=o.size,dx=(r.height(x+.9,v)-r.height(x-.9,v))/1.8,dz=(r.height(x,v-.9)-r.height(x,v+.9))/1.8
    Q.setFromAxisAngle(Y,turn).premultiply(Q2.setFromUnitVectors(Y,n_.set(-dx*.85,1,-dz*.85).normalize()));M.compose(P.set(x,y-.015,z),Q,S.set(k,k,k))
    const j=!low&&Math.hypot(x-eye.x,z-eye.z)>(o.go&&places[o.herd].lane?.path?(r.c.land==='bluegrass'?32:39):42)?1:0,g=mesh[j].geometry,i=count[j]++;mesh[j].setMatrixAt(i,M)
    ;(g.attributes.row_ as T.InstancedBufferAttribute).setXYZW(i,row4.x,row4.y,row4.z,row4.w);(g.attributes.part_ as T.InstancedBufferAttribute).setXYZW(i,part4.x,part4.y,part4.z,part4.w);(g.attributes.coat_ as T.InstancedBufferAttribute).setXYZW(i,o.coat,o.seed,Number(o.foal),Math.min(1,pace/4))
   }
   torn?.end();if(told_){told_.level=most;if(runs)told_.at.set(mx/runs,my/runs+.8,mz/runs)}
   mesh.forEach((o,j)=>{o.count=count[j];o.visible=count[j]>0;o.instanceMatrix.needsUpdate=true;for(const n of ['row_','part_','coat_'])o.geometry.attributes[n].needsUpdate=true})
  }}
}
// What their hooves throw: bits of sod that fly back and up, and thin dust that hangs behind them. Where a bit is
// follows from how far the horse has run since that hoof came down, so it is the same in every replay.
function turf(root:T.Object3D,runners:number,dry:boolean){
 const beats=4,bits=7,step=1.7,made=(o:T.InstancedMesh,name:string)=>{o.name=name;o.frustumCulled=false;o.count=0;o.visible=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(o);return o}
 const clods=made(new T.InstancedMesh(new T.TetrahedronGeometry(1,0),new T.MeshLambertMaterial(),runners*beats*bits),'Torn turf')
 const haze=new T.MeshLambertMaterial({color:dry?0xb39d78:0x8c8064,transparent:true,depthWrite:false});haze.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 puff_;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);')
   .replace('#include <project_vertex>','vec4 mvPosition=viewMatrix*(modelMatrix*instanceMatrix)*vec4(0.,0.,0.,1.);float wide_=length(instanceMatrix[0].xyz);puff_=vec3(position.xy*2.,length(instanceMatrix[1].xyz)/wide_);mvPosition.xyz+=vec3(position.xy*vec2(1.5,.85)*wide_,0.);gl_Position=projectionMatrix*mvPosition;')
  s.fragmentShader='varying vec3 puff_;\n'+noiseShader+s.fragmentShader.replace('#include <map_fragment>','{float d=length(puff_.xy),n=noise(puff_.xy*2.3+puff_.z*37.)*.6+noise(puff_.xy*5.1+puff_.z*91.)*.4;diffuseColor.a=smoothstep(1.,.15,d+.55*(n-.5))*max(0.,2.-puff_.z)*.24*opacity;if(diffuseColor.a<.004)discard;}')}
 haze.opacity=dry?1.5:1;haze.customProgramCacheKey=()=>'mares-dust'
 const dust=made(new T.InstancedMesh(new T.PlaneGeometry(1,1),haze,runners*beats),'Dust behind the mares');dust.renderOrder=7
 const M=new T.Matrix4(),P=new T.Vector3(),S=new T.Vector3(),Q=new T.Quaternion(),E=new T.Euler(),tone=new T.Color(),luck=(a:number)=>{const v=Math.sin(a)*43758.5453;return v-Math.floor(v)}
 let n=0,m=0
 return {
  begin(){n=m=0},
  strike(seed:number,x:number,z:number,turn:number,gone:number,pace:number,size:number,ground:(x:number,z:number)=>number){
   const cs=Math.cos(turn),sn=Math.sin(turn)
   for(let j=0,k=Math.floor(gone/step);j<beats&&k>0;j++,k--){
    const past=gone-k*step,t=past/pace,own=seed*91+k*7.31,hx=x-cs*(past+.3),hz=z+sn*(past+.3)
    for(let i=0;i<bits;i++){const a=own+i*3.17,up=(1.5+2.3*luck(a))*Math.min(1,pace/6),back=.4+2.0*luck(a+1),side=(luck(a+2)-.5)*1.7,h=.04+up*t-4.905*t*t;if(h<0)continue
     const px=hx-cs*back*t+sn*side*t,pz=hz+sn*back*t+cs*side*t,s=size*(.012+.030*luck(a+3)**2);Q.setFromEuler(E.set(a+t*11*luck(a),a*2,t*9));M.compose(P.set(px,ground(px,pz)+h,pz),Q,S.set(s*1.5,s*.8,s));clods.setMatrixAt(n,M)
     clods.setColorAt(n++,luck(a+4)<.4?tone.setRGB(.060,.085,.024):tone.setRGB(.082,.056,.034))}
    // It grows and thins out for a second. The third number tells its age: 1 is fresh, 2 is gone.
    const age=Math.min(1,t/1.05);if(age<1&&size>.5){const w=(dry?.7:.55)+(dry?2.3:1.5)*Math.sqrt(age);M.makeScale(w,w*(1+age),w).setPosition(hx,ground(hx,hz)+.16+.34*age,hz);dust.setMatrixAt(m++,M)}
   }},
  end(){clods.count=n;dust.count=m;clods.visible=n>0;dust.visible=m>0;clods.instanceMatrix.needsUpdate=dust.instanceMatrix.needsUpdate=true;if(clods.instanceColor)clods.instanceColor.needsUpdate=true}
 }
}
