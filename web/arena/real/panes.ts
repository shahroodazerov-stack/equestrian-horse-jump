// Clear glass before a room in which somebody sits. `front` in marquee.ts draws its panes as a closed skin, good for a box that one passes at
// thirty metres. A hall with glass on both sides is another thing: from the saddle one sees the tables, the people who stand up, and past
// them the trees on the other side, and all of it slides as one rides by. One draw for a whole house.
import * as T from 'three'
import type {Face} from '../joinery'
import {lot} from './garden'

export type Pane={f:Face,a:number,c:number,v0:number,v1:number,o:number}
// `dim` is the share of light that the sheet and its film keep back, `wide` the width of one sheet between two bars.
export function panes(to:T.Object3D,list:readonly Pane[],o:{dim?:number,wide?:number,tint?:number}={}){
 const p:number[]=[],n:number[]=[],c:number[]=[],{dim=.20,wide=1.25}=o
 for(const [k,q] of list.entries()){
  const m=Math.max(1,Math.round((q.c-q.a)/wide)),at=(u:number,v:number)=>q.f.at(u,v,q.o),z=q.f.at(0,0,0),e=q.f.at(0,0,1),out=[e[0]-z[0],0,e[2]-z[2]],side=[out[2],0,-out[0]]
  for(let i=0;i<m;i++){
   // No two sheets hang quite in one plane, so the sky breaks from one to the next.
   const a=q.a+(q.c-q.a)*i/m,b=q.a+(q.c-q.a)*(i+1)/m,s=.030*(lot(i,k,1901)-.5),t=.022*(lot(i,k,1902)-.5),d=.75+.6*lot(i,k,1903),N=[out[0]+s*side[0],t,out[2]+s*side[2]],w=[at(a,q.v0),at(b,q.v0),at(b,q.v1),at(a,q.v1)]
   for(const j of [0,1,2,0,2,3]){p.push(...w[j]);n.push(...N);c.push(d*(j<2?1.35:.85),0,0)}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('film',new T.Float32BufferAttribute(c,3))
 const m=new T.MeshStandardMaterial({name:'Clear glass',color:o.tint??0x20302f,transparent:true,premultipliedAlpha:true,depthWrite:false,roughness:.05,metalness:0,side:T.DoubleSide,envMapIntensity:1.15})
 m.onBeforeCompile=s=>{
  s.uniforms.dim={value:dim}
  s.vertexShader='attribute vec3 film;varying float dusty;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n dusty=film.x;')
  // What the glass gives back lies over what comes through it: the light is added whole, and only what is behind is dimmed.
  s.fragmentShader='uniform float dim;varying float dusty;\n'+s.fragmentShader.replace('#include <premultiplied_alpha_fragment>',`{float lean=1.-abs(dot(normalize(vViewPosition),normalize(normal)));gl_FragColor.a=clamp(dim*dusty+.05+.85*pow(lean,5.),0.,1.);}`)
 }
 m.customProgramCacheKey=()=>'clear-glass'
 const h=new T.Mesh(g,m);h.name='Clear glass';h.userData.whole=true;h.userData.noShadow=true;h.renderOrder=3;to.add(h);return h
}
