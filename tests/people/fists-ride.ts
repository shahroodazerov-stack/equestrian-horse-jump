// The ride that his own hands are looked at in, tick by tick, and the pair that rides it: for fists.test.ts and the studies.
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {mare} from '../rig-canvas'
import {visit} from '../../content/circuit'
import {schooling} from '../../content/courses'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {St,packAssists,type RideEvent} from '../../content/ride-events'
import {horseOf,riderOf} from '../../content/wardrobe'
import {Run} from '../../web/run'
import {coreFile} from '../../web/riding-core'
import {cameraman} from '../../web/view/cameras'
import {seat} from '../../web/view/saddle'
import {newRegard} from '../../web/people/ride-look'
import {aidsOf,trackAids} from '../../web/people/ride-aids'
import {Rider,skills} from '../../tools/riding/players'
// What a mistake does to the rider comes to the pose here, and it asks the page for the game.
;(document as any).getElementById??=()=>null
await import('../../web/horse/feature')
const {pair}=await import('../../web/pair')
export const version=27
export const c=visit(schooling,5,0,true),run=new Run(new WebAssembly.Module(readFileSync('public/'+coreFile(version))),c,0,packAssists(skills.good.help),0,3,undefined,{version,mount:{...neutral,...traitsOf(0)}})
const man=new Rider(c,skills.good,'1');export const ride:any[]=[],events:RideEvent[]=[]
while(!run.finished&&run.s[0]<120*c.limit*1.8){run.step(man.ride(run.s),(e:any)=>events.push({...e}));const s=run.s;ride[s[0]]={s:s.slice(),down:run.sinceTouchdown(s),prepared:run.prepared,turn:run.leanAt(s),look:structuredClone(run.lookAt(s)),shoes:run.shoesAt(s)}}
ride[0]=ride[1]
// WHO=1: another of the six on the same horse.
export const actor=pair(await mare(true),0,c.mode,true,c,false,process.env.WHO?{mount:0,horse:horseOf(undefined,0) as never,who:+process.env.WHO,rider:riderOf(undefined,+process.env.WHO) as never}:undefined),way=actor.way as any;way.ride={events,c,version}
export const pose=(t:number,eyes:number)=>{const m=ride[t];actor.root.userData.eyes=eyes;actor.pose(m.s,t/120,0,m.down,false,m.prepared,m.turn,m.look,version,m.shoes);return m}
// The skin itself, bent as it will be drawn: how deep a place lies in it, seen from the line inside the neck.
export function skinOf(){
 const horse=actor.horse as T.SkinnedMesh,hp=horse.geometry.attributes.position,ix=horse.geometry.index!.array,tri:number[]=[]
 for(let i=0;i<ix.length;i+=3){const x=hp.getX(ix[i]);if(x>.10&&x<1.25&&hp.getY(ix[i])>1.15)tri.push(ix[i],ix[i+1],ix[i+2])}
 const at=new Map<number,T.Vector3>(),box=new T.Box3(),ray=new T.Ray(),hit=new T.Vector3(),q=new T.Vector3(),n=new T.Vector3(),e=new T.Vector3()
 const take=()=>{const m=horse.skeleton.bones;for(const i of tri){let p=at.get(i);if(!p)at.set(i,p=new T.Vector3());else if((p as any).tick===now)continue;(p as any).tick=now;e.fromBufferAttribute(hp,i);p.set(0,0,0);for(let k=0;k<4;k++){const w=horse.geometry.attributes.skinWeight.getComponent(i,k);if(w)p.addScaledVector(q.copy(e).applyMatrix4(m[horse.geometry.attributes.skinIndex.getComponent(i,k)].matrix),w)}}}
 let now=0
 return {take(){now++;take()},
  // Metres to the nearest skin, above nought outside of it. Only what is nearer than 6 cm counts.
  // Over a corner or an edge several faces are as near. The one that looks at the place the straightest knows the side.
  off(p:T.Vector3){let best=.06,sign=1,most=0;const t=new T.Triangle();for(let i=0;i<tri.length;i+=3){const a=at.get(tri[i])!,b=at.get(tri[i+1])!,c=at.get(tri[i+2])!,away=(u:number,v:number,w:number,x:number)=>Math.min(u,v,w)-x>best||x-Math.max(u,v,w)>best;if(away(a.x,b.x,c.x,p.x)||away(a.y,b.y,c.y,p.y)||away(a.z,b.z,c.z,p.z))continue;t.set(a,b,c);t.closestPointToPoint(p,hit);const d=hit.distanceTo(p);if(d<best+1e-6){t.getNormal(n);const over=q.copy(p).sub(hit).dot(n);if(d<best-1e-6||Math.abs(over)>Math.abs(most)){most=over;sign=over<0?-1:1}best=Math.min(best,d)}}return best*sign},
  // Whether the neck stands between the two.
  between(a:T.Vector3,b:T.Vector3){const d=b.clone().sub(a),far=d.length()-.006;ray.set(a,d.normalize());box.makeEmpty().expandByPoint(a).expandByPoint(b).expandByScalar(.12);for(let i=0;i<tri.length;i+=3){const p=at.get(tri[i])!;if(!box.containsPoint(p))continue;if(ray.intersectTriangle(p,at.get(tri[i+1])!,at.get(tri[i+2])!,false,hit)&&hit.distanceTo(a)<far)return true}return false}}
}
// The lens in the saddle as the game has it. From the middle of the picture: right and down, 1 is the edge.
export function lens(){
 const cam=new T.PerspectiveCamera(47,16/9,.05,2000),crew=cameraman(cam,()=>({blur:1,shake:.6,speed:1,depth:1,side:0})),e=cam.clone()
 return Object.assign((t:number,comfort:boolean)=>{
  const m=ride[t],{pos,target,fov,lens:l}=crew.frame(c,actor,{s:m.s,dt:1/120,time:t/120,cam:2,comfort,dist:6.1,fov:47,bottomInset:0,touchdown:m.down,hindLens:false,turn:m.turn,look:m.look} as any)
  actor.root.updateMatrixWorld(true);e.position.copy(pos);e.lookAt(target);e.rotateZ(l.roll);e.fov=fov;e.updateProjectionMatrix();e.updateMatrixWorld()
  return (p:T.Vector3)=>{const q=p.clone().applyMatrix4(actor.root.matrixWorld).project(e);return [q.x,-q.y]}
 },{eye:()=>actor.root.worldToLocal(e.position.clone())})
}
export const why={out:0,fist:0,sleeve:0,neck:0}
// How much of a rein he sees, metres of it between .8 and 1.2 m in front of the lens: in the picture, not behind the neck
// and not behind his own fist or sleeve. see and skin as they stand at that tick.
// The first two spans of rein before his hands count. They were .8 to 1.2 metres from an eye that sat .26 metres behind the
// middle of the horse, and hands and rein go back with the eye.
const BACK=-.26-seat.forward
export function reinSeen(j:number,see:(p:T.Vector3)=>number[],eye:T.Vector3,skin:ReturnType<typeof skinOf>){
 const rein=actor.reins[j][0] as any,p=new T.Vector3(),last=new T.Vector3(),q=new T.Vector3(),ray=new T.Line3(),bars=actor.limbs.flatMap((l,i)=>[[l.hand.position.clone().add(new T.Vector3(.012,.02,i?-.018:.018).applyQuaternion(l.hand.quaternion)),l.wrist,.034],[l.wrist,l.sleeve.position,.04]] as [T.Vector3,T.Vector3,number][]);let all=0
 rein.along(1,last)
 for(let i=1;i<=40;i++){
  rein.along(1-i/50,p);const piece=p.distanceTo(last),d=p.distanceTo(eye);last.copy(p);if(d<.8+BACK||d>1.2+BACK)continue
  const [x,y]=see(p);if(Math.abs(x)>1||Math.abs(y)>1){why.out+=piece;continue}
  let free=true;for(let u=.5;u<.985&&free;u+=.02){q.lerpVectors(eye,p,u);for(const [a,b,r] of bars){ray.set(a,b);const t=ray.closestPointToPoint(q,true,new T.Vector3());if(t.distanceTo(q)<r){free=false;why[r<.04?'fist':'sleeve']+=piece;break}}}
  if(free&&skin.between(eye,p)){free=false;why.neck+=piece}
  if(free)all+=piece
 }
 return all
}
// The same ride, but over the fence whose take-off is at `off` nobody folded: what his springs do then (ride-aids.ts).
export function lateAt(off:number){
 const a=newRegard(),out=new Map<number,any>();for(let t=off-200;t<off+320&&t<ride.length;t++){const s=ride[t].s.slice();if(s[19]>=0&&t>=off)s[St.Weight]=-Math.min(1,.4+s[19]*4);trackAids(a,s);out.set(t,aidsOf(a))}
 return out
}
export const lateLook=(kept:Map<number,any>,t:number)=>{const l=ride[t].look;return {...l,rider:{...l.rider,aids:kept.get(t)??l.rider.aids}}}
