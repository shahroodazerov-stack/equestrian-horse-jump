// Whoever films a face opens the iris for the face. With the sun behind the rider and a bright lawn
// round the hat the meter of web/broadcast.ts leaves the skin at half the brightness that it has in
// photographs of such a ride. So every rider says here where his face is, and a picture that is
// filled by one has its meter there too. It only opens: a face in the sun stays as it is.
import * as T from 'three'
import {clip} from '../mesh'

type Head={bone:T.Object3D,face:T.Vector3,floor:number}
const heads=new Set<WeakRef<T.Object3D>>(),smooth=(a:number,b:number,v:number)=>{const x=clip((v-a)/(b-a));return x*x*(3-2*x)}
// Where on a face the light is read, in metres before, over and beside the root of the nose, and which way the skin looks there.
const spots:readonly (readonly [number,number,number,number,number])[]=[
 [.004,-.046,.036,.55,.83],[.004,-.046,-.036,.55,-.83],[.016,-.066,.014,.95,.3],[.016,-.066,-.014,.95,-.3],[.010,-.100,0,1,0],
 // Where the sun comes past the peak: the cheek below its bone, half way to the strap.
 [-.022,-.044,.056,.15,1],[-.022,-.044,-.056,.15,-1]]
export const places=spots.length
// How bright fair skin should be at least, before the film: there it stands at 85 to 100 of 255, as cheeks in the shade do
// in photographs of riders. A dark skin may stay darker, but not by all that it reflects less.
export const least=.33
// And how many times that the brightest place on it may have. In the sun a fair cheek then stands at about 160.
export const roof=1.35
export const floorOf=(skin:readonly number[])=>least*Math.min(1,Math.pow((.2126*skin[0]+.7152*skin[1]+.0722*skin[2])/.42,.24))

export function hasFace(bone:T.Object3D,face:readonly [number,number,number],skin:readonly number[]){
 bone.userData.meter={bone,face:new T.Vector3(...face),floor:floorOf(skin)} satisfies Head
 heads.add(new WeakRef(bone))
}
const shown=(o:T.Object3D,world:T.Object3D)=>{for(let p:T.Object3D|null=o;p;p=p.parent){if(p===world)return true;if(!p.visible)return false}return false}
const p=new T.Vector3(),n=new T.Vector3(),lens=new T.Vector3(),turn=new T.Matrix3()
export type Seen={spots:T.Vector3[],floor:number,much:number}
export const nobody=():Seen=>({spots:spots.map(()=>new T.Vector3()),floor:0,much:0})
// The face that fills the picture most: the places in it, 0 to 1 across and up, and how much each counts.
// The matrices of the world have to be up to date.
export function faceIn(world:T.Object3D,eye:T.PerspectiveCamera,out:Seen):Seen{
 out.much=0;lens.setFromMatrixPosition(eye.matrixWorld)
 let best:Head|undefined
 for(const ref of heads){
  const bone=ref.deref();if(!bone){heads.delete(ref);continue}
  const head=bone.userData.meter as Head
  p.copy(head.face).applyMatrix4(bone.matrixWorld);const away=p.distanceTo(lens)
  // Nineteen centimetres from the hat to the chin. Nearer than a hand are only his own eyes.
  const tall=.19*eye.projectionMatrix.elements[5]/(2*away)
  if(away<.25||tall<.10||!shown(bone,world))continue
  n.set(1,0,0).applyMatrix3(turn.setFromMatrix4(bone.matrixWorld)).normalize();const front=n.dot(lens.sub(p))/away
  // Seen from above, a peak hides the face. Then the light was read on the hat, and the whole picture turned white for it.
  const above=n.set(0,1,0).applyMatrix3(turn).normalize().dot(lens)/away;lens.setFromMatrixPosition(eye.matrixWorld)
  p.project(eye);if(p.z>1)continue
  const much=smooth(.10,.30,tall)*smooth(-.15,.25,front)*smooth(.68,.42,above)*smooth(1.05,.75,Math.max(Math.abs(p.x),Math.abs(p.y)))
  if(much>out.much){out.much=much;best=head}
 }
 if(!best)return out
 out.floor=best.floor;turn.setFromMatrix4(best.bone.matrixWorld)
 spots.forEach(([x,y,z,ahead,side],i)=>{
  p.copy(best.face);p.x+=x;p.y+=y;p.z+=z;p.applyMatrix4(best.bone.matrixWorld)
  n.set(ahead,0,side).applyMatrix3(turn).normalize();const w=clip(n.dot(lens.clone().sub(p).normalize()))
  p.project(eye);const u=.5+.5*p.x,v=.5+.5*p.y
  out.spots[i].set(u,v,u>.01&&u<.99&&v>.01&&v<.99?w:0)
 })
 if(!out.spots.some(s=>s.z>0))out.much=0
 return out
}
