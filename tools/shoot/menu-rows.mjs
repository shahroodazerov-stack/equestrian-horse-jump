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
// Three places have a course of their own, drawn for their ring, and are photographed on it. Paris
// over the fence of the carousels, with the clock and the stairs behind him. New York towards the
// left, with the towers in the last sun before him and the masts of the ships behind.
const own={3:{...dusk(over),mount:2},5:{track:0,rider:'good:7',look:0,fence:4,off:-.02,back:7,fov:38,up:.75,foot:.16},21:{track:0,fence:10,off:.02,back:7,up:1.2,evening:true,mount:1},
 // Geneva has the mountains and the fountain at the far end of its hall, under the ring of light.
 8:{track:0,rider:'good:7',look:0,fence:7,off:.02,back:6.4,fov:42,up:.5,foot:.06,mount:0}}
export const rows=kinds.map((kind,i)=>({name:String(i),site:at(i),mount:(i+Math.floor(i/3))%3,look:25,...own[i]??kind}))
// Bercy over the first part of the double along the boards, with the gate, the tower and the red stands behind them.
rows.push({name:'32',site:122,track:0,rider:'good:7',look:205,fence:15,off:-.02,back:6.4,fov:40,up:.5,foot:.08,mount:1})
// The first look into the hall of Paris, before anybody has come in: web/interface/taken.ts.
rows.push({name:'gate-32',site:122,track:0,rider:'good:7',look:0,fence:4,off:-.6,back:16,fov:44,up:2.3,foot:.2,bare:true})
rows.push({name:'gate-5',site:5,track:0,rider:'good:7',look:0,fence:4,off:-.6,back:16,fov:44,up:2.3,foot:.2,bare:true})
// Athens under its lamps, and in the last light for the page of the championships.
rows.push({name:'night',site:0,look:25,...night(higher)},{name:'champions',site:0,look:25,mount:2,...dusk(sky)})
// The eight landscapes, each where it can be told from the seven others, horse and rider towards the lens: the great
// peak, the red track, the wrecks in the surf, the log above the lake, the old cherry, the lavender, the castle, the
// covered bridge. They name the second, because seeking by metre takes minutes late in a course, or a fence.
rows.push(
 {name:'land-alps',site:200,fence:20,off:-.25,beside:22,mount:2,back:6.8,fov:36,up:.8,foot:.12},
 {name:'land-jungle',site:201,second:79.783,beside:-35,mount:2,back:6.8,fov:36,up:.8,foot:.12},
 {name:'land-shore',site:202,second:50.45,beside:25,mount:1,back:6.8,fov:36,up:.8,foot:.12},
 {name:'land-autumn',site:203,second:242.8,beside:-40,mount:2,back:6.8,fov:36,up:.8,foot:.12},
 {name:'land-blossom',site:204,second:92.467,beside:40,mount:2,back:6.8,fov:36,up:.8,foot:.12},
 {name:'land-lavender',site:205,second:246.567,beside:45,mount:1,back:6.8,fov:36,up:.8,foot:.12},
 {name:'land-heather',site:206,second:255.067,beside:-43,mount:2,back:6.2,fov:36,up:1.4,foot:.14},
 {name:'land-bluegrass',site:207,second:90.417,beside:-30.5,mount:1,back:6.8,fov:36,up:.8,foot:.12}
)
// The passage of a Grand Prix, ridden for it: site 300 on are the dressage tests in tools/riding/asking.ts.
rows.push({name:'dressage',site:302,second:129.6,beside:-40,mount:2,back:7,fov:34,up:.8,foot:.13})
// Tries: TRY='[{"site":5,"way":-90}]' SHEET=1 node tools/shoot/menu.mjs OUT t0
if(process.env.TRY)for(const [i,t] of JSON.parse(process.env.TRY).entries())rows.push({look:25,mount:i%3,...t,name:'t'+i,site:at(t.site??0)})
