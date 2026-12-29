// The fall again, from the moment he has left the saddle, with a body that weighs something. How
// he leaves the saddle and what he tries to do with arms, back and legs is what ride-fall.ts has drawn: that is
// what his muscles want. Where he lands, what gives way, how he rolls and how he comes to lie is worked out by
// engine/fall/person.h, step by step from the tick on which he let go, and kept. So the same tick always shows the same.
//
// He protects himself while he falls, a hard blow leaves him slack, he lies for a moment, and then
// he sits up where he happens to lie, whichever way he looks.
import {Quaternion,Vector3} from 'three'
import {clip,mix} from '../mesh'
import {Bend,heavy,Part,parts,size,type Heavy,type Obstacle} from '../engine/person'
import type {Crash,Struck} from '../ride/crash'
import {barsOf,type Mount,type Sits} from './ride-fall-horse'
import {bent,fallenAt,framed,spineOf,still,ticks,type Body,type Frame,type Plan} from './ride-fall'
// Newton metres that help him over in the roll, and up from the ground.
const ROLL=80,LIFT=260,HARDER=1.5
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)},V=(x=0,y=0,z=0)=>new Vector3(x,y,z),about=(a:Vector3,by:number)=>new Quaternion().setFromAxisAngle(a,by)
const X=V(1),Y=V(0,1),Z=V(0,0,1),TICK=1/120,HAND=about(Z,Math.PI/2),DNAH=about(Z,-Math.PI/2)
// Rides of this version and later fall by weight. Older ones look as they did.
export const weighsFrom=34
// So far at most from the way he was thrown does he sit up, or he would not see the horse any more.
const FAR=.8
const PUSH=.25,SETTLES=.4,BENDS=.3
export const leaves=.25 // seconds: from here on he is on his own
const each=7*parts,loin=.225,middle=.36,skull=.10
type Pose={p:Vector3,q:Quaternion}[]
// A limb hangs along its own y, and x is where a knee points or an elbow does not.
const along=(near:Vector3,far:Vector3,front:Vector3)=>{const y=V().subVectors(near,far).normalize(),z=V().crossVectors(front,y).normalize();return framed(V().crossVectors(y,z),y,z)}
const headOf=(nape:Vector3,own:Quaternion)=>V(0,skull,0).applyQuaternion(own).add(nape)
// The hand of the drawing points along its x, a piece hangs along its y.
const toPiece=(q:Quaternion)=>q.clone().multiply(HAND),toHand=(q:Quaternion)=>q.clone().multiply(DNAH)
// The pieces as they are in a drawn body.
export function partsOf(b:Frame,d:Body):Pose{
 const ribs=d.turn.clone().multiply(d.chest),out:Pose=[];const put=(i:number,p:Vector3,q:Quaternion)=>{out[i]={p,q}}
 put(Part.pelvis,d.hip.clone(),d.turn.clone())
 const back=V(0,loin,0).applyQuaternion(d.turn).add(d.hip);put(Part.chest,V(0,middle-loin,0).applyQuaternion(ribs).add(back),ribs)
 const nape=V(b.nape.x,b.nape.y-loin,b.nape.z).applyQuaternion(ribs).add(back);put(Part.head,headOf(nape,d.face),d.face.clone())
 for(const j of [0,1]){
  const e=V().lerpVectors(d.shoulders[j],d.wrists[j],.5).sub(d.elbows[j]).normalize(),k=V().lerpVectors(d.hips[j],d.ankles[j],.5).sub(d.knees[j]).multiplyScalar(-1).normalize()
  put(Part.arm[j],V().lerpVectors(d.shoulders[j],d.elbows[j],.5),along(d.shoulders[j],d.elbows[j],e));put(Part.fore[j],V().lerpVectors(d.elbows[j],d.wrists[j],.5),along(d.elbows[j],d.wrists[j],e))
  put(Part.thigh[j],V().lerpVectors(d.hips[j],d.knees[j],.5),along(d.hips[j],d.knees[j],k));put(Part.shin[j],V().lerpVectors(d.knees[j],d.ankles[j],.5),along(d.knees[j],d.ankles[j],k))
  const palm_=toPiece(d.hands[j]);put(Part.hand[j],V(0,-.085,0).applyQuaternion(palm_).add(d.wrists[j]),palm_);put(Part.foot[j],V(.055,-.045,0).applyQuaternion(d.feet[j]).add(d.ankles[j]),d.feet[j].clone())
 }
 return out
}
// His horse as he passes it, on its own axes: barrel, neck, and the legs while it stands. In the canter they are
// somewhere else at every moment, and he lands beside them.
const HORSE:readonly (readonly [readonly number[],readonly number[],number])[]=[[[-.50,1.22,0],[.42,1.20,0],.27],[[.52,1.38,0],[1.02,1.86,0],.12],
 ...[-1,1].flatMap(o=>[[[.47,0,.13*o],[.46,1,.13*o],.055],[[-.66,0,.13*o],[-.58,1,.15*o],.055]] as const)]
const between=(a:Quaternion,b:Quaternion)=>a.clone().invert().multiply(b)
export const heavyOf=(b:Frame)=>heavy({...b,weight:72*((b.thigh+b.shin)/.87)**2})
// first: he is known from the first tick on, and not only from `leaves`.
export type Fallen={first:boolean,at(t:number,horse:Vector3):Body,blows:Float32Array[]}
// falls: from the first tick on he is on his own, because his horse goes down with him, or because he had his own weight before. Without a horse there it is on its feet.
// `ground` is the height at a place of the world. `soft`: 1 sand, 0 a road. The horse goes on at `speed` and `towards` where it went.
export function fallsBy(he:Heavy,b:Frame,plan:Plan,ground:(x:number,z:number)=>number,soft=1,speed=0,towards=0,crash?:Crash,falls?:{horse?:Mount,sits:Sits}):Fallen{
 const {yaw,origin}=plan,world=about(Y,yaw),level:Plan={...plan,yaw:0,origin:V()},none=still()
 const place=(v:Vector3)=>v.clone().applyQuaternion(world).add(origin),high=(x:number,z:number)=>{const p=place(V(x,0,z));return ground(p.x,p.z)-origin.y}
 // In the saddle his shoulders are drawn up a little. The body has them where they grow, and the whole arm with them, and the picture lets that go bit by bit.
 const shrug=falls?.sits.body.shoulders.map((p,j)=>{const {hip,turn,chest}=falls.sits.body;return p.clone().sub(V(b.shoulder.x,b.shoulder.y,b.shoulder.z*(j?1:-1)).applyMatrix4(spineOf(chest).thoracic).applyQuaternion(turn).add(hip)).applyQuaternion(turn.clone().multiply(chest).invert())})
 let low:Vector3|undefined,sat:Pose|undefined,mount:Obstacle[]=[],met:Struck[]=[]
 const own_=world.clone().invert(),kept:Float32Array[]=[],blows:Float32Array[]=[]
 const first=falls?0:Math.round(leaves/TICK),level_=(p:Vector3)=>p.clone().sub(origin).applyQuaternion(own_)
 const seated=({body,goes,turns,own}:Sits)=>{
  const ribs=body.turn.clone().multiply(body.chest),down=(l:readonly Vector3[])=>l.map((p,j)=>p.clone().sub(shrug![j].clone().applyQuaternion(ribs)))
  const all=partsOf(b,{...body,shoulders:down(body.shoulders),elbows:down(body.elbows),wrists:down(body.wrists)});return [all.map(({p,q})=>({p:level_(p),q:own_.clone().multiply(q)})),all.map(({p,q},i)=>own?{p:level_(own[i].goes.clone().multiplyScalar(TICK).add(p)),q:own_.clone().multiply(about(own[i].turns.clone().normalize(),own[i].turns.length()*TICK)).multiply(q)}:{p:level_(goes(p)),q:own_.clone().multiply(turns).multiply(q)})]
 }
 const drawn=(t:number)=>fallenAt(b,level,t,none,X,()=>0,1),q_=new Quaternion()
 {
  const [now,next]=falls?seated(falls.sits):[partsOf(b,drawn(leaves)),partsOf(b,drawn(leaves+TICK))]
  if(falls)sat=now
  now.forEach(({p,q},i)=>{
   const v=V().subVectors(next[i].p,p).divideScalar(TICK),d=next[i].q.clone().multiply(q.clone().invert()),s=(d.w<0?-2:2)/TICK
   he.part.set([p.x,p.y,p.z,q.x,q.y,q.z,q.w,v.x,v.y,v.z,d.x*s,d.y*s,d.z*s],i*size)
  });he.begin()
  // Where the horse goes, on the axes of the fall.
  const own=about(Y,towards-yaw),gone=speed*first*TICK,of=(p:readonly number[])=>V(p[0]+gone,p[1],p[2]).applyQuaternion(own).toArray(),goes=V(speed).applyQuaternion(own).toArray()
  crash?.begin(first,tick=>{const n=Math.min(tick-crash.tick,ticks-1)-first;while(kept.length<=n)step()});mount=HORSE.slice(0,speed<1?6:2).map(([a,c,r])=>({from:of(a),to:of(c),r,goes}));he.bars(mount)
 }
 he.grips([])
 // What takes him off. From a horse that slides away he pushes himself. From one on its feet he goes the way he is drawn, but from where he is and
 // with what he has: he gets the difference bit by bit, and what his weight takes from him meanwhile.
 const shove=falls?.sits.push?.clone().applyQuaternion(own_)??(falls&&!falls.horse?partsOf(b,drawn(leaves+TICK))[0].p.sub(partsOf(b,drawn(leaves))[0].p).divideScalar(TICK).sub(V(...he.part.subarray(7,10) as unknown as [number,number,number])).add(V(0,9.81*PUSH)):undefined)
 const keep=()=>{const k=new Float32Array(each);for(let i=0;i<parts;i++)k.set(he.part.subarray(i*size,i*size+7),7*i);kept.push(k)}
 keep()
 const turnOf=(k:Float32Array,i:number)=>new Quaternion(k[7*i+3],k[7*i+4],k[7*i+5],k[7*i+6])
 // Which way he will sit: as he lies when he begins to get up.
 const sits=new Quaternion();let fixed=false
 const step=()=>{
  const n=first+kept.length,t=n*TICK,stage=plan.stage(Math.min(t,3.35)),want=partsOf(b,drawn(t)),k=kept[kept.length-1],x=k[0],z=k[2],e=.15
  const h=high(x,z),nx=(high(x-e,z)-high(x+e,z))/(2*e),nz=(high(x,z-e)-high(x,z+e))/(2*e),l=Math.hypot(nx,1,nz)
  he.on([x,h,z],[nx/l,1/l,nz/l],.75+.9*soft*smooth((stage-2)/.6),soft)
  // In the air and in the roll he is tense, on the ground he lets go, and then he gathers himself.
  const lies=smooth((stage-1.9)/.3)*(1-smooth((stage-2.7)/.4)),tone=(1-.85*lies)*(sat?mix(.35,1,smooth((t-.30)/.25)):1)
  // As long as the horse is still under him he sits, and his hands stay where the reins were.
  if(sat){const on=smooth((t-.28)/.22);if(on<1)sat.forEach(({q},i)=>{const arm=i>2&&i<7||i===11||i===12,root=arm?Part.chest:Part.pelvis,was=sat![root].q;if(i!==root)want[i].q.copy(want[root].q.clone().multiply(between(was,q)).slerp(want[i].q,on))})}
  const joint=(i:number,a:number,c:number,by=1)=>he.want(i,between(want[a].q,want[c].q),tone*by)
  joint(Bend.back,Part.pelvis,Part.chest);joint(Bend.neck,Part.chest,Part.head)
  for(const j of [0,1]){joint(Bend.shoulder[j],Part.chest,Part.arm[j]);joint(Bend.elbow[j],Part.arm[j],Part.fore[j]);joint(Bend.hip[j],Part.pelvis,Part.thigh[j]);joint(Bend.knee[j],Part.thigh[j],Part.shin[j]);joint(Bend.wrist[j],Part.fore[j],Part.hand[j]);joint(Bend.ankle[j],Part.shin[j],Part.foot[j])}
  // He has learnt how to fall: he turns over with it instead of stopping on his face. Then he turns to where
  // he can get up from, and pushes himself up. Both are more than these joints could do, so he is helped.
  // Where he is caught on his face with an arm under him, he works harder to get over it. Not against a horse that lies there too.
  const late=falls&&!falls.horse&&stage>1?turnOf(k,Part.chest).angleTo(q_.multiplyQuaternions(sits,want[Part.chest].q)):0,down=smooth((stage-1.75)/.35),up=smooth((stage-2.35)/.6),most=ROLL*(1+HARDER*smooth((late-.5)/.6))*(1-down)*(sat?smooth((t-.18)/.25):1)+LIFT*up
  // On the ground he has a direction of his own: only how he lies counts, not where to.
  if(stage>1){
   const own=turnOf(k,Part.chest),d=own.multiply(want[Part.chest].q.clone().invert());q_.set(0,d.y,0,d.w)
   if(!fixed){if(q_.length()>.05){q_.normalize();sits.slerp(q_,.06);const a=2*Math.atan2(sits.y,sits.w);sits.setFromAxisAngle(Y,clip(Math.atan2(Math.sin(a),Math.cos(a)),-FAR,FAR))}if(stage>2.6)fixed=true}
  }
  he.help(0,q_.multiplyQuaternions(sits,want[Part.pelvis].q),most);he.help(1,q_.multiplyQuaternions(sits,want[Part.chest].q),most)
  // He pushes himself off a horse that slides away under him, and that takes a quarter of a second.
  if(shove&&t<PUSH){const v=shove.clone().multiplyScalar(TICK/PUSH);for(let i=0;i<parts;i++){const o=he.part.subarray(i*size+7);o[0]+=v.x;o[1]+=v.y;o[2]+=v.z}he.begin()}
  he.brace(450*up);if(falls?.horse){mount=barsOf(falls.horse,n-1,level_)??mount.map(o=>({...o,goes:[0,0,0],spins:[0,0,0]}));if(!crash)he.bars(mount)}
  if(crash)meets(crash,V(k[0],k[1],k[2]));he.step();if(crash)leaves_(crash);keep();blows.push(he.blow.slice())
 }
 // The fence he falls into, see ride/crash.ts. He and it are on their own axes, so what is in his way comes over before the step and
 // what he pushed goes back after it. His horse goes on by itself.
 const meets=(c:Crash,hip:Vector3)=>{
  const ago=(kept.length-1)*TICK,to=(p:readonly number[],free=false)=>{const v=V(...p as [number,number,number]);if(!free)v.sub(origin);return v.applyQuaternion(own_).toArray()}
  met=c.around(c.tick+first+kept.length-1,place(hip))
  he.bars([...falls?.horse?mount:mount.map(o=>({...o,from:o.from.map((x,i)=>x+o.goes[i]*ago),to:o.to.map((x,i)=>x+o.goes[i]*ago)})),
   ...met.map(o=>({...o,from:to(o.from),to:to(o.to),goes:to(o.goes,true),spins:to(o.spins!,true),turn:new Quaternion(...o.turn as [number,number,number,number]).premultiply(own_).toArray()}))])
 }
 const leaves_=(c:Crash)=>met.forEach((o,i)=>{const g=he.gave(mount.length+i);if(g)c.gives(o,V(...g.push as unknown as [number,number,number]).applyQuaternion(world),place(V(...g.where as unknown as [number,number,number])))})
 const last=ticks-1
 return {first:!!falls,blows,at(t,horse){
  const f=clip(t/TICK,first,last)-first,i=Math.floor(f),u=f-i;while(kept.length<=(u?i+1:i))step()
  const a=kept[i],c=kept[u?i+1:i],P=(n:number)=>V(mix(a[7*n],c[7*n],u),mix(a[7*n+1],c[7*n+1],u),mix(a[7*n+2],c[7*n+2],u)),Q=(n:number)=>turnOf(a,n).slerp(turnOf(c,n),u)
  const stage=plan.stage(Math.min(t,3.35)),hip=place(P(0)),turn=world.clone().multiply(Q(0)),ribs=world.clone().multiply(Q(1)),chest=between(turn,ribs),face=world.clone().multiply(Q(2))
  const {thoracic}=spineOf(chest),on=(v:Vector3)=>v.clone().applyMatrix4(thoracic).applyQuaternion(turn).add(hip),nape=on(b.nape)
  // ---- At the end he looks for the horse.
  const seek=smooth((stage-3.05)/.75)*smooth((V(0,1).applyQuaternion(ribs).y-.25)/.45)
  if(seek){
   const to=V().subVectors(horse,nape).setY(0).normalize(),own=V(1).applyQuaternion(ribs).setY(0).normalize(),w=Math.atan2(own.z*to.x-own.x*to.z,own.dot(to)),most=1.32
   face.slerp(about(Y,Math.atan2(-own.z,own.x)+most*Math.tanh(w/most)*(1-smooth((Math.abs(w)-2.5)/.6))).multiply(about(Z,.05)),seek)
  }
  const head=b.face.clone().sub(b.nape).applyQuaternion(ribs.clone().slerp(face,.5)).add(nape)
  // In the saddle his head was somewhat lower between the shoulders. From there it comes to where it is while he falls.
  if(falls){
   low??=(({hip,turn,chest,face,head})=>{const ribs=turn.clone().multiply(chest),nape=b.nape.clone().applyMatrix4(spineOf(chest).thoracic).applyQuaternion(turn).add(hip);return b.face.clone().sub(b.nape).applyQuaternion(ribs.clone().slerp(face,.5)).add(nape).sub(head).negate().applyQuaternion(ribs.invert())})(falls.sits.body)
   head.addScaledVector(low.clone().applyQuaternion(ribs),1-smooth(t/SETTLES))
  }
  const body:Body={hip,turn,chest,face,head,shoulders:[],elbows:[],wrists:[],hands:[],hips:[],knees:[],ankles:[],feet:[]}
  for(const j of [0,1]){
   const out=j?1:-1,end=(n:number,far:number)=>place(P(n).add(V(0,-far,0).applyQuaternion(Q(n)))),towards=(p:Vector3,a:Vector3,c:Vector3,near:readonly Vector3[],middle:readonly Vector3[],far:readonly Vector3[],was:Quaternion,is:Quaternion)=>{
    p.sub(V().lerpVectors(a,c,.5));if(!falls||t>=BENDS)return p
    // An elbow or a knee points to where it pointed in the saddle, and comes round from there.
    return p.lerp(V().subVectors(middle[j],V().lerpVectors(near[j],far[j],.5)).applyQuaternion(was.clone().invert()).applyQuaternion(is),1-smooth(t/BENDS))
   },sat_=falls?.sits.body as Body,ribs0=falls&&sat_.turn.clone().multiply(sat_.chest),front=(n:number,by:number)=>V(by).applyQuaternion(Q(n)).applyQuaternion(world)
   const up=shrug?shrug[j].clone().applyQuaternion(ribs).multiplyScalar(1-smooth(t/SETTLES)):V(),shoulder=on(V(b.shoulder.x,b.shoulder.y,b.shoulder.z*out)).add(up),wrist=end(Part.fore[j],b.fore/2).add(up),elbow=bent(shoulder,wrist,b.upper,b.fore,towards(end(Part.fore[j],-b.fore/2).add(up),shoulder,wrist,sat_?.shoulders,sat_?.elbows,sat_?.wrists,ribs0!,ribs).addScaledVector(front(Part.arm[j],-1),.02),ground(wrist.x,wrist.z)-.01)
   body.shoulders.push(shoulder);body.elbows.push(elbow);body.wrists.push(wrist);body.hands.push(world.clone().multiply(toHand(Q(Part.hand[j]))))
   const joint=V(0,0,b.hip*out).applyQuaternion(turn).add(hip),ankle=end(Part.shin[j],b.shin/2),knee=bent(joint,ankle,b.thigh,b.shin,towards(end(Part.shin[j],-b.shin/2),joint,ankle,sat_?.hips,sat_?.knees,sat_?.ankles,sat_?.turn,turn).addScaledVector(front(Part.thigh[j],1),.02),ground(ankle.x,ankle.z)+.05)
   body.hips.push(joint);body.knees.push(knee);body.ankles.push(ankle);body.feet.push(world.clone().multiply(Q(Part.foot[j])))
  }
  return body
 }}
}
