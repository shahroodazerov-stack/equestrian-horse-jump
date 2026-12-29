// The coat. Relief, occlusion and pigment masks are baked from the sculpt
// along the lay of the hair, and the forms of the muscles from the finished
// body. Colour, markings, sweat and dirt are mixed in the shader so that all
// horses share one set of maps.
import * as T from 'three'
import {slack} from './horse/muscles'
import {swell} from './horse/flex'
import {still} from './horse/face-life'
import {earPars,earUniforms,earsOf,upright} from './horse/ears'
import {haunch,haunchPars,haunchShadow,hinds,sizes} from './horse/haunch'
import {at as bendAt,creases,fold,foldsOut,smoothSkin,web} from './horse/creases'
import {faceLines,facePars,feel,gape,slackFace,slackLips,type Lips} from './horse/face-skin'
import {markPars,markUniforms,none,type Marks} from './horse/marks'
import {narrowPars} from './horse/head-form'
import {clean,soilPars,soilUniforms,type Dirt} from './horse/soil'
import {clipOf,shornBody,shornPars} from './horse/shorn'
import {careUniforms,usual,type Care} from './horse/care'
import {combing,shortHair} from './horse/short-hair'
import {picture} from './view/textures'
import {coat as coatOf,patches} from '../content/coats'
import type {Horse} from '../content/wardrobe'

const maps:Partial<Record<'relief'|'pigment'|'form'|'work',T.Texture>>={}
let pending:Promise<void>|undefined
export function loadHide(){
 return pending??=Promise.all((['relief','pigment','form','work'] as const).map(async name=>{
  maps[name]=await picture('horse/'+name,{near:true})
 })).then(()=>{})
}
// Height of the white on a leg and the shape of the white on the face:
// star, half width of the stripe, of the blaze, and snip.
const heights:Record<string,[number,number]>={none:[0,0],coronet:[.112,.106],pastern:[.165,.150],sock:[.235,.250],stocking:[.44,.47]}
const faces:Record<string,[number,number,number,number]>={none:[0,0,0,0],star:[1,0,0,0],snip:[0,0,0,1],both:[1,0,0,1],stripe:[0,1,0,0],blaze:[0,0,1,0],bald:[0,0,2.6,0]}
const brushes:Record<string,number>={none:0,chequers:1,teeth:2}
// Coloured patches of a piebald or skewbald. Mane and coat share them.
export const patchwork=`
 uniform vec4 patchAt[8];
 float dyed(vec3 p,float ragged){
  float d=9.;for(int i=0;i<8;i++){float r=length(p-patchAt[i].xyz)-patchAt[i].w;float h=clamp(.5+.5*(d-r)/.14,0.,1.);d=mix(d,r,h)-.14*h*(1.-h);}
  // No colour on the lower legs. The edge wanders like a coastline.
  d=max(d,(.86+.05*sin(p.x*9.+p.z*5.))-p.y);
  return d+ragged;}
`
export const patchesOf=(n:number)=>(patches[n-1]??patches[0]).map(p=>new T.Vector4(...p))
// Rain belongs to web/light/soak.ts, which wets this material by its name. rainOn says
// here how far it has got: then the short hair lies flat and nothing is wetted twice.
// water is for what does not fall from the sky, the hose and the ford: 0 to 1 over the
// whole body, then the height in metres up to which it stood. It gives way to rain.
// Sweat follows the effort.
// The short hair at the outline is drawn with the same coat: horse/coat-fur.ts.
type Fur={material:T.Material,eye:{value:T.Vector4}}
const furs=new WeakMap<T.Material,Fur>()
export const furOf=(coat:T.Material)=>furs.get(coat)
// The 24 numbers of horse/muscles.ts that a coat is drawn with, for what lies on it.
const works=new WeakMap<T.Material,Float32Array>()
export const workOf=(coat:T.Material)=>works.get(coat)
// What the ground has left on it, for whatever else gets dirty with it.
const films=new WeakMap<T.Material,Film>()
export const filmOf=(coat:T.Material)=>films.get(coat)
export type Film={bend:Float32Array,soil:T.Vector4,bed:T.Color,water:T.Vector2,dirt:Dirt,motion:T.Vector3,hair:T.Color,long:{value:number},face:T.Vector4,gape:{value:number},lips:Lips,sweat:T.Vector3,hind:Float32Array,hindSize:T.Vector2,ears:Float32Array,live:T.Vector4,foretop:T.Vector3}
// The wing of the nostril is two skins with nothing between them, three millimetres at its edge. It was built round and as
// thick as a finger: here its inner side comes out to the outer one, behind and below. In front lies a soft cushion.
const rim=`
 vec3 rimmed_(vec3 R,vec3 N){
  if(R.x<1.37||R.x>1.43||R.y<1.46||R.y>1.56)return vec3(0.);
  float shut_=smoothstep(.08,.24,_deep.x)*smoothstep(.74,.46,_deep.x)*smoothstep(1.424,1.408,R.x);
  return -N*.0024*shut_*smoothstep(.012,.026,abs(R.z));}
`
// Turns the shader of the coat into one for tufts. Every tuft has the colour of
// the place where it grows. It leaves the skin at a flat angle, the way the coat
// lies, and turns its flat side to the eye. Where the coat faces the eye the tuft
// shrinks to nothing.
function tuft(shader:{vertexShader:string,fragmentShader:string}){
 shader.vertexShader='attribute vec2 corner;attribute vec3 tuft;uniform vec4 eye;uniform float coatLong;varying vec4 tuftAt;\n'+shader.vertexShader.replace('#include <project_vertex>',`
  {
   vec3 N=normalize(objectNormal),L=normalize(objectTangent),to=normalize(eye.xyz-transformed);
   float facing=dot(N,to),up=smoothstep(.40,.16,facing)*step(-.45,facing)*eye.w*(1.-.45*rainOn),lie=1.-.86*rainOn;
   L=normalize(L+cross(N,L)*tuft.z*(.25+.35*tuft.y));
   vec3 D=normalize(L+N*(.14+.42*tuft.y*tuft.y*tuft.y)*lie),across=normalize(cross(D,to)+vec3(1e-6));
   transformed+=(D*corner.y*tuft.x*coatLong+across*corner.x*.0024*(.7+.6*tuft.y)-N*.0006)*up;
   tuftAt=vec4(corner,tuft.y,facing);
  }
  #include <project_vertex>`)
 shader.fragmentShader='#define TUFTS_\nvarying vec4 tuftAt;\n'+shader.fragmentShader.replace('float roughnessFactor=roughness;',`
  {
   // Seven hairs side by side, each with a length and a lean of its own.
   float at_=(tuftAt.x*.5+.5)*7.+2.2*tuftAt.y*tuftAt.y*(h1(vec3(tuftAt.z*91.,3.,1.))-.5)+.5*sin(tuftAt.y*3.+tuftAt.z*40.),id_=floor(at_);
   float len_=.25+.75*h1(vec3(id_,tuftAt.z*57.,5.)),thin=1.-clamp(tuftAt.y/len_,0.,1.);
   float wide_=max(fwidth(at_),.02),d_=abs(fract(at_)-.5),half_=.27*sqrt(thin);
   float cover_=clamp((half_-d_)/wide_+.5,0.,1.)*step(tuftAt.y,len_);
   cover_=mix(cover_,.62*sqrt(thin)*step(tuftAt.y,len_),smoothstep(.35,1.1,wide_)*.9);
   if(cover_<.06||hideHorn>.5)discard;
   // Three of four samples at most: the shutter reads from this how much is horse.
   diffuseColor.a=.74*cover_;
   // The ends are paler than the roots and let the light through.
   hideDye=max(hideDye,vec3(0.))*mix(.80,1.32,tuftAt.y);diffuseColor.rgb=hideDye;
  }
  float roughnessFactor=roughness;`)
  // Seen edge-on the coat would be a mirror. The tuft turns a little to the eye,
  // and with the sun behind the horse it glows.
  .replace('normal=normalize(tbn*hairN);','normal=normalize(tbn*hairN+.55*normalize(vViewPosition));')
  .replace('hideDye,returnWeight)','hideDye,returnWeight);R.directDiffuse+=L.color*sqrt(hideDye)*.055*pow(saturate(-dot(L.direction,V)),2.)')
  // One hair without a colour would spread as a black square through the lens.
  .replace('#include <opaque_fragment>','if(any(isnan(outgoingLight))||any(isinf(outgoingLight)))discard;\n#include <opaque_fragment>')
}
// built: the body has been bent into another (horse/build.ts). Then every place on
// it is known by where it was on the standing horse before.
// own: what makes it this one horse (horse/marks.ts).
export function hide(look:Horse,low:boolean,built=false,own:Marks=none,care:Readonly<Care>=usual){
 const c=coatOf(look.coat),pied=c.pied??0
 const work=slack(),bend=smoothSkin(),state=new T.Vector3(),film:Film={bend,soil:new T.Vector4(0,0,0,0),bed:new T.Color(0x694f32),water:new T.Vector2(),dirt:clean(),motion:state,hair:new T.Color().setRGB(...c.coat),long:{value:1},face:slackFace(),gape:{value:0},lips:slackLips(),sweat:new T.Vector3(),hind:hinds(),hindSize:new T.Vector2(),ears:upright(),live:still(),foretop:new T.Vector3()}
 const joint={value:-1},earJoint={value:-9}  // the lower jaw among the bones, and the left ear
 // What this horse on this ride never needs is not in his shader at all: Windows builds the whole of it for half a minute and longer.
 // It is settled before the ride, by its course and his coat, and never changes on the way. At home all share one: there it can rain, and nobody throws dirt.
 const patterned=!!(c.dapple||c.roan||c.fleck||c.line||pied||brushes[look.marks])
 const kind=()=>{const r=film.dirt.ride;return {soil:!!r?.soil,grass:!!r?.grass,rain:!r||r.rain,plain:!!r&&!patterned}},called=()=>{const k=kind();return (k.soil?k.grass?'-soil':'-sand':'')+(k.rain?'':'-dry')+(k.plain?'-plain':'')}
 const material:T.MeshPhysicalMaterial&{defines?:Record<string,unknown>}=new T.MeshPhysicalMaterial({
  color:0xffffff,roughness:.44,ior:1.5,
  anisotropy:.52,anisotropyRotation:Math.PI/2
 })
 if(maps.relief&&maps.pigment&&maps.form&&maps.work){
  material.normalMap=maps.relief
  material.defines={...material.defines,HIDE_RICH:low?0:1}
  // His near side makes the shadow. Left alone Three.js takes the far side, and then a crease a few centimetres deep on that far side counts as open air: the sun
  // shone right through him into the fold at the flank and behind the elbow.
  material.shadowSide=T.FrontSide
  material.onBeforeCompile=shader=>{
   const v=(a:number[])=>({value:new T.Vector3(...a as [number,number,number])})
   Object.assign(shader.uniforms,{pigmentMap:{value:maps.pigment},formMap:{value:maps.form},workMap:{value:maps.work},water:{value:film.water},shadeOf:{value:new T.Vector2(c.top??1,c.sheen)},strands:{value:shortHair()},hideMotion:{value:state},sweatNow:{value:film.sweat},muscleWork:{value:work},bend_:{value:bend},hindNow:{value:film.hind},hindSize:{value:film.hindSize},
    coatTone:v([...c.coat]),paleTone:v([...c.pale]),darkTone:v([...c.dark]),plaitedOf:{value:+(look.mane==='plaited')},reachOf:{value:new T.Vector4(c.points,c.mealy,c.gloss,c.dapple?.[0]??0)},
    dapples:{value:new T.Vector2(c.dapple?.[1]??0,c.dapple?.[2]??0)},mixOf:{value:new T.Vector4(c.roan??0,c.fleck??0,c.line??0,pied)},
    groomed:{value:new T.Vector2(clipOf(look.clip),brushes[look.marks]??0)},patchAt:{value:patchesOf(pied)},
    socks:{value:new T.Vector4(...look.legs.map((l,i)=>(heights[l]??heights.none)[i%2]) as [number,number,number,number])},blaze:{value:new T.Vector4(...faces[look.face]??faces.none)},
    soil:{value:film.soil},bed:{value:film.bed},...soilUniforms(film.dirt),...markUniforms(own),...careUniforms(care),coatLong:film.long,faceNow:{value:film.face},liveNow:{value:film.live},foretop:{value:film.foretop},gapeNow:film.gape,lipNow:{value:film.lips.now},lipOn:{value:film.lips.lies},jawBone:joint,...earUniforms(film.ears,earJoint),
    tailTone:{value:(()=>{const t=new T.Color(0),q=c.hair.tail;for(const h of q)t.add(new T.Color(h));t.multiplyScalar(1/q.length);return new T.Vector4(t.r,t.g,t.b,pied?0:1)})()}})
   const place=built?'rest':'position'
   // _deep: how little open air a point of the head sees, and whether it lies on an edge
   // (tools/assets/horse/deep.py). A body without it, the light one, reads nought.
   shader.vertexShader=(built?'attribute vec3 rest;':'')+'attribute vec2 _deep;varying vec2 deepAt;varying vec3 restAt,restLay;varying float rainOn,tense_;varying vec2 rainNow;uniform vec4 soakNow;uniform float jawBone;'+haunchPars+swell+web+foldsOut+'uniform vec3 cloudOwn;'+facePars+narrowPars+earPars+rim+'\n'+shader.vertexShader
    .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>\n swell(${place},objectNormal);objectNormal=flexN;tense_=flexAt;vec3 hind_=hindShare(position);objectNormal=hindLean(hind_,objectNormal,tangent);vec3 ear_=position;earFold(ear_,objectNormal,objectTangent);`)
    .replace('#include <begin_vertex>',`#include <begin_vertex>\n transformed+=ear_-position+hindMove(hind_)+flexMove+objectNormal*(webbed(${place})+foldOut(${place},cloudOwn))+faced(${place},objectNormal,jawOf(jawBone))+rimmed_(${place},objectNormal);rainOn=smoothstep(.12,.55,soakNow.x);rainNow=vec2(soakNow.y,mod(soakNow.z,512.));restAt=vec3(${place}.xy,${place}.z/narrow_(${place}.xy));restLay=tangent.xyz;deepAt=_deep;`)
   const {soil,grass,rain,plain}=kind(),dappled=plain?'false':'reachOf.w>0.'
   shader.fragmentShader=`
    varying vec3 restAt,restLay;varying vec2 deepAt;varying float rainOn,tense_;varying vec2 rainNow;
    uniform sampler2D pigmentMap,formMap,workMap,strands;uniform vec2 water,shadeOf;uniform vec3 hideMotion,coatTone,paleTone,darkTone,bed;uniform vec3 sweatNow;uniform vec4 reachOf,socks,soil,blaze,mixOf,tailTone;uniform vec2 dapples,groomed;uniform vec4 careNow;uniform vec3 foretop;
    ${rain?'':'\n    #define rainOn 0.'}${plain?'\n    #define mixOf vec4(0.)':''}
    float hideHorn,hideBare,hideSweat,hideWhite,hideFine,hideAO,hideShorn,hideBrush,hideForm,hideThin,hideVelvet,hidePatch,hideFoam,hideClump,hideTuft,hideInk,hideRing,hideDock,hideGlint,hideRain,hideRun,hideLock,hideDay=1.;vec3 hideDye;vec2 hideRise;vec3 hideCalm;${patchwork}
    float h1(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
    float cloud3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      vec4 s=(i.x+vec4(0,1,0,1))*127.1+(i.y+vec4(0,0,1,1))*311.7,a=fract(sin(s+i.z*74.7)*43758.5453),b=fract(sin(s+(i.z+1.)*74.7)*43758.5453);
      a=mix(a,b,f.z);a.xy=mix(a.xz,a.yw,f.x);return mix(a.x,a.y,f.y);}
    ${grass?'':'\n    #define SAND_'}
    ${soilPars}
    ${creases}
    uniform float plaitedOf;${markPars}${shornPars}
    ${faceLines}
    // No two hands' breadths of a horse lie quite the same way, and here and there two directions meet: along the upper neck, round the
    // whorl in the flank and in the long feather that runs down from it to the fold of the stifle, before the breast. The
    // light tells it: where the hair turns the shine is another one (strandT).
    vec3 swept_(vec3 R,vec3 lay_,float a,float b){
     float by_=.40*a+.07*b,line_=R.y-1.735-.52*(R.x-.80)+.030*b+.02*a;
     by_+=.50*(smoothstep(-.045,.050,line_)-.5)*exp(-line_*line_/.0085)*smoothstep(.56,.66,R.x)*smoothstep(1.06,.94,R.x);
     vec2 f_=R.xy-vec2(-.455,1.275);float r_=length(f_*vec2(1.,f_.y<0.?.62:.95));
     vec2 way_=normalize(f_+vec2(-f_.y,f_.x)*.45*sign(R.z)+vec2(1e-4));vec3 l_=vec3(lay_.x*cos(by_)-lay_.y*sin(by_),lay_.x*sin(by_)+lay_.y*cos(by_),lay_.z);
     float g_=smoothstep(.21,.03,r_+.05*a+.02*b)*step(.08,abs(R.z));l_=mix(l_,vec3(way_,0.),g_*.85);
     vec2 c_=R.xy-vec2(.80,1.27);l_=mix(l_,vec3(0.,normalize(c_.yx*vec2(1.,.6)+1e-4)).yxz,.5*exp(-dot(c_,c_)/.006));
     return normalize(l_+vec3(1e-5));}
    float haired_(float d,float which_,float near_,float strand_,float far_){
     float share_=smoothstep(.0078,-.0070,d+.0045*strand_);
     return mix(share_,smoothstep(-.16,.16,share_*1.32-.16-which_),mix(.72,.90,near_)*(1.-.45*far_));}
    // Nearest and second nearest cell. Dapples are pale discs in a dark net.
    vec2 cells(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.;
     for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z);
      vec3 o=g+vec3(h1(i+g),h1(i+g+17.3),h1(i+g+31.9))*.8+.1-f;float d=dot(o,o);if(d<a){b=a;a=d;}else if(d<b)b=d;}
     return sqrt(vec2(a,b));}
    ${combing}
    // The skin of the muzzle in millimetres of height: rings of soft folds round the nostril,
    // arcs across the upper lip and short upright creases down to its edge.
    float folds(vec3 p){
     vec3 q=vec3(p.xy,abs(p.z))-vec3(1.4336,1.5135,.0583);float r=length(q*vec3(1.,.8,1.)),turn_=atan(q.y,q.x-.6*q.z);
     float ring=(1.-abs(2.*cloud3(vec3(r*230.,turn_*2.1,3.+sign(p.z)*2.))-1.))*smoothstep(.014,.022,r)*smoothstep(.050,.026,r);
     float down=dot(p,vec3(.64,-.768,0.)),lip=smoothstep(.034,.012,abs(p.z))*smoothstep(-.262,-.236,down);
     float arc=(1.-abs(2.*cloud3(vec3(p.z*26.,(down+4.*p.z*p.z)*210.,7.))-1.))*lip;
     float upright=(1.-abs(2.*cloud3(vec3(p.z*330.,down*42.,11.))-1.))*smoothstep(1.500,1.466,p.y)*smoothstep(1.33,1.37,p.x);
     return .55*ring+.26*arc+.14*upright;}
   `+shader.fragmentShader.replace('#include <map_fragment>',`
    vec3 mask=texture2D(pigmentMap,vNormalMapUv).rgb;
    hideAO=texture2D(normalMap,vNormalMapUv).b;
    vec3 R=restAt;float side=R.z<0.?0.:1.,front=step(0.,R.x);
    float px=length(fwidth(R));
    // Every look at the noise stands in this table and goes through one line of a loop: written out forty times they were a tenth of the
    // shader, and Windows takes four times as long for one twice as long (rounds: horse/soil.ts). w: whether this place asks for it at all.
    vec4 ask_[33];float told_[33];ask_[0].xyz=R*9.+cloudOwn;ask_[1].xyz=R*31.+cloudOwn*1.7;ask_[2].xyz=R*vec3(110.,60.,110.);
    for(int i=0;i<3*rounds;i++)told_[i]=cloud3(ask_[i].xyz)-.5;
    float cloudA=told_[0],cloudB=told_[1],cloudC=told_[2];
    if(R.y>2.05&&length(R-nickAt.xyz)<nickAt.w*(1.+.5*cloudB+.3*cloudC))discard;
    vec3 layAt=swept_(R,whorled(R,restLay),cloudA,cloudB),own_=sin(cloudOwn*vec3(1.,2.1,1.7));
    float limb=front>.5?(side<.5?socks.y:socks.w):(side<.5?socks.x:socks.z),higher_=front>.5?(side<.5?sockOwn.y:sockOwn.w):(side<.5?sockOwn.x:sockOwn.z);limb+=higher_*smoothstep(.09,.24,limb);
    float centre=front>.5?.699:-.710,heat=sweatNow.x*(1.-.75*rainOn),soak=max(water.x,smoothstep(.04,-.04,R.y-water.y+.05*cloudA)*step(.01,water.y))*(1.-rainOn);
    {
     bool leg_=R.y<.7,face1_=R.x>1.14&&R.y>1.36,grey1_=coatTone.g>.09,wet_=rainOn>.01;float s_=leg_?R.y:dot(R.xy,vec2(.64,-.768)),o_=leg_?0.:abs(R.z);
     vec3 c_=leg_?vec3(R.x*420.,s_*62.,R.z*420.):vec3((o_-.34*s_)*430.,s_*66.,3.+sign(R.z)*4.);
     ask_[0]=vec4(R*2.3+cloudOwn*1.3+vec3(7.*side),1.);ask_[1]=vec4(R*3.1+cloudOwn*2.1+vec3(3.*side),1.);
     ask_[2]=vec4(R*vec3(20.,25.,20.)+cloudOwn*2.+1.6*vec3(cloudA,cloudB,cloudA),1.);
     ask_[3]=vec4(c_,leg_||face1_);ask_[4]=vec4(c_*vec3(2.1,1.7,leg_?2.1:1.)+7.,leg_||face1_);
     ask_[5]=vec4(R*vec3(26.,6.,26.)+limb*9.,limb>0.);
     ask_[6]=vec4(R*vec3(60.,24.,60.),R.x>1.);ask_[7]=vec4(R*vec3(3.1,3.7,3.1)+careNow.w,careNow.y>0.);
     ask_[8]=vec4(R*vec3(210.,150.,210.)+cloudOwn,grey1_&&R.x>1.);ask_[9]=vec4(R*vec3(61.,47.,55.)+cloudOwn*3.+2.6*vec3(cloudB,cloudC,cloudA),grey1_&&R.x>1.3);
     ask_[10]=vec4(R*4.3+cloudOwn*2.3,${dappled});ask_[11]=vec4(R*2.6+cloudOwn+5.,${dappled});
     ask_[12]=vec4(R*4.3+9.,mixOf.y>0.);ask_[13]=vec4(R*15.+cloudOwn,mixOf.y>0.);ask_[14]=vec4(R*vec3(190.,30.,190.),leg_);
     float sweats_=max(heat,soak)>.02?1.:0.;
     ask_[15]=vec4(R*vec3(62.,6.,62.),sweats_);ask_[16]=vec4(R.x*46.+3.*cloudB,R.y*9.,abs(R.z)*70.,sweats_);ask_[17]=vec4(R*vec3(74.,40.,40.)+3.,sweats_);
     ask_[18]=vec4(R.x*7.,R.y*6.,3.+4.*side,wet_);ask_[19]=vec4(R*vec3(420.,300.,420.),face1_);
     // A place is on the head, at the dock or on a hoof, and never on two of them.
     for(int i=20;i<31*rounds;i++)ask_[i]=vec4(0.);
     float down_=(2.075-R.y)/(.245*foretop.y);
     if(R.x>1.10)ask_[20]=vec4((R.z-foretop.x*.055*down_)*95.-9.*down_,1.7+down_*.9,cloudOwn.x*3.,foretop.z>0.);
     else if(R.y<.14){
      float a=atan(R.z-sign(R.z)*.167,R.x-centre+.02),deep_=.0725+.40*(R.x-centre)-R.y;
      ask_[20]=vec4(R.x*420.,R.y*34.,R.z*420.,1.);ask_[21]=vec4(R.x*120.,R.y*20.,R.z*120.,1.);ask_[22]=vec4(a*64.,R.y*9.,3.,1.);ask_[23]=vec4(a*17.,R.y*4.,5.,1.);
      for(int i=0;i<2*rounds;i++){float d_=deep_+.0011*float(i);ask_[24+2*i]=vec4(a*1.7,d_*125.,7.,1.);ask_[25+2*i]=vec4(a*2.6,d_*310.,11.,1.);}
      ask_[28]=vec4(a*41.,R.y*5.,careNow.w,1.);ask_[29]=vec4(R*vec3(230.,40.,190.)+3.,R.y<.0275);ask_[30]=vec4(R*vec3(620.,90.,620.),R.y<.0275);
     }else if(R.x<-.79){
      ask_[20]=vec4(R.z*520.,R.y*16.,R.x*30.,1.);ask_[21]=vec4(R.z*300.,R.y*22.,9.,1.);ask_[22]=vec4(R.z*950.,R.y*80.,3.,1.);
      ask_[23]=vec4(R.z*210.+3.*cloudB,R.y*26.,R.x*40.,1.);ask_[24]=vec4(R*vec3(900.,700.,900.),1.);
     }
     float along_=R.x*.96+.28*(R.y-1.2)*step(.45,R.x);
     ask_[31]=vec4(along_*250.+2.*cloudC,R.y*26.,21.+R.z*60.,wet_&&grey1_);ask_[32]=vec4(along_*118.+1.5*cloudB,R.y*15.,33.+R.z*40.,wet_&&grey1_);
     for(int i=0;i<33*rounds;i++){told_[i]=.5;if(ask_[i].w>0.)told_[i]=cloud3(ask_[i].xyz);}
    }
    // Single hairs, from the drawn piece of hide (horse/short-hair.ts). The skin is seen from the side, from
    // above or from ahead, whichever it faces most, so that a hair is never stretched. which_ is the number of this
    // hair: with it a dark one stands among pale ones, and none is half one thing and half another.
    // From near a summer coat is a silky grain. Single hairs stand out only where they are long, thin on dark skin or turn: at a
    // whorl, over and round the eye, on the head of a grey (stand_). strand is the hair itself, for edges that are made of hairs.
    hideFine=0.;hideGlint=0.;hideLock=0.;float which_=.5,close_h=0.,far_h=0.,strand=0.,stand_=0.,fit_=0.;vec2 clump_=vec2(0.,.5);
    #if HIDE_RICH==0
    // The light coat has the locks alone, each looked up once: without them he was a horse of painted clay, and he is what one looks at all the time.
    {
     float shown=1.-smoothstep(.0110,.0240,px);far_h=smoothstep(.0022,.0042,px);
     if(shown*far_h>.01){vec3 gx=dFdx(R),gy=dFdy(R),G=abs(cross(gx,gy));G+=max(G.x,max(G.y,G.z))*vec3(.10,.10,-.10)*vec3(cloudB,cloudC,cloudB);
      vec3 o_=combed(G.z>=max(G.x,G.y)?2:G.y>=G.x?1:0,R,layAt,gx,gy,floor(clamp(log2(px/.00036)-.45,2.,5.)),true);hideLock=far_h*shown*clamp(1.7*o_.x,-1.,1.);which_=o_.z;}
    }
    #endif
    #if HIDE_RICH==1
    {
     // From four metres on a hair is finer than a point of the picture and the mean of many is flat: there he was polished chocolate.
     // What one sees in a photograph from there is locks, a point or two wide and as long as a finger is wide, and the light is made of them.
     float shown=1.-smoothstep(.0085,.0190,px);far_h=smoothstep(.0022,.0042,px);
     if(shown>0.){
      vec3 gx=dFdx(R),gy=dFdy(R),G=abs(cross(gx,gy));G=G/max(1e-14,max(G.x,max(G.y,G.z)))+vec3(.10,.10,-.10)*vec3(cloudB,cloudC,cloudB);
      // Where two views are equally good hairs of both lie between each other.
      float first_=max(G.x,max(G.y,G.z)),last_=min(G.x,min(G.y,G.z)),next_=G.x+G.y+G.z-first_-last_,two_=.5*smoothstep(.72,1.,next_/max(first_,1e-4)),size_=clamp(log2(px/.00036)-.45*smoothstep(1.08,1.22,R.x)*step(1.4,R.y),-1.2,2.6+2.6*far_h)+.85*far_h;
      int one_=G.z>=max(G.x,G.y)?2:G.y>=G.x?1:0,other_=one_==2?(G.y>=G.x?1:0):one_==1?(G.z>=G.x?2:0):(G.z>=G.y?2:1);
      vec3 found_=vec3(0.);for(int i=0;i<3*rounds;i++)if(i==0||(i==1?two_>.02:far_h>.01)){
       vec3 o_=combed(i==1?other_:one_,R,layAt,gx,gy,i==2?log2(px/.00036)-.45:size_,i==2);
       if(i==2)hideLock=o_.x;else found_=i==0?o_:mix(found_,o_,smoothstep(-.10,.10,(o_.z-found_.z)*.5+two_*1.2-.6));}
      close_h=shown*(1.-smoothstep(.0005,.0021,px));
      stand_=max(.8*whorlHere,smoothstep(.62,1.2,dot(coatTone,vec3(1.)))*mix(.35,.80,smoothstep(1.05,1.25,R.x)));strand=clamp(found_.x*shown,-.95,1.4);
      hideFine=strand*mix(.72,1.,stand_)*(1.-.45*far_h);hideGlint=.62*found_.y*shown*mix(.70,1.,stand_);hideLock=far_h*shown*clamp(3.2*hideLock,-1.6,1.6);which_=found_.z;
      // Between two and four metres every hair is one point of the picture. On a dark coat, which is black beside its shine, a lamp from ahead made frost of them.
      {float frost_=1.-.64*smoothstep(.0008,.0016,px)*(1.-smoothstep(.05,.16,dot(coatTone,vec3(1.))));hideGlint*=frost_;hideFine*=frost_;hideLock*=(.5+.5*frost_)*mix(.40,1.,smoothstep(.022,.055,dot(coatTone,vec3(1.))));strand*=frost_;}
      if(px<.006&&(rainOn>.02||mixOf.w>0.&&abs(dyed(R,0.))<.07)){clump_=clumped(one_,R,layAt,gx,gy);clump_.x*=smoothstep(.0021,.0007,px);} // from two metres the points are gone, or he wore bark
     }
    }
    #endif
    // Where a joint has closed the skin lies in folds (horse/creases.ts).
    creased(R,cloudA,px);foldUp+=faceRise(R,cloudB,hideFine,px)*(HIDE_RICH==1?1.:.6);hideAO*=(1.-.40*foldIn)*(1.-.45*lidFold_);
    // Horn below the coronet, tilted towards the heel.
    float coronet=.0725+.40*(R.x-centre)+.0020*cloudB;
    // The last hairs of the leg fall over the edge of the horn, each its own length.
    if(R.y<.12)coronet-=.0052*smoothstep(.35,.95,told_[20])*smoothstep(.0030,.0009,px)+.0022*told_[21];
    hideHorn=smoothstep(.0014+.5*px,-.0014-.5*px,R.y-coronet)*step(R.y,.14);
    float muzzle=smoothstep(1.375,1.455,R.x+.12*(1.52-R.y))*step(1.2,R.y);
    float tuft_=(mask.b-.5)*(1.-.35*muzzle)*(1.+.25*smoothstep(1.10,1.20,R.x)*step(1.4,R.y)),tone=.064*tuft_,shade_=mask.g*2.-1.; // tuft_ tears an edge, tone is what is left of it in the colour: laid on in full it was suede, clouds a hand wide
    // Plum over croup and shoulder and orange in the flank come from the photograph of one bay (tools/assets/horse/photo.py). Each of ours wears
    // them in his own measure, here more and there less, and on his other side not the same.
    // Every other horse wears the pattern of another bay (third channel of work.webp), and his skin shows a little more or less of what lies under it.
    float other_=step(.5,fract(dot(cloudOwn,vec3(3.71,1.37,2.23))));
    {float body_=1.-smoothstep(1.02,1.16,R.x)*step(1.4,R.y);if(other_>.5)shade_=mix(shade_,texture2D(workMap,vNormalMapUv).b*2.-1.,body_*(1.-smoothstep(.75,1.,R.x)));shade_*=mix(1.,.4*(.5+.80*told_[0]),body_);shade_+=.1*(told_[1]-.5)*body_*smoothstep(.7,1.,R.y);}
    // The lids are bare, dark and finely creased, and the hair begins little by little
    // a finger's width away. In front of the eye the dark runs on to its inner corner.
    float lids=0.,rimmed=0.,wetRim_=0.,wedge_=0.,throat_=0.,under_f=0.,inEar=smoothstep(-.012,.016,dot(vec3(R.xy,abs(R.z))-vec3(1.1604,2.0442,.0893),vec3(.6716,.6861,.2798)))*step(1.94,R.y); // up along the shell from its root, not the poll between the two
    if(R.x>1.15&&R.y>1.4){
     vec3 e_=R-vec3(1.2594,1.8473,sign(R.z)*.1092);vec2 a_=vec2(dot(e_.xy,vec2(-.911,.412))+.003,dot(e_.xy,vec2(.412,.911))+.0005)*1000.;
     float r_=length(a_/vec2(29.,17.));lids=(1.-smoothstep(1.10,1.62,r_+.16*cloudB+.12*tuft_+.30*hideFine))*step(.05,abs(R.z))*mix(1.,.72,smoothstep(3.,-3.,a_.y));rimmed=(1.-smoothstep(.98,1.12,r_))*step(.05,abs(R.z));
     // In the furrow behind the eye the baked shade was so deep that the hair in it glowed orange.
     hideAO=max(hideAO,.66*smoothstep(1.,1.14,r_)*smoothstep(3.4,2.4,r_)*smoothstep(8.,18.,a_.x));
     // Along the lower lid it is wet. At the lower corner the lids run on forwards into a dark, bare wedge as long as a finger is wide.
     wetRim_=smoothstep(.90,.98,r_)*smoothstep(1.17,1.07,r_)*smoothstep(.15,-.35,a_.y/17.)*step(.05,abs(R.z));
     {float go_=-24.-a_.x,half_=mix(9.,2.5,clamp(go_/21.,0.,1.));wedge_=smoothstep(-3.,3.,go_)*smoothstep(23.,15.,go_+4.*cloudB+3.*tuft_)*smoothstep(half_+2.5,half_-2.,abs(a_.y+4.+.22*go_)+2.*cloudB)*step(.045,abs(R.z));lids=max(lids,.95*wedge_);}
     // Inside the nostril the skin is naked, damp and flesh-coloured, and dark where it goes deep.
     throat_=smoothstep(.30,.60,deepAt.x)*smoothstep(.062,.052,length(R-vec3(1.4236,1.5135,sign(R.z)*.0503)));
     // The naked rim of the lids is as wide as a pencil. Broader it was a ring of make-up round the eye; beyond it the hair is only thin.
     {float ring_=1.-smoothstep(1.06,1.30,r_+.10*cloudB+.14*hideFine);lids=max(min(lids,ring_+.30*lids),.62*wedge_);}
    }
    // Under the forelock it is dark: the hair stands off the forehead between the ears, comes down to it lower and ends in locks
    // with light between them. foretop: to which side it falls, how long it is, and whether it hangs loose at all.
    if(foretop.z>0.&&R.x>1.10&&R.y>1.60){
     float down_=(2.075-R.y)/(.245*foretop.y),out_=R.z-foretop.x*.055*down_,lock_=told_[20]-.5;
     under_f=foretop.z*smoothstep(-.12,.10,down_)*smoothstep(1.22+1.1*lock_,.25+1.1*lock_,down_)*smoothstep(1.62,1.74,R.y)*smoothstep(mix(.052,.088,clamp(down_,0.,1.)),.022,abs(out_)+.030*lock_);
     // On a black one there is only shine to be shaded, and black hair on black hair is no darker: with the full shade the light on
     // his forehead ended in a straight edge from eye to eye, where shade and shadow stopped together.
     under_f*=mix(.35,1.,smoothstep(.004,.030,dot(coatTone,vec3(.3,.6,.1))));hideAO=min(hideAO,1.-.58*under_f);
    }
    // Where the hair of the head is so thin that the skin shines through: round the eye, most before and over it, in the
    // hollow over it, along the bone of the cheek and down to the nostrils.
    float thinAt_=0.;
    if(R.x>1.12&&R.y>1.4){
     vec2 e_=eyed(R)*vec2(1./29.,1./19.);float far_=length(e_+vec2(.22,-.10));
     thinAt_=clamp(max(max(smoothstep(2.9,1.15,far_+.35*cloudB),.75*smoothstep(1.24,1.42,R.x+.12*(1.52-R.y)+.02*cloudA)),.62*exp(-dot((R.xy-vec2(1.206,1.908))*vec2(42.,46.),(R.xy-vec2(1.206,1.908))*vec2(42.,46.))))*max(smoothstep(.014,.044,abs(R.z)),smoothstep(1.33,1.46,R.x+.03*cloudB)),0.,1.);
    }
    // Black hairs stand singly among the brown ones where the points begin.
    // From two metres a single black hair is no more than a speck of dirt: there the edge is soft.
    // Where the mane is plaited its roots are combed over the crest (horse/crest-band.ts), and the skin between them is as dark as they are.
    // Its edges are combed, too, even and firm, and lie just inside of theirs.
    float combed_=0.;
    if(plaitedOf>.5&&R.y>1.40+.60*R.x&&R.x>.2){float rag_=.004*(dn(vec3(R.x*300.,R.y*300.,R.z*40.))-.5)+.0015*(dn(vec3(R.x*70.,R.y*70.,R.z*30.))-.5),slim_=.66+.34*smoothstep(.402,.49,R.x);combed_=smoothstep(-.0340,-.0310,R.z/slim_+rag_)*smoothstep(.0270,.0240,R.z/slim_+rag_)*smoothstep(.402,.42,R.x+4.*rag_)*(1.-.55*smoothstep(.10,.30,coatTone.g));mask.r=combed_;} // under the hair of a grey the skin is half as dark, or its edge was a fern on white
    // Loose hair covers its own roots but for the outermost, and there the skin is no broader than they are.
    else if(R.y>1.40+.60*R.x&&R.x>.2&&R.x<1.08)mask.r*=smoothstep(-.0215,-.0125,R.z+.006*(dn(vec3(R.x*300.,R.y*300.,R.z*40.))-.5));
    float dark=clamp(mask.r*reachOf.x,0.,1.),apart_=mix(1.,.22,smoothstep(.0009,.0030,px));dark=clamp(dark+4.*dark*(1.-dark)*apart_*(.34*hideFine+.55*tuft_+.10*cloudC),0.,1.);
    // A grey horse has black skin, a cream one pink.
    float warm_=(coatTone.r-coatTone.b)/max(.001,coatTone.r),greyish=smoothstep(.09,.22,coatTone.g)*smoothstep(.26,.12,warm_),pink_=smoothstep(.34,.42,coatTone.b)*smoothstep(.16,.30,warm_);
    float pale=clamp(shade_*reachOf.y,0.,1.),sooty=(1.-exp(-1.30*max(0.,-shade_)*shadeOf.x))*(1.-.60*smoothstep(.09,.17,dot(coatTone,vec3(.3,.6,.1)))); // it nears its depth and never gets there: cut off at one it was a stain with an edge on the quarter of a buckskin
    // The slopes of the muscles, and how far a place stands out from what is round it.
    // The skin lies loose on them. When the hind leg goes back, hip, stifle and the long muscles
    // go with it and the skin stays a thumb's breadth behind, and so over the shoulder: the forms are
    // looked up where they have got to under this hair.
    vec2 formAt=vNormalMapUv;
    {
     float half_=step(0.,R.z),slide_=R.x<0.?.015*(mix(bend_[${bendAt('web',false)}],bend_[${bendAt('web',true)}],half_)-mix(bend_[${bendAt('flank',false)}],bend_[${bendAt('flank',true)}],half_))*smoothstep(-.28,-.45,R.x)*smoothstep(.74,.92,R.y)
      :.013*mix(bend_[${bendAt('elbow',false)}],bend_[${bendAt('elbow',true)}],half_)*smoothstep(.36,.50,R.x)*smoothstep(1.02,.84,R.x)*smoothstep(.95,1.10,R.y);
     if(abs(slide_)>.0008&&px<.02){
      vec3 gx=dFdx(R),gy=dFdy(R),go_=vec3(slide_,-.25*slide_,0.);float a_=dot(gx,gx),b_=dot(gx,gy),c_=dot(gy,gy),det_=a_*c_-b_*b_;vec2 h_=vec2(dot(go_,gx),dot(go_,gy));
      if(det_>1e-5*a_*c_){vec2 by_=clamp(vec2(c_*h_.x-b_*h_.y,a_*h_.y-b_*h_.x)/det_,-40.,40.);vec2 to_=dFdx(vNormalMapUv)*by_.x+dFdy(vNormalMapUv)*by_.y;if(dot(to_,to_)<.0004)formAt+=to_;}
     }
    }
    // Two horses lie in the pictures: one at rest and one with every muscle as hard as it gets, dry, with
    // sharp grooves and bundles of fibres (tools/assets/horse/muscle.py). tense_ says for this place how hard the
    // muscle under it works at this moment (horse/muscles.ts, horse/flex.ts), and the skin goes from one to the other
    // and back in every stride. A fit horse in work never gets quite as smooth again as he stood in the stable.
    float work_=max(smoothstep(.08,.64,tense_),.08+.20*clamp(hideMotion.y,0.,1.));
    vec3 form=textureGrad(formMap,formAt,dFdx(vNormalMapUv),dFdy(vNormalMapUv)).rgb*2.-1.;form.b*=1.+.12*work_;form.xy=mix(form.xy,textureGrad(workMap,formAt,dFdx(vNormalMapUv),dFdy(vNormalMapUv)).rg*2.-1.,work_);
    // What is broad in the light of the photograph was its sky, laid into the coat it was a stain on no form. The edges stay, and a little firmer.
    vec3 broad_=textureLod(formMap,formAt,5.).rgb*2.-1.;vec2 edge_=form.xy-broad_.xy;float body2_=1.-smoothstep(1.02,1.16,R.x)*step(1.4,R.y);
    form.b-=.40*broad_.b*body2_;form.xy+=.4*mix(1.2,.75,fract(cloudOwn.z*5.3))*edge_*body2_;hideForm=form.b;
    // The same slopes a finger wide: muscles and their borders without hair, vessel or fold. The shine lies on these (lean2_).
    vec3 calm2_=textureLod(formMap,formAt,3.4).rgb*2.-1.;calm2_.b-=.40*broad_.b*body2_;hideCalm=calm2_*vec3(.75,.75,1.);
    // One photograph is a clean light only at this size. What is finer in it is half dirt.
    hideForm=mix(hideForm,calm2_.b,.42*body2_);
    // Between two grooves a living horse is calm. What eleven horses share is strong in these maps, what one photograph had by chance is
    // weak and lay on him as smoke: a cloud on the neck, whirls on the shoulder. What is strong stays, a seventh of the rest.
    {vec4 firm_=mix(vec4(1.),mix(vec4(.14),vec4(1.),smoothstep(vec4(0.),vec4(1.,1.,.7,.42),vec4(abs(hideForm),abs(hideCalm.z),length(form.xy),length(hideCalm.xy)))),body2_);
     hideForm*=firm_.x;hideCalm*=vec3(firm_.ww,firm_.y);calm2_.xy*=firm_.w;form.xy*=firm_.z;}
    // Skin and sinew lie tight over knee and hock, and on black hair a bone needs more of a slope to be seen. Pale hair scatters
    // the light and does it everywhere.
    float light_=dot(coatTone,vec3(.3,.6,.1)),straw_=step(.8,reachOf.x)*smoothstep(.09,.16,light_)*(1.-greyish);
    // On straw every groove is seen twice, as a slope and as soot: with all of it he had lumps on the croup and smears on the thigh.
    form.xy*=1.-.45*straw_;hideForm*=1.-.5*straw_;
    // In the armpit two skins lie on each other, and the maps have teeth along that fold: with the foreleg ahead it opens, and
    // there was a dark notch with a torn edge. Where no air is, no muscle has a slope.
    if(R.x>.3&&R.x<.8&&R.y<1.12)form.xy*=smoothstep(.30,.72,hideAO);
    hideRise=form.xy*.62*(1.12+.30*work_)*(1.-.45*rainOn)*mix(1.20,1.,smoothstep(.62,.98,R.y))*mix(1.,.95,smoothstep(.05,.30,light_))*mix(1.,1.15,smoothstep(1.10,1.18,R.x)*step(1.4,R.y));
    hideAO*=1.-(.3+.06*work_)*smoothstep(.05,.70,-hideForm);
    // Veins fill with work and stand up under the skin. What is fine in the map of forms and
    // gone in its smaller sizes is a vein or the edge of a sinew, the rest is muscle.
    // They rise as he gets hot (horse/sweat.ts), long before he drips: below the crest of the cheek, on neck and
    // shoulder and in a net over the belly, and on a horse that comes out of the ring they stand like cords.
    {float full_=max(.30*smoothstep(.05,.60,hideMotion.y),smoothstep(.05,.85,sweatNow.z));if(full_>0.){vec2 vein_=clamp(form.xy-calm2_.xy,-.44,.44);hideRise+=vein_*full_*1.72*(1.-.35*light_)*smoothstep(.006,.0025,px);}}
    // The skin in front of the blade slides in folds when the leg goes back. On a horse that
    // goes forward they are drawn smooth: left as deep as they were built they stood there as
    // pale stripes in the sun.
    {vec2 fold_=(R.xy-vec2(.60,1.53))*vec2(4.6,5.2);float g_=.30*exp(-dot(fold_,fold_));hideRise*=1.-g_;hideForm*=1.-.8*g_;}
    // Where the hair is pale it is also short and thin.
    hideThin=pale*(1.-dark);hideTuft=.10*tuft_+.10*hideFine;
    // The shine gathers on the ridges. Between them the colour is clear.
    hidePatch=mix(.74,1.10,smoothstep(-.60,.60,hideCalm.z));
    vec3 dye=mix(coatTone,paleTone,pale*(.86+.5*tone));
    // The back is darker than the barrel, hair by hair.
    dye*=mix(vec3(1.),vec3(.47,.41,.38),clamp(sooty*(1.+.7*tone+.30*hideFine),0.,1.));
    // Hair parts over a ridge and closes in a groove, where it looks deeper and redder.
    // Pale hair lets the light through and hides most of it.
    dye*=mix(vec3(1.),mix(vec3(.88,.85,.83),vec3(1.04,1.05,1.06),smoothstep(-.70,.66,hideForm)),mix(1.,.46,smoothstep(.05,.36,dot(dye,vec3(.3,.6,.1)))));
    // What the lens saw of light and dark on the skin of living horses, beside what our own lights make of its slopes: the hall is lit from all sides
    // and would show half of it. On the coat it is laid as a deeper and a clearer brown, and the grain of the hair, dapples and creases with it.
    {float body_=1.-.3*smoothstep(1.02,1.16,R.x)*step(1.4,R.y);body_*=mix(1.,.58,smoothstep(.028,.065,light_))*mix(1.,.24,smoothstep(.10,.34,light_));dye*=exp(body_*vec3(1.,1.08,1.12)*(mix(hideForm<0.?.45:.30,.60,dark)*hideForm+mix(1.+.9*smoothstep(1.10,1.19,R.x)*step(1.4,R.y),.1,body2_)*tuft_*(1.-.35*dark)));} // with less the light coat was cast in one piece under lamps: no shoulder blade, no edge of a muscle
    dye*=mix(vec3(1.),vec3(.74,.67,.63),foldIn*(1.-.5*smoothstep(.10,.36,light_)));
    // The face is no sheet of one brown. Down the front of it, over forehead and nasal bone, the hair is darker,
    // over the cheek and round the eye it is thin, and it deepens towards the muzzle and in every hollow of the bone.
    float face_=smoothstep(1.10,1.19,R.x)*step(1.4,R.y);
    if(face_>0.){
     float back_=1.30+(1.88-R.y)*.40-R.x,front_=smoothstep(.060,.004,back_),low_=smoothstep(1.78,1.60,R.y),calm_=1.-.55*smoothstep(.06,.30,light_);
     dye*=mix(vec3(1.),vec3(.40,.35,.33),under_f*(1.-.45*light_));
     dye*=mix(vec3(1.),mix(vec3(1.05,1.08,1.08),vec3(.66,.63,.64),clamp(.85*front_+.55*low_-.55*smoothstep(-.02,.45,hideForm)+.75*smoothstep(.0,.42,-hideForm),0.,1.)),face_*calm_);
    }
    // A buckskin is straw with soot in it and no custard: seen beside photographs he was too yellow and too clean.
    {dye=mix(dye,dot(dye,vec3(.3,.6,.1))*vec3(1.24,.96,.63),.45*straw_);dye*=1.-straw_*(.30*smoothstep(.10,.75,sooty)+.10*smoothstep(-.1,.4,cloudA)+.16*smoothstep(.05,-.45,hideForm));}
    // Pale hair is thin on the head and lies on dark skin: a white horse is grey there beside a white wall, and only so is there
    // room left above it for the light on brow, cheek and nose. It was one white sheet.
    dye*=1.-smoothstep(.16,.34,light_)*(.50*face_+.26*(1.-face_)*smoothstep(.70,1.05,R.x)*step(1.2,R.y));
    // The short coat of a clipped horse is even. What is left is a breath over the large forms, less
    // on pale hair, where every cloud looks like dirt.
    {float calm_=mix(1.,.42,smoothstep(.06,.30,light_));dye*=1.+.05*cloudA*calm_;}
    if(${dappled}){
     // No two are of one size, none is a circle, and they come in flocks: here crowded and
     // clear, a hand further on hardly to be guessed at. On the croup they are small and lie
     // along the slope, on the belly they run together.
     float flock=told_[10],big=mix(.80,1.22,told_[11]);
     vec3 q=R*vec3(15.5,18.5,14.)*big+.70*vec3(cloudA,cloudB,cloudA)+.32*vec3(cloudB,cloudA,cloudB);vec2 c=cells(q);
     // Round pale centres that run together where the coat has whitened. Their edge is hair,
     // short dark ends over long pale ones, and never a line.
     float ragged=.26*cloudB+.18*tuft_+.16*hideFine+.08*cloudC;
     float disc=smoothstep(.86,.02,c.x+ragged)*(.62+.38*smoothstep(-.10,.60,c.y-c.x+.4*ragged));
     float where=smoothstep(.70,1.05,R.y)*(1.-smoothstep(.72,1.12,R.x))*(.66+.34*smoothstep(.40,-.50,R.x))*(.78+.9*cloudA)*mix(.22,1.,smoothstep(.26,.66,flock));
     float leg=smoothstep(1.02,.55,R.y);
     // Dark hair is left as a net between the discs, thin where they meet.
     dye*=mix(1.+.06*dapples.x,1.08-.80*dapples.x+1.18*dapples.x*disc,clamp(where,0.,1.)*.92);
     dye=mix(dye,mix(darkTone*3.,vec3(.12,.115,.118),step(.1,coatTone.b))*(1.+.8*cloudA),leg*dapples.y);
     dye*=1.+.35*tone*step(.001,dapples.y);
    }
    dye=mix(dye,darkTone*(1.+.5*cloudA),dark);
    // A stripe down the back, bars over the knees and hocks and a faint
    // shadow across the withers, as on wild horses.
    if(mixOf.z>0.){
     // The stripe is three fingers wide and clear. The bars are shadows: broad, a finger or two
     // apart, dark in front and gone at the back of the leg, never a hard line.
     float eel=smoothstep(.034,.016,abs(R.z)+.0035*cloudB)*smoothstep(1.34,1.42,R.y)*smoothstep(1.08,.95,R.x);
     float wave_=.5+.5*sin(R.y*112.+2.2*cloudA+1.1*cloudB+7.*abs(R.z)),shank_=front>.5?R.x-.60:R.x+.78;
     float bars=wave_*wave_*smoothstep(.36,.47,R.y)*smoothstep(.86,.66,R.y)*(.55+.45*smoothstep(-.03,.05,shank_));
     float cross_=smoothstep(.085,.0,abs(R.x-.40-.10*(1.62-R.y)))*smoothstep(1.24,1.60,R.y)*smoothstep(1.76,1.66,R.y);
     dye=mix(dye,darkTone*1.35,clamp(eel*.94+bars*.66+cross_*.40,0.,1.)*mixOf.z);
    }
    // White hairs stand singly among the coloured ones on the body. The
    // head, the points and a wedge above each knee keep their colour.
    if(mixOf.x>0.){
     float at_=smoothstep(.70,.92,R.y+.05*cloudA-.10*abs(R.z))*(1.-smoothstep(.90,1.10,R.x+.35*(R.y-1.6)+.05*cloudA))*(1.-dark*.9);
     float each_=smoothstep(.62-.52*mixOf.x,.92-.42*mixOf.x,.5+.42*hideFine+.55*tuft_+.35*cloudC);
     float far_=mixOf.x*.66*(1.+.20*cloudA+.20*cloudB+.5*tuft_);
     float white_=at_*clamp(mix(far_,each_*.86,clamp(1.-px*520.,0.,1.)*.66),0.,.90);
     dye=mix(dye,vec3(.44,.418,.395),white_);
    }
    // Specks of rust no larger than a lentil, in drifts.
    if(mixOf.y>0.){
     vec3 q=R*vec3(118.,96.,112.)+1.4*vec3(cloudB,cloudC,cloudB);vec2 c=cells(q);float pick_=h1(floor(q)+7.);
     float drift_=smoothstep(-.06,.46,.8*cloudA+.45*(told_[12]-.5)+1.0*(told_[13]-.5)+.12*smoothstep(.2,1.1,R.x)); // a handful here, none a hand further on
     float speck=smoothstep(.40,.20,c.x+.10*cloudC)*step(mix(.86,.44,smoothstep(.2,1.,mixOf.y)),pick_+.25*drift_-.1)*drift_*(1.-dark);
     dye=mix(dye,mix(vec3(.150,.058,.026),vec3(.075,.036,.024),h1(floor(q)+3.)),speck*.90*(1.-pow2(1.-mixOf.y)));
    }
    // Sun-bleached tips and shadowed roots along each strand.
    // On a pale coat a dark gap between two hairs shows more: clipped hair, not a winter coat.
    // From near the gaps between the hairs are deep and the tips pale; with the distance the two run together.
    dye*=clamp(1.+.80*tone,.4,1.8)*exp2(mix(mix(.62,.46,smoothstep(.10,.24,coatTone.g)),1.10,close_h)*hideFine);
    // From the rail the hairs run together into locks, a shade lighter and a shade darker, and a horse in good flesh has dapples: paler
    // and darker places as large as a coin that one sees best in the shine.
    fit_=0.;
    {float where_=smoothstep(.72,1.,R.y)*(1.-smoothstep(1.02,1.16,R.x))*(1.-dark)*(1.-hideWhite);fit_=where_*(smoothstep(.22,.80,told_[2])-.5);
     dye*=exp2(.10*hideLock)*(1.+vec3(.15,.19,.13)*fit_*(1.-.6*smoothstep(.12,.34,light_)));}
    // No coat is made of one kind of hair. On a bay every eighth has a black tip, on a buckskin a sooty one, a black horse has
    // brown ones, and on a grey the last dark hairs stand singly in the white: most of them round the eye, in the hollows
    // of the head and towards the muzzle, where the slate skin shines through as well.
    {
     float grey_=greyish*smoothstep(.20,.34,light_),share_=mix(.13+straw_*(.07+.22*sooty),.07+.42*thinAt_,grey_)*(1.-dark)*(1.-.8*pink_);
     vec3 other_h=mix(dye*mix(vec3(.40,.36,.34),vec3(1.7,1.25,1.0),smoothstep(.04,.012,light_)),vec3(.026,.023,.022),grey_);
     dye=mix(dye,other_h,mix(.62*share_,mix(.40,.80,max(stand_,grey_))*smoothstep(1.-share_,1.06-share_,which_),close_h));
    }
    // White markings show pink skin where the hair is thin.
    // The edge of a mark is a border a centimetre wide in which white and coloured hairs stand among each other: d says how far a place lies outside, in
    // metres, and every hair is the one or the other by its number. Torn as a line it was a cut-out with teeth.
    // Along the lay whole tufts, as thin as a straw and a finger's width long, lie over the border and point the way the hair runs: down the leg, down
    // the face and outwards. comb_ is how far they reach.
    float comb_=.0090*(told_[3]-.5)+.0080*(told_[4]-.5);
    #define HAIRED(d) haired_((d)+comb_,which_,close_h,strand,far_h)
    float edge=limb+.016*cloudB+.010*tuft_+.012*cloudA-.02*(R.x-centre)+step(.2,limb)*(.085*(told_[5]-.5)-.10*(R.x-centre));
    hideRing=0.;hideShorn=0.;hideWhite=limb>0.?HAIRED(R.y+.0060*hideFine-edge-step(.3,limb)*(.030*cloudA+.014*sin(atan(R.z-sign(R.z)*.167,R.x-centre)*2.+1.)))*step(R.y,.7):0.;
    // Black spots in the white over the hoof. The horn below each is striped with it.
    if(limb>0.&&R.y<.135){
     float many_=front>.5?(side<.5?sockSpot.y:sockSpot.w):(side<.5?sockSpot.x:sockSpot.z),a_=atan(R.z-sign(R.z)*.167,R.x-centre+.02)*1.75+limb*31.,n_=floor(a_),o_=h1(vec3(n_,limb*50.,side+2.*front));
     if(o_<many_*.34){
      float up_=R.y-coronet-.003-.013*h1(vec3(n_,7.,limb*50.)),wide_=.0045+.0055*h1(vec3(n_,9.,limb*50.));vec2 q_=vec2((a_-n_-.5-.3*(o_-.3))*.030,up_);
      float spot_=smoothstep(1.35,.45,length(q_/vec2(wide_*1.5,wide_*.9))+1.1*cloudC+.7*cloudB);
      hideWhite*=1.-.80*spot_;
     }
     // Horn grows down from the hair: under one of the spots a dark stripe runs all the way to the iron, soft at its sides. Never more than one, or it was a hand with grey fingers.
     if(many_>.28&&R.y<coronet+.004){float at_=(h1(vec3(limb*50.,3.,side+2.*front))-.5)*2.2,w_=.0045+.0060*h1(vec3(5.,limb*50.,side)),d_=(atan(R.z-sign(R.z)*.167,R.x-centre+.02)-at_)*.062;hideWhite*=1.-.80*smoothstep(1.5,.35,abs(d_)/w_+.5*cloudC+.35*cloudB);}
    }
    float bridge=smoothstep(1.17,1.21,R.x)*step(1.4,R.y);
    float pied=0.;
    if(mixOf.w>0.){
     float d=dyed(R,.030*cloudA+.016*cloudB+.007*cloudC+.010*tuft_);
     // Nobody drew this edge. It is made of hairs: small points of one colour lie across the other for half a centimetre, along the
     // lay, and between them single hairs. Each hair is one or the other and never half.
     float edge_=d+.0040*tuft_+.0070*(clump_.y-.5)*smoothstep(.0045,.0015,px)+mix(.0080*strand,.0160*(which_-.5)+.0030*strand,close_h);
     pied=smoothstep(-1.,1.,edge_/mix(.0055,.0016,close_h));
     // The dark skin reaches a finger's width under the white hair and shines through it: a narrow band, blue as slate.
     hideShorn=smoothstep(.0150,.0050,d+.005*(which_-.5)*close_h)*pied;
     hideWhite=max(hideWhite,pied);
    }
    float ragged=.012*cloudB+.009*tuft_+.005*cloudC+.010*(told_[6]-.5);
    // White hairs thin out among the brown along the edge of the star.
    float star=(.0315-.0045*own_.z)/.0315*length(vec2(R.z*(1.05+.30*own_.y)+.005+.007*own_.x+.010*cloudA,(R.y-1.925-.012*own_.y)*(.66+.22*own_.x)+.22*abs(R.z)-.012*cloudA))+ragged*.75+.014*tuft_;
    hideWhite=max(hideWhite,blaze.x*bridge*HAIRED(star-.0225));
    float width=.010+.016*exp(-900.*(R.y-1.93)*(R.y-1.93))+.006*smoothstep(1.62,1.54,R.y)+.004*sin(R.y*21.);
    hideWhite=max(hideWhite,blaze.y*bridge*HAIRED(abs(R.z+.004*sin(R.y*17.+cloudOwn.x)+.004*own_.y)-width*(1.+.3*own_.z)+ragged)*smoothstep(1.985,1.955,R.y+.4*abs(R.z))*smoothstep(1.475,1.50,R.y));
    // A blaze widens between the eyes and over the nostrils and is never even.
    float broad=blaze.z*(.021+.012*exp(-500.*(R.y-1.93)*(R.y-1.93))+.010*smoothstep(1.64,1.52,R.y)+.004*sin(R.y*13.+1.)),shift=.006*sin(R.y*11.+cloudOwn.x)+.003*sin(R.y*29.+cloudOwn.y)+.005*own_.x;broad*=1.+.22*own_.z;
    if(blaze.z>0.)hideWhite=max(hideWhite,smoothstep(1.12,1.18,R.x)*step(1.34,R.y)*HAIRED(max(abs(R.z+shift)-broad+ragged*(.8+.5*blaze.z),R.y+.5*abs(R.z)-.01*blaze.z+1.6*ragged-1.985)));
    hideWhite=max(hideWhite,blaze.w*bridge*HAIRED(length(vec2(R.z-.006,(R.y-1.555)*.7))+ragged-.0190));
    dye=mix(dye,vec3(.58,.545,.49)*clamp(1.+1.1*tone+.34*hideFine,.5,1.25)*mix(vec3(1.),vec3(.46,.495,.535)*(1.+.35*strand),.80*hideShorn),hideWhite);
    // Along the edge dark skin lies under white hair and shows through it, a narrow blue-grey border.
    dye*=mix(vec3(1.),vec3(.60,.64,.70),2.6*hideWhite*(1.-hideWhite)*smoothstep(.30,.95,hideWhite));
    // Down on the nose the white hair is as thin as down, and the skin under it is pink, in patches and most on the lip.
    {float nose_=smoothstep(1.325,1.425,R.x+.12*(1.52-R.y)+.05*cloudB)*step(1.2,R.y);dye=mix(dye,vec3(.43,.235,.195)*(1.+.5*tone+.25*hideFine),hideWhite*nose_*(1.-greyish)*clamp(.52+1.5*cloudB+.9*cloudC-.35*strand,.12,.86));}
    // Pink skin shines through where the white hair is thinnest, over the hoof and in the pastern.
    dye=mix(dye,dye*vec3(1.05,.76,.71),hideWhite*step(R.y,.7)*smoothstep(.19,.085,R.y+.02*cloudA)*.55);
    // Where the hair turns it stands up and parts: a dark eye, and round it light and shade.
    // From across the ring a whorl is no line: there it was a sickle on the neck.
    dye*=1.-.34*whorlHere*whorlHere*whorlHere*(1.-.6*light_)+mix(.20,.05,smoothstep(.0009,.0024,px))*dot(whorlTurn,vec2(.6,.8))*(1.-whorlHere*whorlHere);
    scarred(R,cloudC+.8*hideFine+.5*cloudB);foldUp+=scarHigh;
    dye=mix(dye,vec3(.40,.365,.32)*(1.+.8*tone+.4*hideFine),scarHere*clamp(.46+.5*hideFine+.7*tone,.12,.78)*mix(1.,.45,smoothstep(.0015,.0040,px)));dye=mix(dye,vec3(.040,.029,.027)*(1.+.8*cloudC),scarBare*.85);
    dye=mix(dye,vec3(.50,.47,.43)*(1.+.7*tone+.3*hideFine),saddled(R,hideFine*smoothstep(.0045,.0010,px),2.*cloudC+tone)*.80);
    // Short hair on a white leg parts over the skin and holds the dust of the yard.
    float shank=hideWhite*step(R.y,.7);
    if(shank>0.){float streak=told_[14]-.5,worn_=smoothstep(.30,.05,R.y-.03*cloudA);dye*=1.+shank*(.34*streak+.20*cloudC+.16*cloudA-.12);dye=mix(dye,dye*vec3(.88,.80,.70),shank*worn_*clamp(.45+cloudB+.8*streak,0.,1.));}
    // What the clippers have left (horse/shorn.ts).
    hideShorn=0.;${shornBody}    // Quarter marks: the hair of the croup combed against its lie, square by
    // square. Only the light tells them from the rest.
    hideBrush=0.;
    if(${plain?'false':'groomed.y>0.'}){
     if(groomed.y<1.5){
      vec2 u=vec2(-R.x-.67,R.y-1.45),g=vec2(u.x+.28*u.y,u.y-.28*u.x)/.037,k=smoothstep(.5,.45,abs(fract(g)-.5));
      hideBrush=(mod(floor(g.x)+floor(g.y),2.)*2.-1.)*k.x*k.y*smoothstep(.168,.160,abs(u.x)+abs(u.y)*1.05);
     }else{
      float t=abs(fract((R.y-1.05)/.115)-.5)*2.;
      hideBrush=smoothstep(-.004,.004,-.62-.15*t-R.x)*smoothstep(1.05,1.08,R.y)*smoothstep(1.56,1.52,R.y);
     }
     hideBrush*=(1.-.4*hideShorn)*smoothstep(-.35,-.42,R.x);
     dye*=1.+.15*hideBrush;
    }
    // Bare skin inside the nostrils, on the lips and round the eye.
    // Round it the hair is as short as velvet and swallows the light.
    hideVelvet=max(max(muzzle,.85*smoothstep(1.335,1.415,R.x+.12*(1.52-R.y))*step(1.2,R.y)),.5*dark*step(1.05,R.y));
    hideBare=clamp(max(.62*muzzle*smoothstep(.55,1.,mask.r),.55*lids*(1.-hideWhite))+(1.-smoothstep(.10,.32,hideAO))*step(1.2,R.x),0.,1.);
    vec3 skin=mix(vec3(.026,.021,.021),vec3(.33,.155,.125),hideWhite*.8);
    dye=mix(dye,skin,hideBare*.65);
    dye=mix(dye,mix(vec3(.0105,.0085,.0085),vec3(.17,.085,.070),hideWhite*.6)*(1.+.5*tone),lids*.90);
    // Before and over the eye skin as dark as slate shines through the hair of every horse.
    dye=mix(dye,mix(vec3(.036,.026,.023),dye*.45,step(.14,light_)),.60*smoothstep(.42,1.,thinAt_+.12*hideFine)*smoothstep(1.36,1.30,R.x)*(1.-hideWhite)*(1.-pink_)*smoothstep(.02,.05,light_));
    dye*=mix(vec3(1.),vec3(.40,.36,.35),lidFold_*(1.-.35*smoothstep(.10,.36,light_)));dye*=1.-.45*max(wedge_,wetRim_);
    // Peach skin: a bloom of short grey hair over the dark, thinnest on the lips.
    dye=mix(dye,vec3(.0375,.0315,.0290)*(1.+.7*tone+.75*hideFine+.22*cloudB),muzzle*(1.-hideWhite)*(1.-throat_)*(1.-.45*smoothstep(1.462,1.440,R.y))*mix(.20,.58,smoothstep(.012,.08,dot(coatTone,vec3(.3,.6,.1)))));
    // The lips themselves are naked and grey-brown on every coat, red ones too.
    dye=mix(dye,vec3(.052,.036,.033)*mix(.34,1.,smoothstep(.012,.075,light_))*(1.+.6*tone+.3*cloudB),max(muzzle,smoothstep(1.325,1.365,R.x+.02*cloudB)*step(1.2,R.y))*(1.-hideWhite)*(1.-greyish)*(1.-pink_)*smoothstep(1.482,1.452,R.y+.014*cloudB+.010*tuft_)*.86);
    // So is the wing of the nostril, all round the hole, and a finger's width along the lips to their corner.
    if(R.x>1.27&&R.y>1.4&&R.y<1.60){
     vec2 l_=R.xy-vec2(1.300,1.522);float edge_=.010*cloudB+.016*tuft_+.004*(which_-.5),wing_=smoothstep(.050,.024,length((R-vec3(1.405,1.510,sign(R.z)*.054))*vec3(1.,.85,1.))+edge_),
      line_=smoothstep(-.012,.012,dot(l_,vec2(.727,-.687)))*smoothstep(.022,.006,abs(dot(l_,vec2(.687,.727)))+edge_);
     dye=mix(dye,vec3(.058,.043,.040)*mix(.34,1.,smoothstep(.012,.075,light_))*(1.+.7*tone+.5*hideFine),max(.82*wing_,.62*line_)*(1.-hideWhite)*(1.-greyish)*(1.-pink_)*(1.-throat_));
    }
    {
     float nose_=smoothstep(1.352,1.425,R.x+.12*(1.52-R.y)+.012*cloudB)*step(1.2,R.y)*(1.-throat_)*(1.-hideWhite);
     // The skin of a grey is slate, and so are lips and nostrils. Up the nose the white hair closes over it: first singly, then in small
     // tufts with skin between them, and never as a shadow that fades.
     // It takes a hand's breadth: single dark hairs among the white first, then as many as white ones, then skin. With a border two fingers wide he had been dipped in paint.
     float up_n=R.x+.16*(1.52-R.y)+.05*smoothstep(1.500,1.455,R.y)+.055*cloudA+.030*cloudB-.034*smoothstep(.045,.0,abs(R.z))*smoothstep(1.44,1.36,R.x)+.05*tuft_,thin_=smoothstep(1.285,1.480,up_n),motley_=smoothstep(-.26,.26,thin_*1.40-.20-mix(.5+.62*(which_-.5)*(1.-.5*far_h)+.35*(told_[8]-.5),which_,.55*close_h));
     dye=mix(dye,vec3(.047,.0435,.0455)*(1.+.8*tone+.5*cloudC+.55*hideFine),greyish*step(1.2,R.y)*step(1.2,R.x)*(1.-throat_)*(1.-hideWhite)*(.16*thin_+.68*motley_)*(1.-.45*smoothstep(.35,.95,hideFine)));
     // And in the slate there are patches without any colour, grey-pink like the tip of a finger.
     dye=mix(dye,vec3(.108,.080,.078)*(1.+.5*tone+.4*cloudC),greyish*motley_*(1.-throat_)*smoothstep(.40,.95,told_[9]+.7*cloudB)*.42*step(1.2,R.y)*smoothstep(1.35,1.40,R.x));
     dye=mix(dye,vec3(.060,.056,.060)*(1.+.6*hideFine),greyish*inEar*smoothstep(.06,.42,deepAt.x)*.72);
     dye=mix(dye,vec3(.0150,.0135,.0145)*(1.+.8*tone),greyish*lids*.6);
     // Round the eye the white hair is so thin that slate shows between the tufts, most before the corner and over the lid.
     dye=mix(dye,vec3(.052,.048,.050)*(1.+.8*tone+.5*hideFine),greyish*step(1.72,R.y)*step(.03,abs(R.z))*(1.-hideWhite)*.62*smoothstep(.34,1.02,thinAt_+.30*cloudC+.55*tuft_+.25*(which_-.5)));
     dye=mix(dye,vec3(.42,.235,.200)*(1.+.5*tone+.4*cloudB),pink_*max(nose_*.80,lids*.75));
    }
    // The harder he blows the wider and redder it stands open.
    dye=mix(dye,mix(mix(vec3(.052,.027,.026),vec3(.200,.046,.041),.85*sweatNow.z),mix(vec3(.020,.0075,.0068),vec3(.066,.012,.0105),sweatNow.z),smoothstep(.42,.84,deepAt.x)),throat_*.92);
    // The rim of the ear is dark on every horse with dark points, and the shell gets darker inwards.
    {float tip_=inEar*max(smoothstep(.10,.42,deepAt.y),smoothstep(2.115,2.165,R.y))*clamp(reachOf.x*1.4,0.,1.);dye=mix(dye,darkTone*1.6,tip_*.80);
     // On a chestnut it is a shade browner, on a grey the slate shows: the short hair stands on edge there and thins out. In the colour of the coat it glowed like a wire.
     dye*=mix(vec3(1.),vec3(.50,.44,.42),inEar*max(.42,smoothstep(.10,.50,deepAt.y))*(1.-tip_)*(1.-hideWhite));dye*=1.-.50*inEar*smoothstep(.08,.60,deepAt.x);}
    // The ear wears down as fine as the muzzle: as a mirror its rim was a white line in the sun.
    hideVelvet=max(hideVelvet,max(.8*lids,.86*inEar));
    // He sweats first where skin rubs on skin or leather and where the coat is thin: on the neck,
    // the breast, along the girth, behind the saddle cloth, in the flank and between the hind legs.
    // From there it spreads, and at the end of a long gallop he streams all over. The edge is no line:
    // tuft after tuft gets damp and darker, along the lay of the hair, and from the wettest places it
    // runs down. How much there is comes from horse/sweat.ts. Water from outside covers the back.
    hideSweat=0.;hideFoam=0.;hideClump=0.;
    #define SPOT(x,y,a,b) exp(-dot((R.xy-vec2(x,y))*vec2(a,b),(R.xy-vec2(x,y))*vec2(a,b)))
    if(max(heat,soak)>.02){
     float across_=abs(R.z),at_=max(max(SPOT(.80,1.58,2.7,3.2),.97*SPOT(.70,1.16,4.0,3.4)),max(.93*SPOT(.27,1.14,5.2,2.8),.96*SPOT(-.47,1.12,4.6,3.2)));
     // The rein never lies twice in the same place, so it leaves a broad, thin smear. His rider looks down on it and sees it first.
     float rein_=length(vec2((R.x-.84)*.32,R.y-1.645+.40*(R.x-.84))+.02*vec2(cloudA,cloudB));
     float girth_=abs(R.x-.315)+smoothstep(1.16,1.22,R.y)+step(R.y,.80);
     // Under the reins, behind the ears, along the girth.
     at_=max(at_,max(max(.97*smoothstep(.22,.03,rein_),.92*SPOT(1.045,1.985,12.,11.)),.97*smoothstep(.15,.03,girth_)));
     // Between the hind legs, and from there up beside the tail and down the inside of the gaskin.
     at_=max(at_,max(.99*smoothstep(.17,.06,across_)*SPOT(-.80,.96,4.6,3.0),.82*smoothstep(-.72,-.95,R.x)*smoothstep(.33,.05,across_)*smoothstep(1.52,1.08,R.y)*smoothstep(.50,.95,R.y)));
     // Round the edge of the saddle cloth, then on barrel, quarters and cheeks, last on back and legs.
     float pad_=max(max(-.345-R.x,R.x-.425),1.065-R.y);at_=max(at_,.93*smoothstep(.15,.0,pad_)*step(1.0,R.y));
     at_=max(at_,mix(.30*smoothstep(.40,.85,R.y),.62,smoothstep(.78,1.18,R.y)*smoothstep(1.25,.70,abs(R.x))*smoothstep(1.66,1.48,R.y)));
     float runs=told_[15]-.5,drip_=smoothstep(.02,.34,runs)*smoothstep(.50,.95,heat)*smoothstep(.30,.60,R.y);
     // First the hair is only damp and a shade deeper, far beyond the place that drips.
     hideSweat=smoothstep(-.06,.76,at_+heat*1.15-1.04+.035*cloudA+.02*cloudB+(.10*tuft_+.07*hideFine)*apart_+.08*drip_);
     // He comes in from the practice ring. Under the rein, at the girth, before the pad and between the thighs he is damp already:
     // a shade deeper, and matt, for damp hair is felted and only wet hair shines.
     hideSweat=max(hideSweat,.42*smoothstep(.01,.09,sweatNow.x)*(1.-rainOn)*smoothstep(.60,1.02,at_+.10*cloudA+.12*cloudB+(.16*tuft_+.12*hideFine)*mix(1.,.5,far_h)));
     // Where it has begun to dry again it leaves a little salt.
     float salt_=4.*hideSweat*(1.-hideSweat)*smoothstep(.55,.95,heat)*clamp(.3+cloudB+1.3*cloudC,0.,1.);
     hideSweat=max(hideSweat,soak*clamp(.72+.8*runs+.5*cloudA+.4*sooty,0.,1.))*(1.-hideHorn);
     // Wet hairs stick together in tufts with skin between them.
     hideClump=(clamp(.5+2.0*tuft_+.7*cloudC,0.,1.)-.5)*smoothstep(.35,.9,hideSweat)*mix(1.,.16,smoothstep(.0010,.0036,px));
     // On dark hair water takes light away and no more. Pale hair turns clear in it like paper under
     // oil: its colour doubles, the play of the single hairs goes, and the skin below shows through,
     // dark on a buckskin, a dun or a grey, pink on a cremello and under white marks.
     {float pale_=smoothstep(.09,.24,light_)*(1.-hideHorn),damp_=smoothstep(.02,.55,hideSweat),full_=hideSweat*hideSweat;
      vec3 skin_=mix(mix(vec3(.070,.050,.041),vec3(.050,.046,.049),greyish),vec3(.300,.170,.140),max(pink_,hideWhite*(1.-greyish)));
      vec3 clear_=mix(dye*mix(vec3(1.),sqrt(max(dye,vec3(0.))/max(.004,max(dye.r,max(dye.g,dye.b)))),.85)*mix(.68,.36,full_),skin_,(.12+.30*full_)*(1.-.5*hideClump))*(1.+.30*hideClump);
      dye=mix(dye*mix(vec3(1.),mix(vec3(.66,.60,.57),vec3(.36,.305,.28),full_)*(1.+.50*hideClump),hideSweat*(1.-.35*hideWhite)),mix(dye,clear_,damp_),pale_);}
     dye=mix(dye,vec3(.30,.27,.235),salt_*.07);
     // Where rein, breastplate and girth rub, and thigh rubs thigh, it is beaten to a lather.
     // With the bit in his mouth he chews, and froth gathers along the lips and in their corner.
     float band_=abs(R.y-(1.505-.71*(R.x-.49))+.016*cloudB)+smoothstep(.52,.44,R.x)+smoothstep(.80,.86,R.x);
     // The thighs touch down to the gaskin, and the foam is carried a hand's breadth out to the back.
     // It hangs there in strings with wet skin between them. From the side, with the near leg forward,
     // the inside of the far thigh is in full view, so the foam must thin out before it ends.
     float string_=told_[16]-.5;
     float thigh_=smoothstep(.095,.030,across_)*smoothstep(.74,.94,R.y)*smoothstep(1.26,.96,R.y)*smoothstep(-.58,-.80,R.x)*clamp(.50+2.1*string_+.7*cloudB,0.,1.),hem_=smoothstep(.022,.004,pad_)*step(1.02,R.y)*step(R.y,1.42)*smoothstep(-.10,.34,cloudA+.6*cloudB);
     // At the breast it is a broad smear and no line: a dressage horse wears no breastplate, and a white line
     // on him was a crack in the picture. A little more hangs between the forelegs.
     float breast_=max(.44*smoothstep(.065,.0,band_)*clamp(.55+1.6*string_+.8*cloudB,0.,1.),.56*smoothstep(.105,.025,across_)*SPOT(.62,1.06,5.2,5.0)*clamp(.55+1.8*string_+.6*cloudB,0.,1.));
     float rub=max(max(.40*smoothstep(.070,.0,rein_),breast_),max(max(.86*smoothstep(.055,.030,girth_)*smoothstep(.010,.030,girth_),.40*hem_),.60*thigh_))*sweatNow.y;
     float lips_=step(1.262,R.x)*smoothstep(1.535,1.505,R.y)*max(smoothstep(.13,.34,deepAt.x)*(1.-throat_),1.05*smoothstep(.019,.004,length(vec3(R.x-1.306,(R.y-1.500)*.8,abs(R.z)-.048))));
     lips_*=smoothstep(.30,.72,told_[17]+.22*smoothstep(1.33,1.30,R.x));
     rub=max(rub,lips_*smoothstep(.15,.62,heat))*(1.-soak);
     if(rub>.03){
      // A heap of bubbles, large ones on small ones, with shade between them and torn edges.
      vec2 b0=cells(R*460.+cloudC),b1=px<.0012?cells(R*1050.+7.):vec2(.35,.6);float near_=1.-smoothstep(.0007,.0022,px);
      float heap=mix(.56,clamp(1.05-.95*b0.x*b0.x-.55*b1.x*b1.x,0.,1.),near_),torn=.55*cloudB+.55*cloudC+.45*cloudA+.8*tuft_+.30*hideFine;
      hideFoam=smoothstep(.34,.82,rub*1.02+.34*torn+.26*(heap-.5)+.04);
      foldUp+=hideFoam*(.0010+.0011*heap*near_);
      // Thin froth is grey, for the skin shows through. Only a heap is white.
      float thick_=smoothstep(.55,1.05,rub+.35*torn);
      dye=mix(dye,vec3(.36,.35,.33)*(.36+.60*heap),hideFoam*mix(.32,.58,thick_)*(.55+.45*heap));
     }
    }
    // Rain. The place it falls on is wet first and the belly keeps dry: a dark back whose edge creeps down over
    // ribs and shoulder, torn, and out of it water runs on in streaks. The hairs stick together in points with the skin between
    // them. web/light/soak.ts makes what is wet a shade darker, as it does with everything. Here is what only hair does.
    hideRain=0.;hideRun=0.;
    if(rainOn>.01&&hideHorn<.9){
     float up_=inverseTransformDirection(normalize(vNormal),viewMatrix).y,low_=clamp((1.60-R.y)/.85,0.,1.),steep_=smoothstep(.80,.35,up_)*smoothstep(-.55,-.15,up_);
     float way_=R.x*36.+3.0*(told_[18]-.5)+1.2*hideForm,thread_=cloud3(vec3(way_,R.y*1.5+rainNow.y*.10,5.*side))*.64+cloud3(vec3(way_*2.3,R.y*3.1+rainNow.y*.22,9.+5.*side))*.36;
     float streak_=smoothstep(.54,.70,thread_)*steep_;
     hideRain=smoothstep(.02,.50,1.62*rainOn-.88*low_-1.05*smoothstep(.10,-.70,up_)+.30*cloudA+.16*cloudB+.12*(clump_.y-.5)+.34*streak_)*(1.-hideHorn);
     hideRun=streak_*hideRain*smoothstep(.15,.75,rainOn);
     // Drops hang where it cannot run on: under belly, elbow and jaw. They swell, and then they are gone.
     float drop_=0.,hang_=smoothstep(-.45,-.80,up_)*rainOn*step(.62,R.y);
     if(hang_>.01&&px<.004){vec3 q_=R*vec3(74.,62.,74.);vec2 c_=cells(q_);float own_h=h1(floor(q_/3.)+5.),big_=.08+.17*fract(own_h*7.+rainNow.y*(.10+.12*own_h));drop_=step(.60,own_h)*smoothstep(big_,big_*.80,c_.x)*hang_;hideRain=max(hideRain,drop_);foldUp+=drop_*.0030*sqrt(max(0.,1.-c_.x*c_.x/(big_*big_)));}
     float point_=clump_.x,light2_=smoothstep(.10,.34,dot(dye,vec3(.3,.6,.1)));
     dye*=mix(vec3(1.),mix(vec3(.60,.545,.52),vec3(.58,.59,.63),light2_)*(1.+mix(.50,.30,light2_)*point_),hideRain*(1.-.4*hideBare)*(1.-drop_));
     dye=mix(dye,mix(vec3(.030,.022,.019),vec3(.085,.082,.088),light2_*(1.-pink_)),hideRain*smoothstep(-.05,-.75,point_)*mix(.50,.26,light2_)*(1.-hideWhite*.5)*(1.-drop_));
     // The skin of a grey is as dark as slate. Wet his white hair lies flat in short wisps, no longer than a finger, and between
     // them the skin looks through: a slate horse with pale wisps in it. Long lines the whole way down him were the grain of a plank.
     if(greyish>.01){
      float down_=R.x*.96+.28*(R.y-1.2)*step(.45,R.x),wisp_=mix(.5,.6*told_[31]+.4*told_[32],smoothstep(.0036,.0010,px));
      float bare_=.56+1.55*(wisp_-.5)+.42*(thread_-.5)*steep_+.10*cloudB+.34*smoothstep(-.05,-.75,point_);
      dye=mix(dye,vec3(.064,.061,.066)*(1.+.5*tone),greyish*hideRain*(1.-hideWhite)*(1.-drop_)*clamp(bare_,.12,.84));
     }
     // What stands in a drop is bright: it gathers the light from below him.
     dye*=(1.-mix(.34,.20,light2_)*hideRun)*(1.+.30*drop_);dye+=.006*drop_;
     foldUp+=hideRain*(.00026*point_+.0004*hideRun);hideRun=max(hideRun,1.4*drop_);
    }
    // On top of the root of the tail the first hair has its colour, or a pale horse shows his coat where the
    // locks leave the dock. Under it he is bare, a hand's breadth of soft grey-black skin right below the dock with
    // folds that run together round the anus. It narrows downwards into the cleft between the quarters. The hair begins
    // little by little, so it has no outline: as a narrow strip with an edge it was a gash.
    hideDock=0.;
    if(R.x<-.79&&R.y>1.12&&R.y<1.56&&abs(R.z)<.11){
     float lock_=told_[20],torn_=.013*(told_[21]-.5)+.007*(told_[22]-.5),off_=abs(R.z)+torn_;
     float root_=smoothstep(.026,.006,off_)*smoothstep(1.528,1.506,R.y)*smoothstep(1.470,1.492,R.y)*tailTone.w;
     dye=mix(dye,tailTone.rgb*(.45+1.0*lock_),.45*root_);
     float half_=mix(.006,.036,smoothstep(1.20,1.46,R.y)),naked_=smoothstep(1.9*half_,.25*half_,off_)*smoothstep(1.500,1.468,R.y)*smoothstep(1.15,1.36,R.y+.09*(lock_-.5));
     vec2 at_=vec2(R.z,(R.y-1.462)*.82);float far_=length(at_),turn_=atan(at_.x,at_.y);
     // Folds from all sides to the middle, a soft ring round it, and long ones down into the cleft.
     float round_=exp(-far_*far_/.0011),pucker_=abs(sin(turn_*6.5+1.5*sin(turn_*2.+far_*70.)+2.*cloudB)),crease_=mix(told_[23],pucker_,round_),pore_=told_[24];
     vec3 skin_=mix(mix(vec3(.040,.0275,.0225),vec3(.044,.040,.042),greyish),vec3(.270,.155,.128),max(pink_,hideWhite*(1.-greyish)));
     dye=mix(dye,skin_*(.62+.48*crease_+.12*pore_)*(1.-.65*exp(-far_*far_/.00006)),.95*naked_);
     foldUp+=naked_*(.0011*(crease_-.5)*(.5+round_)*smoothstep(.0040,.0012,px)+.0040*exp(-pow2((far_-.020)/.0095))-.0040*exp(-far_*far_/.00005));
     // The quarters are two rounds with a groove between them. The body is smooth there, and with the tail up the
     // bare skin lay on it like a painted wedge.
     float groove_=exp(-pow2(R.z/.026))*smoothstep(1.475,1.40,R.y)*smoothstep(1.12,1.25,R.y);
     foldUp-=.012*groove_;hideAO*=1.-.45*groove_;
     hideThin*=1.-max(root_,naked_);hideFine*=1.-max(.5*root_,.9*naked_);hideBare=max(hideBare,.45*naked_);hideDock=max(root_,.96*naked_);
    }
    // Nobody has brushed him: dust stands between the hairs of the back and the croup, thicker where
    // he lay, and the bloom is gone. Straight from the brush the hair lies closer and is deeper.
    float bloom_=careNow.x*(1.-hideHorn);
    {
     float up_=smoothstep(1.02,1.50,R.y+.10*cloudA)*(1.-smoothstep(.95,1.15,R.x)),lain_=smoothstep(.10,.42,told_[7]-.42)*smoothstep(1.55,1.2,R.y)*smoothstep(.5,.8,R.y);
     float grey_=careNow.y*(1.-hideHorn)*(1.-max(rainOn,.8*hideSweat))*clamp((.24*up_+.31*lain_+.07)*(1.+.9*tuft_+.8*hideFine+.5*cloudB),0.,.62);
     dye=mix(dye,vec3(.245,.205,.155)*(1.+.3*cloudC),grey_*mix(.55,.95,smoothstep(.02,.2,dot(dye,vec3(.3,.6,.1)))));bloom_-=1.2*grey_;
    }
    dye*=1.-.07*bloom_;
    // What the ground has thrown up, as far as it lies on hair (horse/soil.ts).
    ${soil?'soiled(R,px,1.,clamp(.5-.7*hideForm+.6*(1.-hideAO),0.,1.),hideFine+.6*tone);':'soilCover=soilHigh=soilWet=0.;soilDye=dirtTone;'}
    {float hair_=soilCover*(1.-hideHorn);// Pale sand hangs between the hairs and in the shade of them. As light as on the ground, a clot of it on a dark coat was a hole in the picture.
     dye=mix(dye,soilDye*(1.+.10*hideFine)*mix(.52,1.,smoothstep(.012,.15,dot(dye,vec3(.3,.6,.1)))),hair_);hideFine*=1.-.6*hair_;hideThin=max(hideThin,hair_);hideFoam*=1.-hair_;foldUp+=soilHigh*(1.-.5*hideHorn);}
    // Horn: tubules down the wall, a ring for every month it grew, following the coronet, a
    // paler waxy band below the hair and a worn, dry edge. Paler under a sock.
    if(R.y<.13){
     float a=atan(R.z-sign(R.z)*.167,R.x-centre+.02),deep_=.0725+.40*(R.x-centre)-R.y;
     float tubule=told_[22]-.5,wide_=told_[23]-.5;
     #define RING(n) (told_[n]*.65+told_[n+1]*.35)
     float ring_=RING(24);hideRing=hideHorn*(RING(26)-ring_)*smoothstep(.0,.006,deep_);
     // Slate and brown under a dark leg, honey and grey side by side under a white one.
     float honey_=clamp(.5+1.1*wide_+.8*cloudA,0.,1.);
     vec3 horn=mix(mix(vec3(.0270,.0235,.0215),vec3(.0400,.0300,.0220),honey_),mix(vec3(.205,.182,.150),vec3(.275,.205,.132),honey_),clamp(hideWhite*.97+.04,0.,1.));
     {float white_=clamp(hideWhite,0.,1.);horn*=1.+mix(.42,.13,white_)*tubule+.26*wide_+mix(.80,.16,white_)*(ring_-.5)+.30*cloudA;hideRing*=1.-.65*white_;} // both at full strength on pale horn were a tartan
     // The soft skin of the band runs down on it for a finger's breadth, and where the rasp went round above the iron it is paler.
     horn=mix(horn,horn*1.45+.012,smoothstep(.013,.002,deep_)*.70);horn=mix(horn,horn*.9+vec3(.022,.019,.016),smoothstep(.016,.009,R.y)*.6);
     // Oil fills the pores and makes it dark. Horn that nobody oils is grey, with cracks from below.
     horn*=1.-.38*max(0.,careNow.z);{float dry_=max(0.,-careNow.z);horn=mix(horn,vec3(.150,.136,.118)*(1.+.7*tubule+.5*wide_),.62*dry_)*(1.-.55*dry_*smoothstep(.62,.80,told_[28])*smoothstep(.055,.012,R.y));}
     dye=mix(dye,horn,hideHorn);
     // From below, when he turns the hoof up behind him: a flaky sole inside the iron, the frog as a
     // dark wedge from the heels to the middle with a groove on either side and a cleft in it, and
     // whatever he has stepped into packed into the grooves.
     #ifndef TUFTS_
     if(R.y<.0275){
      vec2 s_=vec2(R.x-(front>.5?.697:-.707),abs(R.z)-(front>.5?.1657:.171))/vec2(.079,.070);float under_=smoothstep(.93,.87,length(s_));
      if(under_>0.){
       float w_=.47*clamp((.36-s_.x)/1.15,0.,1.)+.03*cloudC,v_=abs(s_.y+.05*cloudB),frog_=smoothstep(.03,-.02,v_-w_)*smoothstep(-1.02,-.86,s_.x);
       float groove_=exp(-pow((v_-w_-.06)/.060,2.))*smoothstep(.46,.25,s_.x)*(1.-.6*smoothstep(.62,.9,length(s_))),cleft_=exp(-pow(v_/.050,2.))*smoothstep(.02,-.35,s_.x)*smoothstep(-1.02,-.8,s_.x);
       float flake_=told_[29],fine_=told_[30];
       vec3 sole_=mix(vec3(.098,.084,.068)*(.50+.80*flake_),vec3(.046,.040,.036)*(.75+.5*fine_),frog_);sole_*=1.-.80*max(groove_,cleft_);
       float packed_=clamp((.55+.45*clamp(dirtMuch.x+dirtMuch.y+dirtMuch.w,0.,1.))*max(groove_,.8*cleft_)*1.3+.45*(flake_-.35),0.,.9);
       sole_=mix(sole_,dirtTone*(.30+.55*fine_)*(1.-.62*max(groove_,cleft_)),packed_);
       dye=mix(dye,sole_,under_);foldUp+=under_*(.0050*frog_-.0070*groove_*(1.-.5*packed_)-.0045*cleft_+.0016*flake_+.0007*fine_);hideRing*=1.-under_;hideAO=mix(hideAO,max(hideAO,.62),under_);
      }
     }
     #endif
     float load=front>.5?(side<.5?soil.y:soil.w):(side<.5?soil.x:soil.z);
     // What of the ground lies on the horn: a film low down, thicker at toe and heels and in the rings, that runs out upwards without a line.
     // A little darker than the sand he stands on: it was the one bright thing on a dark horse, and the eye went there first.
     float much_=clamp(max(dirtMuch.x,.8*dirtMuch.w)+.35*load,0.,1.)*(1.-.8*rainOn),end_=.62+.38*smoothstep(.030,.075,abs(R.x-centre-.006));
     float film=(.07+.60*much_)*end_*exp(-max(0.,R.y-.009)/(.006+.008*much_+.014*(cloudB+.5)))*clamp(.75+.9*cloudB+1.1*cloudC-.9*(ring_-.5),0.,1.3)+.020*much_*(.5+cloudA);
     dye=mix(dye,dirtTone*.74*(1.+.35*cloudC),hideHorn*clamp(film,0.,.72));dye=mix(dye,soilDye,soilCover*hideHorn*max(.16,smoothstep(.0001,.0005,soilHigh))); // powder slides off it, clots and mud hold
    }
    // Dark hair is smooth and thick and stands on dark skin. What it does not mirror it
    // swallows: its lights are small and clear, and right beside them it is black.
    hideInk=(1.-smoothstep(.014,.085,dot(dye,vec3(.3,.6,.1))))*(1.-hideVelvet)*(1.-hideHorn)*(1.-hideShorn)*(1.-hideFoam)*(1.-soilCover)*(1.-.55*smoothstep(1.08,1.20,R.x)*step(1.4,R.y));
    // Red hair is brown hair with red in it: even the brightest chestnut gives back some blue. With
    // less he was the orange of a toy wherever the picture deepens its colours, in the shade most.
    {float red_=max(0.,dye.r-dye.b)*(1.-hideHorn);dye+=vec3(-.05,.046,.058)*red_;}
    // Floodlights are cold and stand all round. They shine into the hair from every side and
    // come out again from the first layers, so a chestnut is a brown horse there and not an
    // orange one: the depth of colour that the sun draws out of it needs one low, warm light.
    #if NUM_DIR_LIGHTS>0
    {vec3 l_=directionalLights[0].color;float lamp_=smoothstep(1.05,1.35,l_.b/max(.001,l_.r))*(1.-hideHorn),v_=dot(dye,vec3(.3,.6,.1));dye=mix(dye,v_*vec3(1.30,.92,.52),.24*lamp_*(1.-hideInk));}
    #endif
    hideDye=dye;diffuseColor.rgb=dye;
   `).replace('#include <roughnessmap_fragment>',`
    float roughnessFactor=roughness;
    float felt_=hideSweat*(1.-hideSweat)*2.6; // damp, not wet
    // The farther away he is the more hairs share a point, each with a slope of its own. Their mean is flat, but it is no mirror: what
    // the picture can no longer show as slopes has to come back as roughness, or he is varnished.
    roughnessFactor+=.06*hideFine-.04*hideForm+.10*hideThin+.14*hideShorn+.24*hideVelvet-.17*hideSweat*(1.-.5*hideClump)-.06*hideFoam+.10*felt_+.07*smoothstep(.0045,.016,px);
    roughnessFactor=mix(roughnessFactor,.60+.12*cloudB,hideBare*.8);roughnessFactor=mix(roughnessFactor,.34,throat_*.7);
    // The rims of the lids are damp rather than mirror-bright.
    float rim=(1.-smoothstep(.10,.42,hideAO))*step(1.2,R.x)*(1.-muzzle);roughnessFactor=mix(roughnessFactor,.62,rim);roughnessFactor=mix(roughnessFactor,.22,max(wetRim_,.5*wedge_));
    roughnessFactor=mix(roughnessFactor,.46+.2*cloudC-.20*max(0.,careNow.z)*(1.-soilCover)+.22*max(0.,-careNow.z)+.30*max(0.,dirtMuch.x)*smoothstep(.045,.012,R.y),hideHorn);
    roughnessFactor-=.055*bloom_*(1.-hideHorn)+hideRain*(.10+.12*hideRun);
    // On brown hair the lamp is a wide, soft light that runs out over the muscle. Narrower it lay
    // there in spots with an edge, like spilled paint.
    roughnessFactor*=mix(1.14,.90,hideInk);
    roughnessFactor=mix(roughnessFactor,mix(.90,.40,soilWet),soilCover);
    roughnessFactor=clamp(roughnessFactor,.20,.9);
   `).replace('#include <normal_fragment_maps>',`
    vec3 hairN;{
     vec2 m=(texture2D(normalMap,vNormalMapUv).xy*2.-1.)*mix(1.20,1.02,smoothstep(1.,1.12,R.x));
     // The veins of the face lie under skin. The folds at eye, nostril and mouth do not.
     m*=1.-.40*smoothstep(1.06,1.14,R.x+.25*(R.y-1.8))*step(1.35,R.y)*smoothstep(.034,.055,length(R.xy-vec2(1.265,1.845)))*smoothstep(.10,.15,length(R.xy-vec2(1.39,1.495)));
     float flat_=mix(1.,.35,smoothstep(.0035,.012,px));
     m*=1.-.55*smoothstep(1.395,1.425,R.x)*smoothstep(.046,.030,abs(R.z))*step(1.35,R.y); // the front of the upper lip is one soft pad under short hair and no row of fingers
     #if HIDE_RICH==0
     m*=1.-.55*smoothstep(1.08,1.20,R.x)*step(1.4,R.y); // without the hairs over it every fold of the cheek stood there as if it were cut in
     #endif
     hairN=vec3(m,sqrt(max(.05,1.-dot(m,m))));
     // Muscles bend the skin under the hair. Tufts of wet hair stand apart.
     hairN.xy+=hideRise*hairN.z+mix(.34,.07,smoothstep(.0009,.0024,px))*whorlTurn*(1.-.5*whorlHere);hairN.y+=.55*hideClump*hideSweat;
     hairN.y+=(.30*hideGlint+.05*hideLock)*(1.-hideHorn)*(1.-.7*hideBare);hairN.x+=.10*hideBrush+1.15*hideRing;
     hairN.xy=mix(hideRise,hairN.xy,mix(flat_,1.,.3));
    }
    #if HIDE_RICH==1
    // Skin over soft cartilage: two sets of fine creases that cross, with small
    // cushions between them, and the pits of the feelers.
    float close_=max(muzzle*(1.-throat_)*(1.-.6*hideWhite),.8*lids*(1.-rimmed))*(1.-smoothstep(.0007,.0022,px))*(1.-hideHorn);
    if(close_>.01){
     vec3 g=R*mix(vec3(300.,250.,270.),vec3(210.,420.,240.),lids)+1.2*vec3(cloudB,cloudC,cloudB);const vec3 k_=vec3(.31,.17,-.23);
     // Here, and a step in each of three directions.
     float e_[4];for(int i=0;i<4*rounds;i++){vec3 o=g+.3*vec3(i==1,i==2,i==3);e_[i]=.62*min(abs(cloud3(o*vec3(1.,.42,1.))-.5),abs(cloud3(o.yzx*vec3(.62,.7,1.)+9.)-.5))+.35*cloud3(o*2.7);}
     vec3 d_=vec3(e_[1],e_[2],e_[3])-e_[0];
     vec3 along_=normalize(restLay),over_=normalize(cross(normalize(vec3(.6,-.2,sign(R.z)*.8)),along_));
     hairN.x-=close_*1.15*dot(d_,along_);hairN.y-=close_*1.15*dot(d_,over_);
     if(muzzle>.02){
      for(int i=0;i<3*rounds;i++)e_[i]=folds(i==0?R:R+(i==1?along_:over_)*.0008);vec2 slope_=vec2(e_[1],e_[2])-e_[0];
      hairN.xy-=muzzle*(1.-throat_)*clamp(slope_*1.25,-.8,.8);
     }
    }
    #endif
    normal=normalize(tbn*hairN);
    // The folds are known by their height alone. How it changes from pixel to pixel leans the skin.
    {
     vec3 x_=dFdx(-vViewPosition),y_=dFdy(-vViewPosition),a_=cross(y_,normal),b_=cross(normal,x_);float det_=dot(x_,a_);
     vec3 lean_=sign(det_)*(dFdx(foldUp)*a_+dFdy(foldUp)*b_);normal=normalize(abs(det_)*normal-lean_);
    }
   `).replace('#include <lights_physical_fragment>',`
    #include <lights_physical_fragment>
    float furry=(1.-hideHorn)*(1.-.85*hideBare)*(1.-.92*soilCover);
    // Dark is not black: a wet bay is as dark and shines brown. Black is hair without a colour.
    float raven_=hideInk*smoothstep(.70,.36,1.-min(hideDye.r,min(hideDye.g,hideDye.b))/max(.004,max(hideDye.r,max(hideDye.g,hideDye.b))));
    material.anisotropy*=furry;
    material.alphaT=mix(pow2(material.roughness),1.,pow2(material.anisotropy));
    material.specularColor*=mix(.85,1.12*reachOf.z,furry)*(1.-.35*hideWhite)*(1.-.45*hideShorn);
    // Between the quarters no light comes in at a flat angle.
    material.specularColor*=1.-.88*hideDock;material.specularF90*=1.-.8*hideDock;
    // A polished coat glints strand by strand, not as one sheet of satin.
    material.specularColor*=mix(1.,clamp(.80+mix(mix(2.6,1.5,smoothstep(.0,.10,dot(hideDye,vec3(.3,.6,.1)))),mix(1.25,.70,raven_),hideInk)*hideGlint,.15,2.4),furry);
    // In full sun the glint lay as one broad pale patch before the shoulder. On a real horse it
    // is narrow, and what surrounds it has the colour of the hair.
    material.specularColor*=mix(1.,mix(.56,.86,hideInk),furry);
    // Most of what a brown hair gives back has been through it and carries its colour: a white
    // shine lay before the shoulder like chalk.
    material.specularColor*=mix(vec3(1.),sqrt(hideDye/max(.004,max(hideDye.r,max(hideDye.g,hideDye.b)))),.72*furry*(1.-.85*hideInk)*(1.-hideWhite));
    // Tufts lie a few degrees this way and that, so that the shine breaks up.
    vec3 along0_=tbn[0];
    #if HIDE_RICH==1
    // The baked lay knows no whorl. The way of the hair on the standing horse, carried over to this one by how both change from point to point.
    {vec3 rx=dFdx(restAt),ry=dFdy(restAt),vx=dFdx(-vViewPosition),vy=dFdy(-vViewPosition);float a_=dot(rx,rx),b_=dot(rx,ry),c_=dot(ry,ry),d_=a_*c_-b_*b_,p_=dot(layAt,rx),q_=dot(layAt,ry);
     if(d_>.02*a_*c_){vec3 w_=vx*(p_*c_-q_*b_)/d_+vy*(q_*a_-p_*b_)/d_;w_-=normal*dot(w_,normal);float l_=dot(w_,w_);if(l_>.04)along0_=normalize(mix(tbn[0],w_/sqrt(l_),smoothstep(.02,.12,d_/(a_*c_))));}}
    #endif
    vec3 strandT=along0_+tbn[1]*(1.3*hideTuft+.30*hideGlint+.10*hideForm+.07*hideLock);strandT=normalize(strandT-normal*dot(strandT,normal));
    // The tips stand off the skin a little, each hair by its own few degrees.
    furLie=normalize(strandT+normal*(.10+.07*hideGlint*(1.-.6*far_h)+.035*hideLock)-tbn[1]*(.20*hideGlint*(1.-.6*far_h)+.05*hideLock));furWide=furry; // as crooked as strandT the edge of the band fell apart into scales
    // The hair of the face is short and stands steeper: it never shines in one sheet.
    material.specularColor*=mix(mix(1.,.55,hideInk),1.05,raven_)*mix(1.,.40,smoothstep(1.08,1.20,restAt.x)*step(1.4,restAt.y))*(1.-.86*hideVelvet*(1.-.5*throat_))*(1.-.7*rimmed*(1.-wetRim_))*mix(1.,.72*hidePatch,furry)*(1.-.75*lids*(1.-wetRim_))*(1.+5.*wetRim_);
    // At a flat angle fur is no mirror either, and the down of the muzzle least of all: with
    // the sun from the side it wore a glaze like polished plastic.
    material.specularF90*=mix(1.,.45,furry)*(1.-.85*hideVelvet)*(1.-.8*throat_);
    float returnWeight=(1.-.5*hideVelvet)*furry*reachOf.z*(.55+.45*hideAO)*(1.-.5*hideWhite)*(1.-.5*hideShorn)*mix(1.,mix(.30,.14,raven_),hideInk)*(1.+.50*bloom_)*(1.-.6*inEar);
    material.specularColor*=1.+.42*bloom_*furry;
   `).replace('#include <lights_physical_pars_fragment>',`
    #include <lights_physical_pars_fragment>
    // The hair as a mirror. Hair of six millimetres lies flat like shingles, and each one hands the light on in a cone round
    // its own direction: all that comes in at the same angle to the hair as the eye looks along it, from whichever side. So a
    // coat does not mirror one point of the roof but a bow of it, and shows a band with a soft edge across the lay of the hair
    // that ends where the skin turns away. furLie is the hair, furWide how much of the bow it sees: nought is smooth skin or horn.
    vec3 furLie=vec3(1.,0.,0.);float furWide=0.;
    #if defined(USE_ENVMAP)&&defined(USE_ANISOTROPY)
    vec3 furRadiance(vec3 V,vec3 N,float rough,vec3 B_,float turned_){
     #ifdef ENVMAP_TYPE_CUBE_UV
     if(furWide<.05)return getIBLAnisotropyRadiance(V,N,rough,B_,turned_);
     float a=dot(furLie,V),s=sqrt(max(.02,1.-a*a));vec3 up_=normalize(N-furLie*dot(N,furLie)),out_=cross(furLie,up_);
     float here_=atan(dot(V,out_),dot(V,up_));vec3 sum_=vec3(0.);
     #if HIDE_RICH==1
     for(int i=-1;i<=1;i++){
      float at_=-.78*here_+float(i)*.62,much_=i==0?.40:.30;
     #else
     {
      float at_=-.80*here_,much_=1.;
     #endif
      vec3 L=-a*furLie+s*(cos(at_)*up_+sin(at_)*out_),W=inverseTransformDirection(L,viewMatrix);
      // What comes from below has passed under his own belly.
      float on_=smoothstep(-.12,.42,dot(L,N))*mix(.45,1.,smoothstep(-.45,.10,W.y));
      if(on_>.01)sum_+=much_*on_*bilinearCubeUV(envMap,envMapRotation*W,1.); // the picture of the sky for a roughness of .53, without a second one mixed in: half the price
     }
     return sum_*envMapIntensity;
     #else
     return vec3(0.);
     #endif
    }
    #define getIBLAnisotropyRadiance(V,N,R,B,A) furRadiance(V,N,R,B,A)
    #endif
    // Light that enters a strand, crosses it and returns. It takes the
    // colour of the pigment and lands lower than the surface glint.
    // Where the sun only grazes him a coat has no hard edge between light and shade: the light
    // goes on from hair to hair, and the small hills under the skin no longer count. Without this
    // a dark field with a torn edge lay on the quarter that turns away from the sun.
    float furLight(vec3 L,vec3 N,vec3 skin,float on){
     float x=dot(normalize(mix(N,skin,.30)),L),s=x>.26?x:x<-.26?0.:(x+.26)*(x+.26)/1.04;
     return (s-saturate(dot(N,L)))*on*(1.-smoothstep(.16,.48,x));
    }
    vec3 strandReturn(vec3 L,vec3 V,vec3 N,vec3 S,vec3 dye,float weight){
     vec3 H=normalize(L+V);float along=dot(H,normalize(S-N*.16)),across=dot(H,cross(N,S));
     float lobe=exp2(-22.*along*along-5.5*across*across);
     return (pow(max(dye,vec3(0.)),vec3(.62))*lobe*.235+.11*exp2(-150.*along*along-70.*across*across)*(1.-.85*smoothstep(1.02,1.18,restAt.x)*step(1.4,restAt.y)))*weight*saturate(dot(N,L)*1.15+.05);
    }
   `).replace('#include <lights_fragment_begin>',`
    #undef RE_Direct
    #define RE_Direct(L,P,N,V,C,M,R) RE_Direct_Physical(L,P,N,V,C,M,R);R.directSpecular+=L.color*strandReturn(L.direction,V,N,strandT,hideDye,returnWeight);R.directDiffuse+=L.color*RECIPROCAL_PI*M.diffuseColor*furLight(L.direction,N,normalize(vNormal),furry*(1.-.45*hideSweat))
    #include <lights_fragment_begin>
    #undef RE_Direct
   `).replace('#include <aomap_fragment>',`
    vec3 open3=pow(vec3(max(hideAO,.02)),1.-.35*sqrt(hideDye));
    // The nostril is a tunnel. The sun reaches its rim and a hand's breadth of nothing behind it,
    // but the map of shadows is too coarse to know that.
    {
     float open_=1.-deepAt.x,sun_=mix(1.,smoothstep(.34,.80,open_),max(step(.001,throat_),step(restAt.y,1.485)*step(1.30,restAt.x)))*mix(1.,smoothstep(.22,.74,open_),inEar);
     reflectedLight.directDiffuse*=sun_;reflectedLight.directSpecular*=sun_*(1.-.5*throat_);reflectedLight.indirectSpecular*=(1.-.6*throat_)*sun_;
     reflectedLight.indirectDiffuse*=mix(1.,open_*open_,max(throat_,inEar*.35));
    }
    reflectedLight.indirectDiffuse*=open3;
    float seen=clamp(pow2(max(0.,dot(normal,normalize(vViewPosition))+hideAO))-1.+hideAO,0.,1.);
    // Behind the nostril the hair is too short to mirror a blue line of sky.
    float nose_=smoothstep(1.22,1.33,restAt.x)*step(1.35,restAt.y);
    // Not even a polished coat shows the lamp itself. The hairs break it up and colour it, so the
    // brightest place on a brown horse is a light brown one and never a white patch.
    {float s_=dot(reflectedLight.directSpecular,vec3(.3,.6,.1))*furry;vec3 hue_=sqrt(hideDye/max(.004,max(hideDye.r,max(hideDye.g,hideDye.b))));
     // On black hair the lamp makes a small hard light along the ridge of the muscle, and right
     // beside it he is black: the soft skirt of the glint lay over neck and shoulder like chalk.
     reflectedLight.directSpecular*=mix(1.,mix(.30+1.0*smoothstep(.015,.26,s_),.14+2.0*smoothstep(.0,.48,s_),raven_),hideInk*furry);
     reflectedLight.directDiffuse*=1.-.28*hideInk*furry;
     // However strong the sun, a coat gives back no more than two or three times what the hair
     // beside it does. Above that it lay there white and flat with an edge round it, like paint. The
     // strands show in the light, and darkest between them.
     // On a dark brown horse that was still milk poured over the shoulder. There the light goes through
     // more pigment before it comes back, and there is less of it: brown on brown.
     float bay_=smoothstep(.075,.022,dot(hideDye,vec3(.3,.6,.1)))*(1.-hideInk)*(1.-hideWhite)*(1.-.15*hideSweat)*furry;hue_=mix(hue_,hue_*sqrt(hue_),bay_);
     reflectedLight.directSpecular*=mix(vec3(1.),hue_,(.84-.50*hideInk-.30*raven_+.14*bay_)/(1.+8.*s_)*(1.-hideWhite)*furry)/(1.+s_/mix(mix(.90,.60,hideInk),1.6,raven_))*mix(1.,clamp(1.+mix(.75,.45,raven_)*hideGlint+(.3-.2*raven_)*hideLock+.35*fit_,.20,2.4)*(1.-.5*felt_),furry);
     // From the saddle of the camera the single hairs are too fine to break the sun's spot, and it lay on the croup with a hard edge like
     // a plaster. The locks are not too fine: it frays into strokes along them, and most where it is weak.
     // A grey is as light as his own shine, and strokes on him are speckles.
     {float d_=dot(reflectedLight.directSpecular,vec3(.3,.6,.1));reflectedLight.directSpecular*=mix(1.,.84*exp2(2.0*hideLock)*smoothstep(-.10,.16,d_+.10*hideLock),(1.-.7*close_h)*furry*(1.-.85*smoothstep(.10,.34,dot(hideDye,vec3(.3,.6,.1)))));}
     // Straw and not rose, as below: the stronger the sun, the less of the hair's own colour is left in the line above.
     // Greys and blacks have no colour of their own and keep the light as it comes.
     reflectedLight.directSpecular*=mix(vec3(1.),vec3(1.,.90,.66),smoothstep(.30,.65,1.-min(hideDye.r,min(hideDye.g,hideDye.b))/max(.004,max(hideDye.r,max(hideDye.g,hideDye.b))))*(1.-hideWhite)*furry);
     // Wet hair stands together in tufts, and each of them has a small light of its own with dark beside it. Without
     // this the sun lay beside the dock of a wet bay as one pale flat spot, like a plaster.
     reflectedLight.directSpecular*=mix(1.,clamp(.46+1.5*hideClump+.5*tuft_+.9*hideFine+.4*cloudB,.05,1.4),hideSweat*furry*(1.-hideInk)*(1.-hideWhite));
     // The sky as well. Its blue on a brown breast was a lilac bruise before the shoulder.
     reflectedLight.indirectSpecular*=mix(vec3(1.),hue_,.45*furry);}
    reflectedLight.indirectSpecular*=mix(seen,1.,.12)*mix(1.,.72,furry)*(1.-.72*hideVelvet*(1.-hideHorn))*(1.-.6*nose_);
    // Every hair is a small bent mirror. Together they hand on a pale, broad
    // piece of the sky from the back and the tops of the muscles, most where
    // the eye skims over them. In the shade only the depth of the pigment is left.
    #if defined(USE_ENVMAP)||NUM_HEMI_LIGHTS>0
    {
     float upward=inverseTransformDirection(normal,viewMatrix).y,skim=1.-saturate(dot(normal,normalize(vViewPosition)));
     // What shines up from the ground is mostly lost between the hairs.
     // At a glancing angle a smooth surface becomes a mirror. A coat does not: the hairs hide
     // one another, and what is left has gone through pigment. Without this a bay horse wears a
     // lilac stripe of sky down the front of its chest.
     float glance_=skim*skim*furry*(1.-hideSweat*.5)*(1.-smoothstep(.15,.75,upward));
     reflectedLight.indirectSpecular*=mix(vec3(1.),mix(vec3(.5),vec3(.62)*sqrt(hideDye/max(.004,max(hideDye.r,max(hideDye.g,hideDye.b)))),.75),glance_);
     reflectedLight.indirectSpecular*=mix(1.,smoothstep(-.9,.3,upward)*.7+.3,furry);
     reflectedLight.indirectSpecular*=1.-.94*furry;}
    #endif
    // Dry hair is no wax. Whatever lamp or window stands over him, the light on the muscle is the colour of the coat a little
    // paler, broad and broken by the hairs, and at most about twice as bright as what lies beside it. Only black gives
    // back a hard one, and wet hair.
    {float dry_=(1.-.85*hideRain)*(1.-.65*hideSweat)*(1.-hideWhite*.5)*furry,shine_=dot(reflectedLight.directSpecular+reflectedLight.indirectSpecular,vec3(.3,.6,.1)),flesh_=dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,vec3(.3,.6,.1));
     float cap_=1./(1.+dry_*shine_/max(1e-4,flesh_*mix(mix(9.,14.,hideInk),60.,raven_)));reflectedLight.directSpecular*=cap_;reflectedLight.indirectSpecular*=cap_;
     // THE SHINE. A groomed horse is satin: a narrow light, nearly white, along the top of the croup, on the round of the shoulder and on the edge
     // of each muscle, over a broad soft one, and right beside it he is deep and dark. A light laid over all of him evenly is plush, however strong.
     // relief_ is the skin with its muscles and without the hairs. The roof lies over him; the four sides of the place stand lower and give the
     // edges of shoulder, thigh and rib. All of it hangs on the place where the eye is and wanders over him as he moves.
     vec3 to_=normalize(vViewPosition),up2_=viewMatrix[1].xyz,relief_=normalize(normalize(vNormal)+tbn[0]*hideRise.x+tbn[1]*hideRise.y),edge2_=normalize(mix(relief_,normal,.45));
     float most_=max(.004,max(hideDye.r,max(hideDye.g,hideDye.b))),black_=hideInk*smoothstep(.82,.52,1.-min(hideDye.r,min(hideDye.g,hideDye.b))/most_),pale_=smoothstep(.10,.34,dot(hideDye,vec3(.3,.6,.1)));
     vec3 roof_=normalize(up2_*1.15+to_);float side_=0.;
     for(int i=0;i<4*rounds;i++){vec3 w_=(i<2?viewMatrix[0].xyz:viewMatrix[2].xyz)*(i%2==0?1.:-1.);side_+=exp2(-46.*(1.-dot(edge2_,normalize(up2_*.55+to_+w_))));}
     // Every tuft leans a few degrees its own way: the light is broken into strokes where it begins and ends, and whole in the middle.
     float tuft2_=(1.4*hideLock+1.2*close_h*hideGlint)*(1.-.5*black_);
     vec2 satin_=vec2(mix(.16,.07,black_)*exp2(-20.*(1.-dot(relief_,roof_)))*(1.-.6*face_),(.30*exp2(-60.*(1.-dot(edge2_,roof_)))+.085*min(side_,1.6))*exp2(.8*tuft2_)*(1.-.8*face_)); // the hair of the face is short and stands steeper: at the door his forehead was a white sheet
     satin_*=furry*mix(.45,1.,saturate(reachOf.z))*hideAO*(1.-.7*smoothstep(.0008,.0035,foldUp))*(1.-hideDock)*(1.-.45*hideWhite)*(1.-.6*hideShorn)*(1.-.8*hideFoam)
      *(1.+.10*hideSweat)*mix(1.,clamp(.16+.75*max(0.,clump_.x)+.55*max(0.,hideLock)+1.1*hideRun,.05,1.5),hideRain)*(1.-.88*hideVelvet)*(1.-.6*nose_)*mix(.35,1.,smoothstep(.55,1.05,restAt.y))*(1.+.35*bloom_)*(1.+.28*fit_)*(1.-.62*felt_)*(1.-.45*pale_);
     // Rain lays the hair down in points. Each has a thin light on its ridge and dark skin beside it: in photographs a soaked bay is nearly
     // black-brown with grey glints. With the broad light of a dry coat on him he had two cream patches beside the tail.
     satin_.x*=1.-.55*hideRain;
     // These lights are as wide as a roof or a side of the ring is, some fifteen degrees, and they add up. A third as wide they were hard
     // white blots left and right of the tail, at the same places under every sky.
     // The narrow one has the colour of what it mirrors, the broad one has been through the hair. The sky is blue, and the tone of the picture deepens every colour.
     // The picture of the surroundings knows no lamps: in a hall they are nearly all the light there is, and they hang where the roof is.
     vec3 lamps_=reflectedLight.directDiffuse/max(material.diffuseColor,vec3(.004)),from_=radiance+.26*lamps_;float lit_=dot(from_,vec3(.3,.6,.1));vec3 come_=mix(from_,lit_*mix(vec3(1.02,1.,.97),vec3(.95,1.,1.09),black_),.70),through_=mix(sqrt(hideDye/most_),vec3(1.),black_);lit_*=satin_.x+satin_.y;
     // In eight photographs the shine of brown horses is straw up to its brightest, blue at .72 to .81 of green (light/coat.ts). Half of ours was as white
     // as its light, and white over red hair is pink.
     come_*=mix(vec3(1.),vec3(1.,.93,.66),(1.-.35*hideRain)*smoothstep(.30,.65,1.-min(hideDye.r,min(hideDye.g,hideDye.b))/most_)*(1.-hideWhite));
     reflectedLight.indirectSpecular+=come_*(satin_.x*mix(vec3(1.),through_,.8)+satin_.y*mix(vec3(1.),through_,.45+.20*close_h+.45*smoothstep(.03,.08,dot(hideDye,vec3(.3,.6,.1)))*(1.-pale_)))/(1.+lit_/max(1e-4,dot((irradiance+iblIrradiance)*RECIPROCAL_PI+lamps_,vec3(.3,.6,.1))));
     // The sky lies on his back and he stands in his own shade: towards the belly and between the legs a dark horse falls almost to black.
     // Over the white sand of a lit hall it is the other way round, and HIDE_BELOW is a number of the place (web/light/coat.ts).
     #ifndef HIDE_BELOW
      #define HIDE_BELOW .32
     #endif
     hideDay=mix(1.,mix(HIDE_BELOW,1.4,smoothstep(-.7,1.,dot(relief_,up2_))),furry*(1.-.6*pale_));reflectedLight.indirectDiffuse*=hideDay;reflectedLight.directDiffuse*=mix(1.,min(hideDay,1.1),.6);}
    // The down on the muzzle stands off the skin and catches light at its edge, like a peach.
    {float edge_=1.-saturate(dot(normal,normalize(vViewPosition)));reflectedLight.indirectDiffuse+=irradiance*RECIPROCAL_PI*vec3(.095,.088,.084)*edge_*edge_*hideVelvet*(1.-hideHorn)*smoothstep(1.30,1.40,restAt.x)*step(1.35,restAt.y);}
    // Tears stand on the edge of the lower lid as a bright line.
    reflectedLight.indirectSpecular+=wetRim_*irradiance*vec3(.030,.032,.036)*(.35+.65*smoothstep(.2,.9,told_[19]));
    // What comes up from the grass is green, but between the hairs it is thrown about until most of the colour is gone. On a
    // grey the neck and the belly had the colour of the meadow.
    {float down_=smoothstep(.62,-.25,inverseTransformDirection(normal,viewMatrix).y);vec3 from_=reflectedLight.indirectDiffuse;reflectedLight.indirectDiffuse=mix(from_,hideDye*(dot(from_,vec3(.3,.6,.1))/max(1e-4,dot(hideDye,vec3(.3,.6,.1)))),.70*down_*furry*smoothstep(.07,.26,dot(hideDye,vec3(.3,.6,.1))));}
    vec3 hue=hideDye/max(.004,max(hideDye.r,max(hideDye.g,hideDye.b)));
    // Light from all sides goes from hair to hair before it comes out again, more
    // so where the hair stands over a muscle, and is lost in the grooves.
    reflectedLight.indirectDiffuse*=mix(vec3(1.),sqrt(hue),.16*furry)*(1.+furry*(.38+.32*hideForm*(1.-smoothstep(.08,.42,dot(hideDye,vec3(.3,.6,.1)))))*(1.-.7*hideWhite));
   `)
  }
  material.customProgramCacheKey=()=>'hide-76'+(low?'-low':'')+(built?'-built':'')+called()
  // The joints stand as they will be drawn when the coat is.
  const read:T.Material['onBeforeRender']=(_r,_s,_c,_g,o)=>{const k=(o as unknown as T.SkinnedMesh).skeleton;if(k){fold(k,bend);const g_=(o as T.Mesh).geometry;haunch(k,g_,film.hind);sizes(g_,film.hindSize);if(o.castShadow&&!(o as T.SkinnedMesh).customDepthMaterial)haunchShadow(o as T.SkinnedMesh);film.gape.value=gape(k);film.ears.set(earsOf(k));if(joint.value<0){joint.value=k.bones.findIndex(b=>b.name==='Jaw');earJoint.value=k.bones.findIndex(b=>b.name==='LEar')}}feel(o as T.Object3D,film.face)}
  material.onBeforeRender=read
  if(!low){
   const hair=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.44,ior:1.5,anisotropy:.52,anisotropyRotation:Math.PI/2,side:T.DoubleSide,alphaToCoverage:true}),eye={value:new T.Vector4()}
   hair.normalMap=maps.relief;(hair as {defines?:Record<string,unknown>}).defines={...(hair as {defines?:Record<string,unknown>}).defines,HIDE_RICH:0}
   // The coat's shader as it is now: a show ground adds its light to each of the
   // two materials later, and the tufts must not get the coat's share as well.
   const paint=material.onBeforeCompile
   hair.onBeforeCompile=(shader,r)=>{paint.call(material,shader,r);shader.uniforms.eye=eye;tuft(shader)}
   hair.customProgramCacheKey=()=>'hide-76-fur'+(built?'-built':'')+called()
   hair.onBeforeRender=read;furs.set(material,{material:hair,eye})
  }
 }
 works.set(material,work);films.set(material,film)
 return {material,state,film,work}
}
