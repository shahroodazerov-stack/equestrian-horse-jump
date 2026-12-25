// One row for each picture of the menus. The words are explained at Row in menu-page.ts.
// Every arena has its landmark at the far end. The lens points a little to the right of
// it, so that it stands left of horse and rider and clear of them.
// Thirty-two times the same jump is one picture with thirty-two backdrops. So the lens moves,
// as a photographer walks from fence to fence, and half of the places are seen in the last light.
// In every one of them the face of the rider and the head of the horse are towards us.
const at=site=>site>9?site+90:site
// Over the fence, horse and rider large. On this course he comes towards such a lens at fences
// 4 and 5 only.
const high={fence:4,off:-.08,back:6.4},higher={fence:5,off:.02,back:6.8},early={fence:4,off:-.17,back:6},later={fence:5,off:-.1,back:6.2}
// From the turf up against the sky, close enough to hear him.
const sky={fence:5,off:-.04,back:5,fov:42,up:.5,foot:.05},over={...sky,off:.05},rise={...sky,off:-.1}
// The whole place, and the pair in the middle of a jump in it.
const place={fence:4,off:-.02,back:9.2,fov:35,up:.55,foot:.14}
const dusk=k=>({...k,evening:true}),night=k=>({...k,night:true})
const kinds=[
 high,over,higher,dusk(over),place,place,dusk(high),place,                       // Athens, Aachen, Calgary, Dublin, Rome, Paris, Monaco, Doha
 later,dusk(place),rise,dusk(place),high,dusk(over),place,dusk(early),           // Geneva, London, Hickstead, Versailles, Chantilly, La Baule, Hamburg, Stockholm
 sky,place,dusk(sky),dusk(later),dusk(high),place,dusk(later),dusk({...place,fov:42}),    // St. Gallen, Rotterdam, Falsterbo, Wellington, Miami Beach, New York, Mexico City, Rio
 dusk(high),later,dusk(place),dusk(over),dusk(place),higher,dusk(rise),dusk(place) // Shanghai, then as in content/circuit.ts
]
// Two places have a course of their own, drawn for their ring, and are photographed on it. Paris
// over the fence of the carousels, with the clock and the stairs behind him. New York over the
// steps of a brownstone, with the towers on the left of him and the bridge on the right.
const own={3:{...dusk(over),mount:2},5:{track:0,rider:'good:7',look:0,fence:4,off:-.02,back:7,fov:38,up:.75,foot:.16},21:{track:0,off:.02,back:7,up:1.5}}
export const rows=kinds.map((kind,i)=>({name:String(i),site:at(i),mount:(i+Math.floor(i/3))%3,look:25,...own[i]??kind}))
// The first look into the hall of Paris, before anybody has come in: web/interface/taken.ts.
rows.push({name:'gate-5',site:5,track:0,rider:'good:7',look:0,fence:4,off:-.6,back:16,fov:44,up:2.3,foot:.2,bare:true})
// Athens under its lamps, and in the last light for the page of the championships.
rows.push({name:'night',site:0,look:25,...night(higher)},{name:'champions',site:0,look:25,mount:2,...dusk(sky)})
// The eight landscapes, each where it can be told from the seven others: the mountain above the gate,
// the cliff in the forest, the wet strand, the great house, the volcano with its smoke, the lavender,
// the castle.
const wide={back:8.4,fov:34,up:1.05,foot:.12,off:-.04}
rows.push(
 {name:'land-alps',site:200,fence:35,beside:-36,mount:2,...wide},
 {name:'land-jungle',site:201,fence:12,beside:-42,...wide},
 {name:'land-shore',site:202,second:79.45,beside:38,mount:2,back:7,fov:34,up:.7,foot:.13},
 {name:'land-autumn',site:203,fence:28,beside:26,mount:2,...wide},
 {name:'land-blossom',site:204,fence:17,beside:46,mount:2,...wide,back:6.4,up:.7,foot:.13,at:.6},
 {name:'land-lavender',site:205,second:117.5,beside:72,mount:2,back:7.5,fov:34,up:.8,foot:.12},
 {name:'land-heather',site:206,fence:37,beside:-43,...wide}
)
// The passage of a Grand Prix, ridden for it: site 300 on are the dressage tests in tools/riding/asking.ts.
rows.push({name:'dressage',site:302,second:129.6,beside:-40,mount:2,back:7,fov:34,up:.8,foot:.13})
// Tries: TRY='[{"site":5,"way":-90}]' SHEET=1 node tools/shoot/menu.mjs OUT t0
if(process.env.TRY)for(const [i,t] of JSON.parse(process.env.TRY).entries())rows.push({look:25,mount:i%3,...t,name:'t'+i,site:at(t.site??0)})
