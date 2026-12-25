// The ride that his own hands are looked at in, tick by tick, and the pair that rides it: for fists.test.ts and the studies.
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {mare} from '../rig-canvas'
import {visit} from '../../content/circuit'
import {schooling} from '../../content/courses'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {packAssists,type RideEvent} from '../../content/ride-events'
import {Run} from '../../web/run'
import {coreFile} from '../../web/riding-core'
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
export const actor=pair(await mare(true),0,c.mode,true,c),way=actor.way as any;way.ride={events,c,version}
export const pose=(t:number,eyes:number)=>{const m=ride[t];actor.root.userData.eyes=eyes;actor.pose(m.s,t/120,0,m.down,false,m.prepared,m.turn,m.look,version,m.shoes);return m}
// The skin itself, bent as it will be drawn: how deep a place lies in it, seen from the line inside the neck.
export function skinOf(){
 const horse=actor.horse as T.SkinnedMesh,hp=horse.geometry.attributes.position,ix=horse.geometry.index!.array,tri:number[]=[]
 for(let i=0;i<ix.length;i+=3){const x=hp.getX(ix[i]);if(x>.30&&x<1.25&&hp.getY(ix[i])>1.35)tri.push(ix[i],ix[i+1],ix[i+2])}
 const at=new Map<number,T.Vector3>(),box=new T.Box3(),ray=new T.Ray(),hit=new T.Vector3(),q=new T.Vector3(),n=new T.Vector3(),e=new T.Vector3()
 const take=()=>{const m=horse.skeleton.bones;for(const i of tri){let p=at.get(i);if(!p)at.set(i,p=new T.Vector3());else if((p as any).tick===now)continue;(p as any).tick=now;e.fromBufferAttribute(hp,i);p.set(0,0,0);for(let k=0;k<4;k++){const w=horse.geometry.attributes.skinWeight.getComponent(i,k);if(w)p.addScaledVector(q.copy(e).applyMatrix4(m[horse.geometry.attributes.skinIndex.getComponent(i,k)].matrix),w)}}}
 let now=0
 return {take(){now++;take()},
  // Metres to the nearest skin, above nought outside of it. Only what is nearer than 6 cm counts.
  off(p:T.Vector3){let best=.06,sign=1;const t=new T.Triangle();for(let i=0;i<tri.length;i+=3){const a=at.get(tri[i])!;if(Math.abs(a.x-p.x)>.1||Math.abs(a.y-p.y)>.1||Math.abs(a.z-p.z)>.1)continue;t.set(a,at.get(tri[i+1])!,at.get(tri[i+2])!);t.closestPointToPoint(p,hit);const d=hit.distanceTo(p);if(d<best){best=d;t.getNormal(n);sign=q.copy(p).sub(hit).dot(n)<0?-1:1}}return best*sign}}
}
