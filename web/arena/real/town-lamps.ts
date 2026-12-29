// A town on a slope after sunset, seen across its harbour: what one sees of it are its lamps. One draw for all of them: sodium along the
// streets, a white one here and there where the town has changed them, and the lit doors and shop fronts at the foot of the houses.
import * as T from 'three'
import type {Building} from '../../estate'
import {lot} from '../lived'
import type {Berth} from './boats'

const {hypot,max,min,floor}=Math
const sodium:[number,number,number]=[1,.50,.15],led:[number,number,number]=[1,.84,.62],shop:[number,number,number]=[1,.72,.42]
export type Lit={at:[number,number,number],dye:readonly [number,number,number],size:number,
 // The red lamp on something tall: so many seconds from one time to the next.
 beat?:number}
// Street lamps stand along the fronts, every thirty metres or so, six metres up. `from`: nothing nearer to the ring than that.
export function streets(list:readonly Building[],o:{from:number,every:number}):Lit[]{
 const out:Lit[]=[]
 list.forEach((b,k)=>{
  const n=b.p.length/2;let cx=0,cz=0;for(let i=0;i<n;i++){cx+=b.p[2*i]/n;cz+=b.p[2*i+1]/n}
  if(hypot(cx,cz)<o.from)return
  for(let i=0;i<n;i++){
   const j=(i+1)%n,[x0,z0,x1,z1]=[b.p[2*i],b.p[2*i+1],b.p[2*j],b.p[2*j+1]],L=hypot(x1-x0,z1-z0);if(L<7)continue
   // The side that looks away from the harbour is not seen, and its lamps would shine through the house.
   const nx=(z1-z0)/L,nz=(x0-x1)/L,s=(nx*((x0+x1)/2-cx)+nz*((z0+z1)/2-cz))>0?1:-1;if((nx*s*-cx+nz*s*-cz)<0)continue
   for(let u=(.2+.6*lot([k,i,1]))*o.every;u<L;u+=o.every*(.7+.6*lot([k,i,floor(u)]))){
    const r=(q:number)=>lot([k*31+i,floor(u),q]);if(r(1)<.22)continue
    const off=2.4+4*r(2),x=x0+(x1-x0)*u/L+nx*s*off,z=z0+(z1-z0)*u/L+nz*s*off,front=r(3)<.30
    out.push({at:[x,b.y+(front?2.4:5.4+2.2*r(4)),z],dye:front?shop:r(5)<.74?sodium:led,size:front?.55:.75+.5*r(6)})
   }
  }
 })
 return out
}
// Boats in the evening: the large ones have their saloons and decks lit, of the small ones one in four an anchor light on the mast.
const longOf=[6.6,7.6,9.6,13.4,11.4,36,11.8,25,27],mast=[0,9.5,12.5,16,0,11.5,0,9,9.5],cabin:[number,number,number]=[1,.70,.38],white:[number,number,number]=[1,.93,.84]
export function onBoard(list:readonly Berth[],level:number):Lit[]{
 const out:Lit[]=[]
 list.forEach((b,i)=>{
  const r=(q:number)=>lot([i,q,77]),k=b.size??1,L=longOf[b.kind]*k,s=Math.sin(b.yaw),c=Math.cos(b.yaw),put=(u:number,o:number,h:number,dye:Lit['dye'],size:number)=>out.push({at:[b.x+s*u+c*o,level+h,b.z+c*u-s*o],dye,size})
  if(mast[b.kind]&&r(1)<(L>20?.9:.26))put(0,0,mast[b.kind]*k+.3,white,.07)
  if(L>20){if(r(2)<.82)for(const [h,share] of [[2.2,.62],[4.6,.50],[6.8,.30]] as const)for(let u=-L*share/2;u<=L*share/2;u+=2.3)for(const e of [-1,1])if(lot([i,h,u+e*50])>.30)put(u-L*.05,e*L*.085,h*k,lot([i,h,u])<.8?cabin:white,.62)}
  else if(L>9&&r(3)<.34)for(const u of [-.12,.06])put(L*u,.9*(r(4)<.5?1:-1),1.5,cabin,.5)
 })
 return out
}
export function townLamps(root:T.Object3D,list:readonly Lit[],power=1,water?:number){
 const tall={value:1080},g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(list.flatMap(l=>l.at),3));g.setAttribute('dye',new T.Float32BufferAttribute(list.flatMap((l,i)=>l.dye.map(v=>v*power*(.55+.9*lot([i,7,5])))),3));g.setAttribute('wide',new T.Float32BufferAttribute(list.map(l=>l.size),1));g.setAttribute('beat',new T.Float32BufferAttribute(list.map(l=>l.beat??0),1))
 const now={value:0}
 const m=new T.ShaderMaterial({name:'Lamps of the town',transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{tall,now},
  // Two pixels at least, and as much weaker as the lamp is smaller than that: so none of them flickers when the camera moves.
  vertexShader:`attribute vec3 dye;attribute float wide,beat;uniform float tall,now;varying vec3 glow;
   void main(){vec4 v=viewMatrix*vec4(position,1.);float d=length(v.xyz);v.xyz*=1.-3./d;gl_Position=projectionMatrix*v;float s=wide*2.6*tall*.5*projectionMatrix[1][1]/d,q=clamp(s,2.4,9.*max(1.,wide/1.25));gl_PointSize=q;glow=dye*min(1.,min(s,q)*min(s,q)/(q*q)*1.5+.25)*exp(-d*.00045);
    // What burns far off trembles in the warm air over the ground; a warning lamp swells and fades.
    float own=position.x*.713+position.z*1.31;glow*=beat>0.?.06+1.5*pow(.5+.5*sin(now*6.283/beat),3.):.94+.10*sin(now*7.1+own)*sin(now*4.3+own*1.7);}`,
  fragmentShader:`varying vec3 glow;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float k=1.-r;gl_FragColor=vec4(glow*(k*k*k*k*2.4+.05*k),1.);
   #include <colorspace_fragment>
  }`})
 m.userData.emitter=true
 const o=new T.Points(g,m);o.name='Lamps of the town';o.frustumCulled=false;o.renderOrder=4;o.userData.noShadow=true
 o.userData.tick=(seconds:number)=>{now.value=seconds}
 const size=new T.Vector2();o.onBeforeRender=r=>{r.getDrawingBufferSize(size);const t=r.getRenderTarget();tall.value=t?t.height:size.y}
 root.add(o);if(water===undefined)return o
 // On the water each of them draws a line towards the eye, broken by the ripples: seen where the way to its image meets the surface.
 const w=new T.ShaderMaterial({name:'Lamps on the water',transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{tall,level:{value:water}},
  vertexShader:`attribute vec3 dye;attribute float wide;uniform float tall,level;varying vec3 glow;varying vec2 seed;
   void main(){vec3 e=cameraPosition,m=vec3(position.x,2.*level-position.y,position.z);float t=(e.y-level)/max(.01,e.y-m.y);vec3 p=e+(m-e)*t;p.y=level+.06;vec4 v=viewMatrix*vec4(p,1.);float d=length(v.xyz);
    gl_Position=projectionMatrix*v;float s=(1.6+.055*d*min(1.,6./e.y))*tall*.5*projectionMatrix[1][1]/d;gl_PointSize=clamp(s,6.,120.);seed=vec2(fract(position.x*.37+position.z*.11),d);
    float low=clamp((e.y-level)/distance(e.xz,p.xz),0.,1.);glow=dye*wide*(.02+.98*pow(1.-low,5.))*exp(-d*.0006)*step(level,e.y);}`,
  fragmentShader:`varying vec3 glow;varying vec2 seed;float h(float n){return fract(sin(n*91.7+seed.x*57.)*4375.5);}
   void main(){vec2 q=gl_PointCoord*2.-1.;float y=gl_PointCoord.y*11.,i=floor(y),f=fract(y),a=mix(h(i),h(i+1.),f*f*(3.-2.*f)),off=(mix(h(i+31.),h(i+32.),f)-.5)*.16,line=exp(-pow((q.x-off)/(.055+.05*a),2.));float k=line*smoothstep(.28,.80,a)*(1.-smoothstep(.35,1.,abs(q.y)));gl_FragColor=vec4(glow*k*.55,1.);
   #include <colorspace_fragment>
  }`})
 w.userData.emitter=true
 const l=new T.Points(g,w);l.name='Lamps on the water';l.frustumCulled=false;l.renderOrder=4;l.userData.noShadow=true;l.onBeforeRender=o.onBeforeRender;root.add(l);return o
}
