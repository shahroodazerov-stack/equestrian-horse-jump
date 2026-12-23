// Jets on the water at Versailles. They play low during a round, lift for
// every fence that is jumped clear, and rise to their full height at the end.
import * as T from 'three'
import type {Course} from '../content/courses'
import {stops} from '../content/circuit'
const {min,exp}=Math
const plans:Record<string,{level:number,jets:number[][]}>={
 // Position, full height and spread.
 versailles:{level:-1.1,jets:[[0,-262,24,5.5],...[-224,-262,-300,-338,-376,-414,-452].flatMap((z,i)=>[[-34-(i===1?14:0),z,13,3.2],[34+(i===1?14:0),z,13,3.2]]),...[0,1,2,3,4,5,6,7].map(i=>[11*Math.cos(i*Math.PI/4),-262+11*Math.sin(i*Math.PI/4),9,2])]}
}
export function fountains(sc:T.Scene,c:Course,light:number,late:boolean){
 const plan=plans[stops[c.circuit?.site??0].place??''];if(!plan)return undefined
 const n=plan.jets.length,g=new T.InstancedBufferGeometry(),jet=new Float32Array(4*n)
 g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);plan.jets.forEach((j,i)=>jet.set(j,4*i));g.setAttribute('jet',new T.InstancedBufferAttribute(jet,4));g.instanceCount=n
 const live={time:{value:0},lift:{value:.5}},m=new T.ShaderMaterial({name:'Fountains',transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{...live,tone:{value:(late?new T.Vector3(1,.80,.60):new T.Vector3(.97,.99,1)).multiplyScalar(light*(late?.42:.62))}},
  vertexShader:`attribute vec4 jet;uniform float time,lift;varying vec3 at_;varying float tall;
   void main(){float s=dot(jet.xy,vec2(.37,.21));tall=jet.z*clamp(lift*(.86+.14*sin(time*1.7+s))+.05*sin(time*5.+s*3.),.12,1.15);
    vec3 p=vec3(jet.x,${plan.level.toFixed(2)},jet.y);vec2 to=normalize(cameraPosition.xz-p.xz);p.xz+=vec2(to.y,-to.x)*position.x*jet.w*(.55+.45*tall/jet.z)*1.25;p.y+=position.y*tall*1.08;at_=vec3(position.xy,s);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec3 at_;varying float tall;uniform float time;uniform vec3 tone;
   float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float n(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
   void main(){
    float x=at_.x,y=at_.y,s=at_.z,up=sqrt(max(0.,1.-min(1.,y)));
    // A tight column on the way up, and beads falling back around it.
    float core=exp(-pow(x/(.05+.10*y*y),2.))*smoothstep(1.02,.86,y)*(.72+.5*n(vec2(x*9.+s,y*tall*.9-time*7.)));
    float veil=exp(-pow(x/(.10+.52*up*sqrt(y+.02)+.16*up),2.)*1.3)*smoothstep(1.,.80,y)*smoothstep(.28,.85,n(vec2(x*7.+s*3.,y*tall*1.1+time*5.6))*.6+n(vec2(x*17.-s,y*tall*2.6+time*7.5))*.5);
    float mist=exp(-x*x*2.6)*exp(-y*9.)*.55;
    float a=clamp(core+veil*.62+mist,0.,.94);if(a<.01)discard;gl_FragColor=vec4(tone*(.80+.34*core),a);
    #include <colorspace_fragment>
   }`})
 m.userData.emitter=true;const o=new T.Mesh(g,m);o.name='Fountains';o.frustumCulled=false;o.renderOrder=3;sc.add(o)
 // How high they play depends only on the ride, so a replay repeats it.
 return (s:Float32Array,since:number,after:number)=>{live.time.value=s[0]/120;live.lift.value=min(1.1,.46+(since>=0?.42*exp(-since*.8)*min(1,since*3):0)+(after>=0?.62*min(1,after*.8):0))}
}
