// The lips of a horse on a hand. For whoever lets him eat out of it or only smell it: his
// lips come apart, he gets the hairs that one sees from so near, and the skin of his face
// is told what it lies on (horse/face-skin.ts).
import * as T from 'three'
import {V} from '../../mesh'
import {mouth} from '../../horse/mouth'
import type {Loose} from '../loose'
import {feelers} from './feelers'

// Once for each horse. The lists that say which bone moves which point are shared with
// others, so he gets one of his own. Teeth and tongue lie behind the lips.
export function parted(l:Loose){
 if(l.horse.userData.parted||!l.film)return
 l.horse.userData.parted=true;const old=l.horse.geometry,g=new T.BufferGeometry();for(const [k,a] of Object.entries(old.attributes))g.setAttribute(k,k==='skinWeight'?a.clone() as T.BufferAttribute:a)
 g.setIndex(old.index);g.boundingSphere=old.boundingSphere;g.boundingBox=old.boundingBox;g.userData={...old.userData};l.horse.geometry=g;const m=mouth(l.horse,!!g.attributes.rest);if(m)l.horse.parent!.add(m)
 const hairs=feelers(l.horse,/grey|cream|palomino/.test(l.look.coat));if(hairs)l.horse.parent!.add(hairs)
}
// The palm his lips lie on: its middle and the way it looks, in the room. `lip` is how the
// lips work, as in face-skin.ts. Without a palm nothing is under them.
const n=V(),c=V(),by=V(),m=new T.Matrix4(),jaws=new WeakMap<Loose,T.Bone>()
export function lipsOn(l:Loose,pose:ReturnType<Loose['pose']>,lip:readonly [number,number,number,number],palm?:{at:T.Vector3,up:T.Vector3}){
 const o=l.film?.lips;if(!o)return
 o.now.set(...lip);for(const j of [0,2])o.lies[j].w=0
 if(!palm)return
 let jaw=jaws.get(l);if(!jaw){jaw=l.skeleton.getBoneByName('Jaw') as T.Bone;jaws.set(l,jaw)}
 // Another build has his lips elsewhere, and the shader knows only the standing one.
 by.set(1.405,1.455,0).sub(l.lips)
 for(const [j,b] of [[0,pose.face],[2,jaw.matrix]] as const){m.multiplyMatrices(pose.root,b).invert();n.copy(palm.up).transformDirection(m);o.lies[j].set(n.x,n.y,n.z,1);c.copy(palm.at).applyMatrix4(m).add(by);o.lies[j+1].set(c.x,c.y,c.z,j?.060:.080)}
}
export const lipsOff=(l:Loose)=>{const o=l.film?.lips;if(o){o.now.set(0,0,0,0);for(const j of [0,2])o.lies[j].w=0}}
