// What a hand meets in the yard: headcollar, door and bars, manger, bucket,
// brushes, hoof pick and the gloved hand. Modelled in tools/assets/yard. The
// colour of each vertex carries the way to the nearest edge, a tone of its
// own, the open sky and the wear, as on the saddlery.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {dress,sewn} from '../../tack'
import {hides} from '../../keeper'
import {weave} from '../../cloth'
import {V} from '../../mesh'

export type Thing='collar'|'door'|'front'|'room'|'manger'|'bucket'|'dandy'|'body'|'pick'|'hand'|'gate'|'snap'|'hay'|'wisp'|'oats'|'pellets'|'scoop'|'palm'|'bench'|'carrot'|'apple'|'over'|'peppermint'
type Stuff='wood'|'iron'|'leather'|'brass'|'bristle'|'beech'|'zinc'|'straw'|'glove'|'hay'|'grain'|'pellet'|'carrot'|'apple'|'mint'
const parts=new Map<Thing,Map<Stuff,T.BufferGeometry>>(),maps=new Map<string,T.Texture>()
let pending:Promise<void>|undefined
async function picture(name:string,colour:boolean){
 const img=new Image();img.src='./stable/'+name+'.webp';await img.decode()
 const t=new T.Texture(img);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.needsUpdate=true;if(colour)t.colorSpace=T.SRGBColorSpace
 maps.set(name,t)
}
export function loadThings(){
 const read=(name:string)=>new GLTFLoader().loadAsync('./stable/'+name+'.glb').then(({scene})=>scene)
 return pending??=Promise.all([
  // The hands come second, in place of the ones in the first file.
  Promise.all([read('yard'),read('hands')]).then(all=>{for(const scene of all)scene.traverse(o=>{
   if(!(o instanceof T.Mesh))return
   const {group,part}=o.geometry.userData as {group:Thing,part:Stuff}
   if(!parts.has(group))parts.set(group,new Map())
   parts.get(group)!.set(part,o.geometry)
  })}),picture('boards',true),picture('boards-n',false),picture('straw',true),picture('straw-n',false)
 ]).then(()=>{})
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
function garden(kind:'carrot'|'apple'){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:kind==='carrot'?.55:.34,clearcoat:kind==='carrot'?0:.3,clearcoatRoughness:.3})
 return placed(dress(m,'x',{},'',kind==='carrot'?`
  float r_=nn_(vec3(on_.x*620.,1.,1.)),e_=nn_(on_*140.);diffuseColor.rgb=vec3(.62,.185,.022)*(.72+.35*e_)*(1.-.45*smoothstep(.72,.86,r_));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.12,.06),smoothstep(.066,.076,abs(on_.x))*.7+.18*smoothstep(.55,.8,e_));
 `:`
  float s_=nn_(vec3(atan(on_.x,on_.z)*9.,on_.y*30.,2.)),e_=nn_(on_*38.),d_=nn_(on_*520.);diffuseColor.rgb=mix(vec3(.42,.36,.07),vec3(.40,.030,.022),smoothstep(.28,.62,.55*s_+.55*e_))*(.8+.3*s_)+vec3(.12)*smoothstep(.80,.92,d_);
 `,'',''),kind)
}
// A work glove of deerskin, pale where it is new and dark where it grips. The
// texture coordinate is the place on the flat hand in metres, the wrist at
// nought and the fingers along x. Colour: away from the seam at the side of a
// finger, creases at the joints, sky, back or palm.
function glove(){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.74,sheen:.45,sheenRoughness:.5,sheenColor:new T.Color(.20,.145,.085)})
 return placed(dress(m,'x',{tile:{value:weave('leather')}},'uniform sampler2D tile;vec3 tl_;float line_,wide_;',`
  tl_=texture2D(tile,at*9.).rgb;float w_=nn_(on_*38.),k_=nn_(on_*vec3(210.)),back_=smoothstep(.35,.65,trim.a),fine_=1.-smoothstep(.0006,.0022,length(fwidth(at)));wide_=fine_;
  // Seams along the sides of the fingers and round the thumb, three ribs on
  // the back, a bound hem behind the wrist.
  float sew_=smoothstep(.24,.02,trim.r)*smoothstep(.050,.075,at.x),y_=at.y-.006-.10*(at.x-.05),q_=(y_-.0195*clamp(floor(y_/.0195+.5),-1.,1.))/.0012,rib_=back_*smoothstep(.004,.014,at.x)*smoothstep(.078,.066,at.x)*step(.4,trim.r)*exp(-q_*q_);
  float hem_=smoothstep(-.0355,-.0365,at.x),hole_=smoothstep(.8,.2,abs(abs(q_)-1.6))*step(.45,fract(at.x*330.))*back_*smoothstep(.004,.014,at.x)*smoothstep(.078,.066,at.x);
  // Folds run across the joints, on the palm side deeper than on the back.
  float c_=trim.g*(1.25-.5*back_),fold_=sin(at.x*1500.+3.*k_+9.*w_),puck_=exp(-pow((at.x+.014)/.011,2.));line_=c_*fold_*.55+puck_*sin(at.y*560.+4.*w_)*.7+rib_*q_*1.2+hem_*sin(at.x*2600.)*.25;
  vec3 hide_=mix(vec3(.335,.180,.072),vec3(.47,.285,.130),.55*w_+.45*k_);
  // Grease and leather soap in the palm and on the tips.
  float grip_=(1.-back_)*(.45+.55*w_)+.55*smoothstep(.150,.172,at.x);hide_=mix(hide_,vec3(.165,.085,.036)*(.75+.5*k_),clamp(grip_,0.,1.)*.62);
  hide_*=(.80+.55*(tl_.b-.5)*fine_+.22*k_)*(1.-.34*c_*(.5-.5*fold_)*fine_)*(1.-.16*c_)*(1.-.50*sew_)*(1.+.22*rib_);
  hide_=mix(hide_,vec3(.56,.45,.30),hole_*.55*fine_);hide_=mix(hide_,vec3(.115,.062,.030)*(.7+.6*k_),hem_*.85);
  diffuseColor.rgb=hide_*mix(.42,1.,smoothstep(.05,.75,trim.b));
 `,'roughnessFactor+=.2*(tl_.b-.5)-.20*(1.-back_)*w_;','normal=bend(normal,-vViewPosition,at,(tl_.xy*2.-1.)*.9*wide_+vec2(line_,rib_*0.)*wide_);'),'glove')
}
// Pressed sugar: chalky, a little light goes into it, dust on the rim.
function mint(){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.55,sheen:.3,sheenRoughness:.6,sheenColor:new T.Color(.5,.5,.5)})
 return placed(dress(m,'x',{},'',`
  float a_=nn_(on_*900.),b_=nn_(on_*260.);diffuseColor.rgb=vec3(.83,.845,.82)*(.86+.10*a_+.08*b_)*mix(.62,1.,trim.b);
 `,'','normal=bend(normal,-vViewPosition,on_.xz,vec2(a_-.5,b_-.5)*.25);'),'mint')
}
const tone=(a:readonly number[])=>new T.Color().setRGB(a[0],a[1],a[2])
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
  case 'glove':return kept('glove',glove)
  case 'mint':return kept('mint',mint)
  default:return kept('leather-'+leather,()=>sewn(tone(h.tone),tone(h.seam),.44,11))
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
   if(done.has(m)||!(m instanceof T.MeshStandardMaterial||m instanceof T.MeshLambertMaterial))continue
   done.add(m);const inner=m.onBeforeCompile.bind(m),key=m.customProgramCacheKey.bind(m)
   m.onBeforeCompile=(s,r)=>{
    inner(s,r);s.uniforms.indoors_=plane;s.uniforms.beside_=beside
    s.vertexShader='varying float inside_;uniform vec4 indoors_,beside_;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vec3 in_=(modelMatrix*vec4(transformed,1.)).xyz;inside_=min(dot(in_,indoors_.xyz)-indoors_.w,(2.35-abs(dot(in_,beside_.xyz)-beside_.w))*4.);')
    s.fragmentShader='varying float inside_;\n'+s.fragmentShader.replace('vec3 totalDiffuse =',`{float dim_=mix(1.,.085,smoothstep(-.05,1.25,inside_)),lamp_=mix(1.,.12,smoothstep(.35,1.8,inside_));reflectedLight.indirectDiffuse*=dim_;reflectedLight.indirectSpecular*=dim_*dim_;reflectedLight.directDiffuse*=lamp_;reflectedLight.directSpecular*=lamp_;}
     vec3 totalDiffuse =`)
   }
   m.customProgramCacheKey=()=>key()+'-indoors'
  }
 })
}
