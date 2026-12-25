// Everything in the hall of Geneva that shines by itself, in one mesh: the ribbon on the wall
// of the upper rows and the bars under the trusses, along which lights travel to the lake, the
// doors with a lit corridor behind them, exit signs and the small lamps in the steps.
import * as T from 'three'
import type {P3} from './body'
import {upper} from './geneva-form'
const {hypot}=Math
const flat=0,run=1,exit=2
export class Glow{
 private p:number[]=[];private tone:number[]=[];private on:number[]=[]
 // Corners from the lower left, anticlockwise as seen by who looks at it.
 private put(q:P3[],uv:[number,number][],[r,g,b]:P3,kind:number,gain:number){for(const i of [0,1,2,0,2,3]){this.p.push(...q[i]);this.tone.push(r*gain,g*gain,b*gain,kind);this.on.push(...uv[i])}}
 quad(a:P3,b:P3,c:P3,d:P3,tone:P3,u0:number,u1:number,gain:number){this.put([a,b,c,d],[[u0,0],[u1,0],[u1,1],[u0,1]],tone,flat,gain)}
 // The ribbon from foot a to foot b, s0 and s1 metres along its way.
 ribbon(a:P3,b:P3,s0:number,s1:number){const y0=upper.y-.36,y1=upper.y+.17,at=(p:P3,y:number):P3=>[p[0],y,p[2]];this.put([at(a,y0),at(b,y0),at(b,y1),at(a,y1)],[[s0,0],[s1,0],[s1,1],[s0,1]],[1,1,1],run,1)}
 // A bar that hangs under a truss and is seen from below. w is its width.
 bar(a:P3,b:P3,w:number,s0:number,s1:number,gain=1){const l=hypot(b[0]-a[0],b[2]-a[2])||1,x=-(b[2]-a[2])/l*w/2,z=(b[0]-a[0])/l*w/2;this.put([[a[0]-x,a[1],a[2]-z],[a[0]+x,a[1],a[2]+z],[b[0]+x,b[1],b[2]+z],[b[0]-x,b[1],b[2]-z]],[[s0,.2],[s0,.8],[s1,.8],[s1,.2]],[.8,.92,1.1],run,gain)}
 sign(a:P3,b:P3,c:P3,d:P3){this.put([a,b,c,d],[[0,0],[1,0],[1,1],[0,1]],[.05,.95,.42],exit,.85)}
 into(root:T.Object3D){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('tone',new T.Float32BufferAttribute(this.tone,4));g.setAttribute('on',new T.Float32BufferAttribute(this.on,2))
  const time={value:0},m=new T.ShaderMaterial({name:'Light bars',side:T.DoubleSide,uniforms:{time},vertexShader:`attribute vec4 tone;attribute vec2 on;varying vec4 tone_;varying vec2 on_;varying float far_;
   void main(){tone_=tone;on_=on;vec4 p=modelViewMatrix*vec4(position,1.);far_=-p.z;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`uniform float time;varying vec4 tone_;varying vec2 on_;varying float far_;
   float h_(float n){return fract(sin(n*12.9898)*43758.5453);}
   // One light in every stretch of the way, each with its own length, start and pace.
   float runner(float s,float lane,float v){float k=(s+v*time)/lane,i=floor(k),f=(k-i)*lane,at=.15*lane+.5*lane*h_(i+lane),l=3.+7.*h_(i*1.7+lane),d=f-at;return smoothstep(-.25,.1,d)*smoothstep(l,0.,d);}
   void main(){vec3 c=tone_.rgb;
    if(tone_.w>1.5){vec2 q=on_;float box=step(.04,q.x)*step(q.x,.96)*step(.08,q.y)*step(q.y,.92),man=smoothstep(.09,.07,length((q-vec2(.33,.74))*vec2(1.6,.62)))+step(abs(q.x-.33+.25*(q.y-.45)),.05)*step(.2,q.y)*step(q.y,.66),arrow=step(abs(q.y-.46),.07)*step(.5,q.x)*step(q.x,.78)+step(abs(q.y-.46),(.92-q.x)*1.3)*step(.74,q.x);c=mix(c*(.35+.65*box),vec3(.95),min(1.,man+arrow));}
    else if(tone_.w>.5){
     // Three pixels high it is a line of light, from close by one sees the diodes.
     float s=on_.x,a=runner(s,37.,6.1)+.8*runner(s+11.,61.,9.3)+.5*runner(-s,83.,4.2),px=fwidth(s)*18.;
     vec2 dot2=abs(fract(vec2(s*18.,on_.y*9.))-.5);float grain=mix(smoothstep(.5,.2,max(dot2.x,dot2.y))*1.5,1.,smoothstep(.3,.9,px)),edge=smoothstep(0.,.05,on_.y)*smoothstep(1.,.95,on_.y);
     c=c*(vec3(.115,.012,.018)*(.8+.4*step(.5,fract(s/6.4)))+vec3(.92,1.02,1.2)*a*1.5)*grain*edge;}
    gl_FragColor=vec4(c,1.);}`})
  m.userData.emitter=true
  const o=new T.Mesh(g,m);o.name='Light bars';o.userData.noShadow=true;o.castShadow=o.receiveShadow=false;o.onBeforeRender=()=>{time.value=performance.now()/1000%3600};g.computeBoundingSphere();root.add(o);return o
 }
}
