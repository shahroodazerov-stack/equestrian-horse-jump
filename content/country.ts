// Cross-country landscapes. Every track runs over the same rolling ground as
// the simulation, in a different part of it, and crosses its river at two
// hollows where the ground lies level enough for water to stand.
import {gate,groundAt,lazyList,len,late,length,terrain,ways,type Course,type Gate,type P,type Step} from './courses'

export type Land={id:string,city:string,region:string,flag:string,name:string,line:string,length:string,
 // Two hollows on the river. Beach tracks follow a level strand instead.
 a:P,b:P,strand?:number,flip?:1|-1,seed:number}
export const lands:readonly Land[]=[
 // Each stands on the ground of a real cross-country venue.
 {id:'alps',city:'Kalispell',region:'Montana',flag:'us',name:'Flathead Valley',line:'Big timber tables with something narrow behind them. A step up to a narrow log at 4, a treble at 14, a double at 18.',length:'',a:[116,814],b:[290,516],seed:3},
 {id:'jungle',city:'Deodoro',region:'Rio de Janeiro',flag:'br',name:'Atlantic forest',line:'Seven questions and little room between them. The hardest is 13: a hedge, then two arrowheads. A corner at 19.',length:'',a:[684,1658],b:[514,1388],flip:-1,seed:11},
 {id:'shore',city:'Burnham Market',region:'North Norfolk',flag:'gb',name:'Norfolk shore',line:'Short and fast. Hedges along the surf, a double on the sand at 8, two turns to a narrow brush in the dunes.',length:'',a:[1660,1942],b:[1900,1676],strand:1856.5,seed:5},
 {id:'autumn',city:'Stamford',region:'Lincolnshire',flag:'gb',name:'Burghley park',line:'The hardest of the eight. A log above a drop into the water at 7, rail, ditch and narrow log at 13, a treble at 15.',length:'',a:[278,1652],b:[110,1382],seed:21},
 {id:'blossom',city:'Karuizawa',region:'Nagano',flag:'jp',name:'Cherry valley',line:'Four bending lines, each on seven strides, each to something narrow.',length:'',a:[1094,1096],b:[1268,798],flip:-1,seed:8},
 {id:'lavender',city:'Pratoni del Vivaro',region:'Lazio',flag:'it',name:'Alban hills',line:'Ditches and walls, uphill and down. The hardest is 13: a drop into a sunken road, a step up out of it, a narrow brush.',length:'',a:[868,224],b:[694,522],seed:14},
 {id:'heather',city:'Blair Atholl',region:'Perthshire',flag:'gb',name:'Highland estate',line:'Never level. A bank with two steps at 6, rail, ditch and narrow log at 13, and the sharpest turn of the eight courses from 10 to 11.',length:'',a:[862,792],b:[690,1090],seed:17},
 {id:'bluegrass',city:'Lexington',region:'Kentucky',flag:'us',name:'Bluegrass park',line:'The friendliest of the eight. Broad fences with room between them. The hardest is 14: a table, then a corner.',length:'',a:[1260,1368],b:[1088,1664],seed:29}
]
export const landOf=(c:Course)=>c.land?lands.find(l=>l.id===c.land):undefined

const rand=(seed:number)=>()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
// The river runs along e from A to B. The track is a loop that crosses it
// squarely at both, laid out in metres along the river and away from it.
export function frame(l:Land){
 const m:P=[(l.a[0]+l.b[0])/2,(l.a[1]+l.b[1])/2],half=len(l.a,l.b)/2,e:P=[(l.b[0]-l.a[0])/2/half,(l.b[1]-l.a[1])/2/half],n:P=[-e[1]*(l.flip??1),e[0]*(l.flip??1)]
 return {m,half,e,n,at:(s:number,t:number):P=>[m[0]+s*e[0]+t*n[0],m[1]+s*e[1]+t*n[1]],
  local:(x:number,v:number):P=>[(x-m[0])*e[0]+(v-m[1])*e[1],(x-m[0])*n[0]+(v-m[1])*n[1]]}
}
export function loop(l:Land):P[]{
 const {half:h,at}=frame(l),r=rand(l.seed*7919),j=(k:number)=>(r()-.5)*2*k
 const shape:P[]=[[40,-404],[-140,-412+j(26)],[-318+j(24),-338+j(24)],[-376+j(20),-198+j(20)],[-h-52,-112],[-h,-40],[-h,40],[-h-14,112],
  [-292+j(24),214+j(18)],[-300+j(26),360+j(24)],[-138+j(20),438+j(24)],[24+j(20),348+j(26)],[172+j(20),414+j(26)],[336+j(24),348+j(26)],[356+j(18),190+j(18)],[h+46,108],
  [h,40],[h,-40],[h+18,-112],[318+j(22),-206+j(20)],[336+j(20),-342+j(18)],[236,-420]]
 return shape.map(p=>at(...p))
}
// Along the strand, up into the dunes and back behind them.
export function coast(l:Land):P[]{
 const v=l.strand!,x=l.a[0],r=rand(l.seed*7919),j=(k:number)=>(r()-.5)*2*k
 return ([[-60,-236],[-196,-196+j(20)],[-262,-92],[-196,-14],[-90,0],[20,1],[130,-1],[240,1],[350,0],[460,-1],[560,-12],[640,-84],[618,-200+j(16)],[500,-250+j(20)],[384,-190+j(24)],[262,-246+j(20)],[140,-184+j(22)],[30,-250]] as P[]).map(([a,b])=>[x+a,v+b])
}
// What stands at the fences of each place: four themes, each with a name
// for squared timber, for logs and for brush. Then the walls and tables.
export const themes:Record<string,readonly (readonly [string,string,string])[]>={
 alps:[['Wood yard','Lodgepole stack','Firewood brush'],['Hay feeder','Meadow log','Haymaker’s hedge'],['Trapper’s camp','Fallen spruce','Spruce brush'],['Wagon stop','Wagon load','Flower wagon']],
 jungle:[['Fruit market','Fallen giant','Banana brush'],['Coffee store','Coffee sacks','Coffee hedge'],['Fishing jetty','The canoe','River brush'],['Orchid house','Orchid log','Orchid hedge']],
 shore:[['Fish market','Driftwood','Marram brush'],['Lobster pots','The groyne','Samphire hedge'],['Boatyard','Slipway','Boatyard brush'],['Harbour buoys','Mooring log','Harbour hedge']],
 autumn:[['Pumpkin patch','Pumpkin log','Harvest hedge'],['Harvest table','Straw bales','Beech hedge'],['Cider press','Oak log','Orchard brush'],['Apple store','Woodpile','Autumn brush']],
 blossom:[['Stone lanterns','Cedar log','Azalea brush'],['Sake barrels','Barrel log','Camellia hedge'],['Tea garden','Tea house log','Tea hedge'],['Lantern walk','Shrine log','Blossom brush']],
 lavender:[['Vineyard','Vine posts','Laurel brush'],['Lemon garden','Chestnut log','Lemon hedge'],['Wine cellar','Wine barrels','Broom hedge'],['Olive press','Olive log','Oleander brush']],
 heather:[['Cooper’s yard','Whisky casks','Heather brush'],['Peat bank','Peat stack','Juniper hedge'],['Forester’s hut','Larch log','Larch brush'],['The still','Pine log','Bracken brush']],
 bluegrass:[['Cooperage','Bourbon barrels','Barrel brush'],['Hay barn','Hay wagon','Paddock hedge'],['Derby roses','Rose log','Rose hedge'],['Tack room','Walnut log','Boxwood hedge']]
}
const walls:Record<string,readonly [string,string]>={alps:['River stones','Sawbuck table'],jungle:['Granite wall','Market table'],shore:['Flint wall','Net table'],autumn:['Limestone wall','Park bench'],blossom:['Castle stones','Tea table'],lavender:['Tufa wall','Farm table'],heather:['Drystone wall','Shooting bench'],bluegrass:['Limestone wall','Picnic table']}
export const themeOf=(c:Course,g:Gate)=>(g.num*3+lands.findIndex(l=>l.id===c.land))%4
// —— How the courses are built ——
// A designer thinks in questions: a few fences to get going, then a question,
// a fence to breathe, the next question. A site is one fence or several on a
// distance that rides; between two sites lies gallop. Each question has a
// longer way to the right of the straight one: lower, wider fences behind black
// and white flags, for a second or two on the clock. At one question of the hard courses it is a real detour
// (`round`): fences that face away, and six seconds that the rider at home does not get back.
type Way={k:number,h:number,l:number,w:number}
// run: strides from the fence before. gap: metres instead, where steps in the ground
// ask for a distance of their own. same: another element of that number. ground: how
// far the ground behind it lies higher, or lower. corner: see Gate in courses.ts.
type Jump=Way&{run?:number,gap?:number,same?:boolean,ford?:boolean,way?:Way,ground?:number,corner?:1|-1}
// turn: the way bends between the fences. Everything else stands on a straight line.
// ramp: the ground climbs to the first edge: metres before it, metres of climb, how high.
// wide: how wide the built ground is. tail: level metres behind the last edge, back: metres
// until the meadow has its own height again. beside: strides between fences of the longer way.
// loop: the longer way does not run beside the straight one but leaves it to the right, over easy fences
// that face away from it, and comes back: how far it turns away, in radians. It costs seconds. Below nothing it goes left.
export type Site={jumps:readonly Jump[],turn?:boolean,loop?:number,ramp?:readonly [number,number,number],wide?:number,tail?:number,back?:number,beside?:number,
 // How many metres the site takes at least, so that the fences behind it stay where they are.
 takes?:number}
export const log=(h:number,w=5,l=.4):Jump=>({k:3,h,l,w}),brush=(h:number,w=5,l=.6):Jump=>({k:5,h,l,w}),table=(h:number,l=1.1,w=5):Jump=>({k:4,h,l,w}),ditch=(l=1.8,w=5):Jump=>({k:6,h:.25,l,w}),pond=():Jump=>({k:3,h:.74,l:.35,w:5,ford:true})
// What waits at the end of the longer way: a low log, or a low brush for a brush.
export const either=(j:Jump,h=.84):Jump=>({...j,way:{k:j.k===5?5:3,h,l:.35,w:4.4}})
export const on=(run:number,j:Jump):Jump=>({...j,run})
const then=(run:number,j:Jump):Jump=>({...j,run,same:true})
// Not under its own name: a module with a `then` is taken for a promise, and import() never comes back.
export {then as thenOn}
export const one=(...jumps:Jump[]):Site=>({jumps}),bent=(...jumps:Jump[]):Site=>({jumps,turn:true})
// Steps. An edge with nothing on it, or a log at its lip. Measured with tools/riding/physics/steps.ts:
// two steps up 4.25 m apart are a bounce, one stride is 7.5 to 8 m from a step to a log, 8.2 m from a
// drop to a step up, 9.5 m from a step up to a drop. Between 5.5 and 7 m nobody finds a stride.
export const lip=.15,up=(h:number,w=5):Jump=>({k:7,h,l:lip,w,ground:h}),drop=(h:number,w=5):Jump=>({k:7,h:0,l:lip,w,ground:-h})
export const over=(j:Jump,h:number):Jump=>({...j,ground:-h}),after=(gap:number,j:Jump):Jump=>({...j,gap,same:true})
export const corner=(h:number,l:number,w:number,point:1|-1):Jump=>({...table(h,l,w),corner:point})
export const round=(site:Site,loop=1.25):Site=>({...site,loop})
export const built=(more:Omit<Site,'jumps'>,...jumps:Jump[]):Site=>({jumps,...more})
// Every longer way is a real one: it leaves the straight one, jumps an easy fence that faces away and comes back,
// 45 metres and five seconds longer. So the brave way is worth something at every question.
const paid=(sites:readonly Site[]):readonly Site[]=>sites.map(s=>s.jumps.some(j=>j.way)&&!s.loop?{...s,loop:1.08}:s)
const asked:Record<string,readonly Site[]>={
 // Kentucky: broad tables on galloping turf and room before every question.
 bluegrass:[one(log(.90)),one(brush(1.0)),one(table(.98,1.0)),one(log(.95),then(3,either(brush(.95,1.8)))),one(brush(1.0)),one(table(1.0)),
  one(pond(),on(8,either(brush(.95,1.65)))),one(table(1.02)),one(ditch(1.6)),bent(brush(1.0),on(7,either(log(.95,1.9)))),one(log(.95)),
  round(one(table(1.0,1.0),then(3,either(corner(1.0,1.4,2.2,1))))),one(brush(1.02)),one(table(1.02,1.2)),one(log(.95),on(6,pond())),one(brush(1.0)),one(log(.98)),bent(log(.95),on(7,either(brush(.95,1.95)))),one(brush(.98))],
 // Karuizawa: lines that swing from hedge to hedge through the avenues.
 blossom:[one(log(.90)),one(brush(1.0)),one(table(.98,1.0)),bent(brush(1.0),on(7,either(brush(.98,2.15)))),one(log(.96)),
  one(pond(),on(8,either(brush(.96,2.1)))),one(table(1.02)),one(brush(1.02)),bent(log(.96),on(7,either(log(.96,2.05)))),one(brush(1.02)),one(brush(1.0),then(3,either(brush(1.0,1.9)))),one(table(1.02,1.2)),one(ditch(1.7)),bent(brush(1.02),on(7,either(brush(1.0,2.15)))),one(log(1.0)),
  one(log(.96),on(6,pond())),one(brush(1.02)),bent(brush(1.0),on(7,either(brush(1.0,2.05)))),one(brush(1.0))],
 // Pratoni: ditches and walls between the vines, up and down the old volcano.
 lavender:[one(log(.92)),one(brush(1.02)),one(table(1.0,1.0)),one(ditch(1.7),then(3,either(brush(1.0,1.7)))),one(brush(1.04)),one(table(1.04)),
  one(pond(),on(7,either(log(.98,1.8)))),one(brush(1.05)),bent(table(1.04),on(7,either(brush(1.02,1.95)))),one(log(1.0)),built({wide:10,beside:3,loop:1.22},either(drop(.9)),after(8.2,either(up(.9))),after(7.6,either(brush(1.0,1.8)))),one(brush(1.04)),one(table(1.06,1.2)),bent(brush(1.04),on(6,either(log(1.0,1.8)))),one(table(1.04)),
  one(log(.98),on(6,pond()),on(8,either(brush(1.0,1.6)))),one(brush(1.04)),one(log(1.0)),one(brush(1.0))],
 // Norfolk: big hedges at a gallop along the surf, then the twisting dunes.
 shore:[one(log(.94)),one(brush(1.04)),one(table(1.04,1.0)),bent(brush(1.04),on(7,either(brush(1.02,1.8)))),one(brush(1.08)),one(table(1.06,1.2)),built({takes:50.95},either(brush(1.04)),then(3,either(brush(1.02,1.7)))),bent(log(1.02),on(7,either(brush(1.04,1.85)))),
  one(table(1.08,1.3)),one(log(1.0),then(2,either(brush(1.02,1.7)))),one(brush(1.06)),bent(table(1.04),on(7,either(log(1.0,1.9)))),one(brush(1.02))],
 // Blair: walls, burns and heather on ground that never lies still.
 heather:[one(log(.95)),one(brush(1.05)),one(table(1.04,1.0)),built({takes:50.75},either(log(1.0)),then(3,either(log(1.0,1.8)))),one(brush(1.06)),built({beside:3,loop:1.05},either(up(.7)),after(4.1,either(up(.7))),after(9.4,either(drop(1.4)))),
    // To the left, because the drovers’ bridge stands on the right.
  round(one(pond(),on(7,either(brush(1.02,1.8)))),-1.08),one(table(1.06,1.2)),bent(log(1.02),on(7,either(brush(1.04,1.95)))),one(log(1.02)),one(log(1.0),then(2,ditch(1.7)),then(2,either(log(1.0,1.7)))),one(brush(1.08)),one(table(1.08,1.2)),one(brush(1.05),then(3,either(brush(1.02,1.7)))),one(brush(1.06)),
  round(one(log(1.0),on(6,pond()),on(7,either(log(1.0,1.8)))),-1.08),one(brush(1.06)),one(table(1.05)),one(brush(1.02))],
 // Deodoro: little room between the trees, and the next element is always there.
 jungle:[one(log(.96)),one(brush(1.06)),one(table(1.06,1.0)),one(table(1.04,1.0),then(3,either(brush(1.04,1.9)))),one(brush(1.08)),one(table(1.08,1.2)),
  one(pond(),on(7,either(brush(1.04,1.8)))),one(brush(1.08)),bent(log(1.02),on(6,either(brush(1.04,1.85)))),one(table(1.08,1.2)),one(brush(1.06),then(2,either(brush(1.04,1.9))),then(3,either(brush(1.04,1.9)))),one(brush(1.08)),one(table(1.08,1.3)),bent(brush(1.06),on(6,either(log(1.02,1.65)))),one(log(1.04)),round(one(table(1.06,1.1),then(3,either(corner(1.02,1.4,2.1,1)))),1.05),
  one(log(1.0),on(5,pond()),on(7,either(brush(1.04,1.8)))),one(table(1.06)),one(log(1.02)),one(brush(1.04))],
 // Kalispell: the timber of a wood yard, high and wide.
 alps:[one(log(.98)),one(table(1.05,1.0)),one(brush(1.08)),built({beside:3,tail:14,back:14},either(up(.9)),after(7.6,either(log(1.0,1.8)))),one(brush(1.10)),one(table(1.10,1.3)),
  one(log(1.02),on(6,pond()),on(7,either(brush(1.05,1.8)))),one(brush(1.10)),bent(table(1.08),on(6,either(brush(1.06,1.9)))),one(table(1.12,1.3)),round(one(log(1.05),then(2,either(log(1.02,1.7))),then(3,either(brush(1.05,1.7))))),one(brush(1.10)),bent(table(1.10,1.2),on(7,either(log(1.04,1.8)))),one(table(1.08,1.1),then(3,either(brush(1.06,1.6)))),
  one(log(1.02),on(5,pond()),on(7,either(log(1.02,1.7)))),one(brush(1.10)),one(table(1.10,1.2)),one(brush(1.05))],
 // Burghley: everything there is, at full height, and no let-up lasts long.
 autumn:[one(log(1.0)),one(brush(1.10)),one(table(1.10,1.1)),one(table(1.08,1.0),then(2,either(brush(1.06,1.6)))),one(brush(1.12)),
  one(log(1.05)),built({ramp:[20,12,1.05],wide:7},either({...over(log(.85,5,.45),1.05),ford:true},.72),on(7,either(brush(1.06,1.6)))),one(table(1.12,1.3)),bent(table(1.10,1.2),on(6,either(brush(1.08,1.65)))),one(brush(1.12)),one(log(1.05),then(2,ditch(1.8)),then(2,either(log(1.05,1.6)))),one(brush(1.12)),round(one(brush(1.10),then(2,either(brush(1.06,1.6))),then(3,either(brush(1.06,1.6))))),one(table(1.12,1.3)),
  one(log(1.05),on(5,pond()),on(7,either(log(1.05,1.6)))),bent(brush(1.12),on(6,either(brush(1.08,1.9)))),one(brush(1.05))]
}
export const plans:Record<string,readonly Site[]>=Object.fromEntries(Object.entries(asked).map(([id,sites])=>[id,paid(sites)]))
// The courses as they were before they had steps, corners and longer ways that cost something. Rides and best times of
// them and of the ones between (country-before.ts) are kept, so the courses of today have a name of their own. The career
// still rides these: its rivals were measured on riding 21 (web/career/riding.ts), and that one knows no steps in the ground.
export const flat:Record<string,readonly Site[]>={
 shore:[one(log(.94)),one(brush(1.04)),one(table(1.04,1.0)),bent(brush(1.04),on(7,either(brush(1.02,1.8)))),one(brush(1.08)),one(table(1.06,1.2)),one(brush(1.04),then(3,either(brush(1.02,1.7)))),bent(log(1.02),on(7,either(brush(1.04,1.85)))),
  one(table(1.08,1.3)),one(log(1.0),then(2,either(brush(1.02,1.7)))),one(brush(1.06)),bent(table(1.04),on(7,either(log(1.0,1.9)))),one(brush(1.02))],
 blossom:[one(log(.90)),one(brush(1.0)),one(table(.98,1.0)),bent(brush(1.0),on(7,either(brush(.98,2.15)))),one(log(.96)),
  one(pond(),on(8,either(brush(.96,2.1)))),one(table(1.02)),one(brush(1.02)),bent(log(.96),on(7,either(log(.96,2.05)))),one(brush(1.02)),one(brush(1.0),then(3,either(brush(1.0,1.9)))),one(table(1.02,1.2)),one(ditch(1.7)),bent(brush(1.02),on(7,either(brush(1.0,2.15)))),one(log(1.0)),
  one(log(.96),on(6,pond())),one(brush(1.02)),bent(brush(1.0),on(7,either(brush(1.0,2.05)))),one(brush(1.0))],
 alps:[one(log(.98)),one(table(1.05,1.0)),one(brush(1.08)),one(table(1.06,1.0),then(2,either(log(1.02,1.7)))),one(brush(1.10)),one(table(1.10,1.3)),
  one(log(1.02),on(6,pond()),on(7,either(brush(1.05,1.8)))),one(brush(1.10)),bent(table(1.08),on(6,either(brush(1.06,1.9)))),one(table(1.12,1.3)),one(log(1.05),then(2,either(log(1.02,1.7))),then(3,either(brush(1.05,1.7)))),one(brush(1.10)),bent(table(1.10,1.2),on(7,either(log(1.04,1.8)))),one(table(1.08,1.1),then(3,either(brush(1.06,1.6)))),
  one(log(1.02),on(5,pond()),on(7,either(log(1.02,1.7)))),one(brush(1.10)),one(table(1.10,1.2)),one(brush(1.05))],
 autumn:[one(log(1.0)),one(brush(1.10)),one(table(1.10,1.1)),one(table(1.08,1.0),then(2,either(brush(1.06,1.6)))),one(brush(1.12)),
  one(log(1.05),on(5,pond()),on(7,either(brush(1.06,1.6)))),one(table(1.12,1.3)),bent(table(1.10,1.2),on(6,either(brush(1.08,1.65)))),one(brush(1.12)),one(log(1.05),then(2,ditch(1.8)),then(2,either(log(1.05,1.6)))),one(brush(1.12)),one(brush(1.10),then(2,either(brush(1.06,1.6))),then(3,either(brush(1.06,1.6)))),one(table(1.12,1.3)),
  one(log(1.05),on(5,pond()),on(7,either(log(1.05,1.6)))),bent(brush(1.12),on(6,either(brush(1.08,1.9)))),one(brush(1.05))],
 lavender:[one(log(.92)),one(brush(1.02)),one(table(1.0,1.0)),one(ditch(1.7),then(3,either(brush(1.0,2.)))),one(brush(1.04)),one(table(1.04)),
  one(pond(),on(7,either(log(.98,2.)))),one(brush(1.05)),bent(table(1.04),on(7,either(brush(1.02,2.)))),one(log(1.0)),one(log(1.0),then(2,ditch(1.6)),then(3,either(brush(1.0,1.9)))),one(brush(1.04)),one(table(1.06,1.2)),bent(brush(1.04),on(6,either(log(1.0,2.)))),one(table(1.04)),
  one(log(.98),on(6,pond()),on(8,either(brush(1.0,1.9)))),one(brush(1.04)),one(log(1.0)),one(brush(1.0))],
 heather:[one(log(.95)),one(brush(1.05)),one(table(1.04,1.0)),one(log(1.0),then(3,either(log(1.0,1.8)))),one(brush(1.06)),one(ditch(1.8)),
    one(pond(),on(7,either(brush(1.02,1.8)))),one(table(1.06,1.2)),bent(log(1.02),on(7,either(brush(1.04,1.7)))),one(log(1.02)),one(log(1.0),then(2,ditch(1.7)),then(2,either(log(1.0,1.7)))),one(brush(1.08)),one(table(1.08,1.2)),one(brush(1.05),then(3,either(brush(1.02,1.7)))),one(brush(1.06)),
  one(log(1.0),on(6,pond()),on(7,either(log(1.0,1.8)))),one(brush(1.06)),one(table(1.05)),one(brush(1.02))],
 bluegrass:[one(log(.90)),one(brush(1.0)),one(table(.98,1.0)),one(log(.95),then(3,either(brush(.95,2.)))),one(brush(1.0)),one(table(1.0)),
  one(pond(),on(8,either(brush(.95,2.)))),one(table(1.02)),one(ditch(1.6)),bent(brush(1.0),on(7,either(log(.95,1.85)))),one(log(.95)),
  one(table(1.0,1.0),then(3,either(brush(1.0,1.85)))),one(brush(1.02)),one(table(1.02,1.2)),one(log(.95),on(6,pond())),one(brush(1.0)),one(log(.98)),bent(log(.95),on(7,either(brush(.95,1.85)))),one(brush(.98))],
 jungle:[one(log(.96)),one(brush(1.06)),one(table(1.06,1.0)),one(table(1.04,1.0),then(3,either(brush(1.04,1.9)))),one(brush(1.08)),one(table(1.08,1.2)),
  one(pond(),on(7,either(brush(1.04,1.9)))),one(brush(1.08)),bent(log(1.02),on(6,either(brush(1.04,1.85)))),one(table(1.08,1.2)),one(brush(1.06),then(2,either(brush(1.04,1.9))),then(3,either(brush(1.04,1.9)))),one(brush(1.08)),one(table(1.08,1.3)),bent(brush(1.06),on(6,either(log(1.02,1.85)))),one(log(1.04)),one(table(1.06,1.1),then(3,either(log(1.02,1.8)))),
  one(log(1.0),on(5,pond()),on(7,either(brush(1.04,1.9)))),one(table(1.06)),one(log(1.02)),one(brush(1.04))]
}
// How far the way turns between two related fences, in radians. The more it does, the later the rider sees his line.
const sweep:Record<string,number>={blossom:.17,bluegrass:.21,lavender:.18,shore:.19,heather:.26,jungle:.19,alps:.19,autumn:.21}
// From the back rail to the next front rail, for so many strides at the pace of
// the country: a metre more than in the ring (content/distances.ts).
export const reach=(strides:number)=>[0,7.6,10.95,14.55,17.95,21.5,25.1,28.6,32.1][strides]+1
// How far to the right the longer way lies, and the metres it takes to get there.
export const aside=9
const swing=27,run=18 // and how far it runs straight before its fence
// The loop of a longer way, drawn by its heading: a bend out, straight to a fence, a bend back, straight to
// the next, a bend home. A rider takes 19 metres for each radian of it.
const curve=19,straight=21
const beyond=5 // metres of straight ground behind a fence before it turns again
export function detour(fences:number,tilt:number){
 const legs=fences>2?[tilt,0,-tilt]:[tilt,-tilt],leg=straight+beyond,out:{u:number,x:number,a:number}[]=[{u:0,x:0,a:0}],stand:number[]=[],by=.25;let now=0
 const go=(a:number)=>{const p=out.at(-1)!,m=(p.a+a)/2;out.push({u:p.u+by*Math.cos(m),x:p.x+by*Math.sin(m),a})}
 for(const to of [...legs,0]){
  const from=now,n=Math.round(curve*Math.abs(to-from)/by);for(let i=1;i<=n;i++){const t=i/n;go(from+(to-from)*t*t*(3-2*t))}
  now=to;if(stand.length<legs.length){for(let i=0;i<leg/by;i++)go(to);stand.push(out.length-1-Math.round(beyond/by))}
 }
 return {out,stand,by}
}
const gates:Record<string,readonly number[]>={autumn:[272,1165,1668],shore:[148,522,1228]}
// The pace the time allows, in metres a second. Nine is what a plain gallop
// has left over; on the harder ones a check or a longer way has to be earned back.
const tempo:Record<string,number>={lavender:9.15,shore:9.3,heather:9.3,jungle:9.4,alps:9.4,autumn:9.4}
export function track(l:Land,sites:readonly Site[]=plans[l.id],id='brave-'+l.id):Course{
 const pts=l.strand?coast(l):loop(l),n=pts.length
 // Close the loop but leave a gap between the finish and the start.
 const spline=(i:number):P=>{const k=Math.floor(i),t=i-k;return [0,1].map(j=>{const [a,b,c,d]=[-1,0,1,2].map(q=>pts[(k+n+q)%n][j]);return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-a-3*c+d)))}) as P}
 let route:P[]=[],last=spline(0);route.push(last)
 // The same sums as in spline(), without an array for each of the twenty-four thousand.
 for(let i=1;i<=24000;i++){
  const v=i/24000*(n-.36),k=Math.floor(v),t=v-k,A=pts[(k+n-1)%n],B=pts[(k+n)%n],C=pts[(k+n+1)%n],D=pts[(k+n+2)%n]
  const on=(a:number,b:number,c:number,d:number)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-a-3*c+d)))
  const x=on(A[0],B[0],C[0],D[0]),y=on(A[1],B[1],C[1],D[1]),u=x-last[0],w=y-last[1]
  if(u*u+w*w>.3&&Math.hypot(u,w)>=.55)route.push(last=[x,y])
 }
 let metres:number[]=[],total=0;const measure=()=>{metres=[0];for(let i=1;i<route.length;i++)metres.push(metres[i-1]+len(route[i-1],route[i]));total=metres.at(-1)!};measure()
 const station=(d:number)=>{
  let i=0,k=route.length-2;while(i<k){const m=(i+k+1)>>1;if(metres[m]<=d)i=m;else k=m-1}
  const a=route[i],b=route[i+1],w=len(a,b),f:P=[(b[0]-a[0])/w,(b[1]-a[1])/w];d-=metres[i];return {p:[a[0]+d*f[0],a[1]+d*f[1]] as P,f}
 }
 const turned=(a:number,b:number)=>{const p=station(Math.max(0,a)).f,q=station(Math.min(total-1,b)).f;return Math.atan2(p[0]*q[1]-p[1]*q[0],p[0]*q[0]+p[1]*q[1])}
 // Where every fence of a site stands, measured from its first one, and the
 // longer way: how far on its fences stand and how it gets there and back.
 const lay=(s:Site)=>{
  const at:number[]=[],round:number[]=[];let back=0,before=0
  s.jumps.forEach((j,i)=>{
   at.push(i?back+(j.gap??reach(j.run!)):0);back=at[i]+j.l
   // A swing to the side takes its metres. Behind another fence of the longer way five strides follow.
   if(j.way){round.push(Math.max(at[i],i?round.at(-1)!>=0?before+reach(s.beside??5):before+5+swing+run:0));before=round[i]+j.way.l}else{round.push(-1);before=back}
  })
  return {at,round,end:Math.max(back,before,s.takes??0)}
 }
 const laid=sites.map(lay),ford=laid.map((q,i)=>{const k=sites[i].jumps.findIndex(j=>j.ford);return k<0?0:q.at[k]})
 // The run into the water starts seven metres before the middle of the river.
 const start:number[]=[],wet=sites.flatMap((s,i)=>s.jumps.some(j=>j.ford)?[i]:[])
 wet.forEach((i,k)=>{const q=k?l.b:l.a;let best=1e9,at=0;for(let i=1;i<route.length;i++){const e=len(route[i],q);if(e<best){best=e;at=metres[i]}}start[i]=at-7-ford[i]})
 // A gate that the way goes through in the open park leaves no room for a longer way beside it (web/nature/park.ts).
 const taken=(i:number,d:number)=>sites[i].jumps.some(j=>j.way)&&(gates[l.id]??[]).some(at=>at>d-24&&at<d+laid[i].end+swing+16)
 // Between two waters the sites share the gallop evenly. Then each one settles
 // on the best ground within reach: straight, or on a bend where it asks for one.
 // No gallop is longer than 330 metres.
 const cost=(i:number,d:number)=>{
  const {at,end}=laid[i],s=sites[i],b=d+at.at(-1)!;let sum=0
  if(s.turn){const t=Math.abs(turned(d,b));sum+=2.4*Math.abs(t-sweep[l.id])+.9*Math.abs(turned(d-24,d))+.6*Math.abs(turned(b,b+20))}
  else for(let q=d-26;q<d+end+16;q+=6)sum=Math.max(sum,Math.abs(turned(q,Math.max(d,Math.min(b,q)))))
  return sum
 }
 let from=0;for(const to of [...wet,sites.length]){
  const a=from?start[from-1]+laid[from-1].end+88:92,z=to<sites.length?start[to]-74:total-64
  let free=z-a;for(let i=from;i<to;i++)free-=laid[i].end
  const gap=free/Math.max(1,to-from-(to<sites.length?0:from?.38:1));let d=a+(from&&to===sites.length?gap*.62:0),low=a
  for(let i=from;i<to;i++){
   const rest=laid.slice(i,to).reduce((n,q)=>n+q.end+52,-52);let best=d,score=1e9
   const far=taken(i,d)?130:sites[i].turn?64:46;for(let q=Math.max(low,d-far);q<=Math.min(z-rest,d+far);q+=2){const s=cost(i,q)+.0018*Math.abs(q-d)+(taken(i,q)?2:0)+(i>from&&q-start[i-1]-laid[i-1].at.at(-1)!>330?1:0);if(s<score){score=s;best=q}}
   start[i]=best;low=best+laid[i].end+52;d+=laid[i].end+gap
  }
  from=to+1
 }
 // The last strides before a fence are straight and so is the landing. What the
 // way bends there it bends before and after instead, and it stays where it is.
 sites.forEach((s,i)=>{
  const stand=[...laid[i].at,...laid[i].round.filter(d=>d>=0)].map(d=>start[i]+d),first=stand[0],last=Math.max(...stand),clear=(m:number)=>stand.some((d,k)=>m>d-(k?14:17)&&m<d+3)
  const a=metres.findIndex(m=>m>=first-46),b=metres.findIndex(m=>m>=Math.min(total-2,last+34)),keep=metres.findIndex(m=>m>=start[i]),part=start[i]-metres[keep]
  const way=(k:number)=>Math.atan2(route[k+1][0]-route[k][0],route[k+1][1]-route[k][1]),step=[0],n=b-a;for(let k=1;k<n;k++){const e=way(a+k)-way(a+k-1);step.push(Math.atan2(Math.sin(e),Math.cos(e)))}
  // Runs of points that are to be straight, and the free ones on both sides that take over their bend.
  for(let k=1;k<n;){
   if(!clear(metres[a+k])){k++;continue}
   let e=k,sum=0;while(e<n&&clear(metres[a+e])){sum+=step[e];step[e]=0;e++}
   const free=(from:number,by:number)=>{const l:number[]=[];for(let q=from;q>0&&q<n&&l.length<56&&!clear(metres[a+q]);q+=by)l.push(q);return l},sides=[free(k-1,-1),free(e,1)].filter(l=>l.length>8),all=sides.reduce((t,l)=>t+l.length,0)
   for(const l of sides){const w=l.map((_,q)=>Math.min(1,4*Math.min(q+.5,l.length-q-.5)/l.length)),t=w.reduce((x,y)=>x+y,0);l.forEach((q,j)=>step[q]+=sum*l.length/all*w[j]/t)}
   k=e
  }
  let head=way(a),[x,v]=route[a];const drawn:P[]=[route[a]];for(let k=1;k<=n;k++){const l=len(route[a+k-1],route[a+k]);if(k>1)head+=step[k-1];x+=l*Math.sin(head);v+=l*Math.cos(head);drawn.push([x,v])}
  const dx=route[b][0]-x,dv=route[b][1]-v;drawn.forEach(([x,v],k)=>{const t=k/n,f=t*t*(3-2*t);route[a+k]=[x+dx*f,v+dv*f]})
  measure();const moved=metres[keep]+part-start[i];for(let k=i;k<start.length;k++)start[k]+=moved
 })
 const g:Gate[]=[gate(station(0).p,station(0).f)],steps:Step[]=[],fords:number[]=[],shift:[number,number][]=[[0,0]],loops:{from:number,to:number,way:ReturnType<typeof detour>}[]=[];let num=0
 // Far out every small bend of the straight way is a jump to the side, so the courses of today look at twelve metres of it.
 const even=id.startsWith('brave-'),beside=(d:number,x:number):P=>{
  const {p,f}=station(d);if(!even)return [p[0]+x*f[1],p[1]-x*f[0]]
  const a=station(Math.max(0,d-6)).p,b=station(Math.min(total-1,d+6)).p,w=len(a,b);return [p[0]+x*(b[1]-a[1])/w,p[1]-x*(b[0]-a[0])/w]
 }
 sites.forEach((s,i)=>{
  const {at,round}=laid[i];let part=0,side=0,leg=0
  // Where the first element has a longer way too, it leaves early enough to have its first fence beside it.
  const first=s.jumps.findIndex(j=>j.way),way=s.loop?detour(s.jumps.filter(j=>j.way).length,s.loop):undefined,from=start[i]+(first>0?at[first-1]+s.jumps[first-1].l+6:way?-way.out[way.stand[0]].u-6:0)
  if(way)loops.push({from,to:from+way.out.at(-1)!.u,way})
  s.jumps.forEach((j,k)=>{
   part=j.same?part+1:s.jumps[k+1]?.same?1:0;if(!j.same)num++
   if(j.ford)fords.push(num)
   const {p,f}=station(start[i]+at[k]),style=(num+l.seed)%6;g.push(gate(p,f,num,j.h,j.l,style,part,j.k,j.w));if(j.corner)g.at(-1)!.corner=j.corner
   if(!j.way)return
   if(way){
    const n=way.stand[leg++],a=way.out[even?n-2:n],b=way.out[even?n+2:n+1],o=way.out[n],p=beside(from+a.u,a.x),q=beside(from+b.u,b.x),l=len(p,q)
    g.push(gate(beside(from+o.u,o.x),[(q[0]-p[0])/l,(q[1]-p[1])/l],num,j.way.h,j.way.l,style,part,j.way.k,j.way.w,1));return
   }
   let d=start[i]+round[k]
   // Beside the way a bend is longer or shorter than on it, so between two fences out there the metres are counted again.
   const out=(m:number):P=>{const {p,f}=station(m);return [p[0]+aside*f[1],p[1]-aside*f[0]]}
   if(side){d=side;for(let n=0,a=out(d);n<reach(s.beside??5);){d+=.1;const b=out(d);n+=len(a,b);a=b}}else shift.push([Math.max(shift.at(-1)![0],d-run-swing),0],[d-run,aside])
   side=d+j.way.l;const q=station(d)
   g.push(gate([q.p[0]+aside*q.f[1],q.p[1]-aside*q.f[0]],q.f,num,j.way.h,j.way.l,style,part,j.way.k,j.way.w,1))
   if(!s.jumps[k+1]?.way)shift.push([d+j.way.l+3,aside],[d+j.way.l+4+swing,0])
  })
  // The built ground of a site. All of it comes back to the meadow at one place, so what one
  // edge lifts and the next takes away again is level to the millimetre.
  const edges=s.jumps.flatMap((j,k)=>j.ground?[{h:j.ground,at:at[k]+(j.k===7?0:j.l)}]:[]);if(!edges.length)return
  const end=edges.at(-1)!.at+lip+(s.tail??8),w=s.wide??9,back=s.back??12
  // A high edge falls off to its sides over more metres than a low one. It is narrower by that, or it would dig a hole beside a bank that two low steps have raised.
  const falls=(h:number)=>1.5*Math.abs(h)+.3,least=Math.min(...edges.map(e=>falls(e.h)),s.ramp?falls(s.ramp[2]):9)
  if(s.ramp){const [far,climb,h]=s.ramp,{p,f}=station(start[i]);steps.push({p:[p[0]-far*f[0],p[1]-far*f[1]],d:f,w,h,l:climb,flat:end+far-climb,back})}
  for(const e of edges){const {p,f}=station(start[i]+e.at);steps.push({p,d:f,w:w-1.2*(falls(e.h)-least),h:e.h,l:lip,flat:end-e.at-lip,back})}
 })
 g.push(gate(route.at(-1)!,station(total-.5).f,num+1))
 const hill=length(route,true)
 // The longer way keeps the numbering of the straight one, point by point.
 let k=0;ways.set(id,route.map((p,i)=>{
  const o=loops.find(o=>metres[i]>o.from&&metres[i]<o.to);if(o){const u=(metres[i]-o.from)/(o.to-o.from)*(o.way.out.length-1),n=Math.min(o.way.out.length-2,Math.floor(u)),t=u-n,[a,b]=[o.way.out[n],o.way.out[n+1]];return beside(o.from+a.u+(b.u-a.u)*t,a.x+(b.x-a.x)*t)}
  while(k<shift.length-2&&metres[i]>shift[k+1][0])k++
  const [a,b]=shift[k],[c,e]=shift[k+1]??[total,0],t=Math.max(0,Math.min(1,(metres[i]-a)/Math.max(1e-6,c-a))),x=b+(e-b)*t*t*(3-2*t),f=station(metres[i]).f
  return x?[p[0]+x*f[1],p[1]-x*f[0]]:p
 }))
 return {...(steps.length?{steps}:{}),id,name:l.name,mode:2,night:false,land:l.id,fords,question:l.line,g,route,spawn:[route[0][0]-14*g[0].d[0],route[0][1]-14*g[0].d[1]],yaw:Math.atan2(...g[0].d),len:hill,limit:Math.ceil(hill/(tempo[l.id]??9))}
}
function lazyTrail(l:Land):Course{
 let built:Course|undefined
 const hasSteps=plans[l.id].some(s=>!!s.ramp||s.jumps.some(j=>j.ground))
 const fill=()=>{
  if(!built){
   built=track(l)
   const props:PropertyDescriptorMap={
    fords:{value:built.fords,writable:true,enumerable:true,configurable:true},
    g:{value:built.g,writable:true,enumerable:true,configurable:true},
    route:{value:built.route,writable:true,enumerable:true,configurable:true},
    spawn:{value:built.spawn,writable:true,enumerable:true,configurable:true},
    yaw:{value:built.yaw,writable:true,enumerable:true,configurable:true},
    len:{value:built.len,writable:true,enumerable:true,configurable:true},
    limit:{value:built.limit,writable:true,enumerable:true,configurable:true}
   }
   if(built.steps)props.steps={value:built.steps,writable:true,enumerable:true,configurable:true}
   Object.defineProperties(c,props)
  }
  return built
 }
 const c:Course={
  id:'brave-'+l.id,name:l.name,mode:2,night:false,land:l.id,question:l.line,
  get fords(){return fill().fords},
  get g(){return fill().g},
  get route(){return fill().route},
  get spawn(){return fill().spawn},
  get yaw(){return fill().yaw},
  get len(){return fill().len},
  get limit(){return fill().limit}
 }
 if(hasSteps)Object.defineProperty(c,'steps',{enumerable:true,configurable:true,get(){return fill().steps}})
 return c
}
export const trails:readonly Course[]=lazyList(lands.length,i=>lazyTrail(lands[i]))
// The order in which a player meets them, the friendliest first. A trail keeps its number in
// `trails`, because rides and places are found by it.
const met=['bluegrass','shore','blossom','lavender','heather','alps','jungle','autumn']
export const byEase:readonly number[]=met.map(id=>lands.findIndex(l=>l.id===id))
// Which one comes next.
export const harder=(trail:number)=>byEase[(byEase.indexOf(trail)+1)%byEase.length]
// The course of a land for the career and for its saves: without steps and corners.
// Nobody asks for one at the start, so each is laid out when it is first asked for, or when somebody wants
// the shorter way of a ride that was saved on it.
const level=new Map<string,Course>()
export function trailOf(id:string){
 let c=level.get(id);const l=c?undefined:lands.find(l=>l.id===id);if(l)level.set(id,c=track(l,flat[id],'track-'+id))
 return c
}
const prevWay=late.way
late.way=id=>{
 if(id.startsWith('track-'))trailOf(id.slice(6))
 else if(id.startsWith('brave-')){const i=lands.findIndex(l=>l.id===id.slice(6));if(i>=0)void trails[i].route}
 else prevWay?.(id)
}
// Names of the narrow ones, as the people beside them say it.
const slim:Record<string,readonly string[]>={alps:['The chopping block','Hay knife','Otter log','Tomahawk'],jungle:['The toucan','Coffee scoop','The paddle','Orchid blade'],shore:['The mussel','Crab claw','The rudder','The cormorant'],autumn:['The fox','Beech wedge','Cider wedge','The windfall'],blossom:['The folded crane','Fan hedge','Tea scoop','The arrow'],lavender:['The amphora','Lemon wedge','Cork wedge','The olive'],heather:['The stag','Peat spade','The capercaillie','The thistle'],bluegrass:['The arrowhead','Hay fork','The rosette','The stirrup']}
export const narrow=(g:Gate)=>g.k>2&&g.w<=2.4
// Attica is older than the eight: its fences have no names of their own, and its two pools lie at 11 and 26.
export const ford=(c:Course,g:Gate)=>c.land?!!c.fords?.includes(g.num):c.mode===2&&!!g.k&&(g.num===11||g.num===26)
const plain=(g:Gate)=>g.k===6?'The ditch':g.k===5?'The brush fence':g.k===4?'The table':g.w<4?'The narrow log':g.num%2?'The log':'The timber rails'
export const jumpName=(c:Course,g:Gate)=>ford(c,g)?'The water':!c.land?plain(g):g.k===7?g.h?'Step up':'Drop':g.corner?'The corner':narrow(g)?slim[c.land!][themeOf(c,g)]:g.k===6?'The ditch':g.k===3&&g.num%3===2?walls[c.land!][0]:g.k===4&&g.num%2?walls[c.land!][1]:themes[c.land!][themeOf(c,g)][g.k===5?2:g.k===4||g.num%3===1?0:1]
// Ground of a strand that the surf runs over.
export const tide=-.16
export const surf=(c:Course,x:number,v:number)=>{const l=landOf(c);return !!l?.strand&&v>l.strand-30&&terrain(x,v)<tide}

// The river: where its middle runs, how wide it is and how high it stands.
// It lies flat enough to cross at the two hollows and wanders between them.
// It stands as deep as rules allow at a jump into water, a third of a metre: a horse that lands in it goes in halfway to the knee. The riding was
// made for half of that, and what it was told of the shore and of the ground under him must not change, or no old ride would be the same: told.
export const risen=.16
export type River={centre:(s:number)=>number,wide:(s:number)=>number,level:(s:number)=>number,told:(s:number)=>number,meander:number[]}
const smooth=(a:number,b:number,x:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
const lakes:Record<string,[number,number]>={autumn:[62,14],heather:[84,16],blossom:[34,11],bluegrass:[30,9],lavender:[13,9],jungle:[17,15],alps:[13,12]}
export function river(l:Land):River{
 const {half:h}=frame(l),r=rand(l.seed*331),[lake,wide]=lakes[l.id]??[14,11],depth=.17
 const la=terrain(...l.a)+depth,lb=terrain(...l.b)+depth,p1=r()*6.28,p2=r()*6.28,amp=l.id==='jungle'||l.id==='alps'?24:15
 return {meander:[amp,p1,p2,h],
  centre:s=>amp*(Math.sin(s*.0117+p1)+.55*Math.sin(s*.0243+p2))*smooth(16,70,Math.abs(Math.abs(s)-h)),
  wide:s=>Math.max(wide+1.6*Math.sin(s*.031+p2)+(Math.abs(s)<h?(lake-wide)*smooth(24,95,h-Math.abs(s)):0),13*(1-smooth(10,34,Math.abs(Math.abs(s)-h)))),
  level:s=>la+risen+(lb-la)*(s+h)/(2*h),told:s=>la+(lb-la)*(s+h)/(2*h)}
}
const rivers=new Map<string,{f:ReturnType<typeof frame>,r:River,l:Land}>()
export function riverOf(c:Course){
 const l=landOf(c);if(!l)return
 let found=rivers.get(l.id);if(!found)rivers.set(l.id,found={f:frame(l),r:river(l),l});return found
}
// Height of the water over a point of the track, or nothing on dry ground.
export function waterAt(c:Course,x:number,v:number){
 const f=riverOf(c);if(!f)return
 if(f.l.strand)return v>f.l.strand-40?tide:undefined
 const [s,t]=f.f.local(x,v);return Math.abs(t-f.r.centre(s))<f.r.wide(s)+14?f.r.level(s):undefined
}
export const inWater=(c:Course,x:number,v:number)=>{const y=waterAt(c,x,v);return y!==undefined&&groundAt(c,x,v)<y-.015-(landOf(c)?.strand?0:risen)}
