// Cloth that is tied at its corners and still moves: sails over a terrace, the roof of a tent, a net. The wind lifts the belly of it and
// lets it fall, a ripple runs through, the corners stay where the ropes hold them.
//
//   const move=airy(mesh,(x,y,z)=>how much of `reach` this point gives, from 0 at a rope to 1,{reach:.16,wind:[1,.3]})
//   return {...,step:s=>move(s[0]/120)}
//
// `mesh` is what settle() has left of a body that holds the cloth and nothing else. The card moves it, nothing is sent again.
import * as T from 'three'
export function airy(mesh:T.Mesh,give:(x:number,y:number,z:number)=>number,o:{reach:number,wind?:readonly [number,number]}){
 const p=mesh.geometry.attributes.position,a=new Float32Array(p.count),now={value:0},was=mesh.material as T.MeshStandardMaterial,m=was.clone(),w=o.wind??[1,.3],l=Math.hypot(...w)
 for(let i=0;i<p.count;i++)a[i]=Math.max(0,Math.min(1,give(p.getX(i),p.getY(i),p.getZ(i))))
 mesh.geometry.setAttribute('give',new T.BufferAttribute(a,1))
 // A copy of a material loses its lines of shader.
 m.onBeforeCompile=(s,r)=>{
  was.onBeforeCompile.call(was,s,r);s.uniforms.airy_=now;s.uniforms.blows_={value:new T.Vector3(w[0]/l,w[1]/l,o.reach)}
  // Three waves that never come together the same way twice, and a gust that crosses the whole place.
  s.vertexShader=`attribute float give;uniform float airy_;uniform vec3 blows_;
   vec3 wafted_(vec3 p){vec2 d=blows_.xy,e=vec2(-d.y,d.x);float s=dot(p.xz,d),c=dot(p.xz,e),gust=.55+.45*sin(airy_*.37-s*.045+1.7*sin(airy_*.093+c*.03));
    float A=s*.42-airy_*1.55+c*.17,B=s*.95-airy_*2.7-c*.38+1.3,C=c*.61+airy_*1.05+s*.21;
    float h=.62*sin(A)+.26*sin(B)+.34*sin(C)+.45*sin(airy_*.61+s*.06);vec2 g=.62*cos(A)*vec2(.42,.17)+.26*cos(B)*vec2(.95,-.38)+.34*cos(C)*vec2(.21,.61);
    return vec3(h,g.x*d+g.y*e)*gust*blows_.z*give;}
  `+s.vertexShader
   .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvec3 waft_=wafted_(position);objectNormal=normalize(objectNormal-sign(objectNormal.y+1e-4)*vec3(waft_.y,0.,waft_.z));')
   .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.y+=waft_.x;')
 }
 const key=was.customProgramCacheKey;m.customProgramCacheKey=()=>key.call(was)+' moves in the wind'
 mesh.material=m;return (seconds:number)=>{now.value=seconds}
}
