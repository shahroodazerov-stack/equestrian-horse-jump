import type {Course} from './courses'
// How large the ring of a show is, in metres from the middle: `half` to a long side,
// `north` to the far end, `south` to the end with the gate, as far as a horse can go.
// The rail stands a metre further out. `gate` says where the gate is across the ring.
// `outline` is the rail itself where a ring is no rectangle: its corners as [x, z], in the order
// left end of the gate side, up the left, across the far end and down the right. The other numbers
// are then the box around it, a metre inside, and the gate side still lies on z 60.
// `close` marks a hall where everything is as near as it is in a real one, see asLaid.
// `tight` is a ring that is hardly wider than a hall: turns are shorter there and a horse passes closer behind a fence.
// `lane` is where a straight line from one end to the other has room, where that is not the middle.
// `stands` is what is built into the ring and never carried out: circles, [x, z, radius].
export type Floor={half:number,north:number,south:number,gate:number,outline?:readonly Corner[],close?:true,tight?:true,lane?:number,stands?:readonly (readonly [number,number,number])[],
 // What always stands in the ring, whatever the course: a ditch between hedges, a palm. Middle and radius.
 keep?:readonly (readonly [x:number,z:number,r:number])[]}
export type Corner=readonly [number,number]
const field:Floor={half:44,north:59,south:59,gate:-30}
// The box of a ring that is drawn by its corners.
export const drawn=(gate:number,outline:readonly Corner[]):Floor=>({half:Math.max(...outline.map(p=>Math.abs(p[0])))-1,north:-Math.min(...outline.map(p=>p[1]))-1,south:59,gate,outline})
// A hall is as large as it is. In the great nave a horse has 44 by 100 m, a field
// has 88 by 118. The gate end stays where every ring has it, the others come nearer.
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
const possolo:Floor=drawn(15,[[-7,60],[-16.5,57],[-25,49.5],[-30.5,41.5],[-33,30],[-33.6,5],[-34,-20],[-33,-30],[-29,-38.5],[-21.5,-46],[-10,-51],[1,-52.3],[13,-49.5],[25,-41],[31,-33],[33,-22],[34,10],[34.6,30],[34,43],[30,53],[22,60]])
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
export const floors:Record<number,Floor>={32:bercy,18:heath,30:montenmedio,29:possolo,31:olimpica,6:quay,28:epi,5:{half:22,north:41,south:59,gate:-13},8:palexpo,7:alshaqab}
// The ring that courses with the number of a hall plus 100 were drawn for, where it has got its real size since.
const before:Record<number,Floor>={8:{half:25,north:31,south:59,gate:-16},19:wellington,20:miami,21:newyork,22:mexico,23:rio}
// Of a line of six bars that ends so far up a ring: where it stands across it, or nothing if no ring was ever as long.
export const laneOf=(north:number)=>{const f=[...Object.values(planned),...Object.values(before)].find(q=>Math.floor(q.north)===north);return f&&(f.lane??0)}
// A hall whose courses are drawn before it is as narrow stands only here.
export const planned:Record<number,Floor>={...floors}
export const floorAt=(site?:number):Floor=>site===undefined?field:floors[site]??field
// A ride from before the hall had its own size keeps the field it was ridden in. The courses
// drawn for a hall have the number of their venue plus 100 in their id, and its six bars say
// how far up the ring they reach. In every other ring those are courses for a field, and so are
// the ones with 200 more, which begin more kindly (opening.ts). What is drawn for a ring in its
// real size has the number of the venue plus 300.
// A ring that is larger than a field has room for every course that was ever drawn for one.
const roomy=(f:Floor)=>!!f.outline&&f.half>=field.half&&f.north>=field.north
const halls=[5]
// How far up it six bars may stand: a whole number of two figures, because it stands in their name.
export const barsUp=(f:Floor)=>Math.min(99,Math.floor(f.north))
const own=(id:string,at:number)=>{const six=/^bars\d+(?:n(\d\d))?/.exec(id);return six?!!six[1]&&(!before[at]||+six[1]===barsUp(floorAt(at))):(halls.includes(at)?/^[a-z]+[13]\d\d(?!\d)/:/^[a-z]+3\d\d(?!\d)/).test(id)}
// The ring that a course was drawn for, by its name alone. Nothing for a field.
export const drawnFor=(id:string):Floor|undefined=>{const n=/^[a-z]+([13]\d\d)(?!\d)/.exec(id)?.[1];return n?own(id,+n%100)?planned[+n%100]:once(id,+n%100):undefined}
// The ring of that hall as it was when a course for it had 100 more, or six bars that did not reach as far.
const once=(id:string,at:number)=>before[at]&&/^(?:[a-z]+1\d\d(?!\d)|bars\d+n)/.test(id)?before[at]:undefined
// In such a hall the fences stand closer to each other and to the boards than anybody would draw them
// for a field, and one turns shorter, as one does there.
export const asLaid=(id:string)=>!!drawnFor(id)?.close
export const northOf=(c:Pick<Course,'id'>)=>{const f=drawnFor(c.id);return f&&barsUp(f)}
export const floorOf=(c?:Pick<Course,'id'|'circuit'|'home'>):Floor=>{const at=c&&!c.home?c.circuit?.site:undefined;return at!==undefined&&once(c!.id,at)||floorAt(at!==undefined&&(roomy(floorAt(at))||own(c!.id,at))?at:undefined)}
// A hall that has become smaller has no room for the rounds that were ridden in it before.
// They are shown in the open air, in a ring of the size they had: the same ride with the
// same result, and another view behind it. The lawn of Falsterbo has its corners cut off: the courses of today stay clear of them, the first ones did not.
// What stands in a real ring all year and is never carried out for a course: x, z and radius with its planting.
export const standing:Record<number,readonly (readonly [x:number,z:number,r:number])[]>={19:[[.7,-13,3.5],[.7,25,3.5]],22:[[2,-1.5,3.4]]}
const elsewhere:Record<number,number>={18:26,29:26,30:26,31:26,5:12,7:15,6:26,8:15,32:5,28:26,19:12,20:12,21:12,22:12,23:12},moved=new WeakMap<Course,Course>()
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
// The same, and clear of what always stands in the ring.
export const open=(f:Floor,x:number,z:number)=>(f.keep??[]).reduce((d,[a,b,r])=>Math.min(d,Math.hypot(x-a,z-b)-r),inside(f,x,z))
function within(o:readonly Corner[],x:number,z:number){
 let near=Infinity,odd=false
 for(let i=0,j=o.length-1;i<o.length;j=i++){
  const [a,b]=o[j],[c,d]=o[i],e=c-a,g=d-b,t=Math.max(0,Math.min(1,((x-a)*e+(z-b)*g)/(e*e+g*g||1))),u=x-a-t*e,v=z-b-t*g
  near=Math.min(near,u*u+v*v)
  if(b>z!==d>z&&x<a+e*(z-b)/g)odd=!odd
 }
 return odd?Math.sqrt(near):-Math.sqrt(near)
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
