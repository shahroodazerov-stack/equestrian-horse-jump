// The country on riding 32. A hill slows a horse and tires him. Water, a drop and a bank take
// their pace from him over the first stride, never in one blow. Whoever has a seat of his own
// and only sits there over a fence hears it.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {trails} from '../../content/country'
import {neutral} from '../../content/horse'
import {packAssists,presets} from '../../content/ride-events'
import {groundAt} from '../../content/courses'
import {Rider,skills,type Skill} from '../../tools/riding/players'
import {coreFile} from '../../web/riding-core'
import {Run} from '../../web/run'
const cores=new Map([30,32].map(v=>[v,new WebAssembly.Module(readFileSync('public/'+coreFile(v)))]))
const ride=(k:number,v:number,skill:Skill=skills.prompted,each?:(r:Run,was:Float32Array)=>void,hold?:(m:number[],r:Run)=>void)=>{
 const c=trails[k],r=new Run(cores.get(v)!,c,0,packAssists(skill.help,v),0,3,undefined,{version:v,mount:neutral,ground:{grip:1,deep:0,seed:3,wet:.2,passes:5}}),man=new Rider(c,skill,3)
 while(!r.finished&&r.s[0]<120*c.limit*1.3){const was=Float32Array.from(r.s),m=man.ride(r.s);hold?.(m,r);r.step(m);each?.(r,was)}
 return r
}
test('The ground takes his pace over a stride and not in one tick',()=>{
 for(const k of [0,3,6]){
  let old=0,now=0
  ride(k,30,skills.good,(r,s)=>{if(s[19]>=0&&r.s[19]<0)old=Math.max(old,s[4]-r.s[4])})
  ride(k,32,skills.good,(r,s)=>{if(s[19]>=0&&r.s[19]<0)now=Math.max(now,s[4]-r.s[4])})
  assert(old>1,`${trails[k].name}: riding 30 lost ${old.toFixed(2)} m/s at once`)
  assert(now<.3,`${trails[k].name}: ${now.toFixed(2)} m/s are gone in one tick`)
 }
})
test('Up a hill he is slower than down it',()=>{
 const climb=(v:number)=>{const up=[0,0],down=[0,0];for(const k of [3,4,6])ride(k,v,skills.prompted,(r,was)=>{
  const s=r.s,d=Math.hypot(s[1]-was[1],s[2]-was[2]);if(s[19]>=0||was[19]>=0||s[5]<4||d<.03||(s[20]>=0&&s[21]<35))return
  const g=(groundAt(trails[k],s[1],s[2])-groundAt(trails[k],was[1],was[2]))/d,to=g>.04?up:g<-.04?down:undefined;if(to){to[0]+=s[4];to[1]++}
 });return down[0]/down[1]-up[0]/up[1]}
 const was=climb(30),is=climb(32);console.log(`down minus up: ${was.toFixed(2)} on 30, ${is.toFixed(2)} m/s on 32`)
 assert(is>was+.25&&is>.4)
})
test('Sitting still over a fence is not going with him',()=>{
 const folds=(sits:boolean)=>{const r=ride(3,32,skills.near,undefined,(m,q)=>{if(sits&&q.s[19]>=0)m[4]=0}),j=r.rec.events.filter(e=>e.type===32).map(e=>e.jump!);return {left:j.filter(q=>(q.fold??0)<=-.3).length,all:j.length,rubs:r.rec.events.filter(e=>e.type===5).length}}
 const still=folds(true),goes=folds(false);console.log(still,goes)
 assert(still.left>still.all*.7&&goes.left<goes.all*.25);assert(still.rubs>goes.rubs)
})
test('Every foot goes on from where it was when he changes the gait',()=>{
 // Out of the walk into the trot and on into the canter, on every course, and down and up again.
 const jump=(v:number)=>{
  let most=0,times=0
  for(const [k,c] of trails.entries()){
   const skill=skills.good,r=new Run(cores.get(v)!,c,0,packAssists(skill.help,v),0,1,undefined,{version:v,mount:neutral,ground:{grip:1,deep:0}}),man=new Rider(c,skill,3),go=[0,0,0,0]
   while(!r.finished&&r.s[0]<1500){
    const was=Float32Array.from(r.s),m=man.ride(r.s);if(was[0]%700>600)m[5]=was[0]%700<680?2:0;r.step(m)
    for(let i=0;i<4;i++){const d=r.s[48+4*i]-was[48+4*i];if(r.s[6]>was[6]&&was[6]>0){times+=+!i;most=Math.max(most,Math.abs(d-go[i]))}go[i]=d}
   }
  }
  return {most,times}
 }
 const was=jump(30),is=jump(32);console.log('metres that a foot leaves its way by, on 30 and on 32:',was,is)
 assert(is.times>=12&&is.most<.05&&was.most>.06)
})
