// The field: an uneven pasture with eaten patches and tussocks, a worn path
// along the fence, mud at the gate, a trough and two old trees. Turf, blades
// and trees are those of the Countryside department. Behind the fence stands a
// real landscape, a photograph all the way round, cut out of its sky, so that
// the hour and the weather can put any sky of the game behind it.
import * as T from 'three'
import {broadcast,type Shot} from '../../broadcast'
import {economy} from '../../lite'
import {V,clip,mix} from '../../mesh'
import {shareSun} from '../../sun-shadow'
import {diffuseProbe,horizonColour,shareDiffuse,skyDome,skyProbe,type Plate,type Rig} from '../../photo-sky'
import {moods,type MoodName} from '../../light/moods'
import {groundMaterial,groundTiles,loadWildGround} from '../../wild-ground'
import {noise,smooth,step,type Relief} from '../../wild-relief'
import {layer,type Biome} from '../../wild-lands'
import {growths,standing} from '../../nature/grass-tufts'
import {breath} from '../../nature/wind'
import {closeTrees,forest,loadTrees} from '../../forest'
import {loadNear} from '../../near-trees'
import {loadWilds} from '../../flora'
import {loadCountry,skins} from '../../country-fence'
import {wake} from '../../wake'
import type {Course} from '../../../content/courses'
import type {Impression} from '../../footing'
import {sets,type Hour} from './hour'
import {coldOf,kindOf,type Kind} from './outdoors'
import {herbs} from './meadow-herbs'
import {mist} from './meadow-mist'
import {winterOaks,winterWood} from './winter-wood'
import {meadowRain} from './meadow-rain'
import {furniture} from './meadow-fence'
import {field} from './meadow-plan'
export {field}

const {PI,sin,cos,atan2,asin,hypot,abs,min,max,exp}=Math,rad=PI/180
const tall={blade:.225,far:700}

// --- The light of an hour ------------------------------------------------------------
type Sky={plate:number,source:number,rig:Rig,mood:MoodName}
const skies:Record<Kind,Sky>={
 dawn:{plate:23,source:13.2,rig:{sun:4.2,tint:[1.22,1,.66],sky:1.05,exposure:1.62,haze:.0046,disc:true,mist:.42},mood:'late'},
 day:{plate:26,source:28.3,rig:{sun:4.9,tint:[1.12,1,.79],sky:1.05,exposure:1.44,haze:.0016,disc:true},mood:'country'},
 fair:{plate:14,source:47.9,rig:{sun:4.9,tint:[1.10,1,.82],sky:1.12,exposure:1.38,haze:.0016,disc:true},mood:'country'},
 evening:{plate:29,source:7.7,rig:{sun:5.0,tint:[1.24,1,.62],sky:1.12,exposure:1.60,haze:.0024,disc:true},mood:'late'},
 dusk:{plate:32,source:4.2,rig:{sun:.30,tint:[1.15,.92,.86],sky:.62,exposure:1.92,haze:.0044,disc:false},mood:'late'},
 grey:{plate:31,source:61.5,rig:{sun:.42,tint:[1,1,.98],sky:2.5,exposure:1.50,haze:.0036,disc:false},mood:'grey'},
 winter:{plate:2,source:28.3,rig:{sun:4.2,tint:[1.20,1,.68],sky:1.25,exposure:1.58,haze:.0015,disc:true},mood:'late'}
}
export type Outside=ReturnType<typeof outside>
// Which sky, where the sun stands and how the grass is at this time of the year.
export function outside({at,wet}:Hour,week:number,seed=0){
 const n=((week%52)+52)%52,set=sets(n),rise=25.4-set,high=38+22*cos(2*PI*(n-25)/52),u=clip((at-rise)/(set-rise)),up=high*sin(PI*u)
 const cold=coldOf(n),kind=kindOf({at,wet},week,seed)
 const elevation=kind==='grey'?46:kind==='dusk'?4.5:clip(up,kind==='evening'?6.2:kind==='dawn'?9.5:12,kind==='evening'?17:kind==='dawn'?21:36)
 // From the end of the wood on the left to the foot of the hill on the right.
 const bearing=mix(.655,.812,u)*2*PI,sun=V(cos(bearing)*cos(elevation*rad),sin(elevation*rad),sin(bearing)*cos(elevation*rad))
 return {kind,sky:skies[kind],sun,cold,wet,mist:kind==='dawn'?.95-.5*clip((at-rise)/3.4):kind==='grey'?.20:kind==='dusk'?.40:kind==='winter'?.10:kind==='evening'?.05:0,low:elevation<18}
}

// --- The land ---------------------------------------------------------------------------
let land:Promise<HTMLImageElement>|undefined
const plates=new Map<number,Promise<HTMLImageElement>>(),picture=async(url:string)=>{const i=new Image();i.src=url;await i.decode();return i}
export const loadSky=(id:number)=>{if(!plates.has(id))plates.set(id,picture(`./sky/${id}.webp`));return plates.get(id)!}
export const loadMeadow=(plate:number)=>Promise.all([land??=picture('./stable/wood.webp'),loadSky(plate),loadWildGround(),loadTrees(field.trees.map(t=>t.name)),loadNear(field.trees.map(t=>t.name)),loadWilds(),loadCountry()])
// How far away the land is that the photograph shows in this direction, in
// metres. The wood stands close, the table mountain a mile off, though the air
// over it counts as less, or nothing of it would be left.
const far=`float farOf(float u,float el){float d=mix(mix(130.,62.,smoothstep(0.,.10,u)),300.,smoothstep(.50,.66,u));d=mix(d,mix(260.,430.,smoothstep(1.0,2.6,el)),smoothstep(.77,.83,u)*(1.-smoothstep(.93,.972,u)));return mix(d,130.,smoothstep(.93,.975,u));}`
// `bare` is the wood of January (winter-wood.ts), which has no leaves left that would have to be dimmed.
export function backdrop(img:HTMLImageElement|HTMLCanvasElement|undefined,o:Outside,air:T.Color,low:boolean,bare=false){
 let source:HTMLImageElement|HTMLCanvasElement|undefined=img
 if(low&&img){source=document.createElement('canvas');source.width=4096;source.height=455;source.getContext('2d')!.drawImage(img,0,0,4096,455)}
 const map=new T.Texture(source);map.wrapS=T.RepeatWrapping;map.anisotropy=4;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true
 const {rig}=o.sky,total=rig.sun*o.sun.y+rig.sky,m=new T.ShaderMaterial({name:'Land behind the field',transparent:true,depthWrite:false,side:T.BackSide,
  uniforms:{map:{value:map},sun:{value:o.sun},key:{value:V(...rig.tint).multiplyScalar(rig.sun)},fill:{value:rig.sky},air:{value:air},haze:{value:rig.haze},cold:{value:bare?0:o.cold},bare_mw:{value:Number(bare)},total:{value:total}},
  vertexShader:'varying vec3 ray;void main(){ray=position;vec4 p=projectionMatrix*viewMatrix*vec4(cameraPosition+position*200.,1.);gl_Position=p.xyww;gl_Position.z*=.9999;}',
  fragmentShader:`varying vec3 ray;uniform sampler2D map;uniform vec3 sun,key,air;uniform float fill,haze,cold,total,bare_mw;${far}
   float bh_(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
   float bn_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bh_(i),bh_(i+vec2(1,0)),f.x),mix(bh_(i+vec2(0,1)),bh_(i+vec2(1,1)),f.x),f.y);}
   void main(){
    vec3 d=normalize(ray);float el=asin(clamp(d.y,-1.,1.))*57.29578,u=atan(d.z,d.x)*.15915494;vec2 uv=vec2(u,(el+4.)/40.);
    float a=fract(uv.x),b=fract(uv.x+.5)-.5;vec2 dx=vec2(dFdx(a),dFdx(uv.y)),dy=vec2(dFdy(a),dFdy(uv.y));float ex=dFdx(b),ey=dFdy(b);if(abs(ex)<abs(dx.x))dx.x=ex;if(abs(ey)<abs(dy.x))dy.x=ey;
    vec4 s=textureGrad(map,vec2(a,clamp(uv.y,.002,.998)),dx,dy);if(uv.y>.998||s.a<.02)discard;
    vec3 c=pow(s.rgb,vec3(2.2));c=c/max(vec3(.012),1.-c);float l=dot(c,vec3(.2126,.7152,.0722));
    // What is dark among the leaves is farther in than what is bright. Beside its surroundings, which are the same
    // photograph seen without sharpness, a trunk stands out and the gap next to it goes back.
    vec4 about_=textureGrad(map,vec2(a,clamp(uv.y,.002,.998)),dx*22.+vec2(.0016,0.),dy*22.+vec2(0.,.014));vec3 r3_=pow(about_.rgb,vec3(2.2));float beside_=dot(r3_/max(vec3(.012),1.-r3_),vec3(.2126,.7152,.0722)),stands_=clamp(l/max(.004,beside_),.25,3.);
    float wood_=smoothstep(.6,1.6,el)*smoothstep(.55,.95,s.a)*smoothstep(.55,.95,about_.a)*(1.-bare_mw);c*=mix(1.,pow(stands_,.55),wood_);l=dot(c,vec3(.2126,.7152,.0722));float deep_=smoothstep(1.05,.45,stands_)*wood_;
    // The photograph was taken with the sun over the end of the wood. What it
    // shows is taken as the colour of the leaves, and lit again: from the front
    // where the sun shines on it, only by the sky where it stands behind.
    float facing=-dot(normalize(d.xz),normalize(sun.xz)),front=smoothstep(-.35,.9,facing),was=mix(1.,1.9,smoothstep(-.5,.9,-dot(normalize(d.xz),vec2(-.5878,-.8090))));
    c/=was;vec3 light=(key*(.16+.95*front)*(.55+.45*sun.y)*mix(1.,.40,deep_)*mix(1.,1.35,smoothstep(1.,1.8,stands_)*wood_)+vec3(.88,.98,1.16)*fill)/1.75;
    // Leaves are gone in winter, and what is green is dull.
    // What is bright there was a leaf, and where it hung one sees twigs now and the dark behind them.
    c=mix(c,vec3(l/was)*vec3(1.14,1.0,.86),.80*cold);c*=1.-cold*wood_*smoothstep(.55,1.25,stands_)*(.42+.40*bn_(vec2(uv.x*2300.,el*11.)));c*=light*1.05;
    // Edges against a low sun burn through.
    float rim=pow(max(0.,dot(d,sun)),9.);c+=key*rim*(.020+.10*(1.-s.a));
    float w=1.-exp(-pow(haze*farOf(a,el)*1.15,1.2)-.10*smoothstep(150.,430.,farOf(a,el)));// Over the grass it lies thicker. Not to one height, as if somebody had drawn a line: it stands up in places and goes in between the trunks.
    float lies_=el+2.2*(bn_(vec2(uv.x*46.,el*.35))-.5)+1.1*(bn_(vec2(uv.x*171.,el*.9+7.))-.5);w=max(w,(1.-exp(-haze*130.))*(.55+.45*deep_)*smoothstep(3.0,-.8,lies_));
    // Air has the colour of the light that falls through it: gold towards the sun, and blue and thinner away from it.
    w*=1.-.42*bare_mw*smoothstep(.2,1.6,el);
    float to_=.5+.5*dot(normalize(d.xz),normalize(sun.xz));vec3 here_=mix(dot(air,vec3(.3,.6,.1))*vec3(.80,.97,1.26),air,mix(.35,1.,smoothstep(.35,1.,to_)));
    c=mix(c,here_*(1.+.9*rim)*mix(.86,1.,to_),w*mix(.80,1.,to_));
    gl_FragColor=vec4(c,smoothstep(.05,.85,s.a)*smoothstep(-4.,-3.2,el));
   }`})
 m.addEventListener('dispose',()=>map.dispose());m.userData.emitter=true
 const mesh=new T.Mesh(new T.SphereGeometry(1,48,24),m);mesh.name='Land behind the field';mesh.frustumCulled=false;mesh.renderOrder=-20;mesh.userData.horizon=true
 return mesh
}

// The photograph was cut out of its sky a little too greedily: in the birch one looked through the leaves and the bark into small
// blue holes. Where leaves stand all round there are leaves, and what is burnt white among them is not sky (as in web/home/land.ts).
function closed(m:T.ShaderMaterial){
 m.fragmentShader=m.fragmentShader.replace('if(uv.y>.998||s.a<.02)discard;',`
    vec4 round_mw=textureGrad(map,vec2(a,clamp(uv.y,.002,.998)),dx*22.+vec2(.0022,0.),dy*22.+vec2(0.,.020));float shut_mw=smoothstep(.58,.80,round_mw.a)*smoothstep(1.2,2.2,el);
    vec3 leaf_mw=round_mw.rgb/max(.3,round_mw.a);s=mix(s,vec4(mix(leaf_mw*.82,s.rgb,smoothstep(.35,1.,s.a)),max(s.a,shut_mw)),shut_mw);
    // Blue is never a leaf and never bark. What is left of the sky at the edges of a hole takes the colour of what stands round it.
    float blue_mw=smoothstep(.015,.075,s.b-max(s.g,s.r*.97))*shut_mw;s.rgb=mix(s.rgb,leaf_mw*mix(.8,1.1,s.g),blue_mw);
    if(uv.y>.998||s.a<.02)discard;`)
}

// The lie of the ground on the grid that the Countryside shaders read: height,
// and how far it is to where hooves have worn the grass away.
const N=129
// A school that somebody has levelled out of it: no hills in there, no grass,
// and a bank of a few metres round it.
export type Plot={x0:number,x1:number,z0:number,z1:number,y:number}
const outOf=(q:Plot,x:number,z:number)=>hypot(max(q.x0-x,0,x-q.x1),max(q.z0-z,0,z-q.z1))
export const rise=(x:number,z:number)=>.42*(noise(x*.045+9,z*.045)-.5)+.12*(noise(x*.21+3,z*.21+8)-.5)-.35*exp(-((x+3)**2+(z+34)**2)/700)
const open_=rise
function way_(x:number,z:number){
 const inX=min(x-field.x0,field.x1-x),inZ=min(z-field.z0,field.z1-z),edge=min(inX,inZ)
 // They walk along the fence, a step inside it. Outside the fence nobody does.
 const path=edge>0?abs(edge-1.5-.5*sin(x*.11+z*.13))*.95+.75:30
 const gate=hypot((x-field.gate)*.62,z-field.z1+1.2)*.62-.9,trough=hypot(x-field.trough[0],z-field.trough[1])*.75-.9
 // From the gate they always take the same way out.
 const t=clip((field.z1-z)/34),line=abs(x-mix(field.gate,-9,t*t*(3-2*t))-1.2*sin(z*.17))*.9+.95+5*smooth(.55,1,t)
 const shade=hypot(x-field.trees[0].x,z-field.trees[0].z)*.42-.6
 return max(0,min(path,gate,trough,line,shade))
}
function lie(b:Biome,trees:readonly {x:number,z:number,w:number,h:number}[],sun:T.Vector3,plot?:Plot):Relief{
 const rise=(x:number,z:number)=>plot?mix(plot.y-.10,open_(x,z),smooth(2.6,8,outOf(plot,x,z))):open_(x,z),worn=(x:number,z:number)=>plot?min(way_(x,z),max(0,outOf(plot,x,z)*.8)):way_(x,z)
 const nx=N,nz=N,x0=-(N-1)/2*step,z0=x0,n=nx*nz,h=new Float32Array(n),level=new Float32Array(n).fill(-60),route=new Float32Array(n),half=new Uint16Array(2*n)
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*nx+i,x=x0+i*step,z=z0+j*step;h[k]=rise(x,z);route[k]=worn(x,z);half[2*k]=T.DataUtils.toHalfFloat(h[k]);half[2*k+1]=T.DataUtils.toHalfFloat(-60)}
 const sample=(a:Float32Array,x:number,v:number)=>{const u=clip((x-x0)/step,0,nx-1.001),w=clip((-v-z0)/step,0,nz-1.001),i=Math.floor(u),j=Math.floor(w),p=u-i,q=w-j,k=j*nx+i;return (a[k]*(1-p)+a[k+1]*p)*(1-q)+(a[k+nx]*(1-p)+a[k+nx+1]*p)*q}
 const ground=new T.DataTexture(half,nx,nz,T.RGFormat,T.HalfFloatType);ground.minFilter=ground.magFilter=T.LinearFilter;ground.needsUpdate=true
 // Two texels for each metre inside the fence would be lost on the open land,
 // so the chart has one everywhere.
 const c=(N-1)*step,chart=new Uint8Array(4*c*c)
 for(let j=0;j<c;j++)for(let i=0;i<c;i++){
  const x=x0+i+.5,z=z0+j+.5,k=4*(j*c+i);let wood=0,open=1
  for(const t of trees){const d=hypot(x-t.x,z-t.z)/t.w;wood=max(wood,.62*smooth(1.15,.3,d));const y=t.h*.62/max(.12,sun.y),e=hypot(x-t.x+sun.x*y,z-t.z+sun.z*y)/t.w;open=min(open,1-.8*smooth(1.1,.6,e))}
  chart[k]=min(255,worn(x,z)*255/16);chart[k+1]=255*wood;chart[k+2]=255*open;chart[k+3]=0
 }
 const map=new T.DataTexture(chart,c,c,T.RGBAFormat);map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true
 return {c:{land:'yard',g:[],route:[],spawn:[0,0]} as unknown as Course,b,x0,z0,nx,nz,h,level,route,inside:new Uint8Array(0),height:(x,v)=>sample(h,x,v),near:(x,v)=>sample(route,x,v),kept:()=>0,chart,cx:c,cz:c,box:new T.Vector4(x0,z0,(nx-1)*step,(nz-1)*step),ground,map}
}
const blend=(a:number,b:number,k:number)=>new T.Color(a).lerp(new T.Color(b),k).getHex()

export type Quality={low:boolean,rich:boolean,software:boolean}
export type Meadow=Awaited<ReturnType<typeof meadow>>
export async function meadow(r:T.WebGLRenderer,quality:Quality,hour:Hour,week:number,seed:number,plot?:Plot){
 const {low,rich,software}=quality,o=outside(hour,week,seed),{rig}=o.sky,[wood,sky]=await loadMeadow(o.sky.plate)
 shareDiffuse();shareSun()
 const world=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.08,tall.far),view=broadcast(r,rich,low,!(software&&low)),clock={value:0},focus={value:V()}
 // A graduated filter in front of the lens, as for every photograph into a white sky: the
 // upper edge gets two thirds of the light, a third of the way down gets all of it. With a quarter the wood stood
 // behind him as a dark curtain that somebody had pulled up from a white strip.
 const filter=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false,
  vertexShader:'varying float up;void main(){up=uv.y;gl_Position=vec4(position.xy,-1.,1.);}',
  fragmentShader:'varying float up;void main(){float k=clamp((up-.70)/.30,0.,1.);gl_FragColor=vec4(.0,.0,.0,.36*k*k*(3.-2.*k));}'}))
 filter.frustumCulled=false;filter.renderOrder=1e4;filter.castShadow=filter.receiveShadow=false;world.add(filter)
 // A closed sky has no bright part to turn to the sun.
 const a=asin(o.sun.y)/(PI/2),e=o.sky.source/90,plate:Plate={id:o.sky.plate,image:sky,azimuth:atan2(o.sun.z,o.sun.x),bias:o.kind==='grey'?0:(a/e-1)/(1-a)}
 const dome=new T.Mesh(new T.SphereGeometry(1,64,32),skyDome(plate,o.sun,rig));dome.name='Sky of the field';dome.scale.setScalar(300);dome.frustumCulled=false;dome.renderOrder=-30;dome.userData.horizon=true
 const air=horizonColour(plate,rig.sky);if(o.low&&rig.disc)air.lerp(new T.Color(...rig.tint).multiplyScalar(air.g*1.1),.30)
 if(o.kind==='winter')air.multiplyScalar(.70)
 world.fog=new T.FogExp2(air,rig.haze);const bare=o.cold>.5,behind=backdrop(bare?winterWood(wood):wood,o,air,low,bare);if(!bare)closed(behind.material as T.ShaderMaterial);world.add(dome,behind)
 // Leaves and the wet: in June it is green to the ground, in January it is short and pale.
 // On a clear January morning there is hoar frost on every blade, thickest in the hollows and on what stands up. By noon the sun has
 // taken it, and only a breath is left.
 const pale=o.cold,rime=o.wet>.2?0:clip((pale-.55)/.35)*(o.kind==='winter'||o.kind==='dawn'?1:.7)*mix(.10,1,smooth(12,9.6,hour.at)),b={rich:blend(blend(0x5f8733,0x7d7b45,pale*.85),0xa3aba4,rime*.55),pale:blend(blend(0x96a04e,0xa39562,pale*.9),0xccd2cf,rime*.62),litter:layer.moss,rock:layer.mossy,bank:layer.gravel,trail:layer.trail,trailTint:o.wet>.3?[.46,.52,.52]:[.70,.78,.74],bare:.62,hills:{rise:0,near:0,far:1,knoll:0,crag:0},
  water:{deep:0x1b3630,shallow:0x5d7455,clear:.6,rush:0},herbs:pale>.6?[]:[['meadow',.2,1,0]],blade:{tall:1,cover:1,base:[mix(.088,.215,rime),mix(.146,.232,rime),mix(.038,.205,rime)],ripe:[mix(.15,.46,rime),mix(.17,.48,rime),mix(.062,.47,rime)]},haze:rig.haze,plate:o.sky.plate} as unknown as Biome
 const relief=lie(b,field.trees,o.sun,plot),ground=(x:number,z:number)=>relief.height(x,-z)
 const root=new T.Group();root.name='Field';world.add(root)
 breath.value.set(cos(1.35),sin(1.35),o.wet>.3?.55:o.mist>.4?.12:.30,.85)
 const turf=groundMaterial(relief,o.sun,focus,clock,low);turf.customProgramCacheKey=()=>'yard-field-'+low+(pale>.6)+(o.wet>.3)+rime.toFixed(1);breath.value.set(cos(1.35),sin(1.35),o.wet>.3?.55:o.mist>.4?.12:.30,.85)
 const tiles=groundTiles(root,relief,turf,low);tiles(0,0)
 // Horses bite the good places to the root and leave the rest to grow.
 growths.yard={...growths.bluegrass,line:mix(.062,.046,pale),side:mix(.135,.075,pale),rough:mix(.33,.20,pale),share:.36,clump:.55,dead:mix(.14,.55,pale),stalks:mix(.62,.35,pale),herbs:mix(.95,0,clip(pale*1.6)),fall:0,wide:.0060,sparse:.60,straw:[mix(.47,.62,rime),mix(.38,.60,rime),mix(.20,.52,rime)],head:[mix(.36,.60,rime),mix(.29,.59,rime),mix(.17,.54,rime)]}
 const hoofs:Impression[]=[],blades=standing(root,relief,hoofs,low,o.sun)
 for(const m of blades?.meshes??[]){const mat=m.material as T.Material,key=mat.customProgramCacheKey();mat.customProgramCacheKey=()=>'yard-'+key+(pale>.6)+pale.toFixed(2)+rime.toFixed(2)}
 const plan=field.trees.map(t=>({kind:'olive' as const,x:t.x,y:ground(t.x,t.z)-.05,z:t.z,w:t.w,h:t.h,yaw:t.yaw,tint:.9,name:t.name})),// In January nothing hangs on them: the oaks of the first snow stand there, without its snow.
 wave=bare?winterOaks(root,plan,low,rime):forest(root as unknown as T.Scene,plan,'parkland',false,{name:'Trees of the field',tint:()=>new T.Color(1,1,1).lerp(new T.Color(1.62,.80,.42),pale)})

 const built=furniture(root,ground,skins(),low),plants=herbs(root,ground,(x,z)=>plot&&outOf(plot,x,z)<1?0:relief.near(x,-z),o,low,seed),fogs=o.mist>.05?mist(root,ground,air,o,clock,low):undefined;if(o.wet>.3&&o.cold<.8)meadowRain(root,air,o.wet,clock,low)
 // --- light
 const surround=skyProbe(plate,rig,o.sun,{ground:[.085,.105,.045],total:rig.sun*o.sun.y+rig.sky,stands:(x,z)=>{const u=(atan2(z,x)/(2*PI)+1)%1;return (u<.5?20:u<.62?20-(u-.5)*125:u>.96?12:4)*rad},crowd:[.045,.060,.030]})
 world.environment=surround;world.environmentIntensity=1;const probe=diffuseProbe(surround,1);world.add(probe)
 const sun=new T.DirectionalLight(new T.Color(...rig.tint),rig.sun);sun.castShadow=true;sun.shadow.mapSize.setScalar(low?1536:4096);sun.shadow.normalBias=.022;sun.shadow.bias=-.0003;sun.shadow.radius=o.kind==='grey'||o.kind==='dusk'?5:1.6
 const reach=low?13:22;Object.assign(sun.shadow.camera,{left:-reach,right:reach,top:max(5,reach*o.sun.y+3.4),bottom:-max(4,reach*o.sun.y+1.2),near:1,far:150});world.add(sun,sun.target)
 const mood=moods[o.sky.mood];Object.assign(world.userData,{exposure:rig.exposure,ambient:rig.sky/PI,white:(rig.sun*o.sun.y+rig.sky)/PI,mood})
 if(rig.disc)world.userData.shafts={sun:o.sun,key:V(...rig.tint).multiplyScalar(rig.sun*(.020+.030*max(0,1-o.sun.y*1.6))*(1+.9*o.mist))}
 const s=new Float32Array(64),snap=2*reach/(low?1536:4096),right=V(),up=V()
 return {
  world,camera,outside:o,ground,near:(x:number,z:number)=>relief.near(x,-z),clock,hoofs,blades,trough:built.trough,gate:built.gate,
  // `at` is the horse that the picture is about.
  step(t:number,at:T.Vector3,pace:number){
   clock.value=t;focus.value.copy(at);s[0]=t*120;s[1]=at.x;s[2]=-at.z;s[4]=pace;wake.value.forEach((w,i)=>w.set(at.x,at.z,i?0:min(.5,pace/12),0));blades?.update(s,camera.position);wave(t*120);plants.step(t);fogs?.step(t)
   // The light follows in whole texels, so that no edge of a shadow crawls.
   right.crossVectors(V(0,1,0),o.sun).normalize();up.crossVectors(o.sun,right);const c=V(at.x,ground(at.x,at.z),at.z),p=c.dot(right),q=c.dot(up)
   c.addScaledVector(right,Math.round(p/snap)*snap-p).addScaledVector(up,Math.round(q/snap)*snap-q);sun.target.position.copy(c);sun.position.copy(c).addScaledVector(o.sun,75);sun.updateMatrixWorld();sun.target.updateMatrixWorld()
  },
  draw(shot:Partial<Shot>&{focus:number}){
   filter.visible=camera.aspect>1.1;camera.updateProjectionMatrix();camera.updateMatrixWorld();tiles(camera.position.x,camera.position.z);closeTrees(root,camera,low?0:30,low?0:3);dome.position.copy(camera.position)
   const was=economy(low);try{view(world,camera,{aperture:.02,exposure:1,...shot})}finally{economy(was)}
  },
  async ready(){
   const room=new T.WebGLRenderTarget(2,2,{type:T.HalfFloatType}),was=r.getRenderTarget();camera.updateProjectionMatrix()
   r.setRenderTarget(room);r.compile(world,camera);r.setRenderTarget(was);room.dispose()
   const late=performance.now()+20000,done=()=>(r.info.programs??[]).every(p=>(p as unknown as {isReady?():boolean}).isReady?.()??true)
   while(!done()&&performance.now()<late)await new Promise(go=>setTimeout(go,10))
  },
  dispose(){
   view.dispose();surround.dispose();sun.shadow.dispose();relief.ground.dispose();relief.map?.dispose();wake.value.forEach(w=>w.set(0,0,0,0))
   root.traverse(q=>{if(q instanceof T.Mesh){q.geometry.dispose();for(const m of [q.material].flat() as T.Material[])if(!m.userData.kept)m.dispose()}})
   for(const q of world.children)if(q instanceof T.Mesh&&q!==(root as unknown)&&q.userData.horizon){q.geometry.dispose();(q.material as T.Material).dispose()}
  }
 }
}
