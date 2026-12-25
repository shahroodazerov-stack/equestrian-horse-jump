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
const leans:Record<string,readonly [number,number]>={bluegrass:[.30,.30],alps:[.38,.45],blossom:[.30,.35],jungle:[.34,.45],autumn:[.28,.40],heather:[.48,.55]}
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
${land==='lavender'?` // The volcanic hills by Rome in the first days of June: straw on the crests, oats and feather grass in silver green between them,
 // and dark green where the water of the spring still stands in the ground. dip_ is 1 in a hollow and -1 on a crest; whoever asks sets it first.
 float dip_=0.;
 vec3 meadowAt(vec2 q,vec3 lush,vec3 dry,float tilt){float s=swellAt(q)+.55*(noise(q*.0083+3.)-.5),w=clamp(.52+1.55*s-.42*dip_+.6*tilt,0.,1.);
  vec3 c=mix(vec3(.066,.104,.034),vec3(.160,.184,.102),smoothstep(.06,.46,w));return mix(c,vec3(.285,.236,.138),smoothstep(.48,.94,w))*(1.+.22*s);}`
:` vec3 meadowAt(vec2 q,vec3 lush,vec3 dry,float tilt){float s=swellAt(q);return mix(lush,dry,clamp(${(leans[land??'']??[.40,.45])[0].toFixed(2)}+${(leans[land??'']??[.40,.45])[1].toFixed(2)}*s+.7*tilt,0.,1.))*(1.+.36*s)*${land==='jungle'?'vec3(.548,.604,.560)':'vec3(.632,.638,.565)'};}`}
${land==='shore'?` // Marram needs sand that is still arriving, but not the wind itself: it stands on the crests and down the lee side, in tussocks,
 // and leaves the windward side bare. crest: metres above the ground around, lee: how much the slope turns away from the wind.
 float marramAt(vec2 q,float crest,float lee){return smoothstep(.30,.62,noise(q*.10+4.)*.46+noise(q*.42)*.30+.40*smoothstep(-.10,.75,crest)+.24*smoothstep(-.02,.16,lee)-.34*smoothstep(.02,.15,-lee));}`:''}
 // Where forty horses went the grass is bruised and lies flat: the same green, paler, a ribbon and not a road (treads.ts knows where).
 vec3 bruised(vec3 c,float k){return mix(c,mix(vec3(dot(c,vec3(.3,.6,.1))),c,.62)*vec3(1.42,1.33,1.12),.84*k);}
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
