// The light he is groomed in, and the lines of the coat that are changed for it.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {near} from '../../web/yard/barn/coat'
import {daylight} from '../../web/yard/barn/hour'
import {dayIn,workday} from '../../web/yard/barn/workday'

// Each line is found in the coat of the Horse thread, and once only. A line that is gone would leave
// him with his ridges and nobody would be told.
const hide=readFileSync('web/hide.ts','utf8')
for(const [was,is] of near){assert.equal(hide.split(was).length,2,`web/hide.ts has another line for: ${was}`);assert.ok(is.length>10&&!is.includes('__'),'Two underscores side by side break the shader')}
const coat=readFileSync('web/yard/barn/coat.ts','utf8');assert.ok(!/[a-z]__[ =*;,)]/i.test(coat.slice(coat.indexOf('THE BLOOM'))))
// What grooming adds to the shader has names of its own. A name that the coat of the Horse thread takes as well
// breaks the shader, and then he is not drawn at all: a mane, two eyes and a headcollar in the air.
const names=[...coat.slice(coat.indexOf('uniform sampler2D coatMap')).split('\n')[0].matchAll(/(?:float|vec[234]|sampler2D|uniform \w+) ([\w,]+);/g)].flatMap(m=>m[1].split(','))
assert.ok(names.includes('dust_')&&names.length>6,'The names of the grooming light are not found')
const theirs=['web/hide.ts',...readdirSync('web/horse').filter(f=>f.endsWith('.ts')).map(f=>'web/horse/'+f)].map(f=>[f,readFileSync(f,'utf8')] as const)
for(const n of names)for(const [f,text] of theirs)assert.ok(!new RegExp(`\\b(?:void|float|vec[234]|mat[23]) ${n}\\(|#define ${n}\\b`).test(text),`${f} has a function called ${n}, like web/yard/barn/coat.ts`)
// By day the light of the open door is cooler than what the yard has at that hour, and brighter than from all sides.
for(const at of [7.6,8.4,10,11.8,13,16.4])for(const wet of [0,.8]){
 const was=daylight({at,wet},20),is=workday(was)
 assert.ok(is.sun[2]/is.sun[0]>was.sun[2]/was.sun[0],`The sun at ${at} is no cooler`)
 assert.ok(is.tone[2]/is.tone[0]>was.tone[2]/was.tone[0],`The walls at ${at} are no cooler`)
 for(const v of [...is.tone,...is.around,...is.sun,...is.from,is.lamp])assert.ok(Number.isFinite(v)&&v>=0)
 assert.deepEqual(workday(was,false).from,was.from,'At the manger the light comes from where it came')
}
// At night there is only the lamp, and nothing of this.
{const was=daylight({at:21,wet:0},50);assert.equal(dayIn(was),0);const is=workday(was);for(const k of ['tone','around','sun','from'] as const)is[k].forEach((v,i)=>assert.ok(Math.abs(v-was[k][i])<1e-9,`${k} at night`));assert.equal(is.lamp,was.lamp)}
// From one hour to the next nothing jumps.
{let last=workday(daylight({at:6.2,wet:0},20));for(let at=6.25;at<21;at+=.05){const is=workday(daylight({at,wet:0},20));for(const k of ['tone','around','sun'] as const)is[k].forEach((v,i)=>assert.ok(Math.abs(v-last[k][i])<.12,`${k} jumps at ${at.toFixed(2)}`));last=is}}
console.log(`${near.length} lines of the coat, one light from morning to night`)
