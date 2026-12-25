// Whoever does what the page says comes through every dressage test, is not sent to and fro, and is
// never left standing: not even if he halts in the wrong place.
import assert from 'node:assert/strict'
import {obeys} from '../../tools/riding/obeys'
import {asks,module31,rideTest,tests,type Hand} from '../../tools/riding/dressage'
import {Halting} from '../../web/interface/court-cue'
import {Judge,newestJudging} from '../../web/dressage'
import {empty} from '../../web/sim'
import {packAssists,presets} from '../../content/ride-events'
import {dressage} from '../../content/courses'
import {Core} from '../../web/ride/core'
const wasm=module31(),said:string[]=[]
for(const id of tests){
 const r=obeys(wasm,id),missed=r.lines.filter(l=>!l.mark).length
 assert.ok(r.done&&r.standing<3,`${id}: comes to the end`)
 assert.ok(r.score>66&&missed<2,`${id}: ${r.score.toFixed(1)} %, ${missed} movements missed`)
 assert.ok(r.back<8&&r.orders<r.lines.length*3.5,`${id}: ${r.orders} orders for ${r.lines.length} movements, ${r.back} times back to the one before`)
 said.push(`${id} ${r.score.toFixed(0)}`)
}
// The first halt thirteen metres too late, thirty too late and five too soon. It costs marks and goes on.
const clean=rideTest(wasm,'event',asks())
for(const [name,at,least] of [['too late',42.4,1.5],['much too late',58,4],['too soon',25,.8]] as const){
 const own=asks(),hand:Hand=(s,j,m,x,c)=>{own(s,j,m,x,c);if(j.index>1)return;x[5]&=~7;if(s[2]>=at-1)x[5]|=4;else{x[0]=x[3]=0;if(s[5]<2&&s[0]%20===0)x[5]|=1}}
 const r=rideTest(wasm,'event',hand),lost=clean.lines[1].mark-r.lines[1].mark
 assert.ok(r.done&&r.seconds<clean.seconds+25,`A halt ${name}: the test goes on`)
 assert.ok(lost>least,`A halt ${name} costs ${lost.toFixed(1)}`);said.push(`halt ${name} -${lost.toFixed(1)}`)
}
// Somebody who stands still and does nothing is not left there either.
{
 const j=new Judge('event',newestJudging),s=new Float32Array(200);s[25]=1;s[2]=12
 for(let i=1;i<120*45&&!j.marks.length;i++){s[0]=i;j.update(s,false,false,0)}
 assert.ok(j.marks.length,'After half a minute the test goes on')
}
// Once the halt is said it stands, although the way he needs to stop gets shorter as he slows.
{
 const j=new Judge('event',newestJudging),h=new Halting(),s=new Float32Array(200);j.progress=.9;s[2]=26;s[4]=4
 assert.ok(h.shows(s,j));s[2]=27.5;s[4]=.6;assert.ok(h.shows(s,j),'It is not taken back');j.index=2;assert.ok(!h.shows(s,j))
}
// Out of a halt the leg moves him, whatever the hand does.
{
 const core=new Core(wasm,dressage('event','event'),{start:2}),x=empty();while(x.length<10)x.push(0);x[6]=packAssists(presets.club,31)
 for(let i=0;i<360;i++){x[5]=i===0?4:0;core.step(x,()=>{})}
 assert.equal(core.state[5],0,'he stands');x[3]=.95;x[5]=0
 let left=-1;for(let i=0;i<360&&left<0;i++){x[8]=x[9]=i%60<24?1:0;core.step(x,()=>{});if(core.state[5]>0)left=i}
 assert.ok(left>=0,'a held rein does not nail him to the spot');said.push(`walks on after ${(left/120).toFixed(1)} s`)
}

console.log('OK '+said.join(', '))
