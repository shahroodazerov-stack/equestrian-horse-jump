// Living skin. The pictures say where the brown and the red pigment lie, how
// the surface slopes, how open it is to the sky and how thin the flesh is.
// The tone comes from the wardrobe, so every face can wear every skin.
// Made by tools/assets/people/skin.py.
import * as T from 'three'
import {movesPars,uniformsOf,type Felt,type Moves} from './face-shapes'
import {shadePars,shadeUniforms,type FaceShade} from '../faces/face-shadow'

export type SkinMaps={pigment:T.Texture,relief:T.Texture,shade:T.Texture,sun:T.Texture}
export type SkinLook={maps:SkinMaps,tone:readonly [number,number,number],shirt:T.Color,
 // What grows on the head. Round the ears its ground is painted on the skin.
 hair?:T.Color,roots:number,beard:number,full?:readonly [number,number,number],drawn?:boolean,moves:Moves,felt:Felt,shade:FaceShade,
 // Where the lids meet on the outside, from the middle between the eyes: forward, up, out. How deep the skin folds, 1 at thirty.
 corner?:readonly [number,number,number],years?:number,
 // The curves of the lids at rest as in eye-shader.ts, left and right, the middle of the right eye from the face, and how big it is.
 rims?:{lids:readonly number[],eye:readonly [number,number,number],globe:number,shut:{value:number}},
 // How hot the ride has made him, 0 to 1.
 heat?:{value:number},
 // Water in the eyes, see ride-face.ts.
 tears?:{value:number}}

// The nine numbers of the light all round, read along any direction. Beside photographs from lawns our skin was olive and under a
// blue sky lilac, on the sand of Paris it had the colour of real skin. The light of the lawn meets the horse, his neck and the
// rider's own lap before it meets a face, and whoever holds a camera sets it for faces. So two thirds of the colour that this
// light has goes, at the same brightness, for skin, eyes, brows and hair.
export const around=`
 vec3 soft_(vec3 n){
  #if defined(USE_LIGHT_PROBES)
   vec3 c=max(vec3(0.),getLightProbeIrradiance(lightProbe,n)),W=vec3(.30,.55,.15);
   return mix(c,dot(c,W)*vec3(1.05,1.,.90),.65);
  #else
   return vec3(0.);
  #endif
 }
 // In a hall at night no sky reaches a face under a peak, and a film would show a hole there. So the ring has what every
 // broadcast brings along: a large soft lamp beside the camera. By day it is off. Gives the light that falls on a wall that
 // faces the lens.
 vec3 besideLens(){
  #if NUM_DIR_LIGHTS>0&&defined(USE_LIGHT_PROBES)
   vec3 up_=soft_((viewMatrix*vec4(0.,1.,0.,0.)).xyz);
   return vec3(1.02,1.,.96)*.17*max(0.,directionalLights[0].color.g)*(1.-smoothstep(.45,1.05,dot(up_,vec3(.3,.55,.15))));
  #else
   return vec3(0.);
  #endif
 }`
// Who stands in the sun stands on his own shadow, and so does his horse: the bright ground that lights a face from below in the
// shade of others is dark around him. In photographs skin under a peak is five times darker than on the chin below it, ours
// was not twice as dark. Reads from the first sun how much of it reaches him; stand_ is what is left of the light all round.
export const footing=`
 float stand_=1.;
 void stands(int lamp_,vec3 full,vec3 lit){
  #if defined(USE_LIGHT_PROBES)&&NUM_DIR_LIGHTS>0&&NUM_DIR_LIGHTS<4
   if(lamp_==0)stand_=mix(1.,.62,clamp(lit.g/max(full.g,1e-5),0.,1.)*smoothstep(.6,3.,full.g/max(soft_((viewMatrix*vec4(0.,1.,0.,0.)).xyz).g,1e-3)));
  #endif
 }`
// Look for shade from a hand's breadth further towards the sun, past the
// helmet: the head knows its own shade far more finely.
export const beyond=`#include <shadowmap_vertex>
 #if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
  {mat4 m_=directionalShadowMatrix[0];vDirectionalShadowCoord[0].z-=.32*length(vec3(m_[0].z,m_[1].z,m_[2].z));}
 #endif`
// In the loop over the suns the colour before the shadow is still at hand.
// The distant light gives none: its colour, below zero in green, says where the
// clouds are (web/light/clouds.ts), and read as light it makes a face glow red.
export function lamps(call:string){
 let chunk=T.ShaderChunk.lights_fragment_begin
 const from=chunk.indexOf('directionalLight = directionalLights[ i ]'),at=chunk.lastIndexOf('RE_Direct( directLight')
 if(from<0||at<from)throw Error('Unexpected directional lighting')
 const end=chunk.indexOf(';',at)+1
 chunk=chunk.slice(0,at)+call+chunk.slice(end)
 return chunk
}
const pars=`
 #if NUM_DIR_LIGHTS>3
  #define HALL 1.
 #else
  #define HALL 0.
 #endif
 uniform sampler2D pigment,relief,shade,sun;varying mat3 frame_;uniform vec3 tone_,shirt,mane_;uniform vec4 grown;uniform float deep,roots,beard,drawn,years,heat,tears;uniform vec3 corner;uniform vec4 faceNow[4],fold,ball;uniform float rims[20],lidsNow;
 varying vec2 at_;varying vec3 bent_;varying float under_,meat_,round_,slid_;
 float wet_back_,rose_,dent_,mott_,ear_,pit_,flood_,run_,scalp_,damp_,red_,open2_,thin_,oil_,curve_,shut_,dull_,lid_,covered_,nape_;vec3 Ng_,Nb_,albedo_;vec2 tilt_;
 ${around}
 ${footing}
 ${shadePars}
 // A direction that points down, turned up towards the horizon by k.
 vec3 aside_(vec3 n,float k){vec3 u=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);return normalize(n-u*min(0.,dot(n,u))*k);}
 // A lamp seen by flesh with a radius: the edge of the light is as wide as
 // the light can travel under the surface, and red travels farthest.
 vec3 terminator(vec3 c,vec3 w){vec3 x=c/w;return c/(1.+exp(-1.6*x-.07*x*x*x))+w*.3989*exp(-.5*x*x);}
 float lobe(float a,float nh,float nv,float nl){float a2=a*a,d=nh*nh*(a2-1.)+1.;return .31831*a2/(d*d)*.5/max(mix(2.*nl*nv,nl+nv,a),1e-4);}
 // The edges between which the sun reaches this point, for one of twelve bearings.
 vec2 arc(float k,float wide){vec2 t=vec2(mod(k,6.),floor(k/6.)),u=clamp(at_,vec2(.006),vec2(.994));vec2 a=vec2((t.x+u.x)/6.,1.-(t.y+1.-u.y)/4.);return vec2(texture2D(sun,a,wide).r,texture2D(sun,a-vec2(0.,.5),wide).r);}
  // ---- Creases that come and go with the face, in metres of depth. wide: what the lens can still tell apart.
 float cut_(float d,float w,float wide){float v=max(w,wide);return exp(-d*d/(v*v))*w/v;}
 float creases(vec3 p,float wide){
  float s=abs(p.z),h=0.,old=clamp(years-1.,0.,1.2),
   // Who has narrowed the eyes against the sun for years has the fan beside them at rest too, faintly, and it cuts in at once.
   glad=max(smoothstep(.06,.52,p.z>0.?faceNow[1].y:faceNow[1].x),.34*old),cross_=max(smoothstep(.16,.70,.5*(faceNow[0].x+faceNow[0].y)),.30*old),up=max(smoothstep(.16,.62,faceNow[0].w+.7*faceNow[0].z),.38*old);
  if(glad>0.&&s>.018&&abs(p.y)<.030){
   // Four lines run out from the corner of the eye, no two alike, and the lower ones bend down round the cheek.
   vec2 q=vec2(length(vec2(p.x-corner.x,s-corner.z)),p.y-corner.y);float r=length(q),a=atan(q.y,q.x),far=(r-.010)/.010,odd=p.z>0.?.06:-.04;
   if(s>corner.z-.001){
    float on=smoothstep(.0030,.0120,r);
    h+=on*(.50*cut_(r*(a+.52+odd+.26*far),.00125,wide)*smoothstep(.025,.009,r)+.66*cut_(r*(a+.15-odd+.12*far),.00130,wide)*smoothstep(.028,.010,r)+.46*cut_(r*(a-.20+odd-.10*far),.00125,wide)*smoothstep(.024,.009,r)+.24*cut_(r*(a-.52-.16*far),.00110,wide)*smoothstep(.019,.008,r));
   }
   // Under the lower lid, where the cheek has come up to meet it, and a finer one close to the lashes.
   vec2 v=vec2(s-corner.z+.0135,p.y);float low=smoothstep(-.001,-.0055,p.y)*smoothstep(.0185,.0245,s),l=length(v/vec2(.0190,.0118)),m=length(v/vec2(.0165,.0088));
   h+=low*(.75*cut_((l-1.)*.0118,.00085,wide)*smoothstep(.0190,.0125,abs(v.x+.002))+.40*cut_((m-1.)*.0088,.00050,wide)*smoothstep(.0135,.0070,abs(v.x-.003)));
   // In a broad laugh they lie close and soft. Cut any deeper they looked like lashes drawn on the temple.
   h*=glad*mix(1.,.66,glad);
  }
  // Between the brows, upright, when they draw together: two short soft folds that lean apart, no two alike. And across the forehead when they go up.
  if(s<.022&&p.y>.002&&p.y<.040){float up_=p.y-.018,long_=p.z>0.?.031:.027;h+=cross_*mix(.95,.70,step(0.,p.z))*cut_(s-.0066-.16*up_+9.*up_*up_-(p.z>0.?.0011:0.),.00145,wide)*smoothstep(.003,.011,p.y)*smoothstep(long_,long_-.013,p.y);}
  if(p.y>.030&&s<.048)h+=up*(.8*cut_(p.y-.0405-.0030*cos(s*75.),.00085,wide)+.7*cut_(p.y-.0490-.0026*cos(s*70.+.4),.00085,wide))*smoothstep(.046,.030,s);
  return h*.00026*min(years,1.8);
 }
 // The fold from the wing of the nose to beside the mouth, 1 at its bottom. A smile draws it, a wrinkled nose helps.
 float furrow(vec3 p,float wide){
  bool r=p.z>0.;float much=smoothstep(.12,.95,(r?faceNow[2].x:faceNow[1].w)+.30*(r?faceNow[1].y:faceNow[1].x)+.45*(r?faceNow[3].y:faceNow[3].x)+.55*faceNow[2].y+.30*faceNow[3].w),t=(fold.y-p.y)/(fold.y-fold.w);
  // Even at rest it is there in a grown face, broad and soft. Only a laugh makes a line of it.
  much=max(much,.44*min(years,1.8));if(t<-.3||t>1.5||p.x<-.06)return 0.;
  float u=max(t,0.),lean=(fold.z-fold.x)/(fold.y-fold.w),d=(abs(p.z)-fold.x-(fold.z-fold.x)*pow(max(u,1e-3),.72))/sqrt(1.+lean*lean),w=max(mix(.0018,.0044,clamp(t,0.,1.))*mix(2.3,1.35,smoothstep(.25,.9,much)),wide);
  return much*smoothstep(-.16,.12,t)*smoothstep(1.30,.55,t)*exp(-d*d/(w*w));
 }
 float dice(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 // The skin between an eye and its brow, out to the temple.
 float lidded(){return smoothstep(.009,.014,abs(body.z))*smoothstep(.066,.056,abs(body.z))*smoothstep(.003,.008,body.y)*smoothstep(.027,.018,body.y)*smoothstep(-.05,-.03,body.x)*(1.-step(.5,meat_));}
 // The shade of peak, nose, chin and strap, drawn for this head alone. The
 // shadow picture of the ring is far too coarse for a face.
 float reach(vec3 L){
  if(under_<-.5)return .85*open2_;
  if(meat_>.5)return .1;
  // A hall has a wall of lamps, and each of them is wide. What of it a place on the face sees is a cone around the
  // open side, wider the more open the place is. Read from the arcs, four lamps laid four coarse stains on every cheek.
  if(HALL>.5){float rim=sqrt(max(0.,1.-open2_));return mix(.10,1.,smoothstep(rim-.42,rim+.36,dot(Nb_,L)))*mix(.35,1.,smoothstep(.15,.62,open2_));}
  vec3 h=transpose(frame_)*L;h=normalize(h);float e=asin(clamp(h.y,-1.,1.))*.31831+.5,az=mod(atan(h.z,h.x)*1.909859+12.,12.),k=floor(az);
  float full_=smoothstep(.0,.5,dot(Ng_,L));
  // Light that only grazes the cheek draws no sharp edges on it. Read finely, the evening sun left cracks beside the nose.
  float wide=mix(3.2,1.3,full_);vec2 g=mix(arc(k,wide),arc(mod(k+1.,12.),wide),az-k);float soft=mix(.120,.024,full_);
  // Slits of sun between peak and nose are narrower than twelve bearings can tell.
  float free_=smoothstep(-soft,soft,e-g.x)*smoothstep(-soft,soft,g.y-e)*smoothstep(.05,.24,g.y-g.x);
  return mix(free_,1.,.85*covered_);
 }
 void flesh(int lamp_,vec3 L,vec3 full,vec3 lit,vec3 V,vec3 N,float rough,inout ReflectedLight sum){
  float shadow=clamp(max(lit.r,max(lit.g,lit.b))/max(max(full.r,max(full.g,full.b)),1e-5),0.,1.);stands(lamp_,full,lit);
  // The first lamp has a picture of its own of what stands before this face. The others read the arcs.
  // On a hollow a shadow from above reaches further down than on a bone. The model is smoother than a cheek, and the peak drew a
  // line on it as with a ruler. So the shade is looked up a little nearer to the lamp where the skin lies deeper.
  // Where the lamp only grazes, as on a neck in a low sun, that made brown patches like a pelt.
  // Beside a mouth that laughs the cheek bulges over its own fold, and there the picture drew a brown scab.
  float bulge_=smoothstep(.2,.7,body.z>0.?faceNow[2].x:faceNow[1].w)*exp(-pow((abs(body.z)-.047)/.018,2.)-pow((body.y-fold.w-.002)/.018,2.));
  vec3 way_=normalize(L-Ng_*dot(Ng_,L)+1e-6)*(3.4*dent_+.0016*mott_*(1.-bulge_)+.0060*bulge_)*(1.-.8*scalp_)*max(smoothstep(.15,.50,dot(Ng_,L)),bulge_);
  vec3 own=lamp_==0&&faceOn>.5&&HALL<.5&&meat_<.5?faceShade(-vViewPosition+way_,Ng_,.0017*(1.-.35*deep)*(1.-.8*scalp_)):vec3(reach(L));
  // The fold over a lid is thin skin that lets light through. In a low sun it drew a dark bow from the nose to the temple.
  // Further out the same cheek, pushed up, laid a stain with a hard edge on the skin between mouth and strap.
  float stain_=smoothstep(.2,.7,body.z>0.?faceNow[2].x:faceNow[1].w)*smoothstep(.022,.034,abs(body.z))*smoothstep(-.050,-.034,body.x)*smoothstep(.026,.014,body.y-fold.w)*smoothstep(-.030,-.016,body.y-fold.w);
  own=mix(own,vec3(1.),max(.75*bulge_,.85*stain_)*smoothstep(.0,.25,dot(Ng_,L)));
  float fold_=lidded();own=mix(own,vec3(1.),.60*fold_*smoothstep(.25,.75,own.g));lit*=own.g;
  // Where a lamp only grazes the cheek, pores and fine lines would each catch it alone: pale flecks.
  N=normalize(mix(Ng_,N,mix(.30,1.,smoothstep(.05,.50,dot(Ng_,L)))));
  vec3 soft=clamp(vec3(pow(shadow,.80),pow(shadow,.97),shadow),0.,1.)*own;
  vec3 c=vec3(dot(normalize(mix(N,Ng_,.74)),L),dot(normalize(mix(N,Ng_,.40)),L),dot(normalize(mix(N,Ng_,.20)),L));
  vec3 w=clamp(vec3(3.7,1.35,.80)*curve_,vec3(.05,.02,.012),vec3(.42,.25,.17))*(1.-.45*deep)+fold_*vec3(.26,.22,.19);
  // Skin that a strap or a helmet covers sees little of the lamp's halo either.
  vec3 wrap=mix(vec3(max(dot(N,L),0.)),terminator(c,w),smoothstep(.10,.55,open2_));
  // Fair skin in the open sun is peach and not chalk: riders in photographs have about .55 parts of green and .37 of blue to
  // one of red there, and stay well below the white of their shirts. What the lamps of the evening do: below.
  vec3 tan_=besideLens().g>0.?vec3(1.):mix(vec3(.80,.72,.595),vec3(1.),deep);
  // A red cheek is less red in the full sun: there one sees the skin and not the blood below it.
  vec3 lit_=albedo_+vec3(0.,1.,.72)*.6*max(0.,.50*albedo_.r-albedo_.g)*(1.-red_)*(1.-deep)*step(tan_.r,.99);
  sum.directDiffuse+=full*soft*wrap*lit_*tan_*.31831*mix(.06,1.,smoothstep(.08,.44,open2_));
  // Light that has crossed an ear or the wing of the nose.
  float back=max(0.,-dot(Ng_,L))*mix(1.,.45,ear_);float out_=smoothstep(-.45,.15,dot(normalize(vec3(L.x,L.y,L.z)),normalize(bent_)));
  // Behind a lid lies the eye and not the sky: nothing comes through there.
  sum.directDiffuse+=full*thin_*thin_*(back*.85+.03)*out_*open2_*vec3(.150,.027,.011)*(1.-.75*deep)*(1.-lid_)*mix(.55,1.,smoothstep(.055,.070,abs(body.z)));
  float nl=max(dot(N,L),0.),nv=max(dot(N,V),1e-3);vec3 H=normalize(L+V);float nh=max(dot(N,H),0.),lh=max(dot(L,H),0.);
  float f=.028+.972*pow(1.-lh,5.),a=rough*rough;
  // A film of oil over a rougher skin.
  float wet=max(max(red_*.55,shut_),1.35*damp_);
  float s=mix(lobe(clamp(a*1.4,.05,1.),nh,nv,nl),lobe(clamp(a*.62,.020,1.),nh,nv,nl),.12+.14*oil_+.34*wet);
  sum.directSpecular+=lit*nl*f*s*dull_*(1.-.55*under_);
  // Down on the cheek catches light along the outline. Teeth have none.
  float rim=pow(1.-nv,3.5)*(.35+.65*max(0.,dot(N,L)))*smoothstep(-.35,.35,dot(N,L));
  sum.directDiffuse+=lit*rim*vec3(.050,.042,.036)*(1.-red_)*step(-.5,under_);
 }`

export function skinMaterial({maps,tone,shirt,hair=new T.Color(.03,.022,.016),roots,beard,full,drawn,moves,felt,shade,corner=[.006,-.002,.0445],rims,years=1,heat={value:0},tears={value:0}}:SkinLook){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.5,metalness:0})
 const deep=T.MathUtils.clamp((.53-tone[0])/.43,0,1)
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{pigment:{value:maps.pigment},relief:{value:maps.relief},shade:{value:maps.shade},sun:{value:maps.sun},tone_:{value:new T.Vector3(...tone)},shirt:{value:shirt},mane_:{value:hair},deep:{value:deep},roots:{value:roots},beard:{value:beard},grown:{value:new T.Vector4(...(full??[0,0,0]),full?1:0)},/* Without single hairs the brow is only this ground, so it is drawn stronger. */drawn:{value:drawn?1.5:0},corner:{value:new T.Vector3(...corner)},rims:{value:rims?[...rims.lids]:Array(20).fill(0)},ball:{value:new T.Vector4(...(rims?.eye??[0,0,0]),rims?.globe??0)},lidsNow:rims?.shut??{value:0},fold:{value:new T.Vector4(...moves.fold)},years:{value:years},heat,tears},uniformsOf(moves,felt),shadeUniforms(shade))
  shader.vertexShader='attribute vec3 _rest,_bent;attribute vec4 color;varying vec3 body,bent_;varying vec2 at_;varying float under_,meat_,round_,slid_;varying mat3 frame_;\n'+movesPars+shader.vertexShader
   .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n feel();objectNormal=normalize(objectNormal+faceTurn);')
   .replace('#include <defaultnormal_vertex>',`#include <defaultnormal_vertex>
    {vec3 keep=objectNormal;objectNormal=normalize(_bent+.6*faceTurn);
     #include <skinnormal_vertex>
     bent_=normalMatrix*objectNormal;objectNormal=keep;}`)
   .replace('#include <shadowmap_vertex>',`${beyond}
    #ifdef USE_SKINNING
     frame_=mat3(viewMatrix)*mat3(modelMatrix)*mat3(skinMatrix);
    #else
     frame_=mat3(modelViewMatrix);
    #endif`)
   .replace('#include <begin_vertex>',`#include <begin_vertex>
 body=_rest*2.;
 // Where the chin strap lies the cheek is held. Without that a wide smile swelled over the leather and left its edge standing there as a dark line.
 {float held_=smoothstep(.80,.50,color.b)*smoothstep(-.022,-.036,body.y)*smoothstep(-.108,-.096,body.y)*smoothstep(.036,.043,abs(body.z))*step(.5,color.a);transformed+=faceWay*(1.-.7*held_);}
 // The chin strap stays where it is when the cheek slides under it. The shade that is drawn on the skin for it does not count then.
 slid_=smoothstep(.0006,.0026,length(faceWay))*max(smoothstep(-.030,-.045,body.y)*smoothstep(.034,.042,abs(body.z)),smoothstep(-.074,-.082,body.y)*smoothstep(.004,.012,abs(body.z)));
 // An open mouth takes the strap down with the chin, and what was covered on the way to its corner lies bare.
 slid_=max(slid_,smoothstep(.04,.16,faceNow[2].y)*smoothstep(-.036,-.046,body.y)*smoothstep(-.106,-.098,body.y)*smoothstep(0.,.008,abs(body.z)-mix(.010,.028,smoothstep(-.080,-.064,body.y))));
 at_=uv;under_=color.r;meat_=1.-color.a;round_=color.g*.33;
 // Teeth, gums and tongue: alpha .3, red the enamel, green how open the mouth lets them lie.
 if(color.a>.15&&color.a<.5){under_=-1.-color.r;round_=color.g*mix(.10,1.,clamp(2.2*faceNow[2].y+1.6*faceNow[3].w+.35*faceNow[3].z+.6*max(faceNow[1].w,faceNow[2].x),0.,1.));meat_=1.;
  // The lower teeth at the side go down with the jaw and lie behind cheek and tongue. Lit, the first one stood there alone, like a stump.
  float low_=smoothstep(.002,.007,length(faceWay))*smoothstep(.006,.012,abs(body.z));under_+=.62*low_*color.r;round_*=1.-.55*low_;}`)
  shader.fragmentShader='varying vec3 body;\n'+shader.fragmentShader
   .replace('#include <lights_physical_pars_fragment>','#include <lights_physical_pars_fragment>\n'+pars)
   .replace('#include <map_fragment>',`
    vec3 p_=texture2D(pigment,at_,-.7).rgb,s_=texture2D(shade,at_).rgb;
    float brown=(p_.r-.5)/.22,blood=(p_.g-.5)/.22;red_=max(0.,p_.b-.16)/.756;pit_=p_.b/.13*smoothstep(.19,.135,p_.b);
    // The strap presses into the cheek: beside it the skin falls away into a thin soft shade, or it lies there like a drawn band. In a wide smile it has moved on, and so has the shade.
    float z0_=abs(body.z),y0_=body.y,groove_=(1.-step(.5,meat_))*smoothstep(.01,.13,.90-.5*(texture2D(shade,at_,2.5).r+texture2D(shade,at_,3.7).r))*smoothstep(.70,.90,s_.r)*max(smoothstep(.030,.010,y0_)*smoothstep(.040,.048,z0_)*smoothstep(-.060,-.045,body.x),smoothstep(-.074,-.082,y0_)*smoothstep(.004,.012,z0_)*smoothstep(-.050,-.030,body.x))*(1.-slid_);
    {float s0=smoothstep(.86,.60,s_.r)*slid_;s_.r=mix(s_.r,.84,s0);covered_=s0;}
    // The shade that is drawn at the collar ends in teeth. The way down behind it is smooth (web/costume/neckwear.ts).
    if(meat_<.5&&under_>0.)s_.r=max(s_.r,1.-1.5*under_);
    open2_=s_.r*(1.-.34*groove_);thin_=s_.g;oil_=s_.b;shut_=nape_=0.;dull_=1.;wet_back_=rose_=dent_=mott_=0.;
    lid_=(1.-step(.5,meat_))*smoothstep(.009,.014,abs(body.z))*smoothstep(.056,.048,abs(body.z))*smoothstep(-.020,-.012,body.y)*smoothstep(.026,.016,body.y)*smoothstep(-.05,-.03,body.x);
    // From five metres the fold over a lid is a soft shade. As deep as it was scanned it looked like a line drawn round the eye.
    open2_=mix(open2_,max(open2_,.84),.80*max(lid_*smoothstep(.0,.004,body.y+.002),lidded()));
    if(meat_>.5){brown=1.7;blood=1.9;red_=.55;open2_=.11;thin_=0.;oil_=.4;shut_=.8;}
    // No face has one hue. Cheek, nose and ear are red, the brow has little blood under it and looks yellow, the hollow of the eye
    // is brown, chin and jaw are paler, the neck is flushed in patches.
    if(meat_<.5&&under_>-.5&&under_<.5){
     float face_=step(-.055,body.x),cheek_=exp(-pow((z0_-.044)/.020,2.)-pow((y0_+.034)/.019,2.))*face_,tip_=smoothstep(.018,.007,z0_)*smoothstep(-.020,-.034,y0_)*smoothstep(-.054,-.045,y0_),brow_=smoothstep(.018,.034,y0_)*face_,jaw_=smoothstep(-.056,-.074,y0_)*smoothstep(-.112,-.100,y0_)*smoothstep(-.060,-.035,body.x);
     // Nor is any of them even: blood stands in patches as wide as a finger, and outdoors for years they stay.
     vec3 q_=body*vec3(1.,1.,.93)+vec3(0.,0.,.004*sign(body.z));{vec3 q=q_;mott_=.62*sin(q.x*395.+1.9*sin(q.z*310.+q.y*120.))*sin(q.y*345.+1.7*sin(q.x*260.+1.))+.38*sin(q.z*890.+1.6*sin(q.y*610.))*sin(q.y*760.+q.x*540.+1.5*sin(q.z*480.+2.));}
     // And under those, stains as wide as two fingers, so that no cheek, brow or neck is one paint with light on it.
     float stain_=sin(q_.x*118.+1.7*sin(q_.y*96.+.7)+2.)*sin(q_.y*104.+1.4*sin(q_.z*88.+1.3))+.55*sin(q_.z*171.+1.5*sin(q_.y*143.)+.4);
     blood+=(.24*mott_+.13*stain_)*(1.-red_)*(.5+.5*min(years,1.4))*(.55+.45*cheek_);brown+=.05*stain_*(1.-red_);brown+=.08*mott_*(1.-red_);
     // Below the bone the cheek of somebody who rides six horses a day falls in, from the ear down to the corner of the mouth.
     {vec2 a_=vec2(.0620,-.0330),b_=vec2(.0385,fold.w+.0045)-a_,c_=vec2(z0_,y0_)-a_;float t_=clamp(dot(c_,b_)/dot(b_,b_),0.,1.),d_=length(c_-b_*t_),fall_=exp(-d_*d_/(.0082*.0082))*face_*smoothstep(-.05,.25,t_)*mix(.55,1.,min(years,1.));
      dent_=.0010*fall_-.0009*exp(-pow((z0_-.0465)/.0135,2.)-pow((y0_+.0175)/.0095,2.))*face_;brown+=.11*fall_*(1.-red_);open2_*=1.-.09*fall_;}
     // Up at five every day: from the inner corner of the eye a shallow trough runs out over the cheek, bluish at the bottom, with a small pouch above it. Not the same on both sides.
     {float u_=(z0_-.0135)/.0330,old_=min(years,2.)*(body.z>0.?1.:.82),way_=y0_+.0108+.0066*sin(3.1416*clamp(u_,0.,1.)),on_=face_*smoothstep(-.05,.18,u_)*smoothstep(1.02,.62,u_)*old_,low_=on_*exp(-way_*way_/(.0023*.0023)),bag_=on_*exp(-pow((way_-.0046)/.0027,2.));
      dent_+=.00048*low_-.00036*bag_;brown+=.17*low_+.05*bag_;blood+=.11*low_;open2_*=1.-.15*low_;}
     // The lower lip looks up at the sky. Pale and shining it was a shelf below a line, and every mouth sulked. Below it lies a hollow.
     rose_=red_*smoothstep(fold.w+.0008,fold.w-.0032,y0_);open2_*=1.-.22*rose_;
     {float sulk_=exp(-pow((y0_-fold.w+.0158)/.0046,2.))*smoothstep(.021,.007,z0_)*step(-.02,body.x)*(1.-red_);open2_*=1.-.26*sulk_;brown+=.12*sulk_;dent_+=.0007*sulk_;}
     float orbit_=exp(-pow((z0_-.031)/.0185,2.)-pow((y0_-.0015)/.0135,2.))*face_,ear0_=smoothstep(.050,.060,z0_)*smoothstep(-.040,-.052,body.x)*smoothstep(-.054,-.044,y0_)*smoothstep(.040,.030,y0_),neck_=smoothstep(-.095,-.115,y0_-.35*min(0.,body.x+.05)),
      // Between nose and mouth there is little blood. Outside the eye the skin is pale, because in the sun it lies in folds.
      lip0_=smoothstep(.026,.014,z0_)*smoothstep(-.0440,-.0480,y0_)*smoothstep(fold.w-.004,fold.w+.003,y0_)*face_*(1.-red_),squint_=exp(-pow((z0_-.0535)/.0075,2.)-pow((y0_+.0005)/.0095,2.))*face_;
     nape_=neck_*(1.-red_);
     blood+=((.46*cheek_*(1.+.75*mott_)+.60*tip_)*(1.-.75*heat)+.46*ear0_+(.30+.22*clamp(years-1.,0.,1.))*neck_*(.4+1.2*s_.b)-.46*brow_-.36*jaw_-.26*lip0_+.10*orbit_-.30*squint_)*(1.-red_);brown+=(.30*orbit_+.18*brow_+.10*jaw_-.12*cheek_-.20*squint_)*(1.-red_)*mix(1.,1.35,deep);open2_*=(1.-.24*orbit_)*(1.-.14*ear0_)*(1.-.17*lip0_);
    }
    // After a round forehead, nose and upper lip are damp. The cheeks stay matt and burn from within.
    damp_=0.;
    if(heat>0.&&meat_<.5&&under_>-.5&&under_<.5){
     float z_=abs(body.z),front=step(-.03,body.x),fore=smoothstep(.024,.034,body.y)*smoothstep(.062,.044,z_),nose=smoothstep(.0145,.0085,z_)*smoothstep(.010,-.002,body.y)*smoothstep(-.050,-.043,body.y),lip=smoothstep(.030,.014,z_)*smoothstep(-.0470,-.0510,body.y)*smoothstep(-.0660,-.0600,body.y),chin=smoothstep(.022,.010,z_)*smoothstep(-.080,-.086,body.y)*smoothstep(-.108,-.098,body.y),temple=smoothstep(.052,.060,z_)*smoothstep(-.004,.010,body.y);
     float bone=.55*exp(-pow((z_-.046)/.011,2.)-pow((body.y+.019)/.008,2.));damp_=heat*front*max(max(max(fore,nose),bone),max(.85*lip,max(.65*chin,.7*temple)))*(1.-red_)*(.70+.30*s_.b);
     // An even spot looks put on with a brush. Blood comes up in patches, and out to the jaw.
     float cheek=exp(-pow((z_-.047)/.027,2.)-pow((body.y+.040)/.027,2.))*(1.-red_)*(1.+.7*mott_),tip=smoothstep(.016,.006,z_)*smoothstep(-.026,-.036,body.y)*smoothstep(-.052,-.044,body.y);
     blood+=heat*(.44*cheek+.24*tip+.16*front)*(.72+.56*s_.b);oil_=mix(oil_*(1.-.50*heat*cheek),1.,.75*damp_);
    }
    // However warm a face gets, the red of a cheek stays under 1.5 times its green in photographs. Fair faces went to 1.7.
    if(meat_<.5)blood-=.50*max(blood-.36,0.)*(1.-deep)*(1.-red_);
    // Eyes that fill: the rims of the lids and the tip of the nose redden and shine. One drop may run down a cheek.
    flood_=min(abs(tears),1.);run_=0.;
    if(flood_>0.&&meat_<.5&&under_>-.5&&under_<.5){
     float z_=abs(body.z),y_=body.y-corner.y,ring_=length(vec2((z_-corner.z+.0140)/.0158,(y_-.0005)/.0068)),rim_=exp(-pow((ring_-1.05)/.30,2.))*step(-.05,body.x);
     blood+=flood_*(1.05*rim_*(1.-.35*smoothstep(0.,.006,y_))+.45*smoothstep(.016,.006,z_)*smoothstep(-.026,-.036,body.y)*smoothstep(-.052,-.044,body.y));damp_=max(damp_,.65*flood_*rim_*smoothstep(.002,-.005,y_));
     float fall_=clamp(abs(tears)-1.,0.,1.)*.050;
     if(fall_>0.&&body.z*sign(tears)>0.){
      // It hangs for a moment at every little fold, so its way is never quite straight. Behind it stays a wet line.
      float s_=-.0066-y_,z0_=corner.z-.0128+.070*max(s_,0.)*(1.-6.*max(s_,0.))+.0005*sin(s_*420.),d_=z_-z0_,wide_=.00085*(1.-.30*s_/.05)*(.86+.22*sin(s_*610.+1.));
      float line_=smoothstep(-.0005,.0015,s_)*smoothstep(fall_+.0004,fall_-.001,s_),bead_=length(vec2(d_,(s_-fall_)*mix(.62,1.,step(fall_,s_))))/.00135;
      run_=max(line_*smoothstep(1.5,.6,abs(d_)/wide_)*.55,smoothstep(1.05,.75,bead_));damp_=max(damp_,run_);tilt_=vec2(d_/mix(wide_,.00135,step(bead_,1.05)),step(bead_,1.05)*(fall_-s_)/.00135);
     }
    }
    // Below the edge of the helmet lies its shade, and after a while it has pressed a line into the forehead.
    if(meat_<.5&&under_>-.5&&under_<.5&&body.x>-.02){
     float edge_=.0478+.0010*sin(body.z*83.+1.)-body.y,line_=exp(-pow((edge_-.0062)/.00105,2.))*smoothstep(.060,.046,abs(body.z));
     open2_*=mix(.40,1.,smoothstep(-.001,.018,edge_));blood+=heat*1.15*line_*(.55+.45*s_.b);damp_*=1.-.5*line_;
    }
    // Brown pigment takes blue first, blood takes green. Deep skin shows its
    // blood less and its lips keep more brown.
    vec3 brown_=vec3(.36,.58,.86)*(.62+.38*deep),blood_=vec3(.055,.34,.31)*(1.-.45*deep);
    // The upper lip looks down and has more colour than the lower one. In a laugh it was as pale as the skin above it.
    float upper_=1.+(beard>0.||grown.a>.5?.20:.55)*smoothstep(fold.w-.0010,fold.w+.0014,body.y);
    vec3 lips=mix(vec3(.27,1.02,.76),vec3(.05,.30,.19),deep);
    // Past a certain depth it is no longer pigment but the roots of hairs, and those are plain dark.
    // The blue is measured: in photographs of riders under an open sky the green of a cheek is 1.11 to 1.17 times its blue, never 1.3.
    albedo_=tone_*vec3(1.,1.,mix(1.15-.06*smoothstep(.55,.63,tone_.r),1.07,deep))*exp(-brown_*min(brown,1.4)-1.5*roots*max(brown-1.2,0.)-blood_*blood-.62*lips*red_*(1.+.35*brown)*upper_-.15*brown_*nape_)*(1.-.13*rose_);
    // Below the hair of the head it is not brown skin either: through the roots of grey hair it looked orange.
    ear_=(1.-step(.5,meat_))*smoothstep(.06,.24,thin_)*smoothstep(.050,.060,abs(body.z))*smoothstep(-.040,-.052,body.x)*smoothstep(-.054,-.044,body.y)*smoothstep(.040,.030,body.y);
    {scalp_=(1.-ear_)*max(smoothstep(.12,.60,brown),smoothstep(.62,.30,open2_)*smoothstep(0.,.012,body.y+mix(.042,.067,smoothstep(-.09,-.12,body.x))))*smoothstep(-.030,-.055,body.x)*(1.-step(.5,meat_));
     // No hair of the head grows inside the ear, however dark it is in there.
     scalp_*=1.-smoothstep(.007,-.001,body.y)*smoothstep(-.050,-.042,body.y)*smoothstep(-.104,-.098,body.x)*smoothstep(-.057,-.063,body.x)*smoothstep(.058,.063,abs(body.z));
     albedo_=mix(albedo_,dot(albedo_,vec3(.3,.55,.15))*vec3(1.08,1.,.92)*.72,.85*scalp_);
     // Where it is thick one sees hair and no longer skin, combed back. The sky was taken from it by locks that are no longer there, and it stood round the ear like a plate.
     // Its edge is made of locks too, or it stands on the temple as if cut out of paper. The hollow of the ear is no hair.
     float comb_=body.y*2600.+body.x*700.,lock_=sin(comb_)*sin(comb_*.37+body.x*900.),thick_=smoothstep(.25,.75,scalp_+.25*lock_)*max(smoothstep(.004,.012,body.y),max(smoothstep(-.108,-.116,body.x),smoothstep(-.064,-.058,body.x)));if(thick_>0.){albedo_=mix(albedo_,mane_*(2.1+.9*lock_),thick_);open2_=max(open2_,.66*thick_);}}
    // Under the hairs of a brow the ground is plain dark, not brown.
    if(body.y>.004&&body.y<.056){float b_=max(brown-.50,0.)*(1.-scalp_)*smoothstep(.004,.012,body.y)*smoothstep(.056,.046,body.y);albedo_*=exp(vec3(1.,.96,.88)*(brown_*b_-(drawn>0.?1.9*roots+drawn:1.2*roots)*b_));}
    // Shaved this morning: the stubs under the skin are plain dark, and through skin that looks blue.
    if(beard>0.&&meat_<.5){float z_=beard*smoothstep(-.040,-.056,body.y)*smoothstep(.066,.050,abs(body.z))*smoothstep(-.02,.02,body.x)*(1.-red_)*(1.+1.25*(dice(floor(vec2(atan(body.z,body.x+.09)*.075,body.y)/.0010)+floor(body.y*9.))-.5)*smoothstep(.0016,.0006,length(fwidth(body)))),b_=max(brown-.05,0.);albedo_*=exp(z_*(brown_*min(b_,1.4)*.85-vec3(.60,.56,.50)*min(b_,1.6)));albedo_=mix(albedo_,dot(albedo_,vec3(.3,.55,.15))*vec3(.94,.92,.90),.23*z_*(.85+.15*mott_));}
    // A beard that stands: beyond a half it is hair, and what is drawn here is its ground, darker towards the skin.
    if(grown.a>.5&&meat_<.5){float z_=smoothstep(-.026,-.036,body.y)*smoothstep(-.100,-.084,body.x),b_=smoothstep(.22,1.25,brown)*z_;albedo_=mix(mix(albedo_,tone_*exp(-brown_*.45-blood_*blood-.78*lips*red_),z_),grown.rgb*vec3(1.10,.96,.82)*(.20+.24*smoothstep(.75,1.75,brown)),b_*.86);
     // Fair hair shows what lies under it: no black hole there, but its own shade.
     float u_=smoothstep(-.012,-.028,body.x)*smoothstep(.040,.050,abs(body.z))*smoothstep(-.082,-.072,body.y);u_=max(u_,smoothstep(-.10,-.115,body.x)*smoothstep(-.082,-.072,body.y));open2_=max(open2_,.42*u_);}
    // Behind the lips and in the nose it is dark.
    if(meat_<.5)albedo_*=mix(.30,1.,smoothstep(.02,.14,open2_));
    // Gum that comes down between two teeth is lit through them. Dark, it looked like a gap. And behind the teeth it is dark red, never black.
    if(under_<-.5){float white_=-1.-under_,ajar_=smoothstep(.02,.12,faceNow[2].y);open2_=clamp(round_*mix(mix(2.3,1.,ajar_),1.08-.52*ajar_*smoothstep(.012,.030,abs(body.z)),white_),mix(.08+.10*ajar_,.03,white_),1.);red_=0.;oil_=.7;shut_=.5;
     // No two teeth have one shade: the one beside the middle is a little darker, the dog tooth yellower. They hang in the shade of the lip,
     // and towards the corners in that of the cheek. As bright all along as a collar they were a white bar.
     float side_=abs(body.z),lip_=mix(.62,1.,smoothstep(fold.w+.0040,fold.w-.0050,body.y))*mix(1.,.80,smoothstep(fold.w-.012,fold.w-.018,body.y))*mix(1.,.52,smoothstep(.011,.027,side_));
     vec3 enamel_=mix(mix(vec3(.475,.440,.378),vec3(.430,.392,.325),smoothstep(.0083,.0093,side_)),vec3(.405,.352,.268),smoothstep(.0147,.0159,side_))*lip_;
     albedo_=mix(mix(vec3(.61,.285,.270),vec3(.45,.200,.185),deep)*mix(.62,1.,smoothstep(-.036,.004,body.x)),enamel_,white_);
     // In an open mouth it is red all round. The teeth at the back have their light from there, and the lamps outside hardly reach them.
     float back_=ajar_*smoothstep(.016,.038,abs(body.z)+.5*max(0.,-.004-body.x))*white_;albedo_*=mix(vec3(1.),vec3(.50,.35,.30),back_);wet_back_=back_;
     // The tongue lies behind them and shines a little. In there red light meets red skin again and again: it is redder than a lip,
     // and dark towards the throat. With the paint of a gum it was grey.
     open2_=min(mix(.32,1.,white_),open2_*(1.+2.0*smoothstep(.10,.36,faceNow[2].y)*(1.-white_)));}
    albedo_=clamp(albedo_,0.,.92);
    // Little light finds its way out of a pore, and none of the oil shines in it.
    pit_*=1.-step(.5,meat_);albedo_*=exp(-pit_*vec3(.10,.22,.25));dull_=(1.-.55*pit_)*(1.-.55*rose_);
    // Where the mouth is dark no tooth shines: one at the side stood there like a piece of glass.
    if(under_<-.5)dull_*=smoothstep(.10,.42,open2_);
    // Lids are thin and pale brown. In the shade of the peak their colour would add up to orange.
    albedo_=mix(albedo_,vec3(dot(albedo_,vec3(.35,.50,.15)))*vec3(1.21,.955,.86),.46*lid_*(1.-deep));
    // The edge of a lid is the darkest line in a face: the lashes grow there, so close that from two metres one sees no single one.
    // Above it is dark and soft, below it is thin. When the women looked down there were only two dents in the colour of the cheek.
    if(ball.w>0.&&meat_<.5&&under_>-.5&&under_<.5&&body.x>-.03){
     float side_=body.z>0.?1.:-1.;int k_=side_>0.?10:0;vec3 b_=body-ball.xyz*vec3(1.,1.,side_);float az_=atan(b_.z*side_,b_.x),el_=asin(clamp(b_.y/length(b_),-1.,1.)),t_=(az_-rims[k_])/rims[k_+1],w_=sqrt(max(0.,1.-t_*t_)),line_=mix(rims[k_+2],rims[k_+3],t_*.5+.5);
     float up_=(el_-line_-w_*(rims[k_+4]+rims[k_+5]*t_+rims[k_+6]*t_*t_))*ball.w,low_=(line_+w_*(rims[k_+7]+rims[k_+8]*t_+rims[k_+9]*t_*t_)-el_)*ball.w,px_=length(fwidth(body)),in_=smoothstep(1.12,.92,abs(t_))*smoothstep(1.38,1.22,length(b_)/ball.w);
     // Shut, the upper edge goes in behind the lower one, and the lashes of both lie on that.
     float shuts_=smoothstep(.30,.62,lidsNow),a_=max(.0010,1.35*px_),c_=max(mix(.0005,.0011,shuts_),mix(.8,1.4,shuts_)*px_),lash_=in_*max((beard>0.||grown.a>.5?.62:.93)*smoothstep(-.0012,.0,up_)*exp(-max(up_,0.)*max(up_,0.)/(a_*a_)),mix(.46,.90,shuts_)*smoothstep(-.0010,.0,low_)*exp(-max(low_,0.)*max(low_,0.)/(c_*c_))*mix(smoothstep(-.75,.25,t_),1.,shuts_));
     albedo_*=mix(vec3(1.),vec3(.13,.095,.085),lash_);dull_*=1.-.8*lash_;}
    diffuseColor.rgb=albedo_;`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.70,.345,oil_);roughnessFactor=mix(roughnessFactor,.36,red_*.8);if(shut_>0.)roughnessFactor=.30;roughnessFactor=mix(roughnessFactor,.21,.9*damp_);')
   .replace('#include <normal_fragment_maps>',`
    Ng_=normalize(vNormal)*(gl_FrontFacing?1.:-1.);Nb_=normalize(bent_);
    {
     // Slopes are true slopes, millimetre to millimetre, along the sheet.
     vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 a0=dFdx(at_),a1=dFdy(at_);float det=a0.x*a1.y-a1.x*a0.y;
     vec3 t_=q0*a1.y-q1*a0.y,b_=q1*a0.x-q0*a1.x;float s=det<0.?-1.:1.;t_=normalize(t_*s+1e-12);b_=normalize(b_*s+1e-12);
     vec2 r_=vec2(texture2D(relief,vec2(at_.x*.5,at_.y),-.8).r,texture2D(relief,vec2(at_.x*.5+.5,at_.y),-.8).r);
     r_=meat_>.5?vec2(0.):(r_-.50196)*1.9;
     normal=normalize(Ng_-t_*r_.x-b_*r_.y);
     // The walls of a crease are shade, not wet lines: the steeper, the duller.
     float steep_=dot(r_,r_);roughnessFactor+=.34*smoothstep(.015,.20,steep_)*(1.-.7*red_);dull_*=1.-.36*smoothstep(.012,.16,steep_)*(1.-red_);
     // What the lens can no longer separate makes the skin a little rougher.
     float px=length(fwidth(at_))*2048.;roughnessFactor=clamp(roughnessFactor+.05*smoothstep(1.,6.,px),.2,.9);
     if(run_>0.){vec3 up_=frame_[1]-Ng_*dot(frame_[1],Ng_);normal=normalize(mix(normal,Ng_,.92*run_)+run_*.62*(tilt_.x*sign(body.z)*normalize(frame_[2])+tilt_.y*normalize(up_)));roughnessFactor=mix(roughnessFactor,.07,run_);dull_=mix(dull_,1.,run_);albedo_*=1.-.16*run_;}
     // Teeth stand so close that each keeps the light from the flank of the next. Before a low sun every flank lit up alone, like
     // the bars of a grid: so they are lit as the one bow they form.
     if(under_<-.5){vec3 bow_=normalize(frame_*vec3(.021,-.002,body.z));float w_=.62*clamp(-1.-under_,0.,1.)*step(0.,dot(bow_,Ng_));Ng_=normalize(mix(Ng_,bow_,w_));normal=normalize(mix(normal,bow_,w_));Nb_=normalize(mix(Nb_,bow_,w_));}
     if(meat_<.5&&under_>-.5&&under_<.5){
      float w_=length(fwidth(body)),laugh_=furrow(body,.9*w_),line_=creases(body,.9*w_),deep_=line_+laugh_*.00115*min(years,1.6)+dent_;
      // The cord that runs from behind the ear to the collarbone, with a hollow before and behind it. Without it a neck is a column.
      float down0_=clamp((-.055-body.y)/.145,0.,1.),cord_=smoothstep(-.056,-.082,body.y)*(1.-step(.0,body.x))*(1.-scalp_),off_=(atan(abs(body.z),body.x+.088)-mix(1.45,.22,down0_))*.041;
      deep_-=cord_*.0022*exp(-pow(off_/.0075,2.));open2_*=1.-cord_*.30*(exp(-pow((off_+.0145)/.0080,2.))+.6*exp(-pow((off_-.0145)/.0080,2.)));vec2 slope=vec2(dFdx(deep_),dFdy(deep_));
      vec3 r1=cross(q1,Ng_),r2=cross(Ng_,q0);float d_=dot(q0,r1);vec3 g_=sign(d_)*(slope.x*r1+slope.y*r2);
      normal=normalize(normal+g_/max(abs(d_),1e-12));float full_=min(1.,1.4*line_/.00026);open2_*=(1.-.42*full_)*(1.-.40*laugh_);albedo_*=mix(vec3(1.),vec3(.92,.81,.77),laugh_);dull_*=1.-.5*full_;albedo_*=mix(vec3(1.),vec3(.87,.75,.70),full_);
      // Drops as fine as a pin's head, only where one is near enough to see them.
      float near_=smoothstep(.00050,.00022,w_);
      if(damp_>.25&&near_>0.){vec2 c_=vec2(body.z,body.y)/.00125,k_=floor(c_);float n_=dice(k_),big=.22+.20*dice(k_+7.);vec2 f_=fract(c_)-.5-.22*(vec2(dice(k_+3.),dice(k_+5.))-.5);float l_=length(f_)/big;
       if(n_>1.-.34*damp_&&l_<1.){vec3 e_=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz-Ng_*dot((viewMatrix*vec4(0.,1.,0.,0.)).xyz,Ng_)),a_=cross(e_,Ng_);normal=normalize(normal+near_*.75*l_*(a_*f_.x*sign(dot(a_,frame_[2]))+e_*f_.y)/big);roughnessFactor=mix(roughnessFactor,.12,near_);}}
     }
     // How tightly the head itself is rounded, one over millimetres.
     curve_=under_<-.5?.05:clamp(round_,.006,.33);
    }`)
   .replace('#include <lights_fragment_begin>',lamps('flesh(UNROLLED_LOOP_INDEX,directLight.direction,directionalLight.color.g<0.?vec3(0.):directionalLight.color,directLight.color,geometryViewDir,normal,material.roughness,reflectedLight);'))
   // After the maps, because by day web/light/bounce.ts puts the light of the very place there and leaves nothing of what was
   // found before it. From that light a face takes how much there is, and the ways and the colour from here.
   .replace('#include <lights_fragment_end>',`
    #if defined(USE_LIGHT_PROBES)
    {const vec3 W=vec3(.30,.55,.15);
     // Whoever has the sun behind him: his cheek is a sixth as bright as his own shirt in the same shade, and ours was a fourteenth.
     // The dark ground before him is in the light of the place already, and nothing that he sees is as bright as the gate of Paris.
     float away_=0.;
     #if NUM_DIR_LIGHTS>0&&NUM_DIR_LIGHTS<4
      away_=smoothstep(.20,-.40,dot(normalize(frame_[0]),directionalLights[0].direction))*smoothstep(.6,3.,directionalLights[0].color.g/max(soft_((viewMatrix*vec4(0.,1.,0.,0.)).xyz).g,1e-3));
     #endif
     float here_=clamp(dot(irradiance,W)/max(dot(max(vec3(0.),getLightProbeIrradiance(lightProbe,geometryNormal)),W),1e-4),mix(.75,.85,clamp((1.-stand_)*2.6,0.,1.)),1.5);
     // The less it sees, the more the light leans away from what stands in the way.
     // Between a face and the bright sand are the neck of the horse and his own chest. What looks down gets most of its light from the side, or the fold of a lid glows white.
     vec3 n1_=aside_(Ng_,mix(.6,.92,lid_)),n2_=aside_(normalize(Nb_+(Nb_-Ng_)*(1.-open2_)*1.3),mix(.6,.92,lid_));irradiance=mix(soft_(n1_),soft_(n2_),clamp(1.45-open2_,0.,1.));
     vec3 g_=soft_((viewMatrix*vec4(0.,-1.,0.,0.)).xyz);float l_=dot(irradiance,W),s_=dot(g_,W);
     // Under a peak the light comes from the ground, the coat and the neck of the horse, not from the blue of the sky. In the hollow of the eye it has met skin on its way, or a green lawn makes the lids olive.
     irradiance=mix(irradiance,l_*mix(vec3(1.12,.97,.88),g_/max(s_,1e-4),.30-.24*lid_),mix(mix(.78,.66,smoothstep(.45,1.,open2_)),.78,lid_));
     // An ear is a cup of thin flesh. What light there is in it has come through its walls, and the blue sky made it green.
     irradiance=mix(irradiance,l_*vec3(1.30,.93,.80),ear_*mix(.92,.45,smoothstep(.30,.85,open2_)));irradiance*=here_*mix(stand_,1.,.5*away_)*mix(vec3(1.),vec3(.95,1.03,1.03),away_);
     // In photographs half of a face in the shade is a seventh as bright as the sand behind it, and its hollows a third of that.
     // Ours was twice as bright and even, like clay: nine numbers know no neck, no shoulders and no rider's own lap.
     vec3 top_=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;float mid_=.5*(dot(soft_(top_),W)+s_),down_=max(0.,-dot(mix(Ng_,normal,.5),top_));
     float turn_=dot(soft_(normalize(mix(Ng_,normal,.7))),W)/max(mid_,1e-4);
     // Grass and sand in the sun throw their light up under the peak, on chin, jaw and the lower half of a cheek.
     irradiance*=1.40*pow(clamp(turn_,.35,1.7),1.5)*pow(clamp(open2_,.05,1.),.85)*(1.-.50*down_)*mix(vec3(1.),vec3(1.30,1.28,1.05),down_*smoothstep(.30,.75,s_/max(mid_,1e-4)));
     // Where the light is brightest, at the gate of Paris under the glass, the same as in the sun: peach and not chalk.
     irradiance*=mix(vec3(1.),vec3(.76,.68,.59),smoothstep(.95,1.4,here_)*(1.-deep)*(1.-away_));}
    #endif
    #include <lights_fragment_end>`)
   .replace('#include <aomap_fragment>',`
    // Light that is thrown about in a hollow of skin comes out redder.
    {float a=clamp(open2_,.02,1.);vec3 k=clamp(albedo_*.8,0.,1.);k=mix(k,vec3(dot(k,vec3(.3,.55,.15))),max(.80*lid_,scalp_));vec3 many=a/(1.-k*(1.-a)*.85);
     // Light from all round has crossed more skin than light from one lamp.
     reflectedLight.indirectDiffuse*=many*mix(vec3(1.06,.985,.955),vec3(1.03,1.,.98),deep);
     float nv=clamp(dot(normal,geometryViewDir),0.,1.);vec3 r_=reflect(-geometryViewDir,normal);
     float seen=smoothstep(-.35,.55,dot(r_,Nb_))*mix(pow(a,1.4),1.,.25*a);
     {vec3 near_=besideLens();if(near_.g>0.&&under_>-.5&&under_<.5&&meat_<.5){float w_=pow(clamp(.5+.5*dot(mix(Ng_,normal,.6),normalize(geometryViewDir+(viewMatrix*vec4(0.,.35,0.,0.)).xyz)),0.,1.),1.6)*mix(a,1.,.45);reflectedLight.directDiffuse+=near_*(1.+2.1*deep)*w_*albedo_*.31831;reflectedLight.directSpecular+=near_*w_*(.010+.022*pow(nv,6.)*(oil_+damp_))*dull_;}
      // Under floodlights a face has the same colour as in the sun, and the shirt is what is white.
      if(near_.g>0.&&meat_<.5&&under_>-.5){vec3 lamp0_=mix(vec3(.74,.595,.475),vec3(.70,.63,.56),deep);reflectedLight.directDiffuse*=lamp0_;reflectedLight.indirectDiffuse*=lamp0_;}}
     // Wet skin seen from the side would mirror the lamps of a hall as a white line round the chin and in the fold of the lid.
     // Deep skin lives from its sheen, but only where it looks at the sky: brow, cheekbone, bridge of the nose. Everywhere it is a grey veil.
     float wet_=(mix(1.25,.70+2.3*smoothstep(-.05,.75,(vec4(r_,0.)*viewMatrix).y)*(.45+.55*oil_),deep)+2.6*damp_*(1.-.8*smoothstep(.40,.80,1.-nv)))*mix(1.,.5,lid_);
     reflectedLight.indirectSpecular*=mix(1.,stand_,.6)*seen*wet_*dull_*(under_<-.5?.45*open2_*(1.-.85*wet_back_):1.);
     {// Below the peak a lid mirrors the lining and the horse, not the blue sky: it was lilac, as if painted. The sheen on a cheek
      // keeps half of the colour of what stands round, or dark skin turns grey green beside a lawn.
      reflectedLight.indirectSpecular=mix(dot(reflectedLight.indirectSpecular,vec3(.3,.55,.15))*vec3(1.04,.93,.80),reflectedLight.indirectSpecular,.5*smoothstep(.40,.90,open2_)*(1.-.8*lid_));}
     reflectedLight.indirectDiffuse+=soft_(aside_(normal,.8))*pow(1.-nv,3.5)*a*vec3(.030,.026,.023)*(1.-red_)*step(-.5,under_);}
    if(under_>.5){reflectedLight.directDiffuse*=shirt/max(albedo_,vec3(.01));reflectedLight.indirectDiffuse*=shirt/max(albedo_,vec3(.01));}`)
 }
 m.customProgramCacheKey=()=>'living-skin-137'
 return m
}
