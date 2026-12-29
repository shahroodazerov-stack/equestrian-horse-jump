// Which fence stands where, what hangs in it and how many poles it has. No drawing here, so that the
// physics of the poles (web/physics) can ask the same question.
import {label,type Course,type Gate} from '../../content/courses'
import {apart,palette} from './fence-colours'
import {risingHere,risingPoles} from '../../content/home-fence'
import {giantOf} from './fence-giants'
import {identities,identity} from './identity'
import {lorries as pieces,type Piece as Load} from './real/lorries'
import {gears} from './real/gears'
import {hangs,pieceOf,type Gear,type Piece} from './real/show-fences'
import {lorries} from './real/lots'

// What a course designer has on his lorry. Two fences in a row are never of one kind, and a
// course of twelve has at least seven. The number is the one behind the dash in a name.
export const kinds=['sign','poles','box','planks','gate','wall','brush','flowers','water','casks','cross','open'] as const
export type Kind=typeof kinds[number]
// The wings: S is the one that only this place has. o a framed panel, v a low wall with the
// vessel of the place, s slats, b a closed board, f a steel frame, a aluminium, t a tree
// trunk, p a pier, l a lattice, n nothing but the upright, h a hoop, w a hurdle, r rays,
// 1 to 5 the old things of Paris.
export type Wing='S'|'o'|'v'|'s'|'b'|'f'|'a'|'t'|'p'|'l'|'n'|'h'|'w'|'r'|'1'|'2'|'3'|'4'|'5'
// `hue` is one of the four paints of the course (fence-colours.ts).
// `num` tells a place that has more than three wings which one this fence wears, `part`
// which of the two or three fences of a combination it is.
export type Design={site:number,v:number,name:string,rails:number,room:number,num?:number,part?:number,kind:Kind,wing:Wing,hung:Hung[],make:number,level:number,hue?:number,
 // The sculpture of the show (fence-giants.ts).
 giant?:boolean
 // Of a show that brings its own set: this fence of it (real/gear.ts), and the word on its block.
 gear?:Piece,set?:Gear,label?:string,
 // Nothing grows at it.
 bare?:boolean
 // In a ring as it really is, the piece of its lorry (real/lorries.ts).
 own?:number}
// One row for each place, in the order of `stops`: how its first fence is put together, the
// wings on the lorry in the order in which they come down, and the kinds that this designer
// likes best. The first fence of a show wears the wing of the place and nothing else does,
// but for the one or two that come back late in the course.
//   under  the panel of the place under two or three poles     tall   the same as a wall, one pole over it
//   plank  a low panel, a plank and two poles                  gate   the panel under a gate of the place
type Row=[first:'under'|'tall'|'plank'|'low',wings:string,likes:string]
const rows:Row[]=[
 ['under','S','sign'],
 ['tall','abofrlvs','planks brush water poles gate flowers wall open cross box'],
 ['plank','twsnovlb','poles casks planks water brush wall open cross gate flowers box'],
 ['tall','lsopnvbw','gate flowers brush water planks poles wall cross open box'],
 ['tall','plnvobhs','flowers wall poles cross planks casks water brush open gate box'],
 ['under','2354lf1n','planks brush water flowers poles wall gate cross box open'],
 ['low','fhoabsvn','open planks water poles casks gate flowers cross box wall'],
 ['under','opblfvnr','wall poles water flowers open planks gate cross brush box'],
 ['plank','ahbfsnor','gate poles water planks wall brush open cross flowers box'],
 ['tall','opslbvnr','brush gate poles water wall planks flowers cross open box'],
 ['low','wsntlobv','poles brush gate water casks planks wall open cross flowers box'],
 ['under','lpvobnfs','flowers planks wall water poles gate brush cross open box'],
 ['tall','vobplsnw','brush poles gate cross wall water flowers planks open box'],
 ['plank','rshnbova','planks flowers poles open water gate casks brush cross box wall'],
 ['tall','fpasnobl','wall planks water casks poles gate open brush cross box flowers'],
 ['plank','snbhalov','poles gate cross planks brush water wall open flowers box'],
 ['under','wtlsnovb','casks poles gate brush water planks open flowers cross wall box'],
 ['tall','ashbfnrv','open planks water gate casks poles flowers wall cross brush box'],
 ['low','nwsrhtob','planks open poles casks water gate brush box cross flowers wall'],
 ['plank','plshvobn','planks open poles wall water gate flowers'],
 ['plank','hrbfanso','open planks poles water wall gate flowers'],
 ['plank','fapbonhs','planks open poles water wall gate flowers'],
 ['plank','bprlvosn','planks poles open wall water gate flowers'],
 ['plank','hbnfrvas','poles planks open water wall gate flowers'],
 ['under','olbnhvsr','gate water poles wall flowers planks open cross brush box'],
 ['low','lwnosbvh','poles brush water gate planks open flowers box cross wall'],
 ['plank','fsatwbno','casks open planks poles water gate cross brush wall box flowers'],
 ['tall','pwbnovrt','wall poles planks open casks water gate flowers cross brush box'],
 ['plank','nhsfbvrl','planks water open flowers poles casks cross gate wall box'],
 ['under','bpsonvlh','poles flowers wall gate water planks casks open cross box'],
 ['tall','pobnlrvs','wall planks flowers poles cross water gate casks open brush box'],
 ['low','rhpbfvna','flowers wall open poles planks water cross gate casks box']
]
// Of what a place builds its uprights, one letter for each wing of its row in turn. b the
// braced beam in white, n a narrow post with a keyhole track, a aluminium with holes, t two
// steel tubes, k a trunk with its bark, p a pier with a strip of steel, x a box of boards,
// i iron with lacing. What a wing demands goes first: a trunk, a pier, an aluminium wing.
export const makes=['b','n','a','t','k','p','x','i'] as const
export type Make=typeof makes[number]
//                    Athens Aachen  Calgary Dublin  Rome    Paris   Monaco  Doha
const uprights:string[]=['b','xntb','kxnb','bnxi','pnxb','ixnb','nnnn','xbit',
 // Geneva London Hickstead Versailles Chantilly La Baule Hamburg Stockholm
 'tabx','xbni','nbxk','ibxn','bxni','bnxt','tnax','nxab',
 // St. Gallen Rotterdam Falsterbo Wellington Miami New York Mexico Rio
 'knxb','txab','nbnn','xnbt','xtab','tixn','xnbt','btxn',
 // Shanghai Tokyo Sydney AlUla Saint-Tropez Cascais Vejer Barcelona
 'xint','nxbk','tnbk','pxnb','nnnn','nnnn','nnbn','nnnn'
]
export const makeOf=(d:Design):Make=>{
 const u=uprights[d.site]??'b';if(d.gear)return 'a';if(d.giant)return 'b';if(d.wing==='S')return u[0] as Make
 const own=({t:'k',p:'p',a:'a',f:'t',h:'t',w:'n','2':'x'} as Partial<Record<Wing,Make>>)[d.wing];return own??u[1+d.make%(u.length-1)] as Make
}
const {min,max,floor}=Math
export const pitch=.305,thick=.051
// How the poles and boards of a fence hang, from its kind, its height and its number alone.
// `h` is the height of the last pole, `l` the spread. The front plane of a spread is lower.
export function shape(site:number,kind:Kind,h:number,l:number,num=1,part=0):{rails:number,room:number,hung:Hung[],level:number}{const level=h-(l?.11:0);return {...hang(site,kind,level,num,part),level}}
function hang(site:number,kind:Kind,level:number,num:number,part:number):{rails:number,room:number,hung:Hung[]}{
 const turn=(site*5+num*3+part)%6,poles=(least:number,most:number)=>max(1,min(most,1+floor((level-least)/pitch))),under=(n:number)=>level-(n-1)*pitch-thick
 // Boards hang below `n` poles with a hand's breadth of air, as many as there is room for.
 const boards=(n:number,sizes:number[],low:number)=>{const out:Hung[]=[];let y=under(n)-.045;for(const s of sizes){if(y-s<low)break;out.push({y:y-s/2,height:s,thick:s>.4?.040:.026,mass:s>.4?33*s:58*s});y-=s+.062}return out}
 // What stands on the ground ends four hands below the top of the front plane.
 const room=(most:number,n=2)=>max(.14,min(most,level-.41,under(n)-.04))
 if(kind==='sign'){
  const first=num===1?rows[site]?.[0]??'under':(['under','tall','plank','low'] as const)[(site+num)%4]
  if(first==='tall'&&level>.95)return {rails:1,room:min(level-.41,.86),hung:[]}
  if(first==='plank'&&level>1.02){const hung=boards(2,[.20],.36),bottom=hung.length?hung[0].y-.10:under(2);return {rails:2,room:max(.14,min(.42,bottom-.06)),hung}}
  if(first==='low'&&level>1.10)return {rails:poles(.44,3),room:max(.14,min(.36,under(poles(.44,3))-.07)),hung:[]}
  const rails=level>=1.24?3:2;return {rails,room:max(.14,min(.62,level-(rails===3?.685:.415))),hung:[]}
 }
 if(kind==='poles')return {rails:poles(.24,part?3:4),room:0,hung:[]}
 if(kind==='open')return {rails:poles(.50,part||turn%2?2:3),room:0,hung:[]}
 if(kind==='cross')return {rails:1,room:0,hung:[]}
 if(kind==='water')return {rails:poles(.42,turn%3?3:2),room:0,hung:[]}
 if(kind==='box'){const rails=poles(.42,3);return {rails,room:max(.14,min(.34,under(rails)-.04,level-.41)),hung:[]}}
 if(kind==='flowers'){const rails=poles(.50,turn%2?3:2);return {rails,room:max(.14,min(.44,under(rails)-.06,level-.41)),hung:[]}}
 if(kind==='brush'){const rails=level>.95&&turn%3?2:1;return {rails,room:room(rails===1?.92:.70,rails),hung:[]}}
 if(kind==='casks')return {rails:poles(.72,2),room:level>1.02&&turn%2===0?.56:room(.40),hung:[]}
 // One pole on a wall: `room` is where the coping ends.
 if(kind==='wall')return {rails:1,room:max(.2,under(1)-.035),hung:[]}
 // A plank or a gate loses its place where the fence is low: there two poles have to do.
 if(kind==='gate'){const n=level>1.34&&turn%2?2:1,tall=min(.62,max(.30,under(n)-.045-.20)),hung=boards(n,[tall],.12);return {rails:n,room:0,hung}}
 const set=[[.20,.20,.20],[.30,.18],[.22,.22],[.18,.18,.18],[.34],[.24,.24]][turn],n=turn===4||turn===2?poles(.5,2):level>1.25&&turn%2?2:1
 return {rails:n,room:0,hung:boards(n,part?set.slice(0,max(1,set.length-1)):set,.17)}
}
// A piece of the lorry of a real ring. Where the fence is low, what does not fit stays off.
function hangReal(p:Load,level:number):{rails:number,room:number,hung:Hung[]}{
 const low=p.room?.30:p.boards?.62:.24;let n=max(1,min(p.rails,1+floor((level-low)/pitch)));const under=(n:number)=>level-(n-1)*pitch-thick
 while(p.room&&n>1&&under(n)-.04<Math.min(p.room,.30))n--
 const hung:Hung[]=[];let y=under(n)-.045;for(const s of p.boards??[]){if(y-s<.17)break;hung.push({y:y-s/2,height:s,thick:.026,mass:58*s});y-=s+.062}
 return {rails:n,room:p.room?max(.12,min(p.room,level-.41,under(n)-.04)):0,hung}
}
// The lorry of a real ring is unloaded once for the course, each part of a combination a piece of its own.
const loads=new WeakMap<Course['g'],Map<Gate,number>>()
function laid(c:Course,site:number):Map<Gate,number>{
 const had=loads.get(c.g);if(had)return had
 const list=pieces[site]!,id=c.id.replace(/h\d+x?$/,''),off=[...id].reduce((a,q)=>(a*31+q.charCodeAt(0))%997,7),out=new Map<Gate,number>(),used=list.map(()=>0)
 let last=-1;for(const g of c.g){
  if(g.k!==1)continue
  const twin=g.alt?[...out.keys()].find(q=>q.num===g.num&&q.part===g.part):undefined;if(twin){out.set(g,out.get(twin)!);continue}
  const level=g.h-(g.l?.11:0);let own=0,best=1e9;list.forEach((p,i)=>{const cost=used[i]*20+(i===last?40:0)+(p.least&&level<p.least?99:0)+(p.wide&&!g.l?99:0)+(i-off-out.size+list.length*99)%list.length;if(cost<best){best=cost;own=i}});out.set(g,own);used[own]++;last=own
 }
 loads.set(c.g,out);return out
}
const named=new Map(identities.map((d,i)=>[d.fence,i]))
const nameOf=(site:number,kind:Kind)=>identity(site).fence+(kind==='sign'?'':'-'+kinds.indexOf(kind))
// From its name alone, for callers that only know the style of a wing.
export function designOf(style:string,g:Gate):Design|undefined{
 const [fence,v]=style.split(/-(?=\d+$)/),site=named.get(fence);if(site===undefined)return
 const kind=kinds[Number(v??0)];return {site,v:Number(v??0),name:style,num:g.num,part:g.part,kind,wing:kind==='sign'?'S':'o',make:g.num,...shape(site,kind,g.h,g.l,g.num,g.part)}
}
// The parts of a combination stand between the same wings, in the same paint. What hangs
// between them differs from part to part, so that the second question follows from the first.
const cousin:Partial<Record<Kind,Kind>>={sign:'poles',planks:'open',gate:'planks',wall:'brush',casks:'poles',flowers:'box',poles:'planks',brush:'box',box:'poles',open:'planks'}
// The lorry is unloaded once for the whole course, number by number. Every class over the
// same course finds the same fences, only higher.
const able=(kind:Kind,l:number,level:number)=>kind==='water'||kind==='cross'?l>0&&level>.85:kind==='casks'?level>.88:kind==='gate'||kind==='planks'?level>.80:kind==='wall'||kind==='brush'?level>.78:true
function unload(c:Course,site:number){
 const id=c.id.replace(/h\d+x?$/,''),[,wings,likes]=rows[site]??rows[0],list=['sign',...likes.split(' ')] as Kind[],off=[...id.replace(/\d+/,'')].reduce((a,q)=>(a*31+q.charCodeAt(0))%997,7)
 const out=new Map<number,{kind:Kind,wing:Wing,make:number,hue:number}>(),used=new Map<string,number>(),count=(k:string)=>used.get(k)??0,last:string[]=[];let ends:Kind|undefined;const paints=palette(site),worn=[0,0,0,0],shown:number[]=[],near=(a:number,b:number|undefined)=>b!==undefined&&apart(paints[a],paints[b])<80
 const put=(num:number,kind:Kind,wing:Wing)=>{
  // Never the paint of the fence before, nor of the show just before its own fence comes back.
  let hue=0;if(wing!=='S'){let best=1e9;paints.forEach((_,i)=>{const c=worn[i]*10+(near(i,shown[0])?90:0)+(near(i,shown[1])?12:0)+(out.size%5===3&&near(i,0)?60:0)+(i+off+out.size)%paints.length;if(c<best){best=c;hue=i}})}worn[hue]++;shown.unshift(hue)
  out.set(num,{kind,wing,make:out.size+off,hue});for(const k of [kind,'w'+wing])used.set(k,count(k)+1);last.push(kind,wing)}
 for(const g of c.g){
  if(g.k!==1||out.has(g.num))continue
  const parts=c.g.filter(q=>q.k===1&&q.num===g.num);if(!out.size){put(g.num,'sign','S');if(parts.length===2)ends=cousin.sign;continue}
  const l=Math.min(...parts.map(q=>q.l)),level=Math.min(...parts.map(q=>q.h-(q.l?.11:0))),before=last.slice(-2),two=last.slice(-4,-2),n=out.size
  let kind='poles' as Kind,best=1e9
  list.forEach((k,i)=>{
   if(!able(k,l,level)||k===before[0]||k===ends)return
   const place=(i-1+list.length*2-(off%4)-n)%(list.length-1)
   const cost=count(k)*20+(two[0]===k?14:0)+place+(k==='water'||k==='cross'?-9:0)+(k==='sign'?(n<4||count(k)>2?99:n%5===4?-44:18):0)
   if(cost<best){best=cost;kind=k}
  })
  let wing:Wing='S';best=1e9
  if(kind!=='sign')[...wings].forEach((w,i)=>{const cost=count('w'+w)*20+(w===before[1]?200:w===two[1]?9:0)+(i+wings.length*9-n-off%3+1)%wings.length;if(cost<best){best=cost;wing=w as Wing}})
  put(g.num,kind,wing);ends=parts.length===2?cousin[kind]:undefined
 }
 return out
}
// Rides that were ridden when a fence was built in another way. The ride says how many poles
// hung there, how high the filling was and which boards hung under them, and the fence is drawn
// so for as long as anybody looks at that ride. By gate, because a course is copied on its way
// to the ring and its gates are not.
const stood=new WeakMap<Gate,readonly number[]>()
export const rowOf=({front,back,room,hung}:Poles)=>[front,back,room,...(hung??[]).slice(0,3).flatMap(d=>[d.y,d.height,d.thick,d.mass])]
export const polesOf=([front,back,room,...b]:readonly number[]):Poles=>({front,back,room,hung:Array.from({length:b.length>>2},(_,i)=>({y:b[4*i],height:b[4*i+1],thick:b[4*i+2],mass:b[4*i+3]}))})
// The course as that ride found it: the same one if nothing has changed since, otherwise one
// with gates of its own, so that who rides there today still finds the fences of today.
export function asBuilt(c:Course,built?:readonly (readonly number[])[]):Course{
 if(!built||c.g.every((g,i)=>g.k!==1||built[i].join()===rowOf(polesAt(c,g)).join()))return c
 const then={...c,g:c.g.map(g=>({...g}))};then.g.forEach((g,i)=>{if(g.k===1)stood.set(g,built[i])});return then
}
// What can stand under the poles is drawn by kind (fence-kinds.ts). A kind that has nothing
// there, or nothing but that, gives way to one that fits.
const filled:Kind[]=['sign','box','flowers','brush','casks','wall']
export function design(c:Course,g:Gate):Design|undefined{
 const own=designToday(c,g),row=stood.get(g);if(own&&own.own===undefined&&!lorries[own.site]&&!g.part&&g===giantOf(c,a=>designToday(c,a)))own.giant=true;if(!own||!row)return own
 const {front,room,hung=[]}=polesOf(row),kind=room>0===filled.includes(own.kind)?own.kind:room>0?'box':'poles'
 return {...own,kind,rails:front,room,hung}
}
function designToday(c:Course,g:Gate):Design|undefined{
 if(g.k!==1||c.mode===2)return
 // The lessons are ridden over the fences of the school, whatever stands in Athens on the day of the Grand Prix: somebody who learns
 // needs the pole on the ground before his first ones. The copy that is drawn (content/home.ts) has Athens in it, and is told by `home`.
 const site=c.circuit?.site??0,set=gears[site],lorry=c.circuit&&!c.home?pieces[site]:undefined
 if(lorry){
  const own=laid(c,site).get(g)??0,p=lorry[own],level=g.h-(g.l?.11:0)
  return {site,v:kinds.indexOf(p.kind),name:nameOf(site,p.kind),num:g.num,part:g.part,wing:'S',make:g.num+own,own,kind:p.kind,level,...hangReal(p,level)}
 }
 if(set){
  const name=pieceOf(set,c,g),gear=set.pieces[name],level=g.h-(g.l?.11:0),i=Object.keys(set.pieces).indexOf(name)
  return {site,v:i,name:'gear-'+site+'-'+i,num:g.num,part:g.part,wing:'b',make:g.num*2+(g.part??0),hue:0,gear,set,level,label:label(g),...hangs(gear,level)}
 }
 const first=c.g.find(a=>a.k===1)!,own=unload(c,site).get(g.num)??{kind:'poles' as Kind,wing:'o' as Wing,make:0,hue:0},level=g.h-(g.l?.11:0)
 let kind=own.kind;if(g.part===2&&!(g.num===first.num&&g.part===first.part)){const k=cousin[kind];if(k&&able(k,g.l,level))kind=k}
 if(!able(kind,g.l,level))kind='poles'
 return {site,v:kinds.indexOf(kind),name:nameOf(site,kind),num:g.num,part:g.part,wing:own.wing,make:own.make,hue:own.hue,kind,...shape(site,kind,g.h,g.l,g.num,g.part)}
}
export const space=(h:number,l:number,v:number)=>shape(0,kinds[v]??'sign',h,l)
export const wingStyle=(c:Course,g:Gate)=>design(c,g)?.name??''

// A plank or a gate that hangs in flat cups under the poles of the front plane and falls
// like them. `y` is its middle; metres and kilograms. Oak of 25 mm and 20 cm height weighs
// about 12 kg on 3.6 m, a gate of 60 cm about 20.
export type Hung={y:number,height:number,thick:number,mass:number}
export type Poles={front:number,back:number,room:number,hung?:Hung[]}
// How many poles hang over each other in each of the two planes, the top one
// included. `room` is the height of what stands on the ground below them.
export function polesAt(c:Course,g:Gate):Poles{
 const row=stood.get(g);if(row)return polesOf(row)
 if(risingHere(c,g))return {...risingPoles(g.h),hung:[]}
 const own=design(c,g);return own?{front:own.rails,back:g.l?1:0,room:own.room,hung:own.hung}:{front:3,back:g.l?3:0,room:0}
}
