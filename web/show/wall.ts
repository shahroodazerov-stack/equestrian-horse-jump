// What the big screen beside the ring shows: the face of whoever rides. From the saddle one sees only the back. The lens
// has the face at the greeting and after the finish, and the wall keeps the last of those pictures while
// everything else is filmed. So it costs nothing during the ride.
import {Vector3,type Object3D,type PerspectiveCamera} from 'three'
import {onRide} from '../app/ride/listen'
import {entrant,mountOf} from '../app/format'
import {app} from '../app/state'
import {wearTeam} from '../interface/team'
const at=new Vector3()
// Metres of the ring that the picture on the wall is high, and how far below the eyes its middle is.
const high=1.15,below=.16
// Said for every picture in which the lens is on a face, with the name that belongs to it.
export function onWall(eye:PerspectiveCamera,who=entrant().name,actor:{face?:unknown}=app.view.actor){
 const {scene}=app.view,face=actor.face as Object3D|undefined;if(!scene||!face)return
 const away=face.getWorldPosition(at).distanceTo(eye.position);at.y-=below;at.project(eye)
 if(Math.abs(at.x)<.9&&Math.abs(at.y)<1)scene.userData.faced={who,x:at.x*.5+.5,y:at.y*.5+.5,tall:high/(2*away*Math.tan(eye.fov*Math.PI/360))}
}
onRide({begin(_run,course){wearTeam(mountOf(course,app.horse))}})
