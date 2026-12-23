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
 aachen:    row([.088,.156,.045],[.136,.182,.062],.12,.33,.60,.10,.08,.45),
 calgary:   row([.077,.138,.056],[.127,.164,.074],.16,.50,.25,.20,.16,.55),
 dublin:    row([.081,.148,.045],[.119,.170,.056],.08,.34,.12,.42,.20,.60),
 rome:      row([.110,.160,.044],[.174,.184,.066],.32,.35,.16,.28,.12,.65),
 hickstead: row([.084,.144,.038],[.125,.164,.050],.14,.31,.10,.85,.08,.75),
 labaule:   row([.095,.148,.052],[.155,.172,.074],.26,.35,.20,.26,.18,.60),
 hamburg:   row([.086,.140,.045],[.134,.162,.062],.20,.28,.10,.62,.10,.75),
 stgallen:  row([.084,.154,.045],[.123,.174,.056],.08,.35,.15,.42,.14,.60),
 rotterdam: row([.081,.148,.052],[.123,.170,.062],.10,.38,.30,.24,.10,.55),
 falsterbo: row([.101,.146,.063],[.167,.174,.090],.36,.31,.14,.48,.08,.65),
 cascais:   row([.106,.154,.049],[.174,.180,.078],.36,.38,.24,.24,.14,.60),
 barcelona: row([.099,.154,.049],[.161,.178,.071],.28,.40,.34,.18,.12,.55),
}
export const turfAt=(place?:string):Turf=>plots[place??'']??plots.aachen
// Two numbers that everybody who draws the sward needs, besides the mower.
export const turfUniforms=(t:Turf,mower:T.Vector4,sun:T.Vector3)=>({
 mower:{value:mower},turfGreen:{value:new T.Vector3(...t.green)},turfPale:{value:new T.Vector3(...t.pale)},
 turfWay:{value:new T.Vector4(t.nap,t.gang,t.lumps,t.dry)},turfSun:{value:new T.Vector3(sun.x,sun.z,t.cross).multiply(new T.Vector3(1/sun.length(),1/sun.length(),1))}
})
// Needs `groundNoise`. at is x and z of the world, q the same with z turned round.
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
  c=mix(c,dot(c,vec3(.3,.6,.1))*vec3(1.46,1.10,.44),tired*.62);
  return c*dot(ring,vec3(.12,.80,.08));
 }
`
