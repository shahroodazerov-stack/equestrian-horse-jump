// Dust in the coat and the shine under it. One small picture for each horse
// keeps, by the half centimetre, how much dust is left and how the hair was last laid: against
// the way it grows, roughly along it by the dandy brush, or smooth as glass by the body brush. The brush changes
// it, the shader shows it. A stroke is as wide as the brush, and one sees where it ended.
import * as T from 'three'
import {rand,clip,mix} from '../../mesh'
import {furOf} from '../../hide'
import {ease} from '../loose'
import {wrap} from './seasons'
import type {Loose} from '../loose'
import type {Region} from '../hands'

// A third of a centimetre to the cell, seen from the side. Two pictures lie one over the other in it: below what is left
// of the dust and how smooth the hair lies, above which way the last stroke turned the hair and what each tuft of bristles drew.
const W=810,H=678,left=-1.08,scale=300,above=4*W*H
const bristles={dandy:[.080,.034],body:[.076,.050],hand:[.045,.050]} as const,edge=.0045 // half as long and half as wide as what touches him, and how softly it ends, in metres
const cell=(x:number,y:number)=>[(x-left)*scale,y*scale] as const
// Names for the parts of a horse, from a point on the standing body.
export function regionOf(p:T.Vector3):Region{
 const {x,y}=p
 if(y<.86&&Math.abs(p.z)>.04)return 'legs'
 if(Math.hypot(x-1.06,(y-2.03)*1.1)<.13)return 'poll'
 if(x>1.05-.45*(y-1.75)&&y>1.36&&x>.98)return 'face'
 if(x>.16&&x<.58&&y>1.46)return 'withers'
 if(x>.42+.55*Math.max(0,1.62-y)&&y>1.33)return 'neck'
 if(x>.30)return 'shoulder'
 if(x<-.46)return 'croup'
 return y>1.38?'back':y<1.12?'belly':'back'
}
// The coat learns once to carry dust. Taught twice, the shader would declare
// everything twice and the horse would vanish the second time it is groomed.
// Two arm's lengths away the coat of a horse shows none of what the ride needs to show at twenty
// metres. The shader of the Horse thread is not touched: these lines of it are found and changed
// for a horse that is being groomed, and for no other. tests/yard/workday.test.ts looks for them.
export const near:readonly (readonly [string,string])[]=[
 // The brush lays the hair the way it goes. Everything the coat draws, locks, single hairs and the way the light lies on them, asks this one line.
 ['own_=sin(cloudOwn*vec3(1.,2.1,1.7));','own_=sin(cloudOwn*vec3(1.,2.1,1.7));layAt=strokedTo_(layAt);'],
 // The folds of a turned neck stood there side by side like combed clay. From here they are one or
 // two soft ones, and no two are alike.
 ['creased(R,cloudA,px);',`creased(R,cloudA,px);
    float trunk_=smoothstep(.82,1.02,R.y)*smoothstep(1.04,.94,R.x-.45*max(0.,1.5-R.y));
    {float few_=trunk_*smoothstep(-.30,-.20,R.x),some_=smoothstep(.42,.66,cloud3(R*vec3(5.,3.1,5.)+cloudOwn));foldUp*=mix(1.,.10+.34*some_,few_);foldIn*=mix(1.,.06+.26*some_,few_);
     // Each wrinkle had a shade of its own as well.
     hideAO=mix(hideAO,1.-(1.-hideAO)*.22,trunk_*smoothstep(1.06,1.22,R.y));}`],
 // So did the wrinkles that were cut into the sculpture. The muscles have a picture of their own and stay.
 ['hairN=vec3(m,','m*=1.-.86*trunk_;hairN=vec3(m,'],
 // An old scar has white hairs among the others. From two arm's lengths away it was a stroke of chalk.
 // The folds before the blade and the ribs were made for a horse that is seen across the ring. There he
 // is looked up in the picture of his muscles as if from farther away: what is large stays, what lies
 // side by side like the teeth of a comb is gone. Veins lie lower down and are left alone. (The third channel of the second
 // picture holds colours now, not depth.)
 ['vec3 form=textureGrad(formMap,formAt,dFdx(vNormalMapUv),dFdy(vNormalMapUv)).rgb*2.-1.;form.b*=1.+.12*work_;form.xy=mix(form.xy,textureGrad(workMap,formAt,dFdx(vNormalMapUv),dFdy(vNormalMapUv)).rg*2.-1.,work_);',`vec2 rib_=(R.xy-vec2(-.02,1.24))*vec2(2.7,4.6);float ribs_=exp(-dot(rib_,rib_)*dot(rib_,rib_)),blade_=length((R.xy-vec2(.57,1.255))*vec2(8.,8.5)),large_=trunk_*max(max(smoothstep(1.28,1.44,R.y)*smoothstep(.10,.26,R.x),.75*ribs_*smoothstep(1.02,1.14,R.y)),.9*exp(-blade_*blade_)),far_=mix(1.,max(1.,.034/max(px,.0002)),large_);
    vec2 wideX=dFdx(vNormalMapUv)*far_,wideY=dFdy(vNormalMapUv)*far_;vec3 form=textureGrad(formMap,formAt,wideX,wideY).rgb*2.-1.;form.b*=1.+.12*work_;form.xy=mix(form.xy,textureGrad(workMap,formAt,wideX,wideY).rg*2.-1.,work_);`],
 ['scarHere*clamp(.46+.5*hideFine+.7*tone,.12,.78)','scarHere*clamp(.04+.4*hideFine+.3*tone,.0,.15)'],
 ['foldUp+=scarHigh;','foldUp+=.22*scarHigh;'],
 ['saddled(R,hideFine*smoothstep(.0045,.0010,px),2.*cloudC+tone)*.80)','saddled(R,hideFine*smoothstep(.0045,.0010,px),2.*cloudC+tone)*.34)'],
 ['float g_=.30*exp(-dot(fold_,fold_));','hideRise*=1.-.45*ribs_;hideForm*=1.-.45*ribs_;float g_=.30*exp(-dot(fold_,fold_));'],
 // Under the thin skin of a fit horse the veins stand out at rest as well, for whoever is an arm's length away.
 ['float full_=max(.30*','float full_=max(.26+.30*'],
 // Each lock lies a few degrees higher or lower than the one beside it. So the light on him has no soft edge as from
 // an airbrush: it breaks off from lock to lock.
 ['float returnWeight=(1.-.5*hideVelvet)*furry*','strandT=normalize(strandT+normal*(.15*turn2_+.07*lock2_));furLie=normalize(furLie+normal*(.055*turn2_+.03*lock2_));\n    float returnWeight=(1.-.5*hideVelvet)*furry*'],
 ['{float s_=dot(reflectedLight.directSpecular,vec3(.3,.6,.1))*furry;','reflectedLight.directSpecular*=mix(1.,clamp(1.+(.95*turn2_+.95*lock2_)*(1.-.35*hideInk),.06,2.6)*(1.-.79*hideInk),furry);\n    {float s_=dot(reflectedLight.directSpecular,vec3(.3,.6,.1))*furry;']
]
type Taught={coatMap:{value:T.Texture},ahead:{value:T.Vector3}}
const taught=new WeakMap<T.Material,Taught>()
let none:T.DataTexture|undefined
const clean=()=>{if(!none){none=new T.DataTexture(new Uint8Array([0,128,0,128]),1,1,T.RGBAFormat);none.needsUpdate=true}return none}
function dressed(material:Loose['material']):Taught{
 const known=taught.get(material);if(known)return known
 const before=material.onBeforeCompile.bind(material),key=material.customProgramCacheKey.bind(material)
 const coatMap={value:clean() as T.Texture},ahead={value:new T.Vector3(1,0,0)}
 material.onBeforeCompile=(s,q)=>{
  before(s,q);Object.assign(s.uniforms,{coatMap,ahead_:ahead});for(const [was,is] of near)s.fragmentShader=s.fragmentShader.replace(was,()=>is)
  s.vertexShader='varying vec3 dustAt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n dustAt=position;')
  s.fragmentShader=`varying vec3 dustAt;uniform sampler2D coatMap;uniform vec3 ahead_;float dust_,lies0_,cake_,grit_,tufts_,lock2_,turn2_,track_,laned_;vec3 satinAll_,laidAll_;
   float dh_(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
   float dn_(vec3 p){p=vec3(.80*p.x-.36*p.y+.48*p.z,.60*p.x+.48*p.y-.64*p.z,.80*p.y+.60*p.z);vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(dh_(i),dh_(i+vec3(1,0,0)),f.x),mix(dh_(i+vec3(0,1,0)),dh_(i+vec3(1,1,0)),f.x),f.y),mix(mix(dh_(i+vec3(0,0,1)),dh_(i+vec3(1,0,1)),f.x),mix(dh_(i+vec3(0,1,1)),dh_(i+vec3(1,1,1)),f.x),f.y),f.z);}
   // What the upper half of the picture says of a place: which way the hair was turned, and the line a tuft of bristles left.
   vec2 stroked_(vec3 p){vec4 c=texture2D(coatMap,vec2((p.x+1.08)/2.70,(p.y+2.26)/4.52));return (p.z<0.?c.rg:c.ba)*2.-1.00392;}
   vec3 strokedTo_(vec3 l){float a=stroked_(dustAt).x*1.4*(dustAt.z<0.?-1.:1.),c=cos(a),s=sin(a);return vec3(l.x*c-l.y*s,l.x*s+l.y*c,l.z);}
   // How much of a light that is as large as a door lies on hair that is laid flat: \`t\` along it, \`b\` across, \`wide\` half the height of the door as the hair sees it.
   // It is brightest in the middle and runs out softly, as light on satin does.
   float satin_(vec3 l,vec3 to,vec3 n,vec3 t,vec3 b,float wide,float round){vec3 h=normalize(l+to);float c=max(.05,dot(n,h)),a=dot(t,h)/c,s=dot(b,h)/c;a/=wide;return (.62*exp(-a*a)+.38/(1.+a*a*a*a))*exp(-s*s/round)*clamp(dot(n,l)*1.3+.10,0.,1.);}
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   // Hair lies on hair, and what one sees of it from one to three metres is not the single one but locks: some twenty
   // that lie together, two or three points of the picture wide and as long as a joint of a finger, each a shade of its own
   // and each turned a little to the light. They go the way of the hair, and so one sees that way: down the
   // neck, round the whorl in the flank and up from there to the stifle, apart before the breast. lock2_ is how light
   // a lock is, turn2_ how it is turned.
   lock2_=turn2_=0.;
   #if HIDE_RICH==1
   {float seen2_=1.-smoothstep(.0070,.0150,px);if(seen2_>0.&&R.y>.13){
    vec3 gx=dFdx(R),gy=dFdy(R),G=abs(cross(gx,gy));G=G/max(1e-14,max(G.x,max(G.y,G.z)))+.18*vec3(cloudB,cloudC,-cloudB);
    vec2 at_,way,ux,uy,o=vec2(.5),w=o;laid_(G.z>=max(G.x,G.y)?2:G.y>=G.x?1:0,R,layAt,gx,gy,at_,way,ux,uy);at_+=.0035*vec2(cloudB,cloudA);TURNED(way);
    float size2_=clamp(log2(max(px,1e-5)/.00036)+1.25-.6*smoothstep(1.08,1.22,R.x)*step(1.4,R.y),1.,5.2),n_=floor(size2_),wide_=smoothstep(.25,.75,size2_-n_);
    #define LOCK(t) strand_(at_,t,vec2(exp2(-.74*n_),exp2(-n_)),n_*vec2(.137,.291)+.53,ux,uy)
    #define LOCKS(t) strand_(at_,t,vec2(exp2(-.74*n_-.74),exp2(-n_-1.)),n_*vec2(.137,.291)+.82,ux,uy)
    if(wide_<.98){CROSSED(o,LOCK)}
    if(wide_>.02){CROSSED(w,LOCKS)o=wide_<.98?over_(o,w,wide_):w;}
    seen2_*=(1.-hideHorn)*(1.-.8*hideBare)*(1.-.8*hideVelvet);
    lock2_=clamp((o.x-.50196)*2.55,-1.,1.)*seen2_;turn2_=(abs(fract(o.y*3.+.25)-.5)*4.-1.)*.75*seen2_;
   }}
   #endif
   {
    // The edge of what is brushed does not go over the coat as a line. It breaks up from hair to hair.
    // It runs out in lanes along the hair, long ones and short ones, as the bristles leave it.
    vec3 lane_=vec3(.80*dustAt.y-.60*dustAt.x,.80*dustAt.x+.60*dustAt.y,dustAt.z);float lane1_=dn_(lane_*vec3(62.,4.6,14.)),lane2_=dn_(lane_*vec3(165.,11.,30.)+7.);
    vec2 rag_=vec2(.80,.60)*((lane1_-.5)*.105+(lane2_-.5)*.060)+(vec2(dn_(dustAt*150.),dn_(dustAt*150.+5.))-.5)*.010+vec2(.012,-.006)*hideFine;
    const vec2 all_=vec2(2.70,4.52);vec2 there_=vec2(dustAt.x+1.08,dustAt.y);
    // Where no brush has been the dust lies as the straw left it, in patches and not in lanes.
    vec4 plain_=texture2D(coatMap,there_/all_);float brushed_=smoothstep(.22,.60,abs(mix(plain_.a,plain_.g,smoothstep(.02,-.02,dustAt.z))*2.-1.));rag_*=mix(.22,.075,brushed_);track_=stroked_(dustAt).y;there_+=rag_;
    vec4 c_=.46*texture2D(coatMap,there_/all_)+.18*(texture2D(coatMap,(there_+vec2(.0025,.0010))/all_)+texture2D(coatMap,(there_+vec2(-.0020,.0020))/all_)+texture2D(coatMap,(there_+vec2(-.0005,-.0027))/all_));vec2 own_=mix(c_.ba,c_.rg,smoothstep(.02,-.02,dustAt.z));
    float far_=smoothstep(.0012,.006,length(fwidth(dustAt)));
    grit_=mix(dn_(dustAt*vec3(340.,520.,340.))*.6+dn_(dustAt*vec3(140.,60.,140.))*.4,.5,far_*.7);
    float n_=dn_(dustAt*31.)*.6+dn_(dustAt*83.)*.4;
    lies0_=own_.y*2.-1.;dust_=clamp(own_.x*1.15-.25*(n_-.4)*step(.02,own_.x),0.,1.);
    // (Brushed against the hair it is a lane as well, only duller, or there was a dark stain where his hair turns at the throat.)
    // Where the brush went it lies as good as nowhere, and beside it as before. Between the two there are a few hairs and no twilight, and some
    // long ones lie over from the one into the other.
    laned_=smoothstep(.42,.60,max(lies0_,-.86*lies0_)+.34*(lane2_-.5)+.20*hideFine*(1.-far_));dust_*=1.-.62*laned_;
    // Where half of it is gone it is gone from some hairs and still lies on others.
    {float half_=smoothstep(.0,.12,dust_)*smoothstep(.52,.16,dust_);dust_=clamp(dust_+(.55*lane1_+.45*lane2_-.52)*.30*half_*(1.-.5*far_),0.,1.);}
    // Between the locks the brush gets at it last, and what is left lies in threads the way the hair goes.
    dust_=clamp(dust_*(1.+(.55*lock2_+.28*turn2_)*smoothstep(.95,.35,dust_)),0.,1.);
    // Dust sits on the tips of the hair. Mud holds them together in scales.
    float m_=dn_(dustAt*19.+2.5*n_)*.5+dn_(dustAt*47.)*.3+dn_(dustAt*120.)*.2;cake_=smoothstep(.50,1.20,dust_+.30*(m_-.5));
    // A dusty coat stands up in tufts, a finger wide and longer with the hair.
    vec3 tuft_=vec3(.80*dustAt.x+.60*dustAt.y,.80*dustAt.y-.60*dustAt.x,dustAt.z);
    float t_=.52+.45*hideFine;tufts_=mix(1.,.84+.32*smoothstep(.15,.90,t_),(1.-smoothstep(.0035,.010,length(fwidth(dustAt))))*min(1.,dust_*1.6)*(1.-.5*max(0.,lies0_)));
    // It is dry earth and the dust of his own skin, so it is dull and paler than he is: a bay goes grey as
    // the lane, a black one like old felt, and on a grey it is a yellow stain.
    // Mud is browner and darker. It lies between the hairs, and single hairs stand out of it.
    float light_=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)),in_=1.-smoothstep(-.35,.75,hideFine)*(1.-far_),shows_=clamp(dust_*(.62+.62*in_),0.,1.)*mix(1.,tufts_,.4);shows_=mix(shows_,shows_*shows_*(3.-2.*shows_),.12);
    vec3 earth_=mix(vec3(.086,.067,.051),vec3(.168,.122,.086),smoothstep(.006,.046,light_))*(.80+.40*n_);earth_=mix(earth_,earth_*vec3(.62,.56,.50)*(.80+.3*in_),cake_);
    earth_=mix(earth_,diffuseColor.rgb*vec3(.68,.60,.47),smoothstep(.13,.27,light_));
    // What lies on him everywhere is no other brown but a grey veil: his own colour is seen through it, and what one brushes free differs
    // from it by its shine and by how the hair lies, more than by its colour. Only where he lay in the wet it covers him.
    {float own_l=dot(earth_,vec3(.2126,.7152,.0722))/max(light_,.004);earth_=mix(earth_,diffuseColor.rgb*own_l,.52*smoothstep(.022,.055,light_)*smoothstep(.27,.13,light_));} // A chestnut is one under it as well.
    earth_=mix(mix(vec3(dot(earth_,vec3(.2126,.7152,.0722))),earth_,.74)*vec3(1.02,1.,.95)*1.22,earth_,max(cake_,smoothstep(.13,.27,light_)));
    diffuseColor.rgb=mix(diffuseColor.rgb,earth_,clamp(shows_*mix(.80,.92,cake_)+cake_*.15,0.,.86));
    // Scales of the skin, light and very small, where the brush has brought them up.
    diffuseColor.rgb+=vec3(.20,.165,.125)*smoothstep(.83,.96,dn_(dustAt*vec3(610.,560.,610.)))*(1.-far_)*smoothstep(.06,.30,dust_)*(1.-cake_)*.30;
    // Brushed the wrong way the roots show, and they are darker and duller.
    diffuseColor.rgb*=1.-.22*max(0.,-lies0_)*(.6+.8*grit_);
    // Clean and laid flat, the coat is deeper in colour than on the tray.
    diffuseColor.rgb=mix(diffuseColor.rgb,pow(diffuseColor.rgb,vec3(1.03))*vec3(1.03,1.,.95),max(0.,lies0_)*(1.-dust_));
    // A dark bay is a warm brown and no black with a red breath on it: under a cool sky one sees that only if the hair gives back its own colour.
    // The clouds in his coat that are darker still get as much of it, or what one has brushed is spotted like a bruise.
    diffuseColor.rgb*=mix(vec3(1.),mix(vec3(1.44,1.68,1.38),vec3(1.05,1.22,1.02),smoothstep(.007,.017,light_)),(1.-dust_)*smoothstep(.0045,.0075,light_)*smoothstep(.060,.028,light_)*smoothstep(1.35,1.9,diffuseColor.r/max(.001,diffuseColor.g)));
    diffuseColor.rgb*=min(1.,mix(1.,tufts_,.6));
    // Brown hair that is clean is deeper than it was painted: the light goes in, and what comes back is the shine on it.
    diffuseColor.rgb*=1.-.20*(1.-dust_)*smoothstep(.012,.035,light_)*smoothstep(.30,.12,light_);
    // Between two locks one looks in. In dust they stand farther apart.
    diffuseColor.rgb*=max(.2,1.+(lock2_*mix(.30,.42,dust_)+.07*turn2_)*mix(1.,.62,smoothstep(.12,.34,light_)));
    #ifdef HIDE_RICH
     hideDye=diffuseColor.rgb;
    #endif
    // Hair that lies like glass throws the light back in one place, and everywhere else one looks deep into it.
    diffuseColor.rgb*=1.-.52*smoothstep(.1,.9,lies0_)*(1.-dust_)*smoothstep(.40,.12,light_);
    diffuseColor.rgb*=1.+.15*track_*max(0.,lies0_)*(1.-.5*dust_);
   }`).replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
   roughnessFactor=clamp(roughnessFactor+.42*dust_+.16*max(0.,-lies0_)-.04*max(0.,lies0_)*(1.-dust_),.2,1.);
   `).replace('#include <clearcoat_normal_fragment_begin>',`
   {
    // Ruffled hair stands in tufts.
    vec2 d_=vec2(dn_(dustAt*vec3(150.,55.,150.))-.5,dn_(dustAt*vec3(150.,55.,150.)+9.)-.5);
    float rough_=max(0.,-lies0_)*.75+cake_*.55;normal=normalize(normal+rough_*(d_.x*normalize(cross(normal,vec3(0.,1.,.01)))+d_.y*vec3(0.,1.,0.)));
   }
   normal=normalize(normal+tbn[1]*(.17*turn2_+.20*track_*max(0.,lies0_)*(1.-dust_))+tbn[0]*(.10*lock2_));
   #include <clearcoat_normal_fragment_begin>`).replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
   material.specularColor*=(1.-.93*min(1.,1.25*dust_))*(1.+.12*max(0.,lies0_))*(1.-.45*max(0.,-lies0_));
#ifdef USE_SHEEN
    material.sheenColor*=1.-.85*dust_;
#endif
`).replace('vec3 totalDiffuse =',`{
    // Where the thigh goes in behind the flank there is a fold as deep as a hand. The picture of the shadows
    // is too coarse for it, and light stood in there like a wedge of orange.
    float fold_=smoothstep(.30,.66,dot((vec4(normalize(vNormal),0.)*viewMatrix).xyz,ahead_))*smoothstep(-.70,-.60,restAt.x)*smoothstep(-.26,-.33,restAt.x)*smoothstep(.72,.86,restAt.y)*smoothstep(1.30,1.20,restAt.y);
    reflectedLight.directDiffuse*=1.-.90*fold_;reflectedLight.directSpecular*=1.-fold_;reflectedLight.indirectDiffuse*=1.-.42*fold_;
   }
   {
    // THE BLOOM. That is what one brushes for. Hair that is clean and lies flat is a mirror of many small
    // threads: along the hair it is narrow and across it wide, so the open door lies on him in bands over neck,
    // shoulder, ribs and croup, and each band goes with the muscle. It has the colour of the sky and only
    // a little of his own. Dust takes all of it away, and hair that was brushed the wrong way most of it.
    satinAll_=laidAll_=vec3(0.);float px0_=length(fwidth(restAt)),glass0_=max(0.,lies0_);glass0_=smoothstep(.12,1.,glass0_);float clear0_=pow(1.-min(1.,1.55*dust_),1.5)*(.24+.40*max(0.,lies0_)+.70*glass0_)*(1.-.85*max(0.,-lies0_))*(1.-hideHorn)*(1.-.9*hideBare)*(1.-hideVelvet)*(1.-.55*hideWhite)*(1.-.88*smoothstep(.05,.5,whorlHere))*mix(.45,1.,smoothstep(.45,.95,dustAt.y))*mix(1.,.5,smoothstep(1.04,1.16,restAt.x)*step(1.4,restAt.y));
    if(clear0_>.004){
     vec3 to0_=normalize(vViewPosition),n0_=normalize(mix(normal,normalize(vNormal),.25)),t0_=normalize(strandT-n0_*dot(strandT,n0_)),b0_=cross(n0_,t0_);
     vec3 hue0_=sqrt(hideDye/max(.004,max(hideDye.r,max(hideDye.g,hideDye.b))));float threads0_=clamp(1.+.60*hideGlint+.25*hideFine+.85*turn2_+.75*lock2_,.08,3.2),skim0_=1.-saturate(dot(n0_,to0_));
     t0_=normalize(t0_+n0_*(.13*turn2_+.09*lock2_+.05*hideGlint));
     vec3 shine0_=vec3(0.),satin0_=vec3(0.);
     // The light is no point but an open door as high as he is, and over it the sky. Hair that lies like glass mirrors all of it: one band along his
     // upper line, one over shoulder and ribs and, from the foot of the door, one on the flat of the neck, smooth as satin, and both slide over the muscles when he breathes or you move. Hair
     // that is only brushed clean mirrors a narrow piece, broken from lock to lock.
     vec3 g0_=normalize(mix(normal,normalize(vNormal),.64)),s0_=normalize(strandT-g0_*dot(strandT,g0_));s0_=normalize(s0_+g0_*(.030*turn2_+.022*lock2_));
     // From near it is threads that shine and between them one looks into the dark. A light that lies on all of them alike is ash.
     float close0_=smoothstep(.0016,.0004,px0_),silk0_=clamp(1.+mix(.22,.95,close0_)*hideGlint+mix(.10,.65,close0_)*hideFine+.30*turn2_+.30*lock2_+.62*track_,.16,2.4);silk0_*=mix(1.,silk0_,.35);
     #if NUM_DIR_LIGHTS>0
     {vec3 h_=normalize(directionalLights[0].direction+to0_);float a_=dot(t0_,h_),b_=dot(b0_,h_),c_=max(.05,dot(n0_,h_)),sky0_=0.;
      // A hard, narrow light on the ridge of the muscle, nearly the colour of the lamp, and a wide one round it that has
      // gone into the hair and comes out brown.
      // At the lowest quality there are no locks to break it, and so hard a light was a stroke of white paint there.
      #if HIDE_RICH==1
       const vec3 hard_=vec3(.075,.0085,.085);
      #else
       const vec3 hard_=vec3(.022,.030,.150);
      #endif
      shine0_+=directLight.color*saturate(dot(n0_,directionalLights[0].direction)*1.4+.12)*(hard_.x*(1.-.8*glass0_)*exp(-(a_*a_/hard_.y+b_*b_/hard_.z)/(c_*c_))*mix(vec3(1.05,1.,.90),hue0_,.45)+(.013+.038*glass0_)*exp(-(a_*a_/mix(.085,.050,glass0_)+b_*b_/.42)/(c_*c_))*mix(hue0_,vec3(1.),.22*glass0_));
      #if HIDE_RICH==1
       // Brown and black, and how much of black there is in it: a dark bay is dark, but his hair is red.
       float dark0_=(1.-hideWhite)*smoothstep(.20,.09,dot(hideDye,vec3(.3,.6,.1))),coal0_=hideInk*smoothstep(1.55,1.2,hideDye.r/max(.0004,hideDye.g));
       vec3 door_=directionalLights[0].direction,up_1=(viewMatrix*vec4(0.,1.,0.,0.)).xyz,over_1=normalize(up_1*1.15+door_*.55),low_1=normalize(door_-up_1*.80*dot(door_,up_1));
       sky0_=.029*satin_(door_,to0_,g0_,s0_,cross(g0_,s0_),.19,.40)+.0125*satin_(over_1,to0_,g0_,s0_,cross(g0_,s0_),.20,.60)+(mix(.011,.026,smoothstep(.12,.42,restAt.x))+.013*smoothstep(.52,.68,restAt.x))*satin_(low_1,to0_,g0_,s0_,cross(g0_,s0_),mix(.25,.40,smoothstep(.50,.70,restAt.x)),.80);sky0_*=.62+9.*sky0_;sky0_/=1.+mix(15.,62.,dark0_)*sky0_; // Where two of them lie on one another it is still hair and no frost.
       // Dust is warm and dull. On a dark coat the light is cool beside it, or one would take the one for the other.
       satin0_=directLight.color*sky0_*(.22*max(0.,lies0_)+.78*glass0_)*mix(mix(vec3(1.,1.,1.),vec3(1.03,1.,.94),smoothstep(.04,.11,hideDye.r)),hue0_,mix(.66,.92,dark0_*(1.-coal0_)))*mix(1.,.62,max(hideInk,.55*dark0_))*(.45+.55*hideAO)*mix(.82,1.,smoothstep(.02,.10,hideDye.r));
       // Hair that the brush has laid shines wherever one looks at it, not only where the door stands in it: half of what comes from the whole bright side of the
       // yard goes along the threads, brown from brown hair. So one sees after the first stroke where it went, and by the light and not by a dark place.
       {float near0_=satin_(normalize(door_*.55+to0_+up_1*.35),to0_,g0_,s0_,cross(g0_,s0_),.48,1.3);
        laidAll_=directLight.color*dark0_*max(laned_,smoothstep(.15,.05,dust_))*(1.-dust_)*near0_*.0046*mix(pow(hue0_,vec3(1.35))*1.1*vec3(1.,1.,.94),vec3(.60,.66,.74),coal0_)*pow(clamp(.95+.26*track_+.60*hideGlint+.45*hideFine+.36*lock2_,.30,1.8),1.5)*(.5+.5*hideAO)*(1.-hideHorn)*(1.-.45*smoothstep(.05,.5,whorlHere))*(1.-.30*max(0.,-lies0_));}
      #endif
     }
     #endif
     #if defined(USE_ENVMAP)&&defined(USE_ANISOTROPY)
      shine0_+=getIBLAnisotropyRadiance(to0_,n0_,.40,b0_,.62)*mix(vec3(.96,1.,1.03),vec3(1.),hideInk)*(.036+.055*glass0_+.30*skim0_*skim0_*skim0_)*mix(vec3(1.),hue0_,.66)*hideAO;
     #endif
     // The brightest place is still hair and not paint.
     shine0_/=1.+.85*dot(shine0_,vec3(.3,.6,.1));
     // Black hair swallows what is wide and keeps what is narrow.
     reflectedLight.directSpecular+=shine0_*clear0_*mix(threads0_,silk0_,.6*glass0_)*mix(1.,.26,hideInk);
     satinAll_=satin0_*silk0_*min(1.,clear0_*1.1);
    }
   }
   // What brown hair throws back has gone through it and is brown as well. White light lay on a bay like a grey veil, and he was a plum.
   {float brown_=(1.-hideInk)*(1.-hideWhite)*(1.-hideHorn)*(1.-.8*hideBare);vec3 warm_=hideDye/max(.004,max(hideDye.r,max(hideDye.g,hideDye.b)));warm_=mix(vec3(1.),pow(warm_,vec3(.42)),brown_);
    reflectedLight.directSpecular*=warm_;reflectedLight.indirectSpecular*=warm_*mix(1.,.80,brown_);}
   // The door in a black shoulder lay there as two bands of frost with a dark groove between them. A black horse shines like
   // dark lacquer: the light runs out softly over the muscle and never goes white, it is bluer than the lamp, and locks and
   // single hairs break it. What is bright is pressed down, and round it lies a wide sheen that also reaches into the hollow.
   {float coal2_=hideInk*(1.-min(1.,1.3*dust_))*(1.-hideHorn);if(coal2_>.01){
     float most2_=max(reflectedLight.directSpecular.r,max(reflectedLight.directSpecular.g,reflectedLight.directSpecular.b)),broken2_=clamp(.92+.55*lock2_+.40*turn2_+.30*hideFine,.25,1.7);
     reflectedLight.directSpecular*=mix(vec3(1.),vec3(.99,1.,1.)*mix(1.,broken2_,.55)/(1.+7.*most2_),coal2_);
     #if NUM_DIR_LIGHTS>0
     {vec3 to2_=normalize(vViewPosition),n2_=normalize(mix(normal,normalize(vNormal),.72)),h2_=normalize(directionalLights[0].direction+to2_),t2_=normalize(strandT-n2_*dot(strandT,n2_));float a2_=dot(t2_,h2_),l2_=saturate(dot(n2_,directionalLights[0].direction)*.9+.18);
      reflectedLight.directSpecular+=coal2_*directLight.color*vec3(.98,1.,1.02)*.0026*l2_*exp(-a2_*a2_*3.4)*broken2_*(.4+.6*hideAO)*(1.-.7*hideVelvet);}
     #endif
   }}
   // What a horse mirrors who has been done with the body brush goes over all of that, black or brown.
   reflectedLight.directSpecular+=satinAll_+laidAll_;
   // Under him stands his own shade: belly and the inside of the legs see the floor and not the sky.
   {float down2_=(vec4(normalize(mix(normal,normalize(vNormal),.6)),0.)*viewMatrix).y;reflectedLight.indirectDiffuse*=mix(.50,1.,smoothstep(-.92,.10,down2_));}
   // The bare skin deep in the fold before the stifle is dry, and nothing but his own thigh is before it. It mirrored the sky there in a hatched patch.
   {float deep2_=hideBare*step(restAt.x,1.)*(1.-hideHorn);reflectedLight.directSpecular*=1.-.92*deep2_;reflectedLight.indirectSpecular*=1.-.92*deep2_;reflectedLight.directDiffuse*=1.-.5*deep2_;}
   vec3 totalDiffuse =`)
 }
 material.customProgramCacheKey=()=>key()+'-dusty';material.needsUpdate=true
 // The single hairs at his outline carry the dust as well. In the light from the door they stand off neck, back and belly
 // as a seam of pale threads. Down the front of the face they are short, or a blaze had a torn white edge there.
 const edge=furOf(material)?.material;if(edge)wrap(edge,'-dusty',s=>{
  Object.assign(s.uniforms,{coatMap});s.fragmentShader='uniform sampler2D coatMap;\n'+s.fragmentShader.replace('hideDye=max(hideDye,vec3(0.))*mix(.80,1.32,tuftAt.y);',`{vec4 c_=texture2D(coatMap,vec2(restAt.x+1.08,restAt.y)/vec2(2.70,4.52));float d_=restAt.z<0.?c_.r:c_.b;hideDye=mix(max(hideDye,vec3(0.)),vec3(.215,.147,.092),.8*d_*(1.-smoothstep(.13,.27,dot(hideDye,vec3(.3,.6,.1)))))*mix(vec3(.85),vec3(1.75,1.62,1.45),tuftAt.y);}`)
  s.vertexShader=s.vertexShader.replace('transformed+=(D*corner.y*tuft.x*coatLong','up*=mix(1.,.30,smoothstep(1.08,1.22,restAt.x)*step(1.4,restAt.y));D=normalize(D+N*.22*tuft.y);\n   transformed+=(D*corner.y*tuft.x*1.55*coatLong')
 })
 const own={coatMap,ahead};taught.set(material,own);return own
}
export type Coat=ReturnType<typeof dusty>
// `soil` from 0 to 1: how it spent the night. `shine`: what good weeks left.
export function dusty(l:Loose,soil:number,seed=1,shine=.2){
 // A horse of the middle of the week is dusty enough to be worth a brush, and one that has been done today is not.
 const thick=.60*ease((soil-.12)/.38)+.38*soil,data=new Uint8Array(2*above).fill(128),r=rand(seed*977+13),map=new T.DataTexture(data,W,2*H,T.RGBAFormat)
 map.magFilter=map.minFilter=T.LinearFilter
 // The whole picture goes to the graphics card once. After that a stroke sends only the rows it has touched, and of those only as much as the brush is long.
 let sent=false;map.onUpdate=()=>{sent=true}
 // It lay on one side. There the dust is thick, with a cake of mud at the
 // hip, the elbow and the hock.
 const cakes=Array.from({length:9},(_,i)=>{const side=r()<.72?1:0,spot=[[-.72,1.22,.17],[-.60,.98,.13],[.30,.98,.14],[.50,1.08,.11],[-.80,.62,.09],[-.15,.98,.20],[.62,1.30,.08],[-.86,1.02,.10],[.60,.60,.07]][i];return {side,x:spot[0]+.1*(r()-.5),y:spot[1]+.1*(r()-.5),r:spot[2]*(.6+.7*r())}})
 const grid=Array.from({length:80*80},r),noise=(x:number,y:number)=>{const i=Math.floor(x),j=Math.floor(y),f=ease(x-i),g=ease(y-j),at=(a:number,b:number)=>grid[((a%80+80)%80)*80+(b%80+80)%80];return (at(i,j)*(1-f)+at(i+1,j)*f)*(1-g)+(at(i,j+1)*(1-f)+at(i+1,j+1)*f)*g}
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const x=i/scale+left,y=j/scale,k=4*(j*W+i),a=.8*x+.6*y,b=.8*y-.6*x,n=.55*noise(a*9,b*9)+.3*noise(a*23+7,b*23)+.15*noise(b*61,a*61+3)
  for(let s=0;s<2;s++){
   // A film of it lies everywhere, or one would not see where the brush has been. On his back and low down it is thicker.
   let d=.54+.10*clip((y-1.35)/.35)+.10*clip((1.0-y)/.6)+(s?.05:0)
   // In drifts, as the straw let go of it.
   d*=.66+.62*n
   d=Math.min(d,.76)
   for(const c of cakes)if(c.side===s)d+=.55*ease((1.55-Math.hypot(x-c.x,(y-c.y)*.8)/c.r)/1.35+.45*(n-.5))
   data[k+2*s]=Math.round(255*clip(d*thick*(1-.6*ease((x-.84)/.34))));data[k+2*s+1]=Math.round(128+100*Math.min(.5,shine))
  }
 }
 map.needsUpdate=true
 const {coatMap,ahead}=dressed(l.material);coatMap.value=map
 const at=(x:number,y:number,side:number)=>{const [u,v]=cell(x,y),i=Math.round(u),j=Math.round(v);return i<0||j<0||i>=W||j>=H?-1:4*(j*W+i)+(side<0?0:2)}
 return {
  map,
  // Which way he looks in the barn.
  heads(heading:number){ahead.value.set(Math.cos(heading),0,-Math.sin(heading))},
  dust(p:T.Vector3){const k=at(p.x,p.y,p.z);return k<0?0:data[k]/255},
  laid(p:T.Vector3){const k=at(p.x,p.y,p.z);return k<0?0:data[k+1]/127.5-1},
  // One touch of the brush: where, how firm, and whether it went with the hair (1) or against it (-1).
  // Returns the dust that came out. `way` is where it goes and `long` how the wood lies, both on the standing body.
  // What is under the bristles gets clean and nothing else, so a stroke has an edge, a finger wide.
  // The bristles do not all press alike: each tuft draws a line of its own along the stroke.
  stroke(p:T.Vector3,tool:'dandy'|'body'|'hand',firm:number,lay:number,way?:{x:number,y:number},long?:{x:number,y:number},turn=0){
   const [u,v]=cell(p.x,p.y),out={dust:0},pushed=[0,0],l=way?Math.hypot(way.x,way.y):0,a=l>1e-5?way!.x/l:-.8,b=l>1e-5?way!.y/l:-.6,m=long?Math.hypot(long.x,long.y):0,c_=m>1e-5?long!.x/m:-b,d_=m>1e-5?long!.y/m:a,c=-b,d=a
   // What a brush leaves has two straight sides, however aslant one holds it: as wide as the wood stands across the way it goes, and
   // clean from the one side to the other. Reckoned as a block of wood that is turned, it got least of all at the corners, and a stroke was a cloud.
   // Somebody who draws it along its own length still turns the wrist a little, and never cleans a stripe of three fingers.
   const across=Math.abs(c_*b-d_*a),[half,deep]=bristles[tool],h=(mix(Math.max(.046,deep),half*.94,ease(across*1.15))+edge)*scale,w_=(mix(.042,deep,across)+edge)*scale,e=2*edge*scale,rim=.0095*scale/e,jag=.040*scale,R=Math.ceil(Math.hypot(h+.0095*scale,w_)),goal=128+(lay<-.2?-92:tool==='body'?127:tool==='hand'?56:94),way_=128+127*Math.max(-1,Math.min(1,turn/1.4))
   const i0=Math.max(0,Math.floor(u-R)),i1=Math.min(W-1,Math.floor(u+R));if(i1<i0)return 0
   for(let j=Math.max(0,Math.floor(v-R));j<=Math.min(H-1,v+R);j++){if(sent){map.addUpdateRange(4*(j*W+i0),4*(i1-i0+1));map.addUpdateRange(above+4*(j*W+i0),4*(i1-i0+1))}for(let i=i0;i<=i1;i++){
    const x=i-u,y=j-v,q=(h-Math.abs(x*c+y*d))/e,z=(w_-Math.abs(x*d-y*c+jag*(noise((x*c+y*d)*.34+60,(u*a+v*b)*.012+5)-.5)))/e;if(q<=0||z<=0){
     // Some of it goes to the side and lies along the lane as a small ridge, thick here and thin there.
     if(z>0&&q>-rim&&tool!=='hand'&&lay>-.2)for(let s=0;s<2;s++){if((p.z<0)!==(s===0))continue;const k=4*(j*W+i)+2*s,was=data[k],top=was<70?64:Math.min(206,was+46),g=Math.sin(Math.PI*Math.min(1,-q/rim)**.6)*ease(z)*firm*clip(1.7*noise((x*c+y*d>0?90:50),(i*a+j*b)*.045+20)-.25);if(top>was)data[k]=was+(top-was)*clip(.16*g)}
     continue}
    // The line goes where the tuft goes, also when the stroke is bent.
    const line=.40*noise((x*c+y*d)*.46+40,(i*a+j*b)*.014+40)+.60*noise((x*c+y*d)*.97+9,(i*a+j*b)*.022+70),w=ease(q)*ease(z)*firm*mix(1,.30+1.4*line,.6)
    for(let s=0;s<2;s++){
     // Over the back both sides are under the same brush.
     const near=(p.z<0)===(s===0)?1:Math.abs(p.z)<.06?1-Math.abs(p.z)/.06:0;if(!near)continue
     const k=4*(j*W+i)+2*s,was=data[k],take=was*clip(w*near*(lay>-.2?.36:.085)*(was>215?.6:1));data[k]=was-take;out.dust+=take/2300;pushed[s]+=take
     // What the body brush has laid the dandy brush does not take away again.
     if(lay<-.2||data[k+1]<goal)data[k+1]+=(goal-(lay<-.2?0:12*(1-line))-data[k+1])*clip(w*near*(.6+.4*Math.abs(lay))*(tool==='body'?.30:.52))
     {const g=clip(w*near*.55);data[above+k]+=(way_-data[above+k])*g;data[above+k+1]+=(255*clip(1.7*(line-.5)+.5)-data[above+k+1])*g}
    }
   }}
   // Not all of it flies. The bristles push some along before them, and where the brush is lifted it lies as a pale seam.
   if(tool!=='hand'&&lay>-.2&&pushed[0]+pushed[1]>40){
    const front=(mix(.042,deep,across)+.004)*scale,wide=.011*scale,n=2*h*wide*.55
    for(let j=Math.max(0,Math.floor(v-R-wide));j<=Math.min(H-1,v+R+wide);j++){let i0_=W,i1_=-1;for(let i=Math.max(0,Math.floor(u-R-wide));i<=Math.min(W-1,u+R+wide);i++){
     const x=i-u,y=j-v,t=(x*a+y*b-front)/wide,q=(h-Math.abs(x*c+y*d))/(2*e);if(t<=0||t>=1||q<=0)continue
     const g=Math.sin(Math.PI*Math.sqrt(t))*ease(q)*ease(1.9*noise((x*c+y*d)*.38+3,8+t+(i*a+j*b)*.05)-.35)*1.5;i0_=Math.min(i0_,i);i1_=Math.max(i1_,i)
     for(let s=0;s<2;s++)if(pushed[s]){const k=4*(j*W+i)+2*s;data[k]=Math.min(Math.max(data[k],158),data[k]+.30*pushed[s]/n*g)}
    }if(sent&&i1_>=0)map.addUpdateRange(4*(j*W+i0_),4*(i1_-i0_+1))}
   }
   map.needsUpdate=true;return out.dust
  },
  // Clean again, as far as one can see from the box.
  dispose(){if(coatMap.value===map)coatMap.value=clean();map.dispose()}
 }
}
