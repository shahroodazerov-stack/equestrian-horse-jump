// What turf is made of between the size of a blade and the size of a meadow:
// bunches a hand wide, now and then a dark tussock of coarse grass, dry places
// and lush ones. The ground (wild-ground.ts) and the blades that stand on it
// (grass-tufts.ts) ask the same functions, so a bunch of blades stands on its
// own dark foot and throws its shadow where the ground draws it.
import * as T from 'three'

// The leaves of a real pasture hold more blue and less light than paint. The
// two greens of a landscape are drawn towards what photographs of turf show.
const kept:Record<string,number>={bluegrass:.40,alps:.55,blossom:.55,jungle:.50,autumn:.62,heather:.60}
export function living(hex:number,land?:string){
 const c=new T.Color(hex),l=c.r*.2126+c.g*.7152+c.b*.0722,k=kept[land??'']??.78
 // Hue of turf at arm's length, over its own luminance.
 const red=land==='autumn'?.84:land==='bluegrass'?.86:.93,blue=land==='heather'?.60:land==='bluegrass'?.54:.42
 return new T.Color(l*red+(c.r-l*red)*k,l*1.07+(c.g-l*1.07)*k,l*blue+(c.b-l*blue)*k).multiplyScalar(land==='bluegrass'?.86:land==='heather'?1.16:.96)
}
// A sward is no floor: its leaves stand upright. A low sun meets them face on, a high one falls between them. So much of the
// light that would fall on level ground comes back from it. Ground and distant blades both use it, or they part at a ring.
export const swardLight=(sun:T.Vector3)=>{const up=sun.y/Math.max(1e-6,sun.length());return Math.min(1.1,.58*(.42*Math.sqrt(Math.max(0,1-up*up))+.45*up)/Math.max(up,.2)/CANOPY)}
// Measured at Burghley, where near blades and far ground then have the same brightness.
const CANOPY=.86
// One meadow has one green. How far it lies between the two greens of its landscape, and how much further it goes towards
// the pale one on dry crests: gold at Pratoni with green left in the hollows, a deep October green at Burghley.
const leans:Record<string,readonly [number,number]>={bluegrass:[.30,.30],alps:[.38,.45],blossom:[.30,.35],jungle:[.34,.45],autumn:[.28,.40],heather:[.48,.55],lavender:[.72,1.45]}
// Needs `noise` and `windHash`. q is x and z of the world, warp the answer of `bent`.
// `ride` and `field` are the names of the map of the track and of its place. With them the turf shows the wind.
export const tussockShader=(land?:string,ride='chart',field='box')=>`
 // xyz three numbers of its own, w how far from its middle, in cells.
 vec4 bunchIn(vec2 z,int salt){ivec2 c=ivec2(floor(z));vec4 h=vec4(windHash(c+ivec2(17+salt,401)),windHash(c+ivec2(733,91+salt)),windHash(c+ivec2(211+salt,877)),0.);h.w=length((fract(z)-.5-.5*(h.xy-.5))*vec2(1.,1.15));return h;}
 // Bends the grid by more than a cell, so that nobody finds its rows.
 vec2 bent(vec2 q){return vec2(noise(q*1.9+5.),noise(q*1.9+31.))*1.5+vec2(noise(q*4.6+60.),noise(q*4.6+93.))*.55;}
 float coarseShare(float slow,float mown){return mix(.15+.40*smoothstep(.42,.66,slow),.055,mown);}
 // How high the grass stands: x the bunches, 0 to 1, y the coarse tussocks.
 vec2 crownAt(vec2 q,vec2 warp,float share){
  vec4 b=bunchIn(q/.29+warp,0),k=bunchIn(q/.86+warp*.5,64);
  float r=.16+.15*k.y;
  return vec2(mix(.12,1.,b.y*sqrt(b.z))*(1.-smoothstep(.10,.44+.30*b.x,b.w)),step(k.z,share)*(1.-smoothstep(r*.45,r,k.w)));
 }
 // What the sun finds at a height above the ground, in the lee of its neighbours. L points to the sun, te is the tangent of its height.
 float sunOn(vec2 q,vec2 warp,float share,float h,vec2 tall,vec2 L,float te){
  float dark=0.;
  for(int i=0;i<3;i++){float s=i==0?.045:i==1?.105:.21;vec2 c=crownAt(q+L*s,warp,share);dark=max(dark,smoothstep(-.012,.026,max(c.x*tall.x,c.y*tall.y)-h-s*te));}
  return 1.-dark;
 }
 // The green of the meadow at a place. It changes over tens of metres, with the swell of the land, the damp and the slope, and
 // it is lightness that changes and hardly hue. Whatever is smaller than that is made of blades, never of colour.
 float swellAt(vec2 q){return noise(q*.021+7.)*.50+noise(q*.049+19.)*.36+noise(q*.115+3.)*.14-.5;}
 vec3 meadowAt(vec2 q,vec3 lush,vec3 dry,float tilt){float s=swellAt(q);return mix(lush,dry,clamp(${(leans[land??'']??[.40,.45])[0].toFixed(2)}+${(leans[land??'']??[.40,.45])[1].toFixed(2)}*s+.7*tilt,0.,1.))*(1.+.36*s)*${land==='lavender'?'mix(vec3(.632,.638,.565),vec3(.722,.624,.610),smoothstep(-.16,.02,s))':land==='jungle'?'vec3(.548,.604,.560)':'vec3(.632,.638,.565)'};}
 // Where forty horses went the grass is bruised and lies flat: the same green, paler, a ribbon and not a road.
 float ribbonAt(vec2 q,float route){return smoothstep(1.80,.50,route+.60*(noise(q*.16+2.)-.5)+.40*(noise(q*2.7+8.)-.5));}
 vec3 bruised(vec3 c,float k){return mix(c,mix(vec3(dot(c,vec3(.3,.6,.1))),c,.70)*vec3(1.34,1.26,1.08),.66*k);}
 // A coarse tussock is the same grass, longer and fuller: a shade deeper, and no other colour.
 vec3 turfTone(vec2 q,vec3 c,float coarse){
  c*=mix(vec3(1.),vec3(.80,.87,.86),.50*coarse);
${land==='bluegrass'?`  // Kentucky in August is watered every night. Its grass never goes brown.
  c.r=mix(c.r,min(c.r,c.g*.60),.88);c.b=mix(c.b,max(c.b,c.g*.46),.9);
`:''}  // Long grass that a gust bows turns its undersides up, pale and a little grey. The mown ride hardly shows it, and near the lens it is left to the blades.
  float off_=distance(cameraPosition.xz,q);if(off_>11.){float tall_=smoothstep(3.4,7.5,textureLod(${ride},(q-${field}.xy)/${field}.zw,0.).r*16.),rank=ranksAt(q,clock)*smoothstep(11.,30.,off_)*(.16+.84*tall_);float bright=dot(c,vec3(.3,.6,.1));c=mix(c,bright*vec3(1.36,1.40,.98),.48*rank)*(1.-.10*(1.-rank)*tall_*smoothstep(11.,30.,off_));}
  return c;
 }
`
