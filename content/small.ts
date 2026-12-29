import type {Course} from './courses'
// How large the ring of a show is, in metres from the middle: `half` to a long side,
// `north` to the far end, `south` to the end with the gate, as far as a horse can go.
// The rail stands a metre further out. `gate` says where the gate is across the ring.
// `outline` is the rail itself where a ring is no rectangle: its corners as [x, z], in the order
// left end of the gate side, up the left, across the far end and down the right. The other numbers
// are then the box around it, a metre inside, and the gate side still lies on z 60.
// `isles` is what stands in the ring for good, a pond, a bank, old trees: circles [x, z, radius] that no course
// leads through (tools/courses/draw.ts). What stands on them is built by the place itself.
// `brisk` marks an open ring whose jump-offs turn as short as in a hall, because its designer builds them so.
// `close` marks a hall where everything is as near as it is in a real one, see asLaid.
// `tight` is a ring that is hardly wider than a hall: turns are shorter there and a horse passes closer behind a fence.
// `lane` is where a straight line from one end to the other has room, where that is not the middle.
// `stands` is what is built into the ring and never carried out: circles, [x, z, radius].
export type Floor={half:number,north:number,south:number,gate:number,outline?:readonly Corner[],isles?:readonly Isle[],brisk?:true,close?:true,tight?:true,lane?:number,stands?:readonly (readonly [number,number,number])[],
 // What always stands in the ring, whatever the course: a ditch between hedges, a palm. Middle and radius.
 keep?:readonly (readonly [x:number,z:number,r:number])[]}
export type Corner=readonly [number,number]
export type Isle=readonly [x:number,z:number,r:number]
const field:Floor={half:44,north:59,south:59,gate:-30}
// The box of a ring that is drawn by its corners.
export const drawn=(gate:number,outline:readonly Corner[],isles?:readonly Isle[]):Floor=>({isles,half:Math.max(...outline.map(p=>Math.abs(p[0])))-1,north:-Math.min(...outline.map(p=>p[1]))-1,south:59,gate,outline})
// A lawn with round ends: the radius of the ends, the middle of the near and of the far one, and how
// much of the near end is straight for the gate, to either side of the middle.
const oval=(r:number,near:number,far:number,flat:number):Corner[]=>{
 const arc=(z:number,from:number,to:number,n:number)=>Array.from({length:n+1},(_,i):Corner=>{const a=from+(to-from)*i/n;return [Math.round(100*r*Math.sin(a))/100,Math.round(100*(z+r*Math.cos(a)))/100]}),a=Math.asin(flat/r),q=Math.PI/2
 return [...arc(near,-a,-q,10),...arc(far,-q,-3*q,24),...arc(near,q,a,10)].map(([x,z]):Corner=>[x,Math.abs(z-60)<.02?60:z])
}
// Piazza di Siena, the whole lawn inside its hedge, 164 by 66 m, as it has been ridden since 2023.
const siena=drawn(-3,oval(33,27.98,-71,8))
// The Etoile Royale of 2024: the rail of the summer's ring, 110 by 76 m. Its riders came in by a corner.
const etoile:Floor={...drawn(33,[[-38,60],[-38,-50],[38,-50],[38,60]]),brisk:true}
// The lawn of the July show at Chantilly, 100 by 150 m between its boards. The riders wait at the south-west corner.
const ecuries:Floor={...drawn(40,[[-50,60],[-50,-90.7],[50,-90.7],[50,60]]),brisk:true}
// A hall is as large as it is. In the great nave a horse has 44 by 100 m, a field
// has 88 by 118. The gate end stays where every ring has it, the others come nearer.
// Markopoulo: a barrel of grass between two rails that follow the bend of the stand, 77 m wide at the gate, 95 in the middle.
const markopoulo=drawn(32,[[-37.2,60],[-40.9,45],[-43.5,30],[-45.1,15],[-45.7,0],[-45.3,-15],[-43.8,-30],[-41.3,-45],[-37.1,-62.4],[43.6,-62.4],[46.6,-45],[48.2,-30],[48.9,-15],[48.8,0],[47.9,15],[46.1,30],[43.4,45],[39.8,60]])
// Traced from an aerial photograph that was turned until the gate side lay below. The far end is a bow.
const hauptstadion=drawn(51,[[-61,60],[-61,-42],[-58,-51],[-53,-58.5],[-46,-64.5],[-37,-70],[-26,-75],[-14,-78],[-1,-79.2],[12,-78.6],[24,-76.2],[35,-72],[45,-65.5],[53,-57.5],[59.5,-48],[62,-41],[62,60]],
 // The pond, the leaves of box, the two long hedges before the bow.
 [[-31,-37,8.5],[-31,-28,7.5],[-31,-19,6.5],[-31,-12.5,4.5],[-30,25,8.6],[-4,-60.6,5.5],[3,-61.2,5],[9.6,-61.7,5]])
// The International Ring of Spruce Meadows: eleven corners, the horses come in under the clock tower. In it four cottonwoods
// in two groups, the gazebo of the judges, and two old runs of split rail.
const spruceMeadows=drawn(4.8,[[-37.5,60],[-53.3,46.4],[-53.3,-42.4],[-50,-53],[-41.6,-71.1],[-22.4,-96.7],[-11.7,-109.6],[27,-109.6],[48,-94.6],[55.4,-31.7],[57,-28.5],[46.9,34.8],[43.9,45],[10.4,60]],
 [[24.6,-14.2,7],[25.2,-34.4,6.8],[-3.2,-24.6,5],[-14.6,-77.8,7],[-20.4,-77.6,7],[-17.2,-72,6]])
// The Main Arena in Dublin with the way in beside the clock tower: two hundred metres long, all four corners round.
// In it the bed with the flags before the box of honour, and near the gate the old bank between its hedges.
const ballsbridge=drawn(30,[[-1,60],[-10,56.5],[-20,49.5],[-29,41],[-36,31.5],[-36,-127],[-33.5,-134],[-28,-139.5],[-10,-144.5],[5,-148],[17,-146.5],[26,-142.5],[33.5,-136],[38,-130],[40.5,-121],[40.5,30],[38.5,45],[35,60]],
 [[-13,-46,4.6],[-13,-38,4.6],[-11.8,-32.6,2.4],[-8,43,4.8],[0,43,4.8],[8,43,4.8]])
// The International Arena at Hickstead: a field of eleven corners between the bent stand at the gate and two more stands at
// the far end. What is built in it stays there all year: the island with its pond, the hedges, the water, a clump of
// trees, the birches with their ditches, and the Derby Bank.
const allEngland=drawn(10,[[2,60],[-3,58.5],[-14,55.5],[-27,41.5],[-41.5,20],[-43.5,10],[-46,-8],[-50,-32.5],[-53,-52.5],[-56,-72.5],[-58,-88],[-57,-99],[-52,-104.5],[-42,-106],[-15,-106.5],[33,-106.5],[39,-109],[65.5,-87],[68.5,-84],[68.5,-38],[64,-27],[61,-15],[60,5],[60,22],[56,33],[49,53],[46,55.8],[30,57],[25,60],[18,60]],
 [[12,-61,6.5],[17,-55,6.5],[20,-49,4.5],[-31.5,-37,5.6],[-31.5,-31.5,5.6],[-31.5,-27,5.6],[34,.5,3.6],[41,.5,3.4],[48,.5,3.6],[-10,18,3],[-14.5,21.5,3],[-31,29,7.5],[-20,36,3],[17,-99,5.5],[19,-91,5.5],[23.5,-85.5,3.6],[-47.5,-64,5],[-44,-92,11.5],[-33,-97,7.5],[-49,-83,6]])
// The derby ring at Klein Flottbek: a rectangle with its corners cut round, between the stand and the slope of the public.
// The Derby wall and the hollow beside it never move, nor do the hedges, the water and the planks.
const kleinFlottbek=drawn(-5.5,[[-11,60.5],[-25,61],[-38,60.5],[-47,56],[-51,47],[-53,38],[-53,-72],[-50,-80],[-45,-81],[15,-82.5],[25,-81],[34,-77],[40,-70],[43,-60],[42.5,40],[41,50],[36,58],[28,61],[-1,60.5]],
 [[28,-49.8,8.6],[28,-41,8.6],[15,-49.5,5.2],[15,-44,5.2],[15,-38.5,5.2],[-42.4,-44.6,2.4],[-39,-44.6,2.4],[-35.6,-44.6,2.4],[-43.6,7,2.4],[-40.2,7,2.4],[-36.8,7,2.4],[-43.4,19.4,2.4],[-40,19.4,2.4],[-36.6,19.4,2.4],[-33.5,-1.2,2.5],[-29.5,-1.2,2.5],[-25.5,-1.2,2.5],[21.0,10.6,2.3],[25.6,10.6,2.3],[30.2,10.6,2.3]])
// The Stade François André in La Baule, 76 m wide and 128 long, with a step at the left of the gate where the club house stands, and
// a stone bank and old cypresses along the left side. In the lawn for good: the pond, the kiosk with the clock, two small banks
// far on the left and four beds of flowers. The basin of the water jump, 4.3 by 7 m, lies at 9.8, -11.9 beside the pond.
const francoisAndre=drawn(-25,[[-28.4,60],[-28.4,50],[-38,49.2],[-38.2,4],[-32.5,-5],[-32.5,-32],[-40,-48],[-44,-67.5],[32.5,-67.5],[38,-62],[38,60]],
 [[2.2,-11.5,4.6],[1.2,-16,4],[-1.6,-20.8,2.2],[-1.8,-9.6,2],[-41.8,-53.5,3.4],[-29.2,-57,3.4],[-9.7,34.8,2.2],[-15.8,-38.3,1.6],[5.9,-47.6,1.6],[18.8,33.9,1.4]])
// Gründenmoos in St. Gallen: nearly square, cut off at the far right by the bank on which the public sits. The way in is
// at the right end of the gate side, under the oaks. Nothing stands on the grass that is not carried in for the week.
const gruendenmoos=drawn(49,[[46,60],[-62,60],[-64,58],[-64,-50],[-60,-54],[19,-54],[24,-50],[31.5,-42],[41.5,-32],[51,-19.5],[56.5,-7],[58.5,3],[59.4,20],[58.6,34],[55.6,45],[53,56],[52,60]])
// The ring of the CHIO in the wood at Kralingen, sand, five corners: 82 m along the grandstand, 90 along the car park, 53 at the west and 40 at the
// east end, and one cut off where the riders come in beside the stand. Three small trees on an island before the gate stay there all year.
const kralingseBos:Floor={...drawn(31.3,[[28.5,60],[22,57],[-43.8,54.4],[-50,50.8],[-50.2,10.2],[37.3,-10.4],[50.2,41.3],[34.1,60]],
 [[32.8,44.8,5.4]]),brisk:true}
// Bercy, measured in a photo of the Grand Prix of 2 December 2026: 37 by 75 m from board to board, both ends
// rounded. The horses come in at the left corner of the gate end, on the slant. There the rail is straight,
// because the gate side lies on z 60.
const bercy:Floor={close:true,...drawn(-13.4,[[-17.2,60],[-18.5,57.6],[-18.5,-6],[-18,-10.2],[-16.3,-13.6],[-13.4,-14.9],[-8.5,-15.1],[-4.3,-15.1],[0,-15.6],[3.9,-16.1],[10.3,-10.4],[14.9,-4.7],[16.5,-1.8],[16.9,3],[17.3,30],[17.6,49],[17,53.4],[15,56.8],[12,59.2],[9,60]])}
// Geneva, off the plan of the course builder for the Grand Prix of 13 December 2026: 55 by 95 m with all four corners
// cut. The pond lies in it whatever is built that day, with its hedges and the sand track between two log walls.
// The horses really come in through the slant on the right. Here the gate stands where that slant ends, on z 60.
const palexpo:Floor={close:true,...drawn(22.6,[[-21,60],[-27.5,53.4],[-27.5,-24.8],[-25.6,-27.4],[-18,-35],[17.8,-35],[25.4,-27.2],[27.5,-25.2],[27.5,57.2],[25.6,60]]),lane:14.5,
 stands:[[-1.9,-7.6,6.2],[2.8,-13.8,2.1],[-1.1,-14.1,1.9],[5,-7.8,1.7],[3.6,-3.3,1.7],[-1.9,-.4,2.1],[-7.8,-11.2,1.9],[-9.1,-8,1.5],[-8.9,-4.1,1.8],[5.4,-5,.9],
  [-2,-20.4,1.1],[-5,-19.2,1.6],[-9.4,-18.2,1.3],[-1.6,-17.3,1.6],[-4.8,-16.3,1.9],[-8.2,-15.2,1.9]]}
// The South Grounds of the Royal Hospital in Chelsea, measured in a picture from the air of the show week in August: 78 by 47 m
// of sand with square corners. The horses come in at the right end of the short side, past the judges.
const southGrounds:Floor={close:true,...drawn(15.9,[[-23.65,60],[-23.65,-18.3],[23.65,-18.3],[23.65,60]])}
// Stockholm, off the plans of the course builder for June 2022: 79 m from side to side and 65 from the long tent to the top of the
// bow, which follows the bend of the old running track. The riders come in at the right corner, between the tent and the wall with the picture.
const olympia:Floor={close:true,...drawn(36.6,[[-39.5,60],[-39.5,16.5],[-38.5,11.8],[-35.6,7.3],[-30.9,3.2],[-24.6,-.2],[-17.1,-2.7],[-8.8,-4.3],[0,-4.8],[8.8,-4.3],[17.1,-2.7],[24.6,-.2],[30.9,3.2],[35.6,7.3],[38.5,11.8],[39.5,16.5],[39.5,60]])}
// Doha, off the plans of the course builder for February 2026: 80 by 120 m in the open. The horses come in at the short
// side, left of its middle. The two ponds in the corners, two beds and the cars in the other corners stay all week,
// and so does the low stage for the winners in front of the seats of the judges.
const alshaqab:Floor={close:true,...drawn(-14.8,[[-40,60],[-40,-60],[40,-60],[40,60]]),
 stands:[[-32.3,53,4.5],[-32,-52,4.3],[-20.7,38,3],[20.8,-39,3.2],[34.4,54.4,2.7],[34.6,-54.4,2.7],[13.5,-.8,2.7],[13.5,4.2,2.7]]}
// Monaco: the quay leaves 77 m along the water, and the road bends round the other side.
const quay:Floor={...drawn(23,[[1.5,60],[-.5,50],[-7,33.5],[-13.5,18.5],[-24,-6.5],[-24.2,-8],[-5.6,-16.6],[-1.5,-17],[4,-10],[8,-3],[12,5],[16,14],[19.5,23],[22,32],[24.3,41],[26,51],[26.8,60]]),tight:true}
// Saint-Tropez: the field at the Route de l'Epi, 74 m between the tent of the riders and the terraces.
const epi:Floor={...drawn(-13,[[-16,60],[-16,-15],[16,-15],[16,60]]),tight:true}
// Cascais: the grass of the Hipodromo Manuel Possolo, 112 m by 68 with round ends, as it is fenced in for the show.
const possolo:Floor={...drawn(15,[[-7,60],[-16.5,57],[-25,49.5],[-30.5,41.5],[-33,30],[-33.6,5],[-34,-20],[-33,-30],[-29,-38.5],[-21.5,-46],[-10,-51],[1,-52.3],[13,-49.5],[25,-41],[31,-33],[33,-22],[34,10],[34.6,30],[34,43],[30,53],[22,60]]),
 // The wooden pavilion with the prizes: web/arena/cascais.ts.
 keep:[[-23.6,-30.2,2.2]]}
// Falsterbo: the grass of the Hopparena, 128 m by 87, cut off at two corners and bowed out towards the long stand.
const heath:Floor={...drawn(-35.7,[[-39.7,60],[-39.5,45],[-41.5,7],[-41.5,-68.5],[33,-68.5],[40,-62],[43,-42],[45.3,-25],[45.3,-1],[44.3,18],[41.5,37],[37,52],[32,60]]),
 keep:[[-31.9,6.6,1.3],[-29.6,6.6,1.3],[-27.3,6.6,1.3],[25,-27.4,2.4],[27.8,-27.4,2.1],[30.6,-27.4,2.4],[1.2,11.8,1.4],[2.8,13.4,1.5],[4.4,15,1.4],[4.2,-59.5,1.1],[4.2,-57.2,1.3],[4.2,-54.9,1.1],...[-10,-6.7,-3.4,0,3.4,6.7,10].map(x=>[13.3+x,44.2,3.6] as const)]}
// Barcelona: the Olympic ring of the Real Club de Polo, 119 m by 72, a little askew between its hedges.
// Two carriages with flowers, two islands of shrubs and a pair of white towers stand in this ring: web/arena/real/olimpica.ts.
const olimpica:Floor={...drawn(-31.6,[[-35.4,60],[-36,46],[-33,6],[-30,-52],[-27,-58],[-22,-59.5],[37,-56.5],[33.6,24],[30.8,60]]),
 keep:[[8.5,16.5,2.7],[-6,39,2.5],[-1.6,-32,3.6],[18.5,49,3.2],[16.5,-39.5,1.7]]}
// The long grass field of the Dehesa de Montenmedio, on the aerial picture of the PNOA: 75 m wide, 165 long. The gate is a gap in the white
// fence at its northern end. Two ditches between clipped hedges, three palms and
// two cypresses stand in it for good, and the bank under the screen cuts into its left side.
const montenmedio:Floor={...drawn(-15,[[-19.5,60],[-28,49],[-35.8,38],[-36.5,12],[-32,7.5],[-32,-7.5],[-38.5,-10],[-38.5,-109],[-15.5,-104.5],[12.5,-96],[36,-89.5],[37.5,-74],[36.6,-20],[35.6,-14],[35.6,38],[36.3,48],[36,60]]),
 keep:[[-9.2,-6,2.6],[-6.6,-8.2,2.8],[-4,-10.4,2.6],[16.2,-26.6,2.7],[19.4,-26.8,2.8],[22.6,-26.8,2.7],[13.2,-23,2.2],[-3.6,52.5,3.6],[14.2,54.2,3.0]]}
// The International Arena at Wellington, measured from the air: 79 by 110 m, its corners cut off.
const wellington=drawn(5.5,[[-31,60],[-36,56],[-38.3,50],[-39.3,38],[-39.3,-43],[-34,-50],[31.5,-50.3],[38.8,-40],[40,0],[40.6,53],[35.5,60]])
// The lawn of Governors Island, from the course plan and from the air: 40 by 83 m, the gate in the corner by the stands.
const newyork:Floor={half:19,north:22,south:59,gate:-16}
// The sand between 21st and 22nd Street in Miami Beach: the same ring, with the gate on the side of the water.
const miami:Floor={half:19,north:22,south:59,gate:14}
// Campo Marte in April 2026, measured from the photos and the satellite: 82 by 117 m of grass, the gate in the corner under the steel pergola.
const mexico:Floor={half:40,north:56,south:59,gate:35.5}
// The eastern ring of the Sociedade Hípica Brasileira, measured from the air: straight along the clubhouse and along the gate,
// a long bow round the trees at the far end. The gate is in the corner by the avenue.
const rio=drawn(23,[[-27,60],[-31,56],[-32.4,50],[-32.2,5],[-31.4,-10.6],[-29.4,-24.8],[-25.4,-33.3],[-19.4,-38.8],[-12.3,-41.6],[-2.8,-41.8],[7.3,-38],[17.2,-29.1],[24.2,-18],[28,-4.9],[31.7,13.6],[34.3,38],[34.5,51],[31,57.5],[28,60]])
export const floors:Record<number,Floor>={0:markopoulo,
 // Shanghai: 60 by 90 m between walls of concrete.
 24:{half:29,north:29,south:59,gate:-19},
 // Baji Koen: 83 by 102 m between the rails.
 25:{half:40.5,north:41,south:59,gate:-30},
 // Horsley Park: 80 by 120 m inside a low white board.
 26:{half:39,north:59,south:59,gate:-30},
 // The village at AlUla: 45 by 120 m between boards as high as a rider's knee in the saddle. The horses come in from the wing on the left.
 27:{half:21.3,north:59,south:59,gate:-12},
 1:hauptstadion,2:spruceMeadows,3:ballsbridge,4:siena,10:allEngland,11:etoile,12:ecuries,13:francoisAndre,14:kleinFlottbek,16:gruendenmoos,17:kralingseBos,32:bercy,18:heath,30:montenmedio,29:possolo,31:olimpica,6:quay,28:epi,9:southGrounds,15:olympia,5:{half:22,north:41,south:59,gate:-13},8:palexpo,7:alshaqab,19:wellington,20:miami,21:newyork,22:mexico,23:rio}
// The ring that courses with the number of a hall plus 100 were drawn for, where it has got its real size since.
const before:Record<number,Floor>={8:{half:25,north:31,south:59,gate:-16}}
// Of a line of six bars that ends so far up a ring: where it stands across it, or nothing if no ring was ever as long.
export const laneOf=(north:number)=>{const f=[...Object.values(planned),...Object.values(before)].find(q=>barsUp(q)===north);return f&&(f.lane??0)}
// A hall whose courses are drawn before it is as narrow stands only here.
export const planned:Record<number,Floor>={...floors}
export const floorAt=(site?:number):Floor=>site===undefined?field:floors[site]??field
// A ride from before the hall had its own size keeps the field it was ridden in. The courses
// drawn for a hall have the number of their venue plus 100 in their id, and its six bars say
// how far up the ring they reach. In every other ring those are courses for a field, and so are
// the ones with 200 more, which begin more kindly (opening.ts). What is drawn for a ring in its
// real size has the number of the venue plus 300.
// A ring that is larger than a field has room for every course that was ever drawn for one. The whole field has
// to lie in it: Calgary is wider and longer, and has no corners.
// Asked for with every blade of a lawn, so once for each outline.
const known=new WeakMap<object,boolean>()
export const roomy=(f:Floor)=>{if(!f.outline)return false;let r=known.get(f.outline);if(r===undefined)known.set(f.outline,r=wide(f));return r}
const wide=(f:Floor)=>[-1,1].every(a=>[-1,-.5,0,.5,1].every(b=>inside(f,a*field.half,b*field.north)>0&&inside(f,b*field.half,a*field.north)>0))
const halls=[5]
// How far up it six bars may stand: a whole number of two figures, because it stands in their name.
// On a long lawn they stay where the people on both sides can see them.
export const barsUp=(f:Floor)=>Math.min(80,Math.floor(f.north))
const own=(id:string,at:number)=>{const six=/^bars\d+(?:n(\d\d))?/.exec(id);return six?!!six[1]&&(!before[at]||+six[1]===barsUp(floorAt(at))):(halls.includes(at)?/^[a-z]+[13]\d\d(?!\d)/:/^[a-z]+3\d\d(?!\d)/).test(id)}
// The ring that a course was drawn for, by its name alone. Nothing for a field.
export const drawnFor=(id:string):Floor|undefined=>{const n=/^[a-z]+([13]\d\d)(?!\d)/.exec(id)?.[1];return n?own(id,+n%100)?planned[+n%100]:once(id,+n%100):undefined}
// The ring of that hall as it was when a course for it had 100 more, or six bars that did not reach as far.
const once=(id:string,at:number)=>before[at]&&/^(?:[a-z]+1\d\d(?!\d)|bars\d+n)/.test(id)?before[at]:undefined
// In such a hall the fences stand closer to each other and to the boards than anybody would draw them
// for a field, and one turns shorter, as one does there.
export const asLaid=(id:string)=>!!drawnFor(id)?.close
export const northOf=(c:Pick<Course,'id'>)=>{const f=drawnFor(c.id);return f&&barsUp(f)}
// A plan that nobody has carried to a venue yet still knows the ring it was measured in.
export const floorOf=(c?:Pick<Course,'id'|'circuit'|'home'>):Floor=>{const at=c&&!c.home?c.circuit?.site:undefined,plan=c&&!c.home&&!c.circuit?drawnFor(c.id):undefined;return plan?.outline?plan:at!==undefined&&once(c!.id,at)||floorAt(at!==undefined&&(roomy(floorAt(at))||own(c!.id,at))?at:undefined)}
// What stands in a real ring all year and is never carried out for a course: x, z and radius with its planting.
export const standing:Record<number,readonly (readonly [x:number,z:number,r:number])[]>={19:[[.7,-13,3.5],[.7,25,3.5]],22:[[2,-1.5,3.4]]}
// A hall that has become smaller has no room for the rounds that were ridden in it before.
// They are shown in the open air, in a ring of the size they had: the same ride with the
// same result, and another view behind it. The lawn of Falsterbo has its corners cut off: the courses of today stay clear of them, the first ones did not.
const elsewhere:Record<number,number>={9:12,15:12,0:12,24:12,25:12,26:12,27:12,17:12,2:1,3:1,4:1,10:1,11:1,13:1,14:1,16:1,18:26,29:26,30:26,31:26,5:12,7:12,6:26,8:12,32:5,28:26,19:12,20:12,21:12,22:12,23:12},moved=new WeakMap<Course,Course>()
export function shownIn(c:Course):Course{
 const at=c.circuit,to=at&&!c.home&&floors[at.site]&&!own(c.id,at.site)&&!(at.site===18&&/^[a-z]+1\d\d(?!\d)/.test(c.id))?elsewhere[at.site]:undefined
 if(!at||to===undefined)return c
 let q=moved.get(c);if(!q)moved.set(c,q={...c,night:false,circuit:{site:to,mount:at.mount,sand:true}});return q
}
// Boards, walls and seats turn with the side they belong to: 0 is the far end, 1 the left,
// 2 the end with the gate, 3 the right. In that frame x runs along the rail and z into the
// ring, and its origin is the foot of the middle of the ring (0, 0) on the rail, `d` metres
// away. The gate end lies further off than the far end, so a long side does not end at
// -x and x but at `from` and `to`, and its middle is `mid`.
export type Side={d:number,from:number,to:number,mid:number,half:number}
export function sideOf(f:Floor,side:number):Side{
 const w=f.half+1,n=f.north+1,s=f.south+1,[d,from,to]=side===0?[n,-w,w]:side===1?[w,-s,n]:side===2?[s,-w,w]:[w,-n,s]
 return {d,from,to,mid:(from+to)/2,half:(to-from)/2}
}
// How far a point of the ring lies inside the rail, less than nothing outside it.
export const inside=(f:Floor,x:number,z:number)=>f.outline?within(f.outline,x,z):Math.min(f.half+1-Math.abs(x),z+(f.north+1),f.south+1-z)
// How far it is to the rail or to whatever stands in the ring for good.
export const roomAt=(f:Floor,x:number,z:number)=>(f.isles??[]).reduce((m,[a,b,r])=>Math.min(m,Math.hypot(x-a,z-b)-r),inside(f,x,z))
// The same, and clear of what always stands in the ring.
export const open=(f:Floor,x:number,z:number)=>(f.keep??[]).reduce((d,[a,b,r])=>Math.min(d,Math.hypot(x-a,z-b)-r),inside(f,x,z))
// The painter of the ground asks for each of millions of points, so the sides of an outline lie as bare numbers in a row:
// x, z, the way to the next corner, and the square of its length.
const sides=new WeakMap<readonly Corner[],Float64Array>()
function sidesOf(o:readonly Corner[]){
 const all=new Float64Array(5*o.length)
 o.forEach(([c,d],i)=>{const [a,b]=o[(i||o.length)-1],e=c-a,g=d-b;all.set([a,b,e,g,e*e+g*g||1],5*i)})
 sides.set(o,all);return all
}
let last:readonly Corner[]|undefined,row:Float64Array
function within(o:readonly Corner[],x:number,z:number){
 if(o!==last){row=sides.get(o)??sidesOf(o);last=o}
 const n=row.length;let near=Infinity,odd=false
 for(let i=0;i<n;i+=5){
  const p=x-row[i],q=z-row[i+1],e=row[i+2],g=row[i+3];let t=(p*e+q*g)/row[i+4];t=t>0?t<1?t:1:0
  const u=p-t*e,v=q-t*g,f=u*u+v*v;if(f<near)near=f
  // Whether this side crosses the line through the point.
  const next=i+5<n?row[i+6]:row[1];if(q<0!==next>z&&x<row[i]+e*q/g)odd=!odd
 }
 return odd?Math.sqrt(near):-Math.sqrt(near)
}
// Where the rail runs down one side of the ring, -1 the left and 1 the right, at that height of it: how far across, `d`
// metres outside it or, below nothing, inside. Nothing where a drawn ring bends so far round that this is no side any more.
export function flank(f:Floor,side:number,z:number,d=0):number|undefined{
 if(!f.outline)return side*(f.half+1+d)
 let x:number|undefined,steep=0
 f.outline.forEach((b,i,o)=>{const a=o[(i||o.length)-1];if(a[1]>z===b[1]>z)return;const at=a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]);if(x===undefined||at*side>x*side){x=at;steep=Math.abs(b[1]-a[1])/Math.hypot(b[0]-a[0],b[1]-a[1])}})
 return x===undefined||steep<.85?undefined:x+side*d/steep
}
// The ride knows a ring by its box alone, which is 40 m wide at least, and by round things that stand in it. Where the rail of a hall runs inside
// that box it is a row of such things, [x, v, radius], close enough together that nothing gets through.
export function rimOf(f:Floor):[number,number,number][]{
 const o=f.close&&f.outline;if(!o)return []
 const out:[number,number,number][]=[],half=Math.max(20,f.half),north=Math.max(20,f.north)
 for(let i=1;i<o.length;i++){
  const [a,b]=o[i-1],[c,d]=o[i],l=Math.hypot(c-a,d-b),n=Math.ceil(l/1.3)
  for(let k=i>1?1:0;k<=n;k++){const t=k/n,x=a+(c-a)*t,z=b+(d-b)*t;if(Math.min(half+1-Math.abs(x),z+north+1)>.3)out.push([x+.55*(d-b)/l,-(z-.55*(c-a)/l),1])}
 }
 for(const [x,z,r] of f.stands??[])out.push([x,-z,r])
 return out
}
// The walk along the rail: `at` metres from the first corner, with the way out of the ring there.
export type Step={x:number,z:number,out:Corner,along:Corner}
export function round(f:Floor){
 const w=f.half+1,o=f.outline??[[-w,f.south+1],[-w,-f.north-1],[w,-f.north-1],[w,f.south+1]] as const,n=o.length
 const long=o.map((p,i)=>Math.hypot(o[(i+1)%n][0]-p[0],o[(i+1)%n][1]-p[1])),all=long.reduce((a,b)=>a+b,0)
 return {length:all,at(s:number):Step{
  let i=0,d=((s%all)+all)%all;while(d>long[i]&&i<n-1)d-=long[i++]
  const [x,z]=o[i],[a,b]=o[(i+1)%n],c=(a-x)/long[i],e=(b-z)/long[i]
  return {x:x+c*d,z:z+e*d,along:[c,e],out:[e,-c]}
 }}
}
// The simulation holds a horse in a box. What the box has more than the ring is filled with round
// things nobody can ride into: [across, up the ring, radius]. It knows no box narrower than 40 m or
// shorter than 20 m up the ring, so the sides of a small ring are filled as well.
export const boxed=(v:number)=>Math.max(20,v)
const filled=new WeakMap<Floor,[number,number,number][]>()
export function corners(f:Floor):[number,number,number][]{
 if(!f.outline&&f.half>=20)return []
 let list=filled.get(f);if(list)return list
 filled.set(f,list=[])
 const r=8,way=round(f)
 for(let s=0;s<way.length;s+=2.4){
  const {x,z,out:[a,b]}=way.at(s),X=x+a*(r-.6),Z=z+b*(r-.6)
  // Along the sides of the box the box itself is the limit.
  if(Math.abs(x)>boxed(f.half)-.2&&f.half>=20||z<-boxed(f.north)+.2||z>f.south-.2)continue
  list.push([X,-Z,r])
 }
 return list
}
// How far a point lies outside the straight part of the ring, where the horses that work
// along the rail turn on an arc of ten metres. What is worn beside the rail reads it.
export function bend(f:Floor){
 if(f.outline)return (x:number,z:number)=>Math.max(0,12-inside(f,x,z))
 const w=f.half-11,n=f.north-11,s=f.south-11
 return (x:number,z:number)=>{const u=Math.max(Math.abs(x)-w,0),v=Math.max(z-s,-z-n,0);return Math.sqrt(u*u+v*v)}
}
// How much of a field this ring is, 1 for a field.
export const share=(f:Floor)=>f.half*(f.north+f.south)/(field.half*(field.north+field.south))
// The painted maps of the ground, the wear and the light keep the frame of a field, 90 by
// 120 m round the middle, in every ring. A smaller one lies inside it: its floor is cut off
// at the rail and shows only its own part of the map.
export const sheet={x:45,z:60}
// A ring that is larger than a field needs a larger map: how wide and long it is, and how far its
// left and upper edge lie from the middle of the ring. All of it in whole metres, in steps of five.
export type Sheet={wide:number,long:number,x:number,z:number}
const usual:Sheet={wide:90,long:120,x:45,z:60},up=(v:number)=>Math.ceil(v/5)*5
export function sheetOf(f:Floor):Sheet{
 if(!f.outline)return usual
 const x=Math.max(45,up(f.half+1)),z=Math.max(60,up(f.north+1))
 return {wide:2*x,long:z+60,x,z}
}
