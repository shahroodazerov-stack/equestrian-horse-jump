// Mist that lies on the grass before the sun has reached it: flat banks, thicker
// in the hollow, that drift and thin out. Each is a sheet that turns to the lens.
import * as T from 'three'
import {rand,clip} from '../../mesh'
import {noiseShader} from '../../wild-ground'
import type {Outside} from './meadow-set'

export function mist(root:T.Object3D,ground:(x:number,z:number)=>number,air:T.Color,o:Outside,clock:T.IUniform<number>,low:boolean){
 const n=low?34:90,q=rand(616),at:number[]=[]
 for(let i=0;i<n;i++){const d=16+95*Math.sqrt(q()),a=(.5+q()*.5)*2*Math.PI,x=d*Math.cos(a),z=d*Math.sin(a),deep=clip(.5+.5*Math.exp(-((x+3)**2+(z+34)**2)/700)+.4*(q()-.5));at.push(x,ground(x,z)-.15,z,18+30*q(),1.0+2.3*q(),q(),(.30+.45*q())*deep*o.mist,.7)}
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0],3));g.setIndex([0,1,2,1,3,2])
 const data=new T.InstancedInterleavedBuffer(new Float32Array(at),8);g.setAttribute('spot',new T.InterleavedBufferAttribute(data,4,0));g.setAttribute('kind',new T.InterleavedBufferAttribute(data,4,4));g.instanceCount=n
 const {rig}=o.sky,m=new T.ShaderMaterial({name:'Mist on the field',transparent:true,depthWrite:false,uniforms:{clock,sun:{value:o.sun},key:{value:new T.Vector3(...rig.tint).multiplyScalar(rig.sun)},air:{value:air}},
  vertexShader:`attribute vec4 spot,kind;varying vec2 p_,m_;varying float own,dens,glow,foot;uniform vec3 sun;uniform float clock;
  void main(){float turn=mod(clock*.22+kind.y*40.,40.),life=1.-abs(turn/20.-1.);vec3 at=spot.xyz;at.xz+=vec2(.22,.97)*(turn-20.)*.35;
   vec3 e=cameraPosition-at;float d=length(e.xz);vec3 side=normalize(vec3(e.z,0.,-e.x)),w=at+side*position.x*spot.w+vec3(0.,position.y*kind.x,0.);
   p_=vec2(position.x+.5,position.y);m_=vec2(position.x*spot.w,position.y*kind.x);own=kind.y;foot=kind.w;dens=kind.z*smoothstep(0.,.4,life)*smoothstep(7.,24.,d);
   glow=pow(max(0.,dot(normalize(w-cameraPosition),sun)),5.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:`varying vec2 p_,m_;varying float own,dens,glow,foot;uniform float clock;uniform vec3 key,air;${noiseShader}
   void main(){vec2 q=m_*vec2(.075,.42)+own*47.+vec2(clock*.012,-clock*.02);q+=.55*(vec2(noise(q*1.7+3.),noise(q*1.7+19.))-.5);
    float n=noise(q)*.52+noise(q*2.3+9.)*.30+noise(q*5.1)*.18,x=abs(p_.x*2.-1.),need=.10+.66*pow(p_.y,1.15)+.44*x*x;
    float a=smoothstep(need-.10,need+.34,n)*smoothstep(0.,foot,m_.y)*(1.-smoothstep(.72,1.,x))*(1.-smoothstep(.7,1.,p_.y))*dens;if(a<.003)discard;gl_FragColor=vec4(air*1.04+key*glow*.20,a);}`})
 m.userData.emitter=true;const mesh=new T.Mesh(g,m);mesh.name='Mist on the field';mesh.frustumCulled=false;mesh.renderOrder=6;root.add(mesh)
 return {step(_:number){}}
}
