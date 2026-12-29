// A cross-country landscape: hills, woods, a river, meadows and what people
// have built there. Everything is placed from one seed and one relief.
import {loadNear} from './near-trees'
import * as T from 'three'
import {V,rand,clip} from './mesh'
import type {Course} from '../content/courses'
import {riverOf,trailOf} from '../content/country'
import {biomes,type Biome} from './wild-lands'
import {standingIn} from './ride/standing'
import {relief,survey,smooth,hills,noise,step,type Relief} from './wild-relief'
import {groundMaterial,groundTiles,loadWildGround,noiseShader} from './wild-ground'
import {wildWater} from './wild-water'
import {forest,loadTrees,plantRegion} from './forest'
import {undergrowth,loadWilds} from './flora'
import {companyOf,loadCompany} from './nature/company'
import {kinds} from './nature/company-shapes'
import {standing} from './nature/grass-tufts'
import {aged,bays,company,dyeOf,generation,habitOf,opened} from './nature/stand'
import {trunks} from './nature/trunks'
import {deadwood,relicsOf,type Dead} from './nature/deadwood'
import type {Plant,Species} from './groves'
import {rigFor,loadPlate,plate as skyPlate} from './photo-sky'
import {loadPeaks,peaks,ranged} from './wild-peaks'
import {sight} from './cells'
import {gatherPlaces} from './venue/gather'
import {joinPlace} from './view/corners'
import {roster} from './crowd'
import {standsIn} from './view/clear'
import {runner} from './view/passing'
import {fromTable,ofLand,tableOf} from './nature/of-land'
import {loadProps} from './nature/props'
import {horizonReady,loadHorizon} from './land'
import {loadWalls} from './estate'
import {loadHouses} from './wild-houses'
import {loadCarved} from './country-fence'
import {loadAnimals,pastures,wildLife} from './wild-life'
import {loadMares,mares,paddocks} from './nature/broodmares'
import {wallOf,rockWall,waterfall} from './wild-falls'
import {follow} from './wake'
import {resting} from './flush'
import {kickUp} from './kick-up'
import {dressFences} from './fence-dress'
import {draftsAhead,draftsAway,drafting} from './nature/drafts'
import {pressed} from './view/parts'
import {skylights,sunbeams} from './sunbeams'
import {stones} from './nature/stones'
import {driftOf} from './nature/drifts'
import {haze} from './nature/haze'
import {wayside} from './nature/wayside'
import type {Impression} from './footing'
import {settle,type Field} from './wild-homes'
import {footpaths} from './nature/park'
import {alsoOf,planOf} from './nature/moments'
import {ragsOf} from './nature/ash'
import {revetment} from './nature/revetment'
import {beachHuts,claimHuts} from './nature/beach-huts'
import {wayOf} from './nature/progress'
import {dryFeet} from './nature/rooms-things'
import {startBox} from './nature/start-box'
import {setWind} from './nature/wind'
import {clearOf,growRooms,hangs,inRoom,narrow,shaftsOf,sown} from './nature/rooms'
import {roomsInParts} from './nature/rooms-build'
import {loadBark} from './nature/roots'
import {petals} from './nature/petals'
import {leafEye} from './nature/eye'
import {plantVines,vines} from './nature/vines'
import {wisteria} from './nature/wisteria'
import {flutter} from './nature/flutter'
import {flakes} from './nature/flakes'
import {berth,lavender,rowAt,through,tilled,widened} from './lavender'

const deg=Math.PI/180
export const landSun=(id:string)=>{const [e,a]=biomes[id].sun;return V(44*Math.cos(e*deg)*Math.sin(a*deg),44*Math.sin(e*deg),-44*Math.cos(e*deg)*Math.cos(a*deg))}
const ready=new Set<string>(),under=new Map<string,Promise<void>>()
const hillsReady=(id:string)=>{const h=biomes[id].horizon;return !h||horizonReady(h)}
export const landReady=(id:string)=>ready.has(id)&&hillsReady(id)
export function loadLandscape(id:string){
 if(ready.has(id))return hillsReady(id)?Promise.resolve():loadHorizon(biomes[id].horizon!)
 let going=under.get(id)
 if(!going){
  const b=biomes[id],names=[...new Set(Object.values(b.woods).flat())]
  under.set(id,going=Promise.all([loadWildGround(),loadTrees(names),loadNear(names),loadWilds(),loadPlate(b.plate),b.horizon?loadHorizon(b.horizon):undefined,loadWalls(),loadHouses(),loadProps(),loadAnimals(),loadCarved(id),id==='bluegrass'||id==='alps'?loadMares():undefined,ranged(id)?loadPeaks(id):undefined,loadBark(id),loadCompany(id)]).then(()=>{plantRegion('wild-'+id,b.woods);ready.add(id)}).finally(()=>{under.delete(id)}))
 }
 return going
}

type Spot={x:number,v:number,r:number,field?:boolean}
// Which tree a wood sends to a place. `edge` is 0 in the open and 1 deep in the wood, `slope` the fall of the
// land, `crest` how far the place stands above the land around it in metres, `d` the way to the ride, `q` chance.
type Site={x:number,v:number,edge:number,slope:number,crest:number,d:number,q:()=>number}
const deal=(q:number,...list:readonly (readonly [string,number,number])[]):readonly [string,number]=>{let k=q*list.reduce((m,l)=>m+l[1],0);for(const [n,w,h] of list)if((k-=w)<=0)return [n,h];return [list[0][0],list[0][2]]}
// Names and the height of a full-grown tree. The same places always get the same tree.
export const planters:Record<string,(s:Site)=>readonly [string,number]>={
 // An English park: beech in stands, birch where light reaches the ground, pines in dark groups on the crests,
 // old oaks alone in the open, some of them still green, some already half bare.
 autumn:({x,v,edge,slope,crest,d,q})=>{
  const beech=noise(x*.0125+5,v*.0125+17)*.7+noise(x*.041+3,v*.041)*.3,pines=noise(x*.019+61,v*.019+9)*.65+noise(x*.06,v*.06+33)*.35+.05*clip(crest)+.03*smooth(60,170,d)
  if(pines>.648)return deal(q(),['pine1',.62,22],['pine2',.38,17])
  if(edge<.42&&d>24)return deal(q(),['oak0',.34,16.5],['oak1',.20,17.5],['oak1+',.20,17],['oak3',.16,15.5],['beech0',.10,17])
  if(slope>.13&&q()<.55||edge<.62&&q()<.42)return deal(q(),['birch1',.6,14.5],['birch2',.4,11.5])
  // The front row is what a rider sees. There the kinds mix, so that gold stands before green and red before gold.
  if(d<44&&q()<.46)return deal(q(),['oak1+',.32,16.5],['birch1',.24,14.5],['maple1!',.17,14.5],['pine1',.13,20.5],['oak3',.14,15.5])
  if(beech>.53)return deal(q(),['beech0',.42,18.5],['beech1',.42,20.5],['birch1',.05,14.5],['maple1!',.05,15],['oak1+',.06,17.5])
  return deal(q(),['oak0',.25,16],['oak1',.18,17.5],['oak1+',.15,17],['oak3',.10,15.5],['maple0',.17,15],['maple1!',.07,15.5],['birch1',.08,14])
 },
 // Karuizawa in the third week of April: cherries wherever the light reaches, dark stands of cedar behind
 // them so that the white has something to stand against, a red pine here and there, bamboo in thickets.
 blossom:({x,v,edge,crest,d,q})=>{
  const dark=noise(x*.017+23,v*.017+5)*.68+noise(x*.055,v*.055+17)*.32+.035*clip(crest)+.09*smooth(24,70,d)
  // Cedars keep together. Where a stand of them ends, red pines and seedling cherries stand before it.
  if(dark>.635)return edge>.42?deal(q(),['spruce6',.54,23],['spruce5',.26,16.5],['pine2',.12,14],['spruce4!',.08,20]):deal(q(),['pine2',.32,12.5],['cherry0',.30,8.4],['spruce5',.22,14],['spruce4!',.16,17])
  // Larches were planted here by the thousand. In April they carry a breath of the first green.
  if(d>44&&noise(x*.019+44,v*.019+68)*.7+noise(x*.07+3,v*.07)*.3>.60)return deal(q(),['spruce4!',.78,20],['cherry1',.22,10])
  if(noise(x*.031+71,v*.031+2)*.8+noise(x*.11,v*.11+6)*.2>.70&&d>42)return ['bamboo0',9]
  if(edge<.42)return deal(q(),['cherry0',.74,9.2],['cherry1',.18,10],['pine2',.08,12])
  return deal(q(),['cherry0',.44,9.2],['cherry1',.46,10.4],['cherry2',.04,8],['spruce5',.06,17])
 },
 // Flathead: old spruces with a broken top and the narrow spires of the fir among them, spruce to the ground where it stands free or at the edge, bare below and narrow inside the wood.
 // Aspens stand before it in clones, all of one age and one green, and larch in lighter flames between the spruces.
 alps:({x,v,edge,crest,d,q})=>{
  if(d<170&&noise(x*.026+11,v*.026+83)*.72+noise(x*.09+4,v*.09+7)*.28-.05*smooth(60,170,d)>.60)return deal(q(),['birch1+',.62,13.5],['birch2+',.38,10.5])
  if(noise(x*.022+91,v*.022+13)*.7+noise(x*.08,v*.08+21)*.3>.60)return deal(q(),['spruce4',.58,21],['spruce0',.24,17],['spruce3',.18,14.5])
  if(noise(x*.02+31,v*.02+47)*.7+noise(x*.07,v*.07)*.3+.05*clip(crest)>.66)return deal(q(),['pine1',.52,19],['pine1',.20,14],['spruce2',.14,16],['spruce3',.14,14])
  if(edge<.55||d<46)return deal(q(),['spruce0',.44,17.5],['spruce3',.24,14.5],['spruce2',.16,16.5],['spruce1',.08,19],['spruce4',.08,18.5])
  return deal(q(),['spruce1',.42,22],['spruce0',.20,18.5],['spruce3',.18,17],['spruce2',.13,18.5],['spruce4',.07,21])
 },
 // Holkham: Corsican pines planted behind the dunes to hold the sand, a dark wall towards the land, birch at its foot.
 shore:({edge,d,q})=>edge<.35?deal(q(),['pine2',.62,10.5],['birch2',.22,8],['pine1',.16,14]):deal(q(),['pine1',.66,19.5],['pine2',.30,14.5],['birch2',.04,d>200?11:9]),
 // The Alban hills: umbrella pines on the crests where they catch the last sun, cypresses in dark groups of
 // three and five, olives below them, and the leafy woods of the crater on the slopes far behind.
 lavender:({x,v,edge,slope,crest,d,q})=>{
  if(d>95&&noise(x*.012+3,v*.012+41)*.7+noise(x*.04,v*.04)*.3+.12*smooth(95,240,d)>.58)return deal(q(),['leaf1',.62,11],['leaf2',.20,10],['stone2',.12,14],['cypress2',.06,13])
  if(noise(x*.021+13,v*.021+37)*.7+noise(x*.07,v*.07+3)*.3+.05*clip(crest)>.60)return deal(q(),['stone2',.66,14],['stone3',.34,11])
  if(noise(x*.03+57,v*.03+11)*.65+noise(x*.10+5,v*.10)*.35+.10*Math.min(1,slope*4)>.63)return deal(q(),['cypress2',.62,14],['cypress3',.38,11])
  return deal(q(),['olive2',.40,6.6],['olive3',.52,5.4],['stone3',.05,10],['cypress3',.03,10])
 },
 // The Atlantic forest at Rio in its storeys: giants on their planks above everything, a closed roof of lesser
 // trees, some of them in young leaf, palms that push through where light falls, soft thickets at the edge.
 jungle:({x,v,edge,crest,d,q})=>{
  const old=noise(x*.024+9,v*.024+27)*.7+noise(x*.09,v*.09+4)*.3,palms=noise(x*.038+51,v*.038+3)*.75+noise(x*.12+1,v*.12)*.25-.02*clip(crest)
  if(palms>.655)return deal(q(),['palm3',.62,14],['palm3',.18,8.5],['banana0',.08,5],['giant4',.12,9])
  // Three trees that one knows from afar: the embauba with its silver hands wherever light fell in, the quaresmeira in
  // purple at the edge, and here and there an ipe that has dropped its leaves and stands in gold.
  if(d<20)return deal(q(),['giant4',.28,10.5],['giant4!',.09,9],['giant3',.28,23],['palm3',.15,12.5],['treefern0',.10,4.6],['banana1',.05,5.4],['giant5',.05,12],['giant6',.05,7.6],['giant2',.04,31]);
  if(d>42&&noise(x*.045+71,v*.045+2)>.76)return ['bamboo0',10]
  if(noise(x*.034+88,v*.034+19)*.8+noise(x*.13,v*.13+9)*.2>.66)return deal(q(),['giant5',.50,14.5],['giant5',.16,10],['giant4!',.16,11],['giant3',.18,24])
  // Behind the front row the trees of the shade close the view with a dark wall.
  if(edge<.40)return deal(q(),['giant4',.33,12],['giant4!',.15,10],['giant3',.28,22],['palm3',.13,13],['giant6',.05,8.6],['giant7',.025,15],['giant2',.035,31])
  return old>.56?deal(q(),['giant2',.28,33],['giant3',.24,25],['giant4',.40,13.5],['giant4!',.07,12],['giant7',.01,17]):deal(q(),['giant4',.38,13.5],['giant4!',.13,12],['giant3',.26,25],['giant3!',.10,22],['palm3',.09,14],['giant7',.02,16.5],['giant6',.02,10])
 },
 // The Bluegrass: bur oaks two hundred years old alone in the pasture, sugar maples in stands behind them, a white-limbed sycamore where the ground falls to the creek.
 bluegrass:({x,v,edge,crest,d,q})=>{
  if(edge<.46||d<42)return deal(q(),['oak0+',.52,17.5],['oak1+',.26,18.5],['oak2+',.10,12.5],['maple3+',.12,20])
  if(noise(x*.018+27,v*.018+5)*.7+noise(x*.06+2,v*.06)*.3-.04*clip(crest)>.52)return deal(q(),['maple1+',.44,17.5],['maple0+',.30,15],['maple2+',.14,12],['oak1+',.12,18])
  return deal(q(),['oak0+',.30,16.5],['oak1+',.28,18],['maple3+',.18,21],['oak2+',.12,12.5],['maple1+',.12,16])
 },
 // The last of the old pine wood of the Highlands, birch along the burns and in the hollows.
 heather:({x,v,edge,slope,crest,d,q})=>noise(x*.016+7,v*.016+3)*.7+noise(x*.05,v*.05)*.3+.05*clip(crest)-.10*slope+.06*edge>.50?deal(q(),['pine3',d<170?.58:.42,17],['pine4',.34,13],['pine1',d<170?0:.18,16.5],['birch2',.06,9]):deal(q(),['birch1',.36,11.5],['birch2',.32,9],['birch1+',.18,10.5],['pine4',.14,12.5])
}
// How a shrub grows against the common measure: hazel over a rider's knee and more, bramble never.
const grows:Record<string,number>={hazel0:1.42,briar0:.80,'briar0+':.80}
// How much room a tree keeps for itself, in metres from its trunk. Without it the crowns of a wood run into one hedge.
const room:Record<string,(n:string)=>number>={autumn:n=>n.startsWith('oak')?2.9:n.startsWith('maple')?2.5:n.startsWith('beech')?2.2:n.startsWith('pine')?1.6:1.2,shore:n=>n==='pine2'?1.5:1.7,blossom:n=>n.startsWith('cherry')?3.7:n.startsWith('bamboo')?.9:n==='spruce5'?2.2:n.startsWith('spruce')?1.8:2.1,alps:n=>n==='spruce0'||n==='spruce2'?2.4:n==='spruce3'?1.5:n.startsWith('birch')?1.25:1.9,heather:n=>n.startsWith('pine')?2.3:1.4,bluegrass:n=>n==='oak2+'||n==='maple2+'?2.9:3.9,jungle:n=>/^giant[4-7]/.test(n)?2.3:n.startsWith('giant')?4.4:1.5,lavender:n=>n.startsWith('stone')?3.9:n.startsWith('olive')?2.9:n.startsWith('cypress')?1.35:2.6}
// Trees along the water.
const banks:Record<string,readonly (readonly [string,number,number])[]>={autumn:[['birch1',.45,14],['oak1+',.2,15],['birch2',.2,11.5],['maple1!',.15,14]],bluegrass:[['maple3+',.66,20],['oak1+',.20,16],['maple0+',.14,14]],heather:[['birch1',.46,10.5],['birch2',.36,8.5],['birch1+',.18,10]],alps:[['birch1+',.55,13],['birch2+',.30,10],['spruce0',.15,14]],blossom:[['cherry2',.36,8.2],['cherry0',.40,8.8],['cherry1',.24,9.6]]}
// One old tree alone on a rise, seen from the ride a hundred metres before: where along the route (0..1), which side.
const lone:Record<string,{name:string,h:number,at:readonly number[],clear?:number}>={jungle:{name:'giant2',h:37,at:[.06,.20,.34,.50,.66,.82,.93],clear:9},blossom:{name:'cherry0',h:11.4,at:[.10,.27,.46,.63,.86]},lavender:{name:'stone2',h:16.5,at:[.06,.22,.40,.58,.76,.90]}}
// And one beside the ride that holds a bough across the way.
const across:Record<string,{name:string,h:number,side:number,at:readonly number[],most?:number}>={lavender:{name:'olive2',h:8.4,side:6.7,at:[.04,.10,.17,.24,.31,.38,.46,.54,.62,.70,.78,.86,.93],most:1},blossom:{name:'cherry0',h:12.2,side:8.6,at:[.035,.155,.30,.44,.60,.735,.865]}}
// One kind of tree for each stretch of an avenue.
// The kinds that a row of trees is made of, and the one that has taken the place of a lost tree.
const avenues:Record<string,readonly (readonly [string,number,string,number])[]>={autumn:[['beech0',17.5,'oak1+',16],['oak0',16.5,'maple1!',14.5],['maple0',15.5,'birch1',14],['oak1',17,'oak1+',16],['beech1',19,'maple1!',15],['oak1+',16.5,'maple0',15]],lavender:[['cypress2',14,'cypress3',11.5]],jungle:[['palm3',14.5,'palm3',11]],bluegrass:[['oak0+',17.5,'maple1+',15.5],['maple1+',17,'maple0+',15],['maple3+',20,'oak1+',17.5]],blossom:[['cherry1',10.4,'cherry0',9.2],['cherry0',9.6,'cherry1',10],['cherry0',9.4,'cherry0',9.8],['cherry1',10,'cherry2',8.2]]}
// Old trees that stand alone in the open, and what lies below them: cattle, sheep and deer seek their shade and tread the ground bare.
const veterans:Record<string,{many:number,names:readonly (readonly [string,number])[]}>={autumn:{many:13,names:[['oak0',18],['oak1+',18.5],['oak3',17],['oak0',17],['beech0',18.5]]},bluegrass:{many:15,names:[['oak0+',18.5],['oak1+',19],['maple3+',21],['oak0+',17.5]]},heather:{many:9,names:[['pine3',16.5],['pine4',13.5],['pine3',14.5]]},alps:{many:8,names:[['pine1',19],['spruce0',21],['spruce2',19],['pine1',17]]}}
const rests=new WeakMap<Relief,{x:number,v:number,r:number}[]>()
const kindOf=(name:string):Species=>name.startsWith('pine')?'pine':name.startsWith('cypress')?'cypress':name.startsWith('palm')?'palm':/^(banana|treefern)/.test(name)?'scrub':'olive'
type Garden={kind:Species,x:number,v:number,h:number,name?:string,near?:boolean}
export function woods(r:Relief,keep:readonly Spot[],gardens:readonly Garden[],low:boolean){
 const [plan,dead,under]=ofLand('woods',r,[keep,gardens,low],()=>[tableOf(wooded(r,keep,gardens,low)),tableOf(deadwood.get(r)!),tableOf(rests.get(r)!)])
 deadwood.set(r,fromTable<Dead>(dead));rests.set(r,fromTable(under));return fromTable<Plant>(plan)
}
function wooded(r:Relief,keep:readonly Spot[],gardens:readonly Garden[],low:boolean){
 const {b,c}=r,{f,r:river,l}=riverOf(c)!,q=rand(l.seed*977),plan:Plant[]=[],d0=b.dense,[m0,m1]=d0.mix
 // Asked for every square of the wood, so without a root.
 const off=(k:Spot,x:number,v:number,w:number)=>{const a=k.x-x,b=k.v-v,d=k.r+w;return d<0||a*a+b*b>d*d}
 const free=(x:number,v:number,w:number)=>keep.every(k=>off(k,x,v,w))
 const firm=(x:number,v:number,w:number)=>keep.every(k=>k.field||off(k,x,v,w))
 const wet=(x:number,v:number,room:number)=>{if(l.strand)return v>l.strand-14;const [s,t]=f.local(x,v);return Math.abs(t-river.centre(s))<river.wide(s)+room}
 const clear_=(x:number,v:number,far:number)=>{for(let j=plan.length-1;j>=0;j--)if((plan[j].x-x)**2+(plan[j].z+v)**2<(plan[j].kind==='scrub'?far*.4:far)**2)plan.splice(j,1)}
 // Nobody plants a trunk into the last sixty metres before a fence.
 const jumps=c.g.filter(g=>g.k>0),runIn=(x:number,v:number)=>r.near(x,v)<12.4&&jumps.some(g=>{const a=x-g.p[0],e=v-g.p[1];return a*a+e*e<64*64})
 const planter=planters[c.land!] as typeof planters[string]|undefined,avenue=avenues[c.land!] as typeof avenues[string]|undefined
 const crest=(x:number,v:number)=>r.height(x,v)-(r.height(x+45,v)+r.height(x-45,v)+r.height(x,v+45)+r.height(x,v-45))/4
 const add=(kind:Species,x:number,v:number,h:number,sink=.12,name?:string,sure=false,wide=1)=>(sure||kind==='scrub'||!runIn(x,v))&&plan.push({kind,...(name?{name}:{}),x,y:r.height(x,v)-sink-h*.004,z:-v,h,w:h*(name?.startsWith('cherry')?.78:name?.startsWith('spruce')?.22:name?.startsWith('olive')?.68:name?.startsWith('stone')?.56:name?.startsWith('cypress')?.15:kind==='cypress'?.2:kind==='scrub'?.62:kind==='palm'?.32:.40)*(.88+.3*q())*wide,yaw:q()*6.283,tint:.75+.5*q()})
 // Who stands where, in squares of eight metres.
 const cells=new Map<number,[number,number,number][]>(),cell=(x:number,v:number)=>Math.floor(x/8)*4096+Math.floor(v/8)
 const taken=(x:number,v:number,own:number)=>{const k=cell(x,v);if(!cells.has(k))cells.set(k,[]);cells.get(k)!.push([x,v,own])}
 const crowded=(x:number,v:number,own:number)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const [a,b,o] of cells.get(cell(x+8*i,v+8*j))??[])if((a-x)**2+(b-v)**2<(o+own)**2)return true;return false}
 const x1=r.box.x+r.box.z,z1=r.box.y+r.box.w,H=habitOf(c.land),seed=l.seed,dead:Dead[]=[],under:{x:number,v:number,r:number}[]=[];deadwood.set(r,dead);rests.set(r,under)
 const spot=(x:number,v:number)=>Math.round((-v-r.box.y)/step)*r.nx+Math.round((x-r.box.x)/step)
 // Woods gather in patches with open ground between, and their edge runs in and out. How thick the wood is here, 0 to 1.
 const cover=(x:number,v:number,d:number)=>{
  const patch=clip((hills(x*.0105+seed*3,v*.0105)-.30)/.40+.24*(noise(x*.034+seed,v*.034+9)-.5)+.16*(noise(x*.105+4,v*.105)-.5)),share=r.inside[spot(x,v)]?d0.near+(d0.inside-d0.near)*smooth(18,60,d):d0.near+(d0.hills-d0.near)*smooth(30,150,d)
  return smooth(1-share-.16,1-share+.16,patch)
 }
 // The wood stands back from the ride, here more and there less.
 const back=(x:number,v:number)=>d0.clear+H.bay*bays(x,v,seed)
 // Salt wind keeps the seaward trees low. Each one inland stands in the lee of the one before.
 const lee=(v:number)=>l.strand?.40+.60*smooth(70,230,l.strand-v):1
 const put=(x:number,v:number,edge:number,d:number,high:number,wide:number,own_:number)=>{
  if(!planter)return false;const n=spot(x,v),slope=Math.hypot(r.h[n+1]-r.h[n-1],r.h[n+r.nx]-r.h[n-r.nx])/(2*step);if(slope>.95)return false
  const [name,h]=planter({x,v,edge,slope,crest:crest(x,v),d,q}),own=(room[c.land!]?.(name)??1.6)*own_;if(crowded(x,v,own))return false
  taken(x,v,own);add(kindOf(name),x,v,h*high*lee(v),.12,name,false,wide);return true
 }
 // What has died stays where it stood.
 const lost=(x:number,v:number,d:number,size:number)=>{
  const k=q(),kind=(k<.46?0:k<.70?1:2) as 0|1|2,yaw=q()*6.283,s=kind===1?.7+.6*q():size*(.62+.55*q());if(runIn(x,v)||wet(x,v,2))return
  if(kind===2){const u=x+8.4*s*Math.cos(yaw),o=v+8.4*s*Math.sin(yaw);if(d<9||r.near(u,o)<9||wet(u,o,2)||!free(u,o,2))return
   // It lies along the ground, not through it.
   const y=r.height(x,v),fall=Math.atan2(y-r.height(u,o),8.4*s);if(Math.abs(fall)>.45||[.3,.6].some(t=>Math.abs(y+(r.height(u,o)-y)*t-r.height(x+(u-x)*t,v+(o-v)*t))>.7))return;dead.push({x,v,y:y-.05,yaw,size:s,kind,lean:fall});return}
  dead.push({x,v,y:r.height(x,v)-.04,yaw,size:s,kind,lean:kind===0?(q()<.4?.16+.42*q():.10*q()):0})
 }
 // Many tries of which few take: a grid that is nearly full would show its rows on a far hill.
 for(const [gap,from,to,take] of [[d0.size>12?6.4:5.2,0,120,.92],[7.4,120,270,.74],[low?18:11,270,1e4,low?.86:.72]] as const){
  for(let z=r.box.y+4;z<z1-4;z+=gap)for(let x=r.box.x+4;x<x1-4;x+=gap){
   const px=x+gap*q(),pv=-(z+gap*q()),pick=q(),d=r.near(px,pv);if(d<from||d>=to||d<d0.clear||wet(px,pv,4.5))continue
   const p=cover(px,pv,d);if(p<=0)continue
   const line=back(px,pv),behind=smooth(line-1.5,line+2.5,d),hole=opened(H,px,pv,seed)
   if(pick>p*(c.land==='jungle'&&d>120?.72:1)*take*company(H,px,pv,d>120?9:gap,seed)*(1-.94*hole)*(.02+.98*behind)||!free(px,pv,4))continue
   const deep=smooth(.2,.9,p)*smooth(line-2,line+24,d),a=aged(H,q,deep,hole,generation(px,pv,seed))
   if(d<150&&q()<H.dead*.01*(1+hole)){lost(px,pv,d,a.high);continue}
   if(!put(px,pv,p,d,a.high,a.wide,a.age==='old'?1.28:a.age==='young'?.62:1))continue
   // The young of an old tree come up where its crown ends. In a group two or three share one place.
   if(d<190)for(let k=a.age==='old'?2+Math.floor(3*q()):q()<.42?1+Math.floor(1.6*q()):0,t=q()*6.283;k>0;k--){
    t+=1.1+1.5*q();const o=(a.age==='old'?4.6+4.6*q():2.5+2.1*q()),u=px+o*Math.cos(t),w=pv+o*Math.sin(t),e=r.near(u,w);if(e<d0.clear||wet(u,w,4.5)||!free(u,w,4))continue
    put(u,w,p,e,a.age==='old'?.18+.36*q()*q()+.10*q():a.high*(.52+.46*q()),.84+.26*q(),.62)
   }
  }
 }
 // Shrubs and broad leaves close to the track, thinner behind. At the edge of a wood they stand thick, with
 // saplings between them, and run out into the grass.
 const g=c.land==='jungle'?3.1:3.9
 for(let z=r.box.y+4;z<z1-4;z+=g)for(let x=r.box.x+4;x<x1-4;x+=g){
  const px=x+g*q(),pv=-(z+g*q()),pick=q(),d=r.near(px,pv);if(d<6.6||d>(c.land==='shore'?120:84)||wet(px,pv,1.2)||!free(px,pv,1.5))continue
  const p=cover(px,pv,d),line=back(px,pv),thick=smooth(.40,.60,noise(px*.085+21,pv*.085+3)*.64+noise(px*.27,pv*.27+8)*.36)
  const hem=H.hem*Math.max(smooth(.12,.40,p)*smooth(line-9*thick-1,line+1,d)*(1-smooth(line+4,line+13,d)),.85*smooth(.03,.16,p)*(1-smooth(.36,.66,p)),.55*p*opened(H,px,pv,seed))*(.10+1.35*thick)
  if(pick<hem&&d>7.4){
   if(q()<.20&&d>d0.clear*.8){put(px,pv,Math.min(p,.5),Math.max(d,30),.13+.20*q(),.95+.3*q(),.5);continue}
   for(let k=1+Math.floor(2.8*q()),i=0;i<k;i++){const u=px+(i?2.6*(q()+q()-1):0),w=pv+(i?2.6*(q()+q()-1):0);if(r.near(u,w)<6.8||!free(u,w,1.5)||wet(u,w,1.2))continue;const n=H.brush[Math.floor(q()*H.brush.length)];add('scrub',u,w,(.55+(i?.9:2.1)*q()*Math.sqrt(q()))*(.8+.5*thick)*(.6+.4*lee(w))*(.62+.5*smooth(line-9,line+1,d))*(grows[n]??1),.06,n,false,1.15+.5*q())}
   continue
  }
  // In the open a shrub does not stand alone like a ball on a lawn: birds sow a thicket of one kind, high in the middle and low at its rim, and then there is grass for a long way.
  if(H.thicket){
   const n=noise(px*.043+9+seed,pv*.043)*.64+noise(px*.15,pv*.15)*.36,full=smooth(.63,.75,n);if(d>74||pick>.80*full*H.thicket||d<8+5*full)continue
   const k=H.brush[Math.floor(noise(px*.019+3,pv*.019+seed)*7.3)%H.brush.length];add('scrub',px,pv,(.5+.95*full+.7*q()*q())*(grows[k]??1),.06,k,false,1.2+.5*q());continue
  }
  const patch=clip((noise(px*.06+9,pv*.06)*.6+noise(px*.2,pv*.2)*.4-.25)/.5);if(d>(c.land==='shore'?120:62)||pick>d0.shrubs*(.35+1.5*patch)*(1-.5*smooth(22,60,d)))continue
  add('scrub',px,pv,(c.land==='jungle'?1.7:.9)+(c.land==='jungle'?2.6:1.3)*q()*q(),.05)
 }
 // Hedgerows: once a line of thorn, now with gaps where cattle push through, thicker places and trees that nobody cut.
 for(let n=0,made=0;n<240&&made<(low?Math.ceil(H.hedges*.6):H.hedges);n++){
  const R=c.route,i=6+Math.floor(q()*(R.length-14)),side=q()<.5?-1:1,out=24+42*q(),long=80+90*q(),bend=(q()-.5)*.006,dx=R[i+4][0]-R[i-4][0],dv=R[i+4][1]-R[i-4][1],m=Math.hypot(dx,dv)||1
  let x=R[i][0]+side*dv/m*out,v=R[i][1]-side*dx/m*out,a=Math.atan2(dv,dx)+(q()-.5)*1.1;const way:[number,number,number][]=[];let good=0
  for(let s=0;s<long;s+=1.25){a+=bend*1.25;x+=1.25*Math.cos(a);v+=1.25*Math.sin(a);way.push([x,v,a]);if(way.length%8===1&&r.near(x,v)>19&&!wet(x,v,6)&&free(x,v,3)&&cover(x,v,r.near(x,v))<.35)good++}
  if(good<way.length/8*.80)continue
  made++;let tree=6+Math.floor(12*q());const own=q()*90
  for(const [k,[hx,hv,ha]] of way.entries()){
   const u=hx+(q()-.5)*.9,w=hv+(q()-.5)*.9,d=r.near(u,w),full=noise(k*.085+own,3.3)*.68+noise(k*.31+own,9.1)*.32;if(d<17||wet(u,w,3)||!free(u,w,2))continue
   if(--tree<=0){tree=14+Math.floor(26*q());if(put(u,w,.3,Math.max(d,30),q()<.35?.40+.3*q():.78+.36*q(),1.12+.25*q(),1.1))continue}
   if(full<(c.land==='bluegrass'?.46:.36))continue
   const thick=smooth(.40,.70,full);add('scrub',u,w,(.75+1.75*thick)*(.72+.5*q()),.06,H.brush[Math.floor(q()*H.brush.length)],false,1.2+.4*q())
   if(thick>.5&&q()<.75){const o=(q()<.5?-1:1)*(1.1+1.1*q()),e=u-Math.sin(ha)*o,f_=w+Math.cos(ha)*o;if(r.near(e,f_)>17&&free(e,f_,2))add('scrub',e,f_,(.5+1.3*q())*(.6+.6*thick),.06,H.brush[Math.floor(q()*H.brush.length)],false,1.2+.4*q())}
  }
 }
 // Rows of trees along stretches of the track and the banks of the river.
 if(b.rows){
  const {kind,gap,off,share,size}=b.rows,R=c.route;let run=0,k=0
  // In the Alban hills a double row of cypresses leads up to a rise, four times on the way.
  const climbs=new Set<number>();if(c.land==='lavender'){
   const up:{i:number,j:number,k:number}[]=[];for(let i=20;i<R.length-60;i+=6){let j=i,l=0;while(j<R.length-6&&l<82){j++;l+=Math.hypot(R[j][0]-R[j-1][0],R[j][1]-R[j-1][1])}
    const bend=Math.hypot(R[j][0]-R[i][0],R[j][1]-R[i][1])/l,room_=[.05,.15,.25,.35,.45,.55,.65,.75,.85,.95].reduce((m,t)=>{const n=Math.round(i+(j-i)*t),dx=R[n+2][0]-R[n-2][0],dv=R[n+2][1]-R[n-2][1],w=Math.hypot(dx,dv)||1;return m+[-1,1].filter(s=>firm(R[n][0]+s*dv/w*off,R[n][1]-s*dx/w*off,2)&&!wet(R[n][0]+s*dv/w*off,R[n][1]-s*dx/w*off,3)).length},0)/20
    up.push({i,j,k:r.height(...R[j] as [number,number])-r.height(...R[i] as [number,number])+6*(bend-1)*8-70*(1-room_)})}
   up.sort((a,b)=>b.k-a.k);const took:typeof up=[];for(const u of up)if(took.length<4&&took.every(t=>u.i>t.j+80||u.j<t.i-80)){took.push(u);for(let i=u.i;i<=u.j;i++)climbs.add(i)}
  }
  for(let i=1;i<R.length-3;i++){
   run+=Math.hypot(R[i][0]-R[i-1][0],R[i][1]-R[i-1][1]);if(run<gap)continue
   run=0;k++;if(!climbs.has(i)&&noise(i*.0021*3+l.seed,4.2)<1-share-.08)continue
   const dx=R[i+2][0]-R[i-1][0],dv=R[i+2][1]-R[i-1][1],n=Math.hypot(dx,dv)
   const line=avenue?.[Math.floor(noise(i*.0043+l.seed*.7,8.6)*17)%avenue.length]
   for(const side of [-1,1]){const o=side*(off+.8*q()),x=R[i][0]+dv/n*o,v=R[i][1]-dx/n*o;if(r.near(x,v)<off-1.2||wet(x,v,3)||!(climbs.has(i)?firm:free)(x,v,2)||c.g.some(g=>g.k&&Math.hypot(g.p[0]-x,g.p[1]-v)<9))continue
    for(let j=plan.length-1;j>=0;j--)if(Math.hypot(plan[j].x-x,plan[j].z+v)<(plan[j].kind==='scrub'?1.5:gap*(room[c.land!]?.72:.55)))plan.splice(j,1)
    // One planting, one age. Storms have taken some: there is a hole, or a younger tree in it.
    const k_=q();if(k_<.12&&c.land!=='lavender'){if(q()<.4)dead.push({x,v,y:r.height(x,v)-.04,yaw:q()*6.283,size:.8+.5*q(),kind:1,lean:0});continue}
    const late=k_>.84?.34+.30*q():1;if(line){const n=q()<(late<1?.75:.14)?2:0;add(kind,x,v,(line[n+1] as number)*(.93+.13*q())*late,.12,line[n] as string,false,late<1?.9:1.06)}else add(kind,x,v,size*(.93+.13*q())*late)}
  }
 }
 const along_=l.strand?undefined:banks[c.land!];if(along_)for(let s=-430;s<430;s+=10.5)for(const side of [-1,1]){
  if(q()<(c.land==='alps'?.62:c.land==='heather'?.5:.3)||c.land==='heather'&&noise(s*.021+3,side*9+4)<.46)continue
  const [x,v]=f.at(s+3*q(),river.centre(s)+side*(river.wide(s)+6.5+2*q()));if(r.near(x,v)<14||!free(x,v,3))continue
  const [name,h]=deal(q(),...along_),a=aged(H,q,.35,0,generation(x,v,seed));if(room[c.land!])clear_(x,v,4.6);add('olive',x,v,h*a.high,.12,name,false,a.wide)
  // Seed that the water has washed up comes in one place: two or three beside the first.
  if(a.age!=='young'&&q()<.45)for(let k=1+Math.floor(2*q()),t=q()*6.283;k>0;k--){t+=1.4+q();const o=3+2.4*q(),u=x+o*Math.cos(t),w=v+o*Math.sin(t);if(r.near(u,w)>13&&!wet(u,w,3)&&free(u,w,3))add('olive',u,w,h*a.high*(.40+.45*q()),.12,name,false,.85+.3*q())}
 }
 // Olives were planted by hand, in lines seven metres apart. The lines lie across the slope.
 if(c.land==='lavender')for(let n=0,made=0;n<260&&made<(low?4:7);n++){
  const R=c.route,p=R[Math.floor(q()*R.length)],a=q()*6.283,d=30+34*q(),x=p[0]+d*Math.cos(a),v=p[1]+d*Math.sin(a);if(r.near(x,v)<27||!free(x,v,16)||wet(x,v,18))continue
  const gx=r.height(x+9,v)-r.height(x-9,v),gv=r.height(x,v+9)-r.height(x,v-9),turn=Math.atan2(gx,-gv)+.0001;made++
  for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){const e=i*7.2+q()*.9,o=j*7.2+q()*.9,u=x+e*Math.cos(turn)-o*Math.sin(turn),t=v+e*Math.sin(turn)+o*Math.cos(turn);if(q()<.10||r.near(u,t)<12.5||!free(u,t,2)||wet(u,t,4))continue
   clear_(u,t,5.2);add('olive',u,t,(q()<.42?6.4:5.3)*(.84+.3*q()),.10,q()<.42?'olive2':'olive3')}
 }
 // The places where a rider would stop: a bough across the way, and one tree alone on a rise.
 const R=c.route,metres=[0];for(let i=1;i<R.length;i++)metres.push(metres[i-1]+Math.hypot(R[i][0]-R[i-1][0],R[i][1]-R[i-1][1]))
 const along=(m:number)=>{let i=metres.findIndex(k=>k>=m);i=Math.min(R.length-3,Math.max(2,i));const dx=R[i+2][0]-R[i-2][0],dv=R[i+2][1]-R[i-2][1],n=Math.hypot(dx,dv)||1;return [R[i][0],R[i][1],dx/n,dv/n] as const},whole=metres[metres.length-1]
 const quiet=(x:number,v:number,far:number)=>c.g.every(g=>!g.k||Math.hypot(g.p[0]-x,g.p[1]-v)>far)
 // The ways that lead to a fence. A bough may hang over the ride behind the last one, long before the next.
 const leads=across[c.land!]?jumps.flatMap(g=>{let k=0,best=1e9;R.forEach((p,i)=>{const e=(p[0]-g.p[0])**2+(p[1]-g.p[1])**2;if(e<best){best=e;k=i}});let i=k;while(i>0&&metres[k]-metres[i]<64)i--;return R.slice(i,k+1)}):[]
 const bough=across[c.land!];if(bough)for(const [k,at] of bough.at.entries()){
  // Two on each side where there is room for them: the boughs meet above the rider.
  const own:[number,number][]=[]
  for(let j=0;j<40&&own.length<(bough.most??5);j++)for(const side of (j+k)%2?[1,-1]:[-1,1]){
   if(own.length>=(bough.most??5))break
   const [x,v,dx,dv]=along(at*whole+j*4),out=bough.side*(own.length?1.06:1),px=x+dv*side*out,pv=v-dx*side*out
   if(own.some(o=>Math.hypot(o[0]-px,o[1]-pv)<11.5)||!quiet(px,pv,21)||leads.some(p=>(p[0]-px)**2+(p[1]-pv)**2<12.8*12.8)||wet(px,pv,2.5)||!free(px,pv,bough.most?-1.6:3)||r.near(px,pv)<bough.side-.8)continue
   if(own.length&&Math.hypot(own[0][0]-px,own[0][1]-pv)>36)continue
   clear_(px,pv,own.length?5.2:7.4);const n=own.length;own.push([px,pv]);add('olive',px,pv,n?bough.h*(.80+.12*q()):bough.h,.12,n%2?'cherry1':bough.name,true)
  }
 }
 const alone=lone[c.land!];if(alone)for(const at of alone.at){
  let best=-1e9,spot:readonly [number,number]|undefined
  for(let j=0;j<14;j++){const [x,v,dx,dv]=along(at*whole+j*9),y=r.height(x,v)
   for(const ahead of [70,95])for(const side of [-34,-24,-16.5,16.5,24,34]){const px=x+dx*ahead+dv*side,pv=v+dv*ahead-dx*side,d=r.near(px,pv);if(d<14.5||d>46||wet(px,pv,5)||!free(px,pv,5)||!quiet(px,pv,46))continue
    const s=r.height(px,pv)-y+2.2*crest(px,pv)-.03*Math.abs(side);if(s>best){best=s;spot=[px,pv]}}}
  if(spot){const rest=plan.filter(p=>p.h===bough?.h);clear_(spot[0],spot[1],alone.clear??21);if(bough?.most)for(const p of rest)if(!plan.includes(p))plan.push(p);add('olive',spot[0],spot[1],alone.h,.12,alone.name)}
 }
 // Trees along the crest of a waterfall, growth on its ledges and at its foot.
 const wall=wallOf(r);if(wall)for(let i=0;i<(low?90:210);i++){
  const t=(q()-.5)*150,e=Math.abs(t),k=i%5,[x,v]=wall.at(t,k===0?-9-9*q():k===1?6+6*q():0);if(e<wall.W+(k<2?3:1.5))continue
  if(k===0){const kind=q()<b.dense.mix[1]*.8?'pine':q()<.5?'olive':'scrub';add(kind,x,v,(c.land==='jungle'?11:9)*(.6+.7*q()),.12,c.land==='alps'&&kind!=='scrub'?'spruce0':undefined)}else if(k===1){if(free(x,v,1))add('scrub',x,v,1.1+1.9*q(),.1)}
  else{const h=.12+.8*q(),p=wall.point(t,h);if(p)plan.push({kind:'scrub',x:p[0],y:p[1]-.35,z:p[2],h:.8+1.5*q()*(c.land==='jungle'?1.5:1),w:1.1+1.6*q(),yaw:q()*6.283,tint:.75+.5*q()})}
 }
 if(wall)for(let i=0;i<(low?70:230);i++){
  const t=(q()-.5)*215,e=Math.abs(t),top=q()<.66,[x,v]=wall.at(t,top?-8-62*q()*q():9+17*q());if(e<wall.W+(top?4:9)||wet(x,v,5)||r.near(x,v)<13||!free(x,v,4))continue
  {const [name,h]=c.land==='alps'?deal(q(),['spruce0',.7,17.5],['spruce1',.3,20]):c.land==='jungle'?deal(q(),['giant3',.24,30],['giant4',.42,17],['palm3',.34,20]):[undefined,b.dense.size];add(q()<b.dense.mix[0]?'olive':'pine',x,v,h*(c.land==='jungle'?.62:.72)*(.55+.75*q()),.12,name)}
 }
 // Old trees alone in the open.
 const old=veterans[c.land!];if(old)for(let n=0,made=0;n<400&&made<old.many;n++){
  const i=Math.floor(q()*R.length),t=q()*6.283,o=15+42*q(),x=R[i][0]+o*Math.cos(t),v=R[i][1]+o*Math.sin(t),d=r.near(x,v);if(d<14.5||d>58||wet(x,v,7)||!free(x,v,5)||!quiet(x,v,34)||cover(x,v,d)>.12||under.some(p=>Math.hypot(p.x-x,p.v-v)<70))continue
  made++;clear_(x,v,14);const [name,h]=old.names[Math.floor(q()*old.names.length)];add(kindOf(name),x,v,h*(.94+.22*q()),.12,name,true,1.22+.2*q());under.push({x,v,r:c.land==='alps'?2.2:3.2+2.2*q()})
 }
 for(let j=dead.length-1;j>=0;j--)if(plan.some(p=>p.kind!=='scrub'&&Math.abs(p.x-dead[j].x)<1.5&&Math.abs(p.z+dead[j].v)<1.5))dead.splice(j,1)
 for(const g of gardens)if(!wet(g.x,g.v,2)){if(g.name)clear_(g.x,g.v,3.4);add(g.kind,g.x,g.v,g.h,.12,g.name,g.near)}
 // No twig hangs into his face: a crown that comes lower than his helmet over the way turns another side to it, and a tree
 // that has none is not planted. Of all eight woods three trees did, two cherries and an olive.
 const clear=clearOf(r)
 for(let k=plan.length-1;k>=0;k--){const t=plan[k];if(t.kind==='scrub'||!t.name||r.near(t.x,-t.z)>14)continue
  let i=0;while(i<12&&hangs(r,clear,t.name,t.x,-t.z,t.h,1,t.yaw,3.4,1.4)){i++;t.yaw+=6.283/12}if(i>11)plan.splice(k,1)}
 return plan
}

// Why a plant stands where it stands: how likely it is at a place, from 0 to 1.
// `wood` is the cover of crowns, `d` metres to the ride, `wet` metres above the river, `slope` the fall of the land.
const stand:Record<string,(x:number,v:number,wood:number,d:number,wet:number,slope:number)=>number>={
 // The floor of a rainforest: ferns in banks, split leaves in the shade, lobster claws where light falls in, taro in the damp. Bare earth between.
 fronds:(x,v,wood,d,wet,slope)=>smooth(.46,.60,noise(x*.048+31,v*.048)*.65+noise(x*.17,v*.17+9)*.35+.12*Math.min(1,slope*4))*smooth(3.4,5.6,d),
 window:(x,v,wood,d)=>1.2*smooth(.50,.62,noise(x*.055+3,v*.055+71)*.65+noise(x*.19+4,v*.19)*.35)*smooth(.15,.45,wood)*smooth(4.6,7,d),
 heliconia:(x,v,wood,d)=>1.3*smooth(.55,.66,noise(x*.050+83,v*.050+15)*.65+noise(x*.21,v*.21+3)*.35+.07*smooth(20,8,d))*smooth(5.4,7.5,d)*(1-.7*smooth(.75,.97,wood)),
 taro:(x,v,wood,d,wet)=>smooth(.50,.64,noise(x*.060+7,v*.060+43)*.6+noise(x*.2+8,v*.2)*.4+.22*smooth(3,.6,wet))*smooth(4.2,6.2,d),
 // Poppies come where the soil was turned: in sheets as large as a room, thick in the middle, and then none for a long way.
 campo:(x,v,wood,d)=>1.5*smooth(.55,.67,noise(x*.034+19,v*.034+7)*.66+noise(x*.12+2,v*.12)*.34+.07*smooth(16,6,d))*smooth(3.0,4.6,d)*(1-smooth(.35,.7,wood)),
 // Lupins seed themselves down a slope: thick in the middle of a drift, single plants far out from it, and long stretches without any.
 lupin:(x,v,wood,d)=>{const drift=noise(x*.027+51,v*.027+9)*.62+noise(x*.095+6,v*.095)*.38,lone=noise(x*.33+17,v*.33+80);return (4.6*smooth(.475,.60,drift)*(.22+.78*smooth(.34,.56,noise(x*.19+4,v*.19+31)))+.5*smooth(.40,.50,drift)*smooth(.60,.72,lone))*smooth(3.6,6,d)*(1-smooth(.4,.75,wood))},
 // Bracken takes whole banks at the edge of a wood and leaves the closed shade and the mown ride alone.
 bracken:(x,v,wood,d,wet,slope)=>smooth(.55,.66,noise(x*.031+40,v*.031)*.7+noise(x*.11,v*.11+8)*.3+.16*Math.min(1,slope*4)+.10*smooth(.05,.3,wood)-.10*smooth(.5,.85,wood))*smooth(5.5,9,d)*smooth(.6,1.6,wet),
 // Dock follows wheels and hooves, nettles the rich soil under the first trees and along walls.
 dock:(x,v,wood,d)=>smooth(.66,.80,noise(x*.09+3,v*.09+51)*.55+noise(x*.33,v*.33)*.45)*smooth(3.2,4.6,d)*smooth(20,9,d)*(1-smooth(.3,.6,wood)),
 nettle:(x,v,wood,d)=>smooth(.60,.72,noise(x*.07+77,v*.07)*.65+noise(x*.27,v*.27+5)*.35)*smooth(.08,.25,wood)*smooth(5,8,d),
 thistle:(x,v,wood,d)=>smooth(.62,.78,noise(x*.055+13,v*.055+29)*.6+noise(x*.3+9,v*.3)*.4)*smooth(4.4,7,d)*(1-smooth(.1,.35,wood)),
 // Ling lies over a moor in mats as wide as a room, with grass between them.
 heather:(x,v,wood,d,wet)=>3.6*smooth(.44,.53,noise(x*.036+9,v*.036)*.62+noise(x*.13,v*.13+4)*.38)*smooth(4.2,7,d)*(1-smooth(.45,.8,wood))*smooth(.4,1.1,wet),
 rush:(x,v,wood,d,wet)=>smooth(2.6,.7,wet)*smooth(-.05,.12,wet)*smooth(.36,.55,noise(x*.13+21,v*.13))*smooth(4,6,d)*(1-.7*smooth(.4,.8,wood))
}
// Under cherries ferns stand in colonies, two kinds that keep to their own patches, tall in the middle and small at the edge.
// Out in the sun of the meadow there is none.
const shady=(k:number)=>(x:number,v:number,wood:number,d:number)=>2.6*smooth(.47,.60,noise(x*.062+5+k,v*.062+23)*.6+noise(x*.21+3,v*.21+k)*.4)*smooth(.28,.58,wood)*smooth(3.6,6.4,d)
const underCherries:typeof stand={fern:shady(0),fronds:shady(47)}
// Where people walk to a door the turf is thin. The ground and the blades of grass read the way to the
// track from the same map, so a path is drawn there as a narrower track of its own.
function tread(r:Relief){
 for(const o of rests.get(r)??[]){const R=Math.ceil(o.r/2)+2,ci=Math.round((o.x-r.x0)/2),cj=Math.round((-o.v-r.z0)/2);for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const a=ci+i,b=cj+j;if(a<0||b<0||a>=r.cx||b>=r.cz)continue
  const x=r.x0+2*a,v=-(r.z0+2*b),d=Math.hypot(x-o.x,v-o.v)+2.4*(noise(x*.31,v*.31)-.5),n=4*(b*r.cx+a);r.chart[n]=Math.min(r.chart[n],(.75+Math.max(0,d-o.r*.55)*1.15)*255/16)}}
 for(const line of footpaths.get(r)??[])for(let k=0;k+1<line.length;k++)for(let t=0;t<1;t+=.5){
  const x=line[k].x+(line[k+1].x-line[k].x)*t,v=line[k].v+(line[k+1].v-line[k].v)*t,ci=Math.round((x-r.x0)/2),cj=Math.round((-v-r.z0)/2)
  for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const a=ci+i,b=cj+j;if(a<0||b<0||a>=r.cx||b>=r.cz)continue;const d=Math.hypot(r.x0+2*a-x,r.z0+2*b+v),n=4*(b*r.cx+a);r.chart[n]=Math.min(r.chart[n],(.55+d*1.75)*255/16)}
 }
}
// Of the built trees near the lens as many stand behind it as before it, and inside a wood that is a third of a picture's work.
// They throw no shadow of their own, so those that lie wholly behind him or out to the side need not be drawn.
function aheadOnly(root:T.Object3D){
 root.traverse(o=>{
  const close=o.userData.close as ((camera:T.Camera,limit:number,most:number)=>void)|undefined;if(!close)return
  const kinds=new Map<T.InstancedBufferAttribute,T.Mesh[]>(),way=new T.Vector3();let known=0
  o.userData.close=(camera:T.PerspectiveCamera,limit:number,most:number)=>{
   close(camera,limit,most);if(!limit)return
   if(known!==o.children.length){known=o.children.length;kinds.clear();for(const e of o.children as T.Mesh[])if(/^(Leaves|Wood|Boughs) · /.test(e.name)){const at=e.geometry.attributes.place as T.InstancedBufferAttribute;kinds.set(at,[...kinds.get(at)??[],e])}}
   way.set(0,0,-1).applyQuaternion(camera.quaternion);const long=Math.hypot(way.x,way.z);if(long<.5)return
   const fx=way.x/long,fz=way.z/long,half=1/Math.max(.2,camera.projectionMatrix.elements[0])/long,slant=Math.hypot(1,half),{x,z}=camera.position
   for(const [place,meshes] of kinds){
    const g=meshes[0].geometry as T.InstancedBufferGeometry,P=place.array,Q=g.attributes.shape.array,D=g.attributes.dye0.array,few=meshes.find(e=>e.name.startsWith('Boughs'))?.geometry as T.InstancedBufferGeometry|undefined,inner=few?.instanceCount??0;let n=0,below=0
    for(let i=0;i<g.instanceCount;i++){
     const a=P[4*i]-x,b=P[4*i+2]-z,on=a*fx+b*fz,out=Math.abs(a*fz-b*fx),reach=2+.62*Math.max(Q[4*i+1],Q[4*i+3])+.15*Q[4*i];if(on<-reach||(out-on*half)/slant>reach)continue
     if(n<i){for(let j=0;j<4;j++){P[4*n+j]=P[4*i+j];Q[4*n+j]=Q[4*i+j]}for(let j=0;j<3;j++)D[3*n+j]=D[3*i+j]}n++;if(i<inner)below++}
     // The thin boughs are only for the first of the list, those who stand nearest.
    for(const e of meshes){const many=e.geometry===few?below:n;(e.geometry as T.InstancedBufferGeometry).instanceCount=many;e.visible=many>0}}
  }})
}
// Plants around the rider in three levels of detail.
// What does not grow in the shade of a room, and two whose smooth leaves are white mirrors where a spot of sun hits them there.
const sunny=/^(heliconia|campo|lupin|thistle|heather|rush|dock|window|taro)$/,gloss=/^(window|taro)$/
// To compare: with it all herbs are written down for every place of the lens.
export const herbsAtOnce={on:false}
export function ground(sc:T.Scene,r:Relief,wood:(x:number,v:number)=>number,fields:readonly Field[],low:boolean){
 const {b,c}=r,kinds:string[]=[...new Set(b.herbs.map(h=>h[0])),...(fields.length?['lavandin']:[])],rows=kinds.length-1,width=9,sown=c.land!=='blossom'&&c.land!=='jungle'&&b.herbs.some(h=>stand[h[0]]),range=low?sown?4:3:5,grid=2*range+3,amount=low?sown?84:52:c.land==='shore'?104:c.land==='blossom'?90:116,capacity=grid*grid*amount
 // Each kind has room for as many as can stand that near, all of them of this kind. Each level had room for the whole country before: thirty
 // million bytes here, as many on the card, and again for the shadows. Whoever finds the finer level full (a long lens does that) takes the next one.
 const within=(metres:number)=>Math.ceil(Math.min(capacity,(2*metres/width+2)**2*amount)),rooms=[within(low?0:9),within(low?9:20),Math.ceil(Math.min((2*range+1)**2*amount,1.2*Math.PI*(range*width)**2/width**2*amount))]
 const live=undergrowth(sc,kinds,rooms,low);if(!live)return
 const roots=new Float32Array(16*capacity),tints=new Float32Array(3*capacity),kind=new Uint8Array(capacity),cells=Array.from({length:grid*grid},()=>({x:Infinity,v:Infinity})),wrap=(n:number)=>(n%grid+grid)%grid
 const matrix=new T.Matrix4(),size=new T.Vector3(),lean=new T.Matrix4(),seen=new T.Vector3(Infinity,0,0);let hx=0,hv=0,rx=0,rv=0,away=false,oa=Infinity,ob=Infinity,stale=true
 const laid={x:0,y:0,z:0,hx:0,hv:0,inner:Infinity,outer:0}
 const {r:river,f,l}=riverOf(c)!,reeds=kinds.indexOf(kinds.includes('rush')?'rush':'tall'),moor=c.land==='heather',west=c.land==='alps',japan=c.land==='blossom',habit=(k:string)=>japan?underCherries[k]:k==='heather'&&!moor?undefined:stand[k],planned=!japan&&b.herbs.some(h=>habit(h[0])),
  high=(x:number,v:number)=>r.height(x,v)-r.level[Math.min(r.h.length-1,Math.max(0,Math.round((-v-r.z0)/step)*r.nx+Math.round((x-r.x0)/step)))]
 const drift=driftOf(r)
 // Beside the way through the lavender it stands nearer than in the other fields.
 const own=fields.filter(f=>'berth' in f),near_=(x:number,v:number)=>own.length>0&&r.near(x,v)>4.9&&rowAt(own,x,v)!==undefined
 function fill(a:number,e:number){
  const index=wrap(a)*grid+wrap(e),cell=cells[index];if(cell.x===a&&cell.v===e)return false
  cell.x=a;cell.v=e
  const q=rand(Math.imul(a,12255671)^Math.imul(e,349125177)^l.seed*7717);let x=0,v=0,main=0
  for(let i=0;i<amount;i++){
   if(i%5===0){
    // One kind leads in every drift, others mix in. The straight way to a fence stays as open as the ride.
    x=(a+q())*width;v=(e+q())*width
    const shade=wood(x,v),near_=planned?c.g.reduce((m,g)=>g.k?Math.min(m,Math.hypot(x-g.p[0],v-g.p[1])):m,99):99,lane=planned?c.g.reduce((m,g)=>{if(!g.k)return m;const a=x-g.p[0],e=v-g.p[1],k=-(a*g.d[0]+e*g.d[1]);return k>0&&k<58?Math.min(m,Math.abs(a*g.d[1]-e*g.d[0])+3*smooth(42,58,k)):m},99):99,off=planned?Math.min(r.near(x,v),lane)*smooth(9,17,near_):japan?r.near(x,v):0,wet=planned?high(x,v):0,own_=inRoom(r,x,v),fall=planned?Math.hypot(r.height(x+2,v)-r.height(x-2,v),r.height(x,v+2)-r.height(x,v-2))/4:0
    const w=b.herbs.map(([kind,share,,at],k)=>habit(kind)?share*1.25*Math.max(drift?drift(kind,x,v,off):0,habit(kind)!(x,v,shade,off,l.strand?9:wet,fall)*(gloss.test(kind)?1-.9*own_:1),own_*smooth(2.6,4.4,off)*(.35+.5*shade)*Number(!sunny.test(kind))):share*Math.max(.04,1-1.5*Math.abs(at-shade))*(.12+2.2*smooth(.36,.74,noise(x*.075+k*31.7,v*.075+k*7.1))));let p=q()*Math.max(w.reduce((m,n)=>m+n,0),planned?.22:0);main=0
    while(main<w.length&&(p-=w[main])>0)main++
    if(main===w.length)main=planned?-1:main-1
   }
   const t=index*amount+i;const loose=main<0||['bracken','thistle'].includes(b.herbs[main]?.[0])||!planned?3:moor&&b.herbs[main][0]==='heather'?.85:1.5;let u=x+loose*(q()+q()-1),o=v+loose*(q()+q()-1),row:ReturnType<typeof rowAt>;if(fields.length){const e1=(a+(i*.7548776662+.13*q())%1)*width,e2=(e+(i*.5698402910+.37)%1)*width;row=rowAt(fields,e1,e2);if(row){u=row[0];o=row[1]}}const lost=!row&&fields.length>0&&rowAt(fields,u,o)!==undefined
   const y=r.height(u,o),d=r.near(u,o);let k=q()<.82||planned?main:Math.floor(q()*b.herbs.length);const none=k<0;if(none)k=0
   const wild=.6+.4*noise(u*.11+3,o*.11),open=none?0:c.land==='shore'?smooth(4.5,9,d):smooth(2.15,3.6,d+.7*(noise(u*.9,o*.9)-.5));let s=b.herbs[k][2]*(.62+.66*q())*wild*Math.min(1,.35+open*.75)*Number(open>.08)
   if(!l.strand){const [m,n]=f.local(u,o),far=Math.abs(n-river.centre(m))-river.wide(m);if(y<r.level[Math.round((-o-r.z0)/step)*r.nx+Math.round((u-r.x0)/step)]+.05)s=0;else if(far<3.2&&reeds>=0&&q()<.6&&d>7){k=reeds;s=kinds[reeds]==='rush'?.9+.5*q():1.35+.5*q()}}
   else{const sea=o-l.strand;if(sea>-15||y<.35)s=0;if(noise(u*.05,o*.05+5)<.33)s*=Number(q()<.1)}
   if(r.kept(u,o)>.2)s=0
   if(row)s=row[2]&&(r.near(u,o)>berth||near_(u,o))?.86+.30*q():0;else if(lost)s=0
   if(japan&&underCherries[b.herbs[k][0]])s*=.42+1.05*smooth(.38,.68,noise(u*.34+9,o*.34))
   const sx=(r.height(u+.4,o)-y)/.4,sz=(r.height(u,o-.4)-y)/.4,flat=b.herbs[k][0]==='leaves'||b.herbs[k][0]==='petals'
   matrix.makeRotationY(q()*6.283).scale(size.set(1,flat?1:.82+.42*q(),1).multiplyScalar(Math.max(.01,s)))
   // Ling is a low cushion, wider than it is high, and the cushions grow into each other.
   if(moor&&!row&&b.herbs[k][0]==='heather')matrix.scale(size.set(1.42,.74,1.42))
   lean.set(1,0,0,0,sx,1,sz,0,0,0,1,0,0,0,0,1);matrix.premultiply(lean).setPosition(u,y-(s<.05?.4:.006),-o);matrix.toArray(roots,16*t)
   kind[t]=row?rows:kinds.indexOf(b.herbs[k][0]);const z=.80+.36*q(),w1=.94+.12*q();tints.set([z*w1,z,z/w1],3*t)
   // Ling late in its season: mauve, and brown where it has gone over.
   // Montana in June: each lupin its own blue, some faded, one in thirty nearly white. The yellow suns of balsamroot stand in sheets between them.
   if(west&&b.herbs[k][0]==='lupin'){const own=q(),old=q();if(own>.967)tints.set([z*1.7,z*1.62,z*1.22],3*t);else tints.set([z*(.82+.30*own+.12*old),z*(.84+.12*old),z*(1.20-.24*old)],3*t)}
   if(west&&b.herbs[k][0]==='meadow'&&noise(u*.045+17,o*.045+61)>.46)tints.set([z*1.24,z*.96,z*.20],3*t)
   if(moor&&b.herbs[k][0]==='heather'&&!row){const over=smooth(.42,.70,noise(u*.16+31,o*.16)*.7+.3*q());tints.set([z*(.80-.16*over),z*(1.02+.02*over),z*(.70-.30*over)],3*t)}
  }
  return true
 }
 function round_(x:number,v:number){
  const a=Math.floor(x/width),e=Math.floor(v/width);hx=x;hv=v
  if(a!==oa||e!==ob){oa=a;ob=e;for(let i=a-range;i<=a+range;i++)for(let j=e-range;j<=e+range;j++)if(fill(i,j))stale=true}
  // A new row of squares at once took as long as half a picture. So the ring outside the range is laid out in advance, one square
  // to a picture, those first that he will reach first.
  let least=Infinity,i_=0,j_=0
  for(let i=-range-1;i<=range+1;i++)for(let j=-range-1;j<=range+1;j+=Math.abs(i)>range?1:2*range+2){
   const cell=cells[wrap(a+i)*grid+wrap(e+j)];if(cell.x===a+i&&cell.v===e+j)continue
   const near=Math.max(i>range?(a+1)*width-x:i< -range?x-a*width:0,j>range?(e+1)*width-v:j< -range?v-e*width:0)+Math.hypot((a+i+.5)*width-x,(e+j+.5)*width-v)*.01
   if(near<least){least=near;i_=a+i;j_=e+j}
  }
  if(least<Infinity)fill(i_,j_)
 }
 return {update(s:Float32Array){
   rx=s[1];rv=s[2];live.step(s[0]);if(!away)round_(rx,rv)
  },
  select(camera:T.PerspectiveCamera){
   // The plants stand round the rider, unless somebody looks from farther away than any camera that rides along: then round that lens.
   const at=camera.position,gone=(at.x-rx)**2+(at.z+rv)**2>484;if(gone)round_(at.x,-at.z);else if(away){round_(rx,rv);stale=true}away=gone
   if(!stale&&(at.x-seen.x)**2+(at.y-seen.y)**2+(at.z-seen.z)**2<.0625)return
   seen.copy(at);const moved_=stale;stale=false
   // On Performance single herbs go before they are a dark pixel each. Where they grow in stands, as bracken does, the stand is what one sees, and it stays.
   // In a room they stand twice as thick and in the shade, so the finest forms end sooner.
   const lens=(1+.35*inRoom(r,at.x,-at.z))/Math.max(.35,camera.projectionMatrix.elements[5]/2.36),fine=planned&&c.land!=='alps',near=(low?0:(fine?6:3.9)/lens)**2,mid=(low?(fine?8:6):(fine?16:10.5)/lens)**2,far=(low&&!sown?14:range*width-1.5)**2,start=(low&&!sown?6:range*width-13)**2
   const thins=planned?900:400,larger=planned?1.22:1.34,count=live.levels.map(()=>[0,0,0])
   const put=(i:number,level:number,k:number,sign=1)=>{
    const full=count[kind[i]];if(full[level]>=rooms[level])return
    const {m,season}=live.levels[kind[i]][level],n=full[level]++,data=m.instanceMatrix.array,o=16*i
    for(let j=0;j<12;j++)data[16*n+j]=roots[o+j]*k
    for(let j=12;j<16;j++)data[16*n+j]=roots[o+j]
    for(let j=0;j<3;j++)season.array[3*n+j]=tints[3*i+j]
    if(sign<0){season.array[3*n]*=-1;if(i%5>(planned?2:1))season.array[3*n+1]*=-1}
   }
   const sent=(k:number,j:number)=>{const {m,season}=live.levels[k][j];m.count=count[k][j];m.visible=m.count>0;m.instanceMatrix.clearUpdateRanges();season.clearUpdateRanges();if(m.count){m.instanceMatrix.addUpdateRange(0,16*m.count);season.addUpdateRange(0,3*m.count)}m.instanceMatrix.needsUpdate=season.needsUpdate=true}
   const shrunk=(r2:number)=>{const g=clip((far-r2)/(far-start));return g*g*(3-2*g)}
   // Plants stand up to three metres outside of their square.
   const spare=width/2+3.1,beside=(q:{x:number,v:number},x:number,v:number)=>Math.hypot(Math.max(0,Math.abs((q.x+.5)*width-x)-spare),Math.max(0,Math.abs((q.v+.5)*width-v)-spare))
   // The two finer forms, a few hundred plants close to the lens.
   let full=herbsAtOnce.on
   for(let e=0;e<cells.length&&!full;e++){
    if(beside(cells[e],at.x,-at.z)**2>=mid)continue
    for(let i=e*amount;i<(e+1)*amount;i++){
     const o=16*i,x=roots[o+12],y=roots[o+13],z=roots[o+14],r2=(x-hx)**2+(z+hv)**2,d2=(x-at.x)**2+(y-at.y)**2+(z-at.z)**2;if(d2>=mid||r2>=far||Math.abs(roots[o+5])<.04)continue
     const k=shrunk(r2);if(k<.03)continue
     let level=d2<near?0:1;const all=count[kind[i]];while(level<2&&all[level]>=rooms[level])level++
     if(level>1){full=true;break}
     put(i,level,k)
    }
   }
   if(full){
    // A long lens wants finer forms than there is room for. Then all are written down for this one place.
    for(const l of count)l.fill(0)
    for(let i=0;i<capacity;i++){
     const o=16*i,x=roots[o+12],y=roots[o+13],z=roots[o+14],r2=(x-hx)**2+(z+hv)**2;if(r2>=far||Math.abs(roots[o+5])<.04)continue
     const d2=(x-at.x)**2+(y-at.y)**2+(z-at.z)**2,all=count[kind[i]];let level=d2<near?0:d2<mid?1:2;while(level<2&&all[level]>=rooms[level])level++
     const thin=level===2&&d2>thins,k=shrunk(r2)*(thin?larger:1);if(k<.03||thin&&i%5>(planned?2:1))continue
     put(i,level,k)
    }
    laid.inner=Infinity;live.levels.forEach((l,k)=>l.forEach((_,j)=>sent(k,j)));return
   }
   live.levels.forEach((_,k)=>{sent(k,0);sent(k,1)})
   // The last form, thousands: they are written down for a place and a metre and a half around it, and the shader does the rest.
   const [a,b,e]=live.ring,inner=Math.sqrt(mid),outer=Math.sqrt(far);a.set(at.x,at.y,at.z,mid);b.set(hx,-hv,start,far);e.set(thins,larger,0,0)
   if(!moved_&&Math.hypot(at.x-laid.x,at.y-laid.y,at.z-laid.z)+laid.inner<=inner&&Math.hypot(hx-laid.hx,hv-laid.hv)+outer<=laid.outer)return
   laid.x=at.x;laid.y=at.y;laid.z=at.z;laid.hx=hx;laid.hv=hv;laid.inner=Math.max(0,inner-1.5);laid.outer=outer+1.5
   const from=laid.inner**2,to=laid.outer**2
   for(let i=0;i<capacity;i++){
    if(i%amount===0&&beside(cells[i/amount|0],hx,hv)>=laid.outer){i+=amount-1;continue}
    const o=16*i,x=roots[o+12],y=roots[o+13],z=roots[o+14];if((x-hx)**2+(z+hv)**2>=to||Math.abs(roots[o+5])<.04||(x-at.x)**2+(y-at.y)**2+(z-at.z)**2<from)continue
    put(i,2,1,-1)
   }
   live.levels.forEach((_,k)=>sent(k,2))
  }}
}

// Leaves, petals, seeds or fine rain in the air around the lens.
function adrift(root:T.Object3D,b:Biome,sun:T.Vector3,key:T.Vector3,fill:number,clock:T.IUniform,low:boolean){
 if(!b.drift)return
 const mode=['leaves','petals','pollen','mist','spray'].indexOf(b.drift),n=Math.round([240,1150,420,380,240][mode]*(low?.4:1)),g=new T.InstancedBufferGeometry(),q=rand(515),a=new Float32Array(4*n)
 for(let i=0;i<4*n;i++)a[i]=q()
 g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2]);g.setAttribute('seed',new T.InstancedBufferAttribute(a,4));g.instanceCount=n
 const ink=[[V(.36,.135,.030),V(.50,.33,.045)],[V(.86,.62,.68),V(.90,.78,.80)],[V(.9,.82,.55),V(.95,.92,.8)],[V(.8,.85,.85),V(.7,.8,.6)],[V(.85,.88,.9),V(.85,.88,.9)]][mode]
 const m=new T.ShaderMaterial({name:'Adrift',transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{clock,sun:{value:sun},key:{value:key},fill:{value:fill},one:{value:ink[0]},two:{value:ink[1]}},
  vertexShader:`attribute vec4 seed;uniform float clock;varying vec2 p_;varying float tone,face,near_;uniform vec3 sun;
   void main(){vec3 box=vec3(${mode===1?'44.,13.,44.':mode<2?'34.,13.,34.':'26.,8.,26.'});float t=clock*(.7+.6*seed.w);
    vec3 at=seed.xyz*box+vec3(${mode<2?'.9':'.25'}*t+.7*sin(t*.9+seed.w*40.),${mode<2?'-.62':mode===3?'-.05':'.06'}*t+.25*sin(t*1.7+seed.x*30.),.45*t+.6*cos(t*.7+seed.y*37.));
    vec3 c=cameraPosition;at=mod(at-c+box*.5,box)-box*.5+c;vec4 v=viewMatrix*vec4(at,1.);
    float s=${['.027','.0165','.0065','.0055','.006'][mode]}*(.7+.6*seed.w);float a=t*${mode<2?'2.6':'.3'}+seed.x*6.28,e=t*${mode<2?'1.9':'.2'}+seed.y*6.28;vec2 o=position.xy*vec2(1.,${mode===0?'.8':mode===1?'.7':'1.'});
    ${mode<2?'vec3 u=vec3(cos(a),sin(a)*cos(e),sin(a)*sin(e)),w=vec3(-sin(a),cos(a)*cos(e),cos(a)*sin(e));v.xyz+=(u*o.x+w*o.y)*s;face=abs(dot(normalize(cross(u,w)),(viewMatrix*vec4(sun,0.)).xyz));':'v.xy+=o*s;face=pow(max(0.,dot(normalize(at-c),sun)),3.);'}
    p_=position.xy;tone=seed.z;near_=smoothstep(.5,1.6,-v.z)*smoothstep(${mode===1?'22.,14.':mode<2?'17.,11.':'13.,8.'},-v.z);gl_Position=projectionMatrix*v;}`,
  fragmentShader:`varying vec2 p_;varying float tone,face,near_;uniform vec3 key,one,two;uniform float fill;
   void main(){${mode===0?`// Lobes along both sides, a stalk, a dark vein down the middle.
    float t_=p_.x*.5+.5,wide_=.52*pow(max(0.,sin(3.14*pow(t_,.8))),.7)*(1.+.24*sin(t_*25.+tone*9.)*step(.4,fract(tone*7.)))+.03,r=abs(p_.y)/wide_;if(r>1.)discard;`:'float r=length(p_);if(r>1.)discard;'}vec3 c=mix(one,two,tone)*${mode===0?'(.55+.6*fract(tone*13.))*(1.-.35*smoothstep(.12,.0,r))':'1.'}*.3183*(key*${mode<2?'(.25+.9*face)':'(.10+3.2*face)'}+fill);gl_FragColor=vec4(c,${mode<2?'smoothstep(1.,.8,r)':'smoothstep(1.,.1,r)*'+['0','0','.75','.5','.45'][mode]}*near_);
   #include <colorspace_fragment>
   }`})
 m.userData.emitter=true;const o=new T.Mesh(g,m);o.name='Adrift';o.frustumCulled=false;o.renderOrder=8;root.add(o)
}
// In parts, see view/parts.ts: all at once it holds the page for seconds.
// The plants beside the way as the runner of web/view/passing.ts knows shrubs: a place, a height and one mass.
export const beside=(r:Relief,low:boolean)=>companyOf(r,low).filter(f=>!f.over).map(f=>({x:f.x,z:-f.v,h:f.tall/.86,w:kinds[f.kind].wide*f.s*1.9,yaw:0,kind:'scrub'}))
export function* wildLand(sc:T.Scene,c:Course,low:boolean){
 draftsAhead(c,low)
 const r=relief(c)!,{b}=r,root=new T.Group(),sun=landSun(c.land!).normalize(),rig=rigFor(c),key=V(...rig.tint).multiplyScalar(rig.sun),clock={value:0},focus={value:V()};root.name='Countryside';sc.add(root)
 // People first, then the woods around them.
 // What is left clear for a balloon or for smoke lies down the wind of this land and not of the last one. Otherwise it would
 // fly over trees, and no wood that was planned ahead (nature/of-land.ts) would fit.
 setWind(c.land)
 const homes=settle(root,r,sun,low),own=planOf(c.land),also=alsoOf(c.land),before=homes.keep.length;for(const o of [own,...also])o?.claim?.(r,homes.keep,homes.trees,low);claimHuts(r,homes.keep);yield;const grown=growRooms(r,[...homes.solid.map(o=>({x:o.x,v:-o.z,r:o.w+1})),...homes.keep.slice(before),...homes.keep.filter(k=>(k as Spot).field)],homes.keep,low)
 yield
 const fields=[...widened(r,homes.fields,homes.keep),...through(r,sown[c.land!]??[],wayOf(r).point,homes.keep)],yard=plantVines(r,[...homes.solid.map(o=>({x:o.x,v:-o.z,r:o.w+1})),...homes.keep.slice(before),...[...grown.plants,...grown.reach].filter(p=>p.kind!=='scrub').map(p=>({x:p.x,v:-p.z,r:1.5}))],homes.keep,fields),meadows=pastures(r,homes.keep),stud=c.land==='bluegrass'||c.land==='alps'?paddocks(r,homes.keep):[]
 yield
 const near=wayside(root,r,low);yield;const plan=woods(r,homes.keep,[...homes.trees,...near.pines.map(o=>({...o,near:true}))],low);plan.push(...grown.plants,...grown.reach);deadwood.get(r)?.push(...grown.dead)
 yield
 const {map,wood}=survey(r,[...plan.map(p=>({x:p.x,z:p.z,w:p.w,h:p.h})),...homes.solid],sun);tread(r);narrow(r);trunks(r,plan);yield;while(drafting(c,low,'banks')&&!pressed())yield;yield* roomsInParts(root,r,clock,low);revetment(root,r,low);beachHuts(root,r,low);yield
 const tiles=groundTiles(root,r,groundMaterial(r,sun,focus,clock,low),low);tiles(c.spawn[0],-c.spawn[1])
 yield;while(drafting(c,low,'fences')&&!pressed())yield;dressFences(root,r,low);draftsAway();startBox(root,r,clock,low);yield;dryFeet(r);stones(root,r,homes.keep,sun,key,rig.sky,clock,low);rockWall(root,r,low);yield;const photo=ranged(c.land)?skyPlate(c,sun):undefined,range=photo&&peaks(root,r,photo,rig,sun,clock,low);root.userData.homes=homes.homes;root.userData.herds=meadows
 yield
 const dye=new T.Color(),wave=forest(root as unknown as T.Scene,plan,'wild-'+c.land,false,{name:'Trees',tint:p=>dyeOf(c.land!,p,dye),strand:riverOf(c)!.l.strand})
 yield
 const relics=relicsOf(root,r,low,({jungle:1,autumn:.8,heather:.7,blossom:.6,alps:.45,bluegrass:.45} as Record<string,number>)[c.land!]??.1)
 yield
 const plants=ground(sc,r,wood,fields,low)
 yield
 lavender(root,r,fields,clock,low,sun);yield;vines(root,r,yard,clock,low);if(c.land==='lavender')flutter(root,r,fields,sun,key,rig.sky,clock,focus,low);wisteria(root,r,clock,focus,sun,key,rig.sky,low);aheadOnly(root);skylights(root,sun,clock,({jungle:1.6,autumn:1.4,bluegrass:1.4,alps:1.05,shore:.9} as Record<string,number>)[c.land!]??1.1,c.land==='shore'?.40:.60)
 const hoofs:Impression[]=[],rags=ragsOf(r),blades=b.blade.cover>0?(sunny:T.Vector3)=>standing(sc,r,hoofs,low,sunny,fields.length||rags.length?tilled(r,[...fields,...yard?.bare??[],...rags]):undefined):undefined;void map
 let tick=0
 const life=wildLife(root,r,meadows,key,rig.sky,clock,low)
 yield
 const flushed=resting(root,r,clock,low,[...homes.keep,...meadows.map(m=>({x:m.x,v:m.v,r:15}))],near.perches),herd=mares(root,r,stud,clock,low);yield;const moment=own?.raise({root,r,way:wayOf(r),sun,key,sky:rig.sky,clock,low});const others=also.map(o=>o.raise({root,r,way:wayOf(r),sun,key,sky:rig.sky,clock,low}));root.userData.moment=moment??herd?.moment;root.userData.band=herd?.moment;life.roam(V(c.spawn[0],2,-c.spawn[1]));herd?.roam(V(c.spawn[0],2,-c.spawn[1]))
 const litter=({autumn:'leaves',blossom:'petals',jungle:'litter',heather:'litter'} as const)[c.land as 'autumn'],kick=litter&&kickUp(root,litter,(x,v)=>r.height(x,v),sun,key,rig.sky,clock,low)
 yield;tiles.join();yield* joinPlace(root)
 // While each thing is still a mesh of its own: where the lens beside him has to go round it (web/view/passing.ts).
 // The plants beside the way (nature/company.ts) lie in one batch, so their places are told: each one mass, as a shrub is.
 runner(root,c,[...plan,...beside(r,low)],roster)
 yield;standsIn(c,sc.userData.landThings=yield* standingIn(root,c,plan,roster));yield
 const see=sight(root),drawn=gatherPlaces(root),eye=leafEye(sc,r)
 return {root,blades,wild:plants&&{select:(camera:T.PerspectiveCamera)=>{see(camera.position,camera.projectionMatrix.elements[5]);eye(camera);plants.select(camera);relics?.select(camera);tiles(camera.position.x,camera.position.z);life.roam(camera.position);herd?.roam(camera.position);moment?.roam?.(camera.position);for(const o of others)o?.roam?.(camera.position);drawn()}},
  // Water and air want the fog and sky, which are set up after the ground.
  finish(){wildWater(sc,root,r,sun,key,rig.sky,clock,low,range);flakes(root,r,sun,key,rig.sky,clock,low);waterfall(root,r,key,rig.sky,clock,sun,low);haze(root,r,sc,sun,key,clock,low);sunbeams(root,r,plan,sun,key,clock,shaftsOf(r),({jungle:2.2,autumn:1.15,blossom:.55,heather:.7,alps:.5,bluegrass:.6} as Record<string,number>)[c.land!]??0,low);if(b.drift==='petals')petals(root,r,plan,sun,key,rig.sky,clock,low);else adrift(root,b,sun,key,rig.sky,clock,low)
   // None of this throws a shadow. The empty picture that the large shadow map is filled with (sun-shadow.ts) can do without it.
   for(const o of root.children)if(/^(Far mountains|Steam of the crater|Waterfall|Water at the stones|Adrift|Mist|Sunbeams|Kicked up)$/.test(o.name))o.userData.horizon=true},
  // Under the crowns leaves and petals fly from the hooves. In the open there are none: thrown.ts throws soil and torn grass there.
  tread(m:Impression){if(kick&&wood(m.x,m.v)>.16)kick.strike(m);hoofs.push(m);if(hoofs.length>400)hoofs.splice(0,200)},settle(){kick?.clear();hoofs.length=0},
  step(s:Float32Array){tick=s[0];clock.value=tick/120;focus.value.set(s[1],s[33],-s[2]);follow(s);life.meet(s);herd?.meet(s);moment?.step(tick/120,s);for(const o of others)o?.step(tick/120,s);flushed(s);wave(tick);plants?.update(s);homes.step?.(tick/120)}}
}
void trailOf
