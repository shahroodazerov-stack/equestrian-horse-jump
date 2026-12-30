// Trees and shrubs. Each is a card showing a real tree from the nearest of
// six sides (eight for the grown species), or from above for the high cameras. Baked light from every
// direction lets the sun rake, back-light and shade the crown as it would
// the living one. The pictures are made in tools/assets/plants/trees.py and grow.py.
import {bole,brushed,canopy,sap,gaps,shut,dense,domed,needled,filtered,nearTrees,rocked,footing,flame,flaming,point} from './near-trees'
import {breath,grown,grownBy} from './nature/wind'
import {crisp,dissolve,edges,first} from './nature/edges'
import * as T from 'three'
import {engine} from './engine/engine'
import {rowsInSight} from './engine/stage'
import type {Plant,Species} from './groves'
import {stops} from '../content/circuit'
import {need,picture} from './view/textures'

type Entry={size:number[],cell:number[],roof:number,metres:number[],base:number,span:number,top:number,mean:number[],sides?:number,art?:string}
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
const spread=(name:string)=>/^cypress/.test(name)?'.9':/^(stone|roman|grove|pine|fir|spruce|monterey)/.test(name)?'2.4':''
const lobes=edges+`
 // How much of a pixel is wood. No light goes through a stem: with that of a leaf the white bark of a birch was golden against the sun.
 float wood_=0.;
 uniform vec4 canopy;uniform vec3 sap;uniform vec2 gaps;uniform float bole;uniform sampler2D wood,sunlit;uniform vec4 page,page2;uniform vec2 metres;uniform vec4 breath;uniform float breeze;varying vec2 stir;varying vec4 seen;varying float swap,steep,veil;varying vec3 dye;varying vec3 across,above,ahead;
 // The nearest of many scattered leaves: distance from its middle, its own number and the light across it.
 vec4 leaves(vec2 g){vec2 i=floor(g);vec4 r=vec4(9.,0.,0.,0.);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=i+vec2(x,y),h=fract(sin(vec2(dot(o,vec2(127.1,311.7)),dot(o,vec2(269.5,183.3))))*43758.5453),d=o+h-g;
   #ifdef NEEDLES
   // Tufts of needles are strokes that point up and out, never lobes. NEEDLES is how far they spread.
   float a=1.5708+NEEDLES*(fract(h.x*7.3+h.y*3.1)-.5);vec2 e=vec2((d.x*cos(a)+d.y*sin(a))*.62,(d.y*cos(a)-d.x*sin(a))*2.5);float k=dot(e,e);
   #else
   float a=6.2832*fract(h.x*7.3+h.y*3.1);vec2 e=vec2(d.x*cos(a)+d.y*sin(a),(d.y*cos(a)-d.x*sin(a))*1.7);float k=dot(e,e)+1.5*abs(e.x*e.y)+.35*e.x*e.x;
   #endif
   if(k<r.x)r=vec4(k,fract(h.x*17.3+h.y*9.1),.5*e.x-.25*abs(e.y),a);}
  return r;}
 // One tree changes into another leaf by leaf, inside clumps the size of a bough. Both
 // are fixed in the picture itself, so nothing lies on the screen and nothing crawls.
 float lump(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(0.,1.,57.,58.)+dot(i,vec2(1.,57.)))*43758.5453);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
 float turn_(vec2 q,vec2 metres,float fine){vec2 p=q*metres;float n=smoothstep(.12,.88,lump(p*.9+7.)*.62+lump(p*2.3+31.)*.38);return mix(n,leaves(p*6.5).y,.45*fine);}
 // How much of the picture stands: all of it at one, none at zero, soft for the width of a leaf's edge.
 float stands(float n,float k){return smoothstep(0.,.07,k*1.07-n);}
 vec3 lit0,lit1,out_;
 void RE_Crown(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in LambertMaterial material,inout ReflectedLight reflectedLight){
  vec3 l=directLight.direction,d=vec3(dot(l,across),dot(l,above),dot(l,ahead)),w=d*d;
  float front=w.x*(d.x>0.?lit0.x:lit0.y)+w.y*max(0.,sign(d.y))*lit0.z+w.z*(d.z>0.?lit1.x:0.),back=w.z*(d.z>0.?0.:lit1.y);
  #ifdef DENSE
  front=mix(front,.34,.30);
  #endif
  // Where more light comes in from one side, there the bough looks out. That is its normal.
  front*=.62+.92*smoothstep(-.35,.85,dot(d,out_));front*=pow(2.*front+1e-4,gaps.x-1.);
  // Leaves held against the sun glow yellow-green.
  reflectedLight.directDiffuse+=directLight.color*(front*canopy.x+back*canopy.z*THROUGH*(1.-wood_))*1.12*BRDF_Lambert(material.diffuseColor);
 }
 #undef RE_Direct
 #define RE_Direct RE_Crown
`
// Two flat pictures side by side cut through each other along one upright line, and that line walks as you ride. So a crown has a body for the depth
// test alone: its middle stands out, its rim lies back, every bough a little otherwise, bough by bough and not in one straight line. Nothing of it moves on the screen.
const rounded=`
 {float knot_=fract(sin(dot(position.xy+place.xz*.37,vec2(127.1,311.7)))*43758.5453),r_=min(shape.y*.10,1.2),far_=max(length(mvPosition.xyz),6.);
 float body_=smoothstep(.05,.35,position.y)*r_*(.55-2.6*position.x*position.x+1.7*(knot_-.5));
 vec4 deep_=projectionMatrix*vec4(mvPosition.xyz*(1.-body_/far_),1.);gl_Position.z=deep_.z/deep_.w*gl_Position.w;}`
const placing=(roof:boolean,depth:boolean,sides:number)=>{const wide=sides>6?4:3,cell=(i:string)=>`vec2(mod(${i},${wide}.),floor(${i}/${wide}.))`;return `
 vec3 eye=${depth?'vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2])':'cameraPosition-(place.xyz+vec3(0.,shape.x*.5,0.))'};
 eye=normalize(eye);
 float high=${depth?'0.':'smoothstep(.62,.80,eye.y)'};
 vec3 flat_=normalize(vec3(eye.x,1e-4,eye.z)*vec3(1.,0.,1.));
 float turn_=mod((atan(flat_.x,flat_.z)-yawOf(place.w))/${(2*Math.PI/sides).toFixed(8)}+${2*sides}.,${sides}.),i0=floor(turn_),i1=mod(i0+1.,${sides}.);
 float even=smoothstep(.36,.64,turn_-i0);
 vec2 cell=page.xy;
 ${roof?`
 float cy=cos(yawOf(place.w)),sy=sin(yawOf(place.w));
 vec3 x_=vec3(cy,0.,-sy),z_=vec3(-sy,0.,-cy),up_=vec3(0.,1.,0.);
 float on=step(.001,high);
 vec3 transformed=place.xyz+vec3(0.,shape.x*.62,0.)+(x_*position.x+z_*(position.y-.5))*shape.w*on;
 vec2 uv0=vec2(position.x+.5,1.-position.y)*page.zw+vec2(0.,${Math.ceil(sides/wide)}.*cell.y),uv1=uv0;even=0.;`:`
 vec3 x_=normalize(cross(vec3(0.,1.,0.),flat_)),z_=vec3(0.,1.,0.),up_=flat_;
 float gust_=gustAt(place.xz,breeze),bend=rocking(position.y,shape,breeze,gust_);
 vec3 transformed=place.xyz+leaning(position.y,shape,breeze,gust_)+blown(position.y,shape,place.xz)+leant(x_*(position.x*shape.y+bend)+vec3(0.,(position.y-page2.x)*page2.y*shape.x,0.),place.w,shape.x);
 // The last rows of a picture stay out, for the foot of the stem in the picture above it would show there as a dash in the sky. Two and a half
 // points of the screen are enough: a whole fiftieth cut the crowns near by off flat.
 float rest_=1.-clamp(length(place.xyz-cameraPosition)/(210.*max(.2,abs(projectionMatrix[1][1]))*max(1.,shape.x)),.003,.02);
 vec2 uv0=(${cell('i0')}+vec2(position.x+.5,1.-rest_*position.y))*cell,uv1=(${cell('i1')}+vec2(position.x+.5,1.-rest_*position.y))*cell;`}
`}
export type Look={/* See point in near-trees.ts. */point?:number,tint?:(p:Plant)=>T.Color,name:string,strand?:number,crowd?:(p:Plant)=>number}  // strand: where the sea begins, for trees that its wind has bent
// A specimen with a picture of its own is as it was painted, except these.
const worn:Record<string,[number,number,number]>={'poplar0+':[.48,.50,.43],'poplar5+':[.58,.61,.56],'poplar6+':[.55,.58,.53],'poplar1+':[.52,.54,.47],'poplar2+':[.50,.52,.44],'lime0+':[1.42,1.46,.94],'lime1+':[1.56,1.52,.94],'poplar3+':[.70,.74,.64],'poplar4+':[.76,.79,.66],'birch1+':[.92,1,1.03],'birch2+':[.92,1,1.03]}
// Garden shrubs were scanned in a wet spring. Bring them to high summer.
export const season:Record<string,[number,number,number]>={'olive0!':[1.02,1.08,2.2],'olive1!':[.96,1.02,2.05],'blossom0!':[.105,.098,.22],'blossom1!':[.118,.106,.24],grove0:[.80,.72,.98],grove1:[.75,.70,.96],grove2:[.82,.73,.94],monterey0:[.62,.60,.40],monterey1:[.58,.58,.40],monterey2:[.62,.60,.40],cypress4:[1.06,1.08,1.04],cypress5:[1.06,1.08,1.04],cypress12:[1.06,1.08,1.04],cypress6:[1.06,1.08,1.04],roman0:[.63,.80,.82],roman1:[.63,.80,.82],roman2:[.63,.80,.82],roman3:[.63,.80,.82],roman4:[.63,.80,.82],roman5:[.63,.80,.82],gum2:[.88,1.03,.90],gum3:[.88,1.03,.90],gum4:[.88,1.03,.90],cypress2:[.98,1.11,1.02],cypress3:[.98,1.11,1.02],cypress7:[1.08,1.19,1.04],birch0:[.80,.72,1.02],bush0:[.70,.56,.74],bush1:[.74,.76,.72],banana0:[.77,.72,.58],banana1:[.62,.72,.60],treefern0:[.80,.84,.72],'beech0+':[.23,.52,.85],'beech1+':[.36,.80,1],'spruce0!':[1.75,1.95,.95],'spruce4!':[1.18,1.10,.92],'spruce1!':[1.02,1.0,.80],bamboo0:[.44,.53,.60],giant2:[.80,.98,.66],giant3:[.80,.98,.66],'giant3!':[1.30,1.14,.62],giant4:[.80,.98,.70],'giant4!':[1.22,1.22,.70],'stone2!':[.56,.70,.66],'stone3!':[.60,.73,.68],olive2:[.94,1.0,.80],olive3:[.95,1.0,.82],'maple1!':[.80,.40,.92],'oak0!':[.62,.44,.90],'oak0+':[.29,.53,.80],'maple0+':[.29,1.05,1.2],'birch0!':[2.5,1.5,.42],'poplar0+':[.50,.58,.40],'poplar1+':[.54,.63,.43],'poplar2+':[.53,.62,.43]}
// Plants that never grow into trees, in metres.
const tallest:Record<string,number>={hazel0:4.4,hazel1:2.6,briar0:1.7,'briar0+':1.7,banana0:5.6,banana1:6.4,treefern0:5.2,azalea0:2.1,azalea1:3.0}
type Stand={name:string,place:T.InstancedBufferAttribute,shape:T.InstancedBufferAttribute,dye:T.InstancedBufferAttribute,geometries:T.InstancedBufferGeometry[],meshes:T.Mesh[],e:Entry,reach?:T.IUniform<number>}
const cast=(plan:readonly Plant[],site:number|string,field:boolean)=>{
 const sets=new Map<string,Plant[]>()
 plan.forEach((p,i)=>{const n=specimen(p,i,site,field);if(!sets.has(n))sets.set(n,[]);sets.get(n)!.push(p)})
 return sets
}
// Stand a list of trees in the instances of one specimen. The turn also
// carries how far a tree has faded into the haze, in whole revolutions.
function stand(s:Stand,trees:readonly Plant[],look:Look){
 const c=new T.Color(),{e,place,shape,dye}=s,P=place.array as Float32Array,Q=shape.array as Float32Array,D=dye.array as Float32Array,n=Math.min(trees.length,place.count),warm=book?.[s.name]===e&&s.name!==plain(s.name)?worn[s.name]??[1,1,1]:season[s.name]??[1,1,1]
 for(let i=0;i<n;i++){
  const p=trees[i],cap=p.grown?0:tallest[s.name],h=cap&&p.h>cap?cap*(.72+.28*Math.abs(Math.sin(p.yaw*7))):p.h,k=h/e.top,ratio=/^(hazel|briar|azalea)/.test(s.name)?2*p.w/p.h:2*p.w*h/p.h/(e.metres[0]*k),width=e.metres[0]*k*Math.min(p.kind==='scrub'?1.8:1.42,Math.max(.72,.42+.58*ratio))
  const yaw=(p.yaw%6.283+6.283)%6.283;P.set([p.x,p.y,p.z,p.lean?Math.min(6.26,Math.max(.02,yaw))-6.2831853*p.lean:yaw+6.2831853*(p.away?32+Math.round(8*Math.min(5,Math.max(1,p.away))-8):Math.round(16*(p.fade??0)))],4*i);Q.set([h,width,yaw/6.2831853+Math.round(8*(look.crowd?.(p)??0)),e.span*k*width/(e.metres[0]*k)],4*i)
  c.setScalar(Math.min(1.2,.72+.33*p.tint));if(look.tint)c.multiply(look.tint(p));if(p.dye){c.r*=p.dye[0];c.g*=p.dye[1];c.b*=p.dye[2]};D.set([c.r*warm[0],c.g*warm[1],c.b*warm[2]],3*i)
 }
 for(const g of s.geometries)g.instanceCount=n
 for(const m of s.meshes)m.visible=n>0
 for(const a of [place,shape,dye]){a.clearUpdateRanges();if(n)a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true}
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
 cone.planes.forEach(({normal:q,constant},j)=>{planes[4*j]=q.x;planes[4*j+1]=q.y;planes[4*j+2]=q.z;planes[4*j+3]=constant})
 const stands=(k:number)=>{const x=balls[4*k],y=balls[4*k+1],z=balls[4*k+2],r=-balls[4*k+3];for(let j=0;j<24;j+=4)if(planes[j]*x+planes[j+1]*y+planes[j+2]*z+planes[j+3]<r)return false;return true}
 const from=last.get(camera)??0;if(from<n&&stands(from))return true
 // Often none is there, and then all have to be asked.
 if(e&&n>40&&rowsInSight(e,balls,n,0,planes,flat,0)>=0)return false
 for(let k=0;k<n;k++)if(stands(k)){last.set(camera,k);return true}
 return false
}
// All trees of a species are one draw. Where none of them is in sight, or near enough to throw a shadow, there is none.
function onlyWhere(m:T.Mesh,{place,shape}:Stand,g:T.InstancedBufferGeometry){
 let all=0
 const ask=(camera:T.Camera)=>{all=g.instanceCount;if(all&&!anySeen(camera,place,shape,all))g.instanceCount=0},back=()=>{g.instanceCount=all},before=m.onBeforeRender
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
 const close=nearTrees(made.group,[...made.stands.values()].filter(s=>built.test(s.name)).map(s=>({name:s.name.replace('!',''),place:s.place,shape:s.shape,dye:s.dye,metres:s.e.metres[0],top:s.e.top,reach:s.reach!,through:lit(s.name)})),made.breeze)
 // The crowns seen from above are for the high cameras. From the saddle no tree needs one, so they are not drawn.
 const tops=[...made.stands.values()].map(s=>({s,at:Float64Array.from([...sets.get(s.name)!].sort((p,q)=>p.y+p.h*.5-q.y-q.h*.5).flatMap(p=>[p.y+p.h*.5,p.x,p.z]))}))
 made.group.userData.close=(camera:T.Camera,limit:number,most:number)=>{
  close(camera,limit,most);const at=camera.position
  // The lowest first. Behind the first that is as high as the lens none can be below it.
  for(const {s,at:trees} of tops){
   let seen=false;for(let i=0;i<trees.length;i+=3){const d=at.y-trees[i];if(d<=0)break;if((trees[i+1]-at.x)**2+(trees[i+2]-at.z)**2<d*d*1.7){seen=true;break}}
   s.meshes[1].visible=seen
  }
 }
 return made.wave
}
// Species that have a built form for the lens. Shrubs and palms keep their pictures.
export const built=/^(leaf|beech|maple|oak|cherry|spruce|blossom|stone|pine|fir|birch|poplar|olive|small|gum|giant|thicket|hazel|briar|azalea|cypress(?:[2-9]|1[0-2])|roman|monterey|abele|palm3)/
// Broad trees in every dress: a leaf has two or three times as much green as blue, bark has not, so it keeps its own
// colour. A dye that makes orange leaves green made their stems violet.
const twoTone=(name:string)=>/^(maple|oak|beech|birch|poplar)/.test(name)
const petals=(name:string)=>name.startsWith('cherry')
const lit=(name:string)=>name.startsWith('spruce4')?'.80':name.startsWith('spruce')?'.44':petals(name)?'vec3(.98,.86,.90)':/^(stone|roman|fir|pine|spruce|cypress|monterey)/.test(name)?'.32':/^olive[23]/.test(name)?'.38':/^(giant[2-7]|palm3)/.test(name)?'1.15':/^(blossom|maple|beech|oak)/.test(name)?'1.25':'.85'
// Bark is brown and dark, or pale and almost without colour as on a palm or a birch. A bright leaf in autumn has colour, and
// where petals are white there is no telling.
// The needles of an umbrella pine are themselves a little redder than green, its bark half as red again: what divides leaf and wood elsewhere
// would take the shaded half of such a crown for wood and paint it in brown squares.
// The leaves of gums and olives are almost as grey as their bark, there only the red tells them apart.
const tawny=(name:string)=>/^pine0/.test(name),silvery=(name:string)=>/^(gum|olive[23])/.test(name),redness=(name:string)=>tawny(name)?'1.22,1.38':silvery(name)?'.98,1.05':'.96,1.06'
const barked=(name:string)=>`float barkOf(vec3 b){float hi=max(b.r,max(b.g,b.b)),lo=min(b.r,min(b.g,b.b));return max(smoothstep(${redness(name)},b.r/max(b.g,.002))*(1.-smoothstep(.17,.23,b.r)),${petals(name)||name.startsWith('blossom')?'0.':silvery(name)?'smoothstep(.24,.18,(hi-lo)/max(hi,.001))':'smoothstep(.44,.32,(hi-lo)/max(hi,.001))'});}\n`
const known=new WeakMap<T.Object3D,((camera:T.Camera,limit:number,most:number)=>void)[]>()
export function closeTrees(root:T.Object3D,camera:T.Camera,limit:number,most:number){
 if(!known.has(root)){const l:((camera:T.Camera,limit:number,most:number)=>void)[]=[];root.traverse(o=>{if(typeof o.userData.close==='function')l.push(o.userData.close)});known.set(root,l)}
 for(const f of known.get(root)!)f(camera,limit,most)
}
// The same trees for open country. The list is replaced as the rider travels.
export function travelling(sc:T.Scene,capacity:number,look:Look){
 const names=[...new Set([...Object.values(south).flat(),'leaf0','leaf1','leaf2'])]
 const made=plant(sc,new Map(names.map(n=>[n,capacity])),look,false)
 return {wave:made.wave,fill(plan:readonly Plant[]){const sets=cast(plan,0,true);for(const [name,s] of made.stands)stand(s,sets.get(name)??[],look)}}
}
function plant(sc:T.Scene,counts:Map<string,number>,look:Look,shade:boolean){
 const breeze={value:0},group=new T.Group(),stands=new Map<string,Stand>();group.name=look.name;sc.add(group);first(group)
 for(const [name,n] of counts){
  const e=book?.[name]??book?.[plain(name)],maps=ready.get(name)??ready.get(plain(name))
  if(!e||!maps)continue
  if(n)maps.forEach(need)
  const [wood,sunlit]=maps,sides=e.sides??6
  const place=new T.InstancedBufferAttribute(new Float32Array(4*n),4),shape=new T.InstancedBufferAttribute(new Float32Array(4*n),4),dye=new T.InstancedBufferAttribute(new Float32Array(3*n),3)
  if(!shade)for(const a of [place,shape,dye])a.setUsage(T.DynamicDrawUsage)
  const s:Stand={name,place,shape,dye,geometries:[],meshes:[],e};stands.set(name,s)
  const page=new T.Vector4(e.cell[0]/e.size[0],e.cell[1]/e.size[1],e.roof/e.size[0],e.roof/e.size[1])
  const uniforms={wood:{value:wood},sunlit:{value:sunlit},page:{value:page},// Shrubs are drawn denser than they grow. Let some light back in.
   page2:{value:new T.Vector4(e.base/e.metres[1],e.metres[1]/e.top,name.startsWith('bush')?.10:.02,name.startsWith('bush')?1.9:1.18)},breeze,breath,grown,crisp,bole,canopy,sap,gaps:domed(name)?shut:gaps,reach:{value:0},metres:{value:new T.Vector2(...e.metres)}}
  s.reach=uniforms.reach
  for(const roof of [false,true]){
   const g=new T.InstancedBufferGeometry()
   const n_=roof||!shade?1:4,at:number[]=[],up:number[]=[],faces:number[]=[]
   for(let y=0;y<=n_;y++)for(let x=0;x<=n_;x++){at.push(x/n_-.5,y/n_,0);up.push(0,1,0);if(x<n_&&y<n_){const q=y*(n_+1)+x;faces.push(q,q+1,q+n_+1,q+1,q+n_+2,q+n_+1)}}
   g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('normal',new T.Float32BufferAttribute(up,3));g.setIndex(faces)
   g.setAttribute('place',place);g.setAttribute('shape',shape);g.setAttribute('tone',dye);g.instanceCount=n;s.geometries.push(g)
   const head=rocked+footing+'attribute vec4 place,shape;attribute vec3 tone;uniform vec4 page,page2;uniform float breeze;varying vec4 seen;varying float swap,steep,veil;varying vec3 dye;varying vec3 across,above,ahead;varying vec2 stir;uniform float reach;float away_=1.;\n'
   // The dome of a stone pine is lit as a whole. Every tuft for itself in light and shade made a cauliflower of it.
   // So its light is read from a small copy, four times over, or the squares of that copy would show.
   const dome_=needled(name),beam=(u:string)=>dome_?`lamp_(${u})`:`texture2D(sunlit,${u}).rgb`,wide=(u:string)=>dome_?`bough_(${u})`:`texture2D(wood,${u},2.6).rgb`
   const mat=new T.MeshLambertMaterial({side:T.DoubleSide})
   mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms)
    shader.vertexShader=head+shader.vertexShader.replace('#include <beginnormal_vertex>',placing(roof,false,sides)+`
     stir=vec2(gustAt(transformed.xz,breeze),shape.z);seen=vec4(uv0,uv1);swap=even;steep=${roof?'high':'1.-high'};dye=tone*footing_(${roof?'.8':'position.y'},shape.z);{float full_=floor(place.w/6.2831853+.0005);away_=max(1.,(full_-24.)/8.);veil=full_>31.?0.:full_/16.;}veil=max(veil,reach>0.?1.-smoothstep(reach*.76,reach*.86,distance(cameraPosition.xz,place.xz)):0.);
     across=(viewMatrix*vec4(x_,0.)).xyz;above=(viewMatrix*vec4(z_,0.)).xyz;ahead=(viewMatrix*vec4(up_,0.)).xyz;
     vec3 objectNormal=normalize(up_*.45+vec3(0.,.8,0.)+x_*position.x*.8);`).replace('#include <begin_vertex>','').replace('#include <fog_vertex>','#include <fog_vertex>\n#ifdef USE_FOG\n vFogDepth*=away_;\n#endif'+(roof?'':rounded))
    if(roof)shader.vertexShader=shader.vertexShader.replace('above=(viewMatrix*vec4(z_,0.)).xyz;ahead=(viewMatrix*vec4(up_,0.)).xyz','above=(viewMatrix*vec4(z_,0.)).xyz;ahead=(viewMatrix*vec4(0.,1.,0.,0.)).xyz')
    shader.fragmentShader=shader.fragmentShader.replace('#include <lights_lambert_pars_fragment>','#include <lights_lambert_pars_fragment>\n'+lobes+barked(name)+(flaming(name)?flame:'')+(dome_?'\nvec3 lamp_(vec2 u){vec2 o=min(fwidth(u)*12.,vec2(.007));return .25*(texture2D(sunlit,u+o*vec2(.5,.2),3.2).rgb+texture2D(sunlit,u+o*vec2(-.2,.5),3.2).rgb+texture2D(sunlit,u+o*vec2(-.5,-.2),3.2).rgb+texture2D(sunlit,u+o*vec2(.2,-.5),3.2).rgb);}\n// One copy alone shows its squares in a crown as smooth as this.\nvec3 bough_(vec2 u){vec2 o=fwidth(u)*6.;return .25*(texture2D(wood,u+o*vec2(.5,.2),2.6).rgb+texture2D(wood,u+o*vec2(-.2,.5),2.6).rgb+texture2D(wood,u+o*vec2(-.5,-.2),2.6).rgb+texture2D(wood,u+o*vec2(.2,-.5),2.6).rgb);}':''))
     .replace('#include <map_fragment>',`
      // The boughs of the picture swing against each other as those of the built tree do (boughs in web/near-trees.ts), so that no tree is a card that tilts.
      vec4 seen_=seen;{vec2 c_=fract(seen.xy/page.xy),p_=vec2(c_.x-.5,1.-c_.y)*metres,a_=vec2(dot(p_,vec2(.50,.73)),dot(p_,vec2(-.41,.66)))*1.25+fract(stir.y)*40.;
       vec2 w_=(sin(a_+breeze*vec2(1.15,1.53))+.45*sin(a_.yx*2.3-breeze*vec2(2.6,2.2)))*vec2(1.,.55)*(.022+.15*stir.x)*smoothstep(.12,.55,1.-c_.y)*(.45+.55*smoothstep(.5,5.,abs(p_.x)))*smoothstep(0.,.6,min(min(c_.x,1.-c_.x)*metres.x,c_.y*metres.y));
       seen_+=(w_/metres*page.xy).xyxy;}
${flaming(name)?`
      {vec2 c_=fract(seen.xy/page.xy);float x_=(c_.x-.5)/flame_(1.-c_.y,${flaming(name).toFixed(2)});if(abs(x_)>.495)discard;seen_.xz+=(x_+.5-c_.x)*page.x;}`:''}
      #define seen seen_
      vec4 c0=texture2D(wood,vec2(seen.x,1.-seen.y)),c1=texture2D(wood,vec2(seen.z,1.-seen.w));
      // Smaller mip levels thin a crown. Restore its cover before the cut.
      vec2 span=fwidth(seen.xy)*vec2(textureSize(wood,0));float level=max(0.,log2(max(span.x,span.y)));
      float stays=1.,mixed=swap;
      if(steep<.999||veil>0.||swap>0.&&swap<1.){float n=turn_(fract(seen.xy/page.xy),metres,smoothstep(2.2,1.,max(span.x,span.y)*.5));
       // A trunk goes over in one piece, never in patches with the sky between them.
       n=mix(n,.5,step(.5,max(c0.a*barkOf(c0.rgb),c1.a*barkOf(c1.rgb))));mixed=clamp((swap*1.16-.08-n)/.16+.5,0.,1.);stays=stands(n,min(1.,steep*2.))*stands(1.-n,1.-veil);if(stays<=0.)discard;}
      // Up close a pixel of the picture covers several leaves. Give each its own edge and light.
      float close_=${e.metres[0]>7?dome_?'smoothstep(1.7,.6,max(span.x,span.y))':'smoothstep(1.05,.30,max(span.x,span.y))':'0.'},leaf=1.;
      // Bark is one surface, never split into leaves.
      close_*=1.-barkOf(mix(c0.rgb,c1.rgb,mixed));
     vec2 cut_=vec2(0.);
      if(close_>0.){vec2 g=seen.xy*vec2(textureSize(wood,0))*${spread(name)?'.46':'.62'};vec4 a=leaves(g),b=leaves(g*1.31+17.3);
       // Front leaves, then the darker ones between them, then the gaps.
       float front=smoothstep(.40,.30,a.x),behind=smoothstep(.46,.34,b.x);
       leaf=mix(mix(.30,.52+.34*b.y,behind),.80+.42*a.y+.55*a.z,front);leaf=mix(1.,leaf,close_);cut_.x=close_*mix(mix(-.60,-.05,behind),.16,front);}
      // The copies of the picture hold how much of each pixel is leaf. That is the cover, no more and no less. Where there
      // is one sample for a pixel, thin crowns are helped a little before the cut.
      float solid=mix(c0.a,c1.a,mixed);solid=(solid+cut_.x*step(.02,solid))*mix(1.+${petals(name)?'.13':'.22'}*level,1.,crisp)*mix(.3*(1.-crisp),1.,stays)*step(.001,stays);
            diffuseColor.a=rim(crisp>.5?smoothstep(.04,.96,solid):solid,${/^(cypress[01](?![12])|bush|stone[01])/.test(name)?'.24':'.38'},rimOwn(seen.xy*vec2(textureSize(wood,0)),level));if(diffuseColor.a<.03)discard;
      float t0=(1.-mixed)*(c0.a+1e-3),t1=mixed*(c1.a+1e-3),share=t1/(t0+t1);
      vec2 half_=vec2(.5,1.);
      lit0=mix(${beam('vec2(seen.x*.5,1.-seen.y)')},${beam('vec2(seen.z*.5,1.-seen.w)')},share);
      lit1=mix(${beam('vec2(seen.x*.5+.5,1.-seen.y)')},${beam('vec2(seen.z*.5+.5,1.-seen.w)')},share);
      lit0=lit0*lit0*page2.w+page2.z;lit1=lit1*lit1*page2.w+page2.z;${name.startsWith('roman')?'lit0=mix(pow(lit0,vec3(.60))*.86,vec3(.34,.34,.44),.14);lit1.xy=mix(pow(lit1.xy,vec2(.60))*.86,vec2(.35),.14);':dome_?'lit0=pow(lit0,vec3(.70))*.86;lit1.xy=pow(lit1.xy,vec2(.70))*.86;':''}
      out_=normalize(vec3(lit0.x-lit0.y,.75*lit0.z+.02-.25*(lit0.x+lit0.y),lit1.x-lit1.y+.25));
      diffuseColor.rgb=mix(c0.rgb,c1.rgb,share);
      // A leaf in the sun beside a leaf in the shade is what the eye takes for a crown. The smaller copies and the packing
      // wash that out, so each is set off again against the bough it belongs to, down to the size of a pixel.
      float bark_=barkOf(diffuseColor.rgb);
      {const vec3 y_=vec3(.3,.6,.1);float round_=dot(mix(${wide('vec2(seen.x,1.-seen.y)')},${wide('vec2(seen.z,1.-seen.w)')},share),y_);
      vec2 texel=seen.xy*vec2(textureSize(wood,0))*.5;float grain=mix(rimOwn(texel,level),rimOwn(texel,level+1.),fract(level));
      diffuseColor.rgb*=mix(clamp(pow(dot(diffuseColor.rgb,y_)/max(round_,.004),${dense(name)?'.06),.74,1.22)*(.86+.28*grain)':name.startsWith('roman')?'-.55),.60,1.90)*(.74+.52*grain)':dome_?'.46),.70,1.45)*(.82+.36*grain)':'1.5),.40,2.1)*(.74+.68*grain)'},1.,bark_);}${dense(name)?`
      // The cushions of web/near-trees.ts, on the picture of the tree.
      {vec2 u_=(mixed<.5?seen.xy:seen.zw)/page.xy;vec2 q_=vec2(fract(u_.x)-.5,1.-fract(u_.y))*metres/${/^cypress([235]|12)/.test(name)?'vec2(.42,.95)':/^cypress[46]/.test(name)?'vec2(.55,.80)':'vec2(.80,.62)'}+fract(stir.y)*31.;float p_=length(fwidth(q_));q_+=.3*sin(q_.yx*1.9);vec2 i_=floor(q_-.5);float near_=9.,up_=0.,own_=0.;
       for(int k=0;k<4;k++){vec2 c_=i_+vec2(k&1,k>>1),h_=fract(sin(vec2(dot(c_,vec2(127.1,311.7)),dot(c_,vec2(269.5,183.3))))*43758.5453),d_=q_-c_-.5-.7*(h_-.5);float r_=dot(d_,d_);if(r_<near_){near_=r_;up_=d_.y;own_=h_.x;}}
       diffuseColor.rgb*=mix(1.,mix(${/^cypress([2-6]|12)/.test(name)?'.92,.66+.42':'.78,.46+.58'}*smoothstep(.50,.08,near_)*(.72+.30*own_+.75*clamp(up_,-.4,.4)),1.-smoothstep(.35,1.1,p_)),1.-bark_);}`:''}${name.startsWith('grove')?`
      // A young stone pine by the sea is made of cushions a step wide and of brushes on them, each with the light on its top and the dark of the crown round
      // its foot. In the needles alone the domes were felt.
      {vec2 u_=(mixed<.5?seen.xy:seen.zw)/page.xy;vec2 q_=vec2(fract(u_.x)-.5,1.-fract(u_.y))*metres*vec2(.85,1.2)+fract(stir.y)*31.;float p_=max(length(fwidth(q_)),1e-4);if(p_>.6)p_=.6;
       float sum_=0.;for(int k=0;k<2;k++){float size_=k==0?1.6:.66;vec2 g_=q_/size_+.35*sin(q_.yx*2.1+float(k)*3.)+.09*sin(q_.yx*vec2(7.3,8.9)+float(k)*5.),i_=floor(g_);float near_=9.,own_=0.;vec2 at_=vec2(0.);
        for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c_=i_+vec2(i,j),h_=fract(sin(vec2(dot(c_,vec2(127.1,311.7)),dot(c_,vec2(269.5,183.3)))+float(k)*9.)*43758.5453),d_=g_-c_-.5-.8*(h_-.5);float r_=dot(d_,d_);if(r_<near_){near_=r_;at_=d_;own_=h_.x;}}
        sum_+=(k==0?.70:.40)*(smoothstep(.62,.04,near_)*(.62+.36*own_+.85*clamp(at_.y+.08,-.45,.45))-.60)*(1.-smoothstep(size_*.30,size_*.9,p_));}
       diffuseColor.rgb*=mix(clamp(1.+1.6*sum_,.18,1.65),1.,bark_);}`:''}
      #ifdef DENSE
      // As in web/near-trees.ts: the plumes of an old cypress are of one dusty olive.
      diffuseColor.rgb=mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(.3,.6,.1))*vec3(.96,1.12,.62),.62);
      #endif
      // Grey bark has almost as much blue as green, a leaf never has. Bark takes no dye, and it looks out sideways,
      // over the ground and into the wood, so that it counts less of the sky than a leaf in its place.
      float stem_=${dense(name)?'0.':twoTone(name)?'1.-smoothstep(1.9,2.8,diffuseColor.g/max(diffuseColor.b,.002))':`max(bark_,smoothstep(${tawny(name)?'1.22,1.38':'1.02,1.16'},diffuseColor.r/max(diffuseColor.g,.002)))`};
      wood_=stem_;
      diffuseColor.rgb*=${twoTone(name)||name==='giant4b'?'mix(dye,vec3(dot(dye,vec3(.3,.6,.1))),stem_)':dome_?'mix(dye,vec3(1.),stem_)':'dye'}*leaf*mix(.94+.11*stir.x/max(breath.z,.05),1.,stem_);diffuseColor.rgb=diffuseColor.rgb*mix(sap,vec3(1.),stem_)*mix(1.,bole,stem_)+canopy.w*leaf*(1.-stem_);
      ${name.startsWith('maple3')?'// The white boughs of a sycamore lie in the shade of their own leaves; from far off they glimmer and do not shine.\n      diffuseColor.rgb*=mix(vec3(1.),vec3(.40,.385,.33),stem_);':''}
      ${/^pine[56]/.test(name)?'// Stems that stand in the shade of their own crowns, grey like slate.\n      diffuseColor.rgb*=mix(vec3(1.),vec3(.30,.31,.33),stem_);':''}
      ${name.startsWith('roman')?'// The plates of an old umbrella pine are grey with a trace of brown in them, not orange (Rome 0279, 2394).\n      diffuseColor.rgb*=mix(vec3(.63,.525,.46),vec3(.40,.475,.48),stem_);':''}
      ${name.startsWith('grove')?'// Grey-brown plates that keep their light under the crown.\n      diffuseColor.rgb*=mix(vec3(1.),vec3(2.45,3.15,2.90),stem_);':''}
      ${name==='bush0'?'{float hi=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),lo=min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));diffuseColor.rgb*=mix(vec3(1.),vec3(.50,.30,.26),smoothstep(.66,.34,(hi-lo)/max(hi,.001)));}':''}
      #if UMBRELLA
      // Mature needles are a deep, dusty green over grey-brown plates.
      float bark=smoothstep(.98,1.14,diffuseColor.r/max(diffuseColor.g,.002));
      diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,.62)*mix(vec3(.80,.82,.80),vec3(2.1,1.85,1.7),bark);
      #endif`)
     .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
     .replace('#include <aomap_fragment>',petals(name)?'reflectedLight.indirectDiffuse*=(min(1.,lit1.z*1.05)+.18)*vec3(1.17,.95,.87);':`reflectedLight.indirectDiffuse*=canopy.y*min(1.,lit1.z*1.15+.03)*pow(lit1.z*2.9+.03,gaps.y-1.)*${name.startsWith('birch')?`mix(${filtered('lit1.z')},vec3(1.08,1.03,.90),stem_)`:`mix(${filtered('lit1.z')},mix(vec3(1.08,1.06,.88),vec3(1.),smoothstep(.10,.85,lit1.z*.35)),stem_)`};${dense(name)?'// The shaded side of a cypress is no hole: thirteen trees in eight photographs of show days have a median of 19 to 56 of 255 and are the darkest thing in the picture (Rome 0125, 0279, 0319, 1290, 1736).\n      reflectedLight.indirectDiffuse*=vec3(1.10,1.09,.80)*mix(1.10,.62,smoothstep(.30,.90,lit1.z));':''}`)
    if(dome_)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',name.startsWith('roman')?brushed('stem_','.62','-.40','.03'):brushed('stem_','.80','-.20'))
   }
   Object.assign(mat,{defines:{...(dense(name)?{DENSE:1}:{}),...(spread(name)?{NEEDLES:spread(name)}:{}),THROUGH:petals(name)?'vec3(1.10,.98,1.03)':`(vec3(1.25,1.35,.62)*${lit(name)})`,UMBRELLA:Number(/^stone[01]/.test(name))}})
   mat.customProgramCacheKey=()=>'crown53'+/^pine[56]/.test(name)+sides+tawny(name)+silvery(name)+roof+flaming(name)+(petals(name)||name.startsWith('blossom')&&'white')+(name==='bush0')+name.startsWith('roman')+name.startsWith('grove')+name.startsWith('birch')+dome_+dense(name)+spread(name)+twoTone(name)+/^(cypress[01]|bush|stone[01])/.test(name)+(e.metres[0]>7)
   const m=new T.Mesh(g,mat);dissolve(m,mat);m.name=look.name+' · '+name+(roof?' from above':'');m.frustumCulled=false;m.userData.trees=n;m.userData.species=name;s.meshes.push(m);onlyWhere(m,s,g)
   if(!roof&&shade){
    m.castShadow=true
    const cast=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
    cast.onBeforeCompile=shader=>{
     Object.assign(shader.uniforms,uniforms)
     shader.vertexShader=rocked+'attribute vec4 place,shape;uniform vec4 page,page2;uniform float breeze;varying vec4 seen;\n'+shader.vertexShader.replace('#include <begin_vertex>',placing(false,true,sides)+'seen=vec4(uv0,uv1);')
     const slim=flaming(name)?`vec2 c_=fract(seen.xy/page.xy);float x_=(c_.x-.5)/flame_(1.-c_.y,${flaming(name).toFixed(2)});if(abs(x_)>.495)discard;q_.x+=(x_+.5-c_.x)*page.x;`:''
     shader.fragmentShader='uniform sampler2D wood;varying vec4 seen;'+(slim?'uniform vec4 page;'+flame:'')+'\n'+shader.fragmentShader.replace('#include <map_fragment>','vec2 q_=seen.xy;'+slim+'if(texture2D(wood,vec2(q_.x,1.-q_.y)).a<.5)discard;')
    }
    cast.customProgramCacheKey=()=>'crown shadow'+sides+flaming(name)
    m.customDepthMaterial=cast
   }
   group.add(m)
  }
 }
 return {stands,group,breeze,wave:(tick:number)=>{breeze.value=tick/120}}
}
