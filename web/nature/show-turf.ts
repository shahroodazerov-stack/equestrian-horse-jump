// Show grass: a short, dense sward that the mower has laid in stripes. The
// ground (ground-scan.ts) and the blades that stand on it (lawn.ts) ask the
// same functions for its colour, so nothing shows where the blades end.
import * as T from 'three'
import {treadShader} from './treads'

// green  the healthy sward, as the share of light it gives back (linear)
// pale   the same where it drains and the sun has bleached the tips
// dry    how much of the ring is pale: 0 none, 1 half of it
// nap    how strongly the stripes stand out
//        (little: in films of real rings one hardly sees them from the saddle, and only just from the stand)
// gang   the fine lines that the separate reels of a wide mower leave
// lumps  0 a bowling green, 1 an old pasture
// cross  a second set of stripes from the day before, across the first
// worn   how far take-off and landing are cut up
export type Turf={green:[number,number,number],pale:[number,number,number],dry:number,nap:number,gang:number,lumps:number,cross:number,worn:number,
 // Half the width and half the length of the ring, in metres. ring-soil.ts knows it.
 half?:readonly [number,number],
 // How far its middle lies towards the gate, and whether it has another shape than a rectangle:
 // there the mower goes straight on to the edge.
 mid?:number,open?:boolean,
 // A lawn with round ends, mown round and round along its edge: its half width and where the middle line of it ends, far and near.
 round?:readonly [number,number,number],
 // Where forty horses have gone before this one, see treads.ts.
 tread?:T.Texture,
 // The ground under the roots where it is no brown garden soil: how much more red, green and blue it gives back.
 earth?:readonly [number,number,number]}
const row=(green:[number,number,number],pale:[number,number,number],dry:number,nap:number,gang:number,lumps:number,cross:number,worn:number):Turf=>({green,pale,dry,nap,gang,lumps,cross,worn})
const plots:Record<string,Turf>={
 //              green              pale              dry  nap  gang lump cross worn
 athens:    row([.108,.156,.056],[.185,.184,.087],.42,.17,.20,.34,.10,.70),
 aachen:    row([.088,.156,.045],[.136,.182,.062],.16,.20,.50,.14,.12,.60),
 calgary:   row([.078,.150,.043],[.116,.176,.055],.07,.21,.34,.18,.16,.55),
 dublin:    row([.078,.150,.041],[.114,.174,.052],.05,.19,.30,.24,.16,.55),
 hickstead: row([.094,.178,.036],[.132,.204,.050],.10,.17,.22,.28,.10,.50),
 rome:      {...row([.0765,.146,.0395],[.098,.166,.047],.08,.30,.16,.20,.10,.36),round:[33,-71,27.98]},
 // Old turf of a racecourse on chalk. What is worn goes to straw and white dust, not to mud (light/lawn.ts dyes it dry).
 chantilly: {...row([.088,.156,.045],[.136,.182,.062],.16,.12,.24,.30,.08,.46),earth:[1.05,1.85,1.35]},
 labaule:  {...row([.088,.184,.026],[.150,.222,.040],.12,.12,.20,.26,.06,.24),earth:[1.02,1.75,1.10]},
 hamburg:   row([.146,.250,.046],[.204,.272,.060],.16,.16,.22,.34,.12,.70),
 stgallen:  row([.140,.226,.038],[.198,.246,.052],.18,.14,.16,.36,.10,.65),
 rotterdam: row([.081,.148,.052],[.123,.170,.062],.10,.17,.30,.24,.10,.55),
 falsterbo: row([.101,.146,.063],[.167,.174,.090],.36,.14,.14,.48,.08,.65),
 cascais:   row([.106,.154,.049],[.174,.180,.078],.36,.17,.24,.24,.14,.50),
 barcelona: row([.099,.154,.049],[.161,.178,.071],.28,.18,.34,.18,.12,.55),
}
// Seen in daylight the greens were a shade too emerald: photographs of show rings are more olive.
// Mown turf gives back a tenth of the light and is yellower than one thinks. A third darker it
// was the cloth of a billiard table.
for(const p of Object.values(plots))for(const c of [p.green,p.pale]){c[0]*=1.06;c[1]*=.95;c[2]*=.92}
export const turfAt=(place?:string):Turf=>plots[place??'']??plots.aachen
// Two numbers that everybody who draws the sward needs, besides the mower.
export const turfUniforms=(t:Turf,mower:T.Vector4,sun:T.Vector3)=>({
 turfTread:{value:t.tread??null}, mower:{value:mower},turfHalf:{value:t.round?new T.Vector4(...t.round,2):new T.Vector4(...(t.half??[0,0]),t.mid??0,t.open?0:1)},turfGreen:{value:new T.Vector3(...t.green)},turfPale:{value:new T.Vector3(...t.pale)},
 turfWay:{value:new T.Vector4(t.nap,t.gang,t.lumps,t.dry)},turfEarth:{value:new T.Vector3(...(t.earth??[1,1,1]))},turfSun:{value:new T.Vector3(sun.x,sun.z,t.cross).multiply(new T.Vector3(1/sun.length(),1/sun.length(),1))}
})
// Needs `groundNoise`. at is x and z of the world, q the same with z turned round.
// The ground alone. Under the blades it lies in their shade; between them are
// cut ends and clippings. A pixel always holds a few leaves, some lit and some
// not: the grain keeps their contrast at every distance, on a scale that grows
// with the pixel, so that nothing glitters.
const grain=`
  #ifndef STANDS_
  {vec2 dx_=dFdx(q),dy_=dFdy(q);float px_=sqrt(length(dx_)*length(dy_)),d_=distance(cameraPosition,vec3(q.x,0.,-q.y)),near_=1.-smoothstep(5.,12.,d_);
   float level=log2(max(px_*2.1,.014)),whole=floor(level),part=level-whole,k0=exp2(-whole),k1=k0*.5;
   vec2 g=vec2(dot(q,vec2(.83,.56)),dot(q,vec2(-.56,.83)));
   float fine_=mix(groundNoise(g*k0),groundNoise(g*k1),part),broad_=mix(groundNoise(q*k1*.9+9.),groundNoise(q*k1*.45+9.),part);
   float leaf_=smoothstep(.14,.86,fine_)*(.80-.2*turfWay.z)+smoothstep(.2,.8,broad_)*(.20+.2*turfWay.z);
   c*=mix(1.,mix(.50,1.48,leaf_),mix(.92,.34+.3*turfWay.z,smoothstep(5.,22.,d_)));c*=mix(1.,.86,near_);
   // Clippings: a few pale straws that the box of the mower has missed.
   if(d_<11.){vec2 z=q/.085,i=floor(z);float h=groundNoise(i*17.3+.5),a=h*91.;vec2 f=(fract(z)-.5)*.085;f=vec2(f.x*cos(a)+f.y*sin(a),f.y*cos(a)-f.x*sin(a));
    float there=step(.80,h)*smoothstep(max(.0022,px_*.9),max(.0010,px_*.3),abs(f.y+f.x*f.x*9.))*smoothstep(.019,.014,abs(f.x));c=mix(c,vec3(.25,.225,.110),there*.75*(1.-smoothstep(7.,11.,d_)));}
  }
  #endif`
export const turfShader=`
 uniform vec4 mower,turfWay;uniform vec3 turfGreen,turfPale,turfSun,turfEarth;uniform vec4 turfHalf;
 vec2 layDir=vec2(1.,0.);float layTurn=0.;
 ${treadShader}
 float laneOf(float k){return fract(sin(k*91.7+2.)*437.5);}
 // Which way the roller laid the leaves: -1 to 1 along mower.xy. fine is 1 near by
 // and 0 where the lines of the reels are thinner than a pixel.
 float layAt(vec2 at,float fine){
  vec2 run=mower.xy;float calm=1.,along=dot(at,run),across=dot(at,vec2(-run.y,run.x)),wide=3.14159265/mower.z;
  if(turfHalf.w>1.5){vec2 off_=at-vec2(0.,clamp(at.y,turfHalf.y,turfHalf.z));float far_=max(length(off_),.01);run=vec2(-off_.y,off_.x)/far_;across=turfHalf.x-far_;along=atan(off_.x,off_.y)*20.+at.y;calm=smoothstep(.2,1.8,far_);}
  layDir=run;layTurn=0.;
  // Nobody drives a straight line on grass. Every seam between two passes wanders by itself, so
  // that one lane is broad here and narrow there, and where two passes overlap a strip is cut twice.
  float u0=(across*mower.z+mower.w)/3.14159265,seam=floor(u0+.5),own=laneOf(seam+7.);
  float off=(groundNoise(vec2(along*.047+seam*17.3,seam*3.7))-.5)*wide*.30+(groundNoise(vec2(along*.33,seam*9.1+40.))-.5)*.20+(groundNoise(vec2(along*2.7,seam*5.3))-.5)*.07*fine;
  float s=(u0-seam)*wide-off,lane=seam-step(s,0.),lay=(1.-2.*mod(lane,2.))*smoothstep(0.,1.,abs(s)/mix(.55,.34,fine));
  // One driver sits heavier than the other, and the roller bites less where the ground is hard.
  lay*=(.40+.80*laneOf(lane))*(.62+.76*groundNoise(vec2(along*.030+lane*5.1,lane*2.3)));
  lay-=.55*sign(s)*(1.-2.*mod(lane,2.))*smoothstep(.34*own+.04,.0,abs(s-.10))*step(.35,own)*fine;
  float u=u0*3.14159265-off*mower.z;lay+=turfWay.y*(.34*sin(u*7.)+.22*sin(u*3.+lane*1.7))*fine*(.4+groundNoise(vec2(along*.08,lane*3.)));
  float v=(along+.9*groundNoise(vec2(across*.05,7.)))*mower.z*1.13;
  lay+=turfSun.z*clamp(sin(v)*6.,-1.,1.)*smoothstep(.25,.65,groundNoise(at*.021+60.));
  // At the rail the mower turns. Two rounds along the boards close the pattern, and where it swung
  // about the wheels have scuffed the turf.
  if(turfHalf.x*turfHalf.w>0.&&turfHalf.w<1.5){vec2 rail=turfHalf.xy-abs(at-vec2(0.,turfHalf.z));float side=step(rail.y,rail.x),e=min(rail.x,rail.y),run_=mix(at.y,at.x,side),edge=wide*1.62+(groundNoise(vec2(run_*.09,side*31.+4.))-.5)*1.5+(groundNoise(vec2(run_*.7,side*13.))-.5)*.35,head=smoothstep(.12,-.12,e-edge);
   layTurn=smoothstep(3.4,.6,abs(e-edge-.7))*smoothstep(.46,.72,groundNoise(vec2(run_*.31+3.,e*.35+side*9.)));
   if(head>.01){float round_=e<wide*.80+(groundNoise(vec2(run_*.06,side*7.+80.))-.5)*.7?1.:-1.;lay=mix(lay,round_*(.45+.5*groundNoise(vec2(run_*.04,round_*9.))),head);if(head>.5)layDir=mix(vec2(0.,1.),vec2(1.,0.),side);}}
  // The mower came at six. Since then forty horses have laid the leaves their own way.
  lay*=calm;vec4 tread=treadAt(at);if(tread.x>.01){vec2 laid=layDir*lay*(1.-.85*tread.x)+(tread.yz*2.-1.)*tread.x*1.25;lay=length(laid);layDir=laid/max(lay,1e-3);}
  return lay;
 }
 // The narrow rings of a lawn that is mown round and round: a pale and a dark one for each turn of the mower,
 // to be seen from every side. They go where they would be finer than a pixel.
 float ringsAt(vec2 at){
  vec2 off_=at-vec2(0.,clamp(at.y,turfHalf.y,turfHalf.z)),to_=at-cameraPosition.xz;float far_=max(length(off_),.01),d=max(length(to_),.5),cut=abs(dot(to_/d,off_/far_)),foot=mix(d*.0011,d*d*.0011/max(cameraPosition.y,1.2),cut);
  float along=atan(off_.x,off_.y)*20.+at.y,across=turfHalf.x-far_+(groundNoise(vec2(along*.09,3.))-.5)*.5+(groundNoise(vec2(along*.6,far_*.4))-.5)*.16,turn_=floor(across/1.7),s=abs(fract(across/1.7)-.5)*2.;
  float w=.16+foot*.6,ring=smoothstep(.5-w,.5+w,s+.24*(laneOf(turn_)-.5))*2.-1.;
  return ring*(.55+.75*laneOf(turn_+31.))*(.45+1.1*groundNoise(vec2(along*.05+turn_*3.7,turn_*1.9)))*smoothstep(1.15,.35,foot)*smoothstep(.3,2.4,far_);
 }
 // Leaves that lean away show their pale, glossy backs. Leaves that lean towards
 // the eye open the shade between them. So the stripes swap when one turns round.
 vec3 napTint(vec2 at,vec3 eye,float fine){
  float side=layAt(at,fine)*(.86*dot(eye.xy,layDir)+.19*dot(turfSun.xy,layDir))*turfWay.x;
  // A leaf lets a third of the light through. Against the sun one sees that, and the sward glows
  // yellow-green; with the sun in one's back it is flat and greyer.
  float against=clamp(-1.25*dot(eye.xy,turfSun.xy),-1.,1.);
  if(turfHalf.w>1.5)side-=.115*ringsAt(at);
  return (vec3(1.)-side*vec3(1.12,.94,.98))*mix(vec3(1.),vec3(1.10,.96,.72),.55*layTurn)*mix(vec3(1.),against>0.?vec3(1.34,1.22,.78):vec3(.95,.96,1.05),abs(against));
 }
 // The colour of the sward. ring is the map of the ring over its paint: how light
 // it is there, shadows and all, and how far horses have turned it from green.
 vec3 swardAt(vec2 q,vec3 ring){
  float broad=groundNoise(q*.027+2.)*.46+groundNoise(q*.083+8.)*.34+groundNoise(q*.41+5.)*.20;
  float thirst=groundNoise(q*.048+21.)*.44+groundNoise(q*.19+13.)*.30+groundNoise(q*.9+7.)*.26;
  float tired=smoothstep(1.08,1.75,ring.r/max(ring.g,.01));
  vec3 c=mix(turfGreen,turfPale,clamp(turfWay.w*smoothstep(.40,.74,thirst)+.22*(broad-.5)+.10,0.,1.));
  c*=1.+(.16+.22*turfWay.z)*(broad-.5);
  // Clover and coarser grasses stand in it as darker, bluer patches.
  c=mix(c,c*vec3(.74,.88,.92),turfWay.z*.8*smoothstep(.56,.72,groundNoise(q*.33+31.)*.6+groundNoise(q*1.3+3.)*.4));
  // Trodden grass goes flat and yellow before it goes.
  c=mix(c,dot(c,vec3(.3,.6,.1))*vec3(1.46,1.10,.44),tired*.50);
  {vec4 tread=treadAt(vec2(q.x,-q.y));c=mix(c,dot(c,vec3(.3,.6,.1))*vec3(1.30,1.04,.50),clamp(tread.x*.50+tread.w*.35,0.,.75));}
  // Finer and coarser grasses side by side: no two hands' breadths are the same green.
  float hand=groundNoise(q*2.3+40.)*.55+groundNoise(q*6.1+11.)*.45;c*=mix(vec3(1.),mix(vec3(.80,.90,.97),vec3(1.22,1.09,.88),smoothstep(.22,.78,hand)),.34+.62*turfWay.z);
  ${grain}
  return c*dot(ring,vec3(.12,.80,.08));
 }
`
