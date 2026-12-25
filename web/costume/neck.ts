// The neck ends two centimetres below the rim of the stand collar. What is not there cannot come
// through the shirt when the rider bends over a fence. Every head that is put on these shoulders gets
// the same cut, and no point changes its place, because the states of the face count them.
import * as T from 'three'
import type {Build} from '../rider'

const ways=48,under=.018
export function endNeck(skin:T.BufferGeometry,shirt:T.BufferGeometry,fit:Pick<Build,'neck'|'skull'>){
 const foot=new T.Vector3(...fit.neck),up=new T.Vector3(...fit.skull).sub(foot).normalize(),ahead=new T.Vector3(1,0,0).addScaledVector(up,-up.x).normalize(),side=ahead.clone().cross(up),v=new T.Vector3()
 // Height above the foot of the neck, distance from its axis, and the way round it.
 const place=(g:T.BufferGeometry,i:number)=>{v.fromBufferAttribute(g.attributes.position as T.BufferAttribute,i).sub(foot);const x=v.dot(ahead),z=v.dot(side);return [v.dot(up),Math.hypot(x,z),(Math.atan2(z,x)/Math.PI/2+1)%1*ways]}
 const rim=new Float32Array(ways).fill(-1),wide=new Float32Array(ways)
 for(let i=0;i<shirt.attributes.position.count;i++){const [h,r,a]=place(shirt,i);if(r<.095)for(const k of [Math.floor(a),Math.ceil(a)%ways])if(h>rim[k]){rim[k]=h;wide[k]=r}}
 // At the sides the neck runs out into the shoulder. That part goes at once.
 const low=new Int8Array(skin.attributes.position.count)
 for(let i=0;i<low.length;i++){const [h,r,a]=place(skin,i),k=Math.floor(a),n=Math.ceil(a)%ways,d=h-Math.min(rim[k],rim[n]);low[i]=d>-.004?-3:+(d<-under||r>Math.min(wide[k],wide[n])-.0015)}
 const list=skin.index!;let gone=0
 for(let i=0;i<list.count;i+=3){const a=list.getX(i);if(low[a]+low[list.getX(i+1)]+low[list.getX(i+2)]>0){list.setX(i+1,a);list.setX(i+2,a);gone++}}
 return gone
}
