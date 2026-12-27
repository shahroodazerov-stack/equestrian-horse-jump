// An ear that lies back. The joint at its root can lean the shell a little, as it does all day long, but not
// lay it down: turned by more than a right angle about one point the skin round the root shuts like a sweet
// paper. And how far it has to go depends on the head. An ear that is flat lies along the crest, so with the
// nose up it stands quite another way on the skull than with the nose in.
//
// So the shell is folded here, before the joints carry it: the tilt runs in over eleven centimetres from the
// cushion up, the twist over as much, for in a shorter bend the skin on its inner side comes out through the
// shell. The cushion at the root is pressed flat first, and the crest behind the poll says where to. Half back
// he listens to his rider: the shell has turned round and leans back by a third of a right angle, so that one sees it
// from the first row as well. By a fifth its outline from in front was that of a pricked ear.
// pair.ts gives the number of the mood, 0 as it is built to -1 flat. Coat, short hair and shadow go
// through the same lines, and nothing remembers the last picture.
import * as T from 'three'
import {clip} from '../mesh'
import {turned} from './creases'
import {fit} from '../fit'
import type {Build} from './build'

const smooth=(x:number)=>{const t=clip(x);return t*t*(3-2*t)},deg=Math.PI/180
// The standing ear, right side: from the root to the tip, and where its opening looks.
const along=[.67159,.686069,.27976] as const,opens=[.6419,-.7273,.2428] as const
const PHI=Math.atan2(along[1],along[0]),out=[along[1]*opens[2]-along[2]*opens[1],along[2]*opens[0]-along[0]*opens[2],along[0]*opens[1]-along[1]*opens[0]] as const
// For each ear: how far it tilts back and how far its tip stands out, how far it is turned about itself, how flat it is pressed.
// Then the root of the right ear of this body, and for each ear how this horse carries it when nothing is the matter: tilt, out, turned.
export type Ears=Float32Array
export const upright=():Ears=>new Float32Array([0,along[2],0,0,0,along[2],0,0,fit.ear[0],fit.ear[1],Math.abs(fit.ear[2]),0,0,0,0,0,0])
// The ears of one body. One hangs them out to the side like a mule, one has them straight up, one keeps the left ear with whoever stands
// behind her. Pricked ears are nearly alike on all of them, and so are flat ones.
// leans: how far the tips stand out beyond that of the sculpture as long as nothing is the matter: in films from a helmet 1.7 breadths of the
// neck lie between them, and at a fence hardly less: seen from behind a pricked ear still points outward.
const leans=.27
export function carried(now:Ears,root:readonly number[],b:Readonly<Build>):Ears{
 // The sculpture held them like a rabbit, side by side. From the saddle a living horse shows a wide V, and no two ears of one stand alike.
 // But farther out than this they are the horns of a cow, and that goes for the one who hangs hers as well.
 const own_=Math.sin(1.3+9.7*b.ear+5.3*b.shell+3.1*b.apart+2*b.tips)
 now.set([root[0],root[1],Math.abs(root[2])],8)
 for(let j=0;j<2;j++){const behind=Math.max(0,j?-b.listens:b.listens),lop=b.lop,odd=(j?1:-1)*own_;now.set([(lop>0?.04:.10)*lop+.30*behind+.035*odd,Math.min(.37,leans+(lop>0?.32-.6*leans:.17)*lop+.05*behind+.030*odd),(b.turned>0?-.65:-.40)*b.turned-.60*behind-.13*odd-.05],11+3*j);lay(now,j,0,0)}
 return now
}
const known=new WeakMap<T.Skeleton,Ears>()
export const earsOf=(k:T.Skeleton)=>{let e=known.get(k);if(!e)known.set(k,e=upright());return e}
// What a shader takes from them: name them once, they stay the same numbers.
export const earUniforms=(now:Ears,bone:{value:number})=>({earNow:{value:now.subarray(0,8)},earRoot:{value:now.subarray(8,11)},earBone:bone})
// e is the mood of this ear, head how far the head is turned against the neck since he stood at rest, nose up above
// nought, other the mood of the other ear. A horse pins both ears or none: one that goes back alone is for the rider, and stands.
export function lay(now:Ears,j:number,e:number,head:number,other=e){
 const t=clip(-e),flat=smooth((t-.45)/.55)*smooth((-Math.max(e,other)-.50)/.38)
 // Along the crest behind the poll. With his nose in the neck bulges there, and the ear lies on top of that.
 const crest=(186+Math.max(-30,Math.min(8,78*head)))*deg-head
 now[4*j]=Math.min(160*deg,crest-PHI)*flat+34*deg*smooth(t/.55)*(1-flat)
 now[4*j+1]=along[2]+(.19+.40*Math.max(0,-head-.10)-along[2])*flat+.10*smooth(t/.5)*(1-flat)
 now[4*j+2]=-85*deg*smooth(t/.62);now[4*j+3]=flat
 const own=(1-smooth(t/.62))*(1-.38*smooth(Math.max(0,e)));for(let k=0;k<3;k++)now[4*j+k]+=own*now[11+3*j+k]
}
const t_={x:0,y:0}
// The angle of the head against the neck out of two matrices.
export const nodded=(neck:T.Matrix4,head:T.Matrix4)=>turned({matrixWorld:neck} as T.Bone,{matrixWorld:head} as T.Bone,t_).x*deg
const f=(n:number)=>{const s=n.toFixed(5).replace(/0+$/,'');return s==='-0.'?'0.':s},v=(a:readonly number[])=>`vec3(${a.map(f).join()})`
const pressed=.72,narrow=.60,lift=[-.010,.021,.008]
// earRoot is where the ear of this body stands, earBone the number of the left joint: the right one comes after it.
export const earPars=`
 uniform vec4 earNow[2];uniform vec3 earRoot;uniform float earBone;
 vec3 earLean(vec3 v,vec4 now,float tilt_,float twist_){
  const vec3 a=${v(along)};float b=now.z*twist_,c=cos(b),s=sin(b);v=v*c+cross(a,v)*s+a*dot(a,v)*(1.-c);
  // Out of the frame of the standing ear into that of the one laid back.
  v=vec3(${f(Math.cos(PHI))}*v.x+${f(Math.sin(PHI))}*v.y,${f(-Math.sin(PHI))}*v.x+${f(Math.cos(PHI))}*v.y,v.z);
  float z=${f(along[2])};c=sqrt(1.-z*z);v=vec3(c*v.x+z*v.z,v.y,c*v.z-z*v.x);
  z=mix(z,now.y,tilt_);c=sqrt(1.-z*z);v=vec3(c*v.x-z*v.z,v.y,c*v.z+z*v.x);
  b=${f(PHI)}+now.x*tilt_;c=cos(b);s=sin(b);return vec3(c*v.x-s*v.y,s*v.x+c*v.y,v.z);}
 void earFold(inout vec3 p,inout vec3 N,inout vec3 along_){
  if(position.x<.98||position.y<1.88)return;
  float side=position.z<0.?-1.:1.;vec4 now=side<0.?earNow[0]:earNow[1];if(abs(now.x)+abs(now.z)+abs(now.y-.27976)<.0005)return;
  float on=smoothstep(0.,.5,dot(skinWeight,1.-step(.5,abs(skinIndex-(earBone+(side<0.?0.:1.))))));if(on<=0.)return;
  const vec3 a=${v(along)},o=${v(opens)},w=${v(out)};vec3 S=vec3(1.,1.,side),d=(p-vec3(earRoot.xy,earRoot.z*side))*S;
  float u=dot(d,a),tilt_=on*smoothstep(-.026,.084,u),twist_=on*smoothstep(-.010,.100,u),press_=now.w*on*smoothstep(-.030,.015,u)*(1.-.35*smoothstep(.06,.14,u));
  d-=press_*(${f(pressed)}*o*dot(d,o)+${f(narrow)}*(1.-smoothstep(.05,.10,u))*w*dot(d,w));
  p=vec3(earRoot.xy,earRoot.z*side)+S*(earLean(d,now,tilt_,twist_)+now.w*tilt_*${v(lift)});
  N=S*earLean(N*S,now,tilt_,twist_);along_=S*earLean(along_*S,now,tilt_,twist_);}
`
// A knitted bonnet has sleeves for the ears. It hangs on the same joints as the skin (cap-fit.ts), so its sleeves are laid back
// with them, and their shadow too. Call it once, before the first picture.
export function sleeved(cap:T.SkinnedMesh){
 const bone={value:cap.skeleton.bones.findIndex(b=>b.name==='LEar')},own=earUniforms(earsOf(cap.skeleton),bone),m=cap.material as T.Material,old=m.onBeforeCompile,name=m.customProgramCacheKey()
 const fold=(shader:T.WebGLProgramParametersWithUniforms)=>{
  Object.assign(shader.uniforms,own)
  shader.vertexShader=earPars+shader.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n vec3 ear_=position,way_=vec3(0.);earFold(ear_,objectNormal,way_);')
   .replace('#include <begin_vertex>','#include <begin_vertex>\n transformed+=ear_-position;')
 }
 m.onBeforeCompile=(shader,r)=>{old.call(m,shader,r);fold(shader)};m.customProgramCacheKey=()=>name+'-ears'
 const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
 d.onBeforeCompile=shader=>{Object.assign(shader.uniforms,own);shader.vertexShader=earPars+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n {vec3 n_=vec3(0.),t_=vec3(0.);earFold(transformed,n_,t_);}')}
 d.customProgramCacheKey=()=>'cap-ears-depth';cap.customDepthMaterial=d
}
// The same in numbers for a point of the shell itself, out of the frame of the root, for tests: the standing head.
export function folded(now:ArrayLike<number>,j:number,p:readonly [number,number,number]):[number,number,number]{
 const side=j?1:-1,step=(a:number,b:number,x:number)=>smooth((x-a)/(b-a)),dot=(q:readonly number[],r:readonly number[])=>q[0]*r[0]+q[1]*r[1]+q[2]*r[2]
 let d=[p[0],p[1],p[2]*side];const u=dot(d,along),tilt=step(-.026,.084,u),twist=step(-.01,.1,u),[al,z1,be,fl]=[0,1,2,3].map(k=>now[4*j+k])
 const press=fl*step(-.03,.015,u)*(1-.35*step(.06,.14,u)),x=dot(d,opens),y=dot(d,out);d=d.map((q,k)=>q-press*(pressed*opens[k]*x+narrow*(1-step(.05,.1,u))*out[k]*y))
 const q=new T.Vector3(...d as [number,number,number]).applyAxisAngle(new T.Vector3(...along).normalize(),be*twist),Z=new T.Vector3(0,0,1),Y=new T.Vector3(0,1,0)
 q.applyAxisAngle(Z,-PHI).applyAxisAngle(Y,Math.asin(along[2])).applyAxisAngle(Y,-Math.asin(along[2]+(z1-along[2])*tilt)).applyAxisAngle(Z,PHI+al*tilt)
 return [q.x+fl*tilt*lift[0],q.y+fl*tilt*lift[1],side*(q.z+fl*tilt*lift[2])]
}
