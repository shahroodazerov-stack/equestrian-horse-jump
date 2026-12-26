// How a coat falls. A sleeve and a waist of real cloth find their folds themselves, and no line that somebody draws looks like that.
// So a coat was laid on a rider as cloth, a net of threads with their weight and their stiffness, and he was moved: from the
// canter, elbows low and elbows bent, to the leap (tools/assets/people/coat_fall.py). What is kept is how far the cloth lies from the smooth coat of
// the model, how steep it is there and how much of the sky the cloth beside it hides: five pictures for a man and five for a woman, layers beside the weaves (web/cloth.ts). The
// smooth coat takes its shape, its light and its shadow from them, and goes from one to the next with the ride.
import * as T from 'three'
import {weaves,COATS} from '../cloth'
import type {Suit} from '../people/suit'

// way: the line down the middle of each sleeve as it was sewn. fall: how much, the first layer, whether left and right are changed over, how
// far the trunk is in the leap. how: how far each elbow is bent, and how far each arm is in the leap.
export type Falls={way_:{value:T.Vector3[]},fall_:{value:T.Vector4},how_:{value:T.Vector4}}
const known=new WeakMap<Suit,T.Vector3[]>(),v3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
// The sum of squares is least where these hold: a small table solved by hand.
function solve(rows:readonly number[][],to:readonly T.Vector3[]):T.Vector3[]{
 const n=rows[0].length,m=Array.from({length:n},(_,i)=>[...Array.from({length:n},(_,j)=>rows.reduce((s,r)=>s+r[i]*r[j],0)),...(['x','y','z'] as const).map(c=>rows.reduce((s,r,k)=>s+r[i]*to[k][c],0))])
 for(let i=0;i<n;i++){const p=m[i][i];for(let j=i;j<n+3;j++)m[i][j]/=p;for(let k=0;k<n;k++)if(k!==i){const f=m[k][i];for(let j=i;j<n+3;j++)m[k][j]-=f*m[i][j]}}
 return m.map(r=>v3(r[n],r[n+1],r[n+2]))
}
// Seven vectors for each arm: where the line begins, which way it goes, how it bends (three), towards the crook, and across.
export function ways(suit:Suit):T.Vector3[]{
 const had=known.get(suit);if(had)return had;const {_rest:r,color:c}=suit.buffers,out:T.Vector3[]=[]
 for(const side of [-1,1]){
  const at:T.Vector3[]=[],arm:number[]=[]
  for(let i=0;i<r.count;i++){const a=(c.getY(i)-.2)*.8;if(Math.round(r.getW(i)*32.767)===0&&c.getW(i)<.25&&a>.09&&a<.52&&r.getZ(i)*side>0){at.push(v3(r.getX(i)*2,r.getY(i)*2,r.getZ(i)*2));arm.push(a)}}
  if(at.length<200){for(let i=0;i<7;i++)out.push(v3());continue}
  const [o,go]=solve(arm.map(a=>[1,a]),at),d=go.normalize(),off=at.map((p,i)=>p.clone().sub(o).dot(d)-arm[i]).sort((a,b)=>a-b)[at.length>>1];o.addScaledVector(d,off)
  const s=at.map(p=>p.clone().sub(o).dot(d)),q=at.map((p,i)=>p.clone().sub(o).addScaledVector(d,-s[i])),mid:T.Vector3[]=[],up:number[]=[],box=new T.Box3()
  for(let b=.10;b<.495;b+=.01){box.makeEmpty();let n=0;q.forEach((p,i)=>{if(Math.abs(s[i]-b)<.012){box.expandByPoint(p);n++}});if(n>12){mid.push(box.getCenter(v3()));up.push(b)}}
  const line=solve(up.map(b=>[1,b,b*b]),mid),e=line[2].clone().addScaledVector(d,-line[2].dot(d)).normalize();out.push(o,d,...line,e,v3().crossVectors(d,e).multiplyScalar(side))
 }
 known.set(suit,out);return out
}
export const falls=(suit:Suit,which:number,much:number):Falls=>({way_:{value:ways(suit)},fall_:{value:new T.Vector4(much,COATS+5*(which%2?0:1),which===2||which===3?1:0,0)},how_:{value:new T.Vector4()}})
const ramp=(x:number,a:number,b:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
// Elbows in degrees, 0 is straight. The arms against the trunk: how far each is away from hanging down along it, in degrees.
export function falling({fall_,how_}:Falls,bend:readonly [number,number],lift:readonly [number,number]){
 const up=lift.map(x=>ramp(x,20,48));fall_.value.w=(up[0]+up[1])/2
 how_.value.set((bend[0]-55)/40,(bend[1]-55)/40,up[0],up[1])
 for(const i of [0,1])how_.value.setComponent(i,Math.min(1.15,Math.max(-1,how_.value.getComponent(i))))
}
// The half of the range of each colour, as in coat_bake.py: slope round, metres a radian, slope along, and height in metres.
export const fallPars=`
 uniform vec3 way_[14];uniform vec4 fall_,how_;
 // Where a place lies in the pictures: how far round, in turns, and how far up, from 0 to 1. arm: 0 left, 1 right, -1 the trunk.
 vec2 placed_(vec3 q,int arm){
  if(arm<0)return vec2(atan(q.z/.20,(q.x-.03)/.13)/6.2831853,(q.y+.18)/.80);
  int k=7*arm;vec3 r=q-way_[k],d=way_[k+1];float s=dot(r,d),u=clamp(s,.08,.50);r-=s*d+way_[k+2]+u*(way_[k+3]+u*way_[k+4]);
  return vec2(atan(dot(r,way_[k+6]),dot(r,way_[k+5]))/6.2831853,clamp((s-.03)/.52,.004,.996));
 }
 // Slope round, slope along, height, and how much of the sky the folds beside it take away.
 vec4 told_(vec4 c){return vec4((c.rgb*255.-127.5)/127.5,1.-c.a);}
 vec4 fallen_(vec2 p,int arm,vec2 a,vec2 b){
  if(arm<0){
   if(fall_.z>.5){p.x=-p.x;a.x=-a.x;b.x=-b.x;}
   return told_(mix(textureGrad(weaves_,vec3(p,fall_.y),a,b),textureGrad(weaves_,vec3(p,fall_.y+1.),a,b),fall_.w))*vec4(fall_.z>.5?-.4712:.4712,1.,.030,1.)*fall_.x;
  }
  float far=float(fall_.z>.5?1-arm:arm),e=arm>0?how_.y:how_.x,l=arm>0?how_.w:how_.z;vec2 st=vec2(p.x,(p.y+far)*.5);a.y*=.5;b.y*=.5;
  vec4 low=told_(textureGrad(weaves_,vec3(st,fall_.y+2.),a,b)),bent=told_(textureGrad(weaves_,vec3(st,fall_.y+3.),a,b)),leap=told_(textureGrad(weaves_,vec3(st,fall_.y+4.),a,b));
  return mix(e<0.?low*(1.+.5*e):mix(low,bent,e),leap,l)*vec4(.4712,.65,.030,1.)*fall_.x;
 }
`
// How much of it there is. The folds run out before the hem of the skirts, where coat and lining meet, and before the cuff with its buttons.
const ends=(edge:string,y:string,arm:string)=>`(${arm}<0?max(smoothstep(.02,.18,${edge}),smoothstep(.02,.06,${y}))*smoothstep(-.02,.06,${y}):smoothstep(.55,1.,${edge}))`
export const fallEnds=ends('trim.r','q.y','arm_')
// In the vertex shader: along its normal, after the skirts of one who stands.
// `lift_` is how far, for whoever has to know where the cloth lay without its folds.
export const fallMove=`float lift_=0.;if(fall_.x>0.&&int(_rest.w*32.767+.5)==0&&color.a<.75){
  int a_=(color.g-.2)*.8>.035?(_rest.z>0.?1:0):-1;float e_=${ends('color.r','_rest.y*2.','a_')};
  lift_=e_*fallen_(placed_(_rest.xyz*2.,a_),a_,vec2(.002,0.),vec2(0.,.002)).z+(color.a>.25&&_rest.y<.2?.0022:0.);transformed+=objectNormal*lift_;}`   // the flaps of the pockets lie on it
// The shadow falls from the same folds.
export function fallShade(f:Falls){
 const m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,f,{weaves_:weaves})
  s.vertexShader='attribute vec4 color,_rest;uniform highp sampler2DArray weaves_;\n'+fallPars+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vec3 objectNormal=normal;\n'+fallMove)
 }
 m.customProgramCacheKey=()=>'coat-shade';return m
}
