// What there is between him and the straw. `reach` says where all of him is, so that the bed can
// give way under it and knows how fast he goes. And wherever his skin has been down in the straw
// some of it stays on him: each stalk sits at one place of the skin and goes with it, until he
// shakes himself, and then most of them fly.
import * as T from 'three'
import {V,mix,rand} from '../../mesh'
import {ease,type Loose} from '../loose'
import type {Ball} from './litter'

const {PI,sin,cos,abs,max}=Math
type Pose=ReturnType<Loose['pose']>
export type Touch=Ball&{v:T.Vector3}   // a foot also treads the straw flat about it
// Balls in the trunk, the hips and the neck of a horse that stands: x, y, how thick.
const trunk=[[.50,1.03,.265],[.27,1.02,.285],[.03,1.03,.30],[-.20,1.05,.30],[-.38,1.08,.27],[.48,1.25,.25],[.24,1.25,.27],[0,1.25,.27],[-.25,1.26,.27],[.42,1.42,.14]] as const
const hips=[[-.62,1.25,.27],[-.60,1.05,.24],[-.80,1.27,.19]] as const
const neck=[[2,.72,1.45,.155],[3,.78,1.56,.140],[4,.84,1.68,.125],[5,.92,1.80,.115],[6,.99,1.92,.108]] as const
const head=[[1.12,1.93,.115],[1.22,1.76,.112],[1.32,1.62,.080],[1.40,1.50,.058]] as const
const thick=[.13,.085,.055,.045,.050]
export function reach(){
 const all:Touch[]=[],m=new T.Matrix4(),q=V();let fresh=true
 const put=(i:number,r:number,dt:number)=>{const b=all[i]??={p:q.clone(),r,v:V()};if(fresh||dt<=0)b.v.set(0,0,0);else b.v.subVectors(q,b.p).divideScalar(dt);b.p.copy(q);b.r=r}
 return {
  // `to` goes from the world into the box.
  of(pose:Pose,to:T.Matrix4,dt:number):readonly Touch[]{
   let i=0;m.multiplyMatrices(to,pose.root)
   for(const [x,y,r] of trunk){q.set(x,y,0).applyMatrix4(pose.trunk).applyMatrix4(m);put(i++,r,dt)}
   for(const [x,y,r] of hips){q.set(x,y,0).applyMatrix4(pose.hips).applyMatrix4(m);put(i++,r,dt)}
   for(const [k,x,y,r] of neck){q.set(x,y,0).applyMatrix4(pose.neck[k]).applyMatrix4(m);put(i++,r,dt)}
   for(const [x,y,r] of head){q.set(x,y,0).applyMatrix4(pose.face).applyMatrix4(m);put(i++,r,dt)}
   for(const line of pose.points)for(let j=1;j<4;j++)for(let k=0;k<3;k++){const u=k/3;q.copy(line[j]).lerp(line[j+1],u).applyMatrix4(m);put(i++,mix(thick[j],thick[j+1],u),dt)}
   for(const line of pose.points){q.copy(line[4]).applyMatrix4(m);put(i,.048,dt);all[i++].foot=true}
   fresh=false;return all
  }
 }
}
export type Clings=ReturnType<typeof clings>
export function clings(l:Loose,light:T.Object3D,shape:T.BufferGeometry,few:boolean){
 const g=l.limber((light.getObjectByName('Thalia') as T.Mesh).geometry),P=g.attributes.position,N=g.attributes.normal,I=g.attributes.skinIndex,W=g.attributes.skinWeight,r=rand(733)
 const most=few?90:300,stuff=new T.MeshStandardMaterial({color:0xffffff,roughness:.6}),mesh=new T.InstancedMesh(shape,stuff,most);mesh.name='straw on him';mesh.castShadow=!few;mesh.receiveShadow=true;mesh.frustumCulled=false;l.root.add(mesh)
 // Back, flanks, neck and croup, more of it above than below, and nothing on the legs and the face.
 const c=new T.Color(),p=V(),n=V(),a=V(),s=V(),o=V(),e=new T.Matrix4(),m=new T.Matrix4(),none=new T.Matrix4().makeScale(0,0,0)
 type Stuck={v:number,on:T.Matrix4,x:number,chance:number,state:0|1|2,stays:boolean}
 const all:Stuck[]=[]
 for(let tries=0;all.length<most&&tries<4e4;tries++){
  const v=Math.floor(r()*P.count);p.fromBufferAttribute(P,v);if(p.y<.98||p.x>1.02||p.x<-1.0||p.y<1.15&&r()<.6||all.some(q=>o.setFromMatrixPosition(q.on).distanceToSquared(p)<.0009))continue
  // It lies along the hair more often than across it, and one end stands off.
  n.fromBufferAttribute(N,v).normalize();const t=PI*(r()+r()-1)*.75;a.set(-cos(t),-sin(t),.3*(r()-.5));a.addScaledVector(n,-a.dot(n)).normalize().addScaledVector(n,.05+.28*r()**2).normalize();s.crossVectors(a,n).normalize();n.crossVectors(s,a)
  const long=mix(.045,.17,r()**1.3),leaf=r()<.25,w=leaf?mix(.20,.36,r()):mix(.11,.18,r()),h=leaf?.06:w;o.copy(p).addScaledVector(n,.003+.004*r()).addScaledVector(a,.42*long)
  all.push({v,on:new T.Matrix4().set(a.x*long,n.x*h,s.x*w,o.x,a.y*long,n.y*h,s.y*w,o.y,a.z*long,n.z*h,s.z*w,o.z,0,0,0,1),x:p.x,chance:r(),state:0,stays:r()<.13})
  const k=mix(.6,1.1,r());mesh.setColorAt(all.length-1,r()<.2?c.setRGB(.46*k,.37*k,.235*k):c.setRGB(.38*k,.27*k,.120*k))
 }
 all.forEach((_,i)=>mesh.setMatrixAt(i,none))
 const carry=(v:number,b:T.Matrix4[])=>{const d=e.elements;d.fill(0);for(let k=0;k<4;k++){const w=W.getComponent(v,k);if(!w)continue;const q=b[I.getComponent(v,k)].elements;for(let i=0;i<16;i++)d[i]+=w*q[i]}return e}
 let on=0
 return {
  mesh,get count(){return on},
  // `under` says how deep a place of the world is in the straw. `shakes` are the seconds since he
  // began to shake himself, or less than nought. What flies off then is handed to `off`.
  step(under:(p:T.Vector3)=>number,shakes:number,off:(at:T.Vector3,out:T.Vector3)=>void){
   const b=l.skeleton.bones.map(q=>q.matrix);on=0
   all.forEach((q,i)=>{
    if(q.state===2){mesh.setMatrixAt(i,none);return}
    m.multiplyMatrices(carry(q.v,b),q.on)
    if(q.state===0){o.setFromMatrixPosition(m).applyMatrix4(l.root.matrix);if(under(o)>-.01&&q.chance<.86)q.state=1;else{mesh.setMatrixAt(i,none);return}}
    // The shake goes from the ears to the tail, and what sits loosest goes first.
    else if(shakes>0&&!q.stays&&shakes>mix(1.25,.22,ease((q.x+.95)/1.95))+.75*q.chance){q.state=2;o.setFromMatrixPosition(m).applyMatrix4(l.root.matrix);n.set(m.elements[4],m.elements[5],m.elements[6]).transformDirection(l.root.matrix);off(o,n);mesh.setMatrixAt(i,none);return}
    on++;mesh.setMatrixAt(i,m)
   })
   mesh.instanceMatrix.needsUpdate=true
  },
  dispose(){l.root.remove(mesh);stuff.dispose();mesh.dispose()}
 }
}
void sin;void abs;void max
