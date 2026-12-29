// A horse who is off his feet: what hangs on him gets to the ground then, and nobody holds it up any more. The ground is flat where he lies.
import {Vector3,type Matrix4,type Object3D} from 'three'
// Which way it looks, in the world, how far over the place of the horse it is, and how far his muscles have let go, 0 to 1.
export type Floor=[number,number,number,number,number]
export const floorOf=(o:Object3D|null):Floor|undefined=>{for(let p=o;p;p=p.parent)if(p.userData.floor)return p.userData.floor}
const reach=.7,lets=.30
export class Lying{
 readonly floor:Floor=[0,1,0,0,0]
 // How fast he goes now, over the ground.
 speed=0
 private at?:{x:number,z:number,clock:number}
 private middle=new Vector3()
 // back: how his trunk lies in his own frame. since: seconds since the ride has let go of him. rode: how fast he went until then.
 to(root:Object3D,back:Matrix4,height:(x:number,v:number)=>number,clock:number,since:number,rode:number){
  root.updateWorldMatrix(true,false)
  const middle=this.middle.set(0,1.2,0).applyMatrix4(back).applyMatrix4(root.matrixWorld),{x,z}=middle,east=(height(x+reach,-z)-height(x-reach,-z))/(2*reach),south=(height(x,-z-reach)-height(x,-z+reach))/(2*reach),one=1/Math.hypot(east,1,south),p=root.position
  this.floor[0]=-east*one;this.floor[1]=one;this.floor[2]=-south*one
  this.floor[3]=height(x,-z)+east*(p.x-x)+south*(p.z-z)-p.y
  const u=Math.min(1,Math.max(0,since/lets));this.floor[4]=u*u*(3-2*u)
  const was=this.at,dt=was?clock-was.clock:0
  // A picture that does not follow on the one before knows nothing of his speed. He loses it all in about two seconds.
  this.speed=dt>0&&dt<.12?Math.min(15,Math.hypot(middle.x-was!.x,middle.z-was!.z)/dt):dt===0&&was?this.speed:rode*Math.max(0,1-since/2)
  this.at={x,z,clock};root.userData.floor=this.floor
  return this
 }
 off(root:Object3D){if(!this.at)return;this.at=undefined;delete root.userData.floor}
}
