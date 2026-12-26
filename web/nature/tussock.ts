// What turf is made of between the size of a blade and the size of a meadow:
// bunches a hand wide, now and then a dark tussock of coarse grass, dry places
// and lush ones. The ground (wild-ground.ts) and the blades that stand on it
// (grass-tufts.ts) ask the same functions, so a bunch of blades stands on its
// own dark foot and throws its shadow where the ground draws it.
import * as T from 'three'

// THE TURF OF EACH LAND, held against photographs of its own cross-country (Kentucky, Burghley, Rebecca Farm, Blair, Rio). There a mown
// way in the sun is yellow green and light, (120,147,61) in Lexington, with two thirds as much red as green and a sixth as much blue, and
// in the shade of a tree it is the same green at a fifth of the light, never black.
// `kept` how much of the hue of the land is left, `red` and `blue` the hue of its turf over its own light, `gain` how light the meadow is.
// `near` how much more the blades and what lies between them give back within twenty metres of the lens, where one would else look down
// into their shade, and `dusk` what the open sky adds under a tree, in red, green and blue.
type Turf={kept:number,red:number,blue:number,gain:number,near:number,dusk:readonly [number,number,number]}
const plain:Turf={kept:.78,red:.93,blue:.42,gain:.96,near:1,dusk:[1,1,1]}
export const turfs:Record<string,Turf>={
 bluegrass:{kept:.18,red:.84,blue:.45,gain:.92,near:1.58,dusk:[1.34,1.32,1.24]},
 alps:{...plain,kept:.40,red:.88,blue:.36,near:1.10,dusk:[1.26,1.24,1.12]},
 blossom:{...plain,kept:.30,red:.88,blue:.44,gain:.90,near:1.20,dusk:[1.26,1.24,1.12]},
 jungle:{...plain,kept:.50,red:.80,near:1.25,dusk:[1.24,1.20,1.10]},
 autumn:{...plain,kept:.55,red:.88,near:1.15,dusk:[1.62,1.54,1.34]},
 heather:{...plain,kept:.60,blue:.52,gain:1.16,near:1.20,dusk:[1.22,1.18,1.08]}
}
export const turfOf=(land?:string)=>turfs[land??'']??plain
export function living(hex:number,land?:string){
 const c=new T.Color(hex),l=c.r*.2126+c.g*.7152+c.b*.0722,{kept:k,red,blue,gain}=turfOf(land)
 return new T.Color(l*red+(c.r-l*red)*k,l*1.07+(c.g-l*1.07)*k,l*blue+(c.b-l*blue)*k).multiplyScalar(gain)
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
 vec3 bruised(vec3 c,float k){return mix(c,mix(vec3(dot(c,vec3(.3,.6,.1))),c,.62)*vec3(1.32,1.25,1.08),.62*k);}
 // Clover holds in places as wide as a table, low, full and a little bluer; elsewhere feet have thinned the sward and last year's straw
 // and a little earth look through. Both are few, and neither has an edge. x clover, y thin.
 vec2 weedsAt(vec2 q){float a=noise(q*.43+140.)*.56+noise(q*1.7+8.)*.30+noise(q*5.3+2.)*.14,b=noise(q*.37+211.)*.52+noise(q*1.5+71.)*.30+noise(q*4.9+6.)*.18;return vec2(smoothstep(.60,.74,a),smoothstep(.64,.80,b));}
 // What the blades beside the lens give back more than the shade between them would leave.
 float closeBy(float d){return mix(${turfOf(land).near.toFixed(3)},1.,smoothstep(9.,34.,d));}
 // A coarse tussock is the same grass, longer and fuller: a shade deeper, and no other colour.
 vec3 turfTone(vec2 q,vec3 c,float coarse){
  c*=mix(vec3(1.),vec3(.80,.87,.86),.50*coarse);
  vec2 weeds_=weedsAt(q);c=mix(c,c*vec3(.74,.93,.98),.55*weeds_.x);c=mix(c,dot(c,vec3(.3,.6,.1))*vec3(1.34,1.05,.52),.28*weeds_.y);
  // Long grass that a gust bows turns its undersides up, pale and a little grey. The mown ride hardly shows it, and near the lens it is left to the blades.
  float off_=distance(cameraPosition.xz,q);if(off_>11.){float tall_=smoothstep(3.4,7.5,textureLod(${ride},(q-${field}.xy)/${field}.zw,0.).r*16.),rank=ranksAt(q,clock)*smoothstep(11.,30.,off_)*(.16+.84*tall_);float bright=dot(c,vec3(.3,.6,.1));c=mix(c,bright*vec3(1.36,1.40,.98),.48*rank)*(1.-.10*(1.-rank)*tall_*smoothstep(11.,30.,off_));}
  return c;
 }
`
