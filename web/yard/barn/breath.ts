// What a warm horse breathes out on a cold night, wherever it stands or lies.
import * as T from 'three'
import {V,rand} from '../../mesh'

const {exp,min,sqrt}=Math
// Breath in cold air: soft grey that leaves the nostrils fast, slows down,
// spreads and is gone after a second.
export function breath(world:T.Object3D,count=260){
 const pos=new Float32Array(3*count),info=new Float32Array(2*count),speed=new Float32Array(3*count),age=new Float32Array(count).fill(9),force=new Float32Array(count),r=rand(417),g=new T.BufferGeometry();let next=0,goes=0
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('info',new T.BufferAttribute(info,2));g.boundingSphere=new T.Sphere(V(),60)
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{light:{value:new T.Color(.40,.37,.34)}},
  vertexShader:'attribute vec2 info;varying float a_,s_;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;a_=info.x;s_=fract(float(gl_VertexID)*.618);gl_PointSize=min(220.,info.y*projectionMatrix[1][1]*540./-p.z);}',
  // A puff is no ball. Each has threads of its own, and they come apart.
  fragmentShader:`varying float a_,s_;uniform vec3 light;
   float h_(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
   float v_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h_(i),h_(i+vec2(1,0)),f.x),mix(h_(i+vec2(0,1)),h_(i+vec2(1,1)),f.x),f.y);}
   void main(){vec2 q=gl_PointCoord-.5,o=vec2(s_*37.,s_*91.);float n=.6*v_(q*5.+o)+.4*v_(q*11.+o*1.7),d=length(q+.22*(vec2(n,v_(q*4.+o+9.))-.5))*2.2,k=a_*pow(max(0.,1.-d*d),1.6)*smoothstep(.22,.72,n)*1.9;if(k<.002)discard;gl_FragColor=vec4(light,k);}`})
 const points=new T.Points(g,m);points.frustumCulled=false;points.name='Breath';world.add(points)
 return {
  points,
  // How much lamp there is where it breathes.
  lit(k:number){m.uniforms.light.value.setRGB(.42*k,.36*k,.29*k)},
  // `along` is how fast the horse goes. It draws the air beside it along with it.
  puff(at:T.Vector3,out:T.Vector3,much:number,along=0){for(let n=0;n<4;n++){const i=next=(next+1)%count,fast=.55+.55*r();pos.set([at.x,at.y,at.z],3*i);speed.set([out.x*fast+.42*(r()-.5)+along*.45,out.y*fast+.34*(r()-.5),out.z*fast+.42*(r()-.5)],3*i);age[i]=0;force[i]=much*(.6+.4*r())}goes=along*.62},
  clear(){age.fill(9);info.fill(0);g.attributes.info.needsUpdate=true},
  step(dt:number){
   for(let i=0;i<count;i++){
    age[i]+=dt;const u=age[i]/1.3;if(u>=1){info[2*i]=0;continue}
    const drag=exp(-dt*3.4);for(let k=0;k<3;k++){speed[3*i+k]*=drag;pos[3*i+k]+=(speed[3*i+k]+(k?0:goes))*dt}
    speed[3*i+1]+=dt*.16;info[2*i]=.028*force[i]*(1-u)**1.6*min(1,u*14);info[2*i+1]=.022+.20*sqrt(u)*(.6+.8*((i*.618)%1))
   }
   g.attributes.position.needsUpdate=g.attributes.info.needsUpdate=true
  },
  dispose(){world.remove(points);g.dispose();m.dispose()}
 }
}
