// The switches, the presets and the two old settings always tell the same story.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {defaults,type Settings} from '../../web/controls'
import {packAssists,unpackAssists} from '../../content/ride-events'
import {schooling} from '../../content/courses'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {aidsOf,change,helpFor,helpNow,most,presetAids,presetNames,presetOf,setAids,sets,steer,type Aids} from '../../web/interface/aids'
const cfg=(more:Partial<Settings>={}):Settings=>({...defaults,...more})
// A player from before the switches keeps what they had.
for(const help of [0,1,2])for(const cues of [true,false]){
 const c=cfg({help,cues}),a=aidsOf(c)
 assert.equal(presetOf(a),cues||help===2?presetNames[help]:undefined,`help ${help}, marks ${cues}`)
 assert.equal(a.marks>0,cues&&help<2)
}
// Every combination survives saving and reading, and the old settings follow.
let count=0
for(const line of [true,false])for(const eye of [0,1,2] as const)for(const takeOff of [true,false])for(const balance of [true,false])for(const seat of [true,false])for(const turn of [true,false])for(const marks of [0,1,2] as const){
 const a:Aids={line,eye,takeOff,balance,seat,turn,marks},c=cfg();setAids(c,a);count++
 const back=JSON.parse(JSON.stringify(c)) as Settings
 assert.deepEqual(aidsOf(back),a)
 assert.equal(c.cues,marks>0)
 assert.equal(c.help,helpFor(c,21));assert.equal(c.help,takeOff?0:marks?1:2)
 assert.deepEqual(unpackAssists(helpFor(c,22)),{eye,takeOff,balance,seat});assert.deepEqual(unpackAssists(helpFor(c,26)),{eye,takeOff,balance,seat,...(turn?{turn}:{})})
 assert.equal(presetOf(a)!==undefined,Object.values(presetAids).some(p=>JSON.stringify(p)===JSON.stringify({...p,...a})))
}
assert.equal(count,288)
// Settings from before the switch for the turns had none. The turn goes with the seat.
for(const p of presetNames){const c=cfg(),{turn,...before}=presetAids[p];setAids(c,before as Aids);assert.equal(!!aidsOf(c).turn,before.seat)}
// The three presets are the three old levels.
presetNames.forEach((p,i)=>{const c=cfg();setAids(c,presetAids[p]);assert.equal(c.help,i);assert.equal(presetOf(aidsOf(c)),p)})
// Novice stands between Guided and Club: the line and the legs are the rider's. The old number knows it as Club.
assert.deepEqual(sets,['guided','novice','club','expert'])
{const c=cfg();setAids(c,presetAids.novice);assert.equal(c.help,1);assert.equal(presetOf(aidsOf(JSON.parse(JSON.stringify(c)))),'novice')
 // Each set takes away what the one before it still did, and Expert has nothing on.
 const sum=(a:Aids)=>Object.values(a).reduce((n:number,v)=>n+Number(v),0),steps=sets.map(p=>sum(presetAids[p]));assert.ok(steps.every((n,i)=>!i||n<steps[i-1]));assert.equal(steps.at(-1),0)}
// An older page turns help by itself: the last word counts.
{const c=cfg();setAids(c,{...presetAids.club,balance:true});c.help=2;assert.equal(presetOf(aidsOf(c)),'expert')
 setAids(c,presetAids.guided);c.cues=false;assert.deepEqual(aidsOf(c),{...presetAids.guided,marks:0})}
// Broken settings give a playable answer.
assert.equal(presetOf(aidsOf(cfg({aids:{line:true} as unknown as Aids}))),'club')
assert.equal(presetOf(aidsOf(cfg({help:7}))),'club')
// Most help: the easier of two.
assert.equal(most(1,0,21),0);assert.equal(most(2,1,21),1)
assert.equal(most(packAssists({eye:2,takeOff:false,balance:false,seat:false}),packAssists({eye:0,takeOff:true,balance:false,seat:true}),22),packAssists({eye:2,takeOff:true,balance:false,seat:true}))
// In the saddle: the change is felt at once, the ride counts with the most
// help it had, and a replay ends where the ride did.
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm')),c=cfg({help:2,cues:false})
const run=new Run(wasm,schooling,0,helpFor(c,21));steer(run,c)
assert.equal(run.follow,false);assert.equal(helpNow(run),2)
const go=()=>{const q=empty();q[6]=helpNow(run);if(run.s[0]<3)q[5]=1;run.step(q)}
for(let i=0;i<300;i++)go()
setAids(c,presetAids.guided);change(run,c)
assert.equal(run.follow,true);assert.equal(helpNow(run),0);assert.equal(run.rec.help,0)
while(run.rec.events.filter(e=>e.type===12).length<2)go()
assert.ok(!run.s[27],'Guided jumps the first two fences by itself')
setAids(c,presetAids.expert);change(run,c)
assert.equal(helpNow(run),2);assert.equal(run.rec.help,0,'The help it had still counts')
while(!run.finished&&run.s[0]<9000)go()
assert.ok(run.rec.events.some(e=>e.type===7),'Without the assist nobody asks for the jump')
run.finish();const again=new Run(wasm,schooling,0,run.rec.help,0,0,structuredClone(run.rec));again.seek(run.rec.ticks)
assert.deepEqual([...again.s],[...run.s])
console.log(count+' settings of the assists read back, and a change in the saddle repeats in the replay')
