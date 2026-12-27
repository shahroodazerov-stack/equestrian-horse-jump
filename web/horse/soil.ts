// What the ground leaves on a horse. How much there is follows from the ride alone: what
// has been spent so far, the clock, the weather and the events. So it grows with every
// stride and is the same after a seek. Where it lies follows from the hooves: every drop
// is thrown from the hoof before it, is drawn out along its way, dries from its edge
// inwards, and stays where it hit until rain or a ford washes it off.
//
// The coat, the tack and the rider's boots all read the same numbers (Dirt) and the same
// piece of shader (soilPars, soiled), each with the place it has on the standing horse.
import * as T from 'three'
import {clip} from '../mesh'
import {harrow} from '../harrow'
import {conditionsOf,everWet,wetAt} from '../light/conditions'
import {fordsOf,type Course} from '../../content/courses'
import {Happens as H} from '../../content/ride-events'
import type {Told,Way} from './reactions'

// What a ground leaves after a long ride on it, each from 0 to 1.
//  dust   dry powder between the hairs, to knee and hock
//  drops  what flies: grains of sand in clots, earth, water with earth in it
//  grass  the green of the blades on horn and pastern, and bits of them
//  mud    a closed coat of earth from below, 1 reaches the elbow
type Ground={dust:number,drops:number,grass:number,mud:number,tone:readonly [number,number,number]}
const earth:Record<string,readonly [number,number,number]>={alps:[.125,.080,.045],jungle:[.205,.082,.038],shore:[.40,.33,.235],autumn:[.135,.082,.041],blossom:[.128,.084,.048],lavender:[.215,.150,.095],heather:[.056,.037,.024],bluegrass:[.142,.086,.043]}
const turf=[.138,.090,.048] as const
const grounds={
 sand:{dust:.95,drops:.62,grass:0,mud:0},
 turf:{dust:.10,drops:.26,grass:.90,mud:.05},
 country:{dust:.16,drops:.95,grass:.62,mud:.72},
 wetSand:{dust:0,drops:1,grass:0,mud:.46},
 wetTurf:{dust:0,drops:1,grass:.78,mud:.52},
 wetCountry:{dust:0,drops:1,grass:.7,mud:1}
}
export function groundOf(c:Course,wet:number,out:Ground={dust:0,drops:0,grass:0,mud:0,tone:turf}):Ground{
 const kind=c.mode===2?c.land==='shore'?'sand':'country':c.circuit?.sand?'sand':'turf',dry=grounds[kind],damp=grounds[kind==='country'?'wetCountry':kind==='sand'?'wetSand':'wetTurf'],w=clip((wet-.12)/.45)
 for(const k of ['dust','drops','grass','mud'] as const)out[k]=dry[k]+(damp[k]-dry[k])*w
 return out
}
const colourOf=(c:Course,to:T.Color)=>{
 if(c.mode===2)return to.setRGB(...(earth[c.land??'']??earth.lavender))
 if(!c.circuit?.sand)return to.setRGB(...turf)
 const {red,green,blue}=harrow(c.circuit.site,c.home);return to.setRGB(red/255,green/255,blue/255,T.SRGBColorSpace).multiplyScalar(.80)
}
// much: dust, drops, grass, mud. marks: scraped by a fall on the knees and by a slip on the
// quarters, left and right each. more: how wet the dirt still is, how high the last water
// stood, how much came through it, and a number of this ride, so that no two look alike.
// ride: what can come to him on this ride at all, known before it begins and the same to its end. Without it he stands at home and stays clean.
export type Dirt={much:{value:T.Vector4},marks:{value:T.Vector4},more:{value:T.Vector4},tone:{value:T.Color},ride?:{soil:boolean,grass:boolean,rain:boolean}}
// Four noughts written out: a Vector4 of its own accord ends in a 1, and that is mud up to the elbow.
export const clean=():Dirt=>({much:{value:new T.Vector4(0,0,0,0)},marks:{value:new T.Vector4(0,0,0,0)},more:{value:new T.Vector4(0,0,0,0)},tone:{value:new T.Color(...turf)}})
const smooth=(x:number)=>{const t=clip(x);return t*t*(3-2*t)}
// Seconds on the way so far. The clock runs while he stands, what he has spent does not:
// the smaller of the two counts, and both only ever grow.
export const ridden=(tick:number,spent:number,country:boolean)=>Math.min(tick/120,Math.max(0,spent)*(country?1300:330))
type Water={tick:number,until:number,height:number}
export function soilAt(c:Course,events:readonly Told[],tick:number,spent:number,d:Dirt,water?:T.Vector2){
 const country=c.mode===2,all=ridden(tick,spent,country),w=conditionsOf(c),wet=everWet(w)?wetAt(w,tick/120):0
 const fords=country?fordsOf(c):[];let last:Water|undefined,jumps=0
 const marks=[0,0,0,0]
 for(const e of events){
  if(e.tick>tick)continue
  const v=e.value??0
  if(e.type===H.Landing){
   jumps++
   // Through a ford he goes up to the belly, past a tray of water only with the feet.
   if(country&&e.index!==undefined&&fords.includes(e.index))last={tick:e.tick,until:e.tick+330,height:.92}
  }else if(e.type===H.Water)last={tick:e.tick,until:e.tick+30,height:.34}
  // On his knees: both take it, the leg that failed takes more.
  else if(e.type===H.Stumble){const fore=(e.limb??1)%2>0,right=(e.limb??1)>1;if(fore){marks[+right]+=.95*v;marks[+!right]+=.45*v}}
  else if(e.type===H.Slip){const right=(e.limb??0)>1;if((e.limb??0)%2===0)marks[2+ +right]+=.85*v;else marks[+right]+=.35*v}
 }
 // What came before the last water is mostly gone below its line. The share of the ride since
 // then counts anew.
 const since=last?all*clip((tick-last.until)/Math.max(1,tick)):all,wash=last?smooth((tick-last.tick)/90):0
 // Rain takes the powder away and carries the rest down. It never washes a leg clean that
 // goes on throwing mud, so drops and mud stay.
 const g=groundOf(c,wet),grown=(t:number,T_:number)=>1-Math.exp(-t/T_)
 const amount=(t:number)=>[g.dust*grown(t,26),g.drops*clip(grown(t,country?95:58)+.012*jumps),g.grass*grown(t,30),g.mud*grown(t,country?75:62)]
 const whole=amount(all),fresh=last?amount(since):whole
 // Above the line of the water it all stays, so the shader has to know both.
 d.much.value.set(...whole as [number,number,number,number])
 d.marks.value.set(...marks.map(x=>clip(x)) as [number,number,number,number])
 // Fresh drops are wet. On dry ground they are dry before the next fence.
 const damp=Math.max(smooth((wet-.10)/.4),country?.35:0,last?.8*(1-smooth((tick-last.until)/(120*60))):0)
 d.more.value.set(damp,last?last.height:0,last?1-wash*(1-fresh[1]/Math.max(1e-6,whole[1])):1,c.len%7*1.37)
 // Belly and legs drip after the water and dry from the top down.
 if(water){const gone=last?(tick-last.until)/120:99;water.y=last&&gone<75?last.height*smooth((tick-last.tick)/25)*(1-.55*smooth(gone/70))*(gone>62?1-smooth((gone-62)/13):1):0}
 return d
}
// Made with the horse, asked before every picture. Outside a ride nothing is on him.
export function soiling(c:Course|undefined,dirt:Dirt,water?:T.Vector2){
 if(c){colourOf(c,dirt.tone.value);dirt.ride={soil:c.mode!==1,grass:groundOf(c,0).grass>0,rain:everWet(conditionsOf(c))}}
 return (s:Float32Array,way:Way)=>{
  const ride=way.told??way.ride
  if(!c||!ride||c.mode===1){dirt.much.value.set(0,0,0,0);dirt.marks.value.set(0,0,0,0);return}
  soilAt(c,ride.events,s[0],s[12],dirt,water)
 }
}

// rounds is always 1. A loop whose length the compiler cannot know is built once however often it runs: on Windows every
// other loop and every call is written out in full, and the time grows with the square of the length (tools/windows/shaders.mjs).
export const soilPars=`
 uniform int rounds;uniform vec4 dirtMuch,dirtMarks,dirtMore;uniform vec3 dirtTone;
 float soilCover,soilHigh,soilWet;vec3 soilDye;
 float dh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
 float dn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  // The eight corners of dh, four at a time: the same sums, and a shader that Windows builds sooner.
  vec4 x=fract((i.x+vec4(0.,1.,0.,1.))*.1031),y=fract((i.y+vec4(0.,0.,1.,1.))*.1030),d=x*(y+33.33)+y*(x+33.33);vec2 z=fract((i.z+vec2(0.,1.))*.0973),e=z*(z+33.33);
  vec4 g=d+e.x,h=d+e.y,a=fract((x+g+(y+g))*(z.x+g)),b=fract((x+h+(y+h))*(z.y+h));
  a=mix(a,b,f.z);a.xy=mix(a.xz,a.yw,f.x);return mix(a.x,a.y,f.y);}
 // Drops from the hoof at c. The first axis runs away from it, so that each is a streak with
 // a round head. many is how many cells of a metre hold one, amount how many of them do so
 // far: a drop has its own hour, and once there it does not move. x how thick, y how near the edge.
 // Dry ground throws no drops. Its sand comes as grains of one to three millimetres, three to five together; one white
 // fleck as large as a finger nail on a brown thigh was taken for a hole in the picture.
 vec2 thrown(vec3 R,vec2 c,float many,float amount,float small,float px){
  if(amount<=.004)return vec2(0.);
  vec2 d=R.xy-c;float r=length(d),wob=dn(R*many*1.7)-.5;
  vec3 q=vec3(r*many*.55,atan(d.x,d.y)*many*.52,R.z*many)+vec3(.42,.34,.42)*wob+.18*small+dirtMore.w,i=floor(q),f=fract(q);float best=0.,grains=0.;
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){
   vec3 g=vec3(float(x),float(y),float(z)),k=i+g;float hour=dh(k);if(hour>amount)continue;
   float big=dh(k+7.7),s=(.08+.24*big*big*big)*(.6+.4*smoothstep(0.,.08,amount-hour));
   vec3 o=f-g-.3-.4*vec3(dh(k+3.1),dh(k+5.3),dh(k+9.7));
   if(dirtMore.x<.12){
    if(dot(o,o)>.8)continue;
    for(int j=0;j<4;j++){float n=float(j);if(n>2.&&big<.4)break;
     vec3 e=(o-(vec3(dh(k+n*2.3+21.),dh(k+n*3.7+23.),dh(k+n*4.1+29.))-.5)*vec3(.5,.8,.8))*vec3(1.8,r*1.9,1.);float s_=.024+.046*dh(k+n+31.),S=max(s_,px*many*.75);
     grains=max(grains,smoothstep(1.,.45,length(e)/S)*min(1.,s_*s_/(S*S)));}
    continue;}
   o.x*=o.x<0.?.48+.4*dh(k+11.):1.2;
   best=max(best,1.-length(o)/s);
  }
  if(dirtMore.x<.12)return vec2(grains,.6*grains);
  float w=clamp(px*many*1.6,.10,.9);return vec2(smoothstep(0.,w,best),best);}
 // R: the place on the standing horse. hair: 1 where powder finds hold between hairs, 0 on what
 // is smooth. low: 1 in a groove. Writes how much of the surface is hidden, its colour, how
 // high it stands in metres and how wet it is.
 void soiled(vec3 R,float px,float hair,float low,float fine){
  soilCover=soilHigh=0.;soilWet=0.;soilDye=dirtTone;
  if(R.y>1.42||dirtMuch.x+dirtMuch.y+dirtMuch.z+dirtMuch.w+dirtMarks.x+dirtMarks.y+dirtMarks.z+dirtMarks.w<.004)return;
  bool ahead=R.x>-.44;vec2 hoof=ahead?vec2(.66,-.02):vec2(-.72,-.02);
  vec2 d=R.xy-hoof;float away=atan(d.x,d.y),y_=R.y,shed=(1.-smoothstep(.45,1.,hair))*(1.-smoothstep(.45,.85,dirtMore.x)*smoothstep(.5,.85,dirtMuch.w));
  // All the noise that depends on the place alone, in one go. The last two only where nothing has hair.
  vec3 at[8];float is[8];at[0]=R*7.+dirtMore.w;at[1]=R*vec3(27.,15.,27.)+dirtMore.w;at[2]=R*vec3(88.,60.,88.);
  at[3]=vec3(length(d)*9.,away*30.,R.z*30.)+dirtMore.w;at[4]=vec3(length(d)*21.,away*74.,R.z*74.)+3.;at[5]=vec3(R.x*60.,y_*9.,R.z*60.);
  at[6]=vec3(R.x*22.,y_*9.+R.x*14.,R.z*22.)+dirtMore.w;at[7]=vec3(R.x*70.,y_*22.+R.x*44.,R.z*70.);
  int many=(shed>.01&&y_<.60?8:6)*rounds;for(int i=0;i<many;i++)is[i]=dn(at[i]);
  float broad=is[0]-.5,mid=is[1]-.5,small=is[2]-.5,kept=mix(1.,dirtMore.z,smoothstep(dirtMore.y+.03,dirtMore.y-.05,R.y+.03*mid));
  float leg=smoothstep(.98,.74,y_);
  // Dry powder: single hairs hold single grains. Most of them behind the pastern, where the heel throws them up and the
  // hair is long, a few in front, and a hand's breadth above the fetlock it is over. The black shows through everywhere:
  // closed and up to the hock it was one grey stocking.
  float stem=ahead?mix(.668,.612,smoothstep(.09,.16,y_)):mix(-.735,-.788,smoothstep(.09,.16,y_)),rear_=smoothstep(.022,-.032,R.x-stem);
  float dust=dirtMuch.x*((.09+.27*rear_)*smoothstep(.31,.07,y_+.12*broad+.05*mid)+.07*smoothstep(.11,.05,y_)+.030*smoothstep(1.15,.30,y_));
  dust*=clamp(.62+.60*low+.70*mid,.15,1.3)*mix(.42,1.,hair)*mix(1.,clamp(1.+2.4*fine+1.9*small,0.,2.6),smoothstep(.0040,.0012,px));
  // Earth: closed from below, torn at its upper edge into streaks that point away from the hoof.
  float torn=is[3]*.62+is[4]*.38;
  // Most of it is muddy water that has run through the hair and dyes it. Only at the heels,
  // behind the fetlock and in the hollows does earth stay in lumps.
  // Neoprene and leather have no hair to hold it: on dry ground a boot keeps its colour. There
  // are drops on it, a smear where the other leg brushes past, and a brown lower edge. Only
  // a wet course goes over the top.
  float level=dirtMuch.w*(ahead?1.:1.06),rise=level*1.28-y_*1.05-.06;
  float stain=level>.01?smoothstep(-.10,.42,rise+.42*(torn-.5)+.14*fine*hair+.12*(low-.5))*(.50+.32*low+.34*(torn-.5)+.16*mid)*kept*(1.-.90*shed):0.;
  float here=level*.62-y_*1.05-.13+.80*(torn-.5)+.34*mid+.20*(low-.5)-shed*.26,mud=level>.01?smoothstep(.0,.035+px*8.,here)*kept:0.;
  // Drops: many on the legs, some on belly, elbow and breast, and behind on hocks and buttocks.
  float dense=dirtMuch.y*(1.+.5*level)*mix(1.,kept,.8),under=smoothstep(.17,.05,abs(R.z))*smoothstep(1.12,.92,y_);
  float where_=ahead?mix(.13*smoothstep(1.34,1.02,y_)+.30*smoothstep(1.16,.92,y_)+.10*under,.62,leg):mix(.20*smoothstep(1.40,1.02,y_)+.12*under,.70,leg);
  where_*=.55+.9*(broad+.5);
  vec2 a=vec2(0.),b=vec2(0.);
  // Large ones, then small ones.
  for(int i=0;i<2*rounds;i++){bool tiny=i>0;if(px<(tiny?.0045:.016)){
   vec2 t=thrown(R,hoof,tiny?150.:mix(46.,62.,leg),dense*where_*(tiny?1.05:.86),small,px);if(tiny)b=t*(1.-smoothstep(.0022,.0045,px));else a=t;}}
  float drop=max(a.x,b.x),edge=1.-smoothstep(.05,.42,max(a.y,b.y*1.2));
  // From afar single drops are lost and only a tone is left.
  float haze=dense*where_*.20*smoothstep(.0035,.016,px);
  // Down on his knees, or slid along on hock and thigh: pressed in, and smeared upwards.
  float right=step(0.,R.z),knee=mix(dirtMarks.x,dirtMarks.y,right)*exp(-pow((y_-.50)/.095,2.))*smoothstep(.585,.625,R.x)*step(.4,R.x),slid=mix(dirtMarks.z,dirtMarks.w,right)*smoothstep(.10,.17,abs(R.z))*max(exp(-dot((R.xy-vec2(-.77,.60))*vec2(9.,6.),(R.xy-vec2(-.77,.60))*vec2(9.,6.))),.8*exp(-dot((R.xy-vec2(-.66,1.00))*vec2(6.5,5.),(R.xy-vec2(-.66,1.00))*vec2(6.5,5.))));
  // The lower edge of what has no hair, and its inner side.
  if(shed>.01&&y_<.60){
   float inner_=smoothstep(.150,.118,abs(R.z)),wipe=is[6]*.6+is[7]*.4,most=max(dirtMuch.w,.45*dirtMuch.x);
   float edge_=smoothstep(.40,.0,(y_-.17)*4.2+.62*(1.-torn)+.30*mid)*.85,smear_=inner_*smoothstep(.50,.78,wipe+.10*mid)*smoothstep(.56,.30,y_)*.55;
   stain=max(stain,shed*most*max(edge_,smear_)*kept);
  }
  float press=max(knee,slid),streak=is[5]-.5;press=smoothstep(.26,.52,press+.55*streak+.30*mid)*min(1.,press*1.6);
  soilWet=dirtMore.x;
  // Wet earth is dark and shines. It dries from the edge, where it is thin, and pales.
  float dryish=clamp(1.-dirtMore.x*1.35+.55*edge*drop*(1.-mud)+.35*(torn-.5)*mud+.30*small,0.,1.);
  float light_=dot(dirtTone,vec3(.4,.5,.1));vec3 pale=mix(dirtTone,vec3(light_),.10)*mix(1.12,.80,smoothstep(.10,.42,light_)),wet=dirtTone*vec3(.50,.46,.42);
  vec3 solid=mix(wet,pale,dryish)*(1.+.42*small+.30*(torn-.5));
  soilDye=pale*(1.+.30*small);
  float thick=max(mud,max(drop*.94,press*.90));
  soilDye=mix(mix(soilDye,mix(wet,pale,.35+.4*dryish),stain/max(.001,stain+dust)),solid,thick/max(.001,max(thick,max(dust,stain))));
  soilCover=clamp(max(max(max(dust,stain),haze),thick*mix(.80,.96,thick)),0.,.97);
  soilWet*=thick*(1.-dryish);
  soilHigh=max(max(.0011*sqrt(max(0.,a.y))*a.x,.0004*b.x),mud*(.0008+.0022*clamp(here*3.,0.,1.)*(.4+torn))+.0006*press);
  // The juice of the grass on horn and pastern, and bits of it that stick there.
  #ifndef SAND_
  if(dirtMuch.z>.01&&y_<.42){
   float at_=atan(R.z-sign(R.z)*.167,R.x-(ahead?.66:-.745)),juice=dirtMuch.z*kept*smoothstep(.30,.03,y_+.10*mid)*clamp(.45+1.1*mid+.8*small+.4*low,0.,1.);
   soilDye=mix(soilDye,vec3(.070,.074,.024)*(1.+.5*small),juice*(1.-.7*thick)/max(.001,max(juice,soilCover))*step(.001,juice));soilCover=max(soilCover,juice*.62);
   if(px<.004){
    vec2 q=vec2(at_*2.55+3.*dirtMore.w,y_*34.),i=floor(q),f=fract(q);
    for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
     vec2 g=vec2(float(x),float(y)),k=i+g;float hour=dh(vec3(k,2.+sign(R.z)+(ahead?4.:0.)));if(hour>dirtMuch.z*kept*.42*smoothstep(.40,.05,y_))continue;
     vec2 o=(f-g-.2-.6*vec2(dh(vec3(k,5.)),dh(vec3(k,8.))))*vec2(.022,.029);float t=6.2832*dh(vec3(k,11.)),l=.006+.012*dh(vec3(k,13.));vec2 along=vec2(cos(t),sin(t));
     float s=dot(o,along),e=abs(dot(o,vec2(-along.y,along.x))+18.*(dh(vec3(k,17.))-.5)*s*s),w=.0011*(1.-pow(min(1.,abs(s)/l),2.));
     float blade=smoothstep(w+px*.5,w-px*.5,e)*step(abs(s),l);
     soilDye=mix(soilDye,mix(vec3(.085,.130,.028),vec3(.30,.255,.110),step(.68,dh(vec3(k,19.))))*(.75+.5*dh(vec3(k,23.))),blade);soilCover=max(soilCover,blade*.96);soilHigh=max(soilHigh,blade*.0009);
    }
   }
  }
  #endif
 }
`
export const soilUniforms=(d:Dirt)=>({rounds:{value:1},dirtMuch:d.much,dirtMarks:d.marks,dirtMore:d.more,dirtTone:d.tone})
// The same on leather, cloth, neoprene and iron. place is GLSL for the place on the standing
// horse, hold how well powder clings: a brushed cloth 1, polished leather .3.
// worn is what years have done to it (horse/worn.ts), which lies under what this ride does.
export function dirty<M extends T.MeshStandardMaterial>(m:M,d:Dirt,place:string,hold:number,worn?:{pars:string,body:string,uniforms:Record<string,{value:unknown}>}){
 const old=m.onBeforeCompile.bind(m),key=m.customProgramCacheKey()+'-soil2'+hold+place.length+(worn?'-worn'+worn.body.length:'')
 m.onBeforeCompile=(shader,r)=>{
  old(shader,r);Object.assign(shader.uniforms,soilUniforms(d),worn?.uniforms)
  shader.vertexShader='varying vec3 soilPlace;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\n soilPlace=${place};`)
  shader.fragmentShader='varying vec3 soilPlace;'+soilPars+(worn?.pars??'')+shader.fragmentShader.replace('#include <lights_physical_fragment>',`${worn?.body??''}
  {
   soiled(soilPlace,length(fwidth(soilPlace)),${hold.toFixed(2)},.5,0.);
   if(soilCover>0.){
    diffuseColor.rgb=mix(diffuseColor.rgb,soilDye,soilCover);roughnessFactor=mix(roughnessFactor,mix(.92,.42,soilWet),soilCover);metalnessFactor*=1.-soilCover;
    vec3 x_=dFdx(-vViewPosition),y_=dFdy(-vViewPosition),a_=cross(y_,normal),b_=cross(normal,x_);float det_=dot(x_,a_);
    normal=normalize(abs(det_)*normal-sign(det_)*(dFdx(soilHigh)*a_+dFdy(soilHigh)*b_));
   }
  }
  #include <lights_physical_fragment>
  #ifdef USE_CLEARCOAT
   material.clearcoat*=1.-soilCover;
  #endif
  #ifdef USE_SHEEN
   material.sheenColor*=1.-soilCover;
  #endif`)
 }
 m.customProgramCacheKey=()=>key
 return m
}
