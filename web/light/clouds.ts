// Shadows of clouds that drift over ring, stands and hills. They take away
// sun and never the light of the sky, so shade inside them stays as it is.
//
// Every lit material asks in the shared light chunk (web/sun-shadow.ts), without
// a texture and without a uniform of its own: where the clouds are travels in
// the colour of the distant shadow light, which gives no light itself. Red is
// the way they have gone along x and blue along z, in sixteenths of a metre.
// The fraction of red is how much of the sky they cover, the fraction of blue how
// much sun they take. Green is below zero: minus one over their size. A light
// that is black throughout means no clouds at all.
import type * as T from 'three'
import type {Course} from '../../content/courses'
import {plateFor} from '../photo-sky'
import {conditionsOf} from './conditions'
import {spotFor} from './places'
import {closed,skyKind} from './skies'

export type Clouds={
 cover:number                      // share of the ground in shade, about: .35 is a fair summer sky
 depth:number                      // how much of the sun they take, 0 to under 1
 size:number                       // metres, a sixth of the way from one cloud to the next
 drift:[number,number]             // metres a second along x and z
 from:[number,number]              // where they are when the ride starts
}
const fine=16,wrap=16384
// Wide shapes with soft edges: the sun is half a degree across, so what hangs a
// kilometre up has an edge of ten metres and a little more where the cloud itself is thin.
// JavaScript and shader say the same.
const edge=[.90,1.10] as const
export const cloudShader=`
 float cloudShade(vec3 kind,vec3 at){
  // Below minus one it is a field of sun or, below minus eight, the place of a follow spot, see web/sun-shadow.ts.
  if(kind.g>=0.||kind.g<-1.)return 1.;
  vec2 part=fract(kind.rb),p=(floor(kind.rb)*${1/fine}-at.xz)*kind.g;
  p+=vec2(.42*sin(p.y*1.31+.7)+.16*sin(p.y*3.1+p.x*1.2),.38*sin(p.x*1.13+2.1)+.15*sin(p.x*2.9-p.y*1.4));
  float n=.5+.28*sin(p.x+.4*p.y)*cos(p.y*.93)+.22*sin(p.x*.47-p.y*.71+1.9)+.07*sin(p.x*2.3+p.y*1.7)*sin(p.y*2.6-p.x*1.1);
  return 1.-part.y*smoothstep(${edge[0]}-part.x,${edge[1]}-part.x,n);
 }
`
const {sin,cos,floor,min,max,abs}=Math
export function cloudShade(k:Clouds,seconds:number,x:number,z:number){
 let u=(x-k.from[0]-k.drift[0]*seconds)/k.size,v=(z-k.from[1]-k.drift[1]*seconds)/k.size
 ;[u,v]=[u+.42*sin(v*1.31+.7)+.16*sin(v*3.1+u*1.2),v+.38*sin(u*1.13+2.1)+.15*sin(u*2.9-v*1.4)]
 const n=.5+.28*sin(u+.4*v)*cos(v*.93)+.22*sin(u*.47-v*.71+1.9)+.07*sin(u*2.3+v*1.7)*sin(v*2.6-u*1.1)
 const t=min(1,max(0,(n-edge[0]+k.cover)/(edge[1]-edge[0])))
 return 1-k.depth*t*t*(3-2*t)
}
// Where the clouds hang when he rides in is not left to chance: of so many throws the one is
// taken that shows most. He starts in the sun, a part of the ring and of its stands lies in
// the shade and the other in the light, before he is out it has changed sides, and he is
// either in it or out of it and seldom on the edge.
const throws=48,across=[-42,-21,0,21,42],along=[-58,-29,0,29,58]
type Way=readonly (readonly [number,number,number])[]
// Every five seconds of a round at a canter: seconds, x and z.
export function wayOf(c:Pick<Course,'route'|'spawn'>):Way{
 const out:[number,number,number][]=[[0,c.spawn[0],-c.spawn[1]]];let gone=0,next=30,[x,v]=c.spawn
 for(const [u,w] of c.route){
  const l=Math.hypot(u-x,w-v)
  while(l>0&&gone+l>=next&&out.length<17){const k=(next-gone)/l;out.push([next/6,x+(u-x)*k,-(v+(w-v)*k)]);next+=30}
  gone+=l;x=u;v=w
 }
 return out
}
export function shows(k:Clouds,way:Way){
 const lit=(t:number,x:number,z:number)=>(cloudShade(k,t,x,z)-1+k.depth)/k.depth
 let sum=0,was=0
 for(let t=0;t<=80;t+=10){
  let all=0,left=0
  for(const x of across)for(const z of along){const v=lit(t,x,z);all+=v;left+=v*x/21}
  all/=25;left/=30
  sum+=1-abs(all-.58)*3+1.4*min(.55,abs(left))
  if(t)sum+=.5*min(.6,abs(left-was));was=left
 }
 // The first ten seconds are sunny, and later the edge is soon past.
 for(const [t,x,z] of way){const v=lit(t,x,z);sum-=t<=10?5*(1-v):2.4*v*(1-v)}
 return sum
}
// Tell every material where the clouds are now. From the time alone, so that a
// seek in a replay finds them where they were.
export function placeClouds(light:T.DirectionalLight,k:Clouds,seconds:number){
 // Whole numbers of a sixteenth keep the fractions exact in 32 bits.
 const pack=(way:number,share:number)=>floor((way%wrap)*fine)+min(.98,max(.02,share))
 light.intensity=1
 light.color.setRGB(pack(k.from[0]+k.drift[0]*seconds,k.cover),-1/k.size,pack(k.from[1]+k.drift[1]*seconds,k.depth))
}
// What the photographed sky shows: how much of it is cloud, and how thick.
//             cover depth
const skies:Record<number,[number,number]>={
 0:[.34,.70],1:[.40,.72],14:[.36,.70]
}
// After a shower the sun comes through in pieces.
const torn:[number,number]=[.42,.74]
const fair:[number,number]=[.36,.70]
const hung=new Map<string,[number,number]>()
const chance=(c:Course)=>{const w=conditionsOf(c),id=c.circuit?.site??0;return (k:number)=>{const v=sin((w.seed%9973+17*id+(c.land?.length??0)*3.7+1)*k)*4373.13;return v-floor(v)}}
// Up there it blows harder than in the ring, and never not at all. Metres a second along x and z.
export function windAloft(c:Course):[number,number]{
 const w=conditionsOf(c),speed=(spotFor(c)?.blow??3.4)+1.1*w.wind[0],heading=w.wind[0]?w.wind[1]:6.2832*chance(c)(12.98)
 return [speed*sin(heading),-speed*cos(heading)]
}
export function cloudsOf(c:Course):Clouds|undefined{
 const kind=skyKind(c)
 if(c.night||c.circuit?.hour==='evening'||c.mode===1||closed(kind))return
 const w=conditionsOf(c),id=c.circuit?.site??0,spot=spotFor(c),own=spot?.clouds
 if(own===false&&w.cloud<.25)return
 const [some,depth,wide=c.mode===2?62:34]=(kind?torn:own||(skies[plateFor(c)]??fair)) as [number,number,number?],cover=max(some,.1+.7*w.cloud)
 const r=chance(c)
 const k:Clouds={cover,depth,size:wide,drift:windAloft(c),from:[8192+700*r(78.23),8192+700*r(37.72)]}
 // A landscape is too wide to choose, the lens sees another part of it every minute.
 if(c.mode===2)return k
 const key=[id,c.id,w.seed,cover,depth,...k.drift].join()
 let best=hung.get(key)
 if(!best){
  let most=-1e9;const way=wayOf(c)
  for(let i=0;i<throws;i++){const from:[number,number]=[8192+700*r(78.23+i*1.37),8192+700*r(37.72+i*2.11)],s=shows({...k,from},way);if(s>most){most=s;best=from}}
  hung.set(key,best!)
 }
 return {...k,from:best!}
}
