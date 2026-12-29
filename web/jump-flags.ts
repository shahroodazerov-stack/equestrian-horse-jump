// The red and white flags of the jumps are cloth. They stir in the breeze,
// stream after a horse that goes over beside them, and snap when it lands.
import * as T from 'three'
import {stirred} from './flora'
type Flag={x:number,y:number,z:number,turn:number,side:number}
const hoisted:Flag[]=[]
export function hoistFlag(o:T.Object3D,x:number,y:number,z:number,side:number){
 o.updateWorldMatrix(true,false);const p=new T.Vector3(x,y,z).applyMatrix4(o.matrixWorld),d=new T.Vector3(1,0,0).transformDirection(o.matrixWorld)
 hoisted.push({x:p.x,y:p.y,z:p.z,turn:Math.atan2(-d.z,d.x),side})
}
// `stiff`: small plastic flags on a stick, as at a real show of today: twenty-one centimetres by fifteen and a half with a
// notch at the free end, both colours alike. They hardly move, and each has been bent a little its own way.
export function jumpFlags(sc:T.Scene,open:boolean,stiff=false){
 const list=hoisted.splice(0),n=list.length;if(!n)return undefined
 const grid=new T.PlaneGeometry(1,1,10,4),g=new T.InstancedBufferGeometry(),pole=new Float32Array(4*n),own=new Float32Array(2*n),tone=new Float32Array(3*n)
 g.index=grid.index;g.setAttribute('position',grid.getAttribute('position'));g.setAttribute('normal',grid.getAttribute('normal'));g.setAttribute('uv',grid.getAttribute('uv'));g.instanceCount=n
 list.forEach((f,i)=>{pole.set([f.x,f.y,f.z,f.turn],4*i);own.set([f.side,i*2.399],2*i);(f.side>0?new T.Color(0xe02a22):new T.Color(0xfffdf4)).toArray(tone,3*i)})
 g.setAttribute('pole',new T.InstancedBufferAttribute(pole,4));g.setAttribute('own',new T.InstancedBufferAttribute(own,2));g.setAttribute('tone',new T.InstancedBufferAttribute(tone,3))
 const now={value:0},m=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.72})
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{now,air:{value:stiff?.10:open?1:.22},cut:{value:stiff?new T.Vector4(.21,.21,.155,1):new T.Vector4(.335,.405,.224,.06)},notch:{value:stiff?.27:0},...stirred})
  s.vertexShader='attribute vec4 pole;attribute vec2 own;attribute vec3 tone;uniform float now,air,notch;uniform vec4 landed,passing,cut;varying vec3 dyed;\n'+s.vertexShader
   .replace('#include <common>',`#include <common>
   vec3 cloth(vec2 at){
    at.x*=1.-notch*(1.-abs(2.*at.y-1.));
    vec2 out_=vec2(cos(pole.w),-sin(pole.w))*own.x,by=pole.xz-passing.xy,to=pole.xz-landed.xy;
    float near_=exp(-dot(by,by)/7.),snap=landed.z<0.?0.:exp(-dot(to,to)/26.-landed.z*1.7),stir=air+near_*length(passing.zw)*.16+snap*1.6;
    // The slipstream turns the whole flag, and the ripples run out along it.
    vec2 along=normalize(out_+passing.zw*near_*.16+vec2(sin(now*.9+own.y),cos(now*.7+own.y))*.22*air),across=vec2(-along.y,along.x);
    float u=at.x,run=now*(5.+3.*min(stir,2.))+own.y,h=(own.x>0.?mix(1.,cut.w,u):1.)*(at.y-.5)*cut.z;
    float wave=u*(.052*sin(run-5.4*u+1.6*at.y)+.022*sin(1.9*run-9.*u))*min(stir,2.3),sag=(notch>0.?.006:.10)*u*u*(1.-min(1.,stir*.8));
    vec2 q=along*u*(own.x>0.?cut.y:cut.x)*(1.-.10*min(stir,2.)*u*.5)+across*(wave+step(.01,notch)*u*(.030*sin(own.y*3.1)+.022*u*sin(own.y*5.3)+.012*(at.y-.5)*sin(own.y*7.7)));return pole.xyz+vec3(q.x,h-cut.z*.5-sag+.012*u*sin(run*.8)*stir,q.y);
   }`)
   .replace('#include <beginnormal_vertex>','dyed=tone;vec3 c0=cloth(uv),objectNormal=normalize(cross(cloth(uv+vec2(.04,0.))-c0,cloth(uv+vec2(0.,.04))-c0));')
   .replace('#include <begin_vertex>','vec3 transformed=c0;')
  s.fragmentShader='varying vec3 dyed;\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=dyed;')
   // The sun shines through it from behind.
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   #if NUM_DIR_LIGHTS>0
   reflectedLight.directDiffuse+=directionalLights[0].color*max(0.,-dot(normal,directionalLights[0].direction))*diffuseColor.rgb*diffuseColor.rgb*.13;
   #endif`)
 }
 m.customProgramCacheKey=()=>'jump-flags'
 const o=new T.Mesh(g,m);o.name='Jump flags';o.frustumCulled=false;o.receiveShadow=true;sc.add(o)
 return {step:(tick:number)=>{now.value=tick/120}}
}
