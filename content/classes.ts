// The tracks of the venues, built to the height and the time of a class. A
// national class and a five-star Grand Prix can share a ground plan: the
// builder raises the cups and shortens the time allowed.
import {gate,line,length,type Course,type Gate,type P} from './courses'
import {respaced} from './distances'
import {cut,cutBefore,shortened} from './jumpoff'

// Metres a minute that the time allowed is measured with, by the height of
// the class in centimetres.
export const pace=(h:number)=>Math.round(322+Math.max(0,Math.min(50,h-110))*.56)
// Spreads stop rising at 1.45 m. A short stride could not reach over more.
const spread=145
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
function lift(c:Course,id:string,tall:number,turned:boolean):Course{
 const top=Math.max(...c.g.filter(g=>g.k===1).map(g=>g.h)),wide=Math.min(1.1,.74+Math.max(0,tall-110)*.0074)
 const g=c.g.map((q):Gate=>{
  const p=turned?flip(q.p):q.p,d=turned?flip(q.d):q.d
  if(q.k!==1)return {...q,p,d}
  const h=Math.max(80,Math.round(tall-(top-q.h)*100))
  return {...q,p,d,h:Math.min(h,q.l?spread:200)/100,l:q.l?Math.round(q.l/1.04*wide*100)/100:0}
 })
 return {...c,id,g,route:turned?c.route.map(flip):c.route,spawn:turned?flip(c.spawn):c.spawn,yaw:turned?-c.yaw:c.yaw,limit:Math.ceil(c.len/pace(tall)*60)}
}
// Six uprights on one line, two strides apart, each higher than the last.
export const bars=(tall:number)=>Array.from({length:6},(_,i)=>Math.round((tall-(5-i)*(tall>=170?8:7)))/100)
export function sixbars(tall:number):Course{
 const id='bars'+tall,found=built.get(id)
 if(found)return found
 const start:P=[0,-47],route:P[]=[start],g=[gate(start,[0,1])]
 bars(tall).forEach((h,i)=>g.push(gate([0,-22+i*11],[0,1],i+1,h,0,i,0)))
 line(route,[0,50]);g.push(gate(route.at(-1)!,[0,1],7))
 const len=length(route)
 const made:Course={id,name:'Six bars',mode:0,night:false,question:'Six uprights in a straight line, two strides apart. Stay centred and keep the canter exactly as it is.',g,route,spawn:[0,-54],yaw:0,len,limit:Math.ceil(len/4.4)}
 built.set(id,made)
 return made
}
// Find the course of a stored ride again from its name.
// `before`: of the courses with their fences as they were drawn, see before.ts.
export function variant(id:string,tracks:readonly Course[],before=false):Course|undefined{
 const six=/^bars(\d{3})$/.exec(id)
 if(six){const h=+six[1];return h>=130&&h<=200&&h%5===0?sixbars(h):undefined}
 // gp5mjh120x: the jump-off of gp5m, at 1.20 m, mirrored.
 const m=/^([a-z]+\d*[ms]?)(j?)h(\d{3})(x?)$/.exec(id)
 if(!m)return
 const c=tracks.find(q=>q.id===m[1]),h=+m[3]
 return c&&h>=100&&h<=165&&h%5===0&&(!m[2]||shortened(c))?before?lift(m[2]?cutBefore(c):c,id,h,!!m[4]):raised(m[2]?cut(c):c,h,!!m[4]):undefined
}
