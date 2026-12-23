// Fallen leaves and petals that a hoof throws up. Each strike writes one
// handful into a ring of quads; the shader works out their flight from
// the time of the strike, so replays may run in either direction.
import * as T from 'three'
import {rand} from './mesh'
import type {Impression} from './footing'

const looks={leaves:{size:.036,drop:1.05,ink:['.33,.135,.035','.46,.29,.045','.17,.085,.036'],each:13},petals:{size:.016,drop:.75,ink:['.84,.56,.63','.90,.76,.79','.80,.46,.55'],each:20},litter:{size:.040,drop:1.15,ink:['.115,.060,.026','.20,.115,.045','.060,.090,.022'],each:8}}
export function kickUp(root:T.Object3D,look:keyof typeof looks,height:(x:number,v:number)=>number,sun:T.Vector3,key:T.Vector3,fill:number,clock:T.IUniform,low:boolean){
 const {size,drop,ink,each}=looks[look],n=low?Math.ceil(each/2):each,ring=56,g=new T.InstancedBufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2])
 const born=new T.InstancedBufferAttribute(new Float32Array(4*n*ring),4),fly=new T.InstancedBufferAttribute(new Float32Array(4*n*ring),4),own=new T.InstancedBufferAttribute(new Float32Array(2*n*ring),2);for(const a of [born,fly,own])a.setUsage(T.DynamicDrawUsage)
 born.array.fill(1e9);g.setAttribute('born',born);g.setAttribute('fly',fly);g.setAttribute('own',own);g.instanceCount=n*ring
 const m=new T.ShaderMaterial({name:'Kicked up',side:T.DoubleSide,uniforms:{clock,sun:{value:sun},key:{value:key},fill:{value:fill}},vertexShader:`attribute vec4 born,fly;attribute vec2 own;uniform float clock;uniform vec3 sun;varying vec2 p_;varying float tone,face;
  void main(){float t=clock-born.w,k=2.1,e=(1.-exp(-k*t))/k,fall=${drop.toFixed(2)}*(.75+.5*own.y),h=(fly.y+fall)*e-fall*t+.035*sin(t*7.+own.x*40.)*step(.3,t);p_=position.xy;tone=own.x;
   float down=step(h,.012);h=max(h,.012);float a=t*(5.+6.*own.y)*(own.x<.5?-1.:1.)*(1.-down)+own.x*30.,b=(t*(4.+5.*own.x)+own.y*20.)*(1.-down)+down*.22;
   vec3 c=born.xyz+vec3(fly.x*e,h,fly.z*e)+vec3(.10*sin(t*3.1+own.x*50.),0.,.10*cos(t*2.7+own.y*50.))*min(t,1.)*(1.-down);
   vec3 u=vec3(cos(a),0.,sin(a)),w=vec3(-sin(a)*cos(b),sin(b),cos(a)*cos(b));face=abs(dot(cross(u,w),sun));
   float s=${size.toFixed(4)}*(.7+.7*own.y)*step(0.,t)*smoothstep(5.2,4.4,t);gl_Position=projectionMatrix*viewMatrix*vec4(c+(u*position.x+w*position.y*.74)*s,1.);}`,
  fragmentShader:`varying vec2 p_;varying float tone,face;uniform vec3 key;uniform float fill;void main(){float r=length(p_*vec2(1.,1.+.45*abs(p_.x)));if(r>1.)discard;vec3 c=tone<.45?mix(vec3(${ink[0]}),vec3(${ink[1]}),tone*2.2):mix(vec3(${ink[1]}),vec3(${ink[2]}),(tone-.45)*1.8);c*=1.-.25*smoothstep(.12,.0,abs(p_.y));gl_FragColor=vec4(c*.3183*(key*(.22+.85*face)+fill),1.);
   #include <colorspace_fragment>
  }`})
 m.userData.emitter=true;const o=new T.Mesh(g,m);o.name='Kicked up';o.frustumCulled=false;root.add(o);let at=0
 return {strike(m:Impression){
  const r=rand(m.tick*31+m.limb*7+5),pace=Math.min(1.25,m.speed/9),y=height(m.x,m.v);if(pace<.2)return
  for(let i=0;i<n;i++){const j=at*n+i,a=m.dir+Math.PI+(r()-.5)*3.6,v=(.5+2.3*r())*pace;born.setXYZW(j,m.x+(r()-.5)*.34,y+.01,-m.v+(r()-.5)*.34,(m.tick+Math.floor(r()*7))/120);fly.setXYZW(j,Math.sin(a)*v,(1.0+3.6*r()*r())*pace,-Math.cos(a)*v,0);own.setXY(j,r(),r())}
  at=(at+1)%ring;born.needsUpdate=fly.needsUpdate=own.needsUpdate=true
 },clear(){born.array.fill(1e9);born.needsUpdate=true}}
}
