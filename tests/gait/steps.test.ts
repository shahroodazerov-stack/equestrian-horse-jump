// From one gait into the other nothing in him makes a step. The riding core changes the gait, the wish for one and, at a
// halt, the last half metre a second from one tick to the next. On riding 26 the croup went down by 4 cm in the tick in
// which he stopped, and the neck by 2 degrees in the one in which the canter became a trot, and no picture shows that:
// one has to count how much faster each point goes from one tick to the next.
import assert from 'node:assert/strict'
import {seen,type Line} from '../../tools/gait/body'
import {ridden} from '../../tools/gait/flat'

const names=['halt','walk','trot','canter'],list:[number,string,(t:number)=>Line][]=[]
// A ride with every gait, and one in which nobody gives him time: from the walk into the canter and out of it to a halt.
for(const [plan,to] of [['parts',34],['sharp',21]] as const){
 const run=ridden({version:26,plan,to}),at=await seen(run,{style:0}),s=run.s
 let was=-1,lead=0;for(let t=2;t<run.rec.ticks-8;t++){run.seek(t);const g=Math.min(3,s[6]);if(was>=0&&(g!==was||g===3&&s[8]!==lead))list.push([t,g===was?'change of lead':names[was]+' to '+names[g],at]);was=g;lead=s[8]}
}
for(const need of ['halt to walk','walk to trot','trot to canter','change of lead','canter to trot','trot to walk','walk to halt'])assert(list.some(([,n])=>n===need),'nowhere in these rides: '+need)
// Centimetres and degrees a tick, and how much that may change from one tick to the next. At a steady canter it is a third of it.
const points:Record<string,[number,(q:Line)=>number]>={croup:[.55,q=>q.croup],withers:[.55,q=>q.withers],dock:[.7,q=>100*q.points.dock.y],poll:[.8,q=>q.poll],nose:[.9,q=>100*q.points.nose.x],'nose to the side':[1.4,q=>100*q.points.nose.z],trunk:[.35,q=>q.trunk],neck:[.6,q=>q.neck]}
let worst=0,where=''
for(const [tick,name,at] of list){
 // What he takes in little by little he has to have seen for as long: the pictures of half a second lead up to it.
 const l:Line[]=[];for(let t=tick-60;t<tick+20;t++){const q=at(t);if(t>=tick-8)l.push(q)}
 for(const [k,[most,f]] of Object.entries(points))for(let i=1;i<l.length-1;i++){
  const jolt=Math.abs(f(l[i+1])-2*f(l[i])+f(l[i-1]));if(jolt/most>worst){worst=jolt/most;where=`${k}, ${name}`}
  assert(jolt<most,`${name} at ${tick}: ${k} makes a step of ${jolt.toFixed(2)} at tick ${l[i].tick}`)
 }
}
console.log(`${list.length} changes of gait and lead without a step; nearest to one: ${where}, ${(100*worst).toFixed(0)} %`)
// Into the canter he does not run. He has been asked a second before: he grows shorter and the poll comes up, and in the first
// stride the hind legs carry him, so that he goes uphill. Without that he lay flat and grew longer.
for(const [tick,name,at] of list)if(name==='trot to canter'){
 const span=(from:number,to:number,f:(q:Line)=>number)=>Array.from({length:Math.ceil((to-from)*20)},(_,i)=>f(at(Math.round(tick+120*from+6*i)))),mean=(v:number[])=>v.reduce((a,b)=>a+b,0)/v.length
 const before=mean(span(-2.1,-1.5,q=>q.neck)),ready=mean(span(-.45,0,q=>q.neck)),up=Math.max(...span(.05,.5,q=>q.trunk)),flat=Math.max(...span(-.7,-.1,q=>q.trunk)),neck=mean(span(.1,.5,q=>q.neck))
 console.log(`into the canter at ${tick}: neck ${before.toFixed(0)}° before he is asked, ${ready.toFixed(0)}° in the last strides of the trot, ${neck.toFixed(0)}° in the first of the canter; trunk up by ${(up-flat).toFixed(1)}° more`)
 assert(ready>before+4,'he does not gather himself before the canter at '+tick);assert(neck>ready-4,'the neck falls as he strikes off at '+tick);assert(up>flat+2.5,'he does not come uphill into the canter at '+tick)
}
