// Scanned footing. Colour and relief come from photographs of a kept
// lawn and of arena sand. The ring's own map supplies wear, damp patches
// and mowing. Two differently turned samples hide the repeat.
import * as T from 'three'
import {decoded,picture} from './view/textures'
import {leafShader,swardFrom,swardTiles,turfShader,turfUniforms,type Turf} from './nature/show-turf'
import {tuftShader,tuftTile} from './nature/tuft-tile'
import {arenaSand} from './nature/arena-sand'
import {drawable} from './view/drawable'

const files=['turf','turf-n','sand','sand-groomed','sand-ridden','meadow','meadow-n','dry','dry-n','trail','trail-n','sand-bed','sand-prints','sand-crumb','sand-rows',...swardTiles] as const
export type Scan=typeof files[number]
const images=new Map<Scan,HTMLImageElement>(),textures=new Map<Scan,T.Texture>()
let pending:Promise<void>|undefined
export function loadGround(){
 return pending??=Promise.all(files.map(async name=>{
  try{
   textures.set(name,await picture('footing/'+name,{srgb:!/-(n|groomed|ridden|bed|prints|crumb|rows)$|^sward/.test(name),up:!/-(bed|prints|crumb|rows)$/.test(name),repeat:true,anisotropy:12}))
   // Heights only: one number to a point is a quarter of the memory.
   if(name==='sand-bed'){const t=textures.get(name)!;t.format=T.RGFormat;t.needsUpdate=true;decoded(t,'./footing/'+name+'.webp')}
   // Read at its full size only, to work out the furrows from it.
   if(name==='sand-rows'){const t=textures.get(name)!;t.format=T.RedFormat;t.generateMipmaps=false;t.minFilter=t.magFilter=T.LinearFilter;t.anisotropy=1;t.needsUpdate=true;decoded(t,'./footing/'+name+'.webp')}
   // The floor of the big screen is painted from these two.
   if(name==='turf'||name==='sand'){const img=new Image();img.src='./footing/'+name+'.webp';await drawable(img);images.set(name,img)}
  }catch{/* Flat colour remains usable. */}
 })).then(()=>swardFrom(scan))
}
export const groundImage=(name:Scan)=>images.get(name)
// Shared by every venue for the life of the page.
export const scan=(name:Scan)=>textures.get(name)
// Performance reads the photographs with less care at a shallow angle.
export function groundDetail(low:boolean){
 for(const t of textures.values())if(t.anisotropy!==(low?3:12)){t.anisotropy=low?3:12;t.needsUpdate=true}
}
export const turfMean=[.1376,.2424,.0239],sandMean=[.3403,.265,.1567]

export type Ground={
 width:number,length:number,mid:number
 sand:boolean
 base:[number,number,number]              // linear value of the ring map where nothing happened
 colour:[number,number,number]            // linear albedo of undisturbed footing
 history?:T.Texture                       // hoof traffic on sand
 mower?:T.Vector4                        // direction, rate, phase of the rollers
 sward?:Turf,sun?:T.Vector3               // what grows here, and where the sun stands
 harrow?:T.Vector2
 low?:boolean                             // no depth between the leaves
 lamps?:boolean                           // the four floodlight masts are on
}
// uv.y of the ring map runs towards negative z.
export function photographGround(mat:T.MeshStandardMaterial|T.MeshLambertMaterial,g:Ground){
 const albedo=scan(g.sand?'sand':'turf'),relief=scan(g.sand?'sand-groomed':'turf-n'),ridden=scan('sand-ridden')
 if(!albedo||!relief||!ridden)return false
 if(g.sand&&arenaSand(mat,g,{albedo,ridden,bed:scan('sand-bed'),prints:scan('sand-prints'),crumb:scan('sand-crumb'),rows:scan('sand-rows')}))return true
 mat.normalMap=null;mat.bumpMap=null
 const standard=mat instanceof T.MeshStandardMaterial
 if(standard){mat.roughness=1;mat.metalness=0}
 const mean=g.sand?sandMean:turfMean
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{
   soil:{value:scan('trail')??albedo},soilRelief:{value:scan('trail-n')??relief},
   groundColour:{value:albedo},groundRelief:{value:relief},ridden:{value:ridden},
   history:{value:g.history??null},
   groundTint:{value:new T.Vector3(...g.colour.map((v,i)=>v/mean[i]/g.base[i]))},
   turfPaint:{value:new T.Vector3(...g.base.map(v=>1/v))},...(g.sward?turfUniforms(g.sward,g.mower??new T.Vector4(),g.sun??new T.Vector3(0,1,0)):{}),harrowAxis:{value:g.harrow??new T.Vector2(1,0)},tuftMap:{value:g.sand?null:tuftTile(g.low)}
  })
  shader.vertexShader='varying vec2 groundAt;varying float groundLift;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n groundAt=(modelMatrix*vec4(transformed,1.)).xz;groundLift=transformed.y;')
  shader.fragmentShader=`
   varying vec2 groundAt;varying float groundLift;
   uniform sampler2D groundColour,groundRelief,ridden${g.history?',history':''};
   uniform vec3 groundTint;uniform sampler2D soil,soilRelief;uniform vec3 turfPaint;uniform vec2 harrowAxis;
   vec2 groundSlope;float groundCavity,sheen_=0.,relief_=0.,earth_=0.;vec2 tuft_=vec2(1.,.65);
   vec2 turn(vec2 p,vec2 r){return vec2(p.x*r.x+p.y*r.y,p.y*r.x-p.x*r.y);}
   vec2 back(vec2 p,vec2 r){return vec2(p.x*r.x-p.y*r.y,p.y*r.x+p.x*r.y);}
   float groundNoise(vec2 p){
    vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1.,0.),vec2(127.1,311.7)),dot(i+vec2(0.,1.),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5453);
    return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);
   }
   ${g.sand?'':turfShader+leafShader(!!g.low)+(g.sward?tuftShader(g.low):'')}
  `+shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 q=vec2(groundAt.x,-groundAt.y);
   float reach=length(vViewPosition);
   ${g.sand?'':`// Turf tears along its roots. Nothing in the map of wear keeps a clean outline.
   vec2 torn=(vec2(groundNoise(q*2.3),groundNoise(q*2.3+17.))-.5)*.62+(vec2(groundNoise(q*8.7+3.),groundNoise(q*8.7+29.))-.5)*.24;`}
   vec3 ring=texture2D(map,vMapUv${g.sand?'':`+torn/vec2(${g.width.toFixed(1)},${g.length.toFixed(1)})`},${g.sand?'1.2':'1.6'}).rgb;
   ${g.sand?`
   // Harrow lines remain where nobody has ridden since the drag.
   vec2 hq=turn(q,harrowAxis)*.25;
   float patchy=groundNoise(q*.7)*.6+groundNoise(q*2.3)*.4;
   float worn=${g.history?`texture2D(history,vec2(groundAt.x/${g.width.toFixed(1)}+.5,(groundAt.y-(${g.mid.toFixed(1)}))/${g.length.toFixed(1)}+.5)).r`:'.3'};
   worn=smoothstep(.10,.62,worn*1.35+.42*(patchy-.45));
   float pick=smoothstep(.40,.60,groundNoise(q*.45+7.3));
   // Read each photograph only where it shows.
   vec2 at1=q*.25,at2=turn(q,vec2(.342,.9397))*.21+.37;
   vec3 a=vec3(.5,.5,1.),b=a,b2=a;
   if(worn<1.)a=texture2D(groundRelief,hq).xyz;
   if(worn>0.&&pick<1.)b=texture2D(ridden,at1).xyz;
   if(worn>0.&&pick>0.)b2=texture2D(ridden,at2).xyz;
   b=mix(b,b2,pick);
   vec2 sb=mix(b.xy*2.-1.,back(b2.xy*2.-1.,vec2(.342,.9397)),pick);
   groundSlope=mix(back(a.xy*2.-1.,harrowAxis),sb,worn);
   groundCavity=mix(a.z,b.z,worn);
   // A footprint pressed by this horse replaces the older ones.
   float fresh=smoothstep(.0004,.004,abs(groundLift));
   groundSlope*=1.-.7*fresh;groundCavity=mix(groundCavity,.97,fresh);
   vec3 grain=texture2D(groundColour,q*.62).rgb;
   vec3 broad=texture2D(groundColour,turn(q,vec2(.8,.6))*.137).rgb;
   diffuseColor.rgb*=grain*mix(vec3(1.),broad/vec3(${sandMean}),.55)*groundTint*ring;
   // Turned-up sand is damp, and damp sand is darker: broadly along a used
   // line, and only faintly in the prints themselves, which light and shade draw.
   diffuseColor.rgb*=mix(vec3(1.),vec3(.90,.875,.85),worn*(.45+.75*groundNoise(q*1.7+5.)));
   diffuseColor.rgb*=mix(vec3(.84,.81,.78),vec3(1.03),smoothstep(.40,.96,groundCavity));
   // The water cart leaves the ring damp in lanes and hollows, and the wind
   // dries the crests to a pale crust. No two passes of the drag lie alike.
   {vec2 hp=turn(q,harrowAxis);
    float wide=groundNoise(q*.041+3.)*.48+groundNoise(q*.12+9.)*.32+groundNoise(q*.47)*.20,wander=1.3*groundNoise(vec2(hp.x*.05,hp.y*.02)+4.);
    float pass=sin(hp.y*1.21+wander*2.),damp_=smoothstep(.36,.70,wide+.055*pass*(1.-worn)+.10*worn*(groundNoise(q*.9)-.2));
    diffuseColor.rgb*=mix(vec3(1.13,1.11,1.08),vec3(.73,.675,.61),damp_);
    vec3 eye=normalize(vec3(cameraPosition.xz-groundAt,max(.2,cameraPosition.y)));
    diffuseColor.rgb*=1.+.085*clamp(3.*pass,-1.,1.)*(1.-worn)*dot(eye.xy,vec2(harrowAxis.x,-harrowAxis.y));
    float tone=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=max(vec3(0.),mix(vec3(tone),diffuseColor.rgb,1.12));
    // Prints and crumbs too small to resolve still speckle the sand.
    float px=sqrt(length(dFdx(q))*length(dFdy(q))),level=log2(max(px*2.4,.025)),whole=floor(level),part=level-whole;
    float crumb=mix(groundNoise(q*exp2(-whole)),groundNoise(q*exp2(-whole-1.)),part)*.55+mix(groundNoise(q*exp2(-whole-2.)+9.),groundNoise(q*exp2(-whole-3.)+9.),part)*.45;
    diffuseColor.rgb*=1.+(crumb-.5)*(.26+.34*worn)*smoothstep(3.,14.,reach);
    sheen_=damp_;}
   groundCavity=mix(groundCavity,1.,.35);
   `:`
   vec3 paint=ring*turfPaint;float px=sqrt(length(dFdx(q))*length(dFdy(q))),wide_=length(dFdx(q)),fine_=1.-smoothstep(.10,.42,px);
   vec3 eye=normalize(vec3(cameraPosition.xz-groundAt,max(.2,cameraPosition.y)));vec2 q2=turn(q,vec2(.777,.629)),soil1=q*.41,soil2=q2*.33+.2;
   vec4 tread=treadAt(groundAt);float pick=smoothstep(.40,.60,wideAt(q*.09).r);
   across_=wide_;leafAt(q,vec3(eye.x,-eye.y,eye.z),min(px,wide_*1.6),(1.-.55*tread.x-.35*tread.w)${g.low?'':'*(1.-smoothstep(.0034,.0058,across_)*smoothstep(.62,.38,eye.z))'});
   // From above one sees between the leaves, at a shallow angle only their tips; against the sun every gap is black
   // beside a leaf that glows, with the sun in one's back the gaps are hidden.
   float along_=dot(normalize(eye.xy+1e-4),turfSun.xy),low_=1.-eye.z,gaps=clamp(.80-.28*low_-.25*along_*low_,.25,1.);
   // What a pixel mixes loses its grain. A lawn keeps some of it as far as one can see, so it is given back.
   float grain_=mix(1.,leafTone,.95)*mix(1.,leafOpen,gaps);float evening_=smoothstep(.45,1.9,length(turfSun.xy)/sqrt(max(.01,1.-dot(turfSun.xy,turfSun.xy))));
   grain_=max(.12,1.+(grain_-1.)*(1.30+(1.32-1.25*evening_)*smoothstep(.003,.028,px)-(1.75-.75*evening_)*smoothstep(.030,.110,px)));
   ${g.low?'':'grain_*=strokes(q,vec3(eye.x,-eye.y,eye.z),1.-.75*tread.x-.5*tread.w);'}
   grain_=mix(1.,grain_,mix(1.,turfCalm,smoothstep(.0015,.010,px)));
   vec3 sward=swardAt(q,paint)*grain_*leafTint(grain_);
   sward*=vec3(1.)+leafHue*vec3(.62,.16,-.62);
   sward=mix(sward,dot(sward,vec3(.3,.6,.1))*vec3(1.75,1.42,.70),leafDead*.75);
   // A leaf that leans away shows its pale back, one that leans towards the eye the shade behind it.
   {float side=-dot(leafLean,vec2(eye.x,-eye.y));sward*=1.+side*vec3(.24,.23,.30)*(.5+.5*low_);}
   sward*=napTint(groundAt,eye,fine_);
   // A low sun finds every tuft: one side of it is light, and its shade lies over the next. In a photograph from the stand that is the grain of a
   // lawn in the evening, from a hand's width to a metre, and at noon it is hardly there.
   {float e_=length(turfSun.xy),rise_=max(.10,sqrt(max(0.,1.-e_*e_))/max(e_,1e-3)),swell_=evening_*mix(.08,1.,turfCalm*turfCalm),k_=max(swell_,evening_*turfHills*smoothstep(.010,.026,px)*smoothstep(.15,.28,eye.z));
    if(k_>.01){vec2 to_=vec2(turfSun.x,-turfSun.y)/max(e_,1e-3);
     // The tile is pulled about by a slow noise, or a hundred of them side by side are a carpet; and the tufts stand higher here than there.
     vec2 pull_=vec2(groundNoise(q*.071+3.),groundNoise(q*.071+47.))*2.4+vec2(groundNoise(q*.43+13.),groundNoise(q*.43+71.))*.22;
     tuft_=tuftAt(turn(q,vec2(.914,.406))+pull_+leafLean*.012,turn(to_,vec2(.914,.406)),rise_,.068*(1.+.80*turfCalm*(groundNoise(q*.55+31.)-.5))*(1.-.5*tread.x)*(1.-.55*tread.w));
     // From the saddle one sees their heads and not the creases between them.
     tuft_.x=mix(1.,tuft_.x,k_*smoothstep(.0,.17,eye.z));tuft_.y=mix(.65,tuft_.y,k_);
     // No meadow is a table: swells of two and of nine metres that one only sees at this hour.
     relief_=.26*(groundNoise(q*.47+5.)-groundNoise((q+to_*.55)*.47+5.))*(1.-smoothstep(.12,.5,px))+.34*(groundNoise(q*.11+29.)-groundNoise((q+to_*2.2)*.11+29.));
     relief_*=swell_*(1.-.6*tread.x);}}
   // A sun that stands low makes a hill of every bunch of leaves. A lawn that is cut every day has none: leaf beside leaf, all of one height.
   // From high up in the stand one does see a fine grain of light and shade on it (photograph 0417 of Aachen).
   {float e_=length(turfSun.xy);groundSlope=leafLean*.42*mix(min(1.,.04+.55*sqrt(max(0.,1.-e_*e_))/max(e_,1e-3)),1.,max(max(turfCalm,1.-smoothstep(.0012,.006,px)),.62*smoothstep(.014,.030,px)*smoothstep(.10,.22,eye.z)));}
   groundCavity=clamp(leafOpen*.70,0.,1.)*clamp(.42+.90*tuft_.y,.4,1.12);
   // Where hooves have cut through, the map turns from green to brown. Turf
   // breaks up in clods: between the cuts the grass goes on standing.
   float bare=smoothstep(1.45,3.1,paint.r/max(paint.g,.001));
   if(bare>0.)bare=smoothstep(.60,.76,bare*.36+.30*groundNoise(q*5.3)+.27*groundNoise(q*17.)+.16*(1.-groundCavity));
   // The prints of everybody who has been round before, one by one as long as a pixel can hold them.
   float one_=1.-smoothstep(.030,.060,px);vec4 hoof=vec4(0.);
   if(one_>0.){hoof=hoofAt(groundAt,tread,px)*one_;
    // A hoof cuts no hole with an edge: leaves hang over it from all sides, as far as each is long, and in the middle some of the felt has held.
    float felt_=smoothstep(.50,.68,groundNoise(q*21.+2.)*.7+.3*groundNoise(q*66.));
    hoof.x=mix(hoof.x,smoothstep(.34,.60,hoof.x*(1.-.62*felt_)+(.52-leafHigh)*1.1*(1.-abs(2.*hoof.x-1.))),1.-smoothstep(.006,.022,px));}
   // Where all of them come down on the same few steps, no sod holds: earth, and tufts that are still standing in it.
   hoof.x=max(max(hoof.x,(1.-one_)*(tread.x*.02+tread.w*.20)),smoothstep(.62,.80,tread.w*.62+.34*groundNoise(q*3.7+3.)+.22*groundNoise(q*13.)+.12*groundNoise(q*47.)-.10));bare=max(bare,hoof.x);
   sward*=1.-.42*hoof.y;sward=mix(sward,vec3(.215,.200,.085)*(.45+1.0*groundNoise(q*70.)),hoof.z*.55*smoothstep(.30,.62,groundNoise(q*29.+7.)));
   groundSlope+=vec2(hoofLean.x,-hoofLean.y)*one_*.9;groundCavity*=1.-.40*max(hoof.x,hoof.y*.4);
   vec3 dirt=vec3(0.);
   if(bare>0.){
    dirt=mix(texture2D(soil,soil1).rgb,texture2D(soil,soil2).rgb,pick)*vec3(.25,.37,.48)*clamp(dot(paint,vec3(.3,.6,.1)),.45,1.1);
    // Clods, pressed prints and the damp lip under the standing grass.
    vec3 e1=texture2D(soilRelief,soil1).xyz,e2=texture2D(soilRelief,soil2).xyz;
    vec2 es=mix(e1.xy*2.-1.,back(e2.xy*2.-1.,vec2(.777,.629)),pick)*2.1;float ez=mix(e1.z,e2.z,pick);
    float clod=groundNoise(q*11.)*.6+groundNoise(q*27.)*.4;
    dirt*=(.50+.62*ez)*(.72+.56*clod)*mix(.62,1.,smoothstep(.35,1.,bare));
    // Fresh earth from under the sod is damp, dark and full of roots.
    vec3 loam=mix(vec3(.100,.075,.049),vec3(.175,.120,.072),clamp(turfWay.w*2.1,0.,1.));float crumb=groundNoise(q*62.);
    dirt=mix(dirt,loam*(.42+1.0*clod)*(.62+.85*crumb*crumb+.35*groundNoise(q*150.)),hoof.x*.88)*turfEarth;
    groundSlope=mix(groundSlope,es+vec2(hoofLean.x,-hoofLean.y)*1.4,bare);groundCavity=mix(groundCavity,ez*(.7+.3*clod),bare);
   }
   sward*=1.-.40*hoof.w;dirt*=1.-.42*hoof.w;
   // Roots, torn leaves and the grass around hang into every hole.
   dirt=mix(dirt,sward*.55,.30+.25*groundNoise(q*90.));earth_=max(bare*.72,hoof.x*.86);diffuseColor.rgb*=mix(sward,dirt,earth_);
   `}
  `).replace('#include <normal_fragment_maps>',`
   {
    float fine=1.-.35*smoothstep(12.,60.,length(vViewPosition));
    vec2 k=groundSlope*fine;
    normal=normalize(normal+mat3(viewMatrix)*vec3(k.x,0.,-k.y)*${g.sand?'1.45':'.62'});
   }
  `).replace('#include <roughnessmap_fragment>',`
   float roughnessFactor=${g.sand?'mix(.72,.96,groundCavity)-.16*sheen_':'.78'};
  `).replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
   ${g.sand?'material.specularColor*=.55;material.specularF90=.45;':'material.specularColor*=.42;material.specularF90=.12;'}
  `).replace('#include <aomap_fragment>',`
   ${g.sand||!g.sward?'':`{// Against the sun light comes through every leaf, and here and there one flashes. With the sun behind one the lawn is dull.
    float graze_=1.-eye.z*eye.z,against=max(0.,-along_)*graze_,tip_=smoothstep(.95,1.5,leafTone*leafOpen);
    reflectedLight.directDiffuse*=mix(vec3(1.),vec3(1.05,1.,.78),clamp(relief_*2.,0.,1.))*clamp(1.+relief_*(relief_>0.?.95:1.5),.26,1.75)*mix(1.,tuft_.x,1.-bare);
    {float e_=length(turfSun.xy);reflectedLight.directDiffuse*=1.+.42*smoothstep(.87,.96,e_)*max(0.,-along_)*smoothstep(.62,.93,1.-eye.z);}
    reflectedLight.directDiffuse*=1.+(1.-bare)*(against*(vec3(.20,.20,.02)+vec3(1.15,1.10,.62)*tip_)-.09*max(0.,along_)*graze_);}`}
   ${g.lamps&&standard?`{// Each mast draws a long, faint streak of light on the damp lanes towards the lens.
    vec3 v_=normalize(vec3(cameraPosition.x-groundAt.x,cameraPosition.y,cameraPosition.z-groundAt.y)),n_=normalize(vec3(groundSlope.x*.10,1.,-groundSlope.y*.10));float wet=${g.sand?'.06+.50*sheen_':'.10'};vec3 streak=vec3(0.);
    for(int i=0;i<4;i++){vec3 l_=vec3(i%2==0?-50.:50.,21.,i<2?-57.:57.)-vec3(groundAt.x,0.,groundAt.y);float d_=length(l_);l_/=d_;vec3 h_=normalize(l_+v_);float nh=max(0.,dot(n_,h_)),f_=.035+.965*pow(1.-max(0.,dot(v_,h_)),5.);
     streak+=(i%2==0?vec3(1.,.90,.74):vec3(.82,.93,1.))*f_*(pow(nh,${g.sand?'18.':'34.'})*${g.sand?'.42':'.55'}+pow(nh,${g.sand?'110.':'240.'})*${g.sand?'.55':'1.5'})*smoothstep(.0,.05,l_.y)*3600./(d_*d_+700.);}
    reflectedLight.directSpecular+=streak*wet*groundCavity*${g.sand?'2.6':'1.5'};}`:''}
   reflectedLight.indirectDiffuse*=mix(1.,groundCavity,.8);
   #ifdef STANDARD
   reflectedLight.indirectSpecular*=groundCavity*groundCavity;
   #endif
  `)
 }
 mat.customProgramCacheKey=()=>'scanned-ground-'+(g.sand?'sand':'turf')+(g.history?'-worn':'')+(standard?'':'-flat')+(g.lamps?'-lamps':'')+(g.low?'-low':'')
 mat.needsUpdate=true
 return true
}

const shared=`
 varying vec3 fieldAt;
 vec2 groundSlope;float groundCavity;
 vec2 turn(vec2 p,vec2 r){return vec2(p.x*r.x+p.y*r.y,p.y*r.x-p.x*r.y);}
 vec2 back(vec2 p,vec2 r){return vec2(p.x*r.x-p.y*r.y,p.y*r.x+p.x*r.y);}
 float groundNoise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1.,0.),vec2(127.1,311.7)),dot(i+vec2(0.,1.),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5453);
  return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);
 }
`
// Open country. Sun-bleached and green sward trade places with the
// moisture already stored in the terrain's colour. The track is watered
// and mown. Hooves wear it down to the earth along the line and at the jumps.
export function photographField(mat:T.MeshStandardMaterial|T.MeshLambertMaterial,trail:boolean,bank=false){
 const names:Scan[]=trail?['trail','trail-n','turf','turf-n']:['dry','dry-n','meadow','meadow-n']
 const maps=names.map(scan)
 if(maps.some(t=>!t))return false
 mat.bumpMap=mat.normalMap=null;mat.color.setScalar(1)
 if(mat instanceof T.MeshStandardMaterial){mat.roughness=1;mat.metalness=0}
 mat.onBeforeCompile=shader=>{
  maps.forEach((t,i)=>{shader.uniforms['field'+i]={value:t}})
  shader.vertexShader='varying vec3 fieldAt;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n fieldAt=(modelMatrix*vec4(transformed,1.)).xyz;')
  shader.fragmentShader='uniform sampler2D '+maps.map((_,i)=>'field'+i).join(',')+';\n'+shared+shader.fragmentShader.replace('#include <color_fragment>','').replace('#include <map_fragment>',`
   vec2 q=vec2(fieldAt.x,-fieldAt.z);
   vec2 r1=vec2(.777,.629);
   float pick=smoothstep(.35,.65,groundNoise(q*.31)*.6+groundNoise(q*1.3)*.4);
   ${trail?`
   vec3 a=texture2D(field0,q*.36).rgb,b=texture2D(field0,turn(q,r1)*.27+.4).rgb;
   vec3 na=texture2D(field1,q*.36).xyz,nb=texture2D(field1,turn(q,r1)*.27+.4).xyz;
   groundSlope=mix(na.xy*2.-1.,back(nb.xy*2.-1.,r1),pick)*1.5;
   groundCavity=mix(na.z,nb.z,pick);
   float dust=groundNoise(q*.13)*.5+groundNoise(q*.7)*.3+groundNoise(q*3.1)*.2;
   vec3 earth=mix(a,b,pick)*vec3(1.5,1.72,1.62)*mix(.80,1.22,dust);
   vec3 turf=mix(texture2D(field2,q*.62).rgb,texture2D(field2,turn(q,r1)*.47+.4).rgb,pick)*vec3(.87,.63,1.48);
   vec3 blade=mix(texture2D(field3,q*.62).xyz,texture2D(field3,turn(q,r1)*.47+.4).xyz,pick);
   float across=vMapUv.x*2.-1.,side=abs(across);
   // The blades themselves decide where the green gives way.
   float tuft=dot(turf,vec3(2.2,3.6,1.))-.62+.9*(blade.z-.7);
   float drift=groundNoise(q*.07)*.35+groundNoise(q*.31+4.)*.35+groundNoise(q*1.9)*.30;
   turf*=.80+.42*drift;turf*=1.+.05*sin(across*7.5);
   float thirst=groundNoise(q*.19+7.)*.36+groundNoise(q*.9+2.)*.34+groundNoise(q*3.7)*.30-.30*tuft;
   turf=mix(turf,dot(turf,vec3(.3,.6,.1))*vec3(1.36,1.13,.55),.62*smoothstep(.52,.72,thirst));
   // From afar single tufts merge, the mower's passes and dry drifts remain.
   float away=smoothstep(14.,50.,length(vViewPosition));
   turf*=mix(1.,.70+.62*(groundNoise(q*vec2(1.3,1.1))*.38+groundNoise(q*.43+1.7)*.34+groundNoise(q*3.6)*.28),away);
   turf=mix(turf,dot(turf,vec3(.3,.6,.1))*vec3(1.22,1.10,.50),.42*away);
   // Trodden first, then bruised to straw, then bare. Horses keep to two
   // lines a stride's width apart and leave prints on the soft ground.
   float two=exp(-pow((side-.13+.05*sin(q.x*.31+q.y*.23))*7.,2.));
   float tread=.16*two+.13*exp(-side*side*7.)+.44*vColor.b*exp(-side*side*4.5)
    +.64*(groundNoise(q*.62)*.30+groundNoise(q*2.1)*.32+groundNoise(q*5.7)*.24+groundNoise(q*14.)*.14)-.26*tuft;
   float bruised=smoothstep(.44,.64,tread),bare=smoothstep(.60,.72,tread);
   turf=mix(turf,dot(turf,vec3(.3,.6,.1))*vec3(1.55,1.16,.60),bruised*.72);
   groundSlope=mix((blade.xy*2.-1.)*1.25,groundSlope,bare);groundCavity=mix(blade.z,groundCavity,bare);
   diffuseColor.rgb=mix(turf*(.42+.66*groundCavity),earth*.72,bare)*vColor.r;
   // The mower stops short of the rough grass in a wavering line.
   float ragged=groundNoise(q*.9)*.5+groundNoise(q*4.1)*.3+groundNoise(q*13.)*.2;
   diffuseColor.a=smoothstep(.10,.62,vColor.a*1.25-.45*(ragged-.4));
   `:`
   vec3 dryA=texture2D(field0,q*.71).rgb,dryB=texture2D(field0,turn(q,r1)*.59+.4).rgb;
   vec3 dn=mix(texture2D(field1,q*.71).xyz,texture2D(field1,turn(q,r1)*.59+.4).xyz,pick);
   vec3 green=texture2D(field2,q*.55).rgb;vec3 gn=texture2D(field3,q*.55).xyz;
   float far=dot(texture2D(field2,turn(q,r1)*.061).rgb,vec3(2.4,2.6,1.));
   float ratio=vColor.r/max(vColor.g,.01);
   float moist=clamp((1.074-ratio)/.36,0.,1.);
   float patchy=groundNoise(q*.11)*.4+groundNoise(q*.53)*.35+groundNoise(q*2.7)*.25;
   float grow=smoothstep(.28,.72,moist*.75+.62*patchy);
   vec3 straw=mix(dryA,dryB,pick)*vec3(.47,.53,.47);
   diffuseColor.rgb=mix(straw,green*vec3(1.02,1.0,1.25),grow*.86)*clamp(.45+.75*far,.72,1.3)*clamp(vColor.g*${bank?'4.4':'.98'},${bank?'.45':'.7'},1.15);
   groundSlope=mix(dn.xy,gn.xy,grow)*2.-1.;
   groundCavity=mix(dn.z,gn.z,grow);
   diffuseColor.rgb*=.55+.5*groundCavity;
   // From afar the tufts merge into mottled drifts with their own shade.
   float away=smoothstep(22.,60.,length(vViewPosition));
   float tufts=groundNoise(q*1.15)*.45+groundNoise(q*.47+3.7)*.35+groundNoise(q*3.3)*.2*(1.-smoothstep(60.,140.,length(vViewPosition)));
   diffuseColor.rgb*=mix(1.,.58+.86*tufts,away*.8);
   diffuseColor.rgb=mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(.3,.6,.1))*vec3(1.16,1.0,.66),away*.45*smoothstep(.40,.72,groundNoise(q*.21+11.)));
   ${bank?'':`// August in Attica. Beyond the watered track the meadow has gone to
   // straw, green only in the hollows, with the red earth showing through.
   float broad=groundNoise(q*.017+5.)*.5+groundNoise(q*.047+2.)*.3+groundNoise(q*.13)*.2;
   vec3 land=mix(vec3(.118,.131,.050),vec3(.300,.236,.112),smoothstep(.34,.56,broad+.10*(tufts-.5)));
   land=mix(land,vec3(.255,.158,.092),.7*smoothstep(.58,.74,groundNoise(q*.031+9.)*.8+.2*groundNoise(q*.6)));
   diffuseColor.rgb=mix(diffuseColor.rgb,land*(.52+.92*tufts),smoothstep(14.,70.,length(vViewPosition))*.78);`}
   `}
  `).replace('#include <normal_fragment_maps>',`
   {
    float fine=1.-.5*smoothstep(15.,90.,length(vViewPosition));
    normal=normalize(normal+mat3(viewMatrix)*vec3(groundSlope.x,0.,-groundSlope.y)*fine*${trail?'.75':'.7'});
   }
  `).replace('#include <roughnessmap_fragment>','float roughnessFactor=.92;')
  .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.45;material.specularF90=.12;')
  .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=mix(1.,groundCavity,.75);')
 }
 mat.customProgramCacheKey=()=>'photographed-'+(trail?'trail':bank?'bank':'pasture')
 mat.needsUpdate=true
 return true
}
