// The cat of the yard (web/yard/barn/cat.ts) at the ring. It has three places here: the
// rug on the mounting block, the poles on the trestles, and the sill of the barn door. In some lessons it is somewhere else, and that is its own business.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {V} from '../mesh'
import {cat,loadCat} from '../yard/barn/cat'
import {nowAtHome} from './light'
import {barn} from './plan'
type Model=Awaited<ReturnType<typeof loadCat>>
let model:Model|undefined,going:Promise<void>|undefined
export const loadHomeCat=()=>going??=(typeof document==='undefined'?Promise.resolve():loadCat().then(m=>{model=m})).catch(()=>{going=undefined})
// Rolled up, the nose under the tail: metres from the middle of the cat.
const curled:Record<string,readonly number[]>={
 pelvis:[-.085,.070,.030],loin:[-.095,.098,-.035],chest:[-.015,.080,-.095],neck:[.055,.070,-.075],head:[.092,.058,-.020],nose:[.088,.040,.072],
 Lshoulder:[-.005,.060,-.110],Lelbow:[.030,.030,-.095],Lwrist:[.060,.022,-.030],Lpaw:[.070,.018,.010],Rshoulder:[.010,.052,-.060],Relbow:[.045,.026,-.050],Rwrist:[.052,.018,.005],Rpaw:[.050,.016,.040],
 Lhip:[-.090,.060,.050],Lknee:[-.045,.036,.085],Lhock:[-.085,.022,.100],Lball:[-.030,.016,.105],Ltoe:[.000,.014,.102],Rhip:[-.070,.052,.010],Rknee:[-.020,.030,.040],Rhock:[-.055,.018,.060],Rball:[-.015,.015,.070],Rtoe:[.015,.013,.070],
 t0:[-.110,.058,.070],t1:[-.085,.040,.110],t2:[-.035,.032,.135],t3:[.020,.030,.140],t4:[.070,.030,.125],t5:[.110,.032,.090],t6:[.128,.034,.045]
}
export type Place='rug'|'poles'|'door'|undefined
// Told by the course alone, so that a ride that is seen again has the same cat.
export const placeOf=(id:string):Place=>{let h=7;for(const c of id)h=(h*31+c.charCodeAt(0))%997;const {wet}=nowAtHome();return id==='walk'?wet>.4?'door':'rug':wet>.4?h%3?undefined:'door':(['poles',undefined,'rug','door',undefined] as Place[])[h%5]}
const spots:Record<'rug'|'poles'|'door',[number,number,number,number]>={rug:[-43.31,.678,37.55,2.2],poles:[-43.60,.765,28.9,.5],door:[barn.door+1.35,.03,barn.z1+.55,.9]}
export function catAtHome(root:T.Object3D,first:Course,low:boolean){
 if(!model||low)return {step(_:Float32Array){},change(_:Course){},dispose(){}}
 const c=cat(undefined as never,model),frame=new T.Group(),at=new T.Group();root.add(at);at.add(frame);at.name='Cat at the ring'
 // It sits where its own page puts it in the box, so the frame moves that spot to zero.
 c.face({root:frame} as never);c.shown();c.light([1,1,1],0);frame.position.set(-3.70,0,1.12)
 c.root.traverse(o=>{o.userData.noShadow=true;if(o instanceof T.Mesh)o.castShadow=false});for(const n of ['shade','sunspot'])c.root.getObjectByName(n)?.removeFromParent()
 const skin=c.root.getObjectByProperty('type','SkinnedMesh') as T.SkinnedMesh,eyes:T.Object3D[]=[];c.root.traverse(o=>{if(o instanceof T.Mesh&&o.geometry instanceof T.SphereGeometry)eyes.push(o)})
 skin.geometry.computeBoundingSphere();skin.boundingSphere=new T.Sphere(V(0,.2,0),.6);skin.frustumCulled=true
 let place:Place
 const you=V(),q=new T.Quaternion(),a=V(),b=V(),one=V(1,1,1)
 function sleep(breath:number){
  const j=(k:string)=>{const [x,y,z]=curled[k]??curled[k.slice(1)]??[0,.05,0];return V(x,y*(1+.05*breath),z)}
  model!.bones.forEach(([i,k],n)=>{const from=model!.rest[i],to=j(i);a.subVectors(model!.rest[k],from).normalize();b.subVectors(j(k),to).normalize();q.setFromUnitVectors(a,b);const o=skin.skeleton.bones[n];o.matrix.compose(to.sub(from.clone().applyQuaternion(q)),q,one);o.matrixWorldNeedsUpdate=true})
 }
 function go(k:Course){
  place=placeOf(k.id);at.visible=!!place;if(!place)return
  const [x,y,z,turn]=spots[place];at.position.set(x,y,z);at.rotation.y=turn;for(const e of eyes)e.visible=place!=='rug'
  if(place==='rug'){const body=skin.parent!;body.position.copy(V(3.70,0,-1.12));body.rotation.set(0,0,0);body.updateMatrix();sleep(0)}
  at.updateMatrixWorld(true)
 }
 go(first);let last=0
 return {
  step(s:Float32Array){
   if(!place)return
   const t=s[0]/120,dt=Math.min(.1,Math.max(0,t-last));if(t<last||t-last>1/30){last=t}else return
   if(Math.hypot(s[1]-at.position.x,-s[2]-at.position.z)>60)return
   if(place==='rug'){sleep(.5+.5*Math.sin(t*1.7));return}
   // On the poles nobody stretches. It stays, and it looks.
   c.state.t=0;c.step(Math.max(dt,.03),you.set(s[1],1.9,-s[2]),undefined,false)
  },
  change:go,
  dispose(){at.removeFromParent();c.dispose()}
 }
}
