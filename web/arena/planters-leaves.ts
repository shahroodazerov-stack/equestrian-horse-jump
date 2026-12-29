// The gardener's half: sprigs and flowers of one sheet, set on balls, cones,
// tufts and long trails. All plants of a ring end in one mesh.
import * as T from 'three'
import {picture} from '../view/textures'
import {stirred} from '../flora'
import {rand} from '../mesh'
import type {P3} from './fences-craft'
import {shadeOf} from './glance'
// Order of public/arena/greens.webp, see tools/assets/blooms.py. Petals are
// white on the sheet and take a dye here.
const cells=['box','olive','geranium','rose','trail','lavender','fir','pine','fern','bamboo','strap','grass','dune','reed','broad','croton','jungle','oleander','citrus','boston','pad','holly','rhodo','grape','moss','ivy','vine','cypress','feather','plume','frond',
 'geraniums','hydrangeas','roses','daisies','cornflowers','bracts','oleanders','lavenders','foxgloves','agapanthus','marigolds','dahlias','hibiscus','paws','heliconia','lotus','thrift','edelweiss','gentians','lantana','rhodos','parsley','lilacs','poppies',
 // Single florets, a large leaf fresh and old, see tools/assets/greens_near.py.
 'floretA','floretB','floretC','bigleaf','oldleaf','hosta','petunias','cyclamen','heather'] as const
// Four cells of 512 pixels in the lower corner: grasses with every stalk, salvia, a hanging petunia.
const near=['feathergrass','sedge','salvia','cascade'] as const
// The twigs of the small trees below them, four in a row: how many metres one
// cell is wide, so that an olive leaf is as long as an olive leaf.
export const twigs={oliveT:.46,oliveS:.46,limeT:.56,limeS:.56,birchT:.52,birchS:.52,bayT:.42,roseT:.38,firT:.62,firS:.40,pineT:.42,padT:.30,cypressT:.34,bambooT:.58,boxT:.34,boxS:.24} as const
export type Twig=keyof typeof twigs
// How the drawn greens sit against the turf: measured by eye against photographs
// taken in full sun. The glossy ones need most, the silver of the olive least.
const gain:Partial<Record<Twig,P3>>={limeT:[1.30,1.05,1.05],limeS:[1.30,1.05,1.05],birchT:[.92,.76,.80],birchS:[.92,.76,.80],bayT:[3.2,2.6,2.3],roseT:[1.75,1.5,1.4],firT:[1.36,1.28,1.30],firS:[1.52,1.44,1.32],pineT:[1.22,1.0,.95],padT:[1.45,1.08,1.05],bambooT:[1.0,.95,.80],boxT:[1.25,1.02,.98],boxS:[1.30,1.10,1.0]}
export type Sprig=typeof cells[number]|Twig|typeof near[number]
// Left, top and side of each cell in pixels, on a sheet of 2048 x 5120.
const wide=2048,high=5120,at=new Map<Sprig,[number,number,number]>([...cells.map((n,i)=>[n,[i%8*256,(i>>3)*256,256]] as [Sprig,[number,number,number]]),...(Object.keys(twigs) as Twig[]).map((n,i)=>[n,[i%4*512,2048+(i>>2)*512,512]] as [Sprig,[number,number,number]]),...near.map((n,i)=>[n,[1024+i%2*512,4096+(i>>1)*512,512]] as [Sprig,[number,number,number]])]),upright=new Set<Sprig>([...(Object.keys(twigs) as Twig[]).filter(n=>n!=='boxT'),'olive','lavender','fir','fern','bamboo','strap','grass','dune','reed','croton','jungle','oleander','holly','grape','feather','plume','frond','daisies','cornflowers','lavenders','foxgloves','agapanthus','paws','heliconia','lotus','thrift','parsley','lilacs','bigleaf','oldleaf','hosta','cyclamen','heather','feathergrass','sedge','salvia'])
// A material made before the leaves arrive has none and takes them over then.
let sheet=new T.Texture();const early=new Set<T.MeshStandardMaterial|T.MeshDepthMaterial>();sheet.image=typeof ImageData==='undefined'?undefined:new ImageData(1,1);sheet.colorSpace=T.SRGBColorSpace;sheet.anisotropy=8;if(sheet.image)sheet.needsUpdate=true
let waiting:Promise<void>|undefined
export const loadGreens=()=>waiting??=picture('arena/greens',{srgb:true}).then(t=>{sheet.dispose();sheet=t;for(const m of early)m.map=t;early.clear()},e=>{waiting=undefined;throw e})

// Heads that are balls, not discs: where they lie in their cell, and how large.
const heads:Partial<Record<Sprig,[number,number,number][]>>={hydrangeas:[[.31,.34,.27],[.72,.38,.26],[.43,.77,.24]],marigolds:[[.5,.52,.19],[.23,.23,.18],[.64,.19,.18]],rhodos:[[.26,.29,.24],[.72,.36,.23],[.45,.74,.21]],geraniums:[[.27,.32,.18],[.71,.28,.19],[.48,.65,.19]],roses:[[.25,.27,.225],[.70,.27,.225],[.44,.58,.225],[.82,.66,.175],[.165,.74,.165]],
 petunias:[[.24,.30,.155],[.74,.31,.18],[.50,.45,.18],[.30,.67,.17],[.70,.70,.165]],dahlias:[[.755,.41,.232],[.44,.77,.225],[.29,.33,.275]]}
const domed=new Set<Sprig>(['hydrangeas','marigolds','rhodos'])

export const air={value:new T.Vector4(0,.5,1,0)}
// How a bed takes the light of day: what leaves have in the shade, what comes through them from behind, what petals have in the
// shade. Measured beside photographs of beds against the sun and with it. In a hall all three are one. web/light/feature.ts sets them.
export const bed={value:new T.Vector3(1,1,1)}
// What lamps do to the colour of a leaf, petals left out (`leaf` in web/light/floods.ts). On photographs of a night class green is dark and
// a little blue, for the lens is set for white sand.
export const lamplit={value:new T.Vector3(1,1,1)}
const {sin,cos,PI,sqrt,max,min,round,atan2}=Math
function leafage(low:boolean){
 const m=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.7,vertexColors:true,map:sheet});if(!sheet.name)early.add(m)
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{air,bed,lamplit,...stirred})
  s.vertexShader='attribute vec4 leaf;uniform vec4 air,landed,passing;varying vec4 vLeaf;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   {
    // Stems bend from the foot. A horse drags its air along.
    // What is set out many times (fence-plants.ts) asks the wind where it really stands.
    vec3 at_=position;
    #ifdef USE_BATCHING
    at_=(batchingMatrix*vec4(position,1.)).xyz;
    #endif
    vLeaf=leaf;float loose=leaf.y*leaf.y*.045*air.y,wave=air.x*2.1+dot(at_.xz,vec2(.9,1.3));
    vec3 push_=vec3(cos(air.z),0.,sin(air.z))*loose*(.6+.4*sin(wave))+vec3(sin(wave*2.7),.35*sin(wave*3.3),cos(wave*2.3))*loose*.18;
    // Every leaf that is not clipped also trembles by itself, less than a centimetre, one after the other as the gusts go through.
    float own_=air.x*6.7+dot(at_,vec3(9.,13.,7.));push_+=vec3(sin(own_),.6*sin(own_*1.31+1.),cos(own_*.87))*.0085*air.w*smoothstep(.12,.32,leaf.y)*(.35+.65*sin(wave*.61)*sin(wave*.61));
    vec2 r_=at_.xz-passing.xy;float bow_=min(leaf.y*leaf.y,1.),k_=bow_*exp(-dot(r_,r_)/6.5);push_+=vec3(passing.z,0.,passing.w)*k_*(.013+.007*sin(wave*7.));
    vec2 g_=at_.xz-landed.xy;float d_=length(g_);if(landed.z>=0.)push_+=vec3(g_.x,.35*d_,g_.y)/max(d_,.3)*bow_*landed.w*.11*exp(-d_*d_/16.-landed.z*2.5)*sin(landed.z*21.-d_*1.7);
    #ifdef USE_BATCHING
    push_=push_*mat3(batchingMatrix)/dot(batchingMatrix[0].xyz,batchingMatrix[0].xyz);
    #endif
    transformed+=push_;
   }`)
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vLeaf;uniform vec3 bed,lamplit;')
   .replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
   // A leaf has no lacquer: little of the sky lies on it, even where one looks along it.
   if(vLeaf.z<.5){material.specularF90=.26;material.specularColor*=.7;}else{material.specularF90=.5;}`)
   .replace('#include <lights_physical_pars_fragment>',`#include <lights_physical_pars_fragment>
   void RE_Greens(const in IncidentLight directLight,const in vec3 p,const in vec3 n,const in vec3 v,const in vec3 cn,const in PhysicalMaterial material,inout ReflectedLight r){
    IncidentLight l=directLight;l.color*=mix(1.,vLeaf.x,.62);
    RE_Direct_Physical(l,p,n,v,cn,material,r);
    // Leaves and petals let light through, warmer than they reflect it.
    r.directDiffuse+=max(0.,.15-dot(n,l.direction))*.55*l.color*BRDF_Lambert(material.diffuseColor*vec3(1.05,1.18,.72));
   }
   #undef RE_Direct
   #define RE_Direct RE_Greens`)
   // Sunlight comes through a twig yellower than it went in, less so deep in the crown.
   .replace('r.directDiffuse+=max(0.,.15-dot(n,l.direction))*.55*l.color*','r.directDiffuse+=max(0.,.15-dot(n,l.direction))*(vMapUv.y<.6?.72*vLeaf.x:mix(.55,1.05,vLeaf.z))*(1.-saturate(vLeaf.w*3.4))*mix(bed.y,1.,vLeaf.z*.5)*l.color*').replace('vec3(1.05,1.18,.72)','(vMapUv.y<.6?vec3(1.20,1.18,.55):vec3(1.10,1.14,.72))')
   .replace('#include <map_fragment>',`
    // Needles are the finest thing on the sheet: a few metres away they would close to scales, so they are taken from sharper pictures.
    float needles_=step(vMapUv.x,.5)*step(.3,vMapUv.y)*step(vMapUv.y,.4);
    vec4 c=texture2D(map,vMapUv,-1.4*needles_);
    // Between the leaves of the rose and the geranium the scan kept pale buds and stalks. With the sun behind them they shone like little lamps.
    if(vMapUv.x>.25&&vMapUv.x<.5&&vMapUv.y>.95)c.rgb=mix(c.rgb,vec3(.075,.150,.040),smoothstep(.15,.27,dot(c.rgb,vec3(.2126,.7152,.0722))));
    vec2 span=fwidth(vMapUv)*vec2(textureSize(map,0));float level=max(0.,log2(max(span.x,span.y))-1.4*needles_);
    // Twigs lie in the lower part, and under them, half as large, the way each leaf looks.
    bool twig=vMapUv.y<.6&&vMapUv.y>.2;
    // The Boston fern is drawn as wide as its cell is, eight times too wide for its length: only the length says how small it is.
    bool thin_=vMapUv.x>.375&&vMapUv.x<.5&&vMapUv.y>.85&&vMapUv.y<.9;if(thin_)level=max(0.,log2(max(min(span.x,span.y),max(span.x,span.y)*.125)));
    float solid=c.a*(1.+(twig?.16:thin_?.05:.22)*level);
    // A card seen along its edge is no leaf but a scratch in the picture.
    // From afar the picture beside its own would bleed into the rim.
    if(twig){vec2 in_=fract(vMapUv*vec2(4.,10.));in_=min(in_,1.-in_);solid*=step(exp2(level)*.7/512.,min(in_.x,in_.y))*smoothstep(.05,.30,abs(dot(normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))),normalize(vViewPosition))));}
    float dither=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    // Between the leaflets of a fern white sand shone through dot by dot.
    if(thin_)dither=mix(.5,dither,.35);
    if((solid-.42)/max(fwidth(solid),.1)+.5<.25+.5*dither)discard;
    // Petals are grey on the sheet: only what has no colour takes the dye.
    float hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b)),petal=vLeaf.z*mix(1.-smoothstep(.22,.42,(hi-lo)/max(hi,.02)),1.,clamp((level-1.8)/2.6,0.,1.));
    // A white head is light down into its gaps, for each petal lights the next. A red one drinks that light, and between its florets it is nearly black.
    float dyed=max(vColor.r,max(vColor.g,vColor.b));dyed=clamp(1.-dot(vColor.rgb,vec3(.2126,.7152,.0722))/max(dyed,.02),0.,1.);dyed*=dyed;
    // The folds of a white rose are grey, not black: its petals light each other.
    if(vMapUv.x>.125&&vMapUv.x<.25&&vMapUv.y>.75&&vMapUv.y<.80)hi=mix(hi,.24+.76*hi,1.-dyed);
    c.rgb=mix(c.rgb*(twig?1.45:1.3)*mix(vColor.rgb,vec3(1.),vLeaf.z),vColor.rgb*pow(hi,mix(.74,2.3,dyed))*mix(1.,1.30,dyed),petal);
    // No leaf beside a fence is as green as the sheet is. In photographs of Hamburg and Hickstead a laurel, a thuja and a fir have
    // 80 to 94 parts of red to a hundred of green, ours had 60 to 70, and shone out of the lawn. What is olive already stays so.
    // The scanned sword fern (cell 19) comes from a glasshouse: in photographs of Paris and Geneva it has 68 parts of red, and it stays that fresh.
    float glass_=step(.375,vMapUv.x)*step(vMapUv.x,.5)*step(.85,vMapUv.y)*step(vMapUv.y,.9);
    c.g*=1.-.9*(1.-glass_)*(1.-petal)*clamp(1.-c.r/max(c.g*.72,1e-4),0.,1.);
    diffuseColor.rgb=c.rgb*mix(lamplit,vec3(1.),petal);`)
   .replace('#include <color_fragment>','')
   .replace('#include <normal_fragment_begin>',`vec3 normal=normalize(vNormal),nonPerturbedNormal=normal;
   ${low?'':`if(twig){
    // Leaf by leaf: one catches the sun, the next one shows its edge.
    vec2 way_=texture2D(map,vMapUv*.5-vec2(0.,.1)).rg*2.-1.;vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition),N_=normalize(cross(q0,q1)),a_=cross(q1,N_),b_=cross(N_,q0);
    vec2 s0=dFdx(vMapUv)*vec2(.4,1.),s1=dFdy(vMapUv)*vec2(.4,1.);vec3 X_=a_*s0.x+b_*s1.x,Y_=a_*s0.y+b_*s1.y;
    normal=normalize(normal*.72+(normalize(X_+1e-9)*way_.x+normalize(Y_+1e-9)*way_.y)*1.15+N_*.12);
   }`}`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.60,.80,vLeaf.z)+vLeaf.w;')
   .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=(vMapUv.y<.6?.30+.85*vLeaf.x:mix(vLeaf.x,1.15,.55*vLeaf.z))*mix(bed.x,bed.z,vLeaf.z);if(vLeaf.z>.5)reflectedLight.indirectDiffuse*=vec3(1.14,1.02,.80);reflectedLight.indirectSpecular*=vLeaf.x*vLeaf.x;')
 }
 m.customProgramCacheKey=()=>'greens'+Number(low);m.name='Greens'
 return m
}
const cloths:({lit:T.MeshStandardMaterial,cast:T.MeshDepthMaterial}|undefined)[]=[]
// `many` is the same for a mesh that is set out many times: a shader of its own, so that the
// two do not take turns with one material.
const material=(low:boolean,many=0)=>{
 const cloth=cloths[Number(low)+2*many]??={lit:leafage(low),cast:cloths[Number(!low)+2*many]?.cast??new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,alphaTest:.4,side:T.DoubleSide,map:sheet})}
 if(!sheet.name){early.add(cloth.lit);early.add(cloth.cast)}
 if(typeof fetch!=='undefined')loadGreens().catch(()=>{})
 return cloth
}
export const greens=(low:boolean)=>material(low,1)
// The breeze runs on the clock of the room. It decides nothing.
// The fourth number says that there is a sky over the leaves: in a hall (all of `bed` is one there) they hang still until a horse comes by.
export const breeze=()=>{const t=performance.now()/1000,b=bed.value;air.value.set(t,.51+.25*sin(1.92*t)+.09*cos(2.3*t),1.01+.15*sin(1.51*t),b.x===1&&b.y===1&&b.z===1?0:1)}
export type Card={yaw?:number,pitch?:number,roll?:number,tint?:T.Color,ao?:number,sway?:number,bloom?:boolean,n?:P3,dull?:number,bend?:number,
 // From where to where across its cell, for a cell with two leaves side by side.
 part?:readonly [number,number],joints?:number}
const unripe=new T.Color(.46,.60,.24),faded=new T.Color(.44,.44,.29)
const q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),w=new T.Vector3(),white=new T.Color(1,1,1),straw=new T.Color(0xc9b48c),ribbed=new T.Color(2.1,1.15,.9),palmGreen=new T.Color(.40,.585,.43)
const lists=['pos','nor','uv','col','leaf'] as const
export class Leaves{
 pos:number[]=[];nor:number[]=[];uv:number[]=[];col:number[]=[];leaf:number[]=[];idx:number[]=[]
 // What the lamp sees: without the florets on a head and the stalks between others nobody
 // can tell the shadow from the whole one. `casts` is off while such things are laid.
 cast:number[]=[];casts=true
 r:()=>number
 constructor(public low=false,seed=3,public fine=low?.5:1){this.r=rand(seed*6151+29)}
 get tris(){return this.idx.length/3}
 private strip(name:Sprig,rows:{p:T.Vector3,x:T.Vector3,t:number}[],o:Card){
  // Half a texel inside the cell, so that no neighbour shows at the edge.
  const [X,Y,S]=at.get(name)!,[f0,f1]=o.part??[0,1],u0=(X+S*f0+1.5)/wide,u1=(X+S*f1-1.5)/wide,v1=1-(Y+1.5)/high,v0=1-(Y+S-1.5)/high,twig=S>256&&Y<4096,base=this.pos.length/3,c=o.tint??white,ao=o.ao??1,sw=o.sway??.3,n=o.n,[kr,kg,kb]=gain[name as Twig]??[1,1,1]
  for(const {p,x,t} of rows)for(const s of [-1,1]){
   this.pos.push(p.x+s*x.x,p.y+s*x.y,p.z+s*x.z);
   // Each leaf of a sprig looks its own way: one flat card would shine like a plate.
   v.copy(x).multiplyScalar(s*(twig?.30:.55)/max(1e-4,x.length()));n?this.nor.push(n[0]+v.x,n[1]+v.y+(t-.5)*.5,n[2]+v.z):this.nor.push(v.x,1,v.z)
   this.uv.push(s<0?u0:u1,v0+(v1-v0)*t);this.col.push(c.r*kr,c.g*kg,c.b*kb)
   this.leaf.push(ao*(upright.has(name)&&!o.bloom?.55+.45*t:1),sw*(upright.has(name)?t:1),o.bloom?1:0,o.dull??0)
  }
  for(let j=0;j<rows.length-1;j++){const a=base+2*j;this.idx.push(a,a+1,a+2,a+1,a+3,a+2)}
  // Of small cards every other one is enough: they lie in each other's shade.
  if(this.casts&&(this.low||base%8<4||Math.abs(rows[0].x.length()*(rows[0].p.distanceTo(rows[rows.length-1].p)))>.024)){const a=base,b=base+2*(rows.length-1);this.cast.push(a,a+1,b,a+1,b+1,b)}
 }
 // One sprig. Upright kinds stand on their foot, the others hang on their middle.
 card(name:Sprig,x:number,y:number,z:number,width:number,height:number,o:Card={}){
  e.set(o.pitch??0,o.yaw??0,o.roll??0,'YXZ');q.setFromEuler(e)
  const foot=upright.has(name)?0:-.5,rows=[],n=o.bend?3:1
  for(let j=0;j<=n;j++){const t=j/n;v.set(0,(foot+t)*height,(o.bend??0)*t*t).applyQuaternion(q);rows.push({p:new T.Vector3(x+v.x,y+v.y,z+v.z),x:new T.Vector3(width/2,0,0).applyQuaternion(q),t})}
  this.strip(name,rows,o)
 }
 // A twig with its foot at a place, pointing along `d`, turned about itself by
 // `roll`. `s` is its size against the real one. Flat work hangs by `sag`. With `out` it lies
 // flat to the mass it grows from and shows that side its face: then `roll` is only what chance adds.
 twig(name:Twig,x:number,y:number,z:number,d:P3,s:number,roll:number,o:Card&{sag?:number,wide?:number,out?:P3}={}){
  const h=twigs[name]*s,w_=h*(o.wide??1)/2,D=new T.Vector3(...d).normalize(),X=o.out?new T.Vector3(...o.out).cross(D).negate():new T.Vector3(-D.z,0,D.x);if(X.lengthSq()<1e-4)X.set(1,0,0);X.normalize().applyAxisAngle(D,roll).multiplyScalar(w_)
  const rows=[],n=o.sag&&!this.low?2:1;for(let j=0;j<=n;j++){const t=j/n;rows.push({p:new T.Vector3(x+D.x*h*t,y+D.y*h*t-(o.sag??0)*h*t*t,z+D.z*h*t),x:X,t})}
  this.strip(name,rows,o)
 }
 // A clump seen from every side: a few cards through one stalk.
 tuft(name:Sprig,x:number,y:number,z:number,width:number,height:number,n=4,o:Card={}){
  // Dry plumes let light through from every side. White ones burn out under lamps, straw does not.
  if(name==='plume')o={tint:straw,...o}
  if(this.low)n=max(2,round(n*.5))
  const a=this.r()*PI
  for(let i=0;i<n;i++){const yaw=a+i*PI/n+(this.r()-.5)*.3,s=.86+.28*this.r();this.card(name,x+(this.r()-.5)*.12*width,y,z+(this.r()-.5)*.12*width,width*s,height*s,{sway:.7,...o,yaw,pitch:(this.r()-.5)*.25,n:[sin(yaw)*.35,.85,cos(yaw)*.35]})}
 }
 // One head of flowers, round, with its own shade at the rim. `whole` closes
 // it to a ball for a head that stands free on its stalk.
 knob(name:Sprig,x:number,y:number,z:number,r:number,n:P3,o:Card&{whole?:boolean}={}){
  if(name==='marigolds'&&!this.low){this.frilled(x,y,z,r,n,o);return}
  const [cx,cy,cr]=heads[name]![(this.r()*3)|0],[X0,Y0,S0]=at.get(name)!,base=this.pos.length/3,N=this.fine<.9?5:7,c=o.tint??white,ao=o.ao??1,turn=this.r()*6.3,[F,H,U]=o.whole?[[0,.72,1,.62],[1,.68,-.02,-.76],[0,.52,.80,1]]:[[0,.62,1],[.92,.70,.05],[0,.62,1]],L=F.length
  q.setFromUnitVectors(v.set(0,0,1),w.set(...n).normalize())
  for(let j=0;j<L;j++)for(let k=0;k<(j?N:1);k++){
   const a=2*PI*(k+(j%2)*.5)/N,f=F[j],h=H[j],X=f*cos(a),Y=f*sin(a)
   v.set(r*X,r*Y,r*h).applyQuaternion(q);this.pos.push(x+v.x,y+v.y,z+v.z);v.set(X,Y,h).applyQuaternion(q);this.nor.push(v.x*.8+n[0]*.2,v.y*.8+n[1]*.2+.12,v.z*.8+n[2]*.2)
   const t=turn+a,uu=cx+cr*U[j]*cos(t),vv=cy+cr*U[j]*sin(t);this.uv.push((X0+uu*S0)/wide,1-(Y0+vv*S0)/high);this.col.push(c.r,c.g,c.b);this.leaf.push(ao*(o.whole?[1,.95,.78,.45]:[1,.93,.55])[j],o.sway??.25,1,o.dull??0)
  }
  for(let k=0;k<N;k++){this.idx.push(base,base+1+k,base+1+(k+1)%N);for(let j=1;j<L-1;j++){const s=base+1+(j-1)*N,a=s+k,b=s+(k+1)%N,c=a+N,d=b+N;j%2?this.idx.push(a,c,b,b,c,d):this.idx.push(a,c,d,a,d,b)}}
  // Its shadow: the widest ring as one plate, and the top.
  if(this.casts){const s=base+1+N;for(let k=1;k<N-1;k++)this.cast.push(s,s+k,s+k+1);this.cast.push(base,s,s+(N>>1),base,s+1,s+1+(N>>1))}
 }
 // One flower, or one head of them, photographed whole: the picture lies on a low cup whose rim is cut out petal by
 // petal. `cup` is how high its middle stands against its shoulder: a rose sinks in there, a daisy rises.
 bloom(name:Sprig,x:number,y:number,z:number,r:number,n:P3,o:Card&{cup?:number,which?:number,ball?:boolean,ring?:number,sides?:number}={}){
  const all=heads[name]!,[cx,cy,cr]=all[o.which??((this.r()*min(3,all.length))|0)],[X0,Y0,S0]=at.get(name)!,base=this.pos.length/3,N=o.sides&&!this.low?o.sides:this.fine<.62?5:6,c=o.tint??white,ao=o.ao??1,turn=this.r()*6.3,own=this.r()*6.3,mid=o.cup??.5
  q.setFromUnitVectors(v.set(0,0,1),w.set(...n).normalize())
  const put=(f:number,a:number,h:number,U:number,l:number)=>{const X=f*cos(turn+a),Y=f*sin(turn+a);v.set(r*X,r*Y,r*h).applyQuaternion(q);this.pos.push(x+v.x,y+v.y,z+v.z);v.set(X*1.05,Y*1.05,.62+.3*h).normalize().applyQuaternion(q);this.nor.push(v.x*.85+n[0]*.15,v.y*.85+n[1]*.15+.10,v.z*.85+n[2]*.15);this.uv.push((X0+(cx+cr*U*cos(own+a))*S0)/wide,1-(Y0+(cy+cr*U*sin(own+a))*S0)/high);this.col.push(c.r,c.g,c.b);this.leaf.push(ao*l,o.sway??.25,1,o.dull??0)}
  put(0,0,mid,0,.90);if(!this.low)for(let k=0;k<N;k++)put(.58*(.94+.12*this.r()),2*PI*(k+.5)/N,o.ring??.42,.58,1);for(let k=0;k<N;k++)put((o.ball?1:1.06)*(.94+.12*this.r()),2*PI*k/N,(o.ball?.02:-.14)+.16*(this.r()-.5),o.ball?.90:1.10,.70)
  // A rose is as deep as it is wide: below the shoulder the outer petals run in again to the stalk.
  const deep=o.ball&&!this.low&&this.fine>.62;if(deep)for(let k=0;k<N;k++)put(.46,2*PI*(k+.5)/N,-.58,.66,.40)
  if(this.low)for(let k=0;k<N;k++)this.idx.push(base,base+1+k,base+1+(k+1)%N)
  else for(let k=0;k<N;k++){const a=base+1+k,b=base+1+(k+1)%N,d=a+N,e=b+N;this.idx.push(base,a,b,a,d,e,a,e,b);if(deep)this.idx.push(d,d+N,e,e,d+N,e+N)}
  if(this.casts){const s=base+1+(this.low?0:N);for(let k=1;k<N-1;k++)this.cast.push(s,s+k,s+k+1);if(deep)this.cast.push(s,s+N,s+3,s+1,s+N+2,s+4)}
 }
 // The picture of a whole head on a card that bulges in the middle, light above and dark
 // below, where the next head stands: what the plain setting shows of a hydrangea.
 private puff(x:number,y:number,z:number,r:number,n:P3,o:Card,name:'hydrangeas'|'roses'='hydrangeas'){
  const [cx,cy,cr]=heads[name]![(this.r()*3)|0],[X0,Y0,S0]=at.get(name)!,base=this.pos.length/3,c=o.tint??white,turn=this.r()*6.3
  q.setFromUnitVectors(v.set(0,0,1),w.set(...n).normalize())
  for(let k=0;k<5;k++){const a=turn+k*PI/2,R=k<4?1.40:0;v.set(r*R*cos(a),r*R*sin(a),k<4?-r*.12:r*.52).applyQuaternion(q);this.pos.push(x+v.x,y+v.y,z+v.z);const up=max(-1,min(1,v.y/r)),l=.80+.24*up,g=(o.ao??1)*(.72+.26*up);v.multiplyScalar(.7/r);this.nor.push(v.x+n[0]*.4,v.y+n[1]*.4+.15,v.z+n[2]*.4);const e=k*PI/2;this.uv.push((X0+(cx+cr*R*.96*cos(e))*S0)/wide,1-(Y0+(cy+cr*R*.96*sin(e))*S0)/high);this.col.push(c.r*l,c.g*l,c.b*l);this.leaf.push(g,o.sway??.25,1,o.dull??0)}
  for(let k=0;k<4;k++)this.idx.push(base+4,base+k,base+(k+1)%4)
  if(this.casts)this.cast.push(base,base+1,base+2,base,base+2,base+3)
 }
 // An African lily or an ornamental onion: every small flower on a stalk of its own, all from one point, and one sees
 // through between them.
 umbel(x:number,y:number,z:number,r:number,n:P3,o:Card={}){
  if(this.low){this.knob('geraniums',x,y,z,r,n,{...o,whole:true});return}
  const m=this.fine>.75?24:18,was=this.casts,l=Math.hypot(...n)||1,c=o.tint??white,Q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(n[0]/l,n[1]/l,n[2]/l)),D=new T.Vector3()
  this.knob('geraniums',x,y,z,r*.52,n,{...o,tint:new T.Color(c.r*.34+.03,c.g*.38+.06,c.b*.30+.02),ao:.6,whole:true});this.casts=false
  for(let i=0;i<m;i++){const h=1-1.72*(i+.5)/m,a=i*2.39996+.5*this.r(),e=sqrt(1-h*h),q=r*(.86+.24*this.r()),t=.84+.26*this.r();D.set(e*cos(a),h,e*sin(a)).applyQuaternion(Q);this.face(this.r()<.3?'gentians':'floretA',x+D.x*q,y+D.y*q,z+D.z*q,[D.x+.5*(this.r()-.5),D.y+.5*(this.r()-.5)+.1,D.z+.5*(this.r()-.5)],r*(.72+.24*this.r()),this.r()*6.3,{sway:o.sway??.4,bloom:true,ao:.62+.38*(h*.5+.5),tint:new T.Color(c.r*t,c.g*t,c.b*t),n:[D.x*.8,D.y*.8+.2,D.z*.8]})}
  this.casts=was
 }
 // A marigold in a bed: two frilled layers one over the other, each with the picture of a whole head, turned and
 // tilted its own way. The rims are cut out petal by petal, so the outline is ragged and the shade between is real.
 private frilled(x:number,y:number,z:number,r:number,n:P3,o:Card&{whole?:boolean}){
  const [cx,cy,cr]=this.r()<.6?[.225,.225,.185]:[.17,.68,.152],[X0,Y0,S0]=at.get('marigolds')!,c=o.tint??white,ao=o.ao??1,N=5,two=this.r()<.26,ripe=.90+.18*this.r(),Q=new T.Quaternion(),lean=.22
  // How wide, how high its middle and its rim, how light.
  // Of a bed full of them more than half stand behind others: one layer that falls down all round is enough there.
  for(const [i,[R,mid,rim,l]] of (two?[[1.18,.34,o.whole?-.70:-.42,.66],[1.0,.84,.12,1.0]] as const:[[1.16,.66,-.30,.92]] as const).entries()){
   const base=this.pos.length/3,turn=this.r()*6.3,own=this.r()*6.3
   Q.setFromUnitVectors(v.set(0,0,1),w.set(n[0]+lean*(this.r()-.5),n[1]+lean*(this.r()-.5),n[2]+lean*(this.r()-.5)).normalize())
   for(let k=0;k<=N;k++){
    const a=turn+k*2*PI/N,f=k?R*(.93+.14*this.r()):0,h=k?rim+.16*(this.r()-.5):mid,e=k?1.16*(i?.92:1):0,g=l*ripe*(k?1:.80)
    v.set(f*cos(a),f*sin(a),h).applyQuaternion(Q);this.pos.push(x+v.x*r,y+v.y*r,z+v.z*r);v.set(.9*f*cos(a),.9*f*sin(a),.55+.45*h).normalize().applyQuaternion(Q);this.nor.push(v.x,v.y+.12,v.z)
    this.uv.push((X0+(cx+cr*e*cos(own+a))*S0)/wide,1-(Y0+(cy+cr*e*sin(own+a))*S0)/high);this.col.push(c.r*g,c.g*g**1.3,c.b*g**1.3);this.leaf.push(ao*(k?.62+.38*l:.72),o.sway??.25,1,o.dull??0)
   }
   for(let k=1;k<=N;k++)this.idx.push(base,base+k,base+k%N+1)
   if(this.casts&&!i)for(let k=2;k<N;k++)this.cast.push(base+1,base+k,base+k+1)
  }
 }
 // One garden rose from the scan of a real one. `open` runs from bud 0 to full 1. `rank` 2 is for a few beside
 // the lens: those get a second ring of petals under the first. 1 for a bush, 0 for a wall of them.
 rose(x:number,y:number,z:number,r:number,n:P3,open:number,o:Card={},rank=this.fine>.75?2:1){
  const c=o.tint??white
  if(this.low){this.puff(x,y,z,r*.86,n,{...o,ao:(o.ao??1)*(.72+.28*open)},'roses');return}
  // Full ones from above, those half open from the side where the petals fold back.
  const which=open<.5?3+((this.r()*2)|0):(this.r()*3.4)|0
  this.bloom('roses',x,y,z,r*(rank?1:1.05),n,{...o,which:min(4,which),cup:open<.5?.70:.40,ball:true,ao:(o.ao??1)*(.80+.20*open)})
  // A few petals that have let go stand off the rim.
  if(rank>1&&open>.5){const Q=new T.Quaternion().setFromUnitVectors(v.set(0,0,1),w.set(...n).normalize()),was=this.casts,t=v.set(0,0,-.10*r).applyQuaternion(Q),[a,b,d]=[x+t.x,y+t.y,z+t.z];this.casts=false;this.bloom('roses',a,b,d,r*1.20,n,{...o,which:(this.r()*3)|0,cup:.1,ao:(o.ao??1)*.62});this.casts=was}
 }
 // A card that looks along `d`, turned about it by `roll`.
 face(name:Sprig,x:number,y:number,z:number,d:P3,s:number,roll:number,o:Card={}){
  const D=v.set(...d).normalize().clone(),X=new T.Vector3(D.z,0,-D.x);if(X.lengthSq()<1e-4)X.set(1,0,0);X.normalize().applyAxisAngle(D,roll);const Y=w.crossVectors(D,X).multiplyScalar(s/2).clone();X.multiplyScalar(s/2)
  this.strip(name,[{p:new T.Vector3(x-Y.x,y-Y.y,z-Y.z),x:X,t:0},{p:new T.Vector3(x+Y.x,y+Y.y,z+Y.z),x:X,t:1}],o)
 }
 // One single head cut out of its sprig, six corners round a middle, that looks along `d`: what lies on a carpet of bedding plants.
 head(name:Sprig,x:number,y:number,z:number,d:P3,r:number,o:Card={}){
  const own=heads[name]!,[cx,cy,cr]=own[(this.r()*own.length)|0],[X0,Y0,S0]=at.get(name)!,base=this.pos.length/3,c=o.tint??white,ao=o.ao??1,turn=this.r()*6.3,n=o.n??d
  q.setFromUnitVectors(v.set(0,0,1),w.set(...d).normalize())
  // Balls bulge towards the eye, trumpets sink.
  const deep=name==='petunias'?-.18:.55,put=(X:number,Y:number,h:number,f:number)=>{
   v.set(r*X*1.08,r*Y*1.08,r*h).applyQuaternion(q);this.pos.push(x+v.x,y+v.y,z+v.z);v.set(X,Y,h>0?.35:.6).applyQuaternion(q);this.nor.push(n[0]*.6+v.x*.7,n[1]*.6+v.y*.7,n[2]*.6+v.z*.7)
   const u=X*cos(turn)-Y*sin(turn),w_=X*sin(turn)+Y*cos(turn);this.uv.push((X0+(cx+cr*1.08*u)*S0)/wide,1-(Y0+(cy+cr*1.08*w_)*S0)/high);this.col.push(c.r,c.g,c.b);this.leaf.push(ao*f,o.sway??.25,1,o.dull??0)}
  put(0,0,deep,1);for(let k=0;k<6;k++)put(cos(k*PI/3),sin(k*PI/3),k%2?.06:-.06,deep>0?.78:1)
  for(let k=0;k<6;k++)this.idx.push(base,base+1+k,base+1+(k+1)%6)
  if(this.casts)this.cast.push(base+1,base+3,base+5)
 }
 // A leaf like a strap, cut out of the leaf itself and not out of its picture: three triangles, so
 // that one sees between it and the next. `d` is where it goes, `W` across it, `down` how far the tip hangs.
 blade(p:P3,d:P3,W:P3,len:number,wide_:number,down:number,o:Card={}){
  const [X,Y,S]=at.get('jungle')!,c=o.tint??white,ao=o.ao??1,b=this.pos.length/3,u=(X+S*.5)/wide,du=S*.13/wide,N:P3=[d[1]*W[2]-d[2]*W[1],d[2]*W[0]-d[0]*W[2],d[0]*W[1]-d[1]*W[0]],f=N[1]<0?-1:1
  for(const [t,side] of [[0,-.34],[0,.34],[.5,-.5],[.5,.5],[1,0]]){
   const e=side*wide_;this.pos.push(p[0]+d[0]*len*t+W[0]*e,p[1]+d[1]*len*t+W[1]*e-down*t*t,p[2]+d[2]*len*t+W[2]*e)
   this.nor.push(f*N[0]+d[0]*.5*(t-.4)+W[0]*side*.8,f*N[1]+.35,f*N[2]+d[2]*.5*(t-.4)+W[2]*side*.8);this.uv.push(u+du*side,1-(Y+S*(.86-.62*t))/high);this.col.push(c.r,c.g,c.b);this.leaf.push(ao*(.82+.18*t),(o.sway??.3)*t,0,o.dull??0)
  }
  this.idx.push(b,b+1,b+2,b+1,b+3,b+2,b+2,b+3,b+4);if(this.casts)this.cast.push(b,b+1,b+4)
 }
 // The same leaf by the way it looks and how steep it stands.
 strap(x:number,y:number,z:number,len:number,wide_:number,yaw:number,rise:number,down:number,o:Card={}){
  if(this.low){this.frond('strap',x,y,z,len,wide_*2.2,yaw,rise,down*2,o);return}
  this.blade([x,y,z],[sin(yaw)*cos(rise),sin(rise),cos(yaw)*cos(rise)],[cos(yaw),0,-sin(yaw)],len,wide_,len*down,o)
 }
 // A frond of a feather palm: a rib that arches over and from it blades to both sides, up from the rib like a V, long in the
 // middle, short at the tip. One can see through it. `n` blades on each side.
 plume(x:number,y:number,z:number,len:number,reach:number,yaw:number,rise:number,droop:number,n:number,wide_:number,o:Card={}){
  if(this.low){this.frond('frond',x,y,z,len,reach*.9,yaw,rise,droop,o);return}
  const sy=sin(yaw),cy=cos(yaw),c=o.tint??white,m=6;let px=0,py=0,a=rise,k=0;const spots:[number,number,number][]=[[0,0,rise]]
  for(let j=0;j<m;j++){const st=len/m;px+=st*cos(a);py+=st*sin(a);a-=droop/m;spots.push([px,py,a])}
  const on=(t:number):[number,number,number]=>{const q=min(m-1e-4,t*m),i=Math.floor(q),f=q-i,A=spots[i],B=spots[i+1];return [A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f,A[2]+(B[2]-A[2])*f]}
  for(const [t0,t1] of [[0,.36],[.36,.72],[.72,1]]){const A=on(t0),B=on(t1),d=Math.hypot(B[0]-A[0],B[1]-A[1]),e:P3=[sy*(B[0]-A[0])/d,(B[1]-A[1])/d,cy*(B[0]-A[0])/d];this.blade([x+sy*A[0],y+A[1],z+cy*A[0]],e,[cy,0,-sy],d*1.04,.016*(1.25-t0),0,{...o,tint:c.clone().multiply(ribbed)})}
  for(let i=0;i<n;i++)for(const s of [-1,1]){
   const t=.10+.90*(i+.5+s*.18+(this.r()-.5)*.5)/n,[qx,qy,q]=on(t),out=1.25-.80*t+(this.r()-.5)*.24,T:P3=[sy*cos(q),sin(q),cy*cos(q)],U:P3=[-sy*sin(q),cos(q),-cy*sin(q)],lift=.42-.30*t+(this.r()-.5)*.25,ca=cos(out),sa=sin(out)
   const d:P3=[0,1,2].map(e=>T[e]*ca+(s*[cy,0,-sy][e]*cos(lift)+U[e]*sin(lift))*sa) as P3,L=reach*(.52+.48*sin(PI*min(1,.16+t*.95)))*(.86+.28*this.r())*(t>.9?.72:1)
   this.blade([x+sy*qx,y+qy,z+cy*qx],d,T,L,wide_*(.8+.4*this.r()),L*(.10+.22*this.r()),{...o,ao:(o.ao??1)*(.80+.20*t),tint:c.clone().multiplyScalar(.84+.32*this.r()+(k++%11===0?.18:0))})
  }
 }
 // One large leaf. It leaves its stalk at `rise`, hangs by `droop` and is folded along the rib.
 folded(name:Sprig,x:number,y:number,z:number,yaw:number,rise:number,len:number,width:number,droop:number,fold:number,o:Card={}){
  if(this.low){this.frond(name,x,y,z,len,width,yaw,rise,droop,o);return}
  const [X,Y,S]=at.get(name)!,[f0,f1]=o.part??[0,1],us=[(X+S*f0+1.5)/wide,(X+S*(f0+f1)/2)/wide,(X+S*f1-1.5)/wide],v1=1-(Y+1.5)/high,v0=1-(Y+S-1.5)/high,n=o.joints??(this.fine>.55?3:2),base=this.pos.length/3,c=o.tint??white,ao=o.ao??1,sy=sin(yaw),cy=cos(yaw),cf=cos(fold),sf=sin(fold),st=len/n;let px=0,py=0,a=rise
  for(let j=0;j<=n;j++){
   const t=j/n,ca=cos(a),sa=sin(a),N=[-sa*sy,ca,-sa*cy]
   for(let i=-1;i<=1;i++){
    const e=i*width/2;this.pos.push(x+sy*px+cy*e*cf+N[0]*Math.abs(e)*sf,y+py+N[1]*Math.abs(e)*sf,z+cy*px-sy*e*cf+N[2]*Math.abs(e)*sf)
    this.nor.push(N[0]*cf-i*cy*sf*1.3,N[1]*cf+.22,N[2]*cf+i*sy*sf*1.3);this.uv.push(us[i+1],v0+(v1-v0)*t);this.col.push(c.r,c.g,c.b);this.leaf.push(ao*(.72+.28*t),(o.sway??.22)*t,o.bloom?1:0,o.dull??0)
   }
   px+=st*ca;py+=st*sa;a-=droop/n
  }
  for(let j=0;j<n;j++)for(const i of [0,1]){const p=base+3*j+i;this.idx.push(p,p+1,p+3,p+1,p+4,p+3)}
  if(this.casts){const e=base+3*n;this.cast.push(base,base+2,e,base+2,e+2,e)}
 }
 // A head of hydrangea, `age` from 0 (green) to 1 (over). Inside a dark ball, outside sprays
 // of single florets that look their own way, with light and shade between them.
 mophead(x:number,y:number,z:number,r:number,n:P3,dye:readonly T.Color[],age=.4,o:Card={}){
  const ripe=min(1,max(0,(age-.06)*7)),late=max(0,(age-.72)/.28),own=dye[this.r()<.62?0:1]??dye[0],tone=(k:number)=>new T.Color().copy(own).lerp(faded,late*(.35+.5*this.r())).lerp(unripe,(1-ripe)*.85).multiplyScalar(k),l=Math.hypot(...n)||1,N:P3=[n[0]/l,n[1]/l,n[2]/l]
  if(this.low){this.puff(x,y,z,r*1.14,N,{...o,tint:tone(.80+.16*this.r())});if(r>.074)this.puff(x-N[2]*r*.35,y-r*.16,z+N[0]*r*.35,r*.92,[N[0]*.5-N[2]*.8,N[1]*.6+.25,N[2]*.5+N[0]*.8],{...o,ao:(o.ao??1)*.86,tint:tone(.74+.16*this.r())});return}
  this.knob('hydrangeas',x,y,z,r*.97,N,{...o,tint:tone(.94)})
  const m=this.fine>.75?7:this.fine>.55?5:3,was=this.casts,turn=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(...N)),D=new T.Vector3();this.casts=false
  for(let i=0;i<m;i++){
   const h=.92-1.05*(i+.4)/m+.10*(this.r()-.5),a=i*2.39996+this.r()*.8,c=sqrt(max(0,1-h*h)),q=r*(.90+.12*this.r());D.set(c*cos(a),c*sin(a),h).applyQuaternion(turn)
   const j=.34;this.face(ripe<.4||ripe<1&&this.r()<.6?'floretC':this.r()<.4?'floretB':'floretA',x+D.x*q,y+D.y*q,z+D.z*q,[D.x+j*(this.r()-.5),D.y+j*(this.r()-.5)+.06,D.z+j*(this.r()-.5)],r*(1.12+.30*this.r()),this.r()*6.3,{sway:.25,...o,bloom:true,ao:(o.ao??1)*min(1,.66+.30*(h+.2)+.12*this.r()),tint:tone(.90+.16*this.r()),n:[D.x*.8,D.y*.8+.22,D.z*.8]})
  }
  this.casts=was
 }
 // A head of geraniums: a ball of small florets that closes below, so it is never a parasol, and a few of them stand out of its outline.
 pelargonium(x:number,y:number,z:number,r:number,n:P3,o:Card={}){
  this.knob('geraniums',x,y,z,r*.92,n,{...o,whole:true});if(this.low)return
  const was=this.casts,l=Math.hypot(...n)||1,m=this.fine>.75?6:this.fine>.55?4:2;this.casts=false
  for(let i=0;i<m;i++){const h=.75-1.15*(i+.5)/m,a=i*2.39996+this.r()*1.2,c=sqrt(1-h*h),d:P3=[n[0]/l*.35+c*cos(a),n[1]/l*.35+h,n[2]/l*.35+c*sin(a)],s=r*(.78+.14*this.r());this.face(this.r()<.5?'floretA':'floretB',x+d[0]*s,y+d[1]*s,z+d[2]*s,[d[0]+.5*(this.r()-.5),d[1]+.25,d[2]+.5*(this.r()-.5)],r*(.92+.4*this.r()),this.r()*6.3,{...o,bloom:true,ao:(o.ao??1)*(.72+.25*(h+.4)),n:[d[0]*.8,d[1]*.8+.2,d[2]*.8]})}
  this.casts=was
 }
 // Sprigs over a ball or a dome, faces outward, tips up. `from` is the lowest
 // latitude: -1 the whole ball, 0 half of it.
 dome(name:Sprig,[x,y,z]:P3,[rx,ry,rz]:P3,n:number,size:number,o:Card&{from?:number,tints?:T.Color[],lift?:number,shade?:number}={}){
  const from=o.from??-.2,balls=domed.has(name)&&(this.fine>.5||name==='marigolds'&&!this.low)
  if(name==='roses'){
   // Roses do not lie on a crown like tiles: they stand in twos and threes, some deep, some still in bud, and none in another.
   const set:[P3,number][]=[];n=max(1,this.low?round(n*.6):round(min(n*1.55,24+n*.55)));const rank=this.fine<.75?n>30?0:1:n>44?0:n>20?1:2
   for(let i=0,k=0;k<n&&i<n*5;i++){
    const h=from+(1-from)*(1-this.r()**1.15),a=this.r()*2*PI,c=sqrt(max(0,1-h*h)),d=.93+.14*this.r(),open=this.r()<.16?.25:.55+.45*this.r(),R=size*(.215+.085*this.r())*(open<.5?.68:1),p:P3=[x+rx*c*cos(a)*d,y+ry*h*d,z+rz*c*sin(a)*d]
    if(set.some(([e,s])=>Math.hypot(e[0]-p[0],e[1]-p[1],e[2]-p[2])<(R+s)*.80))continue
    set.push([p,R]);k++;v.set(c*cos(a)/rx,h/ry,c*sin(a)/rz).normalize();const shade=o.shade??.45
    this.rose(p[0],p[1],p[2],R,[v.x+.5*(this.r()-.5),v.y+.18+.4*(this.r()-.5),v.z+.5*(this.r()-.5)],open,{sway:.35,...o,ao:min(1,(shade+(1-shade)*(h-from)/(1-from))*(.86+.24*this.r()))*(o.ao??1),tint:o.tints?o.tints[(this.r()*o.tints.length)|0]:o.tint},rank)
   }
   return
  }
  if(this.low)n=round(n*.45);else if(balls){const gold=name==='marigolds';n=round(n*(gold?.86:this.fine>.5?1.5:1.25));size*=gold?.325:.34}else if(this.fine<=.5){n=round(n*.75);size*=1.12}
  for(let i=0;i<n;i++){
   const h=from+(1-from)*(1-(i+.5)/n),a=i*2.39996+this.r()*.7,c=sqrt(max(0,1-h*h)),d=.90+.16*this.r()
   const nx=c*cos(a),nz=c*sin(a),yaw=atan2(nx,nz)+(this.r()-.5)*.9,tilt=-Math.asin(h)*.8+(this.r()-.5)*.6,s=size*(.78+.44*this.r()),up=upright.has(name)
   const shade=o.shade??.45,ao=min(1,(shade+(1-shade)*(h-from)/(1-from))*(.86+.24*this.r()))
   v.set(nx/rx,h/ry,nz/rz).normalize()
   if(balls){this.knob(name,x+rx*nx*(d-.04),y+ry*h*(d-.04),z+rz*nz*(d-.04),s,[v.x,v.y,v.z],{...o,ao,tint:o.tints?o.tints[(this.r()*o.tints.length)|0]:o.tint});continue}
   this.card(name,x+rx*nx*d,y+ry*h*d-(up?s*.35:0),z+rz*nz*d,s,s,{sway:.35,...o,yaw,pitch:up?tilt+.7:tilt,roll:up?(this.r()-.5)*.6:this.r()*6.3,ao:ao*(o.ao??1),tint:o.tints?o.tints[(this.r()*o.tints.length)|0]:o.tint,n:[v.x*.75,v.y*.75+.35,v.z*.75]})
  }
 }
 // The same over a clipped cone or a straight hedge: points with their normal.
 skin(name:Sprig,n:number,size:number,place:(a:number,b:number)=>{p:P3,n:P3},o:Card={}){
  if(this.low)n=round(n*.4)
  for(let i=0;i<n;i++){
   const {p,n:m}=place((i*.754877)%1,(i*.569840)%1);if(name==='roses'){this.rose(p[0],p[1],p[2],size*(.24+.10*this.r()),[m[0]+.4*(this.r()-.5),m[1]+.15+.3*(this.r()-.5),m[2]+.2],.5+.5*this.r(),{sway:.1,...o,ao:(o.ao??1)*(.72+.28*this.r())},n>14?0:1);continue}
   const yaw=atan2(m[0],m[2])+(this.r()-.5)*.8,s=size*(.8+.4*this.r())
   this.card(name,p[0],p[1],p[2],s,s,{sway:.1,...o,yaw,pitch:-Math.asin(max(-1,min(1,m[1])))*.9+(this.r()-.5)*.5,roll:this.r()*6.3,ao:(o.ao??1)*(.72+.28*this.r()),n:[m[0]*.8,m[1]*.8+.25,m[2]*.8]})
  }
 }
 // Hangs from a rim: a dome of trails, longest at the front.
 trail(name:Sprig,x:number,y:number,z:number,rx:number,rz:number,drop:number,n:number,o:Card&{arc?:[number,number],w?:number}={}){
  if(this.low)n=max(3,round(n*.6))
  const [a0,a1]=o.arc??[0,2*PI]
  for(let i=0;i<n;i++){
   const a=a0+(a1-a0)*(i+.5)/n+(this.r()-.5)*.2,nx=sin(a),nz=cos(a),l=drop*(.65+.55*this.r()),wd=o.w??l*.75
   this.card(name,x+nx*rx*(1.03+.05*this.r()),y+.10*l-l*.5,z+nz*rz*(1.03+.05*this.r()),wd,l,{sway:.4,...o,yaw:a+(this.r()-.5)*.4,pitch:-.10,ao:(o.ao??1)*(.75+.25*this.r()),n:[nx*.8,.5,nz*.8]})
  }
 }
 // A leaf that leaves the crown at an angle and arches under its weight.
 frond(name:Sprig,x:number,y:number,z:number,length:number,width:number,yaw:number,rise:number,droop:number,o:Card={}){
  const n=this.low?3:5,rows=[];let px=0,py=0,a=rise
  for(let j=0;j<=n;j++){
   const t=j/n
   v.set(x+sin(yaw)*px,y+py,z+cos(yaw)*px);w.set(cos(yaw)*width/2,0,-sin(yaw)*width/2)
   rows.push({p:v.clone(),x:w.clone(),t});const st=length/n;px+=st*cos(a);py+=st*sin(a);a-=droop/n
  }
  this.strip(name,rows,{sway:.8,tint:name==='frond'?palmGreen:undefined,...o,n:[sin(yaw)*.25,.95,cos(yaw)*.25]})
 }
 plain(){return {lists:lists.map(n=>Float64Array.from(this[n])),idx:Uint32Array.from(this.idx),cast:Uint32Array.from(this.cast)}}
 static of(p:ReturnType<Leaves['plain']>){const l=new Leaves();lists.forEach((n,i)=>{l[n]=p.lists[i] as unknown as number[]});l.idx=p.idx as unknown as number[];l.cast=p.cast as unknown as number[];return l}
 take(o:Leaves,m:T.Matrix4,tone?:T.Color){
  const base=this.pos.length/3,n3=new T.Matrix3().getNormalMatrix(m)
  for(let i=0;i<o.pos.length;i+=3){v.set(o.pos[i],o.pos[i+1],o.pos[i+2]).applyMatrix4(m);this.pos.push(v.x,v.y,v.z);v.set(o.nor[i],o.nor[i+1],o.nor[i+2]).applyMatrix3(n3).normalize();this.nor.push(v.x,v.y,v.z)}
  for(const x of o.uv)this.uv.push(x);const c=o.col;if(tone)for(let i=0;i<c.length;i+=3){const bloom=o.leaf[i/3*4+2]>0;this.col.push(c[i]*(bloom?1:tone.r),c[i+1]*(bloom?1:tone.g),c[i+2]*(bloom?1:tone.b))}else for(const x of c)this.col.push(x);for(const x of o.leaf)this.leaf.push(x);for(const x of o.idx)this.idx.push(base+x);for(const x of o.cast)this.cast.push(base+x)
 }
 build(){
  const g=new T.BufferGeometry(),f=(a:number[],n:number)=>new T.BufferAttribute(new Float32Array(a),n)
  g.setAttribute('position',f(this.pos,3));g.setAttribute('normal',f(this.nor,3));g.setAttribute('uv',f(this.uv,2));g.setAttribute('color',f(this.col,3));g.setAttribute('leaf',f(this.leaf,4));shadeOf(g,this.idx,this.cast)
  const {lit,cast}=material(this.low),m=new T.Mesh(g,lit);m.customDepthMaterial=cast;m.castShadow=m.receiveShadow=true;m.name='Greens'
  m.onBeforeRender=breeze
  return m
 }
}

