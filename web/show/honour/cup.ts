// The cup of a Grand Prix: silver, on a foot, with an ear on each side. It stands before the
// winner on the saddle during the hymn, and after the last chord he lifts it (`cup` in
// web/people/ride-moments.ts). It has no place of its own: it is always between his two hands,
// worked out after them and before the picture, so it is never a picture late.
import * as T from 'three'
import type {pair} from '../../pair'
import {coat as coatNamed} from '../../../content/coats'
import {ear} from '../../people/ride-moments'
const {sin,cos,PI}=Math
type Point=[number,number]
// Metres from the middle and above the foot. Up the outside, over the lip and down inside.
const outline:Point[]=[[0,0],[.057,0],[.060,.003],[.060,.010],[.055,.014],[.040,.020],[.024,.030],[.0165,.041],[.0155,.047],[.0215,.053],[.0215,.057],[.0155,.062],[.024,.067],[.050,.075],[.080,.092],[.102,.121],[.112,.157],[.1140,.196],[.1115,.232],[.1100,.236],[.1125,.239],[.1115,.243],[.1125,.268],[.1200,.291],[.1235,.297],[.1235,.300],[.1205,.302],[.1165,.300],[.1080,.272],[.1060,.200],[.0920,.118],[.055,.084],[0,.078]]
// The outside of an ear, from the bowl out and back to it. A hand lies in its upper bend.
const loop:Point[]=[[.108,.226],[.128,.243],[.153,.243],[.174,.225],[ear,.196],[.177,.160],[.156,.133],[.130,.126],[.112,.137],[.106,.150]]
// Where the hands are, above the foot, and how far it leans back to him when it is up.
export const grip=.196
const around=88
function bowl(){
 const line=new T.CatmullRomCurve3(outline.map(([r,y])=>new T.Vector3(r,y,0)),false,'catmullrom',.35),rows=74,p:number[]=[],ix:number[]=[]
 for(let k=0;k<=rows;k++){
  const q=line.getPoint(k/rows),r=Math.max(0,q.x),outer=k<rows*.72
  // Flutes on the lower half of the bowl. They are what sparkles when it moves.
  const flutes=outer&&q.y>.066&&q.y<.17?.018*sin(PI*(q.y-.066)/.104)**.7:0
  for(let i=0;i<=around;i++){const a=i/around*2*PI,s=r*(1-flutes*(.5+.5*cos(22*a)));p.push(cos(a)*s,q.y,sin(a)*s);if(k<rows&&i<around){const v=k*(around+1)+i,w=v+around+1;ix.push(v,w,v+1,v+1,w,w+1)}}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals()
 // The first and the last column are one line.
 const N=g.getAttribute('normal') as T.BufferAttribute,n=new T.Vector3(),m=new T.Vector3()
 for(let k=0;k<=rows;k++){const v=k*(around+1),w=v+around;n.fromBufferAttribute(N,v).add(m.fromBufferAttribute(N,w)).normalize();for(const i of [v,w])N.setXYZ(i,n.x,n.y,n.z)}
 return g
}
const handle=(side:number)=>new T.TubeGeometry(new T.CatmullRomCurve3(loop.map(([x,y])=>new T.Vector3(side*x,y,0))),44,.0068,9)
// jacket: the colour of the coat it is held before, #rrggbb. coat: the horse, by its name in content/coats.ts.
export function cup(actor:ReturnType<typeof pair>,{jacket='#1c2741',coat='darkbay'}:{jacket?:string,coat?:string}={}){
 const silver=new T.MeshStandardMaterial({color:new T.Color().setRGB(.77,.765,.745),metalness:1,roughness:.10}),shapes=[bowl(),handle(-1),handle(1)],root=new T.Group(),[left,right]=actor.limbs.map(l=>l.hand)
 // Silver is dark and bright side by side. What stands nearest to it is in no picture of the hall: the coat over it, the neck
 // of the horse before it and the shadow under it. Without them it was a cup of porcelain.
 const near={coat_:{value:new T.Vector3(0,1,0)},neck_:{value:new T.Vector3(1,0,0)},cloth_:{value:new T.Color(jacket).multiplyScalar(.55)},hide_:{value:new T.Color().fromArray(coatNamed(coat).coat).multiplyScalar(.6)}}
 silver.onBeforeCompile=s=>{
  Object.assign(s.uniforms,near);s.fragmentShader='uniform vec3 coat_,neck_,cloth_,hide_;\n'+s.fragmentShader.replace('#include <aomap_fragment>',`#include <aomap_fragment>
  {vec3 r_=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix);float all_=dot(reflectedLight.indirectSpecular,vec3(.2126,.7152,.0722)),near_=.35+.65*min(1.,all_);
   reflectedLight.indirectSpecular*=mix(.30,1.18,smoothstep(.10,.62,all_));
   reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,cloth_*near_,.90*smoothstep(.60,.80,dot(r_,coat_)));
   reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,hide_*near_,.86*smoothstep(.70,.86,dot(r_,neck_)));
   reflectedLight.indirectSpecular*=mix(.26,1.,smoothstep(-.78,-.10,r_.y));}`)}
 silver.customProgramCacheKey=()=>'silver-1'
 for(const g of shapes){const m=new T.Mesh(g,silver);m.name='Rider cup';m.castShadow=m.receiveShadow=true;m.frustumCulled=false;root.add(m)}
 const a=new T.Vector3(),b=a.clone(),across=a.clone(),up=a.clone(),out=a.clone(),turn=new T.Matrix4(),lean=new T.Vector3()
 // From one hand to the other is one axis of it. The other two follow the thumbs, and it stands nearly upright.
 const own=root.updateMatrixWorld.bind(root)
 // Until he has it, it is where somebody else holds it: a place in the world, and how much it is his.
 const given=new T.Matrix4(),place=new T.Vector3(),turned=new T.Quaternion(),size=new T.Vector3(),carried:{at?:T.Matrix4,his:number}={his:0}
 const fit=()=>{
  actor.root.updateWorldMatrix(true,false);for(const [h,q] of [[left,a],[right,b]] as const){h.updateWorldMatrix(true,false);actor.root.worldToLocal(q.setFromMatrixPosition(h.matrixWorld))}
  across.subVectors(b,a).normalize();const high=Math.max(0,Math.min(1,((a.y+b.y)/2-2.05)/.6))
  up.copy(lean.set(-.10-.24*high,1,0)).addScaledVector(across,-up.dot(across)).normalize();out.crossVectors(across,up)
  root.quaternion.setFromRotationMatrix(turn.makeBasis(across,up,out));root.position.addVectors(a,b).multiplyScalar(.5).addScaledVector(up,-grip)
  if(carried.at&&carried.his){given.copy(actor.root.matrixWorld).invert().multiply(carried.at).decompose(place,turned,size);root.position.lerp(place,carried.his);root.quaternion.slerp(turned,carried.his)}
 }
 const chest=new T.Vector3(),here=new T.Vector3()
 root.updateMatrixWorld=()=>{
  fit();own(true);here.setFromMatrixPosition(root.matrixWorld);actor.root.localToWorld(chest.set(-.05,1.95,0));near.coat_.value.subVectors(chest,here).normalize()
  actor.root.localToWorld(chest.set(1.05,1.75,0));near.neck_.value.subVectors(chest,here).normalize()
 }
 root.name='Cup';actor.root.add(root)
 return {root,carried,drop(){root.removeFromParent();for(const g of shapes)g.dispose();silver.dispose()}}
}
