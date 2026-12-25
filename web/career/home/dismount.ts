// A guest gets off in your ring and stands beside their horse: the pair, the place, the lenses
// and the light of it. It knows the view of the game and nothing of its pages, so the tool that
// takes the pictures (tools/career/guest-page.ts) plays the same one as the game. Everything is a
// function of the seconds. What is seen when stands in feels.ts, and where in spot.ts.
import {Mesh,PerspectiveCamera,SkinnedMesh,type Data3DTexture,type Material,type Object3D} from 'three'
import type {Course} from '../../../content/courses'
import {subject} from '../../broadcast'
import {daylightAtHome} from '../../home/light'
import {soakPair} from '../../light/soak'
import {thrifty} from '../../lite'
import {separate,withDetail} from '../../mesh'
import {pair} from '../../pair'
import {DOWN,afoot} from '../../people/afoot'
import {receiveLight} from '../../riding-light'
import {coreOf} from '../../riding-core'
import type {gameView} from '../../scene'
import {looksOf,type Friend} from '../../show/honour/company'
import {bare,standing} from '../../show/honour/march'
import {Soft} from '../../show/soft'
import {at,lasts,type Feels,type Stays} from './feels'
import {faceOf,lensOf,spotOf,type Spot} from './spot'
type View=Awaited<ReturnType<typeof gameView>>
const {hypot,min}=Math
// How much of the soft lamp a face gets, by how the sun stands to it. A fair one needs less than half of it.
const lamps={side:.9,rim:3.8,front:.5,none:.7}
// The pairs of a prize-giving are made with a fifth of their buckles and no whiskers
// (web/show/honour/company.ts). This one is seen from three metres, so it is as whole as your own.
function whole(view:View,course:Course,{who,taken}:Pick<Stays,'who'|'taken'>):Friend&{fair:number}{
 const look=looksOf(who,taken,course.entry?.rider),actor=withDetail(false,()=>pair(view.models().full,look.mount,course.mode,false,{...course,entry:undefined},false,look)),{root}=actor,{scene}=view
 separate(root);thrifty(root);subject(root);soakPair(root)
 const light=view.land.indirect as Data3DTexture|undefined,undo=light&&receiveLight(root,light);root.name='Guest on foot';scene.add(root)
 return {actor,fair:.4+.6*min(1,Number(look.rider.skin)/3.5),drop(){
  scene.remove(root);undo?.()
  // Fitted parts share their vertices with your own pair, and stay.
  const mats=new Set<Material>();root.traverse(o=>{if(!(o instanceof Mesh))return;for(const m of [o.material].flat() as Material[])mats.add(m);if(o instanceof SkinnedMesh)o.skeleton.dispose();else if(!o.geometry.userData.part)o.geometry.dispose()})
  for(const m of mats)if(!m.userData.kept)m.dispose()
 }}
}
export class Dismount{
 at=0
 readonly seconds:number
 readonly spot:Spot
 readonly f:Feels
 private readonly friend:ReturnType<typeof whole>
 private readonly s:Float32Array
 private readonly soft:Soft
 private readonly lit:keyof typeof lamps
 private readonly eye=new PerspectiveCamera(20,1,.05,1800)
 private cut=-1
 constructor(private readonly view:View,course:Course,q:Pick<Stays,'f'|'who'|'taken'>,private readonly version:number){
  const {f}=q,o=daylightAtHome(),sunny=o.kind!=='grey'&&o.kind!=='dusk'
  this.f=f;this.seconds=lasts(f);this.lit=sunny?f.light:'none';this.spot=spotOf(course,[...new Set(f.cuts.map(c=>c.lens))],f.light,sunny?o.sun:undefined)
  this.friend=whole(view,course,q)
  this.s=standing(coreOf(version),bare(course),0,version,this.spot);this.soft=new Soft(view.scene)
  // Getting off begins in the seat that was drawn last.
  this.pose(0);if(f.first)afoot(this.friend.actor,f.look,0,{down:true})
 }
 get root():Object3D{return this.friend.actor.root}
 get on(){return at(this.f,min(this.at,this.seconds))}
 // From here on the words stand there.
 get speaks(){const {f}=this,{cut,loop}=this.on;return cut===f.cuts[f.cuts.length-1]&&loop>=f.says.from-.1}
 private pose(dt:number){
  const {s,friend:{actor}}=this;s[0]+=dt*120
  actor.pose(s,s[0]/120,0,Infinity,false,1,0,{head:0,eye:0},this.version);actor.root.updateMatrixWorld(true)
 }
 step(dt:number){this.at=min(this.seconds,this.at+dt)}
 draw(dt:number,{depth,aspect}:{depth:number,aspect:number}){
  const {view,f,eye}=this,{i,cut,loop}=this.on,late=f.first?DOWN:0,e=lensOf(this.spot,cut.lens,aspect,f.tight,(loop-cut.from)/(cut.to-cut.from)),face=faceOf(this.spot)
  if(i!==this.cut){this.cut=i;view.reset()}
  eye.aspect=aspect;eye.fov=e.fov;eye.position.set(...e.at);eye.up.set(0,1,0);eye.lookAt(...e.to)
  // The letters have their part of the picture, and the two of them the other one.
  eye.setViewOffset(1000*aspect,1000,(.5-e.x)*1000*aspect,(.5-e.y)*1000,1000*aspect,1000);eye.updateProjectionMatrix();eye.updateMatrixWorld()
  afoot(this.friend.actor,f.look,loop+late,{you:eye.position,down:f.first,says:{from:f.says.from+late,seconds:f.says.seconds}})
  this.pose(dt);this.soft.beside(e.at,face,lamps[this.lit]*this.friend.fair,this.lit==='rim'?.55:-.5)
  const s=this.s,own=view.actor.root
  own.visible=false;view.lend(eye,{focus:hypot(e.at[0]-face[0],e.at[1]-face[1],e.at[2]-face[2])-.06,aperture:e.open*depth,travel:undefined,pair:this.root})
  view.draw(s,dt,s[0]/120,3,false,6.1,47,0,0,Infinity,false,false,1,0,{head:0,eye:0},this.version)
 }
 get horse(){return this.s}
 get actor(){return this.friend.actor}
 end(){
  this.soft.off();this.friend.drop();this.view.actor.root.visible=true;this.view.lend();this.view.reset()
 }
}
