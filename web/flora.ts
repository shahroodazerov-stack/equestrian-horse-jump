import {wake,wakeShader} from './wake'
import * as T from 'three'
import {picture} from './view/textures'
import {breath,windShader} from './nature/wind'
import {bentShader,bentUniforms} from './nature/bent'
import {crisp,dissolve,edges} from './nature/edges'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

// Beds, ferns and planters built from photographs of real plants. Every kind
// is one instanced mesh near the camera and a lighter one further away.
export type Kind=typeof kinds[number]
const kinds=['bed0','bed1','bed2','pot','urn','patch','brush','tall','green','date','cane','lavandin'] as const
const palms=(k:Kind)=>k==='date'||k==='cane'
const seasonal=(k:Kind)=>k==='brush'||k==='tall'||k==='green'||k==='lavandin'
// Plants of the open country that also stand in rows beside a fence. Their pictures come with the country (loadWilds).
const rural=(k:Kind)=>k==='lavandin'
type Sown={kind:Kind,at:T.Matrix4,x:number,z:number,main:T.Color,other:T.Color}
const shapes=new Map<string,T.BufferGeometry>()
let country:T.Texture|undefined,parkland:T.Texture|undefined,warm:T.Texture|undefined,fetching:Promise<void>|undefined
let sheet:T.Texture|undefined,wild:T.Texture|undefined,exotic:T.Texture|undefined,waiting:Promise<void>|undefined
export const loadFlora=()=>waiting??=Promise.all([
 ...['flora','palm'].map(name=>new GLTFLoader().loadAsync('./flora/'+name+'.glb').then(({scene})=>scene.traverse(o=>{if(o instanceof T.Mesh)shapes.set(o.name,o.geometry)}))),
 ...['flora','meadow','palm'].map((name,i)=>picture('flora/'+name,{srgb:true,up:false}).then(t=>{if(!i)sheet=t;else if(i===1)wild=t;else exotic=t}))]).then(()=>{},e=>{waiting=undefined;throw e})

// Ferns, meadow flowers, lavender and fallen leaves for the countryside.
export const loadWilds=()=>fetching??=Promise.all(['wilds','park','south'].flatMap((name,i)=>[new GLTFLoader().loadAsync('./flora/'+name+'.glb').then(({scene})=>scene.traverse(o=>{if(o instanceof T.Mesh)shapes.set('wilds-'+o.name,o.geometry)})),
 picture('flora/'+name,{srgb:true,up:false}).then(t=>{if(i>1)warm=t;else if(i)parkland=t;else country=t})])).then(()=>{},e=>{fetching=undefined;throw e})

// The sheets with clover and with fallen leaves on them, for the grass.
export const wildSheets=()=>country&&parkland&&[country,parkland] as const

export const herbSheets=()=>({park:parkland,south:warm,wilds:country})

// Reflectance of real petals, in linear light.
const petals={white:[.74,.72,.66],pink:[.72,.20,.36],rose:[.62,.05,.17],red:[.56,.022,.02],yellow:[.80,.49,.03],orange:[.78,.19,.012],violet:[.24,.07,.40],lilac:[.52,.34,.62],apricot:[.80,.42,.20]} as const
type Petal=keyof typeof petals
export const dyes=([a,b]:readonly [Petal,Petal])=>[new T.Color(...petals[a]),new T.Color(...petals[b])] as const
export const potted:readonly (readonly [Petal,Petal])[]=[['red','pink'],['rose','white'],['red','red'],['pink','white'],['orange','yellow']]

const _sowScale=new T.Vector3(),_sowQuat=new T.Quaternion(),_sowAxis=new T.Vector3(0,1,0)
export const sown:Sown[]=[]
export function sow(o:T.Object3D,kind:Kind,at:T.Vector3,yaw:number,size:number|T.Vector3,colours:readonly [Petal,Petal],light=1){
 o.updateWorldMatrix(true,false)
 const s=typeof size==='number'?_sowScale.set(size,size,size):size
 const m=new T.Matrix4().compose(at,_sowQuat.setFromAxisAngle(_sowAxis,yaw),s).premultiply(o.matrixWorld)
 const [main,other]=dyes(colours),e=m.elements
 if(light!==1){main.multiplyScalar(light/.74);main.b*=1.02}
 sown.push({kind,at:m,x:e[12],z:e[14],main,other})
}
// A clay pot beside a jump, a letter or a gate.
export function pot(p:T.Group,x:number,z:number,k:number){
 const at=new T.Vector3(x,0,z)
 sow(p,'pot',at,x*7+k*2.1,1,potted[k%potted.length]);((p.userData.planters??=[]) as T.Vector3[]).push(at)
}

// The air a horse drags along and the thump of a landing, for all plants near by.
// A landing holds its place, age in seconds and weight; a pass the place and speed.
export const stirred={landed:{value:new T.Vector4(0,0,-1,0)},passing:{value:new T.Vector4()}}
const sway=`
 {
  #ifdef USE_INSTANCING
  mat4 stand=instanceMatrix;
  #else
  mat4 stand=mat4(1.);
  #endif
  float loose=color.a*color.a*.05*air.y,wave=air.x*2.1+dot(stand[3].xz,vec2(.29,.47))+dot(position.xz,vec2(1.7,2.3));
  vec3 push_=vec3(cos(air.z),0.,sin(air.z))*loose*(.6+.4*sin(wave))+vec3(sin(wave*2.7),.35*sin(wave*3.3),cos(wave*2.3))*loose*.16;
  #ifdef SEASON
  // The gust that bows the grass bows them too, tall ones most.
  {float g_=gustAt(stand[3].xz,air.x);push_.xz+=breath.xy*g_*color.a*color.a*.17*(1.+.35*sin(wave*1.3));}
  // Stems give way to a passing horse.
  if(uBrushOn>.5){
   push_+=bent((stand*vec4(position,1.)).xyz);
  }else{
   vec2 b=bow(stand[3].xz)*clamp(position.y*length(stand[1].xyz),0.,1.2)*.9;push_.xz+=b;push_.y-=dot(b,b)*.5;
  }
  #else
  {vec2 r_=stand[3].xz+(mat3(stand)*position).xz-passing.xy;float k_=color.a*color.a*exp(-dot(r_,r_)/6.5);push_+=vec3(passing.z,0.,passing.w)*k_*(.013+.007*sin(wave*7.));
   vec2 g_=stand[3].xz+(mat3(stand)*position).xz-landed.xy;float d_=length(g_);if(landed.z>=0.)push_+=vec3(g_.x,.35*d_,g_.y)/max(d_,.3)*color.a*color.a*landed.w*.11*exp(-d_*d_/16.-landed.z*2.5)*sin(landed.z*21.-d_*1.7);}
  #endif
  transformed+=(transpose(mat3(stand))*push_)/vec3(dot(stand[0].xyz,stand[0].xyz),dot(stand[1].xyz,stand[1].xyz),dot(stand[2].xyz,stand[2].xyz));
 }`
const lit=`
 float openness,thin;
 void RE_Leaf(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){
  IncidentLight l=directLight;l.color*=mix(1.,openness,.62);
  RE_Direct_Physical(l,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
  // Leaves and petals let light through, warmer than they reflect it.
  reflectedLight.directDiffuse+=thin*max(0.,.15-dot(geometryNormal,l.direction))*.62*l.color*BRDF_Lambert(material.diffuseColor*vec3(1.05,1.2,.7));
 }
 #undef RE_Direct
 #define RE_Direct RE_Leaf
`
// Leaves and petals cut from one sheet. Wild plants take a tint for the
// season from each instance in place of the two dyes of a bed.
// Plants of the last level are written down for a while to come, and the shader says what the lens has of them just now: none that
// stands in a finer form already, each smaller towards the end, and from some way off only some of them, a little larger.
// ring_: the lens and how far the finer forms go; the rider, where they begin to shrink and where they end; from where on they thin
// out and by how much the others grow. All distances as squares. A tint below nought in red marks such a plant, in green one that goes.
export type Ring=[T.Vector4,T.Vector4,T.Vector4]
const idleRing:T.IUniform<Ring>={value:[new T.Vector4(),new T.Vector4(),new T.Vector4()]}
const zeroCrisp={value:0}
const ringed=`
 uniform vec4 ring_[3];
 uniform float uRingOn;
 mat4 rooted_(){return instanceMatrix;}
 mat4 placed_;
 #define instanceMatrix placed_
 void place_(){
  placed_=rooted_();if(uRingOn<.5||season.r>=0.)return;
  vec3 a=placed_[3].xyz-ring_[0].xyz;vec2 b=placed_[3].xz-ring_[1].xy;float d=dot(a,a),r=dot(b,b),g=clamp((ring_[1].w-r)/(ring_[1].w-ring_[1].z),0.,1.),k=g*g*(3.-2.*g);
  bool thin=d>ring_[2].x;if(thin)k*=ring_[2].y;
  if(d<ring_[0].w||k<.03||thin&&season.g<0.){placed_[3].y-=1e4;return;}
  placed_[0]*=k;placed_[1]*=k;placed_[2]*=k;
 }
`
function leafage(map:T.Texture,air:T.IUniform,season=false,fine=false,brush=false,ring?:T.IUniform<Ring>){
 const mat=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.72,vertexColors:true})
 const uBrushOn={value:brush?1:0},uRingOn={value:ring?1:0}
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{air,...stirred,crisp:fine?crisp:zeroCrisp})
  if(season)Object.assign(s.uniforms,{wake,breath,...bentUniforms,uBrushOn,uRingOn,ring_:ring??idleRing})
  s.vertexShader=(season?wakeShader+windShader+bentShader:'')+'#ifdef SEASON\nattribute vec3 season;\nuniform float uBrushOn;\n#else\nattribute vec3 dyeMain,dyeOther;\n#endif\nuniform vec3 air;uniform vec4 landed,passing;varying vec4 leafy;varying vec3 petal;\n'+(season?ringed:'')+(season?s.vertexShader.replace('void main() {','void main() {\nplace_();'):s.vertexShader)
   .replace('#include <color_vertex>',`leafy=color;
    #ifdef SEASON
    petal=abs(season);
    #else
    {
     float tone=fract(color.b*2.);petal=mix(dyeMain,dyeOther,step(.5,color.b));
     // Fresh ones are full in colour. Old ones fade towards paper.
     petal*=.78+.30*tone;petal=mix(petal,vec3(dot(petal,vec3(.3,.5,.2)))*vec3(1.12,1.,.86),.34*smoothstep(.22,.0,tone));
    }
    #endif`)
   .replace('#include <begin_vertex>','#include <begin_vertex>\n'+sway)
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 leafy;varying vec3 petal;\n'+edges)
   .replace('#include <lights_physical_pars_fragment>','#include <lights_physical_pars_fragment>\n'+lit)
   .replace('#include <map_fragment>',`
    // Wild plants stay a step finer: a frond of fern would close to one broad leaf.
    #ifdef SEASON
    const float finer=1.25;
    #else
    const float finer=0.;
    #endif
    vec4 c=texture2D(map,vMapUv,-finer);
    vec2 span=fwidth(vMapUv)*vec2(textureSize(map,0));float level=max(0.,log2(max(span.x,span.y))-finer);
    float solid=c.a*(1.+(leafy.g>.5?.07:.2)*level),dither=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    if(crisp>.5){diffuseColor.a=rim(c.a*(1.+.10*level),.42,rimOwn(vMapUv*vec2(textureSize(map,0)),level));if(diffuseColor.a<.03)discard;}
    else if((solid-.42)/max(fwidth(solid),.1)+.5<.25+.5*dither)discard;
    #ifdef SEASON
    const float off_=0.;
    #else
    // Far off a petal and the leaf behind it share one texel. Keep the petal.
    float off_=clamp((level-1.2)/2.6,0.,1.);
    #endif
    float bloom=step(.5,leafy.g)*mix(smoothstep(1.45,2.3,c.r/max(c.g,.004)),.80,off_);
    c.rgb=mix(c.rgb,petal*pow(min(1.,mix(c.r/.80,.86,.40*off_)),.9)*1.12,bloom);
    #ifdef SEASON
    c.rgb*=petal;
    #endif
    openness=leafy.r;thin=step(.02,leafy.a);
    diffuseColor.rgb=c.rgb;`)
   .replace('#include <color_fragment>','')
   // A leaf seen from behind has light on its other side all the same: its way up stays up, and only what is level turns to the eye.
   .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
    #ifdef SEASON
    {vec3 up_=viewMatrix[1].xyz;normal-=2.*min(0.,dot(normal,up_))*up_;}
    float waxy=leafy.b;
    #else
    float waxy=leafy.g<.5?.55:.30;
    #endif
    // The ribs of a waxy leaf stand up and break the shine of the sky into fields. They are the pale lines of its picture.
    if(waxy>.02&&level<1.8){
     vec3 x_=dFdx(-vViewPosition),y_=dFdy(-vViewPosition);vec2 h_=vec2(dFdx(c.g),dFdy(c.g))*.022*waxy*(1.-.55*level);
     vec3 a_=cross(y_,normal),b_=cross(normal,x_);float d_=dot(x_,a_);
     normal=normalize(abs(d_)*normal-clamp(sign(d_)*(h_.x*a_+h_.y*b_),-abs(d_)*.6,abs(d_)*.6));
    }`)
   .replace('#include <roughnessmap_fragment>',season?'float roughnessFactor=mix(mix(.96,.84,thin),.52,leafy.b);':'float roughnessFactor=mix(.92,.58,thin);')
   // A leaf is no polished plate: hair, veins and dust keep it from turning into a white mirror where light grazes it.
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularF90=.16;')
   .replace('#include <aomap_fragment>',`reflectedLight.indirectDiffuse*=openness;reflectedLight.indirectSpecular*=openness*openness;
    #ifdef SEASON
    // Between other leaves a leaf mirrors mostly green, not the white of the sky. What is left on a waxy one is a glint.
    reflectedLight.indirectSpecular*=mix(.35,.14,leafy.b);reflectedLight.directSpecular*=mix(.60,.42,leafy.b);
    #else
    reflectedLight.indirectSpecular*=.40;reflectedLight.directSpecular*=.42;
    #endif`)
 }
 if(season){Object.assign(mat,{defines:{STANDARD:'',SEASON:''}});mat.customProgramCacheKey=()=>'flora-wild-uber'}
 else mat.customProgramCacheKey=()=>'flora-bed-uber'
 return mat
}
const breeze=(air:{value:T.Vector3},t:number)=>air.value.set(t,.51+.25*Math.sin(1.92*t)+.09*Math.cos(2.3*t),1.01+.15*Math.sin(1.51*t))
// A shadow does not need every petal. The faces are put in a scattered order,
// so that the first part of the list is the same plant, only thinner.
const shuffledIndices=new WeakMap<T.BufferGeometry,Uint16Array|Uint32Array>()
function thinShadow(m:T.Mesh,share:number,src?:T.BufferGeometry){
 const g=m.geometry,index=g.getIndex();if(!index)return
 const n=Math.floor(index.count/6)
 let shuffled=src?shuffledIndices.get(src):undefined
 if(!shuffled||shuffled.length!==index.array.length){
  const old=index.array,dst=new (old.constructor as new(len:number)=>Uint16Array|Uint32Array)(old.length)
  let step=Math.round(n*.618)|1;const common=(a:number,b:number):number=>b?common(b,a%b):a;while(common(step,n)!==1)step+=2
  for(let i=0,j=0;i<n;i++,j=(j+step)%n)for(let k=0;k<6;k++)dst[6*i+k]=old[6*j+k]
  shuffled=dst;if(src)shuffledIndices.set(src,shuffled)
 }
 (index.array as Uint16Array|Uint32Array).set(shuffled)
 const few=6*Math.max(1,Math.round(n*share));m.userData.shadowed=few;m.onBeforeShadow=()=>g.setDrawRange(0,few);m.onAfterShadow=()=>g.setDrawRange(0,Infinity)
}
export function flora(sc:T.Scene,low:boolean,wind:boolean){
 const list=sown.splice(0),air={value:new T.Vector3()}
 if(!sheet||!list.length)return undefined
 const map=sheet
 const mat=leafage(map,air),needles=wild&&leafage(wild,air,true),hedge=wild&&list.some(p=>p.kind==='brush')&&leafage(wild,air,true,false,true),field=warm&&list.some(p=>rural(p.kind))&&leafage(warm,air,true,true),fronds=exotic&&leafage(exotic,air)
 const cut=(map:T.Texture)=>new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map,alphaTest:.4,side:T.DoubleSide})
 const cast=cut(map),fine=wild&&cut(wild),feather=exotic&&cut(exotic),tilth=field&&warm&&cut(warm)
 // Across the country he comes past dozens of them. There the full shape (45,000 triangles) begins at fifteen metres and not at eighteen.
 const land=!!sc.getObjectByName('Countryside')
 const beds=kinds.flatMap(kind=>{
  const all=list.filter(p=>p.kind===kind)
  if(!all.length||rural(kind)&&!field)return []
  const pair=['','-far'].map(end=>{
   const base=shapes.get((rural(kind)?'wilds-':'')+kind+end)!,g=base.clone(),n=all.length
   const main=new T.InstancedBufferAttribute(new Float32Array(3*n),3),other=new T.InstancedBufferAttribute(new Float32Array(3*n),3)
   g.setAttribute('dyeMain',main);g.setAttribute('dyeOther',other)
   if(seasonal(kind))g.setAttribute('season',main)
   const m=new T.InstancedMesh(g,palms(kind)?fronds:rural(kind)&&field?field:kind==='brush'&&hedge?hedge:seasonal(kind)&&needles?needles:mat,n);m.count=0;m.name='Planting · '+kind+end;m.frustumCulled=false;m.receiveShadow=true;m.castShadow=!end||palms(kind);m.customDepthMaterial=palms(kind)?feather:rural(kind)?tilth||cast:seasonal(kind)?fine:cast
   if(!end&&!palms(kind))thinShadow(m,.34,base);sc.add(m);return {m,main,other}
  })
  // Thirty metres away what stands lower than a knee throws less than a line. The near shape was left out of the large shadow for that
  // (in-sight.ts), the plain one was drawn there with all beds of the course: 200,000 triangles.
  if(/^(bed\d|pot|urn|patch|green|lavandin)$/.test(kind))pair[1].m.userData.noShadow=true
  // How large each one stands: the flowers in a tub at the start are a bed of half a metre. Across the country the small ones keep
  // their full shape further out than their size alone asks for (a bed of .6 m to 14 m instead of 10): the plain shape has its
  // blossoms elsewhere, and beside a fence that was a change to be seen.
  const wide=Float32Array.from(all,p=>{const w=Math.min(1.15,Math.hypot(p.at.elements[0],p.at.elements[2]));return land?Math.sqrt(w*1.15):w})
  const at=new Float32Array(all.length*3)
  for(let i=0;i<all.length;i++){const p=all[i];at[3*i]=p.x;at[3*i+1]=p.z;at[3*i+2]=land?p.at.elements[13]:0}
  return [{all,wide,pair,at,near:new Uint8Array(all.length).fill(9),reach:kind.startsWith('bed')?1.2:kind==='date'?4.5:kind==='cane'?1.6:kind==='patch'?.6:kind==='brush'?.8:rural(kind)?.55:.35}]
 })
 return {
  select(camera:T.PerspectiveCamera,height:number){
   camera.updateMatrixWorld()
   const focal=height*.5*camera.projectionMatrix.elements[5],cm=camera.matrixWorld.elements
   const {x,y,z}=camera.position,cx=cm[8],cz=cm[10]
   for(let bi=0;bi<beds.length;bi++){
    const {all,wide,pair,at,near,reach}=beds[bi]
    let moved=false;const bed=reach===1.2,sharp=low?.012:bed?land?.0150:.0170:.024
    // A plant a few pixels wide, or well behind the lens, is not drawn at all.
    const sight=Math.max(low?70:110,focal*reach*(low?.15:.27))
    for(let i=0,len=near.length;i<len;i++){
     const a=at[3*i]-x,b=at[3*i+1]-z,c=y-at[3*i+2],d=Math.sqrt(a*a+b*b+c*c)-reach,limit=focal*reach*(bed?wide[i]:1)*sharp*(near[i]===1?1.06:1)
     const gone=d>sight*(near[i]===2?.95:1)||d>34&&-a*cx-b*cz<-(near[i]===2?.12:.25)*d
     const v=gone?2:d<limit?1:0;if(v!==near[i]){near[i]=v;moved=true}
    }
    if(!moved)continue
    for(let k=0;k<2;k++){
     const {m,main,other}=pair[k],want=1-k,mArr=main.array as Float32Array,oArr=other.array as Float32Array
     let n=0
     for(let i=0,len=all.length;i<len;i++){
      if(near[i]!==want)continue
      const p=all[i]
      m.setMatrixAt(n,p.at)
      const o=3*n++
      mArr[o]=p.main.r;mArr[o+1]=p.main.g;mArr[o+2]=p.main.b
      oArr[o]=p.other.r;oArr[o+1]=p.other.g;oArr[o+2]=p.other.b
     }
     m.count=n;m.visible=n>0
     if(n>0){
      m.instanceMatrix.clearUpdateRanges();m.instanceMatrix.addUpdateRange(0,16*n);m.instanceMatrix.needsUpdate=true
      main.clearUpdateRanges();main.addUpdateRange(0,3*n);main.needsUpdate=true
      other.clearUpdateRanges();other.addUpdateRange(0,3*n);other.needsUpdate=true
     }
    }
   }
  },
  step(tick:number){if(wind)breeze(air,tick/120)}
 }
}

// Wild grass around the rider, thinned with distance from the lens.
export const herbs=['green','dry','tall','wild'] as const
export function herbage(sc:T.Scene,capacity:number){
 if(!wild)return undefined
 const air={value:new T.Vector3()},mat=leafage(wild,air,true)
 const cast=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:wild,alphaTest:.4,side:T.DoubleSide})
 const levels=herbs.map(kind=>['','-far','-thin'].map((end,k)=>{
  const g=shapes.get(kind+end)!.clone(),season=new T.InstancedBufferAttribute(new Float32Array(3*capacity),3).setUsage(T.DynamicDrawUsage)
  g.setAttribute('season',season)
  const m=new T.InstancedMesh(g,mat,capacity);m.count=0;m.name='Wild grass · '+kind+end;m.frustumCulled=false;m.receiveShadow=true;m.castShadow=k<2;m.customDepthMaterial=cast
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);sc.add(m);return {m,season}
 }))
 return {levels,step:(tick:number)=>{breeze(air,tick/120)}}
}

// The same three levels for a list of kinds from any of the four sheets.
const october=new Set(['bracken','dock','thistle','rush','nettle']),southern=new Set(['lavandin','campo','window','heliconia','taro','fronds','lupin'])
// `rooms`: how many of one kind there can be in each level, or one number for all three.
export function undergrowth(sc:T.Scene,kinds_:readonly string[],rooms:number|readonly number[],low=false){
 if(!wild||!country||!parkland||!warm)return undefined
 const air={value:new T.Vector3()},own=new Set<string>(herbs),sheets=[wild,country,parkland,warm],ring:T.IUniform<Ring>={value:[new T.Vector4(),new T.Vector4(),new T.Vector4()]},mats=sheets.map(map=>leafage(map,air,true,true,false,ring))
 const cast=sheets.map(map=>new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map,alphaTest:.4,side:T.DoubleSide}))
 const levels=kinds_.map(kind=>['','-far','-thin'].map((end,k)=>{
  const capacity=typeof rooms==='number'?rooms:rooms[k],old=own.has(kind),page=old?0:october.has(kind)?2:southern.has(kind)?3:1,base=shapes.get((old?'':'wilds-')+kind+end)!,g=base.clone(),season=new T.InstancedBufferAttribute(new Float32Array(3*capacity),3).setUsage(T.DynamicDrawUsage)
  g.setAttribute('season',season)
  const m=new T.InstancedMesh(g,mats[page],capacity);dissolve(m,mats[page]);m.count=0;m.name='Undergrowth · '+kind+end;m.frustumCulled=false;m.receiveShadow=true;/* On Performance a frond is thinner than its own shadow would be, so herbs cast none there. */m.userData.ring=ring.value;m.castShadow=!low&&k<2&&kind!=='leaves'&&kind!=='petals';m.customDepthMaterial=cast[page]
  if(m.castShadow)thinShadow(m,k?.40:.32,base)
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);sc.add(m);return {m,season}
 }))
 return {levels,ring:ring.value,step:(tick:number)=>{breeze(air,tick/120)}}
}
