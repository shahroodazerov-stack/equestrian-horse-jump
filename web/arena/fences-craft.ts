// The workshop of the set dresser. Fences, planters and number markers are
// cut, turned, bent and laid here out of real surfaces, and end as one mesh
// with one material, so that timber, brick, brass and canvas cost one draw.
import * as T from 'three'
import {stops} from '../../content/circuit'
import {eased,footing,footingHue} from '../wear'
import {lived,years} from './wear'
import {fenceDepth,fenceFeet} from '../fence-depth'
import {rand} from '../mesh'
import {picture} from '../view/textures'
import {air} from './planters-leaves'
import {shadeOf} from './glance'
import {soil,stuck} from '../harrow'

// Order in public/arena/craft.webp: metres covered by one tile, which way the
// photograph runs (g: grain along V, u: grain along U, c: courses that stay
// level, i: no direction) and the mean of its colour. See tools/assets/craft.py.
const surfaces={
 paint:[1,'u',.614,.614,.600],wood:[.7,'g',.144,.121,.095],oak:[1.3,'g',.357,.209,.097],bark:[.9,'g',.130,.083,.051],
 brick:[1.4,'c',.265,.131,.081],travertine:[1.1,'c',.359,.272,.188],marble:[1.6,'i',.419,.424,.472],granite:[.7,'i',.486,.465,.439],
 sandstone:[1.3,'i',.586,.329,.162],coral:[.9,'i',.395,.279,.170],plaster:[1.2,'i',.5,.5,.5],clay:[1.1,'i',.168,.101,.045],
 iron:[1.7,'i',.5,.5,.5],zinc:[.8,'i',.5,.5,.5],brass:[.8,'i',.947,.736,.317],rust:[1.2,'i',.126,.042,.015],
 canvas:[.22,'u',.5,.5,.5],wicker:[.42,'c',.330,.229,.136],reed:[1.5,'c',.218,.157,.094],shingle:[.9,'c',.127,.093,.057],
 soil:[.9,'i',.089,.047,.020],pebble:[1.1,'i',.209,.176,.140],moss:[.5,'i',.064,.122,.010],glaze:[.6,'i',.703,.703,.679],
 hedge:[.8,'i',.068,.150,.019],wear:[1,'i',1,1,1],stone:[1.6,'i',.5,.5,.5]
} as const
export type Surface=keyof typeof surfaces
const names=Object.keys(surfaces) as Surface[],layers=names.length,WEAR=names.indexOf('wear'),HEDGE=names.indexOf('hedge'),CLOTH=names.indexOf('canvas'),ART=60
// Colour in the tin, roughness (-1 takes the photograph's), metal, light of its
// own, marks of use. `turn` lays the grain or the courses the other way.
export type Mat={s:Surface,c?:number,rough?:number,metal?:number,glow?:number,wear?:number,size?:number,turn?:boolean,art?:readonly [number,number,number,number]}
export const M=(s:Surface,c?:number,o:Partial<Mat>={}):Mat=>({s,c,...o})
export const painted=(c:number,o:Partial<Mat>={})=>M('paint',c,{rough:.42,wear:.5,...o})
export const iron=(c:number,o:Partial<Mat>={})=>M('iron',c,{rough:.36,metal:.1,wear:.3,...o})
export const gilt=(o:Partial<Mat>={})=>M('brass',0xd9a441,{rough:.27,metal:1,wear:.1,...o})
export const lamp=(c:number,glow=2,o:Partial<Mat>={})=>M('glaze',c,{rough:.5,glow,...o})
// Still water in a tray under a fence. Its uv are metres from the middle of the front plane, and
// where metal has its share and a lamp its light it carries what the mirror needs: how many
// poles hang how high, how far back the other plane is, how wide the fence, and their paint.
export const pool=(rails:number,level:number,spread:number,width:number,a:number,b:number):Partial<Mat>=>{const c=(v:number)=>(v>>20&15)*256+(v>>12&15)*16+(v>>4&15),n=(v:number,most:number)=>Math.max(0,Math.min(most,Math.round(v)));return {rough:.008,metal:n(rails,7)+8*n(level*100,255)+2048*n(spread*100,255)+524288*n(width*5,31),glow:c(a)+4096*c(b)}}

// One sheet for all surfaces, shared by every ring.
// Before they are loaded each layer shows the mean of its photograph.
const blank=(bytes:number[])=>{const t=new T.DataArrayTexture(new Uint8Array(bytes),1,1,layers);t.needsUpdate=true;return t}
const sheets={craftA:{value:blank(names.flatMap(n=>[...surfaces[n].slice(2) as unknown as number[],1].map(v=>v*255)))},craftB:{value:blank(names.flatMap(()=>[128,128,128,255]))}}
let waiting:Promise<void>|undefined
const sheet=(name:string,srgb:boolean)=>picture(name,{srgb,layers,repeat:true}) as Promise<T.DataArrayTexture>
// Called with everything else that loads before the first ride. A venue built
// earlier shows plain colours and takes the surfaces over when they arrive.
export const loadCraft=()=>waiting??=Promise.all([sheet('arena/craft',true),sheet('arena/craft-n',false)]).then(([a,b])=>{sheets.craftA.value=a;sheets.craftB.value=b},e=>{waiting=undefined;throw e})

// One surface of the sheet for a material of somebody else: where it lies, how many metres a
// tile is wide, and the mean that a colour is multiplied over.
export const faceOf=(s:Surface)=>({uniforms:sheets,layer:names.indexOf(s),size:surfaces[s][0],mean:surfaces[s].slice(2) as unknown as number[]})

// Pictures of a place: tile panels, signs, cloth. Drawn once for each ring.
// `neat` is what a hall has in place of rain and mud: dry sand, wiped off every evening. `loose` is 1 where the ring is sand.
const shader=(m:T.MeshStandardMaterial,art:T.Texture|undefined,soil:T.Color,low:boolean,neat:number,loose:number)=>{
 const own={art:{value:art??null},soilOwn:{value:soil},footingHue,neat:{value:neat},loose:{value:loose}}
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,sheets,own,{roomAir:air})
  s.vertexShader='attribute vec4 surf;attribute vec2 craft;varying vec2 vCraft;flat varying vec4 vSurf;varying vec3 vAt,vAtN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCraft=craft;vSurf=surf;vAt=position;vAtN=normal;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
   uniform sampler2DArray craftA,craftB;uniform vec3 soilOwn,footingHue;
   #define soil (soilOwn*footingHue)
   uniform float neat,loose;uniform vec4 roomAir;${art?'uniform sampler2D art;':''}
   varying vec2 vCraft;flat varying vec4 vSurf;varying vec3 vAt,vAtN;
   float craftRough,pool_;vec2 craftBump,poolTilt=vec2(0.);vec3 poolU=vec3(0.),poolW=vec3(0.);
   vec2 knock_(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
   vec3 paint_(float c){return pow(vec3(floor(c/256.),mod(floor(c/16.),16.),mod(c,16.))/15.,vec3(2.2));}`)
   .replace('#include <map_fragment>',`
    float layer=floor(vSurf.x+.001),used=clamp((vSurf.x-layer)*1.02,0.,1.);bool drawn=layer>${ART-1}.;
    vec3 an=abs(vAtN);vec2 wuv=an.y>.7?vAt.xz:an.x>an.z?vAt.zy:vAt.xy;
    vec3 tile=texture(craftA,vec3(vCraft,drawn?0.:layer)).rgb,fine=texture(craftB,vec3(drawn?wuv:vCraft,drawn?0.:layer)).rgb;
    ${art?'vec3 pic=texture2D(art,vCraft).rgb;if(drawn)tile=pic;':''}
    craftBump=fine.xy*2.-1.;craftRough=vSurf.y<0.?fine.z:clamp(vSurf.y+(fine.z-.5)*.35,.04,1.);
    // Water and glass: no soil sticks to them and nothing dulls them.
    float clean=step(0.,vSurf.y)*step(vSurf.y,.032);craftRough=mix(craftRough,.05,clean);
    pool_=step(0.,vSurf.y)*step(vSurf.y,.012);if(pool_>.5)tile=vec3(${surfaces.glaze.slice(2).join()});
    diffuseColor.rgb=tile;`)
   .replace('#include <color_fragment>',`#include <color_fragment>
   if(pool_>.5){
    // Water has next to no colour of its own. One sees what lies under it, bent towards the eye:
    // dark sheet with a weld, folds and what the hooves kicked in, and over it the place upside down.
    vec3 N_=normalize(vNormal),q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition),a_=cross(q1,N_),b_=cross(N_,q0),V_=normalize(vViewPosition);vec2 s0=dFdx(vCraft),s1=dFdy(vCraft);
    poolU=normalize(a_*s0.x+b_*s1.x+1e-9);poolW=normalize(a_*s0.y+b_*s1.y+1e-9);
    vec2 slant=vec2(dot(V_,poolU),dot(V_,poolW)),w=vCraft+.11*sin(vCraft.yx*vec2(4.1,6.3)+vec2(.5,-.4)*roomAir.x+7.*fract(vSurf.w*.37));
    // The air walks over it in patches, and between them it lies like glass.
    float gust=.38+.85*smoothstep(.35,.75,texture(craftB,vec3(vCraft*.23+vec2(.021,.013)*roomAir.x,${WEAR}.)).b),far_=1./(1.+45.*length(fwidth(vCraft)));
    poolTilt=(vec2(cos(w.x*13.+w.y*5.-roomAir.x*1.9)+.7*cos(w.x*31.-w.y*17.+roomAir.x*3.1)*far_,cos(w.y*17.-w.x*4.+roomAir.x*2.2)+.7*cos(w.y*37.+w.x*21.-roomAir.x*2.7)*far_)*.024+vec2(cos(w.x*71.+w.y*43.+roomAir.x*4.),cos(w.y*83.-w.x*39.-roomAir.x*4.6))*.012*far_*far_)*gust;
    float half_=floor(vSurf.z/524288.)*.1-.13,back_=max(.55,mod(floor(vSurf.z/2048.),256.)*.01-.12)-.04,s2=min(dot(slant,slant),.97);
    vec2 q=vCraft-slant*.075*.752/sqrt(1.-.565*s2)+poolTilt*1.6;
    vec3 p1=texture(craftB,vec3(q*.37+.23,${WEAR}.)).rgb,p2=texture(craftB,vec3(q.yx*1.31+.61,${WEAR}.)).rgb,p3=texture(craftB,vec3(q*3.7+.11,${WEAR}.)).rgb;
    float rim=min(half_-abs(q.x),min(.29-q.y,q.y+back_)),weld=abs(q.x+.31+.012*sin(q.y*9.)-floor((q.x+.31)/1.42+.5)*1.42);
    vec3 sheet_=mix(vec3(dot(diffuseColor.rgb,vec3(.2126,.7152,.0722))),diffuseColor.rgb,.50)*(.62+.5*p2.b);
    // The upper sheet laps over the lower: a lit edge, a shade beside it.
    sheet_*=1.+1.6*smoothstep(.007,.002,weld)-.5*smoothstep(.030,.008,weld)*step(.007,weld);
    float fold=sin(q.x*5.+q.y*14.+6.*p1.b)+.6*sin(q.x*17.-q.y*9.+9.*p1.g);sheet_*=1.+.55*smoothstep(1.05,1.55,fold)-.30*smoothstep(-1.0,-1.5,fold);
    // Chalk and dust settle in the low places, sand where a hoof threw it, most of it along the front.
    float silt=smoothstep(.34,.92,p1.b*.62+p2.b*.38),heap=p1.g*.46+p2.r*.22+p3.b*.20+.50*exp(-max(rim,0.)*(q.y>0.?6.:11.)),sand_=smoothstep(.54,.84,heap);
    sheet_=mix(sheet_,soil*.30,silt*.34);sheet_=mix(sheet_,soil*(.46+.55*p3.g),sand_*.88);
    sheet_=mix(sheet_,soil*(.55*p3.b),smoothstep(.80,.92,p3.g*.7+p2.g*.3)*.6*(1.-sand_));
    // Threads of light on the bottom, and the shade of the rim.
    float net=abs(sin(q.x*21.+3.*poolTilt.x*90.+2.*p1.g))*abs(sin(q.y*25.+3.*poolTilt.y*90.+2.*p1.b));sheet_*=.72+1.05*pow(net,3.);sheet_*=.30+.70*smoothstep(-.02,.09,rim);
    // Dust, chaff and a line of fine bubbles float where the air has pushed them.
    float raft=smoothstep(.60,.80,texture(craftB,vec3(vCraft*vec2(.33,.81)+.4+vec2(.004,0.)*roomAir.x,${WEAR}.)).b*.62+p2.g*.18+.22*exp(-max(half_-vCraft.x,0.)*5.))*smoothstep(.35,.8,texture(craftB,vec3(vCraft*5.3,${WEAR}.)).b);
    diffuseColor.rgb=mix(sheet_*vec3(.80,.93,.96),soil*.95,raft*.30);craftRough=.045+.10*raft;
   }
   ${low?'':`else{
    vec3 w=texture(craftB,vec3(wuv*.93+.17,${WEAR}.)).rgb,wide=texture(craftB,vec3(wuv.yx*vec2(.31,.23)+.37,${WEAR}.)).rgb;
    vec3 bent=fwidth(normalize(vAtN)),step_=fwidth(vAt);
    // Edges that people, poles and hooves knock against lose their paint first.
    float edge=smoothstep(35.,130.,length(bent)/max(length(step_),1e-5))*smoothstep(.0045,.0009,length(step_));
    float knock=clamp(edge*(.45+1.2*wide.b),0.,1.);
    float chip=min(1.,smoothstep(.62-.34*knock,.86-.34*knock,w.g+.22*(wide.g+w.b-.5))*used*1.7);
    bool coat=layer<.5||drawn;
    vec3 bare=coat?mix(vec3(.50,.48,.43),vec3(.30,.215,.135),smoothstep(.55,.95,w.g)):layer==12.?vec3(.17,.062,.022):diffuseColor.rgb*1.32+.02;
    chip*=1.-clean;diffuseColor.rgb=mix(diffuseColor.rgb,bare,chip*.72);
    // The sun takes the colour from whatever looks up at it.
    float lum=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)),up=clamp(vAtN.y,0.,1.);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(lum)*1.12+.012,used*(.05+.17*up));
    // Rain draws the dust down in streaks. Sand and soil splash up at the foot.
    float run=texture(craftB,vec3(wuv*vec2(1.7,.11)+.6,${WEAR}.)).b,dust=smoothstep(.40,.80,wide.b*.6+w.b*.4)*(.25+.75*used);
    diffuseColor.rgb*=1.-.17*used*smoothstep(.45,.9,run)*(1.-up);
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.68,.63,.56)+soil*.06,dust*.5*(1.-clean));
    float mud=smoothstep(.44,.98,w.b*.62+w.g*.30+wide.b*.16+exp(-max(vAt.y,0.)*mix(15.,4.2,used))*.66);
    // Soil runs off leaves, and what is left lies between them. Nothing splashes a curtain over the head of a horse, and a carpet is swept.
    // What came from the laundry or the paint shop this morning has none of it, but for the sand at its foot.
    float washed=layer==${CLOTH}.||coat?.06+.94*smoothstep(0.,.015,used):1.;dust*=washed;mud*=coat?max(washed,.8*exp(-max(vAt.y,0.)*11.)):washed;
    mud*=(1.-clean)*(layer==${HEDGE}.?.30:layer==${CLOTH}.?smoothstep(2.6,1.1,vAt.y)*(1.-.82*up):1.);
    if(coat&&clean<.5){
     float px=length(step_)*.6;
     // A pole that comes down takes a chip with it, longer than high, to the wood or to the coat before.
     vec2 g=wuv*vec2(4.3,6.4)+7.3,c=floor(g),h=knock_(c),d=g-c-.5-(h-.5)*.5;float t=(h.x-.5)*1.3,one=fract(h.x*37.+h.y*17.),size=mix(.05,.24,one*one);d=vec2(d.x*cos(t)-d.y*sin(t),d.x*sin(t)+d.y*cos(t))*vec2(.50,1.7);
     float hit=step(fract(one*7.3),.05*washed+.62*used)*(1.-smoothstep(size*.72,size,length(d)+(w.r-.5)*.30+(w.b-.4)*.16))*smoothstep(.12,.34,vAt.y)*(1.-smoothstep(1.35,1.6,vAt.y));
     // Where it lay and slid the coat is rubbed thin along the grain.
     float rub=smoothstep(.54,.70,texture(craftB,vec3(wuv*vec2(.21,.83)+.71,${WEAR}.)).b*.72+w.r*.34)*used*(1.-up);
     vec3 under=fract(h.y*9.)>.55?vec3(.50,.49,.45):vec3(.33,.25,.165);
     diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(lum),diffuseColor.rgb,.55)*1.10+.025,rub*.62);
     diffuseColor.rgb=mix(diffuseColor.rgb,under*(.8+.4*w.r),hit*min(.92,.45+.8*used));craftRough=max(craftRough,.75*hit);
     // Rain throws the ring up to the knee: drops that ran a little before they dried.
     vec2 q=wuv*vec2(46.,31.),e=floor(q),k=knock_(e+3.7),o=q-e-.5-(k-.5)*.5;float drop=step(k.x*.96+.02,(exp(-max(vAt.y,0.)*8.5)-.055)*(.16+1.05*used)*(.5+wide.b))*(1.-smoothstep(.16,.30,length(o*vec2(1.,.62))))*(1.-smoothstep(.006,.014,px));
     mud=max(mud,drop*1.2);
    }
    mud*=neat;diffuseColor.rgb=mix(diffuseColor.rgb,soil*(.72+.5*w.b),mud*.70);
    // In a ring of sand the feet stand in it a little: it lies against them in a ragged line, and what the hooves threw stays on top of them, dry and lighter.
    // What was wiped down before the class has a thin line of it at its foot and crumbs on top, and the paint shows between them.
    float old2_=smoothstep(.06,.30,used),near_=max(vAt.y,0.),grit=.60*w.b+.40*wide.b,lies=loose*(1.-clean)*(layer==${HEDGE}.||layer==${CLOTH}.?0.:1.)*max(smoothstep(.010,.0,near_-mix(.030,.095,old2_)*grit),up*smoothstep(.30,.08,near_)*smoothstep(.40,.50,grit-.11*(1.-old2_)+.05*(fine.z-.5)));
    diffuseColor.rgb=mix(diffuseColor.rgb,soil*vec3(1.95,1.82,1.60)*(1.+.7*(w.b-.4)),lies*.94);mud=max(mud,lies);
    craftRough=clamp(craftRough+(.28*max(dust,mud)*step(vSurf.z,.5)+.2*chip)*(1.-clean),.04,1.);
   }`}`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=craftRough;')
   // A clipped hedge has a flat face and no gloss: along it one sees leaves and not the sky.
   .replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
   if(layer==${HEDGE}.){material.specularF90=.18;material.specularColor*=.6;}`)
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=vSurf.z*(1.-pool_);')
   .replace('#include <normal_fragment_maps>',`if(pool_>.5)normal=normalize(normal+poolU*poolTilt.x+poolW*poolTilt.y);
`+(low?'':`
   {
    vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vCraft),s1=dFdy(vCraft);
    vec3 a=cross(q1,normal),b=cross(normal,q0),tx=a*s0.x+b*s1.x,ty=a*s0.y+b*s1.y;
    float det=max(dot(tx,tx),dot(ty,ty)),k=det==0.||drawn?0.:inversesqrt(det)*(1.-pool_);
    normal=normalize(normal+(tx*craftBump.x+ty*craftBump.y)*k*(gl_FrontFacing?1.:-1.));
    // Paint with metal in it is glitter: every flake of three millimetres lies its own way and throws its own lamp back.
    if(layer==0.&&vSurf.z>.5){vec2 f=vCraft*330.,h=knock_(floor(f)),h2=knock_(floor(f)+19.7);float near_=1.-smoothstep(.5,2.2,length(fwidth(f)));normal=normalize(normal+vec3(h-.5,h2.x-.5)*mix(.5,1.5,near_));diffuseColor.rgb*=mix(1.,.45+1.1*h2.y,near_);}
   }`))
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vColor.rgb*vSurf.w*(1.-pool_);')
   .replace('#include <aomap_fragment>',`#include <aomap_fragment>
   {
    // The sky and the hall are in the probe; of what hangs over the water the poles are reckoned
    // here, each a round bar in the plane of the fence, with the paint it has. The probe has no
    // stand and no hedge in it: what is very bright there is held down a little.
    if(pool_>.5){
     vec3 N=normalize(vNormal),V=normalize(vViewPosition);
     vec3 R=reflect(-V,normalize(N+poolU*poolTilt.x+poolW*poolTilt.y)),r=vec3(dot(R,poolU),max(.001,dot(R,N)),dot(R,poolW)),seen=vec3(0.);
     float rails=mod(vSurf.z,8.),top=mod(floor(vSurf.z/8.),256.)*.01,back=mod(floor(vSurf.z/2048.),256.)*.01,wide=floor(vSurf.z/524288.)*.2,cover=0.,l=length(r.yz);
     vec3 one=paint_(mod(vSurf.w,4096.)),two=paint_(floor(vSurf.w/4096.));
     for(int i=0;i<6;i++){
      bool far_=i==5;if(!far_&&float(i)>=rails||far_&&back<.1)continue;
      vec2 to=far_?vec2(top+.07,-back-vCraft.y):vec2(top-.305*float(i)-.04,-vCraft.y);float t=dot(to,r.yz)/(l*l),off=abs(to.x*r.z-to.y*r.y)/l,x=vCraft.x+r.x*t,soft=.004+fwidth(off)*.8;
      float on=t>0.?(1.-smoothstep(.051-soft,.051+soft,off))*step(abs(x),wide*.5+.06):0.;if(on<=cover)continue;
      float k=abs(x)/wide*9.;cover=on;seen=mix(one,two,step(.5,fract(k*.5+.25)))*mix(.55,1.,smoothstep(-.05,.05,to.x*r.z-to.y*r.y));
     }
     float facing=clamp(dot(N,V),0.,1.),f=min(1.,.04+1.15*pow(1.-facing,4.4));
     vec3 day=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/max(diffuseColor.rgb,vec3(.004));
     reflectedLight.directDiffuse*=1.-f;reflectedLight.indirectDiffuse*=1.-f;
     // Clouds and the ribs of a roof are too soft in the probe to be seen in a tray: what is light and
     // what is dark up there is drawn out, the blue held back (under a roof nearly all of it), and low down stand the stand and the hedge.
     vec2 up_=r.xz/(r.y+.15);float at_=6.3*fract(vSurf.w*.13),high=.5+.27*sin(up_.x*1.3+2.1*sin(up_.y*.8+at_))+.23*sin(up_.y*2.1-1.6*sin(up_.x*1.1+at_));
     // However bright the day, a tray never shines like paper.
     vec3 sky=reflectedLight.indirectSpecular*16.;sky/=1.+dot(sky,vec3(.2126,.7152,.0722))/(dot(day,vec3(.2126,.7152,.0722))*(.055+.5*f)+.02);sky=mix(vec3(dot(sky,vec3(.2126,.7152,.0722))),sky,${neat<1?'.16':'.52'})*mix(.32,1.9,smoothstep(.22,.80,high))*mix(.30,1.,smoothstep(.12,.36,r.y));reflectedLight.indirectSpecular=mix(sky,seen*day*1.7*f,cover);reflectedLight.directSpecular*=1.-cover;
    }
   }`)
 }
 m.customProgramCacheKey=()=>'craft'+Number(low)+Number(!!art)+Number(neat<1)
 return m
}
const kept=new Map<string,T.MeshStandardMaterial>()
// What splashes up at the foot of a fence has the colour of the footing of the place, where that is not a brown sand.
const pale:Record<number,number>={15:0x857663,6:0xc6b692,20:0xc9bb9d,28:0xc9b896,31:0xc3af88}
// One material for a ring. The place in use keeps its own, the last one goes.
export function craftMaterial(site:number,low:boolean,sand:boolean,art?:()=>T.Texture){
 const key=[site,low,sand,!!art].join()
 let m=kept.get(key)
 if(!m){
  for(const [k,old] of kept)if(parseInt(k)!==site){(old.userData.art as T.Texture|undefined)?.dispose();old.dispose();kept.delete(k)}
  const map=art?.(),{hall,footing}=stops[site]??{}
  // What splashes up in a ring as it really is has the colour of its own sand, a little damp.
  const real=stops[site]?.real?soil[stops[site].place??'']??footing:undefined,dirt=new T.Color()
  if(hall&&footing)dirt.setRGB(footing[0]/255,footing[1]/255,footing[2]/255,T.SRGBColorSpace).multiplyScalar(.62)
  else dirt.set(!sand?0x5c4a33:pale[site]??(real?real.reduce((a,v)=>a<<8|Math.round(v*.80),0):0x9b7f5c))
  if(sand&&real&&pale[site]===undefined){const [r,g,b]=stuck(stops[site].place!)??[1,1,1];dirt.r*=r;dirt.g*=g;dirt.b*=b}
  m=shader(new T.MeshStandardMaterial({vertexColors:true}),map,dirt,low,hall?.30:1,sand?1:0)
  m.name='Craft';m.userData.art=map;m.userData.dirt=dirt;kept.set(key,m)
 }
 // The older parts of a fence, its uprights and cups, stand in the same ground.
 if(sand){const {r,g,b}=m.userData.dirt as T.Color;footing.value.set(r,g,b,1)}else if(!stops[site]?.sand)footing.value.set(.105,.075,.046,0)
 if(typeof fetch!=='undefined')loadCraft().catch(()=>{})
 return m
}

// The eight outermost corners of a box whose edges are eased, as twelve triangles.
const sides=[[0,1,3,0,3,2],[4,6,7,4,7,5],[0,4,5,0,5,1],[2,3,7,2,7,6],[0,2,6,0,6,4],[1,5,7,1,7,3]].flat()
const hull=(g:T.BufferGeometry)=>{const p=g.attributes.position.array,at=Array.from({length:8},(_,k)=>{let far=-1e9,o=0;for(let i=0;i<p.length;i+=3){const d=(k&4?1:-1)*p[i]+(k&2?1:-1)*p[i+1]+(k&1?1:-1)*p[i+2];if(d>far+1e-7){far=d;o=i/3}}return o});return sides.map(k=>at[k])}

export type P3=[number,number,number]
export type P2=[number,number]
const {sin,cos,PI,hypot,abs,max,min,round,atan2}=Math
const v=new T.Vector3(),n3=new T.Matrix3(),tint=new T.Color()
export type Turn={rx?:number,ry?:number,rz?:number}
export type BoxOptions=Turn&{b?:number}
const lists=['pos','nor','col','uv','surf'] as const
// Everything is laid in metres in the frame on top of the stack.
export class Craft{
 pos:number[]=[];nor:number[]=[];col:number[]=[];uv:number[]=[];surf:number[]=[];idx:number[]=[]
 // What the lamp sees of it: the same corners, but a box without its rounded edges, a lathe with
 // half its sides, a bar with its two broad faces, and nothing that is smaller than a hand.
 cast:number[]=[]
 m=new T.Matrix4();private count=0
 // Bends flat work over cloth or a bell before it is put in place.
 bend?:(x:number,y:number)=>number
 // The loose grain and the small differences between boards.
 r:()=>number
 private q:()=>number
 // `fine` is the share of its facets a piece keeps: 1 for what a rider passes at
 // arm's length, .5 for the far corner of a ring.
 constructor(public low=false,seed=7,public fine=low?.5:1){this.r=rand(seed*7919+13);this.q=rand(seed*4099+71)}
 get tris(){return this.idx.length/3}
 // Work in a frame of its own. `flip` turns left into right.
 in(x:number,y:number,z:number,fn:()=>void,{rx=0,ry=0,rz=0,s=1,flip=false}:Turn&{s?:number|P3,flip?:boolean}={}){
  const old=this.m.clone(),k=typeof s==='number'?[s,s,s]:s
  this.m.multiply(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(flip?-k[0]:k[0],k[1],k[2])))
  fn();this.m=old
 }
 private paint(mat:Mat){
  const [,,r,g,b]=surfaces[mat.s]
  if(mat.c===undefined)tint.setRGB(1,1,1);else{tint.setHex(mat.c);if(!mat.art)tint.setRGB(tint.r/r,tint.g/g,tint.b/b)}
  // `r` keeps its beat, so that no piece changes its shape with the age of the place.
  const shift=.96+.08*this.r(),coat=mat.s==='paint'||mat.s==='plaster',{used,tone}=lived(mat.wear??.25,coat&&!!mat.c&&(mat.c>>16&255)>200&&(mat.c>>8&255)>190&&(mat.c&255)>170,coat&&!mat.art&&!mat.glow,this.q)
  const layer=(mat.art?ART:names.indexOf(mat.s))+used,k=coat?1:shift
  return {c:[tint.r*k*tone[0],tint.g*k*tone[1],tint.b*k*tone[2]],s:[layer,mat.rough??-1,mat.metal??0,mat.glow??0]}
 }
 // Vertices with their normals; uv in tiles already when given.
 raw(mat:Mat,pos:ArrayLike<number>,nor:ArrayLike<number>,idx:ArrayLike<number>,uv?:ArrayLike<number>,shade?:ArrayLike<number>,cast:ArrayLike<number>=idx){
  const base=this.pos.length/3,n=pos.length/3,{c,s}=this.paint(mat),flip=this.m.determinant()<0,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9]
  for(let i=0;i<3*n;i++){const a=i%3;if(pos[i]<lo[a])lo[a]=pos[i];if(pos[i]>hi[a])hi[a]=pos[i]}
  const e_=this.m.elements,big=hi.map((h,a)=>(h-lo[a])*hypot(e_[4*a],e_[4*a+1],e_[4*a+2])).sort((a,b)=>b-a),seen=big[0]>.14&&big[1]>.030
  // On Performance a bolt is not worth its triangles, nor is a hinge or the head of a screw.
  if(this.low&&(big[0]<.055||big[0]*big[1]<.0016&&big[0]<.16))return
  n3.getNormalMatrix(this.m)
  for(let i=0;i<n;i++){
   v.set(pos[3*i],pos[3*i+1],pos[3*i+2]+(this.bend?.(pos[3*i],pos[3*i+1])??0)).applyMatrix4(this.m);this.pos.push(v.x,v.y,v.z)
   v.set(nor[3*i],nor[3*i+1],nor[3*i+2]).applyMatrix3(n3).normalize();if(v.lengthSq()<.5)v.set(0,0,1);this.nor.push(v.x,v.y,v.z)
   const k=shade?shade[i]:1;this.col.push(c[0]*k,c[1]*k,c[2]*k);this.surf.push(...s)
  }
  if(uv)for(let i=0;i<2*n;i++)this.uv.push(uv[i])
  else this.project(mat,pos,nor)
  const lay=(to:number[],f:ArrayLike<number>)=>{for(let i=0;i<f.length;i+=3)flip?to.push(base+f[i],base+f[i+2],base+f[i+1]):to.push(base+f[i],base+f[i+1],base+f[i+2])}
  lay(this.idx,idx);if(seen)lay(this.cast,cast)
  this.count++
 }
 private project(mat:Mat,pos:ArrayLike<number>,nor:ArrayLike<number>){
  const n=pos.length/3,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9]
  for(let i=0;i<n;i++)for(let k=0;k<3;k++){lo[k]=min(lo[k],pos[3*i+k]);hi[k]=max(hi[k],pos[3*i+k])}
  if(mat.art){const [a,b,c,d]=mat.art,w=hi[0]-lo[0]||1,h=hi[1]-lo[1]||1;for(let i=0;i<n;i++)this.uv.push(a+(c-a)*(pos[3*i]-lo[0])/w,b+(d-b)*(pos[3*i+1]-lo[1])/h);return}
  const [size,way]=surfaces[mat.s],k=1/(mat.size??size),d=hi.map((h,i)=>h-lo[i])
  let along=d[0]>=d[1]&&d[0]>=d[2]?0:d[1]>=d[2]?1:2
  if(mat.turn)along=[1,0,1][along]
  const free=way!=='c',ou=free?this.r()*9:0,ov=free?this.r()*9:0
  // Scale of the frame, so that a stretched part keeps the size of its bricks.
  const e=this.m.elements,sc=[0,1,2].map(i=>hypot(e[4*i],e[4*i+1],e[4*i+2])*k)
  for(let i=0;i<n;i++){
   const a=[abs(nor[3*i]),abs(nor[3*i+1]),abs(nor[3*i+2])],face=a[0]>a[1]&&a[0]>a[2]?0:a[1]>a[2]?1:2,at=(q:number)=>pos[3*i+q]*sc[q]
   let U:number,V:number
   if(way==='g'||way==='u'){const l=face===along?(face+1)%3:along,o=3-face-l;U=at(l);V=at(o);if(way==='g'){const t=U;U=V;V=t}}
   else if(face===1){U=at(0);V=-at(2)}else{U=face?at(0):at(2);V=at(1);if(mat.turn&&way==='c'){const t=U;U=V;V=t}}
   this.uv.push(U+ou,V+ov)
  }
 }
 geo(mat:Mat,g:T.BufferGeometry,cast?:number[]){
  const p=g.attributes.position.array,q=g.attributes.normal.array
  this.raw(mat,p,q,g.index?g.index.array:Array.from({length:p.length/3},(_,i)=>i),undefined,undefined,cast);g.dispose()
  // Forty summers bleach a painted board from above, and the hose never reaches its foot.
  if(mat.s==='paint'&&!mat.art&&!mat.glow&&mat.wear!==0){
   let lo=1e9,hi=-1e9;for(let i=1;i<p.length;i+=3){lo=min(lo,p[i]);hi=max(hi,p[i])}if(hi-lo<.10)return
   const a=years(),from=this.col.length-p.length;for(let i=0;i<p.length;i+=3){const t=(p[i+1]-lo)/(hi-lo),c=this.col,o=from+i,l=c[o]*.3+c[o+1]*.59+c[o+2]*.11,f=.30*a*t*t,k=1-(.05+.13*a)*(1-t)**2+.05*a*t;for(let e=0;e<3;e++)c[o+e]=(c[o+e]*(1-f)+l*1.12*f)*k}
  }
 }
 box(mat:Mat,x:number,y:number,z:number,w:number,h:number,d:number,{b,rx=0,ry=0,rz=0}:BoxOptions={}){
  this.in(x,y,z,()=>{
   const e=b??min(.006,.18*min(w,h,d))
   if(this.fine<.6||e<=0||this.fine<1&&min(w,h,d)<.03)this.geo(mat,new T.BoxGeometry(w,h,d));else{const g=eased(w,h,d,e);this.geo(mat,g,hull(g))}
  },{rx,ry,rz})
 }
 // A board between two points of a plane facing the rider.
 beam(mat:Mat,[x,y]:P2,[u,w]:P2,z:number,t:number,d:number,b?:number){
  this.box(mat,(x+u)/2,(y+w)/2,z,hypot(u-x,w-y),t,d,{rz:atan2(w-y,u-x),b})
 }
 // Turned on the lathe: radius and height from foot to top. Corners sharper
 // than 40 degrees keep their edge.
 turn(mat:Mat,profile:readonly P2[],x=0,y=0,z=0,o:Turn&{n?:number,arc?:number,s?:P3}={}){
  const full=o.n??18,n=full<8?this.low?min(full,5):full:max(this.low?5:6,round(full*this.fine*(this.low?.72:1))),arc=o.arc??2*PI,R=max(...profile.map(p=>p[0])),k=1/(mat.size??surfaces[mat.s][0])
  const across=arc<6?arc*R*k:max(1,round(2*PI*R*k)),pos:number[]=[],nor:number[]=[],uv:number[]=[],idx:number[]=[],cast:number[]=[],two=n%2||n<6?1:2
  let len=0
  const dir=(i:number)=>{const [a,b]=profile[i],[c,d]=profile[i+1],l=hypot(c-a,d-b)||1;return [(d-b)/l,(a-c)/l] as P2}
  for(let i=0;i<profile.length-1;i++){
   const a=profile[i],b=profile[i+1],me=dir(i);if(hypot(b[0]-a[0],b[1]-a[1])<1e-6)continue
   const soft=(j:number)=>{if(j<0||j>=profile.length-1)return me;const o=dir(j);return o[0]*me[0]+o[1]*me[1]>.766?[o[0]+me[0],o[1]+me[1]] as P2:me}
   const base=pos.length/3,step=hypot(b[0]-a[0],b[1]-a[1])
   for(const [q,m,l] of [[a,soft(i-1),len],[b,soft(i+1),len+step]] as [P2,P2,number][]){
    const h=hypot(...m)||1
    for(let j=0;j<=n;j++){const t=arc*j/n,c=cos(t),s=sin(t);pos.push(q[0]*c,q[1],q[0]*s);nor.push(m[0]/h*c,m[1]/h,m[0]/h*s);uv.push(-across*j/n,l*k)}
   }
   len+=step
   for(let j=0;j<n;j++){const p=base+j,q=base+n+1+j;if(a[0]>1e-5)idx.push(p,q,p+1);if(b[0]>1e-5)idx.push(p+1,q,q+1)}
   if(step>.012)for(let j=0;j<n;j+=two){const p=base+j,q=base+n+1+j;if(a[0]>1e-5)cast.push(p,q,p+two);if(b[0]>1e-5)cast.push(p+two,q,q+two)}
  }
  if(mat.art){const [a,b,c,d]=mat.art;for(let i=0;i<uv.length;i+=2){uv[i]=a+(c-a)*Math.min(1,-uv[i]/across);uv[i+1]=b+(d-b)*Math.min(1,uv[i+1]/(len*k||1))}}
  else if(surfaces[mat.s][1]==='u')for(let i=0;i<uv.length;i+=2){const t=uv[i];uv[i]=uv[i+1];uv[i+1]=t}
  this.in(x,y,z,()=>this.raw(mat,pos,nor,idx,uv,undefined,cast),o)
 }
 rod(mat:Mat,a:P3,b:P3,r:number,r2=r,n=10){
  const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length(),old=this.m.clone()
  this.m.multiply(new T.Matrix4().compose(new T.Vector3(...a),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),new T.Vector3(1,1,1)))
  // A thin rod is a few pixels wide there: four sides, and nobody sees its ends.
  if(this.low&&max(r,r2)<.026)this.turn(mat,[[r,0],[r2,l]],0,0,0,{n:4});else this.turn(mat,[[0,0],[r,0],[r2,l],[0,l]],0,0,0,{n});this.m=old
 }
 ball(mat:Mat,x:number,y:number,z:number,r:number|P3,n=14){
  const m=max(4,round(n*.3*(1+this.fine))),pr:P2[]=[];for(let i=0;i<=m;i++){const t=-PI/2+PI*i/m;pr.push([i&&i<m?cos(t):0,sin(t)])}
  this.turn(mat,pr,x,y,z,{n,s:typeof r==='number'?[r,r,r]:r})
 }
 // Cut from a sheet with a saw, edges eased. Outline in the plane of the jump.
 cut(mat:Mat,outline:readonly P2[],z:number,depth:number,{b=.004,holes=[]}:{b?:number,holes?:readonly (readonly P2[])[]}={}){
  const shape=new T.Shape(outline.map(p=>new T.Vector2(...p)));for(const h of holes)shape.holes.push(new T.Path(h.map(p=>new T.Vector2(...p))))
  // A figure on a plate is flat there.
  if(this.low&&depth<.0085){const g=new T.ShapeGeometry(shape,4);g.translate(0,0,z+depth/2);this.geo(mat,g);return}
  const e=this.low?0:min(b,depth*.3),g=new T.ExtrudeGeometry(shape,{depth:depth-2*e,bevelEnabled:e>0,bevelThickness:e,bevelSize:e,bevelOffset:-e,bevelSegments:1,steps:1})
  g.translate(0,0,z-depth/2+e);g.computeVertexNormals();this.geo(mat,g)
 }
 // A flat bar bent in the plane of the jump, as a smith does it: w across the
 // bend, d deep. Round stock when d is 0.
 bar(mat:Mat,path:readonly P2[],z:number,w:number,d:number,closed=false){
  // From afar a bend needs half its points. Corners stay.
  if(this.fine<.9&&path.length>7)path=path.filter((p,i)=>{const a=path[i-1],b=path[i+1];return i%2===0||!a||!b||abs(atan2((p[0]-a[0])*(b[1]-p[1])-(p[1]-a[1])*(b[0]-p[0]),(p[0]-a[0])*(b[0]-p[0])+(p[1]-a[1])*(b[1]-p[1])))>.6})
  const n=path.length,pos:number[]=[],nor:number[]=[],uv:number[]=[],idx:number[]=[],cast:number[]=[],k=1/(mat.size??surfaces[mat.s][0])
  const at=(i:number)=>path[closed?(i+n)%n:max(0,min(n-1,i))],ring=d?4:this.fine<.9?4:6,count=closed?n+1:n
  let len=0
  const rows:{p:P2,t:P2,l:number}[]=[]
  for(let i=0;i<count;i++){const a=at(i-1),b=at(i+1),l=hypot(b[0]-a[0],b[1]-a[1])||1;if(i)len+=hypot(at(i)[0]-at(i-1)[0],at(i)[1]-at(i-1)[1]);rows.push({p:at(i),t:[(b[0]-a[0])/l,(b[1]-a[1])/l],l:len})}
  // Flat iron is its two broad faces, and thin square stock what one sees of it from the front.
  const slim=max(w,d)<.03,thin=this.low&&!!d&&(slim||min(w,d)<.6*max(w,d)&&min(w,d)<.03)
  for(let s=0;s<ring;s++){
   if(thin&&s%2!==+(slim||w>=d))continue
   const base=pos.length/3
   for(const {p,t,l} of rows)for(const e of [0,1]){
    // Across the bar and into the depth.
    let a:number,b:number,na:number,nb:number
    if(d){const c=[[1,-1],[1,1],[-1,1],[-1,-1]],q=c[(s+e)%4];a=q[0]*w/2;b=q[1]*d/2;na=[1,0,-1,0][s];nb=[0,1,0,-1][s]}
    else{const g=2*PI*(s+e)/ring;na=cos(g);nb=sin(g);a=na*w/2;b=nb*w/2}
    pos.push(p[0]-t[1]*a,p[1]+t[0]*a,z+b);nor.push(-t[1]*na,t[0]*na,nb);uv.push(l*k,(d?(e?w:0):(s+e)/ring*w*3)*k)
   }
   for(let i=0;i<count-1;i++){const p=base+2*i,f=[p,p+1,p+2,p+1,p+3,p+2];idx.push(...f);if(!d||s%2===+(w>=d))cast.push(...f)}
  }
  if(!closed&&!(this.low&&max(w,d)<.05))for(const [i,s] of [[0,-1],[count-1,1]] as const){
   const {p,t}=rows[i],base=pos.length/3
   for(let j=0;j<ring;j++){const g=2*PI*(j+(d?.5:0))/ring,a=d?[1,1,-1,-1][j]*w/2:cos(g)*w/2,b=d?[-1,1,1,-1][j]*d/2:sin(g)*w/2;pos.push(p[0]-t[1]*a,p[1]+t[0]*a,z+b);nor.push(s*t[0],s*t[1],0);uv.push(a*k,b*k)}
   for(let j=1;j<ring-1;j++)s>0?idx.push(base,base+j,base+j+1):idx.push(base,base+j+1,base+j)
  }
  this.raw(mat,pos,nor,idx,uv,undefined,cast)
 }
 // Cloth, sails, sheet metal: a surface over (u, v) with a back of its own.
 skin(mat:Mat,nu:number,nv:number,at:(u:number,v:number)=>P3,o:{back?:boolean|Mat,t?:number,scale?:P2,shade?:(u:number,v:number)=>number,uv?:(u:number,v:number)=>P2}={}){
  if(this.fine<1){const f=.2+.8*this.fine;nu=max(2,round(nu*f));nv=max(1,round(nv*f))}
  const e=1e-3,grid=(s:number)=>{
   const pos:number[]=[],nor:number[]=[],idx:number[]=[],uv:number[]=[],sh:number[]=[],k=1/(mat.size??surfaces[mat.s][0])
   for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
    const u=i/nu,w=j/nv,p=at(u,w),a=at(min(1,u+e),w),b=at(max(0,u-e),w),c=at(u,min(1,w+e)),d=at(u,max(0,w-e))
    const x=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],y=[c[0]-d[0],c[1]-d[1],c[2]-d[2]],q=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],l=hypot(...q)||1
    nor.push(s*q[0]/l,s*q[1]/l,s*q[2]/l||(l<1e-9?1:0));const t=(o.t??.003)*s/2;pos.push(p[0]+q[0]/l*t,p[1]+q[1]/l*t,p[2]+q[2]/l*t)
    if(mat.art){const [A,B,C,D]=mat.art,[f,g]=o.uv?.(u,w)??[u,w];uv.push(A+(C-A)*f,B+(D-B)*g)}else{const [f,g]=o.scale??[1,1];uv.push(u*f*k,w*g*k)}
    sh.push(o.shade?.(u,w)??1)
   }
   const lay=(to:number[],a:number,b:number)=>{for(let j=0;j<nv;j+=b)for(let i=0;i<nu;i+=a){const p=j*(nu+1)+i,q=p+b*(nu+1);s>0?to.push(p,p+a,q,q,p+a,q+a):to.push(p,q,p+a,q,q+a,p+a)}return to}
   return [pos,nor,lay(idx,1,1),uv,sh,lay([],nu%2?1:nu%4?2:nu>4?4:2,nv%2?1:2)] as const
  }
  const f=grid(1);this.raw(mat,f[0],f[1],f[2],f[3],f[4],f[5])
  if(o.back!==false){const b=grid(-1);this.raw(typeof o.back==='object'?o.back:mat,b[0],b[1],b[2],b[3],b[4],b[5])}
 }
 // A picture of the place on a flat board, front only.
 face(mat:Mat,x:number,y:number,z:number,w:number,h:number,o:Turn={}){
  this.in(x,y,z,()=>{const [a,b,c,d]=mat.art??[0,0,1,1];this.raw(mat,[-w/2,-h/2,0,w/2,-h/2,0,w/2,h/2,0,-w/2,h/2,0],[0,0,1,0,0,1,0,0,1,0,0,1],[0,1,2,0,2,3],mat.art?[a,b,c,b,c,d,a,d]:undefined)},o)
 }
 // Shade in the joints and the places where it stands, before it is moved.
 // A piece that is set down several times is shaded once.
 private stood?:Float32Array
 private shaded(){
  if(this.stood)return this.stood
  const g=new T.BufferGeometry(),c=new Float32Array(this.col)
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(this.pos),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(this.nor),3));g.setAttribute('color',new T.BufferAttribute(c,3));g.setIndex(this.idx)
  fenceDepth(g);this.col=Array.from(c)
  return this.stood=fenceFeet.get(g)!
 }
 // The finished piece as bare numbers, shaded, for a core that draws ahead of the others (web/view/second-core.ts).
 plain(){
  const feet=this.idx.length?this.shaded():new Float32Array(0)
  return {lists:lists.map(n=>Float64Array.from(this[n])),idx:Uint32Array.from(this.idx),cast:Uint32Array.from(this.cast),feet}
 }
 // Only to be taken in somewhere.
 static of(p:ReturnType<Craft['plain']>){
  const k=new Craft();lists.forEach((n,i)=>{k[n]=p.lists[i] as unknown as number[]});k.idx=p.idx as unknown as number[];k.cast=p.cast as unknown as number[];k.stood=p.feet;return k
 }
 // Another piece of the same frame, before either is shaded.
 append(o:Craft){const base=this.pos.length/3;for(const n of ['pos','nor','col','uv','surf'] as const){const to=this[n];for(const v of o[n])to.push(v)}for(const i of o.idx)this.idx.push(base+i);for(const i of o.cast)this.cast.push(base+i)}
 // Take in a finished piece at its place in the ring.
 feet:number[]=[]
 take(o:Craft,at:T.Matrix4){
  if(!o.idx.length)return
  const feet=o.shaded(),base=this.pos.length/3;n3.getNormalMatrix(at)
  for(let i=0;i<o.pos.length;i+=3){v.set(o.pos[i],o.pos[i+1],o.pos[i+2]).applyMatrix4(at);this.pos.push(v.x,v.y,v.z);v.set(o.nor[i],o.nor[i+1],o.nor[i+2]).applyMatrix3(n3).normalize();this.nor.push(v.x,v.y,v.z)}
  for(let i=0;i<feet.length;i+=3){v.set(feet[i],feet[i+1],feet[i+2]).applyMatrix4(at);this.feet.push(v.x,v.y,v.z)}
  for(const x of o.col)this.col.push(x);for(const x of o.uv)this.uv.push(x);for(const x of o.surf)this.surf.push(x);for(const x of o.idx)this.idx.push(base+x);for(const x of o.cast)this.cast.push(base+x)
 }
 // `depth` works out the shade in joints and where the thing stands.
 // `light` puts the triangles for the shadow behind the others (glance.ts knows how to draw them).
 build(material:T.Material,depth=true,light=false){
  const g=new T.BufferGeometry(),f=(a:number[],n:number)=>new T.BufferAttribute(new Float32Array(a),n)
  g.setAttribute('position',f(this.pos,3));g.setAttribute('normal',f(this.nor,3));g.setAttribute('color',f(this.col,3));g.setAttribute('craft',f(this.uv,2));g.setAttribute('surf',f(this.surf,4))
  if(!light)g.setIndex(this.idx)
  if(this.feet.length)fenceFeet.set(g,new Float32Array(this.feet));else if(depth&&this.idx.length)fenceDepth(g)
  if(light)shadeOf(g,this.idx,this.cast)
  const m=new T.Mesh(g,material);m.castShadow=m.receiveShadow=true;return m
 }
}
// Clay roof tiles, cover over pan, from a ridge down one slope.
export function pantiles(k:Craft,mat:Mat,x0:number,x1:number,y:number,z:number,run:number,drop:number,pitch=.105){
 const n=Math.max(1,round((x1-x0)/pitch)),w=(x1-x0)/n
 for(let i=0;i<=n;i++)for(const cover of [true,false]){
  if(!cover&&i===n)continue
  const x=x0+(i+(cover?0:.5))*w,r=w*(cover?.34:.40),s=cover?1:-1,l=run*(1+.03*sin(i*7+x*9))
  k.skin(mat,k.fine<.6?3:6,1,(u,v)=>{const a=PI*(1-u);return [x+r*(1-.10*v*s)*cos(a),y-drop*v*l/run+s*r*.8*sin(a)+(cover?r*.35:r*.55),z+l*v]},{t:.012,scale:[r*3,run]})
 }
}
// Drawing help for outlines.
export const arc=(x:number,y:number,rx:number,ry:number,from:number,to:number,n=12):P2[]=>Array.from({length:n+1},(_,i)=>{const t=from+(to-from)*i/n;return [x+rx*cos(t),y+ry*sin(t)]})
export const rect=(x:number,y:number,w:number,h:number):P2[]=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]
export const spiral=(x:number,y:number,r:number,turns:number,start:number,dir=1,end=.16,n=22):P2[]=>Array.from({length:n+1},(_,i)=>{const t=i/n,q=r*(1-(1-end)*t),a=start+dir*2*PI*turns*t;return [x+q*cos(a),y+q*sin(a)]})
export const mirror=(p:readonly P2[],x:number):P2[]=>p.map(([a,b])=>[2*x-a,b] as P2).reverse()
