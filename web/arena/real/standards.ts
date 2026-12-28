// Flags on tall poles, as they stand along a ring: the cloth of every nation from flags.ts on one sheet, each
// in its own wind. step(tick) moves them.
import * as T from 'three'
import {flag} from '../../flags'
import {canvasTexture,group,rand} from '../../mesh'
import type {P3} from '../body'
import {paint} from '../surfaces'
import type {Works} from './works'

export type Standard={x:number,z:number,h:number,team:string,wide?:number,ground?:number,pole?:number,lean?:number}
// A pole with an empty `team` stands bare.
// `own` paints the flags that no nation has: that of a club, of a town, on 60 by 40.
export function standards(k:Works,list:readonly Standard[],wind=.9,own_:Record<string,(c:CanvasRenderingContext2D)=>void>={}){
 const {b,low,stage:{root}}=k,flown=list.filter(f=>f.team),teams=[...new Set(flown.map(f=>f.team))],cols=6,rows=Math.ceil(teams.length/cols),W=192,H=128,r=rand(811),time={value:0}
 for(const f of list){const y=f.ground??0,c=paint('steel',f.pole??0xeceeec),top=y+f.h,l=f.lean??0,at=(v:number):P3=>[f.x+l*(v-y)/f.h,v,f.z];b.pipe(c,[at(y),at(y+f.h*.5),at(top)],.055,low?5:9,.03);b.turn(paint('zinc',0xc9cdcf),f.x+l,f.z,[[0,top+.01],[.05,top+.05],[.055,top+.09],[0,top+.14]],low?5:8);b.slab(paint('zinc',0x9aa0a3),f.x,y+.02,f.z,.3,.04,.3,'b');if(!low)b.pipe(paint('fibre',0xdcdcd6),[at(y+1.1),at(top-.1)],.006,3)}
 const map=canvasTexture(cols*W,rows*H,c=>teams.forEach((t,i)=>{c.save();c.translate(i%cols*W,Math.floor(i/cols)*H);c.scale(W/60,H/40);if(own_[t])own_[t](c);else flag(c,t);c.restore()}))
 const g=new T.PlaneGeometry(1,1,low?5:14,low?1:4).translate(.5,-.5,0),n=flown.length,from=new Float32Array(3*n),part=new Float32Array(2*n),size=new Float32Array(3*n)
 flown.forEach((f,i)=>{const q=teams.indexOf(f.team),w=f.wide??1.8;from.set([f.x+(f.lean??0),(f.ground??0)+f.h-.12,f.z],3*i);part.set([(q%cols)/cols,1-Math.floor(q/cols)/rows],2*i);size.set([w,w/1.5,r()*6.3],3*i)})
 const own=new T.InstancedBufferGeometry();own.index=g.index;for(const a of ['position','normal','uv'])own.setAttribute(a,g.getAttribute(a));own.instanceCount=n
 own.setAttribute('from_',new T.InstancedBufferAttribute(from,3));own.setAttribute('part_',new T.InstancedBufferAttribute(part,2));own.setAttribute('size_',new T.InstancedBufferAttribute(size,3))
 // The cloth hangs from its hoist and is blown out as far as the wind allows. Folds run from the hoist to the fly.
 const move=`uniform float time_,wind_;attribute vec3 from_,size_;attribute vec2 part_;
  vec3 fly_(vec3 p){float x=p.x,t=time_*(1.25+.3*sin(size_.z*3.))+size_.z,gust=.62+.38*sin(time_*.37+size_.z*.9)*sin(time_*.13+1.+size_.z*.4),k=wind_*gust;
   float fall=(1.-k)*1.25+.10,a=-fall*(.35+.65*x),wave=sin(x*7.2-t*4.6+p.y*1.3)*.085*x+sin(x*13.-t*7.7)*.022*x;
   vec2 along=vec2(cos(a),sin(a));float way=-.55+.25*sin(time_*.21+size_.z*.4)+.30*sin(size_.z*2.7);
   vec3 q=vec3(along.x*x*size_.x,along.y*x*size_.x*.8+p.y*size_.y*(1.-.10*x*(1.-k)),wave*size_.x);
   return vec3(q.x*cos(way)+q.z*sin(way),q.y,-q.x*sin(way)+q.z*cos(way));}\n`
 const m=new T.MeshStandardMaterial({map,roughness:.78,side:T.DoubleSide}),turn=(s:{vertexShader:string,uniforms:Record<string,T.IUniform>})=>{s.uniforms.time_=time;s.uniforms.wind_={value:wind};s.uniforms.cell_={value:new T.Vector2(1/cols,1/rows)};s.vertexShader=move+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=from_+fly_(position);')}
 m.onBeforeCompile=s=>{turn(s);s.vertexShader='uniform vec2 cell_;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 e0_=fly_(position+vec3(.02,0.,0.))-fly_(position),e1_=fly_(position+vec3(0.,.04,0.))-fly_(position);vec3 objectNormal=normalize(cross(e0_,e1_));').replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=part_+vec2(uv.x,uv.y-1.)*cell_;')
  // Sun behind a flag shines through it.
  s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   #if NUM_DIR_LIGHTS > 0
   reflectedLight.directDiffuse+=directionalLights[0].color*max(0.,-dot(normal,directionalLights[0].direction))*diffuseColor.rgb*.16;
   #endif`)}
 m.customProgramCacheKey=()=>'standards'
 const o=new T.Mesh(own,m);o.name='Standards';o.frustumCulled=false;o.castShadow=false;o.receiveShadow=true;group(root).add(o)
 return (tick:number)=>{time.value=tick/120}
}
