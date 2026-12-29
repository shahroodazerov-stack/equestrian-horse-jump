// Stones: round ones that the river has carried, broken ones that came down from
// the hills. They know the water. The part below its line is seen through it, a
// dark wet band runs around them, and the water carries their reflection, a
// collar of foam and the wake that the current draws behind them.
import * as T from 'three'
import {V,rand,clip} from '../mesh'
import {riverOf} from '../../content/country'
import {hills,noise,type Relief} from '../wild-relief'
import {layer} from '../wild-lands'
import {noiseShader,wildSheets} from '../wild-ground'
import {wallOf} from '../wild-falls'
import {breath,windShader} from './wind'
import {waterSheets,waveShader} from './waves'

type Spot={x:number,v:number,r:number}
// Calls for each step of the ride: where the pair is, in world x and z. The
// stones near it get their full shape, those far away a rough one.
export const walk={step:undefined as ((x:number,z:number)=>void)|undefined}
// Kind (round or broken), how fine, from and to how many metres. Seven rows of
// stones, seven draws. Below .42 metres a stone casts no shadow of its own.
const ranks=[{small:true,round:true,fine:[1,1],to:[60,30]},{small:true,round:false,fine:[1,1],to:[60,30]},
 {round:true,fine:[5,2],to:[34,18]},{round:false,fine:[5,2],to:[34,18]},{round:true,fine:[2,1],from:[34,18],to:[130,80]},{round:false,fine:[2,1],from:[34,18],to:[130,80]},
 {round:false,fine:[1,0],from:[130,80],to:[520,260],any:true}] as readonly {small?:boolean,round:boolean,fine:readonly [number,number],from?:readonly [number,number],to:readonly [number,number],any?:boolean}[]
const shape=(river:boolean,own:number,detail:number)=>{
 const g=new T.IcosahedronGeometry(1,detail),p=g.getAttribute('position'),q=rand(own*977+5),o=own*13.7
 // Frost splits a rock along flat faces. The river rounds them off again.
 const cuts=Array.from({length:river?3:9},()=>{const a=q()*6.283,y=q()*1.7-.85,s=Math.sqrt(1-y*y);return [s*Math.cos(a),y,s*Math.sin(a),(river?.74:.56)+.26*q()]})
 for(let j=0;j<p.count;j++){
  const x=p.getX(j),y=p.getY(j),z=p.getZ(j);let k=river?1/Math.pow(Math.abs(x)**2.5+Math.abs(y)**2.5+Math.abs(z)**2.5,.4)*(.86+.34*hills(x*.8+o,y*.8+z*.7+o)):.86+.42*hills(x*1.1+o,y*1.1+z*.8+o)
  for(const [a,e,h,d] of cuts){const u=(x*a+y*e+z*h)*k;if(u>d)k*=1-(u-d)/u*(river?.62:.93)}
  if(!river)k+=.055*(noise(x*4.1+z*2.2+o,y*4.1-z)-.5)+.03*(noise(x*9+o,y*9+z*5)-.5)
  p.setXYZ(j,x*k,y*k,z*k)
 }
 g.deleteAttribute('uv');g.computeVertexNormals()
 // Rough shapes share the light between their faces, or they glitter like cut glass from afar.
 if(detail<3){const n=g.getAttribute('normal'),m=new Map<string,number[]>();for(let j=0;j<p.count;j++){const k=[p.getX(j),p.getY(j),p.getZ(j)].map(v=>Math.round(v*300)).join();const l=m.get(k);if(l)l.push(j);else m.set(k,[j])}
  for(const l of m.values()){const a=V();for(const j of l)a.add(V(n.getX(j),n.getY(j),n.getZ(j)));a.normalize();for(const j of l)n.setXYZ(j,a.x,a.y,a.z)}}
 return g
}
export function stones(root:T.Object3D,r:Relief,keep:readonly Spot[],sun:T.Vector3,key:T.Vector3,fill:number,clock:T.IUniform,low:boolean){
 walk.step=undefined;const sheets=wildSheets()!,water=waterSheets(),{b,c}=r,{f,r:river,l}=riverOf(c)!,q=rand(l.seed*4421),lists:T.Matrix4[][]=[[],[],[],[],[],[]],rings:number[]=[]
 const flow=(s:number)=>{const c1=(river.centre(s+2)-river.centre(s-2))/4,k=Math.hypot(1,c1),d=f.at(1,c1),o=f.at(0,0);return [(d[0]-o[0])/k,-(d[1]-o[1])/k]}
 const put=(x:number,v:number,s:number,sink:number,round:boolean,at?:number)=>{
  const size=V(s*(1+.55*q()),s*(round?.46+.36*q():.60+.42*q()),s*(.8+.4*q())),turn=q()*6.283,big=s>.42?1:0,y=r.height(x,v)-sink*size.y
  lists[(round?0:3)+(big?1+Math.floor(q()*2):0)].push(new T.Matrix4().compose(V(x,y,-v),new T.Quaternion().setFromEuler(new T.Euler((q()-.5)*(round?.3:.9),turn,(q()-.5)*(round?.3:.9))),size))
  // Stones that break the surface: middle, half its width there, and its top.
  if(at===undefined||s<.2)return
  const top=y+size.y*.78,line=river.level(at);if(top<line+.05||y-size.y>line||Math.abs(y-line)>size.y)return
  const wide=Math.sqrt(Math.max(.05,1-((line-y)/(size.y*.86))**2))*.90,[u,w]=flow(at);rings.push(x,line,-v,turn,size.x*wide,size.z*wide,top-line,q(),u,w)
 }
 if(!l.strand)for(let s=-560;s<560;s+=2.6/b.stones){
  const side=q()<.5?-1:1,bed=q()<.34*b.water.rush+.06,w=river.wide(s),e=bed?w*(.45+.52*Math.sqrt(q())):w+(-1.9+6*q()*q()),[x,v]=f.at(s,river.centre(s)+side*e);if(r.near(x,v)<8)continue
  const size=bed?.45+.95*q():.2+1.0*q()**3;put(x,v,size,bed?.10:.30,true,s)
  // Smaller ones gather in its lee.
  for(let n=Math.floor(q()*(low?1.6:3.4));n>0;n--){const d=size*(1.1+1.5*q()),a=q()*6.283,X=x+d*Math.cos(a),Z=v+d*Math.sin(a);if(r.near(X,Z)>8)put(X,Z,size*(.18+.34*q()),.25,true,s+d*Math.cos(a))}
 }
 const wall=wallOf(r);if(wall)for(let i=0;i<150;i++){const t=(q()-.5)*110,e=Math.abs(t),[x,v]=wall.at(t,3+(e<wall.W?2+5*q():7*q()*q()));if(e<wall.W&&q()<.6)continue;put(x,v,.5+1.9*q()*q(),.3,false)}
 const N=Math.round(900*b.stones*(b.hills.crag+.12));for(let i=0;i<N;i++){const k=c.route[Math.floor(q()*c.route.length)],a=q()*6.283,d=9+130*q()*q(),x=k[0]+Math.cos(a)*d,v=k[1]+Math.sin(a)*d;if(r.near(x,v)<8.5||l.strand||keep.some(o=>Math.hypot(o.x-x,o.v-v)<o.r))continue;put(x,v,.25+1.35*q()**3,.30,false)}
 const rock=b.rock===layer.sand?layer.cliff:b.rock,lake=clip(1-b.water.rush*3)
 const mat=new T.MeshStandardMaterial({roughness:.9})
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{sheet:{value:sheets[0]},slopes:{value:sheets[1]},relief_:{value:r.ground},box:{value:r.box},cells:{value:new T.Vector2(r.nx,r.nz)},deep:{value:new T.Color(b.water.deep)},shallow:{value:new T.Color(b.water.shallow)},clock,breath,waveMap:{value:water.waves},laceMap:{value:water.lace}})
  s.vertexShader='varying vec3 at3,up3;varying float own;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 w=vec4(transformed,1.);vec3 n=normal;\n#ifdef USE_INSTANCING\nmat3 M=mat3(instanceMatrix);w=instanceMatrix*w;n=M*(n/vec3(dot(M[0],M[0]),dot(M[1],M[1]),dot(M[2],M[2])));own=fract(instanceMatrix[3].x*.37+instanceMatrix[3].z*.71);\n#endif\nat3=(modelMatrix*w).xyz;up3=mat3(modelMatrix)*n;}')
  s.fragmentShader=`varying vec3 at3,up3;varying float own;uniform highp sampler2DArray sheet,slopes;uniform sampler2D relief_;uniform vec4 box;uniform vec2 cells;uniform vec3 deep,shallow;uniform float clock;${low?'\n#define PLAIN':''}
  ${noiseShader}${windShader}${waveShader}
  vec3 lean_;float crev,wet_;
`+s.fragmentShader.replace('#include <map_fragment>',`{
   vec3 N=normalize(up3),w=pow(abs(N),vec3(4.));w/=w.x+w.y+w.z;float k=.62,L=${rock.toFixed(1)};vec3 p=at3+own*7.3;
   vec4 a=texture(sheet,vec3(p.zy*k,L))*w.x+texture(sheet,vec3(p.xz*k,L))*w.y+texture(sheet,vec3(p.xy*k,L))*w.z;vec3 nx=texture(slopes,vec3(p.zy*k,L)).xyz,ny=texture(slopes,vec3(p.xz*k,L)).xyz,nz=texture(slopes,vec3(p.xy*k,L)).xyz,tx=nx*2.-1.,ty=ny*2.-1.,tz=nz*2.-1.;
   lean_=vec3(0.,tx.y,tx.x)*w.x+vec3(ty.x,0.,-ty.y)*w.y+vec3(tz.xy,0.)*w.z;crev=nx.z*w.x+ny.z*w.y+nz.z*w.z;
   float level=texture2D(relief_,((at3.xz-box.xy)/box.zw*(cells-1.)+.5)/cells).g,up=level>-50.?at3.y-level-lapAt(at3.xz,clock):9.,n1=noise(at3.xz*2.3+at3.y*1.7)*.6+noise(at3.xz*9.+at3.y*7.)*.4;
   // What the flood washes stays bare. Moss and lichen start above it.
   float m=smoothstep(.45,.85,N.y+.5*(n1-.5))*smoothstep(.22,.75,up+.3*(n1-.5)),grey=dot(a.rgb,vec3(.3,.6,.1));vec3 moss=texture(sheet,vec3(at3.xz*.8,9.)).rgb*vec3(.34,.46,.20);
   ${rock===layer.cliff?'a.rgb*=vec3(.30,.285,.26)/vec3(.524,.364,.246);':''}a.rgb=mix(a.rgb,vec3(grey)*mix(vec3(.88,.96,1.06),vec3(1.18,1.0,.82),own),.62);
   vec3 col=mix(a.rgb*(.80+.55*fract(own*7.)),moss,m*${c.land==='lavender'?'.12':'.62'});
   // A pale film of dried silt, then the wet band, then weed at the line.
   col=mix(col,vec3(.24,.225,.195),.30*smoothstep(.55,.22,up)*smoothstep(.10,.2,up));
   wet_=smoothstep(.19,.06,up+.10*(n1-.5));col*=mix(vec3(1.),vec3(.40,.38,.36),wet_);col=mix(col,vec3(.035,.042,.012),.55*smoothstep(.05,-.02,up)*smoothstep(-.35,-.05,up)*smoothstep(.3,.7,n1));
   if(up<0.){float path=-up*(1.15+1./max(.45,abs(normalize(cameraPosition-at3).y)));vec3 body=mix(shallow*.22,deep*.55,1.-exp(up*1.1));col=mix(body,col*(.78+1.5*min(texture2D(laceMap,at3.xz*.42+breath.xy*clock*.1).g,texture2D(laceMap,at3.xz*.55+.37-breath.yx*clock*.08).g)),exp(-path*${(b.water.clear>1?.95:.42/b.water.clear).toFixed(3)}*vec3(${b.water.clear>1?'.52,.13,.11':'1.05,.70,.92'})));wet_=0.;lean_*=exp(up*2.);}
   diffuseColor.rgb=col;}`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.93,.22,wet_);')
   .replace('#include <normal_fragment_maps>','normal=normalize(normal+mat3(viewMatrix)*lean_*.9);')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=mix(.5,1.,wet_);')
   .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=crev;reflectedLight.indirectSpecular*=crev*mix(.5,1.,wet_);')
 }
 mat.customProgramCacheKey=()=>'nature-stone'+rock+c.land+low
 const e=low?1:0,small=[lists[0],lists[3]],big=[[...lists[1],...lists[2]],[...lists[4],...lists[5]]],rows=ranks.map((k,i)=>{
  const own=k.any?[...big[0],...big[1]]:(k.small?small:big)[k.round?0:1];if(!own.length)return
  const o=new T.InstancedMesh(shape(k.round,k.round?1:4,k.fine[e]),mat,own.length);o.name='Stones '+i;o.castShadow=!k.small&&!k.any;o.receiveShadow=true;o.boundingSphere=new T.Sphere();o.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(o);return {k,o,own}
 }).filter(v=>!!v)
 let X=NaN,Z=NaN
 const choose=(x:number,z:number)=>{
  if(Math.hypot(x-X,z-Z)<5)return;X=x;Z=z
  for(const {k,o,own} of rows){let n=0,y0=1e9,y1=-1e9;const from=k.from?.[e]??-1,to=k.to[e];for(const m of own){const d=Math.hypot(m.elements[12]-x,m.elements[14]-z),y=m.elements[13];if(d>=from&&d<to){o.setMatrixAt(n++,m);y0=Math.min(y0,y);y1=Math.max(y1,y)}}o.count=n;o.boundingSphere!.set(new T.Vector3(x,n?(y0+y1)/2:0,z),to+3+(n?(y1-y0)/2:0));o.instanceMatrix.needsUpdate=true}
 }
 choose(c.spawn[0],-c.spawn[1]);walk.step=choose;root.addEventListener('removed',()=>{if(walk.step===choose)walk.step=undefined})
 if(!rings.length)return
 // One flat square of water for each stone that breaks the surface.
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,0,-1,1,0,-1,-1,0,1,1,0,1],3));g.setIndex([0,2,1,1,2,3])
 const data=new T.InstancedInterleavedBuffer(new Float32Array(rings),10);g.setAttribute('spot',new T.InterleavedBufferAttribute(data,4,0));g.setAttribute('size',new T.InterleavedBufferAttribute(data,4,4));g.setAttribute('way',new T.InterleavedBufferAttribute(data,2,8));g.instanceCount=rings.length/10
 const ring=new T.ShaderMaterial({name:'Water at the stones',transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,defines:low?{PLAIN:''}:{},
  uniforms:{sun:{value:sun},key:{value:key},fill:{value:fill},clock,breath,waveMap:{value:water.waves},laceMap:{value:water.lace},rush:{value:b.water.rush}},
  vertexShader:`attribute vec4 spot,size;attribute vec2 way;varying vec3 at3,mid;varying vec4 size_;varying vec2 way_,turn_;uniform float rush;
   void main(){float s=max(size.x,size.y);vec3 d=cameraPosition-spot.xyz;float far=length(d.xz);
    // The square reaches down the stream and towards the eye, where the reflection falls.
    float reach=s*2.3+min(size.z*far/max(.4,d.y),6.*s)+s*3.5*rush;vec3 w=spot.xyz+position*reach;mid=spot.xyz;size_=size;way_=way;turn_=vec2(cos(spot.w),sin(spot.w));at3=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);if(far>140.)gl_Position=vec4(2.,2.,2.,1.);}`,
  fragmentShader:`varying vec3 at3,mid;varying vec4 size_;varying vec2 way_,turn_;uniform vec3 sun,key;uniform float fill,clock,rush;
   ${noiseShader}${windShader}${waveShader}
   void main(){
    vec2 q=at3.xz,d=q-mid.xz,o=vec2(turn_.x*d.x-turn_.y*d.y,turn_.y*d.x+turn_.x*d.y);vec3 eye=at3-cameraPosition;float dist=length(eye);eye/=dist;
    // Its edge is not an ellipse, and neither is the water around it.
    float rough=.16*(noise(o*2.7+size_.w*31.)-.5)+.10*(noise(o*7.1+size_.w*11.)-.5),e=length(o/size_.xy)+rough,s=max(size_.x,size_.y),out_=(e-1.)*min(size_.x,size_.y);
    vec2 a=vec2(dot(d,way_),dot(d,vec2(-way_.y,way_.x)))/s;float gust=gustAt(q,clock);
    vec2 tilt=sea(q,clock,vec3(.026,.062,.05)*gust+vec3(.004,.006,.004)).xy;
    vec2 z=q-way_*rush*(fract(clock*.21)-.5)*4.7,z1=q-way_*rush*(fract(clock*.21+.5)-.5)*4.7;float k=abs(2.*fract(clock*.21)-1.),net=mix(texture2D(laceMap,z*.55).r,texture2D(laceMap,z1*.55+.3).r,k);
    // The current piles up in front, parts into two folds and closes far behind.
    float fold=abs(abs(a.y)-.86-.17*max(0.,a.x))*(1.+.4*max(0.,a.x)),trail=smoothstep(-.7,.3,a.x)*exp(-max(0.,a.x)*.75)*rush,v_=smoothstep(.34,.0,fold)*trail,lee=smoothstep(.95,.2,abs(a.y))*smoothstep(.4,1.,a.x)*exp(-max(0.,a.x-.8)*.55)*rush,pile=smoothstep(.42*s,.0,out_)*smoothstep(.35,-.9,a.x)*rush;
    tilt+=way_*(v_*.22-pile*.18)*(net-.4)*2.;
    // The stone seen again in the water: one ray against one ellipsoid.
    vec3 n=normalize(vec3(-tilt.x,1.,-tilt.y)),r=reflect(eye,n);r.y=abs(r.y)+.01;vec2 R=vec2(turn_.x*r.x-turn_.y*r.z,turn_.y*r.x+turn_.x*r.z);
    vec3 C=vec3(o.x/size_.x,0.,o.y/size_.y),D=vec3(R.x/size_.x,r.y/size_.z,R.y/size_.y);float A=dot(D,D),B=dot(C,D),h=B*B-A*(dot(C,C)-1.)+.10*(noise(vec2(o.x-o.y,size_.w*9.+r.y*7.)*3.)-.5);
    float c=clamp(-dot(eye,n),.02,1.),f=.02+.98*pow(1.-c,5.),hit=B<0.?smoothstep(-.02,.10,h):0.,facing=clamp(dot(-normalize(vec3(D.x,.2,D.z)),sun)*.5+.5,0.,1.);
    vec3 stone=vec3(.115,.108,.092)*.3183*(key*(.10+.55*facing*facing)+fill*.55);
    float dark=hit*smoothstep(.0,.30,f)*.88;vec4 col=vec4(stone*dark*max(f,.35),dark);
    // The meniscus: a hair of shade where the water climbs the stone.
    float line=smoothstep(.035,.0,abs(out_-.01));col=mix(col,vec4(col.rgb*.4,max(col.a,.5)),line*.55);
    float foam=smoothstep(.52,.80,net+.55*pile+.45*v_-.18)*smoothstep(.02,.35,pile+v_+.55*lee)+smoothstep(.07,.0,out_)*(.12+.45*rush)*smoothstep(.42,.70,net+.2*gust);foam=clamp(foam,0.,.92)*step(0.,out_+.03);
    vec3 white=vec3(.78,.81,.82)*(key*max(.25,sun.y)+fill)*.3183;col=mix(col,vec4(white,1.),foam);
    col*=smoothstep(140.,90.,dist);if(col.a<.004)discard;gl_FragColor=vec4(col.rgb/max(col.a,1e-4),col.a);
    #include <colorspace_fragment>
   }`})
 ring.userData.emitter=true;const o=new T.Mesh(g,ring);o.name='Water at the stones';o.userData.rings=rings;o.frustumCulled=false;o.renderOrder=3;root.add(o);void lake
}
