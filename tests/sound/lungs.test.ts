// Each horse has a voice: the six of the stable are far enough apart to tell with eyes shut, a name
// always gives the same one, and nobody sounds like a toy or a whale.
import {strict as assert} from 'node:assert'
import {horses} from '../../content/horses'
import {layers} from '../../web/sound/layers'
import {his,lungsOf} from '../../web/sound/lungs'
import {Takes} from '../../web/sound/takes'
import type {Hit} from '../../web/impacts'

const six=horses.slice(0,6).map(h=>({...lungsOf(h.look,h.name),name:h.name})),tone=(r:number)=>12*Math.log2(r)
for(const a of six){
 assert.deepEqual(lungsOf(six.indexOf(a),a.name),{rate:a.rate,edge:a.edge,own:a.own});assert.ok(a.rate>.8&&a.rate<1.2&&a.edge>.65&&a.edge<1.45,a.name)
 // Told apart by the pitch, the edge, or the recordings that are his.
 for(const b of six)if(a!==b)assert.ok(Math.abs(tone(a.rate/b.rate))+Math.abs(tone(a.edge/b.edge))>1||new Set([a,b].map(q=>q.own%6)).size>1,`${a.name} and ${b.name} sound the same`)
}
assert.ok(tone(Math.max(...six.map(q=>q.rate))/Math.min(...six.map(q=>q.rate)))>3,'three half tones from the lightest to the heaviest')
// Two of one build in the same stable.
assert.notDeepEqual(lungsOf(2,'Sienna'),lungsOf(2,'Tinderbox'))
for(let own=0;own<200;own+=7)for(const n of [6,8,28]){const used=new Set(Array.from({length:60},(_,at)=>his(own,at*37,n)));assert.ok(used.size===3&&[...used].every(k=>k>=0&&k<n),`${own} of ${n}: ${[...used]}`)}
// It reaches the recordings, and a breath without an owner is what it was.
const hit=(how:'snort'|'grunt'|undefined,more:Partial<Hit>={})=>({kind:'breath',tick:900,limb:-1,rate:1,level:.03,pan:0,sample:0,...(how?{how}:{work:.5}),...more}) as Hit
for(const how of ['snort','grunt',undefined] as const){const plain=layers(hit(how),new Takes())[0],low=layers(hit(how,{lungs:lungsOf(3,'Selene')}),new Takes())[0];assert.ok(low.rate<plain.rate*.93&&low.group===plain.group)}
console.log('ok ',six.map(q=>`${q.name} ${tone(q.rate).toFixed(1)}`).join(', '),'half tones')
