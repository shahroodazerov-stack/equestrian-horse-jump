// What a bank of floodlights does in a lens. From the saddle and in every picture of a night class the heads of the masts are no
// row of bulbs: they run together into one white patch, with a halo that is gone a few metres beside them. A head that looks
// past the camera has hardly any. All heads of a ring are one draw.
import * as T from 'three'
import type {Floods} from './floods'

export function glare(f:Floods,wide:number){
 const n=f.list.length,g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.instanceCount=n
 const at=new Float32Array(n*4),way=new Float32Array(n*3),tone=new Float32Array(n*3),v=new T.Vector3()
 f.list.forEach((m,i)=>{const h=f.heads?.[i]??[m.x,m.h,m.z];at.set([...h,m.share??1],i*4);v.set(m.aim[0]-m.x,-m.h,m.aim[1]-m.z).normalize().toArray(way,i*3);const k=((m.kelvin??5600)-5600)/1000;tone.set(k<0?[1,1+.07*k,1+.17*k]:[1-.06*k,1-.02*k,1],i*3)})
 g.setAttribute('head',new T.InstancedBufferAttribute(at,4));g.setAttribute('way',new T.InstancedBufferAttribute(way,3));g.setAttribute('tone',new T.InstancedBufferAttribute(tone,3))
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,uniforms:{wide:{value:wide},star_:{value:f.star??1}},
  vertexShader:`uniform float wide;attribute vec4 head;attribute vec3 way,tone;varying vec2 q_;varying vec3 tone_;
  void main(){
   vec3 to=cameraPosition-head.xyz;float far=length(to);to/=far;q_=position.xy;
   // How far the head looks into the lens. The bowls throw a little to all sides.
   float into=max(0.,dot(to,way));tone_=tone*head.w*(.05+.95*into*into*into);
   // The halo is made in the lens, so from far away it grows beside the head. It stands a little before the glass.
   float r=wide*1.1+far*.045;vec4 c=viewMatrix*vec4(head.xyz+to*1.6,1.);c.xy+=position.xy*r;gl_Position=projectionMatrix*c;
  }`,
  fragmentShader:`uniform float star_;varying vec2 q_;varying vec3 tone_;
  // Four blades of light through the head, as every lens draws them, none like the other.
  float blade(float at,float thin,float long_){vec2 t=vec2(cos(at),sin(at));float d=abs(q_.x*t.y-q_.y*t.x),s=abs(dot(q_,t));return exp(-d*thin)*exp(-s*long_);}
  void main(){float r=length(q_);if(r>1.)discard;float heart=exp(-r*r*52.),veil=(1.-r)*sqrt(1.-r)/(1.+pow(r*6.4,2.2)),star=(1.-r)*(blade(1.83,64.,4.2)+.62*blade(.52,58.,5.4)+.45*blade(2.62,70.,6.2)+.30*blade(1.16,82.,7.4));
   gl_FragColor=vec4(tone_*(0.*heart*vec3(1.)+.26*veil*mix(.55,1.,star_)*vec3(.84,.93,1.12)+.60*star_*star*vec3(.90,.96,1.08)),1.);}`})
 m.name='Glare';const o=new T.Mesh(g,m);o.name='Glare of the masts';o.frustumCulled=false;o.renderOrder=40;o.castShadow=o.receiveShadow=false;return o
}
