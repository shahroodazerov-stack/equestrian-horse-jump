// The riding lesson: nine short rides, each with one idea. They stand in the
// arena that the game opens with. What Hanneke Boswinkel says in them is in
// web/interface/lesson-words.ts, and when, in web/interface/lesson.ts.
import {tr} from './text'
import {arc,gate,intro,lazyList,length,line,schooling,type Course,type Gate,type P} from './courses'
const pi=Math.PI
// The first four lessons of the game. Old rides on them still play, and
// whoever finished them has finished these nine as well.
function round(id:string,name:string,question:string,g:Gate[],route:P[],slack:number,limit=0):Course{
 const l=length(route),[x,y]=route[0]
 return {id,name,mode:0,night:false,question,g,route,spawn:[x,y-7],yaw:0,len:l,limit:limit||Math.ceil(l/slack)}
}
function turn(){
 const route:P[]=[[-20,-47]]
 line(route,[-20,16]);arc(route,-4,16,16,pi,0);line(route,[12,-34])
 return round('lesson2',tr`Fence, turn, fence`,tr`Turn early and come back to the middle of the second fence.`,[
  gate([-20,-47],[0,1]),gate([-20,-18],[0,1],1,.8,0,2),gate([12,-6],[0,-1],2,.85,0,3),gate([12,-34],[0,-1],3)],route,4.6)
}
function balance(){
 const route:P[]=[[24,-47]]
 line(route,[24,20]);arc(route,11,20,13,0,pi);line(route,[-2,-44])
 return round('lesson3',tr`Balance in the turn`,tr`Short strides through the turn, then five even ones to the wide fence.`,[
  gate([24,-47],[0,1]),gate([24,-18],[0,1],1,.85,0,4),gate([-2,4],[0,-1],2,.9,0,1),gate([-2,-18],[0,-1],3,.85,.7,5),gate([-2,-44],[0,-1],4)],route,4.6)
}
const formerMakers=[()=>intro,turn,balance,()=>schooling]
export const formerly:Course[]=lazyList(formerMakers.length,i=>formerMakers[i]())
// Three long sides, joined by two turns: up at x 0, down at x 1, up at x 2.
// `y` says how far the pair rides on each of them before it turns.
function sides(x:[number,number,number],top:number,bottom:number,end:number){
 const r=Math.abs(x[1]-x[0])/2,q=Math.abs(x[2]-x[1])/2,route:P[]=[[x[0],-47]]
 line(route,[x[0],top]);arc(route,(x[0]+x[1])/2,top,r,x[0]<x[1]?pi:0,x[0]<x[1]?0:pi)
 line(route,[x[1],bottom]);arc(route,(x[1]+x[2])/2,bottom,q,x[1]<x[2]?pi:0,x[1]<x[2]?pi*2:-pi)
 return line(route,[x[2],end])
}
const up:P=[0,1],down:P=[0,-1]
// 1. From standing still to a jump. The first fence stands straight ahead from the first
// second, 56 m away: far enough for a walk, a trot and a dozen canter strides, whoever rides.
function walk(){
 const route=sides([-30,0,30],20,-22,32)
 route.unshift(...line([[-30,-54]],[-30,-47.6]))
 return {...round('walkon',tr`Walk and canter`,tr`From a walk to the first jump.`,[
  gate([-30,-47],up),gate([-30,2],up,1,.3,0,1),gate([0,-4],down,2,.4,0,2),gate([30,8],up,3,.5,0,3),gate([30,32],up,4)],route,0,240),spawn:[-30,-54] as P}
}
// 2. Wide turns, and a fence at the end of each.
const steering=()=>round('steer',tr`Straight and turn`,tr`Jump the middle of each fence.`,[
 gate([-30,-47],up),gate([-30,-16],up,1,.4,0,3),gate([-2,-4],down,2,.5,0,4),gate([28,8],up,3,.6,0,2),gate([28,32],up,4)],sides([-30,-2,28],14,-20,32),0,120)
// 3. Turns that cost power: 9 m from the middle.
function rhythm(){
 const route:P[]=[[26,-47]]
 line(route,[26,8]);arc(route,17,8,9,0,pi);line(route,[8,-20]);arc(route,-1,-20,9,0,-pi);line(route,[-10,14]);arc(route,-19,14,9,0,pi);line(route,[-28,-32])
 return round('rhythm',tr`Squeeze on the beat`,tr`One squeeze, once a stride.`,[
  gate([26,-47],up),gate([26,-18],up,1,.5,0,5),gate([8,-9],down,2,.6,0,1),gate([-10,0],up,3,.65,0,4),gate([-28,-8],down,4,.7,0,6),gate([-28,-32],down,5)],route,0,120)
}
// 4. Three turns, each tighter than the one before: 13 m, 9 m and 8 m from the middle. The fence
// after each of them is low, and he comes to it as the turn left him.
const bending=()=>round('bend',tr`Round the turn`,tr`One leg, and the rein on the other side.`,[
 gate([30,-47],up),gate([30,-24],up,1,.4,0,3),gate([4,-11],down,2,.5,0,1),gate([-14,0],up,3,.55,0,4),gate([-30,-12],down,4,.6,0,2),gate([-30,-32],down,5)],
 (()=>{const r:P[]=[[30,-47]];line(r,[30,14]);arc(r,17,14,13,0,pi);line(r,[4,-27]);arc(r,-5,-27,9,0,-pi);line(r,[-14,18]);arc(r,-22,18,8,0,pi);return line(r,[-30,-32])})(),0,120)
// 5. Long straight lines, so that there is time to take him together and to let go.
const distance=()=>round('spot',tr`Pull and let go`,tr`Both reins, then loose again.`,[
 gate([-30,-47],up),gate([-30,-10],up,1,.6,0,2),gate([-2,-4],down,2,.65,0,1),gate([26,-6],up,3,.7,0,3),gate([26,26],up,4,.75,0,5),gate([26,42],up,5)],sides([-30,-2,26],24,-24,42),0,120)
// 6. The same 24 m three times. As it comes they are six strides.
export const between=24
const strides=()=>round('strides',tr`Shorter and longer`,tr`24 m in six strides, in seven, in five.`,[
 gate([-30,-47],up),gate([-30,-20],up,1,.3,0,1),gate([-30,4],up,2,.3,0,1),gate([-2,14],down,3,.3,0,4),gate([-2,-10],down,4,.3,0,4),
 gate([26,-10],up,5,.3,0,3),gate([26,14],up,6,.3,0,3),gate([26,34],up,7)],sides([-30,-2,26],26,-26,34),0,120)
// 7. Six fences to go with him, two and two: 21.8 m are five strides, 18.2 m are four.
const related=()=>round('related',tr`Go with the jump`,tr`Lean forward at the take-off, sit back after it.`,[
 gate([-28,-47],up),gate([-28,-18],up,1,.75,0,2),gate([-28,3.8],up,2,.8,0,3),gate([0,12],down,3,.8,0,4),gate([0,-6.2],down,4,.85,0,5),
 gate([28,2],up,5,.8,.6,3),gate([28,26],up,6)],sides([-28,0,28],24,-24,26),0,120)
// 8. Two strides inside the first double, one inside the second. 11 m and 7.6 m,
// placed so that a steady canter meets all of them.
const doubles=()=>round('double',tr`A combination`,tr`Two strides, then one.`,[
 gate([-28,-47],up),gate([-28,-14],up,1,.85,0,6),gate([0,13],down,2,.85,0,4,1),gate([0,2],down,2,.85,0,4,2),
 gate([28,-8],up,3,.9,0,2,1),gate([28,-.4],up,3,.85,0,2,2),gate([28,22],up,4)],sides([-28,0,28],24,-24,22),0,120)
// 9. All of it, and nobody takes you back. Seven jumps up to one metre.
const course=()=>round('course',tr`A first course`,tr`Seven jumps.`,[
 gate([-30,-47],up),gate([-30,-20],up,1,.8,0,2),gate([-30,12],up,2,.85,.6,3),gate([0,8],down,3,.9,0,1),gate([0,-13.8],down,4,.9,0,5),
 gate([30,-10],up,5,.9,0,4,1),gate([30,1],up,5,.9,0,4,2),gate([30,27],up,6,1,.7,0),gate([30,43],up,7)],sides([-30,0,30],26,-26,43),4.2)
// The first lesson until Christmas 2026: a pole on the ground after half a minute, then a low fence.
function pole(){
 const route=sides([-30,0,30],20,-22,30)
 route.unshift(...line([[-30,-54]],[-30,-47.6]))
 const from=route.findIndex(([x,y])=>x===0&&y<=12)
 return {...round('walk',tr`Walk and canter`,tr`From a walk to the first jump.`,[
  gate([0,12],down),gate([0,-9],down,1,.2,0,1),gate([30,6],up,2,.5,0,2),gate([30,30],up,3)],route,0,120),spawn:[-30,-54] as P,len:length(route.slice(from))}
}
let walkBeforeBuilt:Course|undefined
function fillWalkBefore(){
 if(!walkBeforeBuilt){
  walkBeforeBuilt=pole()
  Object.defineProperties(walkBefore,{
   name:{value:walkBeforeBuilt.name,writable:true,enumerable:true,configurable:true},
   question:{value:walkBeforeBuilt.question,writable:true,enumerable:true,configurable:true},
   g:{value:walkBeforeBuilt.g,writable:true,enumerable:true,configurable:true},
   route:{value:walkBeforeBuilt.route,writable:true,enumerable:true,configurable:true},
   spawn:{value:walkBeforeBuilt.spawn,writable:true,enumerable:true,configurable:true},
   yaw:{value:walkBeforeBuilt.yaw,writable:true,enumerable:true,configurable:true},
   len:{value:walkBeforeBuilt.len,writable:true,enumerable:true,configurable:true}
  })
 }
 return walkBeforeBuilt
}
export const walkBefore:Course={
 id:'walk',mode:0,night:false,limit:120,
 get name(){return fillWalkBefore().name},
 get question(){return fillWalkBefore().question},
 get g(){return fillWalkBefore().g},
 get route(){return fillWalkBefore().route},
 get spawn(){return fillWalkBefore().spawn},
 get yaw(){return fillWalkBefore().yaw},
 get len(){return fillWalkBefore().len}
}
const lessonMakers=[walk,steering,rhythm,bending,distance,strides,related,doubles,course]
export const lessons:Course[]=lazyList(lessonMakers.length,i=>lessonMakers[i]())
