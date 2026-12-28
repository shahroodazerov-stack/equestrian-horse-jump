// How he says no at full speed (web/jump/stop.ts), measured at the joints of the drawn horse: both hocks come under his
// belly in one hop, he sits down on them and hangs back over braced forelegs while the sand flies, nothing twitches, and in
// the end he stands where the core has him. At a slow stop, on an old ride and in the country nothing of it happens.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {angle,skeleton} from '../../tools/jump/joints'
import {refusal} from '../../tools/jump/refusals'
import {coreFile,newest} from '../../web/riding-core'
import {furrows,halt,hangs,tucks} from '../../web/jump/stop'
import {rears,stretches} from '../../web/jump/takeoff'
import type {Going} from '../../web/horse/life'
// ---- By itself ------------------------------------------------------------------
assert.equal(halt(.1,2,3),undefined,'a slow stop is no slide');assert.equal(halt(.1,6,999),undefined,'there is no fence')
for(const from of [3,4.5,6,8])for(const far of [1.2,2.5,4,7]){
 const all=halt(0,from,far)!;assert(all.until>.15&&all.until<=from/4.8+1e-9);assert.equal(halt(all.until+.8,from,far),undefined)
 for(const ahead of [-1.6,-.4,.5])for(const first of [true,false]){
  let last={ahead:0,up:0,hang:0};for(let t=0;t<all.until+.8;t+=1/120){
   const held=halt(t,from,far)!,h=tucks(held,ahead,first),now={ahead:h.ahead,up:h.up,hang:hangs(held)}
   assert(Math.abs(now.ahead-last.ahead)<.16&&Math.abs(now.up-last.up)<.035&&Math.abs(now.hang-last.hang)<.013,'a jerk');assert(h.up>=0&&h.up<.18&&h.share>=0&&h.share<=1);last=now
  }
  assert(Math.abs(last.ahead)<.02&&last.up<.001&&Math.abs(last.hang)<.004,'he does not end where the core has him')
 }
 const sand=furrows({tick:100,x:0,v:0,dir:.7,from,far});assert.equal(sand.length,all.hard<.25?0:2)
 for(const q of sand){assert(q.seconds>0&&q.speed-q.rate*q.seconds>-1e-6,'a hoof slides backwards');assert(q.tick+120*q.seconds<=100+120*all.until+1e-6)}
}
// The push that he had begun is not gone in one picture when the next stride begins, and one that he goes through with is there from the first.
for(const ready of [.4,.6,.8,1])for(const f of [rears,stretches])assert(Math.abs(f(ready,.9999,-1)-f(ready,.0001,-1))<.001&&f(ready,.5,-1)<.02)
assert(Math.abs(rears(1,.9999,-1)-rears(.96,0,0))<.004&&rears(0,0,0)===0&&rears(1-.0417*7,0,6/120)>.16)
// ---- On the horse ---------------------------------------------------------------
const version=newest(0),{run,at}=refusal(new WebAssembly.Module(readFileSync('public/'+coreFile(version))),version),bodies=await skeleton(run),e=run.rec.events.find(e=>e.tick===at&&e.type===7)!
// The horse has to have been seen for a stride and more, for his neck and back answer to the mean of that.
const rows=[];for(let i=-90;i<=190;i++){const j=bodies.at(at+i,i/120);if(i<-12)continue;const held=!!(bodies.actor.way as Going).held;rows.push({j,held,speed:run.s[4]})}
const [from,,far]=e.approach!,{until}=halt(0,from,far)!,row=(t:number)=>rows.find(r=>r.j.t>=t-1e-6)!
const sits=row(.27),hind=[0,2].map(i=>sits.j.legs[i][5]),fore=[1,3].map(i=>sits.j.legs[i][5]),hocks=[0,2].map(i=>angle(sits.j.legs[i][1],sits.j.legs[i][2],sits.j.legs[i][3]))
let jerk=0,what='';const names=['hip','stifle','hock','fetlock','hoof']
for(let q=2;q<rows.length;q++)for(const i of [0,1,2,3])for(let p=0;p<4;p++){const [a,b,c]=[2,1,0].map(k=>rows[q-k].j.legs[i][p]),d=120*Math.hypot(a.x-2*b.x+c.x,a.y-2*b.y+c.y);if(d>jerk){jerk=d;what=names[p]+' '+i+' at '+rows[q].j.t.toFixed(2)}}
const lowest=Math.min(...rows.flatMap(r=>[0,1,2,3].map(i=>r.j.legs[i][5].y))),sinks=row(0).j.croup.y-Math.min(...rows.filter(r=>r.j.t<until+.1).map(r=>r.j.croup.y))
console.log(`${from.toFixed(1)} m/s, ${far.toFixed(1)} m in front of fence ${e.index!+1}, ${until.toFixed(2)} s: hind hooves at ${hind.map(p=>p.x.toFixed(2)).join(' ')} m, forehooves at ${fore.map(p=>p.x.toFixed(2)).join(' ')} m, hocks ${hocks.map(h=>h.toFixed(0)+'°').join(' ')}, croup sinks ${(sinks*100).toFixed(0)} cm, lowest hoof ${(lowest*1000).toFixed(0)} mm, largest change ${jerk.toFixed(1)} m/s, ${what}`)
assert(rows.filter(r=>r.held).length>30&&!rows[0].held&&!rows.at(-1)!.held)
assert(hind.every(p=>p.x>-.62&&p.x<-.2),'a hind leg is left behind');assert(hocks.every(h=>h<140),'he does not sit on his hocks');assert(sinks>.06,'his croup stays up')
assert(fore.every(p=>p.x>.5),'the forelegs are not braced');assert(lowest>-.02,'a hoof goes into the ground');assert(jerk<18,'a joint twitches')
// The same ride as one from before this riding, and in the country.
run.seek(at+24);const {follow}=await import('../../web/horse/life'),as=(v:number,mode:number)=>{const way={...bodies.actor.way} as Going;follow(way,{events:run.rec.events,c:{...run.course,mode},version:v,steps:run.rec.steps},run.s);return way.held}
assert(as(version,run.course.mode));assert.equal(as(24,run.course.mode),undefined);assert.equal(as(version,2),undefined)
