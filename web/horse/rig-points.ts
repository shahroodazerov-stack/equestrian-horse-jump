// The fixed points of the horse. docs/horse-rig.md explains every line.
// The names are a promise to the other departments: a point may lie elsewhere
// on another body, but it keeps its name and its joint.
import * as T from 'three'
import {fit} from '../fit'
import {bodyOf,moved,plainBody} from './build'

export type Body='warmblood'|'thoroughbred'|'pony'
export type PointName='withers'|'back'|'croup'|'dock'|'girth'|'breast'|'crest'|'poll'|'forehead'|'nose'|'chin'
 |'seat'|'saddle'|'pommel'|'cantle'|`${'stirrupBar'|'iron'|'grip'|'bit'|'rein'|'mouth'|'nostril'|'eye'|'ear'|'shoulder'|'hip'|'foreHoof'|'hindHoof'}${'L'|'R'}`
export type Place=readonly [x:number,y:number,z:number]
export type RigPoint={readonly joint:string,readonly at:Place}

const {eye,ear,bit,nostril,mouth,dock}=fit
type Pair<K extends string>=Record<`${K}${'L'|'R'}`,RigPoint>
// Left lies at negative Z. A joint that exists on both sides is named with $.
const both=<K extends string>(name:K,joint:string,x:number,y:number,z:number)=>
 Object.fromEntries((['L','R'] as const).map((s,i)=>[name+s,{joint:joint.replace('$',s),at:[x,y,(i?1:-1)*Math.abs(z)]}])) as unknown as Pair<K>

const warmblood:Record<PointName,RigPoint>={
 // the topline and the trunk
 withers:{joint:'Spine',at:[.2605,1.6344,0]},
 back:{joint:'Spine',at:[-.0306,1.5642,0]},
 croup:{joint:'Pelvis',at:[-.5402,1.6208,0]},
 dock:{joint:'Pelvis',at:[dock[0],dock[1],0]},
 girth:{joint:'Spine',at:[.355,.888,0]},
 breast:{joint:'Spine',at:[.8414,1.2625,0]},
 crest:{joint:'Neck',at:[.7274,1.9142,0]},
 poll:{joint:'Poll',at:[1.076,2.0831,0]},
 ...both('shoulder','$FBlade',.690,1.225,.167),
 ...both('hip','Pelvis',-.735,1.300,.167),
 // the head
 forehead:{joint:'Poll',at:[1.30,1.955,0]},
 nose:{joint:'Poll',at:[1.454,1.549,0]},
 chin:{joint:'Jaw',at:[1.305,1.432,0]},
 ...both('eye','Poll',eye[0],eye[1],eye[2]),
 ...both('ear','$Ear',ear[0],ear[1],ear[2]),
 ...both('nostril','$Nostril',nostril[0],nostril[1],nostril[2]),
 ...both('mouth','Poll',mouth[0],mouth[1],mouth[2]),
 // where the tack and the rider join
 ...both('bit','Poll',bit[0],bit[1],bit[2]),
 ...both('rein','Poll',bit[0]-.024,bit[1]-.026,.083),
 ...both('grip','Neck',.405,1.818,.092),
 saddle:{joint:'Spine',at:[.05,1.653,0]},
 pommel:{joint:'Spine',at:[.275,1.707,0]},
 cantle:{joint:'Spine',at:[-.280,1.721,0]},
 seat:{joint:'Spine',at:[-.034,1.733,0]},
 ...both('stirrupBar','Spine',.128,1.480,.227),
 ...both('iron','Spine',.059,1.142,.380),
 // the ground
 ...both('foreHoof','$FFoot',.699,0,.167),
 ...both('hindHoof','$HFoot',-.710,0,.167)
}
// Other bodies are bent out of this one by horse/build.ts, points and all: ask pointAt.
const bodies:Partial<Record<Body,Record<PointName,RigPoint>>>={warmblood}
export const rigPoints=(body:Body='warmblood')=>bodies[body]??warmblood

// Height of the rider's ankle above the iron. The leathers are set so that
// the knee closes to the same angle for every leg. Mode as in a course:
// 0 jumping, 1 dressage with long leathers, 2 cross-country with short ones.
export function ironHeight(leg:number,hip:number,mode:number,body:Body='warmblood'){
 const {seat,ironR}=rigPoints(body),share=mode===1?.945:mode===2?.79:.80
 return seat.at[1]+.008-Math.sqrt((leg*share)**2-.09**2-(ironR.at[2]-hip)**2)
}

// The point in world space as the horse stands now. All joints rest at
// identity, so a joint carries a point by its matrix alone.
// Hands, seat, irons and the middle of the joints are the same on every body.
const fixed=/^(seat|saddle|pommel|cantle|stirrupBar|iron|grip|shoulder|hip|foreHoof|hindHoof)/
export function pointAt(skeleton:T.Skeleton,name:PointName,out=new T.Vector3(),body:Body='warmblood'){
 // The breast goes with the front of the back, once the horse has that joint (rig-bend.ts).
 const {joint,at:first}=rigPoints(body)[name],own=bodyOf(skeleton),at=plainBody(own)||fixed.test(name)?first:moved(own,first),bone=(name==='breast'?skeleton.getBoneByName('Chest'):undefined)??skeleton.getBoneByName(joint)
 if(!bone)throw Error('Missing horse joint '+joint)
 bone.updateWorldMatrix(true,false)
 return out.set(at[0],at[1],at[2]).applyMatrix4(bone.matrixWorld)
}
