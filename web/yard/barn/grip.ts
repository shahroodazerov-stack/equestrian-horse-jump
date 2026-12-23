// A gloved hand with something in it, laid on the horse. The hand is the
// rider's own. The sleeve goes back to a shoulder just outside the picture.
import * as T from 'three'
import {V,clip} from '../../mesh'
import {dress} from '../../tack'
import {weave} from '../../cloth'
import {thing,type Thing} from './things'

export type Tool='dandy'|'body'|'pick'|'hand'
// How each thing lies in the palm: turn of the hand about the three axes of
// the thing, where the palm is, and how high the back of it stands.
const held:Record<Tool,{palm:[number,number,number],turn:[number,number,number],lift:number}>={
 dandy:{palm:[.002,.034,.020],turn:[0,.42,0],lift:.044},
 body:{palm:[.002,.040,.014],turn:[0,.30,0],lift:.019},
 pick:{palm:[.004,.019,.004],turn:[.10,0,0],lift:.004},
 hand:{palm:[0,.034,.0],turn:[.16,0,0],lift:0}
}
// Where the arm leaves the glove, in the frame of the hand, and which way.
export const cuffAt=[-.082,.0385,.0125] as const,cuffTo=[-.94,.34,.02] as const
let wool:T.Material|undefined
function knitted(){
 if(wool)return wool
 // A thick jumper, stitch by stitch: columns of small Vs, each half of a V a
 // strand of its own. The cuff is ribbed.
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.95,sheen:1,sheenRoughness:.42,sheenColor:new T.Color(.085,.10,.105)})
 wool=dress(m,'yard-sleeve',{tile:{value:weave('knit')}},`uniform sampler2D tile;vec2 lean_;
  float hk_(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}`,`
  float cuff_=smoothstep(.066,.060,at.y);vec2 k_=at/vec2(.0088,.0070);float c_=fract(k_.x)-.5,row_=k_.y-abs(c_)*1.3,s_=fract(row_)-.5,d_=clamp((abs(c_)-.25)*4.,-1.,1.);
  float see_=1.-smoothstep(.35,.9,max(length(fwidth(k_)),0.));
  float high_=sqrt(max(0.,1.-.85*d_*d_))*(1.-1.5*s_*s_),one_=hk_(vec2(floor(k_.x)*2.+step(0.,c_),floor(row_))),yarn_=hk_(floor(at*vec2(2600.,1900.)));
  float rib_=.5+.5*sin(at.x*640.);high_=mix(high_,.35+.65*rib_,cuff_);
  lean_=see_*mix(vec2(sign(c_)*d_*.95,s_*1.5),vec2(-cos(at.x*640.)*.9,s_*.5),cuff_);
  vec3 dye_=mix(vec3(.070,.098,.112),vec3(.125,.150,.155),one_*.55+.25*texture2D(tile,at*3.).b);
  diffuseColor.rgb=dye_*mix(.72,.22+.92*high_,see_)*(.86+.28*yarn_*see_)*mix(.45,1.,smoothstep(.1,.9,trim.b));
 `,'','normal=bend(normal,-vViewPosition,at,lean_*.85);')
 return wool
}
// From the cuff over the elbow to a shoulder outside the picture. The wool
// gathers in soft folds, and the arm bends as it reaches.
export const rows=96,ring=40,long=.66
const ease_=(x:number)=>{const u=clip(x);return u*u*(3-2*u)}
const bump=(h:number,a:number)=>.5*Math.sin(h*1.7+2.1*Math.cos(a)+.6)+.3*Math.sin(h*3.1-1.7*Math.sin(a)+2.)+.2*Math.sin(h*5.3+2.6*Math.cos(2*a+1.))
export function sleeve(){
 const nv=(rows+1)*(ring+1),pos=new T.BufferAttribute(new Float32Array(3*nv),3).setUsage(T.DynamicDrawUsage),nor=new T.BufferAttribute(new Float32Array(3*nv),3).setUsage(T.DynamicDrawUsage),uv:number[]=[],col:number[]=[],idx:number[]=[],size:number[]=[]
 for(let i=0;i<=rows;i++){
  const h=long*(i/rows)**1.25,cuff=h<.072,R=cuff?.0295+.0085*ease_(h/.045):.040+.017*Math.min(1,(h-.072)/.30)+.0060*Math.exp(-(((h-.085)/.018)**2))
  for(let j=0;j<=ring;j++){
   const a=j/ring*2*Math.PI,inner=.5+.5*Math.cos(a-2.2),wave=Math.sin(h*71+1.3*Math.sin(a+.7)+6*bump(h*7,a))
   const fold=cuff?.0006*Math.sin(24*a):(.0036*Math.max(-.35,wave)*(.20+.80*Math.exp(-((h-.125)**2)/.003)+.9*inner*Math.exp(-((h-.30)**2)/.005))+.0050*bump(h*11+3,a)+.0022*bump(h*27,a*2))
   size.push(i===0?.0002:i===1?R*.94:R+fold);uv.push(a*.05,h);col.push(1,0,i<2?.16:clip(.74+fold*60,.45,1),.5)
   if(i&&j<ring){const k=i*(ring+1)+j;idx.push(k-ring-1,k+1,k,k+1,k-ring-1,k-ring)}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',pos);g.setAttribute('normal',nor);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,4));g.setIndex(idx)
 const m=new T.Mesh(g,knitted());m.castShadow=m.receiveShadow=true;m.frustumCulled=false
 const p=V(),t=V(),n=V(),b=V(),q=V()
 // It leaves the hand the way the hand points and then turns to the elbow.
 const first=V()
 function reach(wrist:T.Vector3,elbow:T.Vector3,shoulder:T.Vector3,out:T.Vector3){
  // A wrist bends so far and no farther.
  q.copy(elbow).sub(wrist).normalize();out.addScaledVector(q,Math.max(0,.9-out.dot(q))).normalize();first.copy(wrist).addScaledVector(out,.10)
  for(let i=0;i<=rows;i++){
   const u=(i/rows)**1.25,v=1-u;p.copy(wrist).multiplyScalar(v*v*v).addScaledVector(first,3*u*v*v).addScaledVector(elbow,3*u*u*v).addScaledVector(shoulder,u*u*u)
   t.copy(first).sub(wrist).multiplyScalar(v*v).addScaledVector(q.copy(elbow).sub(first),2*u*v).addScaledVector(q.copy(shoulder).sub(elbow),u*u).normalize();n.set(-t.y,t.x,.0001).normalize();b.crossVectors(t,n)
   for(let j=0;j<=ring;j++){const a=j/ring*2*Math.PI,k=i*(ring+1)+j,r=size[k];q.copy(n).multiplyScalar(Math.cos(a)).addScaledVector(b,Math.sin(a));nor.setXYZ(k,q.x,q.y,q.z);pos.setXYZ(k,p.x+q.x*r,p.y+q.y*r,p.z+q.z*r)}
  }
  pos.needsUpdate=nor.needsUpdate=true
 }
 return {mesh:m,reach}
}
export type Grip=ReturnType<typeof grip>
export function grip(world:T.Object3D){
 const root=new T.Group(),hand=thing('hand'),{mesh:arm,reach}=sleeve(),second=sleeve(),other=thing('hand'),tools=new Map<Tool,T.Group>();root.name='Hand'
 root.add(hand);world.add(root,arm,other,second.mesh);root.matrixAutoUpdate=other.matrixAutoUpdate=false;other.visible=second.mesh.visible=false
 for(const t of ['dandy','body','pick'] as const){const g=thing(t as Thing);g.visible=false;root.add(g);tools.set(t,g)}
 let tool:Tool='dandy'
 const x=V(),y=V(),z=V(),m=new T.Matrix4(),wrist=V(),elbow=V(),back=V(),q=new T.Quaternion()
 function take(t:Tool){tool=t;for(const [k,g] of tools)g.visible=k===t;const h=held[t];hand.position.set(...h.palm)
  // Fingers across the thing, the back of the hand away from the horse.
  hand.quaternion.setFromRotationMatrix(m.makeBasis(V(0,0,1),V(1,0,0),V(0,1,0)))
  for(const [k,a] of h.turn.entries())if(a)hand.quaternion.premultiply(q.setFromAxisAngle(V(+(k===0),+(k===1),+(k===2)),a))
// The tip of the hook is where the pointer is. The handle lies beside it,
  // a little towards the elbow, and leaves the fist on the side of the thumb.
  if(t==='pick'){
   const g=tools.get(t)!;q.setFromAxisAngle(V(0,1,0),.55);g.quaternion.setFromRotationMatrix(m.makeBasis(V(0,-1,0),V(-1,0,0),V(0,0,-1))).premultiply(q);g.position.set(.124,.037,0).applyQuaternion(q)
   hand.position.add(V(.124,.037,0)).applyQuaternion(q);hand.quaternion.premultiply(q)
  }
 }
 take(tool)
 return {
  root,arm,take,get tool(){return tool},
  show(on:boolean){root.visible=arm.visible=on},
  // Laid on the coat at a point, pressed a little into it, held from a shoulder.
  lay(at:T.Vector3,normal:T.Vector3,elbowAt:T.Vector3,shoulder:T.Vector3,press:number,tilt=0){
   elbow.copy(elbowAt);y.copy(normal);z.copy(at).sub(elbow);z.addScaledVector(y,-z.dot(y)).normalize();x.crossVectors(y,z)
   if(tilt){q.setFromAxisAngle(x,tilt);y.applyQuaternion(q);z.applyQuaternion(q)}
   m.makeBasis(x,y,z).setPosition(wrist.copy(at).addScaledVector(normal,held[tool].lift+.012*(1-press)-.004*press));root.matrix.copy(m);root.matrixWorldNeedsUpdate=true
   wrist.set(...cuffAt).applyQuaternion(hand.quaternion).add(hand.position).applyMatrix4(m)
   reach(wrist,elbow,shoulder,back.set(...cuffTo).applyQuaternion(hand.quaternion).transformDirection(m))
  },
  // The left hand round the front of a hoof, from below. `inner` is the way to
  // the middle of the horse.
  hold(hoof?:T.Matrix4,inner=1,elbowAt?:T.Vector3,shoulder?:T.Vector3){
   other.visible=second.mesh.visible=!!hoof;if(!hoof)return
   m.makeBasis(V(0,0,inner),V(0,1,0),V(1,0,0)).setPosition(.088,.018,-.012*inner);other.matrix.multiplyMatrices(hoof,m);other.matrixWorldNeedsUpdate=true
   second.reach(wrist.set(...cuffAt).applyMatrix4(other.matrix),elbowAt!,shoulder!,back.set(...cuffTo).transformDirection(other.matrix))
  },
  dispose(){world.remove(root,arm,other,second.mesh);arm.geometry.dispose();second.mesh.geometry.dispose()}
 }
}
