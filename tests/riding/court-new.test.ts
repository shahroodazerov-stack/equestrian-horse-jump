// Who does what the screen says gets through a dressage test. With the help for the hands
// the horse once stood for ever after the first halt, never came back from trot to walk, and
// nobody was told when to ask for the flying changes.
import assert from 'node:assert/strict'
import {packAssists,unpackAssists} from '../../content/ride-events'
import {dressage} from '../../content/courses'
import {presetAids} from '../../web/interface/aids'
import {Body,noPad} from '../../web/ride/body'
import {Core} from '../../web/ride/core'
import {court,helpInTest} from '../../web/ride/court'
import {module31,rideTest} from '../../tools/riding/dressage'
import {follows} from '../../tools/riding/follows'
const wasm=module31()
// One key at a time: out of the trot into a halt and on again, and from the trot into the walk.
const ride=(set:'novice'|'club',press:(t:number,s:Float32Array)=>[string[],number])=>{
 const core=new Core(wasm,dressage('test','test'),{start:2}),s=core.state,body=new Body(),held=new Map<string,number>(),help=presetAids[set],gaits:number[]=[]
 for(let t=0;t<120*16;t++){
  const [keys,act]=press(t,s);for(const k of [...held.keys()])if(!keys.includes(k))held.delete(k);for(const k of keys)if(!held.has(k))held.set(k,t)
  const c=body.read({help,target:s[5]!,air:false,country:false,own:true,test:true},k=>held.has(k)?(t-held.get(k)!)/.12:undefined,0,noPad())
  c[5]|=act;c[6]=helpInTest(packAssists(help,court),s);core.step(c,()=>{});gaits.push(s[6]!)
 }
 return gaits
}
for(const set of ['novice','club'] as const){
 const on=ride(set,t=>[t<200?t%60<20?['jump']:[]:t>600&&t%78<24?['jump']:[],t===200?4:0]),stood=on.lastIndexOf(0)
 assert.equal(on[590],0,set+': H halts him');assert.ok(stood<600+120&&on[600+360]===2,`${set}: the leg brings him from the halt into the trot, ${stood}`)
 const walks=ride(set,t=>[t<200?t%60<20?['jump']:[]:t>600&&t<900?['up']:[],t===200?4:0]);assert.ok(walks.slice(620,900).includes(1),set+': W walks on')
 let seen=false;const back=ride(set,(t,s)=>{if(t>240&&s[6]===1)seen=true;return [t<200?t%60<20?['jump']:[]:t>240&&!seen?set==='club'?['down','collect']:['down']:[],t===241?2:0]});const at=back.indexOf(1,240)
 assert.ok(at>0&&at<240+480,`${set}: S, for Club with both reins, brings him from the trot into the walk, ${at}`)
}
// Standing, the help for the hands rests, the others stay. Who rides guided keeps all of it.
const stands=new Float32Array(200),packed=packAssists(presetAids.novice,court),rest=unpackAssists(helpInTest(packed,stands))
assert.deepEqual([rest.balance,rest.seat,rest.turn],[false,true,true]);stands[6]=2;assert.equal(helpInTest(packed,stands),packed);stands[6]=0
assert.equal(helpInTest(packAssists(presetAids.guided,court),stands),packAssists(presetAids.guided,court))
const got:Record<string,string>={}
// One ride of a short test is four points better or worse than the next, so that one is ridden ten times.
for(const [id,set,least,times] of [['test','novice',74,10],['event','novice',68,3],['test','club',62,10],['gp','novice',45,3]] as const){
 const all=Array.from({length:times},(_,k)=>k+1).map(seed=>rideTest(wasm,id,follows(set,seed),{seed}));for(const r of all)assert.ok(r.done,`${id} with ${set}: he stands after ${r.lines.length} figures`)
 const mean=all.reduce((n,r)=>n+r.score,0)/times;got[id+' '+set]=mean.toFixed(1);assert.ok(mean>least,`${id} with ${set}: ${mean}`)
 if(id==='gp')for(const r of all)for(const l of r.lines.filter(l=>l.kind===8&&l.mark))assert.ok(l.metrics[2]!>.7,'All four changes: '+l.metrics[2])
}
console.log('Who does what the screen says:',JSON.stringify(got))
