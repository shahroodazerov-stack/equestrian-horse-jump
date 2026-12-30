// Short hair that breaks the outline of the horse against the light. Small cards,
// each a tuft of hairs, stand on the vertices of the body and lie the way the
// coat lies. Only those near the edge of what the camera sees are drawn: where
// the coat faces the eye its shader already shows the hair. A show horse has a
// fine coat, so the cards are a centimetre long and lie flat. They are
// longer under jaw and belly, behind elbow and fetlock and in the ear.
import * as T from 'three'
import {furOf} from '../hide'
import {derived,numbersIn} from '../engine/kept'
import {economy} from '../lite'
import {clip,rand} from '../mesh'
import {bodyOf} from './build'

const most=56000,near=2.6,gone=8.5
const ramp=(x:number,a:number,b:number)=>{const u=clip((x-a)/(b-a));return u*u*(3-2*u)}
// Length in millimetres and how thickly the tufts stand, at a place of the body at rest.
function lay(x:number,y:number,z:number,ny:number,nx:number,feather:number):[number,number]{
 const a=Math.abs(z)
 // The last hairs over the hoof stand thick and fall over the edge of the horn.
 const horn=.0725+.40*(x-(x>0?.699:-.710))
 if(y<horn-.001||y<.045)return [0,0]
 if(y<horn+.016)return [13,3.2]
 if(x>1.10&&y>1.25){
  // The face is as short as velvet. The jaw is trimmed, but never quite.
  if(y>2.03)return [6,2.2]                                             // the ears
  const chin=ramp(-ny,.35,.85)*ramp(1.42,1.36,x),lip=ramp(x+.12*(1.52-y),1.40,1.45)
  const jaw=ramp(-ny,.15,.70)*ramp(1.30,1.22,x);return [(6.5+8*Math.max(chin,.9*jaw))*(1-.65*lip),3.4*(1-.8*lip)+1.2*jaw]
 }
 let long=10,thick=1
 // Against bright light nobody is as clean as a cut-out: under throat and lower neck, along the jaw and the belly single
 // hairs stand off that the clippers have missed. Few of them are long.
 const under=ramp(-ny,.10,.75)*ramp(x,.72,.86)*ramp(y,1.28,1.40);long+=7*under;thick+=1.1*under
 {const belly=ramp(-ny,.45,.92)*ramp(y,.8,1)*ramp(.95,.7,Math.abs(x));long+=9*belly;thick+=.8*belly}  // along the belly
 long+=7*Math.exp(-(((x-.42)/.09)**2)-(((y-1.02)/.10)**2))              // behind the elbow
 long+=4*ramp(-nx,.2,.8)*ramp(x,.5,.6)*ramp(y,1.55,1.3)*ramp(y,.9,1.1)
 if(y<.62){
  // Down the back of the legs, longest in the hollow over the heel.
  const back=ramp(-nx,.25,.8)
  long=8+back*(4+11*Math.exp(-(((y-.20)/.075)**2)));thick=1.7+back
  // A cob keeps its feather: long hair from the back of the knee down that falls over the heel.
  if(feather){const grown=feather*ramp(-nx,-.35,.45)*ramp(y,.46,.24)*ramp(y,.085,.12);long+=48*grown*(.45+.55*Math.exp(-(((y-.17)/.09)**2)));thick+=5*grown}
 }else if(y<.95)thick=1.3
 // Saddle, pad and girth lie on it.
 if(x>-.36&&x<.42&&y>1.05&&a>.03)thick=.12
 if(x>.20&&x<.40&&y<1.2)thick=.15
 return [long,thick]
}
const built=new WeakMap<T.BufferGeometry,T.InstancedBufferGeometry>()
function tufts(body:T.BufferGeometry,feather:number){
 const known=built.get(body);if(known)return known
 const rest=body.attributes.rest??body.attributes.position,p=body.attributes.position,n=body.attributes.normal,index=body.index!,r=rand(6121)
 // Which corners of the body carry a tuft, in the order in which they are drawn, and how each stands.
 const {who,own}=derived('tufts',[numbersIn(body,...body.attributes.rest?['rest']:[],'position','normal','index'),feather],()=>{
 const area=new Float32Array(p.count),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
 for(let i=0;i<index.count;i+=3){
  const [u,v,w]=[index.getX(i),index.getX(i+1),index.getX(i+2)]
  a.fromBufferAttribute(p,u);b.fromBufferAttribute(p,v).sub(a);c.fromBufferAttribute(p,w).sub(a)
  const s=b.cross(c).length()/6;area[u]+=s;area[v]+=s;area[w]+=s
 }
 const long=new Float32Array(p.count),order:[number,number][]=[]
 for(let i=0;i<p.count;i++){
  const [l,thick]=lay(rest.getX(i),rest.getY(i),rest.getZ(i),n.getY(i),n.getX(i),feather);long[i]=l
  if(l*thick>0)order.push([-Math.log(1-r()*.9999)/(area[i]*thick),i])
 }
 // Any first part of the list is spread evenly over the horse.
 order.sort((x,y)=>x[0]-y[0])
 const count=Math.min(most,order.length),who=Uint32Array.from({length:count},(_,k)=>order[k][1]),own=new Float32Array(3*count)
 for(let k=0;k<count;k++)own.set([.001*long[who[k]]*(.62+1.05*r()**2.2),r(),2*r()-1],3*k)
 return {who,own}
 },'mine')
 const g=new T.InstancedBufferGeometry(),count=who.length
 // One triangle, wide at the roots: the hairs in the middle are the longest.
 g.setIndex([0,1,2]);g.setAttribute('corner',new T.Float32BufferAttribute([-1.5,0,1.5,0,0,1.6],2))
 for(const name of ['position','normal','tangent','uv','skinIndex','skinWeight',...body.attributes.rest?['rest']:[],...body.attributes._hind0?['_hind0','_hind1','_hind2','_hind3']:[]]){
  const from=body.attributes[name] as T.BufferAttribute,size=from.itemSize,out=new (from.array.constructor as Float32ArrayConstructor)(count*size)
  for(let k=0;k<count;k++)for(let j=0;j<size;j++)out[k*size+j]=(from.array as Float32Array)[who[k]*size+j]
  g.setAttribute(name,new T.InstancedBufferAttribute(out,size,from.normalized))
 }
 g.setAttribute('tuft',new T.InstancedBufferAttribute(own,3))
 g.instanceCount=count;g.userData={part:'fur',haunch:body.userData.haunch,shoulder:body.userData.shoulder};built.set(body,g)
 return g
}
export function fur(root:T.Object3D,horse:T.SkinnedMesh){
 const found=furOf(horse.material as T.Material)
 if(!found||!horse.geometry.index||!horse.geometry.attributes.tangent)return
 const {material,eye}=found,shared=tufts(horse.geometry,bodyOf(horse.skeleton).feather),all=shared.instanceCount
 // The place in the list is this horse's own; the lists are everybody's.
 const g=new T.InstancedBufferGeometry();g.setIndex(shared.index);for(const [name,list] of Object.entries(shared.attributes))g.setAttribute(name,list)
 g.instanceCount=all;g.userData=shared.userData
 const o=new T.SkinnedMesh(g,material);o.name='Short hair';o.bind(horse.skeleton,horse.bindMatrix);o.frustumCulled=false;o.castShadow=false;o.receiveShadow=true
 root.add(o)
 const at=new T.Vector3(),mid=new T.Vector3(),back=new T.Matrix4(),head=horse.skeleton.getBoneByName('Poll')
 o.onBeforeRender=(_r,_s,camera)=>{
  at.setFromMatrixPosition(camera.matrixWorld);const zoom=3.2/camera.projectionMatrix.elements[5]
  mid.set(0,1.2,0).applyMatrix4(o.matrixWorld);let far=Math.max(.3,at.distanceTo(mid)-.9)
  if(head)far=Math.min(far,at.distanceTo(mid.setFromMatrixPosition(head.matrixWorld)))
  far*=zoom
  const brief=economy(false);economy(brief)
  const share=brief?0:1-ramp(far,near,gone)
  const count=Math.round(all*share**1.3)
  g.instanceCount=count
  if(!count)return
  at.applyMatrix4(back.copy(o.matrixWorld).invert());eye.value.set(at.x,at.y,at.z,1-ramp(far,.6*gone,gone))
 }
 return o
}
