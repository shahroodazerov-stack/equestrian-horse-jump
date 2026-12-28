// The courses of the eight landscapes as a course designer checks his own: can
// every distance be ridden, does each question have a longer way, do both ways
// meet the fences in the middle and square, is it all within the rules of the
// sport, does anything stand in the way, and does a good rider get home.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {trails,trailOf,plans,narrow,inWater} from '../../content/country'
import {trailsBefore} from '../../content/country-before'
import {label,len,suggested,type Course,type Gate,type P} from '../../content/courses'
import {off} from '../../content/distances'
import {relief} from '../../web/wild-relief'
import {landmarks} from '../../web/nature/landmarks'
import {edgeOf} from '../../web/nature/ground-steps'
import {ride} from '../../tools/riding/designs'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {bestKey,checked} from '../../web/vault'

// web/nature/landmarks.ts has one idea for each number, so these stay.
const numbers:Record<string,number>={alps:24,jungle:25,shore:16,autumn:22,blossom:25,lavender:24,heather:23,bluegrass:23}
const wrong:string[]=[],ok=(good:boolean,text:string)=>{if(!good)wrong.push(text)}
const metres=(way:readonly P[])=>{const m=[0];for(let i=1;i<way.length;i++)m.push(m[i-1]+len(way[i-1],way[i]));return m}
// Where a way crosses the line between the flags: metres along it, metres beside the middle, and how square.
function meet(way:readonly P[],m:readonly number[],g:Gate){
 let best:{at:number,beside:number,square:number}|undefined
 for(let i=1;i<way.length;i++){
  const [a,b]=[way[i-1],way[i]],f=(p:P)=>(p[0]-g.p[0])*g.d[0]+(p[1]-g.p[1])*g.d[1],p=f(a),q=f(b);if(p>0||q<=0)continue
  const t=p/(p-q),x=a[0]+t*(b[0]-a[0]),v=a[1]+t*(b[1]-a[1]),beside=(x-g.p[0])*g.d[1]-(v-g.p[1])*g.d[0]
  if(Math.abs(beside)<(best?Math.abs(best.beside):6))best={at:m[i-1]+t*(m[i]-m[i-1]),beside,square:((b[0]-a[0])*g.d[0]+(b[1]-a[1])*g.d[1])/len(a,b)}
 }
 return best
}
// Steps have distances of their own, measured with tools/riding/physics/steps.ts: metres from the back of one to the front of the next.
const stepped:Record<string,readonly (readonly [number,number])[]>={'up up':[[3.9,4.4],[7.5,8.2]],'up drop':[[8.4,12.6]],'drop up':[[7.8,9.0],[11.6,12.6]],'up fence':[[7.1,8.1],[10.1,13.2]],'drop fence':[[7.6,8.5],[10.1,13.2]],'fence up':[[6.2,6.9],[9.6,10.4]]}
const sort=(g:Gate)=>g.k!==7?'fence':g.h?'up':'drop'
const direct=(c:Course)=>c.g.filter(g=>!g.alt),wide=(c:Course)=>c.g.filter((_,i)=>!c.g[i+1]?.alt)
let lines=0,questions=0
for(const c of trails){
 const land=c.land!,jumps=c.g.filter(g=>g.k)
 assert.equal(c.g.at(-1)!.num-1,numbers[land],land+' keeps its number of fences');assert.ok(c.g.length<=64,land+' fits into the riding')
 assert.ok(!trailsBefore().some(o=>o.id===c.id)&&trailsBefore().some(o=>o.land===land),land+': best times of the old course stay its own')
 assert.equal(suggested(c,true).length,c.route.length,'point by point')
 // The rules of the sport for a course of five stars, and nothing above what a good horse does here.
 for(const g of jumps){
  const n=land+' '+label(g)
  ok(g.h<=(g.k===5?1.25:1.20),n+': too high');ok(g.l<=(g.k===6?2.4:1.5),n+': too deep');ok(g.w>=1.6&&g.w<=5,n+': width');ok(g.k!==6||g.l>=1.4,n+': a ditch to see')
 }
 // Two fences to get going, no question among them, and nothing narrow at the end.
 ok(jumps.filter(g=>g.num<4).every(g=>g.w===5&&!g.part),land+' starts friendly');ok(jumps.at(-1)!.w===5&&!jumps.at(-1)!.part,land+' ends with a fence for a tired horse')
 for(let n=1;n<=numbers[land];n++){
  const own=jumps.filter(g=>g.num===n),hard=own.filter(g=>narrow(g)&&!g.alt);if(!own.some(g=>g.part>1)&&!hard.length)continue
  questions++;ok(own.some(g=>g.alt===1),`${land} ${n} has no longer way`)
  own.forEach((g,i)=>{if(!g.alt)return;const d=own[i-1];ok(d.part===g.part&&!d.alt,`${land} ${n}: the longer way follows its element`);
   // Beside a step the longer way stays on the meadow: a low, broad fence and no edge.
   if(edgeOf(c,d))ok(!edgeOf(c,g)&&g.h<=.85&&g.w>=4.4,`${land} ${n}: the longer way goes without the step`);else ok(g.h<=d.h&&g.w>=Math.min(4.4,d.w+1.5),`${land} ${n}: the longer way is lower and wider`)})
 }
 // Whoever takes the longer way pays for it, at every question: it leaves the straight one for good, over fences that
 // face elsewhere, and is worth four to seven seconds (measured with tools/riding/designs.ts). That is what makes the
 // straight way worth a risk. Where it comes back there is room to see the next fence.
 {
  const longer=suggested(c,true),a=metres(c.route),b=metres(longer);let from=-1
  for(let i=0;i<a.length;i++){
   const off=len(c.route[i],longer[i])>.05;if(off&&from<0)from=i;if(off||from<0)continue
   const more=b[i]-b[from]-a[i]+a[from],own=jumps.filter(g=>g.alt&&longer.slice(from,i).some(p=>len(p,g.p)<1.2)),next=Math.min(...direct(c).filter(g=>g.k).map(g=>meet(c.route,a,g)!.at-a[i]).filter(d=>d>0))
   ok(own.length>0&&more>34&&more<72,`${land} ${own.map(label).join(', ')}: the longer way is ${more.toFixed(0)} m longer`);ok(own.some(g=>{const d=jumps[jumps.indexOf(g)-1];return g.d[0]*d.d[0]+g.d[1]*d.d[1]<.7}),`${land} ${label(own[0])}: the longer way does not leave`)
   ok(next>22,`${land} ${label(own[0])}: ${next.toFixed(0)} m from the end of the longer way to the next fence`);from=-1
  }
 }
 // Each question is followed by a fence that asks nothing.
 for(const [way,list,name] of [[c.route,direct(c),'straight'],[suggested(c,true),wide(c),'longer']] as const){
  const m=metres(way);let before:{g:Gate,at:number}|undefined
  for(const g of list){
   const q=meet(way,m,g),n=`${land} ${label(g)}, ${name} way`
   if(!q){ok(!g.k,n+': the line misses it');continue}
   if(!g.k)continue
   ok(Math.abs(q.beside)<=.12*g.w,`${n}: ${q.beside.toFixed(2)} m beside the middle`);ok(q.square>.99,`${n}: crooked, ${(Math.acos(Math.min(1,q.square))*57.3).toFixed(0)} degrees`)
   if(before){
    const gap=q.at-before.at-before.g.l,over=off(gap-1);lines++
    const own=stepped[sort(before.g)+' '+sort(g)]
    if(own&&gap<30.6){ok(own.some(([a,b])=>gap>=a&&gap<=b),`${n}: ${gap.toFixed(2)} m from ${label(before.g)} is no distance for a step`);before={g,at:q.at};continue}
    ok(gap>7,`${n}: ${gap.toFixed(1)} m behind the last`)
    // The turf of a landscape gives and takes a quarter of a metre more than a ring.
    if(gap<30.6)ok(over<=.25,`${n}: ${gap.toFixed(2)} m from the fence before cannot be ridden`)
    // A loop adds its own metres to the gallop after it.
    ok(gap<(way===c.route?340:360),`${n}: ${gap.toFixed(0)} m with nothing to do`)
   }
   before={g,at:q.at}
  }
 }
 // Nothing solid lies within either way. A rider is three metres high in flight and needs a metre and a half to each side.
 // Beside a narrow fence the kerb begins at the flag; what stands between its flags is asked in landmarks.test.ts.
 const r=relief(c)!,root=new T.Group();landmarks(root,r,false)
 const near=new Set<string>(),cell=1;for(const way of [c.route,suggested(c,true)])for(const [x,v] of way)for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const a=Math.floor(x/cell)+i,b=Math.floor(v/cell)+j;if(Math.hypot((a+.5)*cell-x,(b+.5)*cell-v)<1.5)near.add(a+':'+b)}
 for(const o of root.children as T.Mesh[]){if(!o.name.startsWith('Landmark'))continue
  const p=o.geometry.getAttribute('position');let least=9;for(let i=0;i<p.count;i++){const x=p.getX(i),v=-p.getZ(i);if(jumps.some(g=>g.w<3&&Math.hypot(x-g.p[0],v-g.p[1])<3&&Math.abs((x-g.p[0])*g.d[1]-(v-g.p[1])*g.d[0])>g.w/2+.28))continue;if(near.has(Math.floor(x/cell)+':'+Math.floor(v/cell)))least=Math.min(least,p.getY(i)-r.height(x,v))}
  ok(least>3.4,`${land} ${o.name}: solid in the way, ${least.toFixed(2)} m up`)}
 void inWater
}
assert.ok(questions>=40&&plans.autumn.length<numbers.autumn,'questions: '+questions)
for(const w of wrong)console.log('wrong:',w)
assert.equal(wrong.length,0,'see above')
// The career rides on, on the ground its rivals were measured on: flat, by the old name.
for(const c of trails){const was=trailOf(c.land!)!;assert.ok(!was.steps&&was.g.every(g=>g.k<7&&!g.corner)&&was.id==='track-'+c.land,c.land+': the career would meet a step')}
// A save holds rides and best times of the courses before and of these: nothing of it is lost.
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm')),stepping=new WebAssembly.Module(readFileSync('public/ride25.wasm'))
for(const c of [...trailsBefore(),...trails]){
 const run=c.steps?new Run(stepping,c,0,0,0,0,undefined,{version:25}):new Run(wasm,c,0,0);for(let k=0;k<240&&!run.finished;k++){const m=empty();if(k<4)m[5]=1;run.step(m)}
 const r=run.finish(6),kept=checked(JSON.parse(JSON.stringify({version:2,rides:[r],best:{[bestKey(r)]:3500000}})))
 assert.equal(kept.rides[0].c.id,c.id);assert.equal(kept.best[bestKey(r)],3500000)
}
// Riders as a game has them. The straight way may cost him, the longer one brings him home.
let home=0,round=0,n=0
for(const c of trails){
 // One in five gets home at Burghley, so four rides say nothing there.
 const many=c.land==='autumn'?16:4,a=await ride(c.land!,false,'good','bold',1,many),b=await ride(c.land!,true,'good','bold',1,4)
 assert.ok(a.home>=1,`${c.land}: nobody of ${many} gets home on the straight way`);assert.ok(b.home>=3,`${c.land}: ${b.home} of four get home on the longer way`)
 home+=a.home/many;round+=b.home/4;n++
}
assert.ok(round>=home,'The longer way is the safer one')
console.log(`courses: ${lines} distances, ${questions} questions with a longer way; of the good riders ${Math.round(100*home/n)} % come home on the straight way and ${Math.round(100*round/n)} % on the longer one`)
