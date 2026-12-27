// The rider makes a sound, too: a click of the tongue at a horse who needs more than a leg, and never
// without a reason, and the hand on the neck when it is seen to land there.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {coursesAt,stops,visit} from '../../content/circuit'
import {neutral} from '../../content/horse'
import {St} from '../../content/ride-events'
import {Rider,skills} from '../../tools/riding/players'
import {Impacts} from '../../web/impacts'
import {CLEAR,patAt} from '../../web/people/ride-pat'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {layers} from '../../web/sound/layers'
import {Takes} from '../../web/sound/takes'
const c=visit(coursesAt(5)[0],5,0,stops[5].sand),version=newest(c.mode),core=new WebAssembly.Module(readFileSync('public/'+coreFile(version)))
const run=new Run(core,c,0,0,0,0,undefined,{version,mount:neutral,ground:{grip:1,deep:0,seed:4}}),man=new Rider(c,skills.good,4),s=run.s,fx=new Impacts(),takes=new Takes(),has=new Set(Object.keys((JSON.parse(readFileSync('public/sound/moments.json','utf8')) as {takes:object}).takes).map(k=>k.replace(/-\d+$/,'')))
const clicks=(f:Impacts)=>f.hits.splice(0).filter(h=>h.how==='cluck');let at:number[]=[],ill=0
while(!run.finished&&s[0]<120*40){
 run.step(man.ride(s) as unknown as Parameters<Run['step']>[0],e=>fx.event(e,c,s));fx.step(c,s,run.rails);for(const h of clicks(fx)){at.push(s[0]/120);assert.ok(s[6]<2||s[St.Wavers]>.1||s[St.Fades]>.3,'a click without a reason');assert.ok(layers(h,takes).every(l=>has.has(l.group)))}
 // The same stride with a horse who doubts the next fence, and with a canter that dies.
 if(s[6]===3&&s[19]<0&&s[0]%600===0)for(const k of [St.Wavers,St.Fades]){
  const other=new Impacts(),q=s.slice();q[k]=.9;q[20]=q[24];let n=0;for(let i=0;i<240;i++){q[0]++;const leg=i%60<30?0:1;q[St.Leg]=leg;other.step(c,q,undefined);n+=clicks(other).length}
  assert.equal(n,1,'once, and then he waits what comes of it');ill++
 }
}
console.log('Clicks in forty seconds, each for a doubt or from the halt:',at.map(t=>t.toFixed(1)).join(', ')||'none','and',ill,'in need');assert.ok(at.length<=4&&at[0]<4&&ill>4)
// Three claps after a clear round, one quiet touch after another, however many pictures there are.
for(const rate of [30,60,144])for(const clean of [true,false]){
 const f=new Impacts(),beats:number[]=[];for(let t=0;t<5;t+=1/rate){const p=patAt(t,clean);f.pats(s,p&&p.there>.6?p.out:1);if(f.hits.splice(0).some(h=>h.how==='pat'))beats.push(t)}
 assert.equal(beats.length,clean?CLEAR.times:1,`${rate} pictures, ${clean}: ${beats}`)
 if(clean)beats.forEach((t,i)=>assert.ok(Math.abs(t-CLEAR.from-CLEAR.first-CLEAR.beat*i)<.07,`clap ${i} at ${t}`))
}
