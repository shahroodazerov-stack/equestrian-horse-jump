// What a hand meets in the yard: headcollar, door and bars, manger, bucket,
// brushes and hoof pick. Modelled in tools/assets/yard. The
// colour of each vertex carries the way to the nearest edge, a tone of its
// own, the open sky and the wear, as on the saddlery.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {dress,sewn} from '../../tack'
import {hides} from '../../keeper'
import {V} from '../../mesh'
import {appleShape,carrotShape} from './pocket'
import {drawable} from '../../view/drawable'

export type Thing='collar'|'door'|'front'|'room'|'manger'|'bucket'|'dandy'|'body'|'pick'|'gate'|'snap'|'hay'|'wisp'|'oats'|'pellets'|'scoop'|'bench'|'carrot'|'apple'|'peppermint'
type Stuff='wood'|'iron'|'leather'|'brass'|'bristle'|'beech'|'zinc'|'straw'|'hay'|'grain'|'pellet'|'carrot'|'apple'|'mint'
const parts=new Map<Thing,Map<Stuff,T.BufferGeometry>>(),maps=new Map<string,T.Texture>()
let pending:Promise<void>|undefined
async function picture(name:string,colour:boolean){
 const img=new Image();img.src='./stable/'+name+'.webp';await drawable(img)
 const t=new T.Texture(img);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.needsUpdate=true;if(colour)t.colorSpace=T.SRGBColorSpace
 maps.set(name,t)
}
export function loadThings(){
 const read=(name:string)=>new GLTFLoader().loadAsync('./stable/'+name+'.glb').then(({scene})=>scene)
 return pending??=Promise.all([
  Promise.all([read('yard'),read('mint')]).then(all=>{for(const scene of all)scene.traverse(o=>{
   if(!(o instanceof T.Mesh))return
   // The first file still holds two gloves. The hand of your own is in web/people.
   const {group,part}=o.geometry.userData as {group:Thing,part:Stuff|'glove'};if(part==='glove')return
   if(!parts.has(group))parts.set(group,new Map())
   parts.get(group)!.set(part,o.geometry)
  })}),picture('boards',true),picture('boards-n',false),picture('straw',true),picture('straw-n',false)
 ]).then(()=>{
  // The two in the file were made to be seen from the door and not from the hand.
  parts.set('carrot',new Map([['carrot',carrotShape()]]));parts.set('apple',new Map([['apple',appleShape()]]))
 })
}
const noise=`
 float hh_(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
 float nn_(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(hh_(i),hh_(i+vec3(1,0,0)),f.x),mix(hh_(i+vec3(0,1,0)),hh_(i+vec3(1,1,0)),f.x),f.y),
   mix(mix(hh_(i+vec3(0,0,1)),hh_(i+vec3(1,0,1)),f.x),mix(hh_(i+vec3(0,1,1)),hh_(i+vec3(1,1,1)),f.x),f.y),f.z);}
`
// Every material here also knows where it lies on the thing itself.
function placed(m:T.MeshStandardMaterial,key:string){
 const inner=m.onBeforeCompile.bind(m)
 m.onBeforeCompile=(s,r)=>{
  inner(s,r)
  s.vertexShader='varying vec3 on_;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n on_=position;')
  s.fragmentShader='varying vec3 on_;\n'+noise+s.fragmentShader
 }
 m.customProgramCacheKey=()=>'yard-'+key;m.name=key
 return m
}
const oneOf=new Map<string,T.Material>()
const kept=<M extends T.Material>(key:string,make:()=>M):M=>{let m=oneOf.get(key) as M|undefined;if(!m){m=make();oneOf.set(key,m)}return m}
const texture=(name:string)=>({value:maps.get(name)!})
// The photographed boards and straw, for whoever builds something out of them.
export const scanned=(name:'boards'|'boards-n'|'straw'|'straw-n')=>maps.get(name)!
function boards(){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.8})
 return placed(dress(m,'x',{scan:texture('boards'),scanN:texture('boards-n')},'uniform sampler2D scan,scanN;vec3 sn_;float fresh_,grease_;',`
  vec3 sc_=texture2D(scan,at).rgb;sn_=texture2D(scanN,at).rgb;float edge=trim.r*.1,wide=nn_(on_*vec3(3.1,1.7,3.1)),fine=nn_(on_*vec3(61.,9.,61.));
  vec3 tone=mix(vec3(dot(sc_,vec3(.3,.6,.1))),sc_,.70)*(.52+.34*trim.g);
  // Edges lose their dirt first and show the wood. Hands, necks and rugs
  // polish what they pass every day until it is dark and shines.
  fresh_=smoothstep(.010,.0,edge+.006*(fine-.4))*(.25+.75*trim.a);
  grease_=trim.a*smoothstep(.3,.75,wide*.55+trim.a*.45);
  tone=mix(tone,vec3(.36,.225,.118)*(.6+.8*fine),fresh_*.62);
  tone=mix(tone,tone*vec3(.62,.55,.48),grease_*.55);
  // Splashes and dust at the foot of everything.
  float foot=smoothstep(.55,.0,on_.y+.25*(wide-.5));tone=mix(tone,vec3(.155,.128,.098)*(.7+.6*fine),foot*.55);
  diffuseColor.rgb=tone;
 `,'roughnessFactor=mix(.52+.45*sn_.b,.42,grease_*.7);','normal=bend(normal,-vViewPosition,at,(sn_.xy*2.-1.)*1.5);'),'wood')
}
function iron(){
 // Painted black long ago. Bare and bright where a hand or a bolt runs.
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.5,metalness:0})
 return placed(dress(m,'x',{},'float bare_,rust_;',`
  float a_=nn_(on_*vec3(41.)),b_=nn_(on_*vec3(170.)),c_=nn_(on_*vec3(9.));
  bare_=smoothstep(.93,1.12,trim.a*.72+.16*a_+.22*c_+.06*b_)*trim.a*.85;rust_=smoothstep(.62,.80,.5*c_+.35*a_+.22*b_)*(1.-bare_);
  diffuseColor.rgb=mix(mix(vec3(.018,.018,.019),vec3(.115,.046,.020)*(.6+.8*b_),rust_*.75),vec3(.40,.385,.365)*(.75+.4*a_),bare_);
 `,'roughnessFactor=mix(mix(.44+.16*a_,.88,rust_),.26+.22*b_,bare_);metalnessBare_=bare_;',`normal=bend(normal,-vViewPosition,on_.xy+on_.yz,vec2(a_-.5,b_-.5)*.28);`),'iron')
}
function metal(kind:'brass'|'zinc'){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:kind==='brass'?.24:.42,metalness:1})
 return placed(dress(m,'x',{},'',kind==='brass'?`
  float a_=nn_(on_*330.),c_=nn_(on_*90.);diffuseColor.rgb=mix(vec3(.62,.40,.145),vec3(.24,.135,.055),smoothstep(.45,.8,c_)*.55*(1.-trim.b*.4))*(.9+.2*a_);
 `:`
  float a_=nn_(on_*vec3(120.,60.,120.)),c_=nn_(on_*vec3(23.));diffuseColor.rgb=vec3(.33,.34,.35)*(.55+.6*c_)*(.85+.3*a_);
 `,kind==='brass'?'roughnessFactor+=.16*a_*c_;':'roughnessFactor+=.22*(c_-.4)+.1*a_;',kind==='brass'?'':'normal=bend(normal,-vViewPosition,at,vec2(c_-.5,a_-.5)*.12);'),kind)
}
function beech(){
 // Lacquered beech with the small flecks that name it, worn dull by the hand.
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.46,clearcoat:.35,clearcoatRoughness:.28})
 return placed(dress(m,'x',{},'',`
  float l_=nn_(on_*vec3(14.,60.,210.)),f_=smoothstep(.72,.80,nn_(on_*vec3(420.,300.,1500.))),w_=nn_(on_*31.);
  diffuseColor.rgb=mix(vec3(.300,.150,.062),vec3(.185,.080,.030),l_*.75)*(1.-.35*f_)*(.82+.3*w_);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.25,.13),smoothstep(.010,.0,trim.r*.1)*.35);
 `,'roughnessFactor+=.18*(w_-.4);','normal=bend(normal,-vViewPosition,on_.xz,vec2(0.,l_-.5)*.05);'),'beech')
}
function bristle(){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.5,side:T.DoubleSide})
 return placed(dress(m,'x',{},'',`
  diffuseColor.rgb=mix(vec3(.43,.285,.140),vec3(.80,.62,.375),clamp(trim.r*.75+.45*(trim.g-.4),0.,1.))*trim.a*1.2;
 `,'',''),'bristle')
}
function straw(){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.72})
 return placed(dress(m,'x',{scan:texture('straw'),scanN:texture('straw-n')},'uniform sampler2D scan,scanN;vec3 sn_;',`
  sn_=texture2D(scanN,at/1.2).rgb;float w_=nn_(on_*vec3(2.1,1.,2.1));
  diffuseColor.rgb=texture2D(scan,at/1.2).rgb*mix(vec3(.78,.66,.50),vec3(1.18,1.12,1.0),w_)*.95;
 `,'','normal=bend(normal,-vViewPosition,at,(sn_.xy*2.-1.)*1.3);'),'straw')
}
// Meadow hay, still green in the middle of the bale. Stalks are straw, blades
// are not, and light comes through both.
function hay(){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.62,side:T.DoubleSide})
 return placed(dress(m,'x',{},'',`
  float a_=trim.g,s_=trim.a;vec3 dry=vec3(.46,.355,.165),green=vec3(.205,.235,.075),old=vec3(.27,.185,.085);
  diffuseColor.rgb=mix(mix(green,dry,smoothstep(.25,.75,a_)),old,step(.86,s_)*.8)*(.72+.5*trim.r)*mix(.25,1.12,trim.b);
 `,'',''),'hay')
}
function grain(kind:'grain'|'pellet'){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:kind==='grain'?.48:.66})
 return placed(dress(m,'x',{},'',kind==='grain'?`
  diffuseColor.rgb=mix(vec3(.50,.345,.150),vec3(.66,.51,.275),trim.g)*(.70+.30*trim.r)*mix(.22,1.1,trim.b);
 `:`
  float k_=nn_(on_*900.);diffuseColor.rgb=mix(vec3(.115,.085,.040),vec3(.205,.160,.080),trim.g*.7+.3*k_)*mix(.25,1.1,trim.b);
 `,'',''),kind)
}
// How wet the thing from the pocket is. His lips have been on it.
export const licked={value:0}
// A height in metres, given to the light. The slope is taken from the picture itself.
const raised=`vec3 raised_(vec3 n,vec3 p,float h){vec3 dx=dFdx(p),dy=dFdy(p),r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(det)*n-g);}`
function garden(kind:'carrot'|'apple'){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:kind==='carrot'?.58:.36,clearcoat:.25,clearcoatRoughness:.3})
 return placed(dress(m,'x',{licked},'uniform float licked;float rise_,rough_,film_;'+raised,kind==='carrot'?`
  // Rings that go part of the way round, each with a dark crease and a pale lip, and soil that stayed in them.
  float a_=atan(on_.z,on_.y),e_=nn_(on_*140.),f_=nn_(on_*620.),near_=1.-smoothstep(.0003,.0012,length(fwidth(on_)));vec2 c_=vec2(cos(a_),sin(a_));
  float ring_=0.;for(int k=0;k<2;k++){float n_=k==0?330.:610.,x_=on_.x*n_+1.6*nn_(vec3(c_*1.3,on_.x*60.)+float(k)*7.),i_=floor(x_),g_=fract(x_)-.5,has_=smoothstep(.52,.70,nn_(vec3(c_*2.1,i_*3.7+float(k)*31.)));ring_+=has_*exp(-g_*g_*(k==0?70.:40.))*(k==0?1.:.55);}
  ring_=min(ring_,1.2);float core_=smoothstep(.0455,.0565,on_.x)*smoothstep(.0125,.0070,length(on_.yz)),end_=smoothstep(-.0555,-.0578,on_.x);
  vec3 skin_=mix(vec3(.66,.170,.014),vec3(.74,.265,.040),smoothstep(.25,.8,e_))*(.80+.28*f_);skin_=mix(skin_,vec3(.44,.105,.012),ring_*.42);
  float soil_=smoothstep(.66,.86,.80*e_+.20*f_+.26*smoothstep(.035,.058,on_.x))*(1.-.5*licked);skin_=mix(skin_,vec3(.105,.066,.036),soil_*.40);
  skin_=mix(skin_,mix(vec3(.155,.150,.040),vec3(.10,.062,.030),e_),core_*.85);skin_=mix(skin_,vec3(.78,.42,.12)*(.8+.3*f_),end_);
  vec3 leaf_=mix(vec3(.150,.215,.045),vec3(.30,.27,.10),f_)*(.55+.45*smoothstep(.057,.062,on_.x));
  diffuseColor.rgb=mix(skin_,leaf_,step(.5,trim.g))*mix(1.,.80,licked);
  film_=licked*smoothstep(.30,.62,nn_(on_*95.)+.25*licked);rise_=(-.00016*ring_+.00005*f_*near_+.00006*soil_)*mix(1.,.55,film_);rough_=mix(.60+.18*soil_-.10*ring_,.20,film_);
 `:`
  float a_=atan(on_.z,on_.y),e_=nn_(on_*42.),f_=nn_(on_*520.);vec2 c_=vec2(cos(a_),sin(a_));
  // Red where the sun was, in fine strokes from stalk to flower, green gold in the shade, and pale dots all over.
  float sun_=smoothstep(-1.1,.5,c_.x+.9*(e_-.5)*2.),lines_=nn_(vec3(c_*15.,on_.x*22.)),fine_=nn_(vec3(c_*46.,on_.x*30.)),red_=clamp(sun_*.95+.12+.75*(lines_-.5)+.60*(fine_-.5),0.,1.);
  vec3 skin_=mix(vec3(.33,.265,.085),vec3(.185,.024,.018),smoothstep(.10,.62,red_))*(.70+.42*lines_)*(.86+.28*fine_);
  vec3 g_=on_*400.;vec3 i_=floor(g_),o_=vec3(hh_(i_),hh_(i_+7.1),hh_(i_+13.7))-.5;float dot_=smoothstep(.20,.06,length(fract(g_)-.5-o_*.5))*step(.62,hh_(i_+3.3));skin_=mix(skin_,vec3(.40,.30,.17),dot_*.42);
  float rust_=smoothstep(.0085,.0035,length(on_.yz))*step(0.,on_.x);skin_=mix(skin_,mix(vec3(.34,.30,.07),vec3(.20,.12,.045),f_),rust_*.8);
  float eye_=smoothstep(.0050,.0020,length(on_.yz))*step(on_.x,0.);skin_=mix(skin_,vec3(.060,.040,.022),eye_);
  diffuseColor.rgb=mix(skin_,vec3(.115,.070,.032)*(.6+.8*f_),step(.5,trim.g));
  film_=licked*smoothstep(.30,.60,nn_(on_*90.)+.25*licked);rise_=.00012*lines_+.00005*fine_+.00002*dot_;rough_=mix(.42+.14*e_+.35*max(rust_,step(.5,trim.g)),.16,film_);
 `,'roughnessFactor=rough_;','normal=raised_(normal,-vViewPosition,rise_);'),kind)
}
// Pressed sugar: chalky, a little light goes into it, dust on the rim.
function mint(){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.55,sheen:.3,sheenRoughness:.6,sheenColor:new T.Color(.5,.5,.5)})
 return placed(dress(m,'x',{},'',`
  float a_=nn_(on_*900.),b_=nn_(on_*260.);diffuseColor.rgb=vec3(.83,.845,.82)*(.86+.10*a_+.08*b_)*mix(.62,1.,trim.b);
 `,'','normal=bend(normal,-vViewPosition,on_.xz,vec2(a_-.5,b_-.5)*.25);'),'mint')
}
const tone=(a:readonly number[])=>new T.Color().setRGB(a[0],a[1],a[2])
// Leather that is wiped with oil after work. The open door stands beside him, and a strap that is turned to
// it was as white as paint from end to end. Oil lies in the leather and not on it: what is wide of the
// light goes in and comes back brown, and only the ridge of the strap keeps a narrow, soft line of it.
function oiled(m:T.MeshPhysicalMaterial){
 const before=m.onBeforeCompile.bind(m),key=m.customProgramCacheKey.bind(m)
 m.onBeforeCompile=(s,r)=>{before(s,r);s.fragmentShader=s.fragmentShader.replace('vec3 totalDiffuse =',`{
   vec3 own_=diffuseColor.rgb/max(.004,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))),lum_=vec3(.3,.6,.1);
   float a_=dot(reflectedLight.directSpecular,lum_)/.30,b_=dot(reflectedLight.indirectSpecular,lum_)/.075;
   reflectedLight.directSpecular*=mix(vec3(1.),own_,.55)*a_*a_/(1.+a_*a_)*.42/max(a_,.05);
   reflectedLight.indirectSpecular*=mix(vec3(1.),own_,.35)/(1.+b_);
   // Oil makes leather deep. Beside a black horse the lens is open, and there it was as orange as a new football.
   vec3 deep_=mix(vec3(1.),vec3(.88,1.,1.22),.8)*(.58+.10*smoothstep(.02,.20,dot(diffuseColor.rgb,lum_)));reflectedLight.directDiffuse*=deep_;reflectedLight.indirectDiffuse*=deep_;
  }
  vec3 totalDiffuse =`)}
 m.customProgramCacheKey=()=>key()+'-oiled';return m
}
function stuff(kind:Stuff,leather:string):T.Material{
 const h=hides[leather]??hides.london
 switch(kind){
  case 'wood':return kept('wood',boards)
  case 'iron':return kept('iron',()=>{const m=iron();const inner=m.onBeforeCompile.bind(m);m.onBeforeCompile=(s,r)=>{inner(s,r);s.fragmentShader='float metalnessBare_=0.;\n'+s.fragmentShader.replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n metalnessFactor=metalnessBare_;')};return m})
  case 'brass':return kept('brass',()=>metal('brass'))
  case 'zinc':return kept('zinc',()=>metal('zinc'))
  case 'beech':return kept('beech',beech)
  case 'bristle':return kept('bristle',bristle)
  case 'straw':return kept('straw',straw)
  case 'hay':return kept('hay',hay)
  case 'grain':return kept('grain',()=>grain('grain'))
  case 'pellet':return kept('pellet',()=>grain('pellet'))
  case 'carrot':case 'apple':return kept(kind,()=>garden(kind))
  case 'mint':return kept('mint',mint)
  default:return kept('leather-'+leather,()=>oiled(sewn(tone(h.tone),tone(h.seam),.44,11)))
 }
}
export function thing(name:Thing,leather='london'){
 const g=new T.Group(),own=parts.get(name);g.name=name
 if(!own)throw Error('No model of '+name)
 for(const [part,geometry] of own){const m=new T.Mesh(geometry,stuff(part,leather));m.name=name+'-'+part;m.castShadow=m.receiveShadow=true;g.add(m)}
 return g
}
// Something made on the spot out of the stuff of the yard. It has no edges
// worked out, so all of it counts as the middle of a board.
export function made(geometry:T.BufferGeometry,kind:'beech'|'iron'|'wood',worn=.2){
 const n=geometry.attributes.position.count,c=new Float32Array(4*n);for(let i=0;i<n;i++)c.set([.35,.45,1,worn],4*i)
 geometry.setAttribute('color',new T.BufferAttribute(c,4));const m=new T.Mesh(geometry,stuff(kind,'london'));m.castShadow=m.receiveShadow=true;return m
}
// The graphics card can have its room back when the yard is left. Everything
// stays in memory and is there at once the next time.
export function restThings(){
 for(const m of maps.values())m.dispose()
 for(const m of oneOf.values())m.dispose()
 for(const own of parts.values())for(const g of own.values())g.dispose()
}
// Where the rope hangs on the headcollar, in the frame of the head.
export const chin=V(1.145,1.545,0)

// Little sky reaches the inside of a box. Whatever stands in it, coat, mane and
// tail, gives up its light by how far it stands behind the door.
// One box is enough for one barn, so all share the plane of its door. Far away
// it is out of doors for everything.
export const doorway={value:new T.Vector4(0,0,0,99)},doorside={value:new T.Vector4(1,0,0,0)}
const done=new WeakSet<T.Material>()
export function indoors(root:T.Object3D,plane=doorway,beside=doorside){
 root.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  for(const m of [o.material].flat() as T.Material[]){
   // A copy of a stuff that has been indoors knows it already.
   if(done.has(m)||m.userData.indoors||!(m instanceof T.MeshStandardMaterial||m instanceof T.MeshLambertMaterial))continue
   done.add(m);m.userData.indoors=true;const inner=m.onBeforeCompile.bind(m),key=m.customProgramCacheKey.bind(m)
   m.onBeforeCompile=(s,r)=>{
    inner(s,r);s.uniforms.indoors_=plane;s.uniforms.beside_=beside
    // A copy that calls the stuff it was made from has it from there, and twice the same word is no shader at all.
    if(s.vertexShader.includes('varying float inside_;'))return
    s.vertexShader='varying float inside_;uniform vec4 indoors_,beside_;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vec3 in_=(modelMatrix*vec4(transformed,1.)).xyz;inside_=min(dot(in_,indoors_.xyz)-indoors_.w,(2.35-abs(dot(in_,beside_.xyz)-beside_.w))*4.);')
    s.fragmentShader='varying float inside_;\n'+s.fragmentShader.replace('vec3 totalDiffuse =',`{float dim_=mix(1.,.085,smoothstep(-.05,1.25,inside_)),lamp_=mix(1.,.12,smoothstep(.35,1.8,inside_));reflectedLight.indirectDiffuse*=dim_;reflectedLight.indirectSpecular*=dim_*dim_;reflectedLight.directDiffuse*=lamp_;reflectedLight.directSpecular*=lamp_;}
     vec3 totalDiffuse =`)
   }
   m.customProgramCacheKey=()=>key()+'-indoors'
  }
 })
}
