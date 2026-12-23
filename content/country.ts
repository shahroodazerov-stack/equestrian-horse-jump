// Cross-country landscapes. Every track runs over the same rolling ground as
// the simulation, in a different part of it, and crosses its river at two
// hollows where the ground lies level enough for water to stand.
import {gate,len,length,terrain,type Course,type Gate,type P} from './courses'

export type Land={id:string,city:string,region:string,flag:string,name:string,line:string,length:string,
 // Two hollows on the river. Beach tracks follow a level strand instead.
 a:P,b:P,strand?:number,flip?:1|-1,seed:number}
export const lands:readonly Land[]=[
 // Each stands on the ground of a real cross-country venue.
 {id:'alps',city:'Kalispell',region:'Montana',flag:'us',name:'Flathead Valley',line:'Flower meadows, a cold green river and the Rocky Mountains straight ahead.',length:'',a:[116,814],b:[290,516],seed:3},
 {id:'jungle',city:'Deodoro',region:'Rio de Janeiro',flag:'br',name:'Atlantic forest',line:'Red earth between palms and giant trees, with the falls in your ears.',length:'',a:[684,1658],b:[514,1388],flip:-1,seed:11},
 {id:'shore',city:'Burnham Market',region:'North Norfolk',flag:'gb',name:'Norfolk shore',line:'A gallop along the surf, then home through the dunes and pinewoods.',length:'',a:[1660,1942],b:[1900,1676],strand:1856.5,seed:5},
 {id:'autumn',city:'Stamford',region:'Lincolnshire',flag:'gb',name:'Burghley park',line:'Great trees in full colour, a stone bridge and the old house beyond the lake.',length:'',a:[278,1652],b:[110,1382],seed:21},
 {id:'blossom',city:'Karuizawa',region:'Nagano',flag:'jp',name:'Cherry valley',line:'Cherry avenues and thatched farms below the snows of Mount Asama.',length:'',a:[1094,1096],b:[1268,798],flip:-1,seed:8},
 {id:'lavender',city:'Pratoni del Vivaro',region:'Lazio',flag:'it',name:'Alban hills',line:'Umbrella pines, cypresses and lavender on the slopes of an old volcano.',length:'',a:[868,224],b:[694,522],seed:14},
 {id:'heather',city:'Blair Atholl',region:'Perthshire',flag:'gb',name:'Highland estate',line:'Purple hillsides, a still loch and a white castle among the pines.',length:'',a:[862,792],b:[690,1090],seed:17},
 {id:'bluegrass',city:'Lexington',region:'Kentucky',flag:'us',name:'Bluegrass park',line:'Board fences, great oaks and the greenest galloping turf there is.',length:'',a:[1260,1368],b:[1088,1664],seed:29}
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
function loop(l:Land):P[]{
 const {half:h,at}=frame(l),r=rand(l.seed*7919),j=(k:number)=>(r()-.5)*2*k
 const shape:P[]=[[40,-404],[-140,-412+j(26)],[-318+j(24),-338+j(24)],[-376+j(20),-198+j(20)],[-h-52,-112],[-h,-40],[-h,40],[-h-14,112],
  [-292+j(24),214+j(18)],[-300+j(26),360+j(24)],[-138+j(20),438+j(24)],[24+j(20),348+j(26)],[172+j(20),414+j(26)],[336+j(24),348+j(26)],[356+j(18),190+j(18)],[h+46,108],
  [h,40],[h,-40],[h+18,-112],[318+j(22),-206+j(20)],[336+j(20),-342+j(18)],[236,-420]]
 return shape.map(p=>at(...p))
}
// Along the strand, up into the dunes and back behind them.
function coast(l:Land):P[]{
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
function track(l:Land):Course{
 const pts=l.strand?coast(l):loop(l),n=pts.length
 // Close the loop but leave a gap between the finish and the start.
 const spline=(i:number):P=>{const k=Math.floor(i),t=i-k;return [0,1].map(j=>{const [a,b,c,d]=[-1,0,1,2].map(q=>pts[(k+n+q)%n][j]);return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-a-3*c+d)))}) as P}
 let route:P[]=[],last=spline(0);route.push(last)
 for(let i=1;i<=24000;i++){const q=spline(i/24000*(n-.36));if(len(q,last)>=.55){route.push(q);last=q}}
 const total=length(route),station=(d:number)=>{
  let i=0;while(i<route.length-2&&d>len(route[i],route[i+1])){d-=len(route[i],route[i+1]);i++}
  const a=route[i],b=route[i+1],w=len(a,b),f:P=[(b[0]-a[0])/w,(b[1]-a[1])/w];return {p:[a[0]+d*f[0],a[1]+d*f[1]] as P,f}
 }
 // How far the heading turns over forty metres either side.
 const bend=(d:number)=>{const a=station(Math.max(0,d-26)).f,b=station(d).f,c=station(Math.min(total-1,d+18)).f;return Math.max(Math.acos(Math.min(1,a[0]*b[0]+a[1]*b[1])),Math.acos(Math.min(1,c[0]*b[0]+c[1]*b[1])))}
 // The run into the water starts seven metres before the middle of the river.
 const fords:number[]=[],wet:number[]=[]
 if(!l.strand)for(const q of [l.a,l.b]){let best=1e9,at=0,d=0;for(let i=1;i<route.length;i++){d+=len(route[i-1],route[i]);const k=len(route[i],q);if(k<best){best=k;at=d}}wet.push(at-7)}
 const spots:number[]=[],r=rand(l.seed*104729)
 for(let d=92;d<total-70;){
  const near=wet.find(w=>Math.abs(w-d)<74&&!spots.includes(w))
  if(near!==undefined){spots.push(near);d=near+88+r()*34;continue}
  // Settle on the straightest stride within reach.
  let best=d,score=9;for(let q=d-16;q<=d+34;q+=2){if(wet.some(w=>Math.abs(w-q)<62)||q>total-62)continue;const s=bend(q)+.0016*Math.abs(q-d);if(s<score){score=s;best=q}}
  if(score<.30)spots.push(best)
  d=best+92+r()*46
 }
 const g:Gate[]=[gate(station(0).p,station(0).f)],kinds=[5,3,5,3,4,5,3,5,5,3,5,3,3,5,3,4,3,5]
 spots.forEach((d,i)=>{
  const {p,f}=station(d),ford=wet.includes(d),k=ford?3:kinds[(i+l.seed)%kinds.length]
  if(ford)fords.push(i+1)
  g.push(gate(p,f,i+1,ford?.74:k===6?.25:.88+(i*7%4)*.06,k===6?1.6:.35,(i+l.seed)%6,0,k,5))
 })
 g.push(gate(route.at(-1)!,station(total-.5).f,spots.length+1))
 const hill=length(route,true)
 return {id:'xc-'+l.id,name:l.name,mode:2,night:false,land:l.id,fords,question:l.line,g,route,spawn:[route[0][0]-14*g[0].d[0],route[0][1]-14*g[0].d[1]],yaw:Math.atan2(...g[0].d),len:hill,limit:Math.ceil(hill/9)}
}
export const trails:readonly Course[]=lands.map(track)
export const trailOf=(id:string)=>trails.find(c=>c.land===id)
export const jumpName=(c:Course,g:Gate)=>c.fords?.includes(g.num)?'The water':g.k===3&&g.num%3===2?walls[c.land!][0]:g.k===4?walls[c.land!][1]:themes[c.land!][themeOf(c,g)][g.k===5?2:g.k===3&&g.num%3===1?0:1]
// Ground of a strand that the surf runs over.
export const tide=-.16
export const surf=(c:Course,x:number,v:number)=>{const l=landOf(c);return !!l?.strand&&v>l.strand-30&&terrain(x,v)<tide}

// The river: where its middle runs, how wide it is and how high it stands.
// It lies flat enough to cross at the two hollows and wanders between them.
export type River={centre:(s:number)=>number,wide:(s:number)=>number,level:(s:number)=>number,meander:number[]}
const smooth=(a:number,b:number,x:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
const lakes:Record<string,[number,number]>={autumn:[62,14],heather:[84,16],blossom:[34,11],bluegrass:[30,9],lavender:[13,9],jungle:[17,15],alps:[13,12]}
export function river(l:Land):River{
 const {half:h}=frame(l),r=rand(l.seed*331),[lake,wide]=lakes[l.id]??[14,11],depth=.17
 const la=terrain(...l.a)+depth,lb=terrain(...l.b)+depth,p1=r()*6.28,p2=r()*6.28,amp=l.id==='jungle'||l.id==='alps'?24:15
 return {meander:[amp,p1,p2,h],
  centre:s=>amp*(Math.sin(s*.0117+p1)+.55*Math.sin(s*.0243+p2))*smooth(16,70,Math.abs(Math.abs(s)-h)),
  wide:s=>Math.max(wide+1.6*Math.sin(s*.031+p2)+(Math.abs(s)<h?(lake-wide)*smooth(24,95,h-Math.abs(s)):0),13*(1-smooth(10,34,Math.abs(Math.abs(s)-h)))),
  level:s=>la+(lb-la)*(s+h)/(2*h)}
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
export const inWater=(c:Course,x:number,v:number)=>{const y=waterAt(c,x,v);return y!==undefined&&terrain(x,v)<y-.015}
