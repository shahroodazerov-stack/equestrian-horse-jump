// A long horse rocks his rider and a short one ticks under him: eyes and hands get more of the one and less of the other
// (web/feel.ts, swings). And when he goes forward the rider is left behind for a moment (pushes).
import assert from 'node:assert/strict'
import {Happens as H} from '../../content/ride-events'
import {horses} from '../../content/horses'
import {pushes,swings} from '../../web/feel'
import {Pulse} from '../../web/hands/pulse'
import {ridden} from '../../tools/shoot/scripted'
const names=['Thalia','Sienna','Mistral'] as const,of=(name:string,version?:number)=>{
 const run=ridden({rider:'good',ring:1,seed:2,horse:horses.findIndex(h=>h.name===name),version});run.seek(0)
 const pulse=new Pulse();pulse.clear(run.version);const gain=pushes();let sum=0,n=0,beats=0,much=0,most=0,left=0
 while(!run.finished&&run.s[0]<run.rec.ticks){run.step([0,0,0,0,0,0,1,0],e=>{const f=pulse.event(e,run.s,true);if(e.type===H.Step&&run.s[6]>=3&&f?.kind==='hoof'){beats++;much+=f.much}})
  const s=run.s;if(s[6]>=3&&s[19]<0){sum+=swings(s);n++}const l=gain(s[0]/120,s[4],false);most=Math.max(most,l);if(l>.05)left++}
 return {swing:sum/n,much:much/beats,most,left:left/run.rec.ticks}
}
const [thalia,sienna,mistral]=names.map(n=>of(n)),before=names.map(n=>of(n,37))
console.log({thalia,sienna,mistral},before.map(b=>b.swing.toFixed(2)))
assert.ok(Math.abs(thalia.swing-1)<.05,'the first horse swings differently');assert.ok(mistral.swing>1.12&&sienna.swing<.93)
assert.ok(mistral.much>sienna.much*1.18,'the hands do not tell them apart')
for(const b of before)assert.ok(Math.abs(b.swing-1)<.07,'on 37 they were all alike')
// He is pushed back when he sets off, and most of the round he just sits.
assert.ok(thalia.most>.6&&thalia.left<.35,'the push is '+thalia.left)
