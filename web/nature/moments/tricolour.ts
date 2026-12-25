// Pratoni, the Alban hills: nine jet trainers in a tight wedge come up from behind the hills ahead of him, pass low over
// the aqueduct and over his head, and leave the tricolour in the sky. He rides on under it.
// The smoke is nine trails, three to a colour. Each is a tube that stands where it was laid and drifts, sinks, widens
// and wanders from then on: everything is a sum of the seconds since the aeroplanes were above the ride.
import * as T from 'three'
import {noiseShader} from '../../wild-ground'
import {breath} from '../wind'
import {cue,type Moment,type Plan,type Stage} from './cue'
import {coat,jet} from './jet'

const start=1172,above=12.6,seen=[1150,2560] as const
// x and v of the place where they are above the ride, which way they fly there, how hard they turn (m/s2), how fast.
export const pass={x:604,v:-38,way:-.11,turn:.9,speed:130,low:62}
// Metres to the right of the leader and behind him, in the wedge. Colour: 0 green, 1 white, 2 red. They come towards the
// rider, so the green is on their right, and he reads the flag from left to right.
export const wedge:readonly (readonly [side:number,back:number,down:number,colour:number])[]=[[0,0,0,1],[-6.2,11.5,.8,2],[6.2,11.5,.8,0],[-12.4,23,1.6,2],[0,23,1.8,1],[12.4,23,1.6,0],[-18.6,34.5,2.4,2],[0,37,3,1],[18.6,34.5,2.4,0]]
// They come without smoke and switch it on over the last hill.
const first=-15.5,lit=-9.6,last=6.5
const D=new T.Vector3(Math.cos(pass.way),0,-Math.sin(pass.way)),R=new T.Vector3(Math.sin(pass.way),0,Math.cos(pass.way))
// Where the leader is e seconds after he was above the ride: a long bend, down from the hills, and up again.
export const flown=(e:number,ground:number,out:T.Vector3)=>out.set(pass.x,ground+pass.low+(e<0?2.5*e*e/(1+.0132*e*e):1.7*e*e),-pass.v).addScaledVector(D,pass.speed*e).addScaledVector(R,.5*pass.turn*e*e)
const v3=(v:T.Vector3)=>`vec3(${v.toArray().map(n=>n.toFixed(5)).join()})`
function raise({root,r,way,sun,key,sky,clock,low}:Stage):Moment{
 const ground=r.height(pass.x,pass.v),since=cue(start),group=new T.Group();group.name='Nine jets';root.add(group)
 const jets=new T.InstancedMesh(jet(low),coat(),wedge.length);jets.name='Jet trainers';jets.frustumCulled=false;jets.castShadow=jets.receiveShadow=false;jets.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(jets)
 // Stations of a trail lie closest together where it goes over him.
 const m=low?44:110,at:number[]=[],who:number[]=[],idx:number[]=[],when=(u:number)=>{const w=u*2-1;return w<0?lit*(.30*-w+.70*w*w):last*(.4*w+.6*w*w)}
 // From the far side to the near side, as he sees it from below: the upper ones first.
 wedge.forEach(([side,back,down,colour],k)=>{for(let j=0;j<=m;j++)for(const s of [-1,1]){at.push(when(j/m),s,k);who.push(side,back,down,colour);if(j&&s>0){const b=at.length/3-1;idx.push(b-3,b-2,b-1,b-1,b-2,b)}}})
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('who',new T.Float32BufferAttribute(who,4));g.setIndex(idx)
 const uniforms={...T.UniformsUtils.clone(T.UniformsLib.fog),now_:{value:-99},breath,sun:{value:sun},key:{value:key},fill:{value:sky}}
 const smoke=new T.ShaderMaterial({name:'Tricolour smoke',transparent:true,depthWrite:false,side:T.DoubleSide,fog:true,premultipliedAlpha:true,uniforms,
  vertexShader:`attribute vec4 who;uniform float now_;uniform vec4 breath;varying vec3 smoke_,side_,to_;varying vec2 run_;varying float age_,seed_;flat varying float dye_;${noiseShader}
   #include <common>
   #include <fog_pars_vertex>
   vec3 flown_(float e){return vec3(${pass.x.toFixed(2)},${(ground+pass.low).toFixed(2)}+(e<0.?2.5*e*e/(1.+.0132*e*e):1.7*e*e),${(-pass.v).toFixed(2)})+${v3(D)}*${pass.speed.toFixed(1)}*e+${v3(R)}*${(.5*pass.turn).toFixed(3)}*e*e;}
   // How wide a trail of this age is, in metres to the side of its middle.
   float wide_(float a){return .55+1.95*pow(a,.62);}
   void main(){
    // Each aeroplane is behind the leader by its place in the wedge, and its smoke begins a few metres behind it.
    float late=(who.y+7.5)/${pass.speed.toFixed(1)},e=min(position.x,now_-late),a=max(0.,now_-late-e),k=position.z;vec3 p=flown_(e),axis=normalize(${v3(D)}*${pass.speed.toFixed(1)}+${v3(R)}*${pass.turn.toFixed(2)}*e+vec3(0.,(e<0.?5./pow(1.+.0132*e*e,2.):3.4)*e,0.));
    float s=e*${pass.speed.toFixed(1)},grow=1.+.045*a;p+=${v3(R)}*who.x*grow-vec3(0.,who.z,0.);
    // The wake rolls it up and down, the wind takes all of it along, more of it higher up, and it sinks a little.
    float wander=.34*pow(a,.86);p.y+=wander*((noise(vec2(s*.021,k*7.3))-.5)*2.+(noise(vec2(s*.058,k*3.1+9.))-.5))-.16*a;p+=${v3(R)}*wander*((noise(vec2(s*.017,k*5.7+20.))-.5)*2.6+(noise(vec2(s*.049,k*2.3+31.))-.5)*1.2);
    p.xz+=breath.xy*breath.z*a*(3.2+2.0*(noise(vec2(s*.004,3.))-.5));
    float w=wide_(a);vec3 see=normalize(cameraPosition-p),across=normalize(cross(axis,see));p+=across*position.y*w*1.5;
    smoke_=p;side_=across;to_=see;run_=vec2(s,position.y*1.5);age_=a;seed_=k;dye_=who.w;
    vec4 mvPosition=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
   }`,
  fragmentShader:`varying vec3 smoke_,side_,to_;varying vec2 run_;varying float age_,seed_;flat varying float dye_;uniform vec3 sun,key;uniform float fill;${noiseShader}
   #include <common>
   #include <fog_pars_fragment>
   // Lobes grow with the trail: two sizes, one fades into the next, so that no lobe ever slides.
   float lobes(vec2 q,float w){float l=log2(max(.5,w))+1.,i=floor(l),f=l-i;f=f*f*(3.-2.*f);float a=exp2(-i),b=a*.5;
    float x=noise(q*a+i*17.+seed_*5.1),y=noise(q*b+(i+1.)*17.+seed_*5.1);return mix(x,y,f)*.62+mix(noise(q*a*2.3+i*31.+seed_*2.),noise(q*b*2.3+(i+1.)*31.+seed_*2.),f)*.38;}
   void main(){
    float w=.55+1.95*pow(age_,.62),q=run_.y;if(age_<.004)discard;
    vec2 at=vec2(run_.x*.62,q*w);float fine=noise(at*vec2(1.5,1.9)/pow(w,.55)*1.9+seed_*13.),n=lobes(at,w)*.80+fine*.20,n2=lobes(at+vec2(.35,.45*clamp(dot(sun,side_)*5.,-1.,1.))*w,w)*.80+.10;
    // How deep one looks through it here: a round body whose rim is eaten by the lobes.
    // Each side has lobes of its own, or the trail would look like beads on a string.
    float edge=mix(lobes(vec2(at.x,40.-w*.7),w),lobes(vec2(at.x,80.+w*.7),w),smoothstep(-.5,.5,q)),rim=.52+.62*edge+.34*n,d=1.-q*q/(rim*rim);d-=.55*(1.-d)*(1.-fine);if(d<=0.)discard;float body=d*(.55+.45*d);
    float thick=mix(6.2,.0,smoothstep(30.,78.,age_))*pow(1.+age_*.16,-.60)*smoothstep(.0,.05,age_)*smoothstep(1.5,1.1,abs(q));
    // Old smoke has holes.
    thick*=smoothstep(0.,1.,(run_.x-(${(lit*pass.speed).toFixed(1)}))/46.+.5*(n-.5));float tau=thick*body*mix(1.,smoothstep(.22,.70,n)*1.7,smoothstep(3.,22.,age_));float alpha=1.-exp(-tau);if(alpha<.004)discard;
    // Its side to the sun is bright, the other lies in the shade of the smoke itself, lobes shade each other, and thin rims glow against the light.
    vec3 v=normalize(to_),s=normalize(side_);float qq=clamp(q/rim,-1.,1.);vec3 N=normalize(s*qq+v*sqrt(max(.02,1.-qq*qq)));float lit=.5+.5*dot(N,sun)+(n-n2)*1.5;lit=smoothstep(-.05,1.05,lit);
    float behind=max(0.,-dot(v,sun)),through=pow(behind,3.)*exp(-tau*1.1);
    vec3 dye=dye_<.5?vec3(.058,.200,.084):dye_<1.5?vec3(.66,.65,.635):vec3(.395,.056,.048);dye=mix(dye,vec3(dot(dye,vec3(.3,.55,.15))*1.15),smoothstep(10.,60.,age_)*.30);
    vec3 c=dye*.3183*(key*(.07+1.10*lit)+fill*vec3(.90,1.,1.14)*(.70+.40*lit))+mix(vec3(1.),dye*1.5,.85)*.3183*key*through*.12;
    gl_FragColor=vec4(c,1.);
    #include <fog_fragment>
    gl_FragColor.rgb*=alpha;gl_FragColor.a=alpha;
    #include <colorspace_fragment>
   }`});smoke.userData.emitter=true
 const trail=new T.Mesh(g,smoke);trail.name='Tricolour smoke';trail.frustumCulled=false;trail.renderOrder=5;group.add(trail)
 const M=new T.Matrix4(),p=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),eye=new T.Vector3(1e9,0,0);let e=-99,on=false,warm=3
 const stand=(k:number)=>{
  const [side,back,down]=wedge[k],t=e-back/pass.speed,h=.12;flown(t,ground,p);flown(t-h,ground,a);flown(t+h,ground,b);X.copy(b).sub(a).normalize()
  // They lean into the bend. Each has a little life of its own in the wedge.
  Y.copy(a).add(b).addScaledVector(p,-2).divideScalar(h*h);Y.y+=9.8;Z.crossVectors(X,Y).normalize();Y.crossVectors(Z,X)
  const own=(f:number)=>Math.sin(e*f+k*2.4);p.addScaledVector(R,side+.22*own(1.3));p.y-=down-.16*own(1.7);const roll=.02*own(2.1);Y.addScaledVector(Z,roll).normalize();Z.crossVectors(X,Y);M.makeBasis(X,Y,Z).setPosition(p);return M
 }
 for(let k=0;k<wedge.length;k++)jets.setMatrixAt(k,new T.Matrix4().makeTranslation(0,-500,0))
 const moment:Moment={name:'tricolour',from:seen[0],to:seen[1],at:new T.Vector3(),level:0,
  step(t){
   e=since(t,way)-above;on=way.at>seen[0]&&way.at<seen[1]&&e>first&&e<80;uniforms.now_.value=on?e:-99
   stand(4);moment.at.setFromMatrixPosition(M)
   const d=moment.at.distanceTo(eye.x>1e8?moment.at:eye),near=Math.min(1,140/Math.max(140,d));moment.level=on?Math.max(near*(e<14?1:0),.18*Math.min(1,Math.max(0,(78-e)/30))):0
  },
  roam(o){
   eye.copy(o);if(warm>0){warm--;group.visible=true;if(!on)return}
   group.visible=on;if(!on)return
   // Long gone behind the hills there are no aeroplanes any more, only what they have left.
   jets.visible=e<last+12;if(jets.visible){for(let k=0;k<wedge.length;k++)jets.setMatrixAt(k,stand(k));jets.instanceMatrix.needsUpdate=true}
  }}
 group.visible=false;void clock
 return moment
}
export const tricolour:Plan={raise}
