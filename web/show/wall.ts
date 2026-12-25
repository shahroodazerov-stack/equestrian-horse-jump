// What the big screen beside the ring shows: the face of whoever rides. From the saddle one sees only the back. The lens
// has the face at the greeting and after the finish, and the wall keeps the last of those pictures while
// everything else is filmed. So it costs nothing during the ride.
import {Vector3,type Object3D,type PerspectiveCamera} from 'three'
import {onRide} from '../app/ride/listen'
import {mountOf} from '../app/format'
import {app} from '../app/state'
import {lookOf} from '../wardrobe'
const at=new Vector3()
// Metres of the ring that the picture on the wall is high, and how far below the eyes its middle is.
const high=1.15,below=.16
// Said for every picture in which the lens is on the face.
export function onWall(eye:PerspectiveCamera){
 const {scene,actor}=app.view,face=actor.face as Object3D|undefined;if(!scene||!face)return
 const away=face.getWorldPosition(at).distanceTo(eye.position);at.y-=below;at.project(eye)
 if(Math.abs(at.x)<.9&&Math.abs(at.y)<1)scene.userData.faced={x:at.x*.5+.5,y:at.y*.5+.5,tall:high/(2*away*Math.tan(eye.fov*Math.PI/360))}
}
let whose=''
onRide({begin(run,course){
 const name=course.entry?.name??lookOf(mountOf(course,app.horse)).rider.name;if(run.replaying||name===whose)return
 whose=name;if(app.view.scene)app.view.scene.userData.kept=undefined
}})
