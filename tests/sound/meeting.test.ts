// Before the start he only stands there, and one hears that he is alive. Once the round has begun he
// has other things to do. Clapped twice on the neck he answers, clapped once he does not.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {coursesAt,stops,visit} from '../../content/circuit'
import {neutral} from '../../content/horse'
import {Impacts} from '../../web/impacts'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {layers} from '../../web/sound/layers'
import {Takes} from '../../web/sound/takes'
const c=visit(coursesAt(5)[0],5,0,stops[5].sand),version=newest(c.mode),core=new WebAssembly.Module(readFileSync('public/'+coreFile(version)))
const at=new Run(core,c,0,0,0,0,undefined,{version,mount:neutral,ground:{grip:1,deep:0,seed:4}}).s,takes=new Takes()
const stand=(clock:number,seconds:number,do_?:(fx:Impacts,s:Float32Array,t:number)=>void)=>{
 const fx=new Impacts(),s=at.slice();s[25]=clock;s[4]=0;s[6]=0
 for(let t=0;t<seconds*120;t++){s[0]++;do_?.(fx,s,t);fx.step(c,s,undefined)}
 return fx.hits
}
const waits=stand(-1,14),kinds=new Set(waits.map(h=>h.kind)),breath=waits.filter(h=>h.kind==='breath'),other=waits.filter(h=>h.kind!=='breath')
assert.ok(breath.length>=2&&other.length>=4&&other.length<=12&&kinds.size>=3,`${breath.length} breaths and ${other.length} others in fourteen seconds: ${[...kinds]}`)
const db=(h:(typeof waits)[number])=>Math.max(...layers(h,takes).map(l=>l.level))+20*Math.log10(h.level)
const later=stand(1,14);assert.equal(later.filter(h=>h.kind!=='breath').length,0,'in the round he does not fidget')
const loud=(l:typeof waits)=>Math.max(...l.filter(h=>h.kind==='breath').map(h=>h.level));assert.ok(20*Math.log10(loud(waits)/loud(later))>7,'close enough to hear him breathe')
console.log('meeting:',waits.map(h=>`${(h.tick/120).toFixed(1)} ${h.kind} ${layers(h,takes).length?db(h).toFixed(0):'?'}`).join(', '))
const clap=(n:number)=>stand(1,3,(fx,s,t)=>fx.pats(s,t<43*n?(t%43<20?.06:.005):.016)).filter(h=>h.how==='blow').length
assert.equal(clap(1),0);assert.equal(clap(2),1,'one answer to two claps')
