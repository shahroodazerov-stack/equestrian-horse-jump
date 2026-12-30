// Trees and shrubs. Each is a card showing a real tree from the nearest of
// six sides (eight for the grown species), or from above for the high cameras. Baked light from every
// direction lets the sun rake, back-light and shade the crown as it would
// the living one. The pictures are made in tools/assets/plants/trees.py and grow.py.
import {bole,canopy,sap,gaps,shut,nearTrees,rocked,footing,flame,flaming,point} from './near-trees'
import {breath,grown,grownBy} from './nature/wind'
import {crisp,dissolve,edges,first} from './nature/edges'
import {
 buildCrownHullGeometry,createFarImpostorAtlas,createSpeciesTable,
 FAR_IMPOSTOR_END,FAR_IMPOSTOR_START,hullForSpecies,SPECIES_ROWS,writeSpeciesRow,
 type FarImpostorAtlas,type ImpostorSpecies,type TreeEntry
} from './nature/impostor'
import * as T from 'three'
import {engine} from './engine/engine'
import {rowsInSight} from './engine/stage'
import type {Plant,Species} from './groves'
import {stops} from '../content/circuit'
import {need,picture} from './view/textures'

type Entry=TreeEntry
let book:Record<string,Entry>|undefined
const ready=new Map<string,[T.Texture,T.Texture]>()
// The files themselves are read when a place plants such a tree.
const pictures=(name:string):Promise<[T.Texture,T.Texture]>=>Promise.all([picture('trees/'+name,{srgb:true,anisotropy:4,when:true}),picture('trees/'+name+'-light',{anisotropy:4,when:true})])
// Which specimens stand in for a species depends on the country.
const south:Record<Species,string[]>={palm:[],olive:['olive0','olive1'],pine:['roman0','roman1'],cypress:['cypress2','cypress3'],scrub:['bush1','bush2','bush0']}
const parkland:Record<Species,string[]>={palm:[],olive:['oak1+','oak0+','maple1+','oak2+'],pine:['oak2+','oak1+','pine1'],cypress:['fir1'],scrub:['bush0','bush2','small0']}
const alps:Record<Species,string[]>={palm:[],olive:['spruce0','leaf1','spruce1','spruce0'],pine:['spruce0','spruce1','spruce0'],cypress:['spruce1'],scrub:['bush0','bush2']}
const palm=['palm0','palm1']
const regions:Record<string,Record<Species,string[]>>={
 parkland,alps,south,
 // Umbrella pines that stand close together behind a beach: deep crowns that touch, and little trunk below them.
 pinede:{palm:[],olive:['olive0','grove1','olive1'],pine:['grove0','grove1','grove2'],cypress:['cypress2','cypress3'],scrub:['bush1','bush2','bush0']},
 // The coast west of Lisbon: Monterey cypresses in every park, umbrella pines between the villas.
 estuary:{palm:[],olive:['oak2+','macro0','oak1+','olive1','macro1'],pine:['grove0','grove2','macro2','grove1'],cypress:['cypress2','macro2','cypress3'],scrub:['bush1','bush0','bush2']},
 // An estate between Vejer and the marsh: stone pines over cork oaks and wild olives.
 dehesa:{palm:[],olive:['oak2+','olive1','oak1+','olive0'],pine:['grove0','grove2','grove1'],cypress:['cypress2','cypress3'],scrub:['bush1','bush2','bush0']},
 // The heath of Skanör: birch, oak and Scots pine, hazel under them.
 ljung:{palm:[],olive:['birch1+','oak2+','birch2+','oak1+','birch2+'],pine:['pine3','pine2','pine4'],cypress:['pine2'],scrub:['hazel0','hazel1','bush0']},
 // The gardens above Barcelona: holm oaks and planes, stone pines, cypresses.
 collserola:{palm:[],olive:['oak1+','oak2+','maple1+','olive1'],pine:['grove1','grove0','grove2'],cypress:['cypress2','cypress3'],scrub:['bush1','bush0','bush2']},
 // The terraces of Monaco.
 corniche:{palm:[],olive:['oak2+','maple1+','olive0','oak1+','maple2+'],pine:['roman1','roman4','roman5'],cypress:['cypress2','cypress3'],scrub:['bush1','bush2','bush0']},
 pines:{palm:[],olive:['roman1','oak2+','pine1','roman4','maple2+'],pine:['roman4','roman1','pine1'],cypress:['cypress2'],scrub:['bush0','bush1']},
 nordic:{palm:[],olive:['oak0+','birch1+','maple0+','birch2+','oak2+'],pine:['pine3','pine4','fir1'],cypress:['fir1'],scrub:['bush0','small0']},
 coastal:{palm:[],olive:['oak2+','birch1+','maple2+','birch2+'],pine:['pine3','small0'],cypress:['pine2'],scrub:['bush1','bush2']},
 tropics:{palm:[],olive:['palm0','giant4','palm1','oak1+','palm0'],pine:['giant4','palm1'],cypress:['palm1'],scrub:['bush0','bush2']},
 // The dune of Miami Beach (web/arena/miami.ts), which has palms of its own near the ring.
 dune:{palm:[],olive:['oak1+','oak2+','maple1+','oak0+'],pine:['oak2+','oak1+'],cypress:['palm1'],scrub:['hazel1','bush0','hazel0','bush2']},
 // Rio between the wood and the lagoon: figs, mangoes and almond trees with closed, dark crowns, bananas and ferns under them. Palms only where one was planted.
 lagoon:{palm:[],olive:['oak1+','oak0+','maple1+','oak2+','oak1+','oak0+','maple2+'],pine:['oak2+','oak1+'],cypress:['palm0'],scrub:['hazel1','banana0','hazel0','hazel1','treefern0','hazel0']},
 gums:{palm:[],olive:['gum2','gum4','gum3','gum4'],pine:['gum3','gum2'],cypress:['gum3'],scrub:['bush1','bush2']},
 // Mexico City, 2,250 m up: tall eucalyptus with thin crowns, ash trees and oaks between them, dark and dusty at the end of the dry months.
 altiplano:{palm:[],olive:['gum2','oak2+','gum3','oak1+','oak0+','gum4','maple1+','gum3'],pine:['gum3','gum2'],cypress:['cypress2'],scrub:['bush0','bush1','bush2']},
 // The coast by La Baule: Monterey cypresses and sea pines over holm oaks, and what the gardens add.
 atlantic:{palm:[],olive:['oak1+','oak0+','monterey2','oak2+','maple1+','monterey0'],pine:['monterey0','roman1','monterey1','pine1','monterey2'],cypress:['monterey1','cypress2'],scrub:['bush0','bush2']},
 desert:{palm:[],olive:['palm2','small0','palm2'],pine:['palm2'],cypress:['palm2'],scrub:['bush1','bush2']}
}
Object.assign(regions,{
 // The plain east of Athens: old olives, cypresses that wind and drought have left ragged, stone pines along the roads.
 mesogeia:{palm:[],olive:['olive3','olive0!','olive2','olive1!','olive0!','olive3','olive1!'],pine:['stone2','stone3'],cypress:['cypress5','cypress4','cypress6'],scrub:['bush1','bush2','bush1','hazel0']},
 villa:{palm:[],olive:['stone2!','maple1+','stone3!','oak1+'],pine:['stone3!','stone2!'],cypress:['cypress2','cypress3'],scrub:['bush0','bush1']},
 foothills:{palm:[],olive:['maple1+','birch1+','oak2+','maple2+','spruce0','maple1+','oak2+'],pine:['spruce0','spruce1','spruce0'],cypress:['spruce1'],scrub:['bush0','small0','bush0']},
 // Villa Borghese: tall umbrella pines over holm oaks, and planes along the roads.
 borghese:{palm:[],olive:['oak1+','oak0+','roman1','oak2+','maple1+','oak0+'],pine:['roman0','roman2','roman1','roman5','roman3','roman4'],cypress:['cypress4','cypress6','cypress12'],scrub:['bush0','bush1']},
 // What grows at the feet of these five is hazel, dark green in June. Bushes of the dry south stood there before, brown and gold.
 // Old parks: oaks of three ages with a maple here and there, in summer leaf. The three nameless broad trees (leaf0 to leaf2) with their round
 // tufts only stand in where none of these is at hand: close by they look like cotton wool.
 avenue:{palm:[],olive:['oak0+','oak1+','maple1+','oak2+','oak1+','oak0+','maple2+','oak2+'],pine:['maple2+','oak2+','pine1'],cypress:['fir1'],scrub:['hazel0','hazel1','small0','hazel0']},
 // The wood of Kralingen, planted on the mud of the harbour between the wars: maples and oaks grown up fast and thin, poplars where it is wettest.
 kralingen:{palm:[],olive:['maple1+','oak1+','abele2','maple2+','oak2+','maple1+','abele1','oak1+'],pine:['maple2+','oak2+'],cypress:['abele0'],scrub:['hazel0','hazel1','small0','hazel0']},
 // The Swiss plateau: oak and maple with spruce among them, and slim trees along the roads.
 mittelland:{palm:[],olive:['oak1+','maple1+','oak2+','spruce0','maple2+','oak0+','maple1+'],pine:['spruce0','spruce1','spruce0'],cypress:['cypress2','cypress3'],scrub:['hazel0','hazel1','small0','hazel0']},
 // Sussex: hedgerow oaks and field maples, and the birches that hang over the ditches at Hickstead.
 weald:{palm:[],olive:['oak0+','oak1+','maple1+','oak2+','maple2+','oak1+','birch1+'],pine:['maple2+','oak2+','pine1'],cypress:['fir1'],scrub:['hazel0','hazel1','small0','hazel0']},
 september:{palm:[],olive:['oak1+','maple1+','oak0+','oak2+','maple2+','oak1+','oak0+','maple0','oak2+'],pine:['maple2+','pine1'],cypress:['fir1'],scrub:['hazel0','hazel1','small0']}
})
for(const r of [south,parkland,alps,...Object.values(regions)])r.palm=['tropics','gums','lagoon','dune'].some(k=>regions[k]===r)?palm:['palm2','palm1']
export function palette(site:number|string,field:boolean){
 if(field)return south
 if(typeof site==='string')return regions[site]??parkland
 const {scene,region}=stops[site]
 return scene==='alpine'||region==='alps'||region==='foothills'?alps:['athens','villa','harbour','crescent'].includes(scene)?south:parkland
}
// A plus stands for the summer dress of a tree pictured in autumn, a bang for
// another dye on the same picture: first gold on a birch in summer, dark red on
// a maple or an oak in autumn.
const plain=(n:string)=>n.replace(/[+!]$/,'')
// What a setting asks for by name (Plant.name) and no species of its country stands for.
const besides:Record<string,string[]>={borghese:['cypress11','pine5','pine6'],mesogeia:['cypress8','cypress9','cypress10'],lagoon:['hazel1'],ljung:['pine2','pine3','pine4','hazel0','hazel1'],pinede:['bamboo0'],dehesa:['macro0','macro1','macro2'],estuary:['macro0','macro1','macro2','norfolk0','norfolk1']}
export const borrowed=(site:string)=>[...besides[site]??[],...new Set(Object.values(regions[site]??parkland).flat().filter(n=>n.endsWith('+')||/^(maple|oak|spruce|birch[12]|stone[23]|roman|monterey|abele|cypress(?:[2-6]|12)|olive[23]|hazel[01]|grove|banana|treefern|giant)/.test(n)))]
// Large crowns never come from a small, ancient olive.
function specimen(p:Plant,i:number,site:number|string,field:boolean){
 if(p.name&&(ready.has(p.name)||ready.has(plain(p.name))))return p.name
 const set=palette(site,field)[p.kind],k=Math.floor(Math.abs(Math.sin(p.x*12.9898+p.z*78.233)*43758.5453)%1*set.length)
 if(p.kind==='olive'&&p.h>7.5&&set===south.olive)return ['leaf1','leaf2','leaf0'][i%3]
 const has=(n:string)=>ready.has(n)||ready.has(plain(n));return !book||has(set[k])?set[k]:set.find(has)??['leaf1','leaf0','leaf2'][k%3]
}
let pending:Promise<void>|undefined
// Seasonal and tropical trees come with the landscape that needs them.
export async function loadTrees(names:readonly string[]){
 await loadForest();const list=await (await fetch('./trees/wild.json')).json() as Record<string,Entry>
 // A summer dress of its own is better than a dyed autumn one.
 await Promise.all([...new Set(names.map(n=>list[n]?n:plain(n)))].filter(n=>list[n]&&!ready.has(n)).map(async name=>{
  const art=list[name].art??name,pair=await pictures(art)
  book![name]=list[name];ready.set(name,pair)
 }))
}
export const plantRegion=(name:string,set:Record<Species,string[]>)=>{regions[name]=set}
export function loadForest(){
 return pending??=(async()=>{
  book=await (await fetch('./trees/trees.json')).json()
  await Promise.all(Object.keys(book!).map(async name=>{
   ready.set(name,await pictures(name))
  }))
 })()
}

// Unified uber-shader helpers for 3-species batched cards (6 samplers total, 100% WebGL2/ANGLE safe).
const BATCH_SIZE=3
const samplerHelpers=`
 uniform sampler2D wood0,wood1,wood2,sunlit0,sunlit1,sunlit2;
 vec4 sampleWood_(int s,vec2 u){if(s==0)return texture2D(wood0,u);if(s==1)return texture2D(wood1,u);return texture2D(wood2,u);}
 vec4 sampleWoodBias_(int s,vec2 u,float b){if(s==0)return texture2D(wood0,u,b);if(s==1)return texture2D(wood1,u,b);return texture2D(wood2,u,b);}
 vec2 sizeWood_(int s){if(s==0)return vec2(textureSize(wood0,0));if(s==1)return vec2(textureSize(wood1,0));return vec2(textureSize(wood2,0));}
 vec3 sampleSunlit_(int s,vec2 u){if(s==0)return texture2D(sunlit0,u).rgb;if(s==1)return texture2D(sunlit1,u).rgb;return texture2D(sunlit2,u).rgb;}
 vec3 sampleSunlitBias_(int s,vec2 u,float b){if(s==0)return texture2D(sunlit0,u,b).rgb;if(s==1)return texture2D(sunlit1,u,b).rgb;return texture2D(sunlit2,u,b).rgb;}
 vec3 lamp_(int s,vec2 u){vec2 o=min(fwidth(u)*12.,vec2(.007));return .25*(sampleSunlitBias_(s,u+o*vec2(.5,.2),3.2)+sampleSunlitBias_(s,u+o*vec2(-.2,.5),3.2)+sampleSunlitBias_(s,u+o*vec2(-.5,-.2),3.2)+sampleSunlitBias_(s,u+o*vec2(.2,-.5),3.2));}
 vec3 bough_(int s,vec2 u){vec2 o=fwidth(u)*6.;return .25*(sampleWoodBias_(s,u+o*vec2(.5,.2),2.6).rgb+sampleWoodBias_(s,u+o*vec2(-.2,.5),2.6).rgb+sampleWoodBias_(s,u+o*vec2(-.5,-.2),2.6).rgb+sampleWoodBias_(s,u+o*vec2(.2,-.5),2.6).rgb);}
`
const uberLobes=edges+flame+samplerHelpers+`
 // How much of a pixel is wood. No light goes through a stem: with that of a leaf the white bark of a birch was golden against the sun.
 float wood_=0.,uDense_=0.;
 uniform vec4 canopy;uniform vec3 sap;uniform vec2 gaps,shut;uniform float bole;uniform highp sampler2D uSpeciesData;uniform vec4 breath;uniform float breeze;
 varying vec2 stir;varying vec4 seen;varying float swap,steep,veil,vFarOut;varying vec3 dye;varying vec3 across,above,ahead;flat varying int vSlot;
 // The nearest of many scattered leaves: distance from its middle, its own number and the light across it.
 vec4 leaves(vec2 g,float needles_){vec2 i=floor(g);vec4 r=vec4(9.,0.,0.,0.);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=i+vec2(x,y),h=fract(sin(vec2(dot(o,vec2(127.1,311.7)),dot(o,vec2(269.5,183.3))))*43758.5453),d=o+h-g;
   float a,k;vec2 e;
   if(needles_>0.){
    // Tufts of needles are strokes that point up and out, never lobes.
    a=1.5708+needles_*(fract(h.x*7.3+h.y*3.1)-.5);e=vec2((d.x*cos(a)+d.y*sin(a))*.62,(d.y*cos(a)-d.x*sin(a))*2.5);k=dot(e,e);
   }else{
    a=6.2832*fract(h.x*7.3+h.y*3.1);e=vec2(d.x*cos(a)+d.y*sin(a),(d.y*cos(a)-d.x*sin(a))*1.7);k=dot(e,e)+1.5*abs(e.x*e.y)+.35*e.x*e.x;
   }
   if(k<r.x)r=vec4(k,fract(h.x*17.3+h.y*9.1),.5*e.x-.25*abs(e.y),a);}
  return r;}
 // One tree changes into another leaf by leaf, inside clumps the size of a bough. Both
 // are fixed in the picture itself, so nothing lies on the screen and nothing crawls.
 float lump(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(0.,1.,57.,58.)+dot(i,vec2(1.,57.)))*43758.5453);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
 float turn_(vec2 q,vec2 metres,float fine,float needles_){vec2 p=q*metres;float n=smoothstep(.12,.88,lump(p*.9+7.)*.62+lump(p*2.3+31.)*.38);return mix(n,leaves(p*6.5,needles_).y,.45*fine);}
 // How much of the picture stands: all of it at one, none at zero, soft for the width of a leaf's edge.
 float stands(float n,float k){return smoothstep(0.,.07,k*1.07-n);}
 vec3 lit0,lit1,out_,uThrough_;vec2 uGaps_;
 float barkOf_(vec3 b,vec4 sp5,float satHi){
  float hi=max(b.r,max(b.g,b.b)),lo=min(b.r,min(b.g,b.b));
  return max(smoothstep(sp5.x,sp5.y,b.r/max(b.g,.002))*(1.-smoothstep(.17,.23,b.r)),sp5.z*smoothstep(sp5.w,satHi,(hi-lo)/max(hi,.001)));
 }
 void RE_Crown(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in LambertMaterial material,inout ReflectedLight reflectedLight){
  vec3 l=directLight.direction,d=vec3(dot(l,across),dot(l,above),dot(l,ahead)),w=d*d;
  float front=w.x*(d.x>0.?lit0.x:lit0.y)+w.y*max(0.,sign(d.y))*lit0.z+w.z*(d.z>0.?lit1.x:0.),back=w.z*(d.z>0.?0.:lit1.y);
  if(uDense_>.5)front=mix(front,.34,.30);
  // Where more light comes in from one side, there the bough looks out. That is its normal.
  front*=.62+.92*smoothstep(-.35,.85,dot(d,out_));front*=pow(2.*front+1e-4,uGaps_.x-1.);
  // Leaves held against the sun glow yellow-green.
  reflectedLight.directDiffuse+=directLight.color*(front*canopy.x+back*canopy.z*uThrough_*(1.-wood_))*1.12*BRDF_Lambert(material.diffuseColor);
 }
 #undef RE_Direct
 #define RE_Direct RE_Crown
`
// Two flat pictures side by side cut through each other along one upright line, and that line walks as you ride. So a crown has a body for the depth
// test alone: its middle stands out, its rim lies back, every bough a little otherwise, bough by bough and not in one straight line. Nothing of it moves on the screen.
const rounded=`
 if(uRoof<.5){
  float knot_=fract(sin(dot(position.xy+place.xz*.37,vec2(127.1,311.7)))*43758.5453),r_=min(shape.y*.10,1.2),far_=max(length(mvPosition.xyz),6.);
  float body_=smoothstep(.05,.35,position.y)*r_*(.55-2.6*position.x*position.x+1.7*(knot_-.5));
  vec4 deep_=projectionMatrix*vec4(mvPosition.xyz*(1.-body_/far_),1.);gl_Position.z=deep_.z/deep_.w*gl_Position.w;
 }`

const uberPlacing=(depth:boolean)=>`
 int slot_=int(aSlot+.5);${depth?'vSlot=slot_;':''}
 vec4 sp0=texelFetch(uSpeciesData,ivec2(0,slot_),0);
 vec4 sp1=texelFetch(uSpeciesData,ivec2(1,slot_),0);
 vec4 sp2=texelFetch(uSpeciesData,ivec2(2,slot_),0);
 vec4 sp3=texelFetch(uSpeciesData,ivec2(3,slot_),0);
 float sides_=sp2.w,wide_=sp3.x;
 vec3 eye=${depth?'vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2])':'cameraPosition-(place.xyz+vec3(0.,shape.x*.5,0.))'};
 eye=normalize(eye);
 float high=${depth?'0.':'smoothstep(.62,.80,eye.y)'};
 vec3 flat_=normalize(vec3(eye.x,1e-4,eye.z)*vec3(1.,0.,1.));
 float turn_=mod((atan(flat_.x,flat_.z)-yawOf(place.w))/sp3.y+2.*sides_,sides_),i0=floor(turn_),i1=mod(i0+1.,sides_);
 float even=smoothstep(.36,.64,turn_-i0);
 vec2 cell=sp0.xy;
 vec3 x_,z_,up_,transformed;vec2 uv0,uv1;
 ${depth?`
 x_=normalize(cross(vec3(0.,1.,0.),flat_));z_=vec3(0.,1.,0.);up_=flat_;
 float gust_=gustAt(place.xz,breeze),bend=rocking(position.y,shape,breeze,gust_);
 transformed=place.xyz+leaning(position.y,shape,breeze,gust_)+blown(position.y,shape,place.xz)+leant(x_*(position.x*shape.y+bend)+vec3(0.,(position.y-sp1.x)*sp1.y*shape.x,0.),place.w,shape.x);
 float rest_=1.-clamp(length(place.xyz-cameraPosition)/(210.*max(.2,abs(projectionMatrix[1][1]))*max(1.,shape.x)),.003,.02);
 uv0=(vec2(mod(i0,wide_),floor(i0/wide_))+vec2(position.x+.5,1.-rest_*position.y))*cell;
 uv1=(vec2(mod(i1,wide_),floor(i1/wide_))+vec2(position.x+.5,1.-rest_*position.y))*cell;`:`
 if(uRoof>.5){
  float cy=cos(yawOf(place.w)),sy=sin(yawOf(place.w));
  x_=vec3(cy,0.,-sy);z_=vec3(-sy,0.,-cy);up_=vec3(0.,1.,0.);
  float on=step(.001,high);
  transformed=place.xyz+vec3(0.,shape.x*.62,0.)+(x_*position.x+z_*(position.y-.5))*shape.w*on;
  uv0=vec2(position.x+.5,1.-position.y)*sp0.zw+vec2(0.,sp3.z*cell.y);uv1=uv0;even=0.;
 }else{
  x_=normalize(cross(vec3(0.,1.,0.),flat_));z_=vec3(0.,1.,0.);up_=flat_;
  float gust_=gustAt(place.xz,breeze),bend=rocking(position.y,shape,breeze,gust_);
  transformed=place.xyz+leaning(position.y,shape,breeze,gust_)+blown(position.y,shape,place.xz)+leant(x_*(position.x*shape.y+bend)+vec3(0.,(position.y-sp1.x)*sp1.y*shape.x,0.),place.w,shape.x);
  // The last rows of a picture stay out, for the foot of the stem in the picture above it would show there as a dash in the sky. Two and a half
  // points of the screen are enough: a whole fiftieth cut the crowns near by off flat.
  float rest_=1.-clamp(length(place.xyz-cameraPosition)/(210.*max(.2,abs(projectionMatrix[1][1]))*max(1.,shape.x)),.003,.02);
  uv0=(vec2(mod(i0,wide_),floor(i0/wide_))+vec2(position.x+.5,1.-rest_*position.y))*cell;
  uv1=(vec2(mod(i1,wide_),floor(i1/wide_))+vec2(position.x+.5,1.-rest_*position.y))*cell;
 }`}
`

export type Look={/* See point in near-trees.ts. */point?:number,tint?:(p:Plant)=>T.Color,name:string,strand?:number,crowd?:(p:Plant)=>number}  // strand: where the sea begins, for trees that its wind has bent
// A specimen with a picture of its own is as it was painted, except these.
const worn:Record<string,[number,number,number]>={'poplar0+':[.48,.50,.43],'poplar5+':[.58,.61,.56],'poplar6+':[.55,.58,.53],'poplar1+':[.52,.54,.47],'poplar2+':[.50,.52,.44],'lime0+':[1.42,1.46,.94],'lime1+':[1.56,1.52,.94],'poplar3+':[.70,.74,.64],'poplar4+':[.76,.79,.66],'birch1+':[.92,1,1.03],'birch2+':[.92,1,1.03]}
// Garden shrubs were scanned in a wet spring. Bring them to high summer.
export const season:Record<string,[number,number,number]>={'olive0!':[1.02,1.08,2.2],'olive1!':[.96,1.02,2.05],'blossom0!':[.105,.098,.22],'blossom1!':[.118,.106,.24],grove0:[.80,.72,.98],grove1:[.75,.70,.96],grove2:[.82,.73,.94],monterey0:[.62,.60,.40],monterey1:[.58,.58,.40],monterey2:[.62,.60,.40],cypress4:[1.06,1.08,1.04],cypress5:[1.06,1.08,1.04],cypress12:[1.06,1.08,1.04],cypress6:[1.06,1.08,1.04],roman0:[.63,.80,.82],roman1:[.63,.80,.82],roman2:[.63,.80,.82],roman3:[.63,.80,.82],roman4:[.63,.80,.82],roman5:[.63,.80,.82],gum2:[.88,1.03,.90],gum3:[.88,1.03,.90],gum4:[.88,1.03,.90],cypress2:[.98,1.11,1.02],cypress3:[.98,1.11,1.02],cypress7:[1.08,1.19,1.04],birch0:[.80,.72,1.02],bush0:[.70,.56,.74],bush1:[.74,.76,.72],banana0:[.77,.72,.58],banana1:[.62,.72,.60],treefern0:[.80,.84,.72],'beech0+':[.23,.52,.85],'beech1+':[.36,.80,1],'spruce0!':[1.75,1.95,.95],'spruce4!':[1.18,1.10,.92],'spruce1!':[1.02,1.0,.80],bamboo0:[.44,.53,.60],giant2:[.80,.98,.66],giant3:[.80,.98,.66],'giant3!':[1.30,1.14,.62],giant4:[.80,.98,.70],'giant4!':[1.22,1.22,.70],'stone2!':[.56,.70,.66],'stone3!':[.60,.73,.68],olive2:[.94,1.0,.80],olive3:[.95,1.0,.82],'maple1!':[.80,.40,.92],'oak0!':[.62,.44,.90],'oak0+':[.29,.53,.80],'maple0+':[.29,1.05,1.2],'birch0!':[2.5,1.5,.42],'poplar0+':[.50,.58,.40],'poplar1+':[.54,.63,.43],'poplar2+':[.53,.62,.43]}
// Plants that never grow into trees, in metres.
const tallest:Record<string,number>={hazel0:4.4,hazel1:2.6,briar0:1.7,'briar0+':1.7,banana0:5.6,banana1:6.4,treefern0:5.2,azalea0:2.1,azalea1:3.0}

type Stand={
 name:string
 place:T.InstancedBufferAttribute
 shape:T.InstancedBufferAttribute
 dye:T.InstancedBufferAttribute
 count:number
 e:Entry
 reach:T.IUniform<number>
 batchIndex:number
 batchSlot:number
 atlasIndex:number
}
type Batch={
 names:string[]
 stands:Stand[]
 capacity:number
 place:T.InstancedBufferAttribute
 shape:T.InstancedBufferAttribute
 dye:T.InstancedBufferAttribute
 slotAttr:T.InstancedBufferAttribute
 geometries:T.InstancedBufferGeometry[]
 meshes:T.Mesh[]
 speciesData:Float32Array
 speciesTex:T.DataTexture
 uFarCut:T.IUniform<T.Vector2>
}

const cast=(plan:readonly Plant[],site:number|string,field:boolean)=>{
 const sets=new Map<string,Plant[]>()
 plan.forEach((p,i)=>{const n=specimen(p,i,site,field);if(!sets.has(n))sets.set(n,[]);sets.get(n)!.push(p)})
 return sets
}
const _standColor=new T.Color()
// Stand a list of trees in the instances of one specimen. The turn also
// carries how far a tree has faded into the haze, in whole revolutions.
function stand(s:Stand,trees:readonly Plant[],look:Look){
 const c=_standColor,{e,place,shape,dye}=s,P=place.array as Float32Array,Q=shape.array as Float32Array,D=dye.array as Float32Array,n=Math.min(trees.length,place.count),warm=book?.[s.name]===e&&s.name!==plain(s.name)?worn[s.name]??[1,1,1]:season[s.name]??[1,1,1]
 const isShortShrub=/^(hazel|briar|azalea)/.test(s.name)
 for(let i=0;i<n;i++){
  const p=trees[i],cap=p.grown?0:tallest[s.name],h=cap&&p.h>cap?cap*(.72+.28*Math.abs(Math.sin(p.yaw*7))):p.h,k=h/e.top,ratio=isShortShrub?2*p.w/p.h:2*p.w*h/p.h/(e.metres[0]*k),width=e.metres[0]*k*Math.min(p.kind==='scrub'?1.8:1.42,Math.max(.72,.42+.58*ratio))
  const yaw=(p.yaw%6.283+6.283)%6.283
  const o4=4*i,o3=3*i
  P[o4]=p.x;P[o4+1]=p.y;P[o4+2]=p.z
  P[o4+3]=p.lean?Math.min(6.26,Math.max(.02,yaw))-6.2831853*p.lean:yaw+6.2831853*(p.away?32+Math.round(8*Math.min(5,Math.max(1,p.away))-8):Math.round(16*(p.fade??0)))
  Q[o4]=h;Q[o4+1]=width;Q[o4+2]=yaw/6.2831853+Math.round(8*(look.crowd?.(p)??0));Q[o4+3]=e.span*k*width/(e.metres[0]*k)
  c.setScalar(Math.min(1.2,.72+.33*p.tint));if(look.tint)c.multiply(look.tint(p));if(p.dye){c.r*=p.dye[0];c.g*=p.dye[1];c.b*=p.dye[2]}
  D[o3]=c.r*warm[0];D[o3+1]=c.g*warm[1];D[o3+2]=c.b*warm[2]
 }
 s.count=n
 place.needsUpdate=true;shape.needsUpdate=true;dye.needsUpdate=true
}

// Pack active instances from stands into a multi-species batch buffer.
function syncBatchAll(b:Batch){
 const bP=b.place.array as Float32Array,bQ=b.shape.array as Float32Array,bD=b.dye.array as Float32Array,bS=b.slotAttr.array as Float32Array
 let n=0
 for(let si=0;si<b.stands.length;si++){
  const s=b.stands[si],cnt=s.count
  if(!cnt)continue
  const P=s.place.array as Float32Array,Q=s.shape.array as Float32Array,D=s.dye.array as Float32Array
  const slot=s.batchSlot
  bP.set(P.subarray(0,cnt*4),n*4)
  bQ.set(Q.subarray(0,cnt*4),n*4)
  bD.set(D.subarray(0,cnt*3),n*3)
  bS.fill(slot,n,n+cnt)
  n+=cnt
 }
 for(let i=0;i<b.geometries.length;i++)b.geometries[i].instanceCount=n
 for(let i=0;i<b.meshes.length;i++)b.meshes[i].visible=n>0
 b.place.clearUpdateRanges();b.shape.clearUpdateRanges();b.dye.clearUpdateRanges();b.slotAttr.clearUpdateRanges()
 if(n){
  b.place.addUpdateRange(0,n*4);b.shape.addUpdateRange(0,n*4);b.dye.addUpdateRange(0,n*3);b.slotAttr.addUpdateRange(0,n)
 }
 b.place.needsUpdate=true;b.shape.needsUpdate=true;b.dye.needsUpdate=true;b.slotAttr.needsUpdate=true
}

const cone=new T.Frustum(),grid=new T.Matrix4(),planes=new Float32Array(24),flat=new Float32Array(6)
// The trees of a stand as balls, and which one each camera saw last: from one picture to the next it is nearly always
// still there. The sun of the shadows sees other trees than the lens.
type Seen={version:number,balls:Float32Array,last:WeakMap<T.Camera,number>}
const known_=new WeakMap<T.BufferAttribute,Seen>()
function ballsOf(place:T.BufferAttribute,shape:T.BufferAttribute){
 let k=known_.get(place)
 if(k?.version!==place.version){
  const p=place.array,s=shape.array,balls=new Float32Array(p.length)
  for(let i=0;i<p.length;i+=4){balls[i]=p[i];balls[i+1]=p[i+1]+s[i]*.5;balls[i+2]=p[i+2];balls[i+3]=.55*Math.hypot(s[i],Math.max(s[i+1],s[i+3]))+1.5}
  known_.set(place,k={version:place.version,balls,last:new WeakMap()})
 }
 return k
}
// Does one of the first n trees stand in what a camera sees? For the sun that is the box of its map.
export function anySeen(camera:T.Camera,place:T.BufferAttribute,shape:T.BufferAttribute,n:number){
 const {balls,last}=ballsOf(place,shape),e=engine();cone.setFromProjectionMatrix(grid.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 for(let j=0;j<6;j++){const q=cone.planes[j].normal;planes[4*j]=q.x;planes[4*j+1]=q.y;planes[4*j+2]=q.z;planes[4*j+3]=cone.planes[j].constant}
 const stands=(k:number)=>{const x=balls[4*k],y=balls[4*k+1],z=balls[4*k+2],r=-balls[4*k+3];for(let j=0;j<24;j+=4)if(planes[j]*x+planes[j+1]*y+planes[j+2]*z+planes[j+3]<r)return false;return true}
 const from=last.get(camera)??0;if(from<n&&stands(from))return true
 // Often none is there, and then all have to be asked.
 if(e&&n>40&&rowsInSight(e,balls,n,0,planes,flat,0)>=0)return false
 for(let k=0;k<n;k++)if(stands(k)){last.set(camera,k);return true}
 return false
}
// All trees of a batch are one draw. Where none of them is in sight, or near enough to throw a shadow, there is none.
function onlyWhere(m:T.Mesh,b:Batch,g:T.InstancedBufferGeometry){
 let all=0
 const ask=(camera:T.Camera)=>{all=g.instanceCount;if(all&&!anySeen(camera,b.place,b.shape,all))g.instanceCount=0},back=()=>{g.instanceCount=all},before=m.onBeforeRender
 m.onBeforeRender=function(r,sc,camera,...rest){before.call(this,r,sc,camera,...rest);ask(camera)};m.onAfterRender=back
 m.onBeforeShadow=(_r,_o,_camera,sun)=>ask(sun);m.onAfterShadow=back
}
// The same trees stand greener or browner in one country than in another: by the name of the planting and the kind.
const greens:Record<string,Record<string,readonly [number,number,number]>>={// Olives and pines on dry ground in July: grey green and rather dark, the light only on the outermost leaves.
 mesogeia:{olive:[.60,.60,.50],pine:[.80,.80,.70]},borghese:{olive:[1.02,.80,1.04]},
 // Along the ditch of the Kralingse Bos the maples are nearly black against the sky. The white poplars between them are olive grey, not blue.
 kralingen:{olive:[.54,.58,.62],pine:[.54,.58,.62],hazel0:[.66,.70,.66],hazel1:[.66,.70,.66],abele1:[.62,.63,.74],abele2:[.60,.62,.72]},
 // Zelkova, camphor and oak in the wet heat of a Tokyo summer: a dull, dark green.
 musashino:{olive:[.70,.70,.82],pine:[.7,.72,.85]},
 // The palms along the dunes of Florida are olive and half in the shade of each other.
 tropics:{palm:[.50,.42,.66]},dune:{palm:[.50,.42,.66],olive:[.62,.66,.70],scrub:[.80,.86,.80]}}
// A tree in a wood is bright where it looks over the others and nearly black at its foot, for its neighbours take the sky from it.
// Without that a wood was a row of cut-outs, each as light below as above. How close it stands is counted once, when it is planted:
// 0 for a tree by itself, 1 in the middle of a wood. It is written as whole turns into the slot of the wind, for the picture and the
// built tree alike (footing_ in web/near-trees.ts).
export function crowding(plan:readonly Plant[]){
 const side=16,cells=new Map<number,Plant[]>(),key=(x:number,z:number)=>Math.floor(x/side)*4096+Math.floor(z/side),tree=(p:Plant)=>p.h>5&&p.kind!=='palm'&&p.kind!=='scrub'
 for(const p of plan)if(tree(p)){const k=key(p.x,p.z);if(!cells.has(k))cells.set(k,[]);cells.get(k)!.push(p)}
 return (p:Plant)=>{
  if(p.open||!tree(p))return 0
  let sum=0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const t of cells.get(key(p.x+i*side,p.z+j*side))??[]){if(t===p)continue;const d=Math.hypot(t.x-p.x,t.z-p.z),far=Math.min(side,2.4*(p.w+t.w));if(d<far)sum+=(1-d/far)*Math.min(1.3,t.h/p.h)}
  return Math.min(1,sum/2.2)
 }
}
export function forest(sc:T.Scene,plan:readonly Plant[],site:number|string,field:boolean,look:Look){
 point.now=look.point??1
 grownBy(look.strand)
 // The pictures of shrubs take no cast shadow. Darken those that stand under a crown.
 // They lie in squares as wide as the widest crown reaches, so that nobody asks all of a wood.
 const tall=plan.filter(p=>p.h>7&&p.kind!=='palm'),wide=tall.reduce((w,t)=>Math.max(w,1.15*t.w),1),square=(x:number,z:number)=>Math.floor(x/wide)*65536+Math.floor(z/wide),wood=new Map<number,Plant[]>()
 for(const t of tall){const k=square(t.x,t.z),all=wood.get(k);if(all)all.push(t);else wood.set(k,[t])}
 const cover=(p:Plant)=>{
  let d=1;if(p.h<4.5)for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const t of wood.get(square(p.x+i*wide,p.z+j*wide))??[]){const u=t.x-p.x,v=t.z-p.z,w=1.15*t.w;if(u*u+v*v<w*w)d=Math.min(d,.36+.64*Math.max(0,Math.sqrt(u*u+v*v)/t.w-.7)/.45)}
  return d
 }
 const local=greens[site],given=look.tint,base=local?(p:Plant)=>{const own=local[p.name??'']??local[p.kind];return own?new T.Color(...own):given?.(p)??new T.Color(1,1,1)}:given,under=new Map<Plant,number>();for(const p of plan){const d=cover(p);if(d<1)under.set(p,d)}
 look={...look,crowd:crowding(plan),tint:p=>(base?base(p):new T.Color(1,1,1)).multiplyScalar(under.get(p)??1)}
 const sets=cast(plan,site,field),made=plant(sc,new Map([...sets].map(([name,trees])=>[name,trees.length])),look,true)
 for(const [name,s] of made.stands)stand(s,sets.get(name)!,look)
 for(const b of made.batches)syncBatchAll(b)

 const close=nearTrees(made.group,[...made.stands.values()].filter(s=>built.test(s.name)).map(s=>({name:s.name.replace('!',''),place:s.place,shape:s.shape,dye:s.dye,metres:s.e.metres[0],top:s.e.top,reach:s.reach,through:lit(s.name)})),made.breeze)

 // The crowns seen from above are for the high cameras. From the saddle no tree needs one, so they are not drawn.
 const tops=made.batches.map(b=>{
  const pts:Plant[]=[]
  for(const s of b.stands){const arr=sets.get(s.name);if(arr)for(let i=0;i<arr.length;i++)pts.push(arr[i])}
  pts.sort((p,q)=>p.y+p.h*.5-q.y-q.h*.5)
  const at=new Float64Array(pts.length*3)
  for(let i=0;i<pts.length;i++){const p=pts[i];at[3*i]=p.y+p.h*.5;at[3*i+1]=p.x;at[3*i+2]=p.z}
  return {b,at}
 })

 // Dynamic hybrid split: once far impostor atlas finishes GPU bake, mid batches only carry
 // trees within 108m while ALL distant trees (>76m) render in 1 single far impostor draw call.
 let lastSplitX=Infinity,lastSplitZ=Infinity,atlasActive=false
 const MID_RADIUS_SQ=112*112,FAR_RADIUS_SQ=(FAR_IMPOSTOR_START-8)*(FAR_IMPOSTOR_START-8)

 made.group.userData.close=(camera:T.Camera,limit:number,most:number)=>{
  close(camera,limit,most);const at=camera.position
  // High-camera roof visibility per batch
  for(let ti=0;ti<tops.length;ti++){
   const {b,at:trees}=tops[ti]
   let seen=false
   for(let i=0;i<trees.length;i+=3){const d=at.y-trees[i];if(d<=0)break;if((trees[i+1]-at.x)**2+(trees[i+2]-at.z)**2<d*d*1.7){seen=true;break}}
   b.meshes[1].visible=seen&&b.geometries[1].instanceCount>0
  }
  // Hybrid Mid (<=108m batched cards) + Far (>76m single-draw impostor atlas) split
  const farAtlas=made.farAtlas
  if(farAtlas&&farAtlas.ready()){
   const moved=(at.x-lastSplitX)**2+(at.z-lastSplitZ)**2>64
   if(!atlasActive||moved){
    atlasActive=true;lastSplitX=at.x;lastSplitZ=at.z
    const fP=farAtlas.place.array as Float32Array,fQ=farAtlas.shape.array as Float32Array,fD=farAtlas.dye.array as Float32Array,fS=farAtlas.speciesAttr.array as Float32Array
    let fn=0
    for(let bi=0;bi<made.batches.length;bi++){
     const b=made.batches[bi]
     b.uFarCut.value.set(FAR_IMPOSTOR_START,FAR_IMPOSTOR_END)
     const bP=b.place.array as Float32Array,bQ=b.shape.array as Float32Array,bD=b.dye.array as Float32Array,bS=b.slotAttr.array as Float32Array
     let mn=0
     for(let si=0;si<b.stands.length;si++){
      const s=b.stands[si],cnt=s.count,slot=s.batchSlot,aIdx=s.atlasIndex
      const P=s.place.array as Float32Array,Q=s.shape.array as Float32Array,D=s.dye.array as Float32Array
      for(let i=0;i<cnt;i++){
       const o4=4*i,o3=3*i,dx=P[o4]-at.x,dz=P[o4+2]-at.z,d2=dx*dx+dz*dz
       if(d2<MID_RADIUS_SQ){
        const m4=4*mn,m3=3*mn
        bP[m4]=P[o4];bP[m4+1]=P[o4+1];bP[m4+2]=P[o4+2];bP[m4+3]=P[o4+3]
        bQ[m4]=Q[o4];bQ[m4+1]=Q[o4+1];bQ[m4+2]=Q[o4+2];bQ[m4+3]=Q[o4+3]
        bD[m3]=D[o3];bD[m3+1]=D[o3+1];bD[m3+2]=D[o3+2]
        bS[mn++]=slot
       }
       if(d2>=FAR_RADIUS_SQ&&aIdx>=0){
        const fa4=4*fn,fa3=3*fn
        fP[fa4]=P[o4];fP[fa4+1]=P[o4+1];fP[fa4+2]=P[o4+2];fP[fa4+3]=P[o4+3]
        fQ[fa4]=Q[o4];fQ[fa4+1]=Q[o4+1];fQ[fa4+2]=Q[o4+2];fQ[fa4+3]=Q[o4+3]
        fD[fa3]=D[o3];fD[fa3+1]=D[o3+1];fD[fa3+2]=D[o3+2]
        fS[fn++]=aIdx
       }
      }
     }
     b.geometries[0].instanceCount=mn
     b.geometries[1].instanceCount=mn
     b.meshes[0].visible=mn>0
     b.place.clearUpdateRanges();b.shape.clearUpdateRanges();b.dye.clearUpdateRanges();b.slotAttr.clearUpdateRanges()
     if(mn){
      b.place.addUpdateRange(0,mn*4);b.shape.addUpdateRange(0,mn*4);b.dye.addUpdateRange(0,mn*3);b.slotAttr.addUpdateRange(0,mn)
      b.place.needsUpdate=true;b.shape.needsUpdate=true;b.dye.needsUpdate=true;b.slotAttr.needsUpdate=true
     }
    }
    farAtlas.setCount(fn)
    if(fn){
     farAtlas.place.clearUpdateRanges();farAtlas.place.addUpdateRange(0,fn*4);farAtlas.place.needsUpdate=true
     farAtlas.shape.clearUpdateRanges();farAtlas.shape.addUpdateRange(0,fn*4);farAtlas.shape.needsUpdate=true
     farAtlas.dye.clearUpdateRanges();farAtlas.dye.addUpdateRange(0,fn*3);farAtlas.dye.needsUpdate=true
     farAtlas.speciesAttr.clearUpdateRanges();farAtlas.speciesAttr.addUpdateRange(0,fn);farAtlas.speciesAttr.needsUpdate=true
    }
   }
  }
 }
 return made.wave
}
// Species that have a built form for the lens. Shrubs and palms keep their pictures.
export const built=/^(leaf|beech|maple|oak|cherry|spruce|blossom|stone|pine|fir|birch|poplar|olive|small|gum|giant|thicket|hazel|briar|azalea|cypress(?:[2-9]|1[0-2])|roman|monterey|abele|palm3)/
const petals=(name:string)=>name.startsWith('cherry')
const lit=(name:string)=>name.startsWith('spruce4')?'.80':name.startsWith('spruce')?'.44':petals(name)?'vec3(.98,.86,.90)':/^(stone|roman|fir|pine|spruce|cypress|monterey)/.test(name)?'.32':/^olive[23]/.test(name)?'.38':/^(giant[2-7]|palm3)/.test(name)?'1.15':/^(blossom|maple|beech|oak)/.test(name)?'1.25':'.85'
const known=new WeakMap<T.Object3D,((camera:T.Camera,limit:number,most:number)=>void)[]>()
export function closeTrees(root:T.Object3D,camera:T.Camera,limit:number,most:number){
 if(!known.has(root)){const l:((camera:T.Camera,limit:number,most:number)=>void)[]=[];root.traverse(o=>{if(typeof o.userData.close==='function')l.push(o.userData.close)});known.set(root,l)}
 const list=known.get(root)!
 for(let i=0;i<list.length;i++)list[i](camera,limit,most)
}
// The same trees for open country. The list is replaced as the rider travels.
export function travelling(sc:T.Scene,capacity:number,look:Look){
 const names=[...new Set([...Object.values(south).flat(),'leaf0','leaf1','leaf2'])]
 const made=plant(sc,new Map(names.map(n=>[n,capacity])),look,false)
 return {wave:made.wave,fill(plan:readonly Plant[]){
  const sets=cast(plan,0,true)
  for(const [name,s] of made.stands)stand(s,sets.get(name)??[],look)
  for(const b of made.batches)syncBatchAll(b)
 }}
}

const isLowShrub=(name:string)=>/^(bush|banana|treefern)/.test(name)

function createCrownUberMaterial(
 textures:[T.Texture,T.Texture][],
 speciesTex:T.DataTexture,
 breeze:T.IUniform<number>,
 uRoof:T.IUniform<number>,
 uFarCut:T.IUniform<T.Vector2>
){
 const t0=textures[0],t1=textures[1]??t0,t2=textures[2]??t0
 const uniforms={
  wood0:{value:t0[0]},wood1:{value:t1[0]},wood2:{value:t2[0]},
  sunlit0:{value:t0[1]},sunlit1:{value:t1[1]},sunlit2:{value:t2[1]},
  uSpeciesData:{value:speciesTex},
  uRoof,uFarCut,breeze,breath,grown,crisp,bole,canopy,sap,gaps,shut
 }
 const head=rocked+footing+`
  attribute vec4 place,shape;attribute vec3 tone;attribute float aSlot;
  uniform highp sampler2D uSpeciesData;uniform float breeze,uRoof;uniform vec2 uFarCut;
  varying vec4 seen;varying float swap,steep,veil,vFarOut;varying vec3 dye;varying vec3 across,above,ahead;varying vec2 stir;flat varying int vSlot;
  float away_=1.;
 `
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide})
 // Keep UMBRELLA defined (value 0) so air.ts `#ifdef UMBRELLA` Monaco mountain attenuation stays active for all trees.
 Object.assign(mat,{defines:{UMBRELLA:0}})
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms)
  shader.vertexShader=head+shader.vertexShader.replace('#include <beginnormal_vertex>',uberPlacing(false)+`
   vSlot=slot_;
   stir=vec2(gustAt(transformed.xz,breeze),shape.z);seen=vec4(uv0,uv1);swap=even;steep=uRoof>.5?high:1.-high;
   dye=tone*footing_(uRoof>.5?.8:position.y,shape.z);
   {float full_=floor(place.w/6.2831853+.0005);away_=max(1.,(full_-24.)/8.);veil=full_>31.?0.:full_/16.;}
   float dist_=distance(cameraPosition.xz,place.xz);
   float reach_=sp2.z;
   veil=max(veil,reach_>0.?1.-smoothstep(reach_*.76,reach_*.86,dist_):0.);
   vFarOut=uRoof>.5?1.:1.-smoothstep(uFarCut.x,uFarCut.y,dist_);
   if(vFarOut<.001)transformed=vec3(0.,-1e4,0.);
   across=(viewMatrix*vec4(x_,0.)).xyz;above=(viewMatrix*vec4(z_,0.)).xyz;
   ahead=(viewMatrix*vec4(uRoof>.5?vec3(0.,1.,0.):up_,0.)).xyz;
   vec3 objectNormal=normalize(up_*.45+vec3(0.,.8,0.)+x_*position.x*.8);
  `).replace('#include <begin_vertex>','').replace('#include <fog_vertex>',`#include <fog_vertex>
   #ifdef USE_FOG
    vFogDepth*=away_;
   #endif
   ${rounded}`)

  shader.fragmentShader=shader.fragmentShader.replace('#include <lights_lambert_pars_fragment>','#include <lights_lambert_pars_fragment>\n'+uberLobes)
   .replace('#include <map_fragment>',`
    vec4 sp0=texelFetch(uSpeciesData,ivec2(0,vSlot),0);
    vec4 sp1=texelFetch(uSpeciesData,ivec2(1,vSlot),0);
    vec4 sp2=texelFetch(uSpeciesData,ivec2(2,vSlot),0);
    vec4 sp3=texelFetch(uSpeciesData,ivec2(3,vSlot),0);
    vec4 sp4=texelFetch(uSpeciesData,ivec2(4,vSlot),0);
    vec4 sp5=texelFetch(uSpeciesData,ivec2(5,vSlot),0);
    vec4 sp6=texelFetch(uSpeciesData,ivec2(6,vSlot),0);
    vec4 sp7=texelFetch(uSpeciesData,ivec2(7,vSlot),0);
    vec4 sp8=texelFetch(uSpeciesData,ivec2(8,vSlot),0);
    vec4 sp9=texelFetch(uSpeciesData,ivec2(9,vSlot),0);
    vec4 sp10=texelFetch(uSpeciesData,ivec2(10,vSlot),0);
    vec4 sp11=texelFetch(uSpeciesData,ivec2(11,vSlot),0);
    int fl_=int(sp6.w+.5);
    bool isDense=(fl_&1)!=0,isGrove=(fl_&2)!=0,isTwoTone=(fl_&4)!=0,isGiant4b=(fl_&8)!=0,isBush0=(fl_&16)!=0;
    bool isUmbrella=(fl_&32)!=0,isPetals=(fl_&64)!=0,isBirch=(fl_&128)!=0,isRoman=(fl_&256)!=0,isTawny=(fl_&512)!=0;
    bool isCyp26=(fl_&1024)!=0,isCypSlim=(fl_&2048)!=0,isCypMid=(fl_&4096)!=0,isDomed=(fl_&8192)!=0;
    bool isDome=sp7.x>.5;
    uDense_=isDense?1.:0.;uThrough_=sp9.xyz;uGaps_=isDomed?shut:gaps;
    vec2 metres_=sp2.xy,pageXY=sp0.xy;

    // The boughs of the picture swing against each other as those of the built tree do (boughs in web/near-trees.ts), so that no tree is a card that tilts.
    vec4 seen_=seen;{vec2 c_=fract(seen.xy/pageXY),p_=vec2(c_.x-.5,1.-c_.y)*metres_,a_=vec2(dot(p_,vec2(.50,.73)),dot(p_,vec2(-.41,.66)))*1.25+fract(stir.y)*40.;
     vec2 w_=(sin(a_+breeze*vec2(1.15,1.53))+.45*sin(a_.yx*2.3-breeze*vec2(2.6,2.2)))*vec2(1.,.55)*(.022+.15*stir.x)*smoothstep(.12,.55,1.-c_.y)*(.45+.55*smoothstep(.5,5.,abs(p_.x)))*smoothstep(0.,.6,min(min(c_.x,1.-c_.x)*metres_.x,c_.y*metres_.y));
     seen_+=(w_/metres_*pageXY).xyxy;}
    vec2 wSize_=sizeWood_(vSlot),span=fwidth(seen_.xy)*wSize_;float level=max(0.,log2(max(span.x,span.y)));
    // Complementary dithered handoff to far impostor atlas over 76..92m (zero gap, zero double-draw).
    if(vFarOut<.999){
     float d_=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
     if(vFarOut<1.-d_)discard;
    }
    if(sp3.w>0.){
     vec2 c_=fract(seen.xy/pageXY);float x_=(c_.x-.5)/flame_(1.-c_.y,sp3.w);if(abs(x_)>.495)discard;seen_.xz+=(x_+.5-c_.x)*pageXY.x;
    }
    vec4 c0=sampleWood_(vSlot,vec2(seen_.x,1.-seen_.y)),c1=sampleWood_(vSlot,vec2(seen_.z,1.-seen_.w));
    // Smaller mip levels thin a crown. Restore its cover before the cut.
    float stays=1.,mixed=swap;
    if(steep<.999||veil>0.||swap>0.&&swap<1.){
     float n=turn_(fract(seen_.xy/pageXY),metres_,smoothstep(2.2,1.,max(span.x,span.y)*.5),sp4.x);
     // A trunk goes over in one piece, never in patches with the sky between them.
     n=mix(n,.5,step(.5,max(c0.a*barkOf_(c0.rgb,sp5,sp6.x),c1.a*barkOf_(c1.rgb,sp5,sp6.x))));
     mixed=clamp((swap*1.16-.08-n)/.16+.5,0.,1.);stays=stands(n,min(1.,steep*2.))*stands(1.-n,1.-veil);if(stays<=0.)discard;
    }
    // Up close a pixel of the picture covers several leaves. Give each its own edge and light.
    float close_=sp4.y>0.?smoothstep(sp4.y,sp4.z,max(span.x,span.y)):0.,leaf=1.;
    // Bark is one surface, never split into leaves.
    close_*=1.-barkOf_(mix(c0.rgb,c1.rgb,mixed),sp5,sp6.x);
    vec2 cut_=vec2(0.);
    if(close_>0.){
     vec2 g=seen_.xy*wSize_*sp4.w;vec4 a=leaves(g,sp4.x),b=leaves(g*1.31+17.3,sp4.x);
     // Front leaves, then the darker ones between them, then the gaps.
     float front=smoothstep(.40,.30,a.x),behind=smoothstep(.46,.34,b.x);
     leaf=mix(mix(.30,.52+.34*b.y,behind),.80+.42*a.y+.55*a.z,front);leaf=mix(1.,leaf,close_);cut_.x=close_*mix(mix(-.60,-.05,behind),.16,front);
    }
    // The copies of the picture hold how much of each pixel is leaf. That is the cover, no more and no less. Where there
    // is one sample for a pixel, thin crowns are helped a little before the cut.
    float solid=mix(c0.a,c1.a,mixed);
    solid=(solid+cut_.x*step(.02,solid))*mix(1.+sp6.y*level,1.,crisp)*mix(.3*(1.-crisp),1.,stays)*step(.001,stays);
    diffuseColor.a=rim(crisp>.5?smoothstep(.04,.96,solid):solid,sp6.z,rimOwn(seen_.xy*wSize_,level));if(diffuseColor.a<.03)discard;
    float t0=(1.-mixed)*(c0.a+1e-3),t1=mixed*(c1.a+1e-3),share=t1/(t0+t1);
    vec2 lu0a=vec2(seen_.x*.5,1.-seen_.y),lu1a=vec2(seen_.z*.5,1.-seen_.w);
    vec2 lu0b=vec2(seen_.x*.5+.5,1.-seen_.y),lu1b=vec2(seen_.z*.5+.5,1.-seen_.w);
    lit0=isDome?mix(lamp_(vSlot,lu0a),lamp_(vSlot,lu1a),share):mix(sampleSunlit_(vSlot,lu0a),sampleSunlit_(vSlot,lu1a),share);
    lit1=isDome?mix(lamp_(vSlot,lu0b),lamp_(vSlot,lu1b),share):mix(sampleSunlit_(vSlot,lu0b),sampleSunlit_(vSlot,lu1b),share);
    lit0=lit0*lit0*sp1.w+sp1.z;lit1=lit1*lit1*sp1.w+sp1.z;
    if(sp7.y<.99){
     lit0=pow(lit0,vec3(sp7.y))*sp7.z;lit1.xy=pow(lit1.xy,vec2(sp7.y))*sp7.z;
     if(sp7.w>0.){lit0=mix(lit0,vec3(.34,.34,.44),sp7.w);lit1.xy=mix(lit1.xy,vec2(.35),sp7.w);}
    }
    out_=normalize(vec3(lit0.x-lit0.y,.75*lit0.z+.02-.25*(lit0.x+lit0.y),lit1.x-lit1.y+.25));
    diffuseColor.rgb=mix(c0.rgb,c1.rgb,share);
    // A leaf in the sun beside a leaf in the shade is what the eye takes for a crown. The smaller copies and the packing
    // wash that out, so each is set off again against the bough it belongs to, down to the size of a pixel.
    float bark_=barkOf_(diffuseColor.rgb,sp5,sp6.x);
    {const vec3 y_=vec3(.3,.6,.1);
     vec3 w0_=isDome?bough_(vSlot,vec2(seen_.x,1.-seen_.y)):sampleWoodBias_(vSlot,vec2(seen_.x,1.-seen_.y),2.6).rgb;
     vec3 w1_=isDome?bough_(vSlot,vec2(seen_.z,1.-seen_.w)):sampleWoodBias_(vSlot,vec2(seen_.z,1.-seen_.w),2.6).rgb;
     float round_=dot(mix(w0_,w1_,share),y_);
     vec2 texel=seen_.xy*wSize_*.5;float grain=mix(rimOwn(texel,level),rimOwn(texel,level+1.),fract(level));
     diffuseColor.rgb*=mix(clamp(pow(dot(diffuseColor.rgb,y_)/max(round_,.004),sp8.x),sp8.y,sp8.z)*(sp8.w+sp9.w*grain),1.,bark_);}
    if(isDense){
     // The cushions of web/near-trees.ts, on the picture of the tree.
     vec2 u_=(mixed<.5?seen_.xy:seen_.zw)/pageXY;
     vec2 cScale_=isCypSlim?vec2(.42,.95):isCypMid?vec2(.55,.80):vec2(.80,.62);
     vec2 q_=vec2(fract(u_.x)-.5,1.-fract(u_.y))*metres_/cScale_+fract(stir.y)*31.;
     float p_=length(fwidth(q_));q_+=.3*sin(q_.yx*1.9);vec2 i_=floor(q_-.5);float near_=9.,up_=0.,own_=0.;
     for(int k=0;k<4;k++){vec2 c_=i_+vec2(k&1,k>>1),h_=fract(sin(vec2(dot(c_,vec2(127.1,311.7)),dot(c_,vec2(269.5,183.3))))*43758.5453),d_=q_-c_-.5-.7*(h_-.5);float r_=dot(d_,d_);if(r_<near_){near_=r_;up_=d_.y;own_=h_.x;}}
     float cLo_=isCyp26?.92:.78,cBase_=isCyp26?.66:.46,cAmp_=isCyp26?.42:.58;
     diffuseColor.rgb*=mix(1.,mix(cLo_,cBase_+cAmp_*smoothstep(.50,.08,near_)*(.72+.30*own_+.75*clamp(up_,-.4,.4)),1.-smoothstep(.35,1.1,p_)),1.-bark_);
     // As in web/near-trees.ts: the plumes of an old cypress are of one dusty olive.
     diffuseColor.rgb=mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(.3,.6,.1))*vec3(.96,1.12,.62),.62);
    }else if(isGrove){
     // A young stone pine by the sea is made of cushions a step wide and of brushes on them, each with the light on its top and the dark of the crown round its foot.
     vec2 u_=(mixed<.5?seen_.xy:seen_.zw)/pageXY;vec2 q_=vec2(fract(u_.x)-.5,1.-fract(u_.y))*metres_*vec2(.85,1.2)+fract(stir.y)*31.;
     float p_=min(max(length(fwidth(q_)),1e-4),.6),sum_=0.;
     for(int k=0;k<2;k++){float size_=k==0?1.6:.66;vec2 g_=q_/size_+.35*sin(q_.yx*2.1+float(k)*3.)+.09*sin(q_.yx*vec2(7.3,8.9)+float(k)*5.),i_=floor(g_);float near_=9.,own_=0.;vec2 at_=vec2(0.);
      for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c_=i_+vec2(i,j),h_=fract(sin(vec2(dot(c_,vec2(127.1,311.7)),dot(c_,vec2(269.5,183.3)))+float(k)*9.)*43758.5453),d_=g_-c_-.5-.8*(h_-.5);float r_=dot(d_,d_);if(r_<near_){near_=r_;at_=d_;own_=h_.x;}}
      sum_+=(k==0?.70:.40)*(smoothstep(.62,.04,near_)*(.62+.36*own_+.85*clamp(at_.y+.08,-.45,.45))-.60)*(1.-smoothstep(size_*.30,size_*.9,p_));}
     diffuseColor.rgb*=mix(clamp(1.+1.6*sum_,.18,1.65),1.,bark_);
    }
    // Grey bark has almost as much blue as green, a leaf never has. Bark takes no dye, and it looks out sideways,
    // over the ground and into the wood, so that it counts less of the sky than a leaf in its place.
    float stem_=isDense?0.:isTwoTone?(1.-smoothstep(1.9,2.8,diffuseColor.g/max(diffuseColor.b,.002))):max(bark_,smoothstep(isTawny?1.22:1.02,isTawny?1.38:1.16,diffuseColor.r/max(diffuseColor.g,.002)));
    wood_=stem_;
    vec3 dyeMix=isTwoTone||isGiant4b?mix(dye,vec3(dot(dye,vec3(.3,.6,.1))),stem_):isDome?mix(dye,vec3(1.),stem_):dye;
    diffuseColor.rgb*=dyeMix*leaf*mix(.94+.11*stir.x/max(breath.z,.05),1.,stem_);
    diffuseColor.rgb=diffuseColor.rgb*mix(sap,vec3(1.),stem_)*mix(1.,bole,stem_)+canopy.w*leaf*(1.-stem_);
    diffuseColor.rgb*=mix(sp10.xyz,sp11.xyz,stem_);
    if(isBush0){float hi=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),lo=min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));diffuseColor.rgb*=mix(vec3(1.),vec3(.50,.30,.26),smoothstep(.66,.34,(hi-lo)/max(hi,.001)));}
    if(isUmbrella){float barkU=smoothstep(.98,1.14,diffuseColor.r/max(diffuseColor.g,.002));diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,.62)*mix(vec3(.80,.82,.80),vec3(2.1,1.85,1.7),barkU);}
   `)
   .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
   .replace('#include <aomap_fragment>',`
    int flA_=int(texelFetch(uSpeciesData,ivec2(6,vSlot),0).w+.5);
    if((flA_&64)!=0){
     reflectedLight.indirectDiffuse*=(min(1.,lit1.z*1.05)+.18)*vec3(1.17,.95,.87);
    }else{
     bool isBirchA=(flA_&128)!=0;
     vec3 stemSky=isBirchA?vec3(1.08,1.03,.90):mix(vec3(1.08,1.06,.88),vec3(1.),smoothstep(.10,.85,lit1.z*.35));
     reflectedLight.indirectDiffuse*=canopy.y*min(1.,lit1.z*1.15+.03)*pow(lit1.z*2.9+.03,uGaps_.y-1.)*mix(mix(vec3(1.26,1.05,.60),vec3(1.),smoothstep(.10,.85,lit1.z)),stemSky,wood_);
     if(uDense_>.5){reflectedLight.indirectDiffuse*=vec3(1.10,1.09,.80)*mix(1.10,.62,smoothstep(.30,.90,lit1.z));}
    }
   `)
   .replace('#include <opaque_fragment>',`
    #if NUM_DIR_LIGHTS > 0
    {vec4 sp10_=texelFetch(uSpeciesData,ivec2(10,vSlot),0);
     if(sp10_.w>0.){
      vec4 sp11_=texelFetch(uSpeciesData,ivec2(11,vSlot),0);
      bool isRom_=(int(texelFetch(uSpeciesData,ivec2(6,vSlot),0).w+.5)&256)!=0;
      const vec3 y_=vec3(.2126,.7152,.0722);
      float l_=clamp(dot(outgoingLight,y_)/(.118*max(dot(directionalLights[0].color,y_),1e-3)),.002,1.1);
      outgoingLight*=mix(sp10_.w*pow(l_,sp11_.w)*smoothstep(0.,isRom_?.03:.06,l_),1.,wood_);
     }}
    #endif
    #include <opaque_fragment>
   `)
 }
 mat.customProgramCacheKey=()=>'crownUber'
 return mat
}

function createCrownShadowUberMaterial(textures:[T.Texture,T.Texture][],speciesTex:T.DataTexture,breeze:T.IUniform<number>){
 const t0=textures[0],t1=textures[1]??t0,t2=textures[2]??t0
 const cast=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
 cast.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{
   wood0:{value:t0[0]},wood1:{value:t1[0]},wood2:{value:t2[0]},
   uSpeciesData:{value:speciesTex},breeze,breath,grown
  })
  shader.vertexShader=rocked+'attribute vec4 place,shape;attribute float aSlot;uniform highp sampler2D uSpeciesData;uniform float breeze;varying vec4 seen;flat varying int vSlot;\n'+shader.vertexShader.replace('#include <begin_vertex>',uberPlacing(true)+'seen=vec4(uv0,uv1);')
  shader.fragmentShader=`
   uniform sampler2D wood0,wood1,wood2;uniform highp sampler2D uSpeciesData;
   varying vec4 seen;flat varying int vSlot;
   ${flame}
   vec4 sampleWoodS_(int s,vec2 u){if(s==0)return texture2D(wood0,u);if(s==1)return texture2D(wood1,u);return texture2D(wood2,u);}
  `+shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 q_=seen.xy;
   vec4 sp3_=texelFetch(uSpeciesData,ivec2(3,vSlot),0);
   if(sp3_.w>0.){
    vec2 pxy_=texelFetch(uSpeciesData,ivec2(0,vSlot),0).xy;
    vec2 c_=fract(seen.xy/pxy_);float x_=(c_.x-.5)/flame_(1.-c_.y,sp3_.w);if(abs(x_)>.495)discard;q_.x+=(x_+.5-c_.x)*pxy_.x;
   }
   if(sampleWoodS_(vSlot,vec2(q_.x,1.-q_.y)).a<.5)discard;
  `)
 }
 cast.customProgramCacheKey=()=>'crownShadowUber'
 return cast
}

function plant(sc:T.Scene,counts:Map<string,number>,look:Look,shade:boolean){
 const breeze={value:0},group=new T.Group(),stands=new Map<string,Stand>(),batches:Batch[]=[];group.name=look.name;sc.add(group);first(group)

 // Collect valid species and separate low shrubs (for nightfall.ts name matching) from trees.
 type SpecItem={name:string,n:number,e:Entry,maps:[T.Texture,T.Texture],hullW0:number}
 const treeSpecs:SpecItem[]=[],shrubSpecs:SpecItem[]=[]
 let totalTrees=0
 for(const [name,n] of counts){
  const e=book?.[name]??book?.[plain(name)],maps=ready.get(name)??ready.get(plain(name))
  if(!e||!maps)continue
  if(n)maps.forEach(need)
  const hullW0=hullForSpecies([name])[0]
  const item:SpecItem={name,n,e,maps,hullW0}
  if(isLowShrub(name))shrubSpecs.push(item);else treeSpecs.push(item)
  totalTrees+=n
 }
 // Sort tree species by base trunk hull width so narrow-trunk species batch together with tight hulls.
 treeSpecs.sort((a,b)=>a.hullW0-b.hullW0)

 // Optional single-draw far (>76m) impostor atlas when venue has >= 4 species and >= 100 trees.
 const allForAtlas:ImpostorSpecies[]=[]
 const useFarAtlas=shade&&treeSpecs.length+shrubSpecs.length>=4&&totalTrees>=100
 const atlasTable=useFarAtlas?createSpeciesTable(treeSpecs.length+shrubSpecs.length):undefined

 const buildGroups=(items:SpecItem[],isShrubGroup:boolean)=>{
  for(let start=0;start<items.length;start+=BATCH_SIZE){
   const chunk=items.slice(start,start+BATCH_SIZE)
   const capacity=chunk.reduce((sum,it)=>sum+it.n,0)
   const names=chunk.map(it=>it.name)
   const hull=hullForSpecies(names)
   const {data:speciesData,tex:speciesTex}=createSpeciesTable(chunk.length)
   const uFarCut:T.IUniform<T.Vector2>={value:new T.Vector2(1e9,1e9)}

   const place=new T.InstancedBufferAttribute(new Float32Array(4*capacity),4)
   const shape=new T.InstancedBufferAttribute(new Float32Array(4*capacity),4)
   const dye=new T.InstancedBufferAttribute(new Float32Array(3*capacity),3)
   const slotAttr=new T.InstancedBufferAttribute(new Float32Array(capacity),1)
   if(!shade||useFarAtlas)for(const a of [place,shape,dye,slotAttr])a.setUsage(T.DynamicDrawUsage)

   const batchIndex=batches.length
   const batch:Batch={names,stands:[],capacity,place,shape,dye,slotAttr,geometries:[],meshes:[],speciesData,speciesTex,uFarCut}

   for(let slot=0;slot<chunk.length;slot++){
    const it=chunk[slot]
    let reachVal=0
    const reachOffset=slot*SPECIES_ROWS*4+10
    const reachUniform:T.IUniform<number>={
     get value(){return reachVal},
     set value(v:number){
      if(v!==reachVal){reachVal=v;speciesData[reachOffset]=v;speciesTex.needsUpdate=true}
     }
    }
    writeSpeciesRow(speciesData,slot,it.name,it.e,0)
    let atlasIndex=-1
    if(useFarAtlas&&atlasTable){
     atlasIndex=allForAtlas.length
     allForAtlas.push({name:it.name,e:it.e,wood:it.maps[0],sunlit:it.maps[1]})
     writeSpeciesRow(atlasTable.data,atlasIndex,it.name,it.e,0)
    }
    const sPlace=new T.InstancedBufferAttribute(new Float32Array(4*it.n),4)
    const sShape=new T.InstancedBufferAttribute(new Float32Array(4*it.n),4)
    const sDye=new T.InstancedBufferAttribute(new Float32Array(3*it.n),3)
    const st:Stand={name:it.name,place:sPlace,shape:sShape,dye:sDye,count:it.n,e:it.e,reach:reachUniform,batchIndex,batchSlot:slot,atlasIndex}
    stands.set(it.name,st);batch.stands.push(st)
   }
   speciesTex.needsUpdate=true

   const texPairs=chunk.map(it=>it.maps)
   const castMat=shade?createCrownShadowUberMaterial(texPairs,speciesTex,breeze):undefined
   for(const roof of [false,true]){
    const g=buildCrownHullGeometry(hull,roof,!shade)
    g.setAttribute('place',place);g.setAttribute('shape',shape);g.setAttribute('tone',dye);g.setAttribute('aSlot',slotAttr)
    g.instanceCount=capacity;batch.geometries.push(g)
    const uRoof={value:roof?1:0}
    const mat=createCrownUberMaterial(texPairs,speciesTex,breeze,uRoof,uFarCut)
    if(!roof)mat.addEventListener('dispose',()=>speciesTex.dispose())
    const m=new T.Mesh(g,mat);dissolve(m,mat)
    const tag=isShrubGroup?'bush-batch'+batchIndex:names.length===1?names[0]:'batch'+batchIndex
    m.name=look.name+' · '+tag+(roof?' from above':'')
    m.frustumCulled=false;m.userData.trees=capacity;m.userData.species=names.join(',')
    batch.meshes.push(m);onlyWhere(m,batch,g)
    if(!roof&&shade&&castMat){m.castShadow=true;m.customDepthMaterial=castMat}
    group.add(m)
   }
   batches.push(batch)
  }
 }

 buildGroups(treeSpecs,false)
 buildGroups(shrubSpecs,true)

 let farAtlas:FarImpostorAtlas|undefined
 if(useFarAtlas&&atlasTable&&allForAtlas.length){
  atlasTable.tex.needsUpdate=true
  farAtlas=createFarImpostorAtlas(group,look.name,allForAtlas,totalTrees,breeze,atlasTable.tex)
  farAtlas.mesh.material instanceof T.Material&&farAtlas.mesh.material.addEventListener('dispose',()=>atlasTable.tex.dispose())
 }

 return {stands,batches,farAtlas,group,breeze,wave:(tick:number)=>{breeze.value=tick/120}}
}

