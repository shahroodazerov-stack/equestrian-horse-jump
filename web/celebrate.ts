// For a clear round: paper from the cannons at the rail, and at night
// fireworks above the far stand. Both are drawn only while they last, and
// every piece finds its place from the time since the last fence.
import * as T from 'three'
import type {Course} from '../content/courses'
import {floorOf} from '../content/small'
import {stops} from '../content/circuit'
import {rand} from './mesh'
const {sin,cos,PI,sqrt,floor}=Math
export const paperTime=11,skyTime=13
function paper(sc:T.Scene,c:Course,light:number,low:boolean){
 const n=low?160:620,g=new T.InstancedBufferGeometry(),from=new Float32Array(4*n),kick=new Float32Array(4*n),tone=new Float32Array(3*n),r=rand(7717),stop=stops[c.circuit?.site??0],dyes=[stop.trim,stop.gold,0xf6f3ea,stop.seat,stop.gold,0xf6f3ea].map(v=>new T.Color(v))
 const z0=-c.g[c.g.length-1].p[1],f=floorOf(c)
 for(let i=0;i<n;i++){
  const k=i%8,sx=k<4?-1:1,z=Math.max(9-f.north,Math.min(f.south-9,z0+[-26,-9,9,26][k%4])),a=(r()-.5)*1.1,v=9+13*r()
  from.set([sx*(f.half+.7),.5,z,r()],4*i);kick.set([-sx*cos(a)*v*(.45+.4*r()),20+17*r(),sin(a)*v,r()],4*i);dyes[floor(r()*6)].toArray(tone,3*i)
 }
 g.setAttribute('position',new T.Float32BufferAttribute([-.075,-.042,0,.075,-.042,0,.075,.042,0,-.075,.042,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('from',new T.InstancedBufferAttribute(from,4));g.setAttribute('kick',new T.InstancedBufferAttribute(kick,4));g.setAttribute('tone',new T.InstancedBufferAttribute(tone,3));g.instanceCount=n
 const time={value:-1},m=new T.ShaderMaterial({name:'Paper',side:T.DoubleSide,uniforms:{time,light:{value:light}},vertexShader:`attribute vec4 from,kick;attribute vec3 tone;uniform float time,light;varying vec3 dye;
   void main(){float t=max(0.,time-.35*from.w-.15),e=(1.-exp(-1.7*t))/1.7;vec3 p=from.xyz+kick.xyz*e;p.y-=(1.0+.7*kick.w)*(t-e)*1.25;
    float down=step(p.y,.02),s=t*(5.+6.*from.w)*(1.-down)+from.w*40.;p.y=max(p.y,.02);p.xz+=(1.-down)*.35*vec2(sin(t*1.9+from.w*30.),cos(t*1.6+kick.w*30.))*smoothstep(.6,2.,t);
    vec3 a=normalize(vec3(cos(from.w*40.),.4*sin(s*.6)*(1.-down),sin(from.w*40.))),b=normalize(mix(vec3(-a.z*cos(s),sin(s),a.x*cos(s)),vec3(-a.z,0.,a.x),down));b=normalize(b-a*dot(a,b));vec3 n=cross(a,b);
    float far=max(1.,distance(p,cameraPosition)/24.);p+=(a*position.x+b*position.y)*far*step(.001,t);dye=tone*light*(.42+.5*abs(n.y)+.9*pow(abs(n.y),24.));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec3 dye;void main(){gl_FragColor=vec4(dye,1.);
   #include <colorspace_fragment>
  }`})
 m.userData.emitter=true;const o=new T.Mesh(g,m);o.name='Paper';o.frustumCulled=false;o.visible=false;sc.add(o)
 return (t:number)=>{o.visible=t>0&&t<paperTime;time.value=t}
}
function fireworks(sc:T.Scene,low:boolean){
 const shells=low?5:12,each=low?80:210,n=2*shells*each,p=new Float32Array(3*n),v=new Float32Array(4*n),k=new Float32Array(4*n),r=rand(4411),hues=[[1,.62,.22],[1,.30,.24],[.42,.66,1],[.55,1,.55],[1,.86,.62],[.92,.42,1]]
 for(let s=0;s<shells;s++){
  const x=(s%2?1:-1)*(12+50*r()),y=52+26*r(),z=-118-34*r(),start=.5+s*.92+.3*r(),h=hues[floor(r()*6)],size=17+9*r(),soft=r()<.4?1:0
  for(let i=0;i<each;i++){const w=2*r()-1,a=2*PI*r(),q=sqrt(1-w*w),l=size*(soft?.5+.5*r():.93+.1*r()),seed=soft+.9*r();for(const e of [0,1]){const j=2*(s*each+i)+e;p.set([x,y,z],3*j);v.set([q*cos(a)*l,w*l,q*sin(a)*l,start],4*j);k.set([h[0],h[1],h[2],seed+2*e],4*j)}}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('kick',new T.BufferAttribute(v,4));g.setAttribute('hue',new T.BufferAttribute(k,4))
 const time={value:-1},m=new T.ShaderMaterial({name:'Fireworks',transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{time},vertexShader:`attribute vec4 kick,hue;uniform float time;varying vec3 glow;
   void main(){float tail=step(2.,hue.w),w=hue.w-2.*tail,soft=step(1.,w),seed=fract(w),now=time-kick.w,t=max(0.,now-tail*mix(.13,.34,soft)*smoothstep(0.,.5,now)),life=mix(1.9,3.1,soft)*(.75+.35*seed),e=(1.-exp(-1.9*t))/1.9;vec3 p=position+kick.xyz*e*1.7;p.y-=mix(1.5,2.6,soft)*t*t*.5;
    float on=step(0.,now)*step(now,life),fade=max(0.,1.-now/life);glow=mix(hue.rgb,vec3(1.,.72,.36),soft*.7)*on*(1.-.86*tail)*(fade*fade*11.+16.*exp(-now*7.))*(1.-.75*step(.55,now/life)*step(.5,fract(now*13.+seed*17.)));
    gl_Position=on>0.?projectionMatrix*viewMatrix*vec4(p,1.):vec4(2.,2.,2.,1.);}`,
  fragmentShader:`varying vec3 glow;void main(){gl_FragColor=vec4(glow,1.);}`})
 m.userData.emitter=true;const o=new T.LineSegments(g,m);o.name='Fireworks';o.frustumCulled=false;o.visible=false;sc.add(o)
 return (t:number)=>{o.visible=t>0&&t<skyTime;time.value=t}
}
// Show lights under a night sky or a roof. They sweep the ring, then settle on the pair.
function beams(sc:T.Scene,high:number,power:number,hall:boolean){
 const n=8,g=new T.InstancedBufferGeometry(),apex=new Float32Array(4*n)
 for(let i=0;i<n;i++)apex.set(hall?[i<4?-29.6:30.2,high,[-22,4,31,55][i%4],i*.618%1]:[i<4?-47:47,high,[-48,-17,17,48][i%4],i*.618%1],4*i)
 g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('apex',new T.InstancedBufferAttribute(apex,4));g.instanceCount=n
 const live={time:{value:-1},pair:{value:new T.Vector3()}},m=new T.ShaderMaterial({name:'Show lights',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{...live,power:{value:power}},vertexShader:`attribute vec4 apex;uniform float time;uniform vec3 pair;varying vec3 q;
   void main(){float a=time*(1.1+.5*apex.w)+apex.w*31.;vec3 roam=vec3(26.*sin(a),0.,38.*cos(a*.83)),to=mix(roam,pair,smoothstep(1.6+.8*apex.w,4.2+.8*apex.w,time)),d=to-apex.xyz,p=apex.xyz+d*position.y;
    p+=normalize(cross(d,cameraPosition-p))*position.x*mix(.16,1.75,position.y);q=vec3(position.xy,apex.w);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec3 q;uniform float time,power;void main(){float e=1.-q.x*q.x,a=e*e*e*mix(1.,.12,pow(q.y,.45))*smoothstep(0.,.5,time)*(1.-smoothstep(8.5,${paperTime}.,time))*smoothstep(1.,.93,q.y);gl_FragColor=vec4(mix(vec3(1.,.86,.66),vec3(.72,.84,1.),step(.5,q.z))*a*power,1.);}`})
 m.userData.emitter=true;const o=new T.Mesh(g,m);o.name='Show lights';o.frustumCulled=false;o.visible=false;o.renderOrder=5;sc.add(o)
 return (t:number,s:Float32Array)=>{o.visible=t>0&&t<paperTime;live.time.value=t;live.pair.value.set(s[1],1.2,-s[2])}
}
export function celebrate(sc:T.Scene,c:Course,at:{light:number,low:boolean,night:boolean,open:boolean}){
 const hall=stops[c.circuit?.site??0].scene==='hall',a=paper(sc,c,at.light,at.low),b=at.night&&!hall?fireworks(sc,at.low):undefined,d=at.night||hall?beams(sc,hall?17.6:23,hall?.24:.2,hall):undefined
 return (t:number,s:Float32Array)=>{a(t);b?.(t);d?.(t,s)}
}
