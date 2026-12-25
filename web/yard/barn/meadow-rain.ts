// Rain between you and the horse. The grass was wet, the wood stood in grey air and nothing fell: one took it for
// a dull day. Each drop is a line as long as it falls while the lens is open, thin as a hair, and pale against the
// dark wood. They fall in a box that goes with the eye, so that there are never more of them than are seen.
import * as T from 'three'
import {rand} from '../../mesh'

export function meadowRain(root:T.Object3D,air:T.Color,wet:number,clock:T.IUniform<number>,low:boolean){
 const n=Math.round((low?1100:3600)*wet),q=rand(8117),at=new Float32Array(4*n);for(let i=0;i<4*n;i++)at[i]=q()
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0],3));g.setIndex([0,1,2,1,3,2]);g.setAttribute('drop',new T.InstancedBufferAttribute(at,4));g.instanceCount=n
 const m=new T.ShaderMaterial({name:'Rain on the field',transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{clock,air:{value:air}},
  vertexShader:`attribute vec4 drop;varying float a_,v_;uniform float clock;const vec3 box=vec3(15.,6.4,15.);
  void main(){float fast=7.4+2.2*drop.w;vec3 falls=normalize(vec3(.10,-1.,.16)+.03*vec3(drop.w-.5,0.,drop.x-.5)),p=drop.xyz*box+falls*fast*clock;
   p=mod(p-cameraPosition,box)-.5*box;float d=length(p);vec3 side=normalize(cross(falls,p)),w=cameraPosition+p+side*position.x*max(.0012,.00075*d)-falls*position.y*fast*.021;
   v_=position.y;a_=smoothstep(.7,1.8,d)*(1.-smoothstep(5.,7.4,d))*mix(.46,.26,smoothstep(1.5,6.,d))*(.5+.5*drop.w);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:'varying float a_,v_;uniform vec3 air;void main(){gl_FragColor=vec4(air*1.25+.03,a_*smoothstep(0.,.25,v_)*smoothstep(1.,.55,v_));}'})
 m.userData.emitter=true;const mesh=new T.Mesh(g,m);mesh.name='Rain on the field';mesh.frustumCulled=false;mesh.renderOrder=7;root.add(mesh)
}
