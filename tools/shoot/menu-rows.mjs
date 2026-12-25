// One row for each picture of the menus. The words are explained at Row in menu-page.ts.
// Every arena has its landmark at the far end. The lens points a little to the right of
// it, so that it stands left of horse and rider and clear of them.
// Thirty-two times the same jump is one picture with thirty-two backdrops. So there are five
// kinds of pictures, as a photographer brings them home from a day at a show.
const at=site=>site>9?site+90:site
// Over the fence. On this course he comes towards such a lens at fences 4 and 5 only.
const high={fence:4,off:-.08,back:6.4},higher={fence:5,off:.02,back:6.8},early={fence:4,off:-.17,back:6},later={fence:5,off:-.1,back:6.2}
// Landed, the fence behind him.
const landed={fence:4,off:.42,back:8}
// In canter: into the picture, past the lens, and towards it from far away.
const into={way:-60,back:14,fov:22,up:1.6,foot:.14,kind:'canter'},past={way:-90,back:11,fov:26,up:.6,foot:.12,kind:'canter'},towards={way:160,back:16,fov:17,up:1.4,foot:.12,kind:'canter'}
// From a seat in the stand: the whole place, and the pair in it.
const stand={way:-90,back:24,fov:30,up:4.6,foot:.2,kind:'wide'}
const kinds=[
 high,stand,later,landed,{...towards,nth:1},stand,early,{...towards,nth:1},   // Athens, Aachen, Calgary, Dublin, Rome, Paris, Monaco, Doha
 later,into,landed,past,into,higher,stand,towards,      // Geneva, London, Hickstead, Versailles, Chantilly, La Baule, Hamburg, Stockholm
 landed,past,towards,high,towards,past,early,stand,     // St. Gallen, Rotterdam, Falsterbo, Wellington, Miami Beach, New York, Mexico City, Rio
 past,high,into,landed,later,stand,past,early           // Shanghai, AlUla, then as in content/circuit.ts
]
// Two places have a course of their own, drawn for their ring, and are photographed on it. Paris
// over the fence of the carousels, with the clock and the stairs behind him. New York over the
// steps of a brownstone, with the towers on the left of him and the bridge on the right.
const own={5:{track:0,rider:'good:7',look:0,fence:4,off:-.02,back:7,fov:38,up:.75,foot:.16},21:{track:0,off:.02,back:7,up:1.5}}
export const rows=kinds.map((kind,i)=>({name:String(i),site:at(i),mount:i%3,look:25,...own[i]??kind}))
// The first look into the hall of Paris, before anybody has come in: web/interface/taken.ts.
rows.push({name:'gate-5',site:5,track:0,rider:'good:7',look:0,fence:4,off:-.6,back:16,fov:44,up:2.3,foot:.2,bare:true})
// Tries: TRY='[{"site":5,"way":-90}]' SHEET=1 node tools/shoot/menu.mjs OUT t0
if(process.env.TRY)for(const [i,t] of JSON.parse(process.env.TRY).entries())rows.push({look:25,mount:i%3,...t,name:'t'+i,site:at(t.site??0)})
