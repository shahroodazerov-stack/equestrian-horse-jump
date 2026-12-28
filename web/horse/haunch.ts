// Flesh over a shut hip and stifle. Joints alone draw the skin along an average: with the
// hind leg under him the thigh stood round like a ball and closed over the gaskin with a hem.
// tools/assets/horse/haunch.py filled the hind quarter with flesh and looked where it goes in
// forty moments of a ride. What it found lies in body.glb as three shapes, _hind0 to _hind3:
// how far each point of the skin moves before the joints carry it, and how its normal leans.
// Here the angles of thigh and shin say how much of each. Coat, short hair and shadow go
// through the same function. A horse that stands has nought of all three.
// The foreleg has three of its own (tools/assets/horse/shoulder.py): the big muscle between blade and elbow shortens and gets
// thick when the elbow swings up, where the joints alone laid the skin in a ledge. No point of the skin is moved by both legs
// of one side, so they lie in the same four numbers of a point, the fore ones ahead of the middle of the horse.
import * as T from 'three'
import {turned} from './creases'
import {earPars,earUniforms,earsOf} from './ears'

export type Table={far:number,steep:number,turn:number[][],centres:number[][],wide:number}
export type Fore=Pick<Table,'turn'|'centres'|'wide'>
export const hinds=()=>new Float32Array(12)
const known=new WeakMap<T.Skeleton,(T.Bone|undefined)[]>(),fores=new WeakMap<T.Skeleton,(T.Bone|undefined)[]>(),t={x:0,y:0},within=(v:number,a:number,b:number)=>v<a?a:v>b?b:v
// The three shares of the left hind leg, then those of the right one, and the same for the forelegs.
export function haunch(skeleton:T.Skeleton,g:T.BufferGeometry,out:Float32Array){
 const table=(g.userData as {haunch?:Table}).haunch;if(!table||!g.attributes._hind0)return out.fill(0)
 let b=known.get(skeleton);if(!b)known.set(skeleton,b=['Pelvis','LHUpper','LHLower','RHUpper','RHLower'].map(n=>skeleton.bones.find(q=>q.name===n)))
 for(let i=0;i<2;i++){
  const u=within(turned(b[0],b[1+2*i],t).x,-72,42),l=within(turned(b[0],b[2+2*i],t).x,-115,42),n=table.centres.length,k=3*i;out[k]=out[k+1]=out[k+2]=0
  // Hills over the two angles, each less what the standing horse has of it, and the angles.
  for(let j=0;j<n+2;j++){
   const [a,c]=table.centres[j]??[],v=j===n?u/50:j===n+1?l/50:Math.exp(-((u-a)**2+(l-c)**2)/(2*table.wide**2))-Math.exp(-(a*a+c*c)/(2*table.wide**2)),w=table.turn[j]
   out[k]+=v*w[0];out[k+1]+=v*w[1];out[k+2]+=v*w[2]
  }
 }
 const fore=(g.userData as {shoulder?:Fore}).shoulder;if(!fore)return out.fill(0,6)
 let q=fores.get(skeleton);if(!q){const of=(n:string)=>skeleton.bones.find(b=>b.name===n);fores.set(skeleton,q=[of('Chest')??of('Spine'),...['LFUpper','LFLower','LFBlade','RFUpper','RFLower','RFBlade'].map(of)])}
 for(let i=0;i<2;i++){
  const u=within(turned(q[0],q[1+3*i],t).x,-45,60),l=within(turned(q[0],q[2+3*i],t).x,-45,125),s=within(turned(q[0],q[3+3*i],t).x,-40,40),n=fore.centres.length,k=6+3*i,f=1/(2*fore.wide**2);out[k]=out[k+1]=out[k+2]=0
  for(let j=0;j<n+3;j++){
   const c=fore.centres[j],w=fore.turn[j],v=c?Math.exp(-((u-c[0])**2+(l-c[1])**2)*f)-Math.exp(-(c[0]**2+c[1]**2)*f):(j===n?u:j===n+1?l:s)/50
   out[k]+=v*w[0];out[k+1]+=v*w[1];out[k+2]+=v*w[2]
  }
 }
 return out
}
export const sizes=(g:T.BufferGeometry,out:T.Vector2)=>{const q=(g.userData as {haunch?:Table}).haunch;return out.set(q?.far??0,q?.steep??0)}
// hindMove is the way in metres, hindLean the lean along the hair and across it.
export const haunchPars=`
 attribute vec4 _hind0,_hind1,_hind2,_hind3;uniform float hindNow[12];uniform vec2 hindSize;
 // Between the thighs the skin goes with both legs, on the middle line with each by half.
 vec3 hindShare(vec3 p){float r=smoothstep(-.045,.045,p.z);return p.x>0.?mix(vec3(hindNow[6],hindNow[7],hindNow[8]),vec3(hindNow[9],hindNow[10],hindNow[11]),r):mix(vec3(hindNow[0],hindNow[1],hindNow[2]),vec3(hindNow[3],hindNow[4],hindNow[5]),r);}
 vec3 hindMove(vec3 k){return hindSize.x*(k.x*_hind0.xyz+k.y*_hind1.xyz+k.z*_hind2.xyz);}
 vec3 hindLean(vec3 k,vec3 N,vec4 along){vec2 a=hindSize.y*(k.x*vec2(_hind0.w,_hind1.w)+k.y*vec2(_hind2.w,_hind3.x)+k.z*_hind3.yz);return normalize(N+a.x*along.xyz+a.y*cross(N,along.xyz));}
`
// The shadow is thrown by the same leg. It is drawn before the coat and so asks the joints itself.
export function haunchShadow(horse:T.SkinnedMesh){
 const now=hinds(),size=new T.Vector2()
 const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
 d.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,earUniforms(earsOf(horse.skeleton),{value:horse.skeleton.bones.findIndex(b=>b.name==='LEar')}),{hindNow:{get value(){return haunch(horse.skeleton,horse.geometry,now)}},hindSize:{get value(){return sizes(horse.geometry,size)}}})
  shader.vertexShader=haunchPars+earPars+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n {vec3 n_=vec3(0.),t_=vec3(0.);earFold(transformed,n_,t_);}transformed+=hindMove(hindShare(position));')
 }
 d.customProgramCacheKey=()=>'haunch-ears-depth-2';horse.customDepthMaterial=d
}
// The same in numbers: where point i of the standing horse lies before the joints carry it.
export function rested(g:T.BufferGeometry,now:ArrayLike<number>,i:number,out:T.Vector3){
 const a=g.attributes,q=(g.userData as {haunch?:Table}).haunch;out.fromBufferAttribute(a.position,i);if(!q||!a._hind0)return out
 const e=within((out.z+.045)/.09,0,1),r=e*e*(3-2*e),k=out.x>0?6:0;for(let j=0;j<3;j++){const h=a['_hind'+j],w=(now[k+j]*(1-r)+now[k+3+j]*r)*q.far;out.x+=w*h.getX(i);out.y+=w*h.getY(i);out.z+=w*h.getZ(i)}
 return out
}
