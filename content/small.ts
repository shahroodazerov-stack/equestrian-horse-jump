import type {Course} from './courses'
// How large the ring of a show is, in metres from the middle: `half` to a long side,
// `north` to the far end, `south` to the end with the gate, as far as a horse can go.
// The rail stands a metre further out. `gate` says where the gate is across the ring.
// `outline` is the rail itself where a ring is no rectangle: its corners as [x, z], in the order
// left end of the gate side, up the left, across the far end and down the right. The other numbers
// are then the box around it, a metre inside, and the gate side still lies on z 60.
export type Floor={half:number,north:number,south:number,gate:number,outline?:readonly Corner[]}
export type Corner=readonly [number,number]
const field:Floor={half:44,north:59,south:59,gate:-30}
// The box of a ring that is drawn by its corners.
export const drawn=(gate:number,outline:readonly Corner[]):Floor=>({half:Math.max(...outline.map(p=>Math.abs(p[0])))-1,north:-Math.min(...outline.map(p=>p[1]))-1,south:59,gate,outline})
// A lawn with round ends: the radius of the ends, the middle of the near and of the far one, and how
// much of the near end is straight for the gate, to either side of the middle.
const oval=(r:number,near:number,far:number,flat:number):Corner[]=>{
 const arc=(z:number,from:number,to:number,n:number)=>Array.from({length:n+1},(_,i):Corner=>{const a=from+(to-from)*i/n;return [Math.round(100*r*Math.sin(a))/100,Math.round(100*(z+r*Math.cos(a)))/100]}),a=Math.asin(flat/r),q=Math.PI/2
 return [...arc(near,-a,-q,10),...arc(far,-q,-3*q,24),...arc(near,q,a,10)].map(([x,z]):Corner=>[x,Math.abs(z-60)<.02?60:z])
}
// Piazza di Siena, the whole lawn inside its hedge, 164 by 66 m, as it has been ridden since 2023.
const siena=drawn(-3,oval(33,27.98,-71,8))
// A hall is as large as it is. In the great nave a horse has 44 by 100 m, a field
// has 88 by 118. The gate end stays where every ring has it, the others come nearer.
// The Etoile Royale of 2024: the rail of the summer's ring, 110 by 76 m. Its riders came in by a corner.
const etoile=drawn(33,[[-38,60],[-38,-50],[38,-50],[38,60]])
// The lawn of the July show at Chantilly, 100 by 150 m between its boards. The riders wait at the south-west corner.
const ecuries=drawn(40,[[-50,60],[-50,-90.7],[50,-90.7],[50,60]])
export const floors:Record<number,Floor>={4:siena,11:etoile,12:ecuries,5:{half:22,north:41,south:59,gate:-13},8:{half:25,north:31,south:59,gate:-16}}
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
const halls=[5,8]
const own=(id:string,at:number)=>{const six=/^bars\d+(n\d\d)?/.exec(id);return six?!!six[1]:(halls.includes(at)?/^[a-z]+[13]\d\d(?!\d)/:/^[a-z]+3\d\d(?!\d)/).test(id)}
// The ring that a course was drawn for, by its name alone. Nothing for a field.
export const drawnFor=(id:string):Floor|undefined=>{const n=/^[a-z]+([13]\d\d)(?!\d)/.exec(id)?.[1];return n&&own(id,+n%100)?planned[+n%100]:undefined}
// How far up it six bars may stand: a whole number, because it stands in their name. They need no more than a field has.
export const barsIn=(f:Floor)=>Math.floor(Math.min(field.north,f.north))
export const northOf=(c:Pick<Course,'id'>)=>{const f=drawnFor(c.id);return f&&barsIn(f)}
export const floorOf=(c?:Pick<Course,'id'|'circuit'|'home'>):Floor=>{const at=c&&!c.home?c.circuit?.site:undefined;return floorAt(at!==undefined&&(roomy(floorAt(at))||own(c!.id,at))?at:undefined)}
// A hall that has become smaller has no room for the rounds that were ridden in it before.
// They are shown in the open air, in a ring of the size they had: the same ride with the
// same result, and another view behind it.
const elsewhere:Record<number,number>={4:10,5:12,8:15,11:10},moved=new WeakMap<Course,Course>()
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
