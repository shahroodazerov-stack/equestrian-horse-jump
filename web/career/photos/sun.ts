// The way the light falls in the ring, along the ground, from the brightest lamp that
// throws a shadow. Nothing where it falls nearly straight down, as in a hall.
import {DirectionalLight,Vector3,type Scene} from 'three'
export function sunOf(scene:Scene):[number,number]|undefined{
 const lamp=scene.children.filter((o):o is DirectionalLight=>o instanceof DirectionalLight&&o.castShadow).sort((a,b)=>b.intensity-a.intensity)[0];if(!lamp)return
 const d=lamp.target.getWorldPosition(new Vector3()).sub(lamp.getWorldPosition(new Vector3())).normalize(),flat=Math.hypot(d.x,d.z)
 return flat<.25?undefined:[d.x/flat,d.z/flat]
}
