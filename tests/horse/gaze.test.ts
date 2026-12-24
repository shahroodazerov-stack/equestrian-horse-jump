// He rests his eyes on one thing at a time, goes to the next in a tenth of a second, and a
// seek finds the same eye as riding there.
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {gazing,restAt} from '../../web/horse/gaze'
import {blank,calm,type Way} from '../../web/horse/reactions'
import {St,stateSize} from '../../content/ride-events'
import type {Course} from '../../content/courses'

let last=0,n=restAt(0,1).n,rests=0
for(let t=0;t<200;t+=.01){const q=restAt(t,1);assert(q.age>=0);if(q.n!==n){assert.equal(q.n,n+1);assert(t-last>.33,'too restless '+(t-last));last=t;n=q.n;rests++}}
assert(rests>110&&rests<140)
const course={mode:0,g:[{p:[0,30],d:[0,1],h:1.3}]} as unknown as Course
const state=(speed=0)=>{const s=new Float32Array(stateSize);s[4]=speed;s[19]=-1;s[St.LookAt]=-1;return s}
const at=(s:Float32Array,t:number,seed=3)=>{const g=gazing(course),way={mood:blank(),seed,follow(){}} as unknown as Way;g.see(s,t,way);return {g,mood:way.mood}}
// Forwards and by a seek.
{const g=gazing(course),way=(m=blank())=>({mood:m,seed:3,follow(){}}) as unknown as Way,s=state()
 for(let t=0;t<30;t+=.05){const w=way();g.see(s,t,w);const cold=at(s,t);assert.deepEqual(g.now.at,cold.g.now.at);assert.equal(g.gone,cold.g.gone);assert.deepEqual(w.mood,cold.mood)}}
// Cantering at a fence most of his looks are for the fence, the nearer it is the more.
{let on=0,all=0;const s=state(6);s[2]=18;for(let t=0;t<120;t+=.5){const {now}=at(s,t).g;all++;if(Math.hypot(now.at.x,now.at.z+30)<1.2)on++}assert(on/all>.75,'he does not see the fence: '+on/all)}
// In the air he looks where he will land, and ears and lids are left to the jump.
{const s=state(6);s[19]=.3;for(let t=0;t<20;t+=.3){const {g,mood}=at(s,t);const d=new Vector3().copy(g.now.at);assert(d.z<-6&&Math.abs(d.x)<1);assert.deepEqual(mood.ears,[0,0])}}
// At rest he looks at a lens beside him often, but not always.
{let lens=0,all=0;for(let t=0;t<200;t+=1.55){all++;lens+=at(state(),t).g.now.lens?1:0}assert(lens/all>.35&&lens/all<.8)}
// What all horses share when nothing is on their mind is not written into.
{const g=gazing();g.see(state(),7,{mood:calm,follow(){}} as unknown as Way);assert.deepEqual(calm.ears,[0,0]);assert(g.on)}
console.log('gaze ok')
