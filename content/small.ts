import type {Course} from './courses'
// How large the ring of a show is, in metres from the middle: `half` to a long side,
// `north` to the far end, `south` to the end with the gate, as far as a horse can go.
// The rail stands a metre further out. `gate` says where the gate is across the ring.
// `outline` is the rail itself where a ring is no rectangle: its corners as [x, z], in the order
// left end of the gate side, up the left, across the far end and down the right. The other numbers
// are then the box around it, a metre inside, and the gate side still lies on z 60.
// `close` marks a hall where everything is as near as it is in a real one, see asLaid.
// `lane` is where a straight line from one end to the other has room, where that is not the middle.
// `stands` is what is built into the ring and never carried out: circles, [x, z, radius].
export type Floor={half:number,north:number,south:number,gate:number,outline?:readonly Corner[],close?:true,lane?:number,stands?:readonly (readonly [number,number,number])[]}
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
export const floors:Record<number,Floor>={32:bercy,5:{half:22,north:41,south:59,gate:-13},8:palexpo,7:alshaqab}
// The ring that courses with the number of a hall plus 100 were drawn for, where it has got its real size since.
const before:Record<number,Floor>={8:{half:25,north:31,south:59,gate:-16}}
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
const own=(id:string,at:number)=>{const six=/^bars\d+(?:n(\d\d))?/.exec(id);return six?!!six[1]&&(!before[at]||+six[1]===Math.floor(floorAt(at).north)):(halls.includes(at)?/^[a-z]+[13]\d\d(?!\d)/:/^[a-z]+3\d\d(?!\d)/).test(id)}
// The ring that a course was drawn for, by its name alone. Nothing for a field.
export const drawnFor=(id:string):Floor|undefined=>{const n=/^[a-z]+([13]\d\d)(?!\d)/.exec(id)?.[1];return n?own(id,+n%100)?planned[+n%100]:once(id,+n%100):undefined}
// The ring of that hall as it was when a course for it had 100 more, or six bars that did not reach as far.
const once=(id:string,at:number)=>before[at]&&/^(?:[a-z]+1\d\d(?!\d)|bars\d+n)/.test(id)?before[at]:undefined
// In such a hall the fences stand closer to each other and to the boards than anybody would draw them
// for a field, and one turns shorter, as one does there.
export const asLaid=(id:string)=>!!drawnFor(id)?.close
// How far up it six bars may stand: a whole number, because it stands in their name.
export const northOf=(c:Pick<Course,'id'>)=>{const f=drawnFor(c.id);return f&&Math.floor(f.north)}
export const floorOf=(c?:Pick<Course,'id'|'circuit'|'home'>):Floor=>{const at=c&&!c.home?c.circuit?.site:undefined;return at!==undefined&&once(c!.id,at)||floorAt(at!==undefined&&(roomy(floorAt(at))||own(c!.id,at))?at:undefined)}
// A hall that has become smaller has no room for the rounds that were ridden in it before.
// They are shown in the open air, in a ring of the size they had: the same ride with the
// same result, and another view behind it.
const elsewhere:Record<number,number>={5:12,7:15,8:15,32:5},moved=new WeakMap<Course,Course>()
export function shownIn(c:Course):Course{
 const at=c.circuit,to=at&&!c.home&&floors[at.site]&&!own(c.id,at.site)?elsewhere[at.site]:undefined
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
// things nobody can ride into: [across, up the ring, radius].
const filled=new WeakMap<Floor,[number,number,number][]>()
export function corners(f:Floor):[number,number,number][]{
 if(!f.outline)return []
 let list=filled.get(f);if(list)return list
 filled.set(f,list=[])
 const r=8,way=round(f)
 for(let s=0;s<way.length;s+=2.4){
  const {x,z,out:[a,b]}=way.at(s),X=x+a*(r-.6),Z=z+b*(r-.6)
  // Along the sides of the box the box itself is the limit.
  if(Math.abs(x)>f.half-.2||z<-f.north+.2||z>f.south-.2)continue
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
