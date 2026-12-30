// Shaped ground: banks of turf behind the rail, and the far hills that close
// a view. Turf is the scanned lawn of the ring in the colours of its country.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {scan} from '../ground-scan'
import {combed} from './combed'
import {regions} from '../estate-styles'
import {leafShader,swardUniforms,turfAt,turfUniforms} from '../nature/show-turf'

const {max,min,hypot}=Math
const noise=`float gh2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh2(i),gh2(i+vec2(1.,0.)),f.x),mix(gh2(i+vec2(0.,1.)),gh2(i+1.),f.x),f.y);}`
// Where the turf of a slope is gone is asked here too, by the mesh that sinks there and by the grass that hangs over its edge,
// so this noise has to come out alike on the card and on paper: no sine in it.
const even=`float gh3(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float gm(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh3(i),gh3(i+vec2(1.,0.)),f.x),mix(gh3(i+vec2(0.,1.)),gh3(i+1.),f.x),f.y);}`
const part=(v:number)=>v-Math.floor(v),spot=(x:number,y:number)=>{let a=part(x*.1031),b=part(y*.1031),c=a;const d=a*(b+33.33)+b*(c+33.33)+c*(a+33.33);a+=d;b+=d;c+=d;return part((a+b)*c)}
const drift=(x:number,y:number)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u*=u*(3-2*u);v*=v*(3-2*v);const a=spot(i,j)+(spot(i+1,j)-spot(i,j))*u,b=spot(i,j+1)+(spot(i+1,j+1)-spot(i,j+1))*u;return a+(b-a)*v}
export const bareAt=(scar:readonly [number,number,number,number],x:number,z:number)=>.92-hypot((x-scar[0])/scar[2],Math.abs((z-scar[1])/scar[3])**1.6)+.85*(drift(x*.55+2,z*.8+2)-.5)+1.25*(drift(x*2.1+z*.35,z*.62)-.5)+1.20*(drift(x*5.6,z*2.3)-.5)
export {drift}
// How high torn earth stands, 0 to 1, where horses slide down it: ridges as wide as a hoof and as wide as a hand that run with the fall and lean a
// little to one side, broken across where a hoof held, then crumbs. px is the width of a pixel in metres: what is finer than that is left out.
const slides=`
 float slides(vec2 e,float px){
  vec2 q=vec2(e.x+.30*e.y,e.y);float w=gn(q*vec2(1.7,.9))-.5,v=gn(q*vec2(3.3,2.1)+7.)-.5;q.x+=.09*w+.05*v;
  float a=1.-abs(2.*gn(vec2(q.x*3.3,q.y*1.05+w*.8))-1.),b=1.-abs(2.*gn(vec2(q.x*8.6+v,q.y*2.9+5.))-1.),k=gn(vec2(q.x*2.4+3.,q.y*4.3+w*3.)),c=gn(vec2(q.x*21.+v*2.,q.y*7.5)),d=gn(q*vec2(52.,38.));
  float f=1.-abs(2.*gn(vec2(q.x*17.+v*2.,q.y*6.8+9.))-1.),g=gn(vec2(q.x*31.+c*1.5,q.y*21.));
  return a*.20+b*.20+smoothstep(.34,.66,k)*.14+mix(f,.5,smoothstep(.03,.08,px))*.17+mix(c,.5,smoothstep(.03,.07,px))*.10+mix(g,.5,smoothstep(.018,.05,px))*.11+mix(d,.5,smoothstep(.012,.032,px))*.08;}`
// Bare earth in the slope where hooves come down, clods below it. c is the colour so far, tuft and bare_ as in both programs.
const scarred=(scar:readonly [number,number,number,number],earth=false,fray=false)=>`{vec2 o=(at3.xz-vec2(${scar[0].toFixed(2)},${scar[1].toFixed(2)}))/vec2(${scar[2].toFixed(2)},${scar[3].toFixed(2)});float s=${scar[2]>=900?/* all of it bare: a ring of sand */'3.':'.92'}-length(vec2(o.x,pow(abs(o.y),1.6)))+.85*(gm(at3.xz*vec2(.55,.8)+2.)-.5)+1.25*(gm(vec2(at3.x*2.1+at3.z*.35,at3.z*.62))-.5)+1.20*(gm(at3.xz*vec2(5.6,2.3))-.5)+${fray?'.95*(fray_-.5)+.12*(tuft-.5)+.34*(gn(at3.xz*vec2(19.,7.))-.5)':'.24*(tuft-.5)'},open_=smoothstep(.0,${fray?'.10':'.22'},s),clod=gn(at3.xz*vec2(2.2,5.))*.5+gn(at3.xz*vec2(7.,13.))*.3+gn(at3.xz*23.)*.2,slide=gn(vec2(at3.x*3.4,at3.z*.55));c=mix(c,bare_*${earth?'bare_soil':'(.42+.62*clod+.30*slide)'}*mix(${fray?'.30,1.,smoothstep(.03,.30,s)':'.62,1.,smoothstep(.1,.5,s)'}),open_);grain=mix(grain,clod,open_);${earth?'scar_=open_;':''}}`
// Mown on the level, long and darker where it is steep. bare shows soil or rock through it. shade: how light it is, 1 as the lawn of its country.
// cut: the side that falls towards -z is mown like the lawn, however long the grass grows on the others.
// long: 0 mown, 1 grass that is left to grow, in tufts that fall over each other and hide the light from one another.
// fresh: a slope that is cut and fed as the lawn is, light and yellowish instead of shaded by its own length.
// scar: x, z and the half widths of a place where hooves have left nothing but earth.
// like: the green the slope has in the light of the day, linear, so that it goes with the lawn of the ring (nature/show-turf.ts).
// as: the place whose lawn goes on up the slope, leaf by leaf (nature/show-turf.ts), and like is not asked for.
export function turfed(region:string,{bare=0x9a8a68,wild=.35,mown=0,shade=1,like,scar,long=0,fresh=0,as,lawn,field,cut,dim=1,lift}:{/* How much lighter than the lawn its steep face is, red, green and blue: turf that hangs is thin, dry and pale. */lift?:readonly [number,number,number],/* How much of the light of the lawn reaches a slope behind it, where masts are aimed at the ring. */dim?:number,cut?:boolean,bare?:number,fresh?:number,wild?:number,mown?:number,shade?:number,lawn?:number,field?:number,like?:readonly [number,number,number],scar?:readonly [number,number,number,number],long?:number,as?:string}={}){
 if(as&&scan('sward'))return slope(as,{bare,wild,scar,long,fresh,cut,dim,lift})
 const r=regions[region],m=new T.MeshStandardMaterial({roughness:.95}),pic=scan('turf'),lean=scan('turf-n'),base=new T.Color(lawn??r.lawn),cast=like?like.map((v,i)=>v/[base.r,base.g,base.b][i]):[.60*shade,.62*shade,.66*shade]
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{pic:{value:pic??null},lean:{value:lean??null},lawn_:{value:new T.Color(lawn??r.lawn)},field_:{value:new T.Color(field??r.field)},bare_:{value:new T.Color(bare)}})
  s.vertexShader='varying vec3 at3,n3;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nat3=(modelMatrix*vec4(transformed,1.)).xyz;n3=normalize(mat3(modelMatrix)*normal);')
  s.fragmentShader=`varying vec3 at3,n3;uniform sampler2D pic,lean;uniform vec3 lawn_,field_,bare_;${noise}${scar?even:''}\nvec2 tilt_;float deep_;\n`+s.fragmentShader.replace('#include <map_fragment>',`{
   // Laid along the slope, so that a steep face is not drawn out.
   vec2 q=vec2(at3.x+at3.z*.31,at3.z*.95-at3.x*.31-at3.y*1.25);float away=smoothstep(25.,120.,length(vViewPosition)),steep=smoothstep(.93,.62,n3.y);
   // The photograph is laid larger the farther away the ground is, each size running into the next: so grass has a grain at every
   // distance and never turns into a smooth sheet.
   ${pic?`vec3 y_=vec3(.3,.6,.1)/vec3(.1376,.2424,.0239);vec2 qx=dFdx(q),qy=dFdy(q);float k_=max(0.,log2(length(vViewPosition)/7.)),k0=floor(k_),kf=smoothstep(.2,.8,k_-k0),s0=.62*exp2(-k0),s1=s0*.5;
   float grain=mix(mix(dot(textureGrad(pic,q*s0,qx*s0,qy*s0).rgb,y_),dot(textureGrad(pic,q*s1,qx*s1,qy*s1).rgb,y_),kf),dot(texture2D(pic,q.yx*.071+.3).rgb,y_),.30);
   vec3 gn_=mix(textureGrad(lean,q*s0,qx*s0,qy*s0).xyz,textureGrad(lean,q*s1,qx*s1,qy*s1).xyz,kf);`:'float grain=1.;vec3 gn_=vec3(.5,.5,1.);'}
   float big=gn(q*.021+7.)*.5+gn(q*.083)*.3+gn(q*.31)*.2,tuft=gn(q*1.9)*.55+gn(q*4.7)*.45;
   vec3 c=vec3(${cast.map(v=>v.toFixed(3)).join()})*mix(lawn_,field_,clamp(${wild.toFixed(2)}+.45*(big-.5)+.1*steep,0.,1.))*(.30+.70*grain)*(.70+.60*big);
   // Blades that have dried stand among the green, thicker where the ground is poor.
   float dry_=smoothstep(1.25,1.9,grain+.9*(gn(q*.9+11.)-.5)+.5*(big-.5));c=mix(c,vec3(dot(c,vec3(.3,.6,.1)))*vec3(1.62,1.34,.72),.55*dry_);
   ${mown?`c*=1.+(1.-steep)*(step(.5,fract(at3.x/${(2*mown).toFixed(2)}))*.11-.055);`:''}
   c*=mix(1.,.5+.66*tuft,steep*.85);
   ${long?`{vec2 w=vec2(at3.x*1.0,at3.y*1.9-at3.z*.8);float a=gn(w*vec2(5.2,2.1))*.5+gn(w*vec2(13.,4.6)+3.)*.32+gn(w*vec2(29.,9.)+7.)*.18,o=gn(w*.9+5.);c*=mix(1.,.34+1.22*a+.26*(o-.5),${long.toFixed(2)});c=mix(c,c*vec3(1.32,1.10,.72),smoothstep(.55,.8,a)*.5*${long.toFixed(2)});}`:''}
   float worn=smoothstep(.66,.9,gn(q*.37+3.)+.25*steep+.12*(tuft-.5));c=mix(c,bare_*(.7+.5*tuft),worn*.3);
   ${scar?scarred(scar):''}
   diffuseColor.rgb=c;tilt_=(gn_.xy*2.-1.)*(1.-away*.45)*(.7+.8*steep);deep_=mix(1.,.72+.28*tuft,steep);}`)
   .replace('#include <normal_fragment_maps>','normal=normalize(normal+mat3(viewMatrix)*vec3(tilt_.x,0.,-tilt_.y));')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.4;material.specularF90=.12;')
   .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=deep_;')
 }
 // What it gives back of the light, for web/engine/render/things.ts.
 m.userData.gives=like??new T.Color(lawn??r.lawn).lerp(new T.Color(field??r.field),wild).multiplyScalar(.6*shade).toArray()
 m.customProgramCacheKey=()=>'turfed'+wild+mown+!!pic+cast.join()+(scar??'')+long;return m
}
// The lawn of a ring where it climbs: the same leaves, greens and patches as on the level, no mower's stripes, and as much longer
// and more tufted as it is wild.
function slope(place:string,{bare,wild,scar,long,fresh,cut,dim,lift}:{dim:number,lift?:readonly [number,number,number],cut?:boolean,bare:number,fresh:number,wild:number,scar?:readonly [number,number,number,number],long:number}){
 const earth=!!scar&&!!scan('trail')
 const m=new T.MeshStandardMaterial({roughness:.8}),turf=turfUniforms(turfAt(place),new T.Vector4(),new T.Vector3(0,1,0));m.name='Bank of lawn'
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{...swardUniforms,turfGreen:turf.turfGreen,turfPale:turf.turfPale,turfWay:turf.turfWay,bare_:{value:new T.Color(bare)},trail_:{value:scan('trail')??null},trailLean_:{value:scan('trail-n')??null},...(fresh?{comb_:{value:combed()}}:{})})
  s.vertexShader='varying vec3 at3,n3;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nat3=(modelMatrix*vec4(transformed,1.)).xyz;n3=normalize(mat3(modelMatrix)*normal);')
  s.fragmentShader=s.fragmentShader.replace('void main() {',`varying vec3 at3,n3;uniform sampler2D swardMap,swardLean,swardWide;uniform vec4 turfWay;uniform vec3 turfGreen,turfPale,bare_;${earth?'uniform sampler2D trail_,trailLean_;vec3 bare_soil;float scar_=0.;':''}${fresh?'uniform sampler2D comb_;':''}${noise}${fresh&&scar?slides:''}${scar?even:''}
   vec2 turn(vec2 p,vec2 r){return vec2(p.x*r.x+p.y*r.y,p.y*r.x-p.x*r.y);}vec2 back(vec2 p,vec2 r){return vec2(p.x*r.x-p.y*r.y,p.y*r.x+p.x*r.y);}
   ${leafShader(true)}
   float open_=1.,glow_=0.;void main() {`).replace('#include <map_fragment>',`{
   // Laid along the slope, so that a steep face is not drawn out.
   vec2 q=vec2(at3.x+at3.z*.31,at3.z*.95-at3.x*.31-at3.y*1.25);float steep=smoothstep(.93,.62,n3.y),px=sqrt(length(dFdx(q))*length(dFdy(q)));vec3 eye=normalize(cameraPosition-at3),sun=vec3(0.,1.,0.);
   #if NUM_DIR_LIGHTS>0
    sun=inverseTransformDirection(directionalLights[0].direction,viewMatrix);
   #endif
   leafAt(q,vec3(eye.x,-eye.z,max(eye.y,.15)),min(px,length(dFdx(q))*1.6),1.);
   float along_=dot(normalize(eye.xz+1e-4),sun.xz),low_=1.-abs(dot(eye,normalize(n3))),gaps=clamp(.80-.28*low_-.25*along_*low_,.25,1.);
   float grain_=mix(1.,leafTone,.95)*mix(1.,leafOpen,gaps);grain_=max(.12,1.+(grain_-1.)*(1.12+1.2*smoothstep(.003,.028,px)-1.35*smoothstep(.030,.110,px)));
   vec3 w1=texture2D(swardWide,q*.01953).rgb,w2=texture2D(swardWide,vec2(q.x*.8+q.y*.6,q.y*.8-q.x*.6)*.0713+.37).rgb;
   float broad=(w1.r-.5)*.70+(w2.r-.5)*.34,thirst=clamp(w1.g*.80+w2.g*.28,0.,1.),tuft=gn(q*1.9)*.55+gn(q*4.7)*.45,wild_=clamp(${wild.toFixed(2)}+.5*(w2.b-.4),0.,1.);
   vec3 c=mix(turfGreen,turfPale,clamp(turfWay.w*(.55*thirst+1.1*broad)+.8*broad*(.4+turfWay.z)+.16,0.,1.));
   c*=1.+(.42+.5*turfWay.z)*broad;c=mix(c,dot(c,vec3(.3,.6,.1))*vec3(1.62,1.14,.52),clamp(thirst*(.10+.9*turfWay.w)+.22*wild_*thirst,0.,.62));
   c=mix(c,c*vec3(.70,.88,.94),clamp(w1.b*(.30+1.0*turfWay.z)+w2.b*.55*turfWay.z,0.,.7));
   c*=grain_*leafTint(grain_)*(vec3(1.)+leafHue*vec3(.62,.16,-.62));c=mix(c,dot(c,vec3(.3,.6,.1))*vec3(1.75,1.42,.70),leafDead*.75);
   {float side=-dot(leafLean,vec2(eye.x,-eye.z));c*=1.+side*vec3(.24,.23,.30)*(.5+.5*low_);}
   float against=clamp(-1.25*along_,-1.,1.);c*=mix(vec3(1.),against>0.?vec3(1.34,1.22,.78):vec3(.95,.96,1.05),abs(against));
   // Tufts that nobody cuts stand over their own shade, more of them where it is steep.
   float cut_=${cut?'smoothstep(0.,-.12,n3.z)':'0.'},tall_=clamp(.75*wild_+.55*steep,0.,1.)*(1.-.75*cut_);c*=mix(1.,.66+.64*tuft,tall_*(1.-.5*smoothstep(.05,.3,px)))*mix(vec3(1.),vec3(.78,.86,.94),steep);
   ${long?`{vec2 w=vec2(at3.x*1.0,at3.y*1.9-at3.z*.8);float a=gn(w*vec2(5.2,2.1))*.5+gn(w*vec2(13.,4.6)+3.)*.32+gn(w*vec2(29.,9.)+7.)*.18,o=gn(w*.9+5.),much=${long.toFixed(2)}*(1.-.8*cut_);c*=mix(1.,.34+1.22*a+.26*(o-.5),much);c=mix(c,c*vec3(1.32,1.10,.72),smoothstep(.55,.8,a)*.5*much);}`:''}
   ${fresh?`c*=mix(vec3(1.),vec3(1.30,1.32,.98),${fresh.toFixed(2)}*steep);float fray_=.5,combed_=smoothstep(.985,.90,n3.y)*(1.-cut_);vec3 slid_=vec3(.5);vec2 lie_=vec2(0.),rut_=vec2(0.);
   // Leaf beside leaf, combed downhill by the rain (combed.ts): seen from the front along x, from the side along z, two sizes of the sheet over
   // each other so that nothing comes back.
   {// The lip where turf breaks off looks sideways although the slope as a whole looks down: there the face itself says which way the leaves run.
    vec3 face_=normalize(cross(dFdx(at3),dFdy(at3))+1e-9);face_=normalize(n3+1.6*(dot(face_,n3)<0.?-face_:face_));float side_=smoothstep(.40,.60,abs(face_.x)/(abs(face_.x)+abs(face_.z)+1e-4)),which=smoothstep(.36,.64,gn(at3.xz*1.3+at3.y+5.));vec2 a_=vec2(mix(at3.x,at3.z+.4,step(.5,side_)),-at3.y*1.32),b_=vec2(a_.x*.92+a_.y*.13,a_.y*.92-a_.x*.13)*.61+.31;a_*=.94;
    vec2 ax=dFdx(vec2(mix(at3.x,at3.z,side_),-at3.y*1.32)),ay=dFdy(vec2(mix(at3.x,at3.z,side_),-at3.y*1.32));
    #define comb(o) mix(textureGrad(comb_,a_+(o),ax*.52,ay*.52).rgb,textureGrad(comb_,b_+(o),ax*.36,ay*.36).rgb,which)
    slid_=comb(vec2(0.));fray_=slid_.r;float t_=2.*slid_.r,lay_=comb(vec2(.0022,0.)).r-comb(vec2(-.0022,0.)).r;lie_=mix(vec2(lay_,0.),vec2(0.,lay_),side_)*-1.5*combed_;
    {float g_=comb(vec2(.0032,0.)).b-comb(vec2(-.0032,0.)).b;rut_=mix(vec2(g_,0.),vec2(0.,g_),side_)*-3.4;}
    // Lush in cushions, straw where it was trodden or has dried, a deeper green low down.
    float lush_=gn(at3.xz*vec2(1.1,1.3)+at3.y*.8+3.)*.6+gn(at3.xz*3.1+at3.y*2.+8.)*.4,straw_=smoothstep(.72,.96,gn(at3.xz*vec2(1.5,.6)+21.)*.62+gn(at3.xz*vec2(5.1,1.9)+7.)*.38+.10*broad);
    vec3 h_=mix(turfGreen,turfPale,clamp(.10+.55*lush_+.5*broad,0.,1.))*vec3(.72,1.02,.90)*(.60+.74*lush_)*pow(max(t_,.02),1.6);float dry_=clamp(.42*straw_+.45*smoothstep(.45,.95,slid_.g)*(.30+straw_),0.,.62);
    h_=mix(h_,dot(h_,vec3(.3,.6,.1))*vec3(1.72,1.28,.62),dry_);c=mix(c,h_,combed_);leafOpen=mix(leafOpen,clamp(.35+.75*t_,.2,1.35),combed_);leafLean*=1.-combed_;}`:''}
   float worn=smoothstep(.66,.9,gn(q*.37+3.)+.25*steep+.12*(tuft-.5));c=mix(c,bare_*(.7+.5*tuft)*mix(1.,grain_,.4),worn*.3);
   ${scar?`float grain=1.;{${earth?`// Photographed earth, dry and crumbling: two sizes of it laid askew over each other, so that nothing repeats, damp where the
    // sun has not been, and shallow runs where the horses have come down.
    vec2 e_=vec2(at3.x,at3.z*.86-at3.y*.9),r_=vec2(e_.x*.8-e_.y*.6,e_.x*.6+e_.y*.8),w_=vec2(gn(r_*1.1)+.5*gn(r_*2.7+4.),gn(r_*1.1+9.)+.5*gn(r_*2.7+13.))-.75;
    vec3 mean_=vec3(.244,.149,.084),a_=texture2D(trail_,r_*.62+w_*.10).rgb/mean_,b_=texture2D(trail_,vec2(-r_.y,r_.x)*.23+.4).rgb/mean_,d_=texture2D(trail_,vec2(r_.y,-r_.x)*1.7+w_*.16).rgb/mean_;
    float lump_=gn(r_*2.6+w_*1.6)*.6+gn(r_*6.3+w_*3.)*.4,run_=gn(vec2(e_.x*2.3+w_.x*1.5,e_.y*.42+w_.y*.7))*.62+gn(vec2(e_.x*6.1+w_.y*1.4,e_.y*.8+w_.x))*.38;
    bare_soil=pow(a_,vec3(.92))*mix(vec3(1.),b_,.34)*mix(vec3(1.),pow(d_,vec3(.7)),.45)*(.44+.36*lump_+.54*run_)*mix(vec3(.72,.68,.64),vec3(1.10,1.09,1.06),smoothstep(.26,.70,gn(r_*.55+3.)+.3*w_.x));
    // Crumbs as large as a thumb and as a fist, with the dark of the holes between them.
    {float cr_=dot(texture2D(trail_,r_*2.6+w_*.4).rgb/mean_,vec3(.34))*.5+gn(r_*13.+w_*3.)*.30+gn(r_*31.)*.20;bare_soil*=mix(.60,1.18,smoothstep(.40,1.05,cr_));}
    ${fresh?`// Where they slid. Dry crust on the ridges is light brown, what lies between them is damp and dark, and none of it is red.
    {float px_=length(fwidth(e_)),h_=slides(e_,px_),dx_=slides(e_+vec2(.014,0.),px_)-h_,dy_=slides(e_+vec2(0.,.014),px_)-h_,damp_=smoothstep(.30,.74,gn(r_*.55+3.)*.65+gn(e_*vec2(1.3,.8)+17.)*.35);
     bare_soil=mix(vec3(.15,.18,.25),vec3(1.52,1.80,2.25),smoothstep(.30,.72,h_))*mix(vec3(1.),a_,.62)*mix(vec3(1.),vec3(dot(texture2D(trail_,r_*2.3+w_*.2).rgb/mean_,vec3(.34))),.62)*mix(vec3(.66,.64,.66),vec3(1.12),damp_)*(.80+.40*gn(e_*vec2(5.,2.2)+31.));rut_=vec2(-dx_,dy_)*9.;}`:''}
    vec2 l_=(texture2D(trailLean_,r_*.62+w_*.10).xy*2.-1.)*2.2;tilt_=vec2(l_.x*.8+l_.y*.6,-l_.x*.6+l_.y*.8)+w_*.5;${fresh?'tilt_=tilt_*.55+rut_*.8;':''}`:''}}`+scarred(scar,earth,!!fresh):''}
   diffuseColor.rgb=c${dim===1?'':'*'+dim.toFixed(3)}${lift?`*mix(vec3(1.),${earth?`mix(vec3(${lift.map(v=>v.toFixed(2)).join()}),vec3(1.46,1.50,1.94),scar_)`:`vec3(${lift.map(v=>v.toFixed(2)).join()})`},smoothstep(.95,.80,n3.y))`:''};open_=clamp(leafOpen*.70,0.,1.)*mix(1.,.72+.28*tuft,tall_);glow_=max(0.,-along_)*(1.-eye.y*eye.y);tilt_=${earth?'mix(leafLean*.42'+(fresh?'+lie_':'')+',tilt_,scar_)':'leafLean*.42'+(fresh?'+lie_':'')};}`)
   .replace('float open_=1.','vec2 tilt_=vec2(0.);float open_=1.')
   .replace('#include <normal_fragment_maps>','{float fine=1.-.35*smoothstep(12.,60.,length(vViewPosition));normal=normalize(normal+mat3(viewMatrix)*vec3(tilt_.x*fine,0.,-tilt_.y*fine)*.62);}')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.42;material.specularF90=.12;')
   .replace('#include <aomap_fragment>',`{float tip_=smoothstep(.95,1.5,leafTone*leafOpen);reflectedLight.directDiffuse*=1.+glow_*(vec3(.20,.20,.02)+vec3(1.15,1.10,.62)*tip_);}
    reflectedLight.indirectDiffuse*=mix(1.,open_,.8);reflectedLight.indirectSpecular*=open_*open_;`)
 }
 {const c=turf.turfGreen.value,d=turf.turfPale.value;m.userData.gives=[(c.x+d.x)/2,(c.y+d.y)/2,(c.z+d.z)/2]}
 m.customProgramCacheKey=()=>'slope2'+wild+(scar??'')+long+fresh+!!cut+dim+(lift??'');return m
}
// A grid lifted by h. Corners may be pinched by warp to follow a curved rail.
// xs, zs: where the lines of the net run, for a slope that needs it finer in one place.
// Lines from a to b, close together between c and d.
export const lines=(a:number,b:number,c:number,d:number,wide:number,fine:number)=>{const o:number[]=[];for(const [f,t,w] of [[a,c,wide],[c,d,fine],[d,b,wide]] as const){const n=max(1,Math.round((t-f)/w));for(let i=0;i<n;i++)o.push(f+(t-f)*i/n)}o.push(b);return o}
export function mound(root:T.Object3D,m:T.Material,o:{x0:number,x1:number,z0:number,z1:number,nx:number,nz:number,h:(x:number,z:number)=>number,name?:string,xs?:number[],zs?:number[]}){
 const p:number[]=[],i:number[]=[],{xs,zs}=o,nx=xs?xs.length-1:o.nx,nz=zs?zs.length-1:o.nz
 for(let j=0;j<=nz;j++)for(let k=0;k<=nx;k++){const x=xs?xs[k]!:o.x0+(o.x1-o.x0)*k/nx,z=zs?zs[j]!:o.z0+(o.z1-o.z0)*j/nz;p.push(x,o.h(x,z),z);if(j&&k){const a=j*(nx+1)+k;if(max(p[3*a+1],p[3*a-2],p[3*(a-nx-1)+1],p[3*(a-nx-2)+1])>-.25)i.push(a-nx-2,a-1,a-nx-1,a-nx-1,a-1,a)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i);g.computeVertexNormals()
 const e=new T.Mesh(g,m);e.name=o.name??'Turf bank';e.castShadow=e.receiveShadow=true;root.add(e);return e
}
export const ease=(a:number,b:number,x:number)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
// Air between the eye and something drawn k times nearer than it is.
export function distant(m:T.MeshStandardMaterial,murk:number,k:number){
 const before=m.onBeforeCompile,key=m.customProgramCacheKey()
 m.onBeforeCompile=(s,r)=>{before.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>',`float far_=vFogDepth*${k.toFixed(3)};vec3 through=exp(-far_*vec3(1.55,2.15,3.6)*1e-5*${murk.toFixed(2)});gl_FragColor.rgb=gl_FragColor.rgb*through+fogColor*.92*(1.-through);`)}
 m.customProgramCacheKey=()=>key+'far'+murk+k;return m
}
// Everything under root seen through k times more air. The copy keeps what the finish adds to the program.
export function aired(root:T.Object3D,murk:number,k:number){
 root.traverse(o=>{if(!(o instanceof T.Mesh))return;const m=o.material as T.MeshStandardMaterial,c=m.clone();c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;delete c.userData.kept;o.material=distant(c,murk,k);o.frustumCulled=false;o.userData.noShadow=true})
}
// A range of hills beyond everything: h(u) over the length, faced towards the
// ring. paint colours a sheet laid over its front, u to the right and v up.
export function range(root:T.Object3D,o:{from:[number,number],to:[number,number],deep:number,h:(u:number,v:number)=>number,foot:number,murk:number,k:number,low:boolean,name:string,size:[number,number],paint:(c:CanvasRenderingContext2D,w:number,h:number)=>void}){
 const [ax,az]=o.from,[bx,bz]=o.to,L=hypot(bx-ax,bz-az),dx=(bx-ax)/L,dz=(bz-az)/L,nx=o.low?60:150,nz=o.low?8:16,p:number[]=[],uv:number[]=[],ix:number[]=[]
 // The foot is nearest. (dz,-dx) leads away from the ring when from is left of to.
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const u=i/nx,v=j/nz;p.push(ax+dx*L*u+dz*o.deep*v,o.foot+o.h(u,v),az+dz*L*u-dx*o.deep*v);uv.push(u,v);if(i&&j){const a=j*(nx+1)+i;ix.push(a-nx-2,a-nx-1,a-1,a-nx-1,a,a-1)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals()
 const c=document.createElement('canvas');[c.width,c.height]=o.size;o.paint(c.getContext('2d')!,...o.size);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const m=distant(new T.MeshStandardMaterial({map,roughness:1}),o.murk,o.k),e=new T.Mesh(g,m);e.name=o.name;e.frustumCulled=false;e.userData.noShadow=true;root.add(e);return e
}
// Mountains that stand on their own ground: forest where a crown can hold on,
// bare rock where it is too steep, snow above a line. snow is a height, rock
// and wood are colours, steep says from which slope on the rock is bare.
export function wilds(murk:number,k:number,o:{rock?:number,rock2?:number,wood?:number,wood2?:number,snow?:number,steep?:number,crown?:number,streak?:number}={}){
 const m=new T.MeshStandardMaterial({roughness:.96}),c=(v:number)=>new T.Color(v).toArray().map(x=>x.toFixed(4)).join(','),q=(o.crown??9).toFixed(2)
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 at3,n3;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nat3=(modelMatrix*vec4(transformed,1.)).xyz;n3=normalize(mat3(modelMatrix)*normal);')
  s.fragmentShader=`varying vec3 at3,n3;${noise}
   vec2 cell(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,h=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),r=vec2(gh2(i+g),gh2(i+g+17.));float d=length(g+r*.8+.1-f);if(d<a){a=d;h=gh2(i+g+5.);}}return vec2(a,h);}
   float relief(vec2 w,float r){return mix(1.-cell(w/${q}).x,gn(w*vec2(.16,.035))*.8+gn(w*vec2(.5,.11))*.35,r);}
   vec3 lean_;float deep_;\n`+s.fragmentShader.replace('#include <map_fragment>',`{
    vec3 n=normalize(n3);float side=abs(n.x)>abs(n.z)?at3.z:at3.x,px=length(fwidth(at3))/${q};vec2 w=vec2(at3.x+at3.z*.21,at3.y*1.15-at3.z*.8),v=vec2(side,at3.y);
    float big=gn(w*.011)*.55+gn(w*.043)*.3+gn(w*.13)*.15,bare=smoothstep(${((o.steep??.62)+.09).toFixed(2)},${((o.steep??.62)-.09).toFixed(2)},n.y+.34*(big-.5)+.12*(gn(v*vec2(.09,.03))-.5));
    vec2 e=cell(w/${q});float crown=1.-e.x,near=1.-smoothstep(.22,.75,px);
    vec3 wood=mix(vec3(${c(o.wood??0x24401f)}),vec3(${c(o.wood2??0x4f6b2c)}),clamp(big*.9+(e.y-.5)*.55*near,0.,1.))*(.45+mix(.55,.95*crown,near));
    // Water runs down the face in dark tongues; ledges keep a strip of green.
    float warp=side+9.*gn(v*vec2(.02,.035))+3.*gn(v*vec2(.09,.13)),run=gn(vec2(warp*.075,at3.y*.009))*.42+gn(vec2(warp*.23+3.,at3.y*.02))*.30+gn(vec2(warp*.71,at3.y*.045))*.28,ledge=gn(v*vec2(.045,.12)+5.)*.6+gn(v*vec2(.15,.33))*.4;
    bare*=1.-.92*smoothstep(.56,.66,ledge+.16*(big-.5));
    vec3 rock=mix(vec3(${c(o.rock2??0x4c4640)}),vec3(${c(o.rock??0xa39684)}),smoothstep(${(.38-(o.streak??.1)).toFixed(2)},.62,run))*(.62+.42*gn(v*.09+big*3.)+.34*gn(v*vec2(.31,.24)));
    vec3 col=mix(wood,rock,bare);
    ${o.snow!==undefined?`float line=${o.snow.toFixed(1)}+${(o.snow*.22).toFixed(1)}*(gn(vec2(side*.018,at3.y*.01))-.5)*2.+${(o.snow*.1).toFixed(1)}*(run-.5)*2.;float white=smoothstep(-6.,10.,at3.y-line-26.*smoothstep(.62,.34,n.y));col=mix(col,vec3(.86,.89,.94)*(.86+.2*run),white);bare=mix(bare,1.,white);`:''}
    diffuseColor.rgb=col;deep_=mix(.42+.75*crown,1.,max(bare,1.-near));
    // Crowns and cracks lean towards the light, as long as they are wider than a dot.
    {float d=${(+q*.16).toFixed(2)},h0=relief(w,bare),hx=relief(w+vec2(d,0.),bare),hy=relief(w+vec2(0.,d),bare);lean_=vec3((h0-hx),(h0-hy)*.8,0.)*mix(4.2,2.2,bare)*near;}}`)
   .replace('#include <normal_fragment_maps>','normal=normalize(normal+mat3(viewMatrix)*(vec3(1.,0.,.21)*lean_.x+vec3(0.,1.,-.5)*lean_.y));')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.35;material.specularF90=.1;')
   .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=deep_;reflectedLight.directDiffuse*=mix(1.,deep_,.5);')
 }
 m.customProgramCacheKey=()=>'wilds'+JSON.stringify(o);return distant(m,murk,k)
}
// The mountain itself: h over a grid, foot is where it goes under. Finer near the middle when pinch is set.
export function massif(root:T.Object3D,m:T.Material,o:{x0:number,x1:number,z0:number,z1:number,nx:number,nz:number,h:(x:number,z:number)=>number,foot?:number,name:string,pinch?:number}){
 const p:number[]=[],i:number[]=[],{nx,nz}=o,foot=o.foot??-4,k=o.pinch??0,ease_=(t:number)=>{const s=2*t-1;return .5+.5*(s*(1-k)+k*s*s*s)}
 for(let j=0;j<=nz;j++)for(let a=0;a<=nx;a++){const x=o.x0+(o.x1-o.x0)*ease_(a/nx),z=o.z0+(o.z1-o.z0)*j/nz;p.push(x,max(foot-1,o.h(x,z)),z);if(j&&a){const q=j*(nx+1)+a;if(max(p[3*q+1],p[3*q-2],p[3*(q-nx-1)+1],p[3*(q-nx-2)+1])>foot)i.push(q-nx-2,q-1,q-nx-1,q-nx-1,q-1,q)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i);g.computeVertexNormals();const e=new T.Mesh(g,m);e.name=o.name;e.userData.noShadow=true;root.add(e);return e
}
// Value noise in the plane, for shaping ground.
const hash=(x:number,y:number)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)}
export const ripple=(x:number,y:number)=>{const a=Math.floor(x),b=Math.floor(y),f=x-a,g=y-b,u=f*f*(3-2*f),v=g*g*(3-2*g);return (hash(a,b)*(1-u)+hash(a+1,b)*u)*(1-v)+(hash(a,b+1)*(1-u)+hash(a+1,b+1)*u)*v}
// Red sandstone: beds of the old sea floor one on another, joints that run
// down through them, dark varnish where rain has come over the edge.
export function sandstone(murk:number,k:number,o:{light?:number,deep?:number,bed?:number,dressed?:number}={}){
 const m=new T.MeshStandardMaterial({roughness:.94,side:T.DoubleSide}),c=(v:number)=>new T.Color(v).toArray().map(x=>x.toFixed(4)).join(','),b=(1/(o.bed??1)).toFixed(3)
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 at3,n3;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nat3=(modelMatrix*vec4(transformed,1.)).xyz;n3=normalize(mat3(modelMatrix)*normal);')
  s.fragmentShader=`varying vec3 at3,n3;${noise}
   // What stands proud: hard beds, the grain of the sand, knobs between the hollows.
   float face_(vec2 v){float w=v.y*${b}+1.1*gn(v*vec2(.045,.03))+.25*gn(v*.31);float bed=gn(vec2(.7,w*.62))*.6+gn(vec2(3.1,w*2.1))*.3+gn(vec2(5.3,w*6.3))*.14;float pit=smoothstep(.62,.9,gn(v*vec2(.42,.62)+9.))*.55+smoothstep(.6,.9,gn(v*vec2(1.3,1.9)))*.22;return bed+.22*gn(v*vec2(1.7,.35))+.12*gn(v*3.7)-pit;}
   vec3 lean_;float deep_;\n`+s.fragmentShader.replace('#include <map_fragment>',`{
    vec3 n=normalize(n3);vec3 a=abs(n);float side=a.x>a.z?at3.z+at3.x*.3:at3.x+at3.z*.3;vec2 v=a.y>.8?at3.xz*.7:vec2(side,at3.y);float px=max(length(dFdx(at3)),length(dFdy(at3))),near=1.-smoothstep(.12,.7,px),mid=1.-smoothstep(.5,2.6,px);
    float h=face_(v),w=at3.y*${b}+1.1*gn(v*vec2(.045,.03))+.25*gn(v*.31),band=gn(vec2(.7,w*.31)),fine=gn(vec2(3.1,w*1.5)),big=gn(v*.021+3.)*.6+gn(v*.07)*.4;
    vec3 rock=mix(vec3(${c(o.deep??0x8f4a2a)}),vec3(${c(o.light??0xd99a63)}),clamp(.12+.75*band+.45*(fine-.5)+.35*(big-.5),0.,1.));
    float run=gn(vec2(side*.23,at3.y*.018))*.6+gn(vec2(side*.83,at3.y*.05))*.4;rock=mix(rock,vec3(.085,.040,.026),smoothstep(.55,.80,run+.12*(big-.5))*.62*(1.-smoothstep(.45,.8,a.y)));
    rock=mix(rock,vec3(${c(o.light??0xd99a63)})*1.04,smoothstep(.55,.9,n.y)*.55);
    diffuseColor.rgb=rock*(.70+.5*mix(.6,h,mid));deep_=mix(1.,.45+.8*h,mid*${(.8-.55*(o.dressed??0)).toFixed(2)});
    {float e=.14+px*.7;vec2 g=vec2(face_(v+vec2(e,0.))-h,face_(v+vec2(0.,e))-h)/e;vec3 t=a.y>.8?vec3(1.,0.,0.):a.x>a.z?vec3(.29,0.,.96):vec3(.96,0.,.29);lean_=-(t*g.x+vec3(0.,1.,0.)*g.y)*mix(.16,.30,near)*mid*(1.+near*.4)*${(1-.7*(o.dressed??0)).toFixed(2)};}}`)
   .replace('#include <normal_fragment_maps>','normal=normalize(normal+mat3(viewMatrix)*lean_);')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.4;material.specularF90=.12;')
   .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=deep_;reflectedLight.directDiffuse*=mix(1.,deep_,.35);')
 }
 m.customProgramCacheKey=()=>'sandstone'+JSON.stringify(o);return distant(m,murk,k)
}
// Any skin over a grid, u along and v up. Several can share one material and one call.
export function skins(root:T.Object3D,m:T.Material,list:{P:(u:number,v:number)=>readonly number[],nu:number,nv:number,loop?:boolean}[],name:string){
 const all=list.map(({P,nu,nv,loop})=>{const p:number[]=[],i:number[]=[];for(let j=0;j<=nv;j++)for(let a=0;a<=nu;a++){p.push(...P(a/nu,j/nv));if(j&&a){const q=j*(nu+1)+a;i.push(q-nu-2,q-nu-1,q-1,q-nu-1,q,q-1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i);g.computeVertexNormals()
  if(loop){const n=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu,v=new T.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}}return g})
 const e=new T.Mesh(all.length>1?mergeGeometries(all):all[0],m);e.name=name;e.castShadow=e.receiveShadow=true;root.add(e);return e
}
// Dunes, a beach, dry pasture: sand in ripples with grass that holds it where
// it can. cover is the share of grass, high adds more of it with the height.
export function strand(o:{sand:number,sand2?:number,grass:number,grass2:number,cover:number,high?:number,rib?:number,wet?:number}){
 const c=(v:number)=>'vec3('+new T.Color(v).toArray().map(x=>x.toFixed(4)).join(',')+')',n=(v:number)=>v.toFixed(3),m=new T.MeshStandardMaterial({roughness:.96})
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 at3,n3;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nat3=(modelMatrix*vec4(transformed,1.)).xyz;n3=normalize(mat3(modelMatrix)*normal);')
  s.fragmentShader=`varying vec3 at3,n3;${noise}\nvec2 tilt_;float deep_;\n`+s.fragmentShader.replace('#include <map_fragment>',`{
   vec2 q=vec2(at3.x+at3.z*.23,at3.z-at3.y*1.2-at3.x*.2);float px=max(length(dFdx(at3)),length(dFdy(at3))),near=1.-smoothstep(.03,.22,px),mid_=1.-smoothstep(.3,1.6,px),big=gn(q*.045)*.55+gn(q*.13)*.3+gn(q*.41)*.15,fine=gn(q*2.3)*.5+gn(q*6.1)*.5,blade=gn(vec2(q.x*9.,q.y*2.6))*.6+gn(vec2(q.x*21.,q.y*5.))*.4;
   float g=smoothstep(.52,.64,big+.26*(gn(q*.83)-.5)+${n(o.cover-.5)}+${n(o.high??0)}*at3.y+.22*(fine-.5)*mid_);
   float rib=sin(q.y*${n(o.rib??14)}+3.*gn(q*.5)+1.4*gn(q*1.7));
   vec3 sand=mix(${c(o.sand)},${c(o.sand2??o.sand)},gn(q*.21+5.))*(.86+.22*fine)*(1.+.07*rib*near);
   vec3 grass=mix(${c(o.grass)},${c(o.grass2)},clamp(gn(q*.17+9.)*.7+blade*.6*mid_-.1,0.,1.))*(.66+.62*mix(.5,blade,mid_));
   diffuseColor.rgb=mix(sand,grass,g);deep_=mix(1.,.62+.5*blade,g*mid_);tilt_=mix(vec2(.03,.16*cos(q.y*${n(o.rib??14)}+3.*gn(q*.5)))*near,vec2(gn(q*3.1)-.5,gn(q*3.7+4.)-.5)*.9*mid_,g);}`)
   .replace('#include <normal_fragment_maps>','normal=normalize(normal+mat3(viewMatrix)*vec3(tilt_.x,0.,tilt_.y));')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.4;material.specularF90=.12;')
   .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=deep_;')
 }
 m.customProgramCacheKey=()=>'strand'+JSON.stringify(o);return m
}
