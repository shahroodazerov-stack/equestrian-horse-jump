// One arm of your own: a hand, a forearm, an elbow and a shoulder beside the
// lens. Whoever asks for it says where the palm lies. The elbow goes where an
// elbow can go, down and a little out, and the bones are never longer than bones.
import * as T from 'three'
import {V,clip} from '../../mesh'
import {hand,type Wants as Shapes} from '../../people/hand-own'
import type {Tone} from '../../people/hand-own-skin'
import {bones,sleeve,type Cloth} from './sleeve'

export type {Shapes}
export type Place={at:T.Vector3,to:T.Vector3,out:T.Vector3,shoulder:T.Vector3,shapes:Shapes,press?:number,body?:T.Vector3,pole?:T.Vector3,off?:T.Vector3,beside?:T.Vector3,over?:{at:T.Vector3,normal:T.Vector3},yields?:readonly number[],seconds:number}
const most=(bones.upper+bones.fore)*.965,{PI,cos,sin,max,min,sqrt,exp,acos}=Math
// Which jumper it is tonight. The page says it once, for both arms.
let worn:Cloth='wool'
export const wear=(c:Cloth)=>{worn=c}
export type Arm=ReturnType<typeof arm>
export function arm(world:T.Object3D,side:1|-1,{cloth,few=false,tone,up}:{cloth?:Cloth,few?:boolean,tone?:Tone,up?:number}={}){
 const own=hand(side,{tone}),cover=sleeve(cloth??worn,few,side,up),group=new T.Group();group.name='Arm';group.add(own.root,cover.mesh);world.add(group);group.visible=false
 const wrist=V(),elbow=V(),shoulder=V(),body=V(),d=V(),mid=V(),e1=V(),e2=V(),p=V(),f=V(),to=V(),out=V(),pole=V(),side_=V(),seat=V(-.058,.024,0);let turn=0,fresh=true,was=0,known=false,cut=false,away=0,flesh:Flesh|undefined
 // The forearm that belongs to the palm at this place, if the elbow stands at `a` on its circle.
 const at_=(a:number,r:number,o:T.Vector3)=>o.copy(mid).addScaledVector(e1,r*cos(a)).addScaledVector(e2,r*sin(a))
 return {
  group,hand:own,side,elbow,wrist,shoulder,
  show(on:boolean){if(on&&!group.visible)fresh=true;group.visible=on},
  // Something lies against the sleeve here and pushes the wool in, so many metres deep.
  press:cover.press,
  lay(o:Place){
   const dt=clip(o.seconds-was,0,.1);was=o.seconds;if(!cut&&own.ready){cut=true;ends(own.root,-bones.fore*cover.bare-.018);flesh=around(own.root,-bones.fore*cover.bare)}
   to.copy(o.to).normalize();out.copy(o.out).addScaledVector(to,-o.out.dot(to)).normalize();side_.crossVectors(to,out);wrist.copy(o.at).addScaledVector(to,seat.x).addScaledVector(out,seat.y).addScaledVector(side_,seat.z)
   // Too far away, and the shoulder comes along, as when one leans in.
   shoulder.copy(o.shoulder);if(o.off&&away>1e-4)shoulder.addScaledVector(o.off,away);d.subVectors(wrist,shoulder);let far=d.length();if(far>most){shoulder.copy(wrist).addScaledVector(d,-most/far);d.multiplyScalar(most/far);far=most}
   if(far<.16){d.multiplyScalar(.16/max(far,1e-4));shoulder.subVectors(wrist,d);far=.16}
   d.divideScalar(far);const a=(bones.upper**2-bones.fore**2+far*far)/(2*far),r=sqrt(max(1e-5,bones.upper**2-a*a));mid.copy(shoulder).addScaledVector(d,a)
   pole.copy(o.pole??p.set(0,-1,0));e1.copy(pole).addScaledVector(d,-pole.dot(d));if(e1.lengthSq()<1e-6)e1.set(1,0,0).addScaledVector(d,-d.x);e1.normalize();e2.crossVectors(d,e1)
   // Of all places the elbow could have, the one with the straightest wrist that is still near the pole.
   // `off` looks away from him: the elbow stays outside the horse, whatever the wrist would like. `beside` is
   // a point of his coat behind the elbow, for he is round, and his ribs may stand out farther than the place of the hand.
   let best=0,least=1e9;for(let k=-10;k<=10;k++){const q=k*.15;f.subVectors(wrist,at_(q,r,p)).normalize();const bend=acos(clip(f.dot(to),-1,1)),c=q*q*.22+max(0,bend-.45)**2*2.2+bend*.12+(o.off?max(0,.09-p.sub(o.beside??o.at).dot(o.off))*9:0);if(c<least){least=c;best=q}}
   turn=fresh?best:turn+(best-turn)*(1-exp(-dt*7));fresh=false;at_(turn,r,elbow)
   // Where no turn of the elbow is enough, the whole body stands a little farther from him.
   if(o.off){let lacks=.085-p.subVectors(elbow,o.beside??o.at).dot(o.off);if(o.over)lacks=max(lacks,.095-p.lerpVectors(elbow,shoulder,.5).sub(o.over.at).dot(o.over.normal));away=clip(away+clip(lacks,-.05,.12)*(1-exp(-dt*9)),0,.26)}
   if(o.body)body.copy(o.body);else body.copy(shoulder).addScaledVector(d,-.3).add(p.set(0,-.25,0))
   own.lay({at:o.at,to,out,elbow,shapes:o.shapes,press:o.press??0,seconds:o.seconds,...(o.yields?{yields:o.yields}:{})})
   // Where the wrist is depends on what the fingers do, and only the hand knows that.
   wrist.copy(own.root.position);p.subVectors(wrist,o.at);seat.set(p.dot(to),p.dot(out),p.dot(side_))
   if(!known){known=true;this.lay(o);return}
   cover.reach(wrist,elbow,shoulder,body,p.crossVectors(out,to).multiplyScalar(side),flesh?.())
  },
  dispose(){world.remove(group);own.drop();cover.dispose()}
 }
}
// Where the flesh of the forearm is at the hem of the sleeve. A wrist that is bent or turned
// takes it out of the line between the joints, and the hem goes with it, or the skin
// would stand out of the wool. The middle of it, and how thick it is there.
type Flesh=()=>{mid:T.Vector3,wide:number}|undefined
function around(root:T.Object3D,at:number):Flesh{
 let mesh:T.SkinnedMesh|undefined;root.traverse(o=>{if(!mesh&&o instanceof T.SkinnedMesh)mesh=o})
 if(!mesh)return ()=>undefined
 const pos=mesh.geometry.attributes.position,near=Array.from({length:pos.count},(_,i)=>i).filter(i=>Math.abs(pos.getX(i)-at)<.014),ring:number[]=[],p=V(),mid=V(),m=mesh
 for(let k=0;k<14;k++){const a=k/14*2*PI;let best=-1,c=-1e9;for(const i of near){const x=pos.getY(i)*cos(a)+pos.getZ(i)*sin(a);if(x>c){c=x;best=i}}if(best>=0&&!ring.includes(best))ring.push(best)}
 if(ring.length<5)return ()=>undefined
 return ()=>{
  root.updateMatrixWorld(true);mid.set(0,0,0);const all=ring.map(i=>{m.applyBoneTransform(i,p.fromBufferAttribute(pos,i));return p.applyMatrix4(m.matrixWorld).clone()});for(const q of all)mid.addScaledVector(q,1/all.length)
  let wide=0;for(const q of all)wide=max(wide,q.distanceTo(mid));return {mid,wide}
 }
}
// The skin ends a little way inside the sleeve. Otherwise it comes out through the
// wool where the elbow is bent hard. Every hand has a skin of its own, so this
// touches nobody else.
function ends(root:T.Object3D,at:number){
 root.traverse(o=>{
  const m=(o as T.Mesh).material as T.Material|undefined;if(!m||!/^own-hand/.test(m.customProgramCacheKey()))return
  const before=m.onBeforeCompile.bind(m),key=m.customProgramCacheKey.bind(m)
  m.onBeforeCompile=(s,r)=>{before(s,r);if(!s.fragmentShader.includes('varying vec3 body_'))return;s.uniforms.ends_={value:at};s.fragmentShader='uniform float ends_;\n'+s.fragmentShader.replace('void main() {','void main() {\n if(body_.x<ends_)discard;')}
  m.customProgramCacheKey=()=>key()+'-sleeved';m.needsUpdate=true
 })
}
// Your own body under the lens. Nobody stands far from what he works on: the
// body comes along until the elbow is bent as it is at work. The shoulder stays
// below the edge of the picture and on its own side, and as near to the hand as
// that allows.
const flat=V(),right=V(),drop=V(),easy=.475,look=new T.Quaternion()
export function shoulderAt(camera:T.PerspectiveCamera,side:1|-1,hand:T.Vector3,out=V()){
 drop.copy(hand).sub(camera.position).applyQuaternion(look.copy(camera.quaternion).invert())
 const edge=Math.tan(camera.fov*PI/360),beside=clip((drop.x*side+.30)/.75),x=side*(.17+.16*beside)+drop.x*.42;let z=.06,least=1e9,best=z
 for(let k=0;k<=16;k++){z=.05+k*.045;const y=-edge*z-.115,far=Math.hypot(drop.x-x,drop.y-y,drop.z+z),c=Math.abs(far-easy)+.05*z;if(c<least){least=c;best=z}}
 return out.set(x,-edge*best-.115,-best).applyQuaternion(camera.quaternion).add(camera.position)
}
// Out of the picture, over its lower edge and on its own side: so far down that no finger is left in it. An arm that is not
// needed goes there in one reach, and it comes from there.
export function belowAt(camera:T.PerspectiveCamera,side:1|-1,hand:T.Vector3,out=V()){
 drop.copy(hand).applyMatrix4(camera.matrixWorldInverse);const edge=Math.tan(camera.fov*PI/360),far=Math.max(.34,Math.min(.62,-drop.z*.72))
 return out.set(side*.11+.5*drop.x*far/Math.max(.2,-drop.z),-edge*far-.26,-far).applyMatrix4(camera.matrixWorld)
}
export const chestAt=(camera:T.PerspectiveCamera,side:1|-1,out=V())=>{const e=camera.matrixWorld.elements;right.set(e[0],0,e[2]).normalize();flat.set(right.z,0,-right.x);return out.copy(camera.position).addScaledVector(right,side*.10).addScaledVector(flat,-.06).add(drop.set(0,-.62,0))}
void PI;void min
