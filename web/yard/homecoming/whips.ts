// When he shakes himself the bones turn to and fro four times a second, and what lies loose on them comes after:
// the skin of neck and trunk slides a hand's breadth round him a quarter of a beat later and stands in folds, and the
// crest throws the mane over. Bones cannot do that. So coat, short hair and mane are moved here, before the bones
// take them along, all three by the same rule, or the hair would leave the skin.
import * as T from 'three'
import {shaking} from './rolling'
import type {Loose} from '../loose'

const skin=`
 // Ears first, then the shoulders, then the croup. x is the wave, y how strong it is there.
 vec2 shook(float x){float far=clamp((1.15-x)/1.95,0.,1.),u=shakeNow.x-.50*far,much=smoothstep(.02,.30,u)*(1.-smoothstep(.85,1.45,u));return vec2(${(2*Math.PI*shaking.beat).toFixed(3)}*shakeNow.x-.8-1.9*far,much*shakeNow.y);}
 // Skin sits tight on the legs and the face. On the throat and the belly there is most to spare.
 vec3 slides(vec3 p,inout vec3 n){
  float on=smoothstep(.84,1.06,p.y)*smoothstep(1.10,.92,p.x);if(on*shakeNow.y<=0.)return p;
  vec2 s=shook(p.x);float axis=1.22+1.27*max(0.,p.x-.50),y=p.y-axis,loose=mix(.75,1.25,smoothstep(.10,-.25,y)),turn=.17*on*loose*s.y*sin(s.x-1.35);
  // Folds that run slantwise round him, deepest while he turns back.
  float neck=smoothstep(.30,.62,p.x),f=p.x*46.+p.y*15.-s.x*.5,deep=.0052*on*s.y*mix(.45,1.,neck)*(.55+.45*cos(s.x-1.35))*smoothstep(.02,.12,abs(p.z)+.05);
  vec3 q=p+n*deep*sin(f);n=normalize(n-vec3(46.,15.,0.)*deep*cos(f)*.75);
  float c=cos(turn),i=sin(turn);q.yz=vec2(axis+(q.y-axis)*c-q.z*i,q.z*c+(q.y-axis)*i);n.yz=vec2(n.y*c-n.z*i,n.z*c+n.y*i);return q;
 }`
export function whips(l:Loose){
 const now={value:new T.Vector2()},undo:(()=>void)[]=[]
 const takes=(m:T.Material,more:string)=>{
  const before=m.onBeforeCompile,key=m.customProgramCacheKey
  m.onBeforeCompile=(s,r)=>{before.call(m,s,r);s.uniforms.shakeNow=now
   s.vertexShader='uniform vec2 shakeNow;\n'+skin+'\n'+s.vertexShader.replace('#include <skinnormal_vertex>',`vec3 loose_=slides(position,objectNormal);${more}\n#include <skinnormal_vertex>`).replace('#include <skinning_vertex>','transformed+=loose_-position;\n#include <skinning_vertex>')}
  m.customProgramCacheKey=()=>key.call(m)+'-whips';m.needsUpdate=true;undo.push(()=>{m.onBeforeCompile=before;m.customProgramCacheKey=key})
 }
 takes(l.material,'')
 const hair=(m:T.Material)=>{
  const before=m.onBeforeCompile,key=m.customProgramCacheKey
  m.onBeforeCompile=(s,r)=>{before.call(m,s,r);s.uniforms.shakeNow=now;s.vertexShader='uniform vec2 shakeNow;\n'+skin+'\n'+s.vertexShader.replace('#include <project_vertex>',`if(shakeNow.y>0.){float w_=position.x;vec2 s_=shook(transformed.x);float late_=s_.x-1.35-1.9*w_-.55*sin(transformed.x*31.+place.x*.7);
   transformed+=s_.y*vec3(.030*w_*sin(late_*.5+place.x),(.004+.080*w_)*(.25+.75*abs(cos(late_))),(.020+.150*w_*w_)*sin(late_));}\n#include <project_vertex>`)}
  m.customProgramCacheKey=()=>key.call(m)+'-whips';m.needsUpdate=true;undo.push(()=>{m.onBeforeCompile=before;m.customProgramCacheKey=key})
 }
 const seen=new Set<T.Material>()
 l.root.traverse(o=>{
  if(!(o instanceof T.Mesh)||seen.has(o.material as T.Material))return;const m=o.material as T.Material
  if(o.name==='Short hair'&&m!==l.material){seen.add(m);takes(m,'')}
  // The mane of single hairs is laid anew from the neck in every picture and knows no bones, so it is thrown over by itself, in the
  // same beat: the root goes with the skin, the tip comes after it and overshoots.
  if(o.name==='Mane strands'||o.name==='Mane locks'){seen.add(m);hair(m)}
  if(!(o instanceof T.SkinnedMesh))return
  // The hair is fast at the root and late at the tip. At the turn it stands out from the crest and falls to the other side.
  if(/^(long|lock|mane|forelock)$/.test(o.name)){seen.add(m);takes(m,`{float w_=color.a;vec2 s_=shook(position.x);float late_=s_.x-1.7-1.5*w_-.35*sin(position.x*31.+color.r*5.);
   loose_+=w_*s_.y*vec3(.030*sin(late_*.5+color.r*6.),.075*(.35+.65*abs(cos(late_))),.105*sin(late_));}`)}
 })
 // `u` are the seconds since he began to shake himself.
 return {step(u:number){now.value.set(u,u>=0&&u<shaking.long+.2?1:0)},dispose(){for(const f of undo)f()}}
}
