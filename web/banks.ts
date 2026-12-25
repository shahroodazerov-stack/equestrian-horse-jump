import {cast,roster} from './crowd'
import {fordsOf,type Course,type Gate} from '../content/courses'
import {heightOn,relief} from './wild-relief'
import {inStream} from './nature/streams'
import {waterAt} from '../content/country'
import {rand} from './mesh'
const {atan2}=Math

// Coordinates here are in the local frame of each question. +f follows the
// direction of travel. The two legal lines are on the inside of both ropes.
export function ropeOffset(c:Course,g:Gate){
 return c.g.some(q=>q.num===g.num&&q.alt)?15.25:fordsOf(c).includes(g.num)?9:6.7
}
export function audience(c:Course){
 const seats=[],land=c.land?relief(c):undefined
 for(const g of c.g.filter(q=>q.k&&!q.alt)){
  const river=fordsOf(c).includes(g.num),rope=ropeOffset(c,g)
  const random=rand(13877*g.num+456)
  for(const side of [-1,1]){
   // At the fences of a landscape people stand in groups of their own (nature/landmarks.ts).
   const count=river?c.land?34:17:c.land?0:6
   let f=river?c.land?-19:-6.65:-3.5,group=0,kind=Math.floor(random()*8)
   for(let i=0;i<count;i++){
    if(i===group){
     if(i)f+=.75+random()*.75
     group+=2+Math.floor(3*random())
    }
    f+=.74+.17*random()
    // Keep a clear apron around the officials' canopy on the exit bank.
    const margin=.76+random()*(river&&side===1&&f>7?.37:1.05)
    const d=(rope+margin)*side
    const x=g.p[0]+g.d[0]*f+g.d[1]*d,z=-g.p[1]-g.d[1]*f+g.d[0]*d
    // Nobody stands in the river.
    if(c.land&&heightOn(c,x,-z)<(waterAt(c,x,-z)??-99)+.12||land&&inStream(land,x,-z,1.2)){random();random();random();random();random();continue}
    const width=.87+.22*random(),height=.873+.17*random()
    const angle=atan2(g.p[0]-x+(river?5:1)*g.d[0],-g.p[1]-z-(river?5:1)*g.d[1])+(random()-.5)*.46
    kind=(kind+1+Math.floor(random()*6))%8
    seats.push({gate:g.num,x,z,y:heightOn(c,x,-z),angle,kind,width,height,phase:random()*6.28,attention:.45+.55*random(),side,f,margin})
   }
  }
 }
 return seats
}

// Small groups along the ropes of a cross-country question.
export function fieldAudience(people:ReturnType<typeof audience>){
 // Nobody wears a suit in a field. Deal the cast out so no one stands
 // near their double.
 people.forEach((p,i)=>roster.push({x:p.x,y:p.y,z:p.z,yaw:p.angle,size:p.height+.06,phase:p.phase,shade:1,stand:true,who:cast.country[(i*5+Math.floor(i/12))%12],dyed:true}))
}
