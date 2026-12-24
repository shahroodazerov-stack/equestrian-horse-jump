// Show grass: a short, dense sward that the mower has laid in stripes. The
// ground (ground-scan.ts) and the blades that stand on it (lawn.ts) ask the
// same functions for its colour, so nothing shows where the blades end.
import * as T from 'three'

// green  the healthy sward, as the share of light it gives back (linear)
// pale   the same where it drains and the sun has bleached the tips
// dry    how much of the ring is pale: 0 none, 1 half of it
// nap    how strongly the stripes stand out
// gang   the fine lines that the separate reels of a wide mower leave
// lumps  0 a bowling green, 1 an old pasture
// cross  a second set of stripes from the day before, across the first
// worn   how far take-off and landing are cut up
export type Turf={green:[number,number,number],pale:[number,number,number],dry:number,nap:number,gang:number,lumps:number,cross:number,worn:number}
const row=(green:[number,number,number],pale:[number,number,number],dry:number,nap:number,gang:number,lumps:number,cross:number,worn:number):Turf=>({green,pale,dry,nap,gang,lumps,cross,worn})
const plots:Record<string,Turf>={
 //              green              pale              dry  nap  gang lump cross worn
 athens:    row([.108,.156,.056],[.185,.184,.087],.42,.37,.20,.34,.10,.70),
 aachen:    row([.088,.156,.045],[.136,.182,.062],.12,.46,.60,.10,.08,.45),
 calgary:   row([.080,.138,.047],[.130,.164,.064],.16,.50,.25,.20,.16,.55),
 dublin:    row([.081,.148,.045],[.119,.170,.056],.08,.34,.12,.42,.20,.60),
 rome:      row([.110,.160,.044],[.174,.184,.066],.32,.35,.16,.28,.12,.50),
 hickstead: row([.084,.144,.038],[.125,.164,.050],.14,.31,.10,.85,.08,.75),
 labaule:   row([.095,.148,.052],[.155,.172,.074],.26,.35,.20,.26,.18,.60),
 hamburg:   row([.086,.140,.045],[.134,.162,.062],.20,.28,.10,.62,.10,.75),
 stgallen:  row([.084,.154,.045],[.123,.174,.056],.08,.35,.15,.42,.14,.60),
 rotterdam: row([.081,.148,.052],[.123,.170,.062],.10,.38,.30,.24,.10,.55),
 falsterbo: row([.101,.146,.063],[.167,.174,.090],.36,.31,.14,.48,.08,.65),
 cascais:   row([.106,.154,.049],[.174,.180,.078],.36,.38,.24,.24,.14,.50),
 barcelona: row([.099,.154,.049],[.161,.178,.071],.28,.40,.34,.18,.12,.55),
}
// Seen in daylight the greens were a shade too emerald: photographs of show rings are more olive.
for(const p of Object.values(plots))for(const c of [p.green,p.pale]){c[0]*=1.09;c[1]*=.985;c[2]*=1.0}
export const turfAt=(place?:string):Turf=>plots[place??'']??plots.aachen
// Two numbers that everybody who draws the sward needs, besides the mower.
export const turfUniforms=(t:Turf,mower:T.Vector4,sun:T.Vector3)=>({
 mower:{value:mower},turfGreen:{value:new T.Vector3(...t.green)},turfPale:{value:new T.Vector3(...t.pale)},
 turfWay:{value:new T.Vector4(t.nap,t.gang,t.lumps,t.dry)},turfSun:{value:new T.Vector3(sun.x,sun.z,t.cross).multiply(new T.Vector3(1/sun.length(),1/sun.length(),1))}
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
 uniform vec4 mower,turfWay;uniform vec3 turfGreen,turfPale,turfSun;
 // Which way the roller laid the leaves: -1 to 1 along mower.xy. fine is 1 near by
 // and 0 where the lines of the reels are thinner than a pixel.
 float layAt(vec2 at,float fine){
  vec2 run=mower.xy;float along=dot(at,run),across=dot(at,vec2(-run.y,run.x));
  // Nobody drives a straight line on grass.
  float u=(across+.16*groundNoise(vec2(along*.045,across*.02+4.))+.05*groundNoise(vec2(along*.4,3.)))*mower.z+mower.w,lane=floor(u/3.14159265);
  float s=sin(u),lay=clamp(s*8.,-1.,1.)*(.70+.45*fract(sin(lane*91.7+2.)*437.5));
  // The seam between two passes is missed or cut twice.
  lay-=sign(s)*.30*(1.-smoothstep(.0,.05,abs(s)))*fine;
  lay+=turfWay.y*(.34*sin(u*7.)+.22*sin(u*3.+lane*1.7))*fine;
  float v=(along+.3*groundNoise(vec2(across*.05,7.)))*mower.z*1.13;
  return lay+turfSun.z*clamp(sin(v)*6.,-1.,1.);
 }
 // Leaves that lean away show their pale, glossy backs. Leaves that lean towards
 // the eye open the shade between them. So the stripes swap when one turns round.
 vec3 napTint(vec2 at,vec3 eye,float fine){
  float side=layAt(at,fine)*(.86*dot(eye.xy,mower.xy)+.19*dot(turfSun.xy,mower.xy))*turfWay.x;
  return vec3(1.)-side*vec3(1.12,.94,.98);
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
  // Finer and coarser grasses side by side: no two hands' breadths are the same green.
  float hand=groundNoise(q*2.3+40.)*.55+groundNoise(q*6.1+11.)*.45;c*=mix(vec3(1.),mix(vec3(.80,.90,.97),vec3(1.22,1.09,.88),smoothstep(.22,.78,hand)),.34+.62*turfWay.z);
  ${grain}
  return c*dot(ring,vec3(.12,.80,.08));
 }
`
