// The riders. Bodies, clothes and joint weights are made in
// tools/assets/people. Every bone is placed from the contact points that
// the ride solves: seat, hands, irons and helmet.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {withLite} from './lite'
import {canvasTexture} from './mesh'
import {weave} from './cloth'
import {hairMaterial} from './hair'
import {dress} from './tack'
import {flag} from './flags'
import type {Rider} from '../content/wardrobe'

type P3=[number,number,number]

// Skin from fair to deep. Each photographed face already has a tone of its
// own, so a choice is applied as the ratio between the two.
const flesh:P3[]=[[.70,.49,.40],[.62,.41,.31],[.53,.325,.225],[.42,.240,.155],[.30,.160,.098],[.190,.098,.060],[.105,.056,.037]],native=[2,5,1]
export const hairs:Record<string,[number,number]>={black:[0x0d0a09,0x181210],dark:[0x1b110c,0x33211a],brown:[0x2b1c14,0x4b3325],chestnut:[0x402a1e,0x6b4a34],auburn:[0x52291a,0x854a30],blonde:[0x7f6648,0xcdb189],ash:[0x6d5a44,0xa08a6c],grey:[0x5f5c59,0x97938e],white:[0xa9a49c,0xd8d3ca]}

export type Build={fold:number,nod:number,pitch:number,hip:number,thigh:number,shin:number,upper:number,fore:number,globe:number,face:P3,neck:P3,skull:P3}&Record<`${'shoulder'|'elbow'|'wrist'|'hip_'|'knee'|'ankle'|'grip'|'eye'|'eye_'}${'L'|'R'}`,P3>
type Asset={fit:Build,bones:string[],parts:Map<string,{geometry:T.BufferGeometry,base:number}>,skin:T.Texture,lash:T.Texture}
const people=['elena','marcus','marta'] as const,assets:(Asset|undefined)[]=[]
const waiting:(Promise<void>|undefined)[]=[]
async function picture(url:string,colour:boolean){
 const img=new Image();img.src=url;await img.decode()
 const t=new T.Texture(img);t.anisotropy=8;t.needsUpdate=true
 if(colour)t.colorSpace=T.SRGBColorSpace
 return t
}
export function loadRider(which:number){
 return waiting[which]??=Promise.all([
  new GLTFLoader().loadAsync(`./rider/${people[which]}.glb`).then(withLite),picture(`./rider/${people[which]}.webp`,true),picture(`./rider/${people[which]}-lash.webp`,false)
 ]).then(([gltf,skin,lash])=>{
  const parts=new Map<string,{geometry:T.BufferGeometry,base:number}>()
  gltf.scene.traverse(o=>{if(o instanceof T.Mesh)parts.set(o.geometry.userData.part,{geometry:o.geometry,base:o.geometry.userData.base})})
  const {fit,bones}=(gltf.parser.json as {extras:{fit:Build,bones:string[]}}).extras
  assets[which]={fit,bones,parts,skin,lash}
 })
}
export const loadRiders=()=>Promise.all([0,1,2].map(loadRider)).then(()=>{})

const bumpOf=`
 vec3 relief(vec3 N,vec3 P,float h){
  vec3 q0=dFdx(P),q1=dFdy(P),r1=cross(q1,N),r2=cross(N,q0);float det=dot(q0,r1)*(gl_FrontFacing?1.:-1.);
  vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);vec3 v=abs(det)*N-g;return dot(v,v)>1e-26?normalize(v):N;
 }
 float hh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
 float nn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),
   mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
`
// Give a material the position on the standing body, where seams are drawn.
function onBody(m:T.MeshStandardMaterial){
 const inner=m.onBeforeCompile.bind(m)
 m.onBeforeCompile=(shader,r)=>{
  inner(shader,r)
  shader.vertexShader='attribute vec3 _rest;varying vec3 body;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n body=_rest*2.;')
  shader.fragmentShader='varying vec3 body;\n'+bumpOf+shader.fragmentShader
 }
 return m
}
function complexion(map:T.Texture,which:number,shirt:T.Color,skin:number){
 const m=new T.MeshPhysicalMaterial({map,roughness:.46,ior:1.4,sheen:.12,sheenRoughness:.5,sheenColor:new T.Color(.55,.45,.40)})
 const dark=which===1,own=[new T.Color(.93,.83,.76),new T.Color(1.12,1.02,.98),new T.Color(.88,.86,.84)][which],from=flesh[native[which]],to=flesh[skin]??from
 own.setRGB(own.r*to[0]/from[0],own.g*to[1]/from[1],own.b*to[2]/from[2])
 const depth=T.MathUtils.clamp((.53-to[0])/.34,0,1)
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{tint:{value:own},bleed:{value:new T.Vector3(.31,.12,.07).lerp(new T.Vector3(.24,.10,.06),depth)},shirt:{value:shirt}})
  shader.vertexShader='attribute vec3 _rest;attribute vec4 color;varying vec3 body;varying float open_,under_;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n body=_rest*2.;open_=color.b;under_=color.r;')
  shader.fragmentShader='varying vec3 body;varying float open_,under_;uniform vec3 tint,bleed,shirt;\n'+bumpOf+shader.fragmentShader
   .replace('#include <map_fragment>',`#include <map_fragment>
    vec3 mm=body*1000.;float blotch=nn(mm*.055)*.6+nn(mm*.19)*.4,mottle=nn(mm*.42)*.55+nn(mm*.95)*.45-.5,mole=smoothstep(.86,.93,nn(mm*.21+7.))*smoothstep(.35,.75,nn(mm*.7));
    // Blood lies nearer the surface over the nose, cheeks and ears.
    float az=abs(mm.z),warm=exp(-dot(vec2(az-34.,mm.y+34.)/vec2(19.,17.),vec2(az-34.,mm.y+34.)/vec2(19.,17.)))+.8*exp(-dot(vec2(az,mm.y+38.)/vec2(12.,12.),vec2(az,mm.y+38.)/vec2(12.,12.)))+smoothstep(66.,76.,az)*.8;
    diffuseColor.rgb*=tint*(.90+.20*blotch)*mix(vec3(1.),vec3(1.10,.88,.86),clamp(warm,0.,1.)*${dark?'.35':'.55'});
    float pore=smoothstep(.62,.30,nn(mm*vec3(2.1,2.1,2.1)))*exp(-max(length(fwidth(mm))*3.,0.));
    diffuseColor.rgb*=1.-.10*pore;
    // Uneven colour a few millimetres across, and the odd freckle.
    diffuseColor.rgb*=1.+mottle*vec3(.10,.20,.20)-mole*vec3(.10,.20,.26)*${which===2?'.4':'1.'};
    if(under_>.5)diffuseColor.rgb=shirt;`)
   .replace('#include <roughnessmap_fragment>',`float roughnessFactor=roughness;
    float shine=exp(-dot(vec2(az*.8,mm.y+20.)/vec2(16.,34.),vec2(az*.8,mm.y+20.)/vec2(16.,34.)))+.7*smoothstep(18.,34.,mm.y);
    roughnessFactor+=-.09*shine+.10*(blotch-.5)+.10*pore;`)
   .replace('#include <normal_fragment_maps>',`
    float px=length(fwidth(mm));
    float h_=(-pore*.055+.050*nn(mm*.9)*exp(-px*1.4)+.16*nn(mm*.24)*exp(-px*.5));
    normal=relief(normal,-vViewPosition,h_*.001);`)
   .replace('#include <lights_fragment_begin>',`
    #undef RE_Direct
    #define RE_Direct RE_Flesh
    #include <lights_fragment_begin>
    #undef RE_Direct
    #define RE_Direct RE_Direct_Physical`)
   .replace('#include <lights_physical_pars_fragment>',`#include <lights_physical_pars_fragment>
    // Light wraps past the terminator, reddest first, and glows through the ears.
    void RE_Flesh(const in IncidentLight light,const in vec3 P,const in vec3 N,const in vec3 view,const in vec3 coatN,const in PhysicalMaterial flesh,inout ReflectedLight sum){
     RE_Direct_Physical(light,P,N,view,coatN,flesh,sum);
     float d=dot(N,light.direction);vec3 wrap=max(vec3(0.),(vec3(d)+bleed)/((1.+bleed)*(1.+bleed)));
     sum.directDiffuse+=light.color*step(under_,.5)*max(vec3(0.),wrap-max(0.,d))*flesh.diffuseColor*.31831*smoothstep(.15,.7,open_);
     float ear=smoothstep(68.,78.,abs(body.z)*1000.)*smoothstep(-.10,-.07,body.y)*pow(max(0.,dot(view,-light.direction)),2.5);
     sum.directDiffuse+=light.color*ear*vec3(.10,.018,.008);
    }`)
   .replace('#include <aomap_fragment>',`
    vec3 bounce=mix(vec3(open_),vec3(1.),.35*vec3(.8,.35,.25));reflectedLight.indirectDiffuse*=bounce*open_/max(open_,.25);reflectedLight.indirectSpecular*=open_*open_;`)
 }
 m.customProgramCacheKey=()=>'complexion-'+which
 return m
}
function eye(which:number){
 const m=new T.MeshPhysicalMaterial({roughness:.32,clearcoat:1,clearcoatRoughness:.02,ior:1.38,specularIntensity:.4})
 const [ring,core]=([[[.085,.036,.014],[.17,.080,.030]],[[.040,.017,.008],[.075,.032,.014]],[[.040,.050,.036],[.13,.095,.045]]] as P3[][])[which]
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{ring_:{value:new T.Vector3(...ring)},core_:{value:new T.Vector3(...core)}})
  shader.vertexShader='attribute vec3 _rest;varying vec3 ball;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n ball=_rest*2.;')
  shader.fragmentShader='varying vec3 ball;uniform vec3 ring_,core_;\n'+bumpOf+shader.fragmentShader.replace('#include <map_fragment>',`
   vec3 b_=normalize(ball);float th=acos(clamp(b_.x,-1.,1.)),an=atan(b_.y,b_.z);
   float q_=th/.375,fib=nn(vec3(cos(an)*9.,sin(an)*9.,q_*1.6))*.6+nn(vec3(cos(an)*23.,sin(an)*23.,q_*3.))*.4;
   vec3 iris=mix(core_,ring_,smoothstep(.38,.86,q_+.16*(fib-.5)))*(.45+1.15*fib);iris*=1.-.72*smoothstep(.80,1.,q_);
   iris=mix(vec3(.004),iris,smoothstep(.285,.335,q_));
   vec3 white=mix(vec3(.44,.40,.37),vec3(.38,.22,.185),smoothstep(.75,1.25,th)*.7);
   white=mix(white,vec3(.46,.12,.09),.30*smoothstep(.56,.70,nn(b_*vec3(5.,46.,20.)))*smoothstep(.5,1.1,th));
   vec3 tone=mix(iris,white,smoothstep(.94,1.07,q_));
   float lid=smoothstep(.50,.05,b_.y+.06)*smoothstep(-.62,-.22,b_.y);
   diffuseColor.rgb=tone*(.34+.66*lid);`).replace('#include <aomap_fragment>',`
   reflectedLight.indirectDiffuse*=.30+.55*lid;
   #ifdef USE_CLEARCOAT
    clearcoatSpecularIndirect*=.10+.75*lid;clearcoatSpecularDirect*=.3+.7*lid;
   #endif`)
 }
 m.customProgramCacheKey=()=>'rider-eye'
 return m
}
function strands(map:T.Texture,hair:T.Color,low:boolean){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.7,side:T.DoubleSide,alphaToCoverage:!low})
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{hairs:{value:map},brow:{value:hair}})
  shader.vertexShader='attribute vec4 color;varying vec2 at;varying float lash_;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n at=uv;lash_=color.r;')
  shader.fragmentShader='varying vec2 at;varying float lash_;uniform sampler2D hairs;uniform vec3 brow;\nfloat ds(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   float a_=texture2D(hairs,at).r;${low?'if(a_*1.25<.16+.62*ds(gl_FragCoord.xy))discard;':'diffuseColor.a=clamp(a_*1.6-.12,0.,1.);if(diffuseColor.a<.04)discard;'}
   diffuseColor.rgb=mix(brow,vec3(.008,.006,.005),lash_);`)
 }
 m.customProgramCacheKey=()=>'brow-'+low
 return m
}
// Fine worsted. Seams, the front edge and topstitching are drawn from the
// flat pattern, so they stay sharp at any distance.
function worsted(tone:T.Color,fit:Build,front:[number,number],plain=0,pipe?:T.Color){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.84,sheen:.30,sheenRoughness:.5,sheenColor:tone.clone().lerp(new T.Color(1,1,1),.30),side:T.DoubleSide})
 const s=new T.Vector3(...fit.shoulderR),c=Math.cos(-fit.fold),n=Math.sin(-fit.fold)
 const shoulder=new T.Vector2(s.x*n+s.y*c,s.z)
 return onBody(dress(m,'worsted-'+plain,{tile:{value:weave('wool')},tone0:{value:tone},pipe:{value:pipe??tone},piped:{value:pipe?1:0},joint:{value:shoulder},opening:{value:new T.Vector2(...front)}},`
  uniform sampler2D tile;uniform vec3 tone0,pipe;uniform float piped;uniform vec2 joint,opening;vec3 tl;float relief_;
 `,`
  tl=texture2D(tile,at*16.).rgb;float edge=trim.r*.1;vec3 q=body;float az=abs(q.z),arm=(trim.g-.2)*.8;
  ${plain?'if(arm<.03&&q.y<joint.x-.045||trim.a>.5)discard;':''}
  float seam=1.,lap=0.;
  if(${plain?'false':'trim.a<.25'}){
   if(arm<.02){
    float waist=exp(-pow((q.y-.13)/.10,2.));
    float panel=q.x>.0?az-(.080-.017*waist):az-(.060+.050*smoothstep(.20,.44,q.y)-.012*waist);
    seam=min(seam,abs(panel)+step(joint.x-.055,q.y));
    if(q.x<0.)seam=min(seam,az+step(q.y,.06));
    // Left over right, closed by the buttons.
    if(q.x>.02&&q.y<opening.y&&q.y>opening.x-.03){lap=smoothstep(-.0135,-.0125,q.z);seam=min(seam,max(0.,abs(q.z+.0130)-.0002));}
   }
   vec2 sl=vec2(az-joint.y+.004,q.y-joint.x);
   seam=min(seam,abs(sl.x+.30*sl.y)+step(sl.y,-.10)+step(.075,sl.y));
  }
  float w_=max(fwidth(seam),1e-5),line_=smoothstep(.0011+w_,.0002,seam)*min(1.,.0016/w_);
  float hem=smoothstep(.0007+fwidth(edge),.0,abs(edge-.0060))*min(1.,.0010/max(fwidth(edge),1e-5))*step(.0001,trim.r);
  float broad=nn(q*vec3(26.,17.,26.))-.5;
  diffuseColor.rgb=tone0*(1.+.55*(tl.b-.5)+.10*broad)*(1.-.50*line_)*(1.-.22*hem);
  relief_=lap*.0007-.0008*line_-.0004*hem;
  // A corded edge along the hems, the cuffs and the front.
  float cord_=piped*smoothstep(.0030+fwidth(edge),.0028,edge)*step(.0001,trim.r);
  if(piped>.5&&trim.a<.25&&arm<.02&&q.x>.02&&q.y<opening.y&&q.y>opening.x-.03)cord_=max(cord_,smoothstep(.0014+w_,.0010,abs(q.z+.0130)));
  diffuseColor.rgb=mix(diffuseColor.rgb,pipe*(1.+.3*(tl.b-.5)),cord_);relief_+=.0009*cord_;
 `,'roughnessFactor+=.10*(tl.b-.5);',`
  normal=relief(normal,-vViewPosition,relief_);
  normal=bend(normal,-vViewPosition,at,(tl.xy*2.-1.)*.42*exp(-length(fwidth(at))*420.));
 `))
}
function velvet(tone:T.Color){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.92,sheen:.8,sheenRoughness:.35,sheenColor:tone.clone().lerp(new T.Color(1,1,1),.22).multiplyScalar(.9),side:T.DoubleSide})
 return onBody(dress(m,'velvet',{tone0:{value:tone}},'uniform vec3 tone0;float nap;',`
  float edge=trim.r*.1;nap=texture2D(tile,at*24.).b;
  float hem=smoothstep(.0008+fwidth(edge),.0,abs(edge-.0040))*min(1.,.0010/max(fwidth(edge),1e-5));
  diffuseColor.rgb=tone0*(.72+.5*nap)*(1.-.25*hem);
 `.replace('texture2D(tile,at*24.).b','mix(.5,nn(vec3(at*700.,1.)),exp(-length(fwidth(at))*900.))'),'',''))
}
function linen(tone:T.Color){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.78,sheen:.2,sheenRoughness:.6,sheenColor:new T.Color(.6,.6,.6),side:T.DoubleSide})
 return dress(m,'shirt',{tile:{value:weave('linen')},tone0:{value:tone}},'uniform sampler2D tile;uniform vec3 tone0;vec3 tl;','tl=texture2D(tile,at*14.).rgb;diffuseColor.rgb=tone0*(1.+.12*(tl.b-.5));','','normal=bend(normal,-vViewPosition,at,(tl.xy*2.-1.)*.22);')
}
// Foam body protector for cross-country, with the race number front and back.
function foam(tone:T.Color,second:T.Color,number:number){
 const art=canvasTexture(512,512,c=>{
  c.fillStyle='#f1f1ee';c.fillRect(0,0,512,512);c.fillStyle='#141414';c.textAlign='center';c.textBaseline='middle'
  c.font='900 300px Arial, sans-serif';c.save();c.translate(256,280);c.scale(.94,1.12);c.fillText(String(number),0,0);c.restore()
  c.fillStyle='#0b4ea2';c.fillRect(0,0,512,66);c.fillStyle='#fff';c.font='700 38px Arial, sans-serif';c.fillText('CROSS-COUNTRY',256,35)
 })
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.74,sheen:.3,sheenRoughness:.5,sheenColor:tone.clone().lerp(new T.Color(1,1,1),.3),side:T.DoubleSide})
 m.addEventListener('dispose',()=>art.dispose())
 return onBody(dress(m,'vest',{tile:{value:weave('knit')},art:{value:art},tone0:{value:tone},tone1:{value:second}},'uniform sampler2D tile,art;uniform vec3 tone0,tone1;vec3 tl;float relief_,number_;',`
  tl=texture2D(tile,at*22.).rgb;vec3 q=body;float az=abs(q.z),edge=trim.r*.1;bool front=q.x>-.005;
  // Foam blocks between sewn channels, with a zip down the front.
  vec2 cell=vec2(az-.030,q.y-.02)/vec2(.058,.066);vec2 w2=abs(fract(cell)-.5);vec2 gap_=(.5-w2)*vec2(.058,.066);
  float chan=min(gap_.x,gap_.y);if(front&&az<.030)chan=min(gap_.y+1.,abs(az-.030));
  chan=min(chan,max(0.,edge-.013));
  relief_=-.0042*exp(-chan/.0045);
  float cut_=smoothstep(.0022+fwidth(chan),.0,chan);
  vec3 tone=mix(tone0,tone1,front?smoothstep(.0305,.0295,az):0.);
  tone=mix(tone,tone1,step(q.y,.075)*.0+smoothstep(.0131,.0125,edge));
  tone*=(1.+.35*(tl.b-.5))*(1.-.45*cut_);
  float zip=front?smoothstep(.0045,.0040,az)*(1.-trim.a):0.;tone=mix(tone,vec3(.05)*(.4+step(.5,fract(q.y/.0034))),zip);relief_+=.0012*zip;
  vec2 b_=front?vec2(-q.z,q.y-.275)/vec2(.104,.104):vec2(q.z,q.y-.300)/vec2(.108,.108);
  // A cotton bib is tied over the foam.
  vec2 bb=abs(b_);number_=(1.-trim.a)*smoothstep(1.004,.996,max(bb.x,bb.y));
  vec3 card=texture2D(art,b_*.5+.5).rgb;float crumple=nn(q*vec3(46.,38.,46.))*.6+nn(q*105.)*.4;
  tone=mix(tone,card*.80*(.90+.16*crumple),number_);relief_=mix(relief_,.0050*crumple-.0008*smoothstep(.96,.99,max(bb.x,bb.y)),number_);
  diffuseColor.rgb=tone;
 `,'',`normal=relief(normal,-vViewPosition,relief_);normal=bend(normal,-vViewPosition,at,(tl.xy*2.-1.)*.35*(1.-number_)*exp(-length(fwidth(at))*420.));`))
}
// Four-way stretch breeches with a tone-on-tone grip on the inner leg.
function stretch(tone:T.Color){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.80,sheen:.25,sheenRoughness:.5,sheenColor:new T.Color(.6,.6,.58),side:T.DoubleSide})
 return onBody(dress(m,'stretch',{tile:{value:weave('twill')},tone0:{value:tone}},'uniform sampler2D tile;uniform vec3 tone0;vec3 tl;float grip_,relief_;',`
  tl=texture2D(tile,at*13.).rgb;vec3 q=body;float side=sign(q.z),leg=abs(q.z)-.093;
  float in_=atan(leg,q.x);                                 // -90 degrees faces the saddle
  float edge_=abs(in_+1.45)-1.02-.35*smoothstep(-.30,-.42,q.y);
  grip_=smoothstep(.03,-.03,edge_)*smoothstep(.02,-.04,q.y);
  float outer=abs(in_-1.45)*.075+step(.10,q.y)*0.;
  float w_=max(fwidth(outer),1e-5),line_=smoothstep(.0010+w_,.0002,outer)*min(1.,.0015/w_);
  float dots=smoothstep(.30,.18,length(fract(vec2(at.x+at.y,at.x-at.y)*95.)-.5))*exp(-length(fwidth(at))*260.);
  diffuseColor.rgb=tone0*(1.+.16*(tl.b-.5))*(1.-.06*grip_-.05*grip_*dots)*(1.-.20*line_)*(.97+.06*nn(q*21.));
  relief_=.0003*grip_*dots-.0006*line_+.0002*grip_;
 `,'roughnessFactor-=.16*grip_;',`
  normal=relief(normal,-vViewPosition,relief_);normal=bend(normal,-vViewPosition,at,(tl.xy*2.-1.)*.26*exp(-length(fwidth(at))*420.));`))
}
function polished(tone:T.Color,finish:string){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.36,clearcoat:.55,clearcoatRoughness:.16,side:T.DoubleSide})
 return onBody(dress(m,'boot',{tile:{value:weave('leather')},tone0:{value:tone},tone1:{value:new T.Color().setRGB(.150,.060,.0235)},topped:{value:finish==='tops'?1:0},lacquer:{value:finish==='patent'?1:0}},'uniform sampler2D tile;uniform vec3 tone0,tone1;uniform float topped,lacquer;float turned;vec3 tl;float dust,relief_;vec2 sk;',`
  sk=vec2(at.x*.36,at.y);tl=texture2D(tile,sk*13.).rgb;float hgt=body.x,rear=abs(at.x-.5)*.36;
  float shaft=smoothstep(.02,.05,hgt);
  // Zip and its facing down the back, a turned band at the top.
  float teeth=step(rear,.0024)*shaft,faced=smoothstep(.0008,.0,abs(rear-.0125))*shaft;
  float bw=max(.0009,fwidth(at.y)*1.2),bs=.0009/bw,band=bs*(smoothstep(bw,.0,abs(at.y-.052))+smoothstep(bw,.0,abs(at.y-.0555)));
  float worn=nn(vec3(sk*31.,2.))*.6+nn(vec3(sk*90.,5.))*.4;
  dust=smoothstep(-.035,-.078,hgt)*smoothstep(.30,.75,worn)*.55+.05*worn;
  dust*=1.-.8*lacquer;turned=topped*smoothstep(.0835,.0825,at.y)*shaft;
  diffuseColor.rgb=mix(mix(tone0,tone1,turned)*(1.+.5*(tl.b-.5)*(1.-lacquer)),vec3(.20,.165,.125),dust*.55)*(1.-.4*faced)*(1.-.4*clamp(band,0.,1.));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.030)*(.4+.9*step(.5,fract(at.y/.0030))),teeth);
  relief_=-.0005*faced-.0004*band-.0006*teeth;
 `,'roughnessFactor+=.30*dust+.12*(tl.b-.5)+.10*(worn-.5)-.14*lacquer;roughnessFactor=clamp(roughnessFactor,.12,.95);',`
  normal=relief(normal,-vViewPosition,relief_);normal=bend(normal,-vViewPosition,sk,(tl.xy*2.-1.)*.24*(1.-.9*lacquer));`,`
  reflectedLight.indirectSpecular*=.62;
  #ifdef USE_CLEARCOAT
   clearcoatSpecularDirect*=1.-dust;clearcoatSpecularIndirect*=(1.-dust)*.7;
  #endif`))
}
function supple(glove:T.Color,strap:T.Color){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.55,side:T.DoubleSide})
 return onBody(dress(m,'glove',{tile:{value:weave('leather')},tone0:{value:glove},tone1:{value:strap}},'uniform sampler2D tile;uniform vec3 tone0,tone1;vec3 tl;float relief_;',`
  tl=texture2D(tile,at*(trim.a>.5?16.:22.)).rgb;relief_=0.;
  diffuseColor.rgb=mix(tone0,tone1,step(.5,trim.a))*(1.+.7*(tl.b-.5));
  if(trim.a<.5){
   // Raised points on the back of the hand and a stitched wrist.
   vec3 q=body;float pts=smoothstep(.0009,.0,abs(abs(q.z+.004)-.012))+smoothstep(.0009,.0,abs(q.z+.004));pts*=step(.028,q.y)*step(q.y,.070)*step(0.,q.x*1.);
   float cuff_=smoothstep(.0009,.0,abs(q.y-.002));relief_=.0006*pts-.0004*cuff_;diffuseColor.rgb*=1.-.25*clamp(pts+cuff_,0.,1.);
  }else{float edge=trim.r*.1;float st=smoothstep(.0008,.0,abs(edge-.0025));diffuseColor.rgb*=1.-.3*st;}
 `,'roughnessFactor+=.22*(tl.b-.5);','normal=relief(normal,-vViewPosition,relief_);normal=bend(normal,-vViewPosition,at,(tl.xy*2.-1.)*.42);'))
}
function shell(tone:T.Color,panel:T.Color,cover:boolean,finish:string){
 const shiny=finish==='gloss',nap=finish==='velvet'
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:cover?.5:shiny?.34:nap?.92:.62,clearcoat:cover?0:shiny?.9:nap?.001:.10,clearcoatRoughness:shiny?.11:.4,sheen:cover?.5:nap?.9:.25,sheenRoughness:.45,sheenColor:tone.clone().lerp(new T.Color(1,1,1),.3),side:T.DoubleSide})
 return onBody(dress(m,'helmet-'+cover,{tone0:{value:tone},tone1:{value:panel},gems:{value:finish==='crystal'?1:0},grainy:{value:shiny?.15:1}},'uniform vec3 tone0,tone1;uniform float gems,grainy;float relief_,mid,rim,gem_;vec2 cut_;',`
  // A raised centre panel with a fine metallic piping along each side.
  float past=abs(body.z)-trim.r*.05,up_=smoothstep(.017,.023,at.y)*(1.-trim.a)*${cover?'0.':'1.'},pw=max(fwidth(past),1e-5);
  mid=smoothstep(.0006+pw,-.0006-pw,past)*up_;rim=smoothstep(.0011+pw,.0005,abs(past-.0014))*min(1.,.0016/pw)*up_;float fine=nn(body*2600.);
  diffuseColor.rgb=mix(tone0,tone1,mid)*(1.+grainy*(.32*fine-.16));
  // Small cut stones set close together in the centre panel.
  gem_=0.;cut_=vec2(0.);
  if(gems>.5){vec2 g_=vec2(body.z,atan(body.x+.02,body.y-.02)*.13)/.0050;g_.x+=.5*mod(floor(g_.y),2.);vec2 f_=fract(g_)-.5;float r_=length(f_),far_=exp(-length(fwidth(g_))*1.6);gem_=mid*smoothstep(.46,.38,r_);float h_=hh(vec3(floor(g_),3.)),a_=floor((atan(f_.y,f_.x)+h_*6.)*1.2732)/1.2732;cut_=(vec2(cos(a_),sin(a_))*.75*step(.2,r_)+(vec2(h_,fract(h_*17.))-.5)*.35)*gem_*far_;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.37,.40)*(.35+.9*h_),gem_);}
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.30,.31),rim*.9);
  relief_=.00005*grainy*fine*exp(-length(fwidth(body))*1600.)+(.0011*smoothstep(.0004,-.0014,past)+.0009*rim)*up_*exp(-pw*900.);
 `,'roughnessFactor=mix(roughnessFactor,.26,rim);roughnessFactor+=.16*mid*grainy;roughnessFactor=mix(roughnessFactor,.08,gem_);','normal=relief(normal,-vViewPosition,relief_);if(gem_>0.)normal=normalize(normal+vec3(cut_,0.));'))
}
const pal:[number,number,number,number,number][]=[
 [.56,.55,.53,.22,1],[.40,.405,.42,.30,1],[.66,.47,.20,.25,1],[.60,.43,.17,.30,1],[.016,.015,.014,.72,0],[.012,.012,.013,.50,0],[.018,.018,.020,.95,0],[.020,.020,.022,.60,0],[.013,.013,.014,.38,0]]
const studs:Record<string,[number,number,number,number,number]>={silver:[.56,.55,.53,.22,1],dark:[.014,.013,.013,.32,0]}
function hardware(xc:boolean,buttons:string){
 const palette=pal.map((p,i)=>i===3&&studs[buttons]||p)
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.4,metalness:1,side:T.DoubleSide})
 return dress(m,'hardware-'+xc,{pal:{value:palette.map(p=>new T.Vector4(p[0],p[1],p[2],p[3]))},metal:{value:palette.map(p=>p[4])}},'uniform vec4 pal[9];uniform float metal[9];int pick_;',
  'pick_=int(trim.a*16.);'+(xc?'if(pick_==3||pick_==2)discard;':'')+'diffuseColor.rgb=pal[pick_].rgb;','roughnessFactor=pal[pick_].a;','metalnessFactor=metal[pick_];')
}
function crested(team:string){
 const map=canvasTexture(192,128,c=>{c.scale(3.2,3.2);flag(c,team)})
 const m=new T.MeshStandardMaterial({map,roughness:.8});m.addEventListener('dispose',()=>map.dispose())
 return m
}

const V=(p:P3)=>new T.Vector3(...p),one=new T.Vector3(1,1,1)
export type Limb={thigh:T.Object3D,shin:T.Object3D,shoe:T.Object3D,arm:T.Object3D,sleeve:T.Object3D,hand:T.Object3D,wrist:T.Vector3}
export function rider(which:number,mode:number,low:boolean,kit:Rider){
 const {fit,bones:names,parts,skin,lash}=assets[which]!,root=new T.Group();root.name='Rider'
 const bones=names.map(n=>{const b=new T.Bone();b.name=n;b.matrixAutoUpdate=false;root.add(b);return b})
 const at=Object.fromEntries(names.map((n,i)=>[n,bones[i]])) as Record<string,T.Bone>
 const skeleton=new T.Skeleton(bones,names.map(()=>new T.Matrix4()))
 const xc=mode===2,dressage=mode===1
 const rgb=(h:number)=>new T.Color(h)
 const [hairTone,tip]=(hairs[kit.hair]??hairs.brown).map(rgb),ink=(h:string)=>new T.Color(h)
 // A tailcoat is dark whatever the colours of the yard.
 const coat=ink(kit.jacket)
 if(dressage){const l=Math.max(coat.r,coat.g,coat.b);coat.lerp(rgb(0x0c0d12),.45).multiplyScalar(Math.min(1,.030/Math.max(.001,l)))}
 const silk=ink(kit.silk),collar=dressage?coat.clone().multiplyScalar(.6):ink(kit.collar),fair=hairTone.r+hairTone.g>.12
 const front=(({elena:[.085,.285],marcus:[.07,.275],marta:[.085,.285]}) as Record<string,[number,number]>)[people[which]]
 const shirt=xc?silk.clone().multiplyScalar(1.15):new T.Color(.80,.80,.785),gloss=fair?.55:kit.hair==='black'?.4:.8
 const make:Record<string,()=>T.Material>={
  skin:()=>complexion(skin,which,shirt,Number(kit.skin)),eye:()=>eye(which),lash:()=>strands(lash,hairTone.clone().multiplyScalar(fair?.45:1),low),
  hair:()=>hairMaterial({root:hairTone,tip,solid:true,scalp:true,gloss}),
  locks:()=>hairMaterial({root:hairTone,tip,fine:!low,gloss}),
  wool:()=>worsted(xc?silk:coat,fit,front,xc?1:0,kit.piping==='piped'?ink(kit.pipe):undefined),collar:()=>velvet(collar),linen:()=>linen(shirt),vest:()=>foam(ink(kit.vest),silk.clone(),kit.number),twill:()=>stretch(ink(dressage?'#e2e0da':kit.breeches)),
  boot:()=>polished(ink(kit.boot).multiplyScalar(.8),dressage?'plain':kit.legwear),hide:()=>supple(dressage?new T.Color(.72,.72,.70):ink(kit.gloves),rgb(0x15110f)),
  shell:()=>xc?shell(silk.clone(),silk.clone(),true,'silk'):shell(ink(kit.shell),ink(kit.panel),false,kit.helmet),
  hard:()=>hardware(xc,kit.buttons),badge:()=>crested(kit.team)
 }
 for(const [name,{geometry}] of parts){
  if(!make[name]||name==='vest'&&!xc||xc&&(name==='collar'||name==='badge'))continue
  const m=new T.SkinnedMesh(geometry,make[name]());m.name='Rider '+name;m.bind(skeleton,new T.Matrix4());m.frustumCulled=false
  m.castShadow=name!=='lash'&&name!=='eye'&&name!=='badge'&&name!=='locks';m.receiveShadow=true;root.add(m)
 }
 // Frames of the pose in which the clothes were made.
 const q=new T.Quaternion(),e=new T.Euler(),x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3(),t=new T.Vector3()
 const basis=(o:T.Vector3,d:T.Vector3,n:T.Vector3,out=new T.Matrix4())=>{
  y.copy(d).normalize();z.copy(n).addScaledVector(y,-n.dot(y)).normalize();x.crossVectors(y,z)
  return out.makeBasis(x,y,z).setPosition(o)
 }
 const placed=(p:T.Vector3,ex:number,ey:number,ez:number)=>new T.Matrix4().compose(p,q.setFromEuler(e.set(ex,ey,ez)),one)
 const trunk0=placed(new T.Vector3(),0,0,fit.fold).invert(),head0=placed(V(fit.face),0,0,fit.nod).invert()
 const local=(p:P3)=>V(p).applyMatrix4(trunk0)
 const shoulder=local(fit.shoulderR),face=local(fit.face),neck=V(fit.neck),skull=V(fit.skull)
 const arms=['L','R'].map((S,i)=>{
  const k=i?1:-1,g=(n:string)=>V((fit as unknown as Record<string,P3>)[n+S])
  const sh=g('shoulder'),el=g('elbow'),wr=g('wrist'),hp=g('hip_'),kn=g('knee'),an=g('ankle')
  const na=new T.Vector3().crossVectors(el.clone().sub(sh),wr.clone().sub(sh)),nl=new T.Vector3().crossVectors(kn.clone().sub(hp),an.clone().sub(hp))
  if(nl.z<0)nl.negate()
  const hand=placed(g('grip'),0,-.073*k,fit.pitch).invert()
  return {k,S,sh,el,wr,hp,kn,an,hand,wristAt:wr.clone().applyMatrix4(hand),turn:na.clone(),
   arm:basis(sh,el.clone().sub(sh),na).invert(),fore:basis(el,wr.clone().sub(el),na).invert(),
   thigh:basis(hp,kn.clone().sub(hp),nl).invert(),shin:basis(kn,an.clone().sub(kn),nl).invert(),
   foot:placed(an,0,-k*.16,.12).invert(),eye:g('eye_'),flip:nl}
 })
 const sockets=arms.map(a=>local((fit as unknown as Record<string,P3>)['shoulder'+a.S]))
 const A=new T.Matrix4(),B=new T.Matrix4(),pq=new T.Quaternion(),rq=new T.Quaternion(),ps=new T.Vector3(),n=new T.Vector3(),n2=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3()
 const rot=(m:T.Matrix4,out:T.Quaternion)=>{m.decompose(ps,out,t);return out}
 // Halfway between two bones about the joint they share, so bends stay full.
 const half=(out:T.Matrix4,a:T.Matrix4,b:T.Matrix4,bind:T.Vector3,now:T.Vector3,w=.5)=>{
  rot(a,pq);rot(b,rq);pq.slerp(rq,w);u.copy(bind).applyQuaternion(pq)
  out.makeRotationFromQuaternion(pq).setPosition(v.copy(now).sub(u))
 }
 const set=(b:T.Bone,m:T.Matrix4)=>{b.matrix.copy(m);b.matrixWorldNeedsUpdate=true}
 function wristOf(hand:T.Object3D,side:number,out:T.Vector3){return out.copy(arms[side].wristAt).applyQuaternion(hand.quaternion).add(hand.position)}
 function drive(torso:T.Object3D,lumbar:T.Matrix4,thoracic:T.Matrix4,head:T.Object3D,limbs:Limb[],life:{gaze:number,raise:number,close:number,swing:number}){
  torso.updateMatrix();head.updateMatrix()
  A.multiplyMatrices(torso.matrix,trunk0);set(at.Pelvis,A)
  const pelvis=at.Pelvis.matrix
  A.multiplyMatrices(torso.matrix,lumbar).multiply(trunk0);set(at.Lumbar,A)
  A.multiplyMatrices(torso.matrix,thoracic).multiply(trunk0);set(at.Thorax,A)
  const chest=at.Thorax.matrix
  A.multiplyMatrices(head.matrix,head0);set(at.Head,A)
  const crown=at.Head.matrix
  // The neck shares the turn and any small gap between collar and skull.
  const low_=neck.clone().applyMatrix4(chest),high=skull.clone().applyMatrix4(crown)
  half(at.Neck.matrix,chest,crown,neck,low_,.5)
  n.copy(skull).applyMatrix4(at.Neck.matrix);n2.copy(high).sub(n).multiplyScalar(.5)
  at.Neck.matrix.elements[12]+=n2.x;at.Neck.matrix.elements[13]+=n2.y;at.Neck.matrix.elements[14]+=n2.z;at.Neck.matrixWorldNeedsUpdate=true
  limbs.forEach((l,i)=>{
   const a=arms[i],S=a.S,sh=l.arm.position,el=l.sleeve.position,wr=l.wrist
   A.copy(chest);n.copy(a.sh).applyMatrix4(chest);n2.copy(sh).sub(n);A.elements[12]+=n2.x;A.elements[13]+=n2.y;A.elements[14]+=n2.z;set(at['Clav'+S],A)
   n.crossVectors(n2.copy(el).sub(sh),u.copy(wr).sub(sh))
   if(n.lengthSq()<1e-9)n.copy(a.turn)
   basis(sh,n2,n,B).multiply(a.arm);set(at['Arm'+S],B)
   basis(el,u.copy(wr).sub(el),n,B).multiply(a.fore);set(at['Fore'+S],B)
   half(at['Elbow'+S].matrix,at['Arm'+S].matrix,at['Fore'+S].matrix,a.el,el);at['Elbow'+S].matrixWorldNeedsUpdate=true
   l.hand.updateMatrix();A.multiplyMatrices(l.hand.matrix,a.hand);set(at['Hand'+S],A)
   n.copy(a.turn).transformDirection(at['Hand'+S].matrix);basis(el,u.copy(wr).sub(el),n,B).multiply(a.fore)
   set(at['Twist'+S],B)
   const hp=l.thigh.position,kn=l.shin.position,an=l.shoe.position
   n.crossVectors(n2.copy(kn).sub(hp),u.copy(an).sub(hp));if(n.z<0)n.negate()
   basis(hp,n2,n,B).multiply(a.thigh);set(at['Thigh'+S],B)
   basis(kn,u.copy(an).sub(kn),n,B).multiply(a.shin);set(at['Shin'+S],B)
   half(at['Knee'+S].matrix,at['Thigh'+S].matrix,at['Shin'+S].matrix,a.kn,kn);at['Knee'+S].matrixWorldNeedsUpdate=true
   half(at['Hip'+S].matrix,pelvis,at['Thigh'+S].matrix,a.hp,hp);at['Hip'+S].matrixWorldNeedsUpdate=true
   l.shoe.updateMatrix();A.multiplyMatrices(l.shoe.matrix,a.foot);set(at['Foot'+S],A)
   // The skirts of the coat swing from the small of the back.
   A.makeRotationZ(life.swing*(1+.12*a.k)).setPosition(0,0,0);n.set(-.07,.09,0);n2.copy(n).applyMatrix4(A);A.setPosition(n.sub(n2));set(at['Tail'+S],B.multiplyMatrices(pelvis,A))
   const centre=a.eye
   A.makeRotationFromEuler(e.set(0,-life.gaze,life.raise));n.copy(centre).applyMatrix4(A);A.setPosition(n2.copy(centre).sub(n));set(at['Eye'+S],B.multiplyMatrices(crown,A))
   A.makeRotationZ(-life.close*.92-life.raise*.3);n.copy(centre).applyMatrix4(A);A.setPosition(n2.copy(centre).sub(n));set(at['Lid'+S],B.multiplyMatrices(crown,A))
  })
 }
 return {root,fit,drive,wristOf,face,shoulder,sockets,skeleton,eyelet:[V(fit.eyeL),V(fit.eyeR)]}
}
