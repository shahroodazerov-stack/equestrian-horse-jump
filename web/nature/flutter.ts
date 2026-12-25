// What lives over the lavender: white butterflies that never fly straight, and bees that stand before a spike and are gone.
// Each keeps to a bush of its own beside the way, so they are there before he comes and stay when he has gone; a horse that
// passes close sends the butterflies up. Everything follows from the clock and the number of each.
import * as T from 'three'
import {rand} from '../mesh'
import type {Relief} from '../wild-relief'
import {clearOf,sown} from './rooms'
import {rowAt} from '../lavender'
import type {Field} from '../wild-homes'
import {wayOf} from './progress'

export function flutter(root:T.Object3D,r:Relief,fields:readonly Field[],sun:T.Vector3,key:T.Vector3,sky:number,clock:T.IUniform<number>,horse:T.IUniform<T.Vector3>,low:boolean){
 const list=sown[r.c.land??''];if(!list?.length&&!fields.length)return
 const way=wayOf(r),clear=clearOf(r),q=rand(9331),at:number[]=[],p:[number,number,number]=[0,0,0]
 const put=(m:number,off:number,bee:boolean)=>{way.point(m,off,p);const row=rowAt(fields,p[0],p[1]);if(!row?.[2]||clear(row[0],row[1])<4.6)return;at.push(row[0],r.height(row[0],row[1]),-row[1],bee?1+q():q())}
 for(const [from,to,near] of list??[])for(const side of [-1,1]){for(let i=0;i<(low?26:70);i++)put(from+(to-from)*q(),side*(near+5*q()*q()),false);for(let i=0;i<(low?0:260);i++)put(from+(to-from)*q(),side*(near+3.4*q()*q()),true)}
 // And a few at the edge of every other field that lies close to the way.
 const whole=way.metres[way.metres.length-1];for(let i=0;i<(low?400:1500);i++)put(whole*q(),(q()<.5?-1:1)*(6.5+5*q()),i%4>1&&!low)
 if(!at.length)return
 // Two wings on a hinge, and the body between them.
 const pos=[0,0,-.9, 1,0,-.75, .92,0,.10, 0,0,.12, .74,0,.85, 0,0,.6],P:number[]=[],I:number[]=[];for(const s of [-1,1]){const o=P.length/3;for(let i=0;i<6;i++)P.push(s*pos[3*i],0,pos[3*i+2]);I.push(o,o+1,o+2,o,o+2,o+3,o+3,o+2,o+4,o+3,o+4,o+5)}
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.setAttribute('home',new T.InstancedBufferAttribute(new Float32Array(at),4));g.instanceCount=at.length/4
 const m=new T.ShaderMaterial({name:'Butterflies and bees',side:T.DoubleSide,uniforms:{clock,horse,sun:{value:sun},key:{value:key},fill:{value:sky}},
  vertexShader:`attribute vec4 home;uniform float clock;uniform vec3 horse,sun;varying float light_,bee_,vein_;
   float h1(float n){return fract(sin(n*91.7)*4375.85);}
   void main(){bee_=step(1.,home.w);float s=fract(home.w)*97.,t=clock+s*13.;vec3 c=home.xyz;float d0=distance(c.xz,cameraPosition.xz);if(d0>mix(46.,14.,bee_)){gl_Position=vec4(2.,2.,2.,1.);return;}
    vec3 v;float beat;
    if(bee_>.5){ // From spike to spike: it stands still for a second and darts.
     float k=floor(t*.8),u=smoothstep(.0,.22,fract(t*.8));vec3 a=vec3(h1(k+s)-.5,h1(k*1.7+s),h1(k*2.3+s)-.5),b=vec3(h1(k+1.+s)-.5,h1((k+1.)*1.7+s),h1((k+1.)*2.3+s)-.5);c+=vec3(0.,.62,0.)+mix(a,b,u)*vec3(.9,.34,.9)+.012*vec3(sin(t*21.),cos(t*17.),sin(t*19.));v=vec3(b.x-a.x,0.,b.z-a.z)+1e-3;beat=sin(t*160.)*.9;}
    else{float f=t*.55;vec3 a=vec3(sin(f*1.3+s)+.6*sin(f*3.1+s*2.),.5+.5*sin(f*1.9+s*3.),cos(f*1.1+s*1.7)+.6*cos(f*2.7+s));c+=vec3(0.,.72,0.)+a*vec3(1.1,.55,1.1)+vec3(0.,.09*abs(sin(t*4.6)),0.);v=vec3(cos(f*1.3+s),.1,-sin(f*1.1+s*1.7))+1e-3;
     // The wind of a horse lifts them out of its way.
     vec2 e=c.xz-horse.xz;float l=length(e),up=smoothstep(7.,2.2,l);c.xz+=e/max(l,.4)*up*1.3;c.y+=up*1.1;beat=abs(sin(t*(8.5+3.*up)))*1.35-.12;}
    vec3 F=normalize(vec3(v.x,0.,v.z)),R=vec3(-F.z,0.,F.x),U=vec3(0.,1.,0.);float side=sign(position.x),w=abs(position.x);
    vec3 X=R*side*cos(beat)+U*sin(beat),N=normalize(cross(X,F))*side;float size=mix(.034+.010*h1(s),.0085,bee_)*(1.+min(d0,40.)*mix(.028,.05,bee_));
    vec3 P=c+(X*w+F*-position.z)*size;vein_=w;light_=abs(dot(N,sun))*.8+.28;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
  fragmentShader:`varying float light_,bee_,vein_;uniform vec3 key;uniform float fill;void main(){vec3 c=mix(mix(vec3(.80,.79,.70),vec3(.30,.29,.26),smoothstep(.86,.98,vein_)),vec3(.16,.085,.020),bee_);gl_FragColor=vec4(c*.3183*(key*light_+fill),1.);
   #include <colorspace_fragment>
  }`})
 m.userData.emitter=true;const o=new T.Mesh(g,m);o.name='Butterflies';o.frustumCulled=false;o.userData.air=o.userData.horizon=true;root.add(o)
}
