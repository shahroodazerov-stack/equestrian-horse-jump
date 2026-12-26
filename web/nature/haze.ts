// Low mist over the water and in the hollows. It rises in single wisps: each
// stands on the water without a cutting line, thins upwards into rags, and
// wide clear stretches lie between one drift and the next.
import * as T from 'three'
import {V,rand,clip} from '../mesh'
import {riverOf} from '../../content/country'
import {noiseShader} from '../wild-ground'
import {noise,type Relief} from '../wild-relief'
import {wallOf} from '../wild-falls'
import {breath} from './wind'
import {granite} from './domes'
// How high the air is free around a place: the lowest boughs of the trees that stand within `far` metres of it.
export function roofOver(r:Relief,x:number,v:number,far:number){
 let free=99;for(let i=0;i<13;i++){const d=i?far*(i%2?.5:1):0,a=i*1.05,X=Math.round((x+d*Math.cos(a)-r.x0)/2),J=Math.round((-v+d*Math.sin(a)-r.z0)/2);if(X<0||J<0||X>=r.cx||J>=r.cz)continue;const h=r.chart[4*(J*r.cx+X)+3]*40/255;if(h>3)free=Math.min(free,Math.max(1.5,h*.24))}
 return free
}
export function haze(root:T.Object3D,r:Relief,sc:T.Scene,sun:T.Vector3,key:T.Vector3,clock:T.IUniform,low:boolean){
 const {b,c}=r,{f,r:river,l}=riverOf(c)!;if(c.land==='jungle')granite(root,sc,r,clock,low);if(b.mist<.05)return
 // Where it stands, how wide and tall, its own seed, how thick, and how far up its foot is hidden.
 const q=rand(616),at:number[]=[],put=(x:number,v:number,w:number,h:number,y:number,k:number,foot:number)=>at.push(x,y,-v,w,h,q(),k,foot)
 const n=Math.round(b.mist*(low?46:120));for(let i=0;i<n;i++){
  const s=-420+840*q(),side=(q()-.5)*(2*river.wide(s)+26),drift=clip((noise(s*.021+7,side*.03)-.40)/.24)
  const [x,v]=l.strand?[l.a[0]-100+900*q(),l.strand-60-90*q()]:f.at(s,river.centre(s)+side)
  if(!l.strand&&drift<.06)continue
  // Most of it lies low. A few columns climb, as they do on a cold morning.
  // Under a tree it stays below the boughs: a sheet that cuts through a crown ends there in a line.
  const wide=18+30*q(),tall=Math.min(q()<.22?6+7*q():1.6+3.2*q(),roofOver(r,x,v,wide*.5));put(x,v,wide*(tall>6?.55:1),tall,l.strand?r.height(x,v)-.4:river.level(s)-.15,(.22+.30*q())*(l.strand?.7:.35+.65*drift)*(tall>6?.65:1),.9)
 }
 if(c.land==='jungle')for(let i=0;i<70;i++){const k=c.route[Math.floor(q()*c.route.length)],a=q()*6.28,d=45+190*q(),x=k[0]+d*Math.cos(a),v=k[1]+d*Math.sin(a);put(x,v,60+50*q(),14+14*q(),r.height(x,v)+3,.12+.10*q(),4)}
 const wall=wallOf(r);if(wall)for(let i=0;i<34;i++){const [x,v]=wall.at((q()-.5)*wall.W*2.1,2.5+5*q());put(x,v,5+7*q(),3+7*q()*q(),wall.low-.7,.55,.8)}
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0],3));g.setIndex([0,1,2,1,3,2])
 const data=new T.InstancedInterleavedBuffer(new Float32Array(at),8);g.setAttribute('spot',new T.InterleavedBufferAttribute(data,4,0));g.setAttribute('kind',new T.InterleavedBufferAttribute(data,4,4));g.instanceCount=at.length/8
 const fog=sc.fog as T.FogExp2,m=new T.ShaderMaterial({name:'Mist',transparent:true,depthWrite:false,uniforms:{clock,breath,sun:{value:sun},key:{value:key},air:{value:fog?.color??V(.6,.65,.7)},relief_:{value:r.ground},chart:{value:r.map!},box:{value:r.box},cells:{value:new T.Vector2(r.nx,r.nz)}},
  vertexShader:`attribute vec4 spot,kind;varying vec2 p_,m_;varying vec3 w_;varying float own,dens,glow,foot;uniform vec3 sun;uniform float clock;uniform vec4 breath;
  void main(){vec3 at=spot.xyz;at.xz+=breath.xy*(mod(clock*.35+kind.y*24.,24.)-12.);float life=1.-abs(mod(clock*.35+kind.y*24.,24.)/12.-1.);
   vec3 e=cameraPosition-at;float d=length(e.xz);vec3 side=normalize(vec3(e.z,0.,-e.x));vec3 w=at+side*position.x*spot.w+vec3(0.,position.y*kind.x,0.);
   p_=vec2(position.x+.5,position.y);m_=vec2(position.x*spot.w,position.y*kind.x);own=kind.y;foot=kind.w;dens=kind.z*smoothstep(0.,.35,life)*smoothstep(9.,34.,d)*smoothstep(620.,300.,d);
   w_=w;glow=pow(max(0.,dot(normalize(w-cameraPosition),sun)),4.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:`varying vec2 p_,m_;varying vec3 w_;varying float own,dens,glow,foot;uniform sampler2D relief_,chart;uniform vec4 box;uniform vec2 cells;uniform float clock;uniform vec3 key,air;${noiseShader}
   void main(){
    // The rags are the same size on every wisp, in metres, and they climb slowly while they turn.
    vec2 q=m_*vec2(.085,.24)+own*47.+vec2(clock*.018,-clock*.05);q+=.55*(vec2(noise(q*1.7+3.),noise(q*1.7+19.))-.5);
    float n=noise(q)*.52+noise(q*2.3+9.)*.30+noise(q*5.1)*.18,x=abs(p_.x*2.-1.);
    // The further up and out, the thicker a rag has to be to stay: no edge follows the shape of the sheet.
    float need=.14+.62*pow(p_.y,1.25)+.44*x*x,a=smoothstep(need-.06,need+.30,n)*smoothstep(0.,foot,m_.y)*(1.-smoothstep(.80,1.,x))*(1.-smoothstep(.82,1.,p_.y))*dens;
    // Where the sheet comes near ground or a crown it thins out. Otherwise whatever is solid cuts it, and a cut is a line.
    if(a>.003){vec2 uv=(w_.xz-box.xy)/box.zw;if(uv.x>0.&&uv.y>0.&&uv.x<1.&&uv.y<1.){float over=w_.y-textureLod(relief_,(uv*(cells-1.)+.5)/cells,0.).r;
     float tall=40.*max(textureLod(chart,uv,1.5).a,1.25*textureLod(chart,uv,3.).a);a*=smoothstep(0.,min(2.5,foot),over)*mix(1.,smoothstep(-.12,.30,over/max(tall,.1)-.85),smoothstep(1.2,4.,tall));}}
    if(a<.003)discard;gl_FragColor=vec4(air*1.05+key*glow*.16,a);
   #include <colorspace_fragment>
   }`})
 m.userData.emitter=true;const o=new T.Mesh(g,m);o.name='Mist';o.frustumCulled=false;o.renderOrder=6;root.add(o)
}
