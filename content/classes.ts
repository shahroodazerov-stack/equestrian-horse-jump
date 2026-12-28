// The tracks of the venues, built to the height and the time of a class. A
// national class and a five-star Grand Prix can share a ground plan: the
// builder raises the cups and shortens the time allowed.
import {arc,gate,line,length,type Course,type Gate,type P} from './courses'
import {asLaid,laneOf,barsUp,drawnFor,planned} from './small'
import {respaced,whole} from './distances'
import {cut,cutBefore,shortened} from './jumpoff'
import {hasSunday,sunday,sundayBefore} from './sunday'

// Metres a minute that the time allowed is measured with, by the height of
// the class in centimetres.
export const pace=(h:number)=>Math.round(322+Math.max(0,Math.min(50,h-110))*.56)
// Spreads stop rising at 1.45 m. A short stride could not reach over more.
const spread=145
// On a first evening nobody loses to the clock who only rides carefully.
const ease=1.15
// The championship courses were laid out before the horse had a real stride. The
// round itself stays as it is for the rides that know it.
const old=new Set(['school','a','b','c','d','e','off'])
const built=new Map<string,Course>()
const flip=([x,y]:P):P=>[-x,y]
// `tall` is the highest fence in centimetres. `turned` mirrors the plan, so the
// same venue asks a different question the next time.
export function raised(c:Course,tall:number,turned=false):Course{
 const id=c.id+'h'+tall+(turned?'x':''),found=built.get(id)
 if(found)return found
 const made=lift(old.has(c.id)?respaced(c):c,id,tall,turned);built.set(id,made);return made
}
function lift(c:Course,id:string,tall:number,other:boolean):Course{
 // A real ring has a pond on one side, corners and hedges of its own, and the fences stand as they stood there: mirrored,
 // one would stand in the water or among the guests.
 const turned=other&&!asLaid(c.id)&&!drawnFor(c.id)?.outline
 const top=Math.max(...c.g.filter(g=>g.k===1).map(g=>g.h)),wide=Math.min(1.1,.74+Math.max(0,tall-110)*.0074)
 const g=c.g.map((q):Gate=>{
  const p=turned?flip(q.p):q.p,d=turned?flip(q.d):q.d
  if(q.k!==1)return {...q,p,d}
  const h=Math.max(80,Math.round(tall-(top-q.h)*100))
  return {...q,p,d,h:Math.min(h,q.l?spread:200)/100,l:q.l?Math.round(q.l/1.04*wide*100)/100:0}
 })
 return {...c,id,g,route:turned?c.route.map(flip):c.route,spawn:turned?flip(c.spawn):c.spawn,yaw:turned?-c.yaw:c.yaw,limit:Math.ceil(c.len/pace(tall)*60*(c.id.startsWith('night')?ease:1))}
}
// Six uprights on one line, two strides apart, each higher than the last.
export const bars=(tall:number)=>Array.from({length:6},(_,i)=>Math.round((tall-(5-i)*(tall>=170?8:7)))/100)
// `north` is where the far rail of a small ring stands, see small.ts: there the
// line begins at the gate, so that the last bar leaves room to pull up. A ring that ends
// before that is long enough for one stride between two of them, and no more.
export function sixbars(tall:number,north?:number):Course{
 const id='bars'+tall+(north===undefined?'':'n'+north),found=built.get(id)
 if(found)return found
 const short=north!==undefined&&north<30,last=north===undefined?33:short?north-14:north-16,far=last+(north===undefined?17:short?7:8),x=north===undefined?0:laneOf(north)??0,gap=short?whole[0]:11
 const start:P=[x,north===undefined?-47:-53],route:P[]=[start],g=[gate(start,[0,1])]
 bars(tall).forEach((h,i)=>g.push(gate([x,last-(5-i)*gap],[0,1],i+1,h,0,i,0)))
 line(route,[x,far]);g.push(gate(route.at(-1)!,[0,1],7))
 const len=length(route)
 const made:Course={id,name:'Six bars',mode:0,night:false,question:'',g,route,spawn:[x,north===undefined?-54:-57],yaw:0,len,limit:Math.ceil(len/4.4)}
 built.set(id,made)
 return made
}
// Three fences to try a horse over: an upright, round the corner to an oxer, and
// five strides on to an upright.
export function trial(tall:number):Course{
 const id='trial'+tall,found=built.get(id);if(found)return found
 const h=tall/100,route:P[]=[[24,-47]],g=[gate([24,-47],[0,1]),gate([24,-16],[0,1],1,h-.05,0,2),gate([-2,10],[0,-1],2,h,Math.min(1.45,.7+(h-1)*.9),3),gate([-2,-12],[0,-1],3,h,0,5),gate([-2,-42],[0,-1],4)]
 line(route,[24,22]);arc(route,11,22,13,0,Math.PI);line(route,[-2,-42])
 const len=length(route),made:Course={id,name:'Three fences',mode:0,night:false,question:'',g,route,spawn:[24,-54],yaw:0,len,limit:Math.ceil(len/4.4)}
 built.set(id,made);return made
}
// Find the course of a stored ride again from its name.
// `before`: of the courses with their fences as they were drawn, see before.ts.
export function variant(id:string,tracks:readonly Course[],before=false):Course|undefined{
 const six=/^bars(\d{3})(?:n(\d\d))?$/.exec(id)
 if(six){const h=+six[1],north=six[2]?+six[2]:undefined;return h>=130&&h<=200&&h%5===0&&(north===undefined||laneOf(north)!==undefined)?sixbars(h,north):undefined}
 const three=/^trial(\d{3})$/.exec(id);if(three){const h=+three[1];return h>=90&&h<=150&&h%5===0?trial(h):undefined}
 // gp5mjh120x: the jump-off of gp5m, at 1.20 m, mirrored.
 const m=/^([a-z]+\d*[ms]?)(j?)h(\d{3})(x?)$/.exec(id)
 if(!m)return
 // masters5sh120: the Small Grand Prix, a part of masters5.
 const big=m[1].endsWith('s')?tracks.find(q=>q.id===m[1].slice(0,-1)&&hasSunday(q)):undefined,small=big&&(before?sundayBefore(big):sunday(big)),c=tracks.find(q=>q.id===m[1])??small,h=+m[3]
 return c&&h>=100&&h<=165&&h%5===0&&(!m[2]||shortened(c))?before?lift(m[2]?cutBefore(c):c,id,h,!!m[4]):raised(m[2]?cut(c):c,h,!!m[4]):undefined
}
