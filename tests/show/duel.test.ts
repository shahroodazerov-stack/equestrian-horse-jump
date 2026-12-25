// The jump-off at home against a guest. Two horses go from the start to the halt after the
// finish without a jump in the picture, the other one is heard, and what the trainer calls
// is true. Whoever has switched every help off comes back to a walk after the finish as well.
// Run: npx tsx tests/show/duel.test.ts
import {strict as ok} from 'node:assert'
import {readFileSync} from 'node:fs'
import {duelRide} from '../../content/home-duel'
import {neutral} from '../../content/horse'
import {packAssists,presets} from '../../content/ride-events'
import {Rider,skills} from '../../tools/riding/players'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {Match,fencesOf,takeOffs,verdict,type Word} from '../../web/show/duel/match'
import {Visitor} from '../../web/show/duel/visitor'
import {duel,type DuelWord} from '../../web/show/trainer/words'
import {RideOut,lookAhead,seconds} from '../../web/show/way-out'
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(newest(0)))),k=skills.near
const start=(c:ReturnType<typeof duelRide>,help=packAssists(k.help))=>new Run(wasm,c,0,help,0,0,undefined,{version:newest(0),mount:neutral})

for(const [i,theirs,mine] of [[0,.5,.45],[1,.2,.8],[3,.4,.1]] as const){
 const c=duelRide(i,false,115),g=start(c),other=new Rider(c,k,3+i,theirs);while(!g.finished)g.step(other.ride(g.s));const ride=g.finish(0);ok.equal(ride.result.status,1)
 lookAhead(c)
 const run=start(c),man=new Rider(c,k,9,mine),v=new Visitor(wasm,ride,c),m=new Match(fencesOf(c),takeOffs(ride),()=>0),words:Word[]=[m.start()],s=run.s
 let x=c.spawn[0],y=c.spawn[1],heard=0,took=-1,far=0;const say=(w?:Word)=>{if(w)words.push(w)},ear=(v as unknown as {ear:{hits:unknown[]}}).ear
 v.fell=()=>say(m.wood(false,v.rails.length*4,s[26]))
 const follow=()=>{v.step(run);const p=v.at()!,d=Math.hypot(p[1]-x,p[2]-y);ok.ok(s[0]<3||d<.13,`${c.id}: the guest jumps ${d.toFixed(2)} m at ${(s[0]/120).toFixed(2)} s`);x=p[1];y=p[2];heard+=ear.hits.length;ear.hits.length=0;if(s[25]<0)far=Math.max(far,Math.hypot(p[1]-s[1],p[2]-s[2]))}
 while(!run.finished){
  run.step(man.ride(s),e=>{v.foot(e,s[0]);if(e.type===3)took=s[26];else if(e.type===12&&took>=0){say(m.over(e.index,took,s[26]));took=-1}else if(e.type===6)say(m.wood(true,s[27],s[26]))})
  follow()
 }
 ok.ok(far<3,'Beside each other before the start: '+far)
 // Where the guest was at the end of the round is where the ride of the guest was.
 const at=v.clock;ok.ok(Math.abs(at-s[26])<.05,'One clock for both')
 const said=words.map(w=>w.id);ok.ok(said.length>1&&said.length<6,said.join(' '));ok.equal(new Set(said).size,said.length,'Nothing twice: '+said)
 for(const w of words)ok.ok((duel[w.id] as readonly string[]).includes(w.text))
 const out=new RideOut(run,c);for(let n=0;n<120*12;n++){out.tick(()=>{});follow()}
 const p=v.at()!;ok.equal(p[4],0,'The guest stands');ok.ok(heard>600,'And was heard: '+heard)
 ok.ok(Math.hypot(p[1],p[2])>20,'Not in the middle of the ring')
 console.log(c.id,`you ${s[26].toFixed(2)}/${s[27]}, guest ${ride.result.time.toFixed(2)}/${ride.result.score}`,said.join(' '),heard,'sounds')
}
// Every help off: a walk within the time that the picture lasts, and near the way.
for(const i of [0,2]){
 const c=duelRide(i,false,115),run=start(c,packAssists(presets.expert,newest(0))),man=new Rider(c,k,5);while(!run.finished)run.step(man.ride(run.s))
 const out=new RideOut(run,c);let off=0;while(out.at<seconds){out.tick(()=>{});off=Math.max(off,Math.min(...out.path.map(p=>Math.hypot(p[0]-run.s[1],p[1]-run.s[2]))))}
 ok.equal(run.s[6],1,'He walks');ok.ok(off<1.5,'He runs wide by '+off.toFixed(1)+' m')
}
// What is said at the end is what stands on the page.
const won=(mine:[number,number],his:[number,number],stake:'entry'|'poles'='entry',status=1)=>verdict({faults:mine[0],time:mine[1],status},{faults:his[0],time:his[1]},stake,()=>0).map(w=>w.id)
const table:[DuelWord[],[number,number],[number,number]][]=[
 [['wonNose','entryWon'],[0,30],[0,30.1]],[['wonTime','entryWon'],[0,30],[0,30.6]],[['wonFar','entryWon'],[4,30],[4,32]],[['wonClear','entryWon'],[0,33],[4,30]],[['wonFewer','entryWon'],[4,33],[8,30]],
 [['lostNose','entryLost'],[0,30.1],[0,30]],[['lostTime','entryLost'],[0,30.6],[0,30]],[['lostFar','entryLost'],[0,32],[0,30]],[['lostQuick','entryLost'],[4,30],[0,33]],[['lostRail','entryLost'],[4,33],[0,30]],[['even'],[0,30],[0,30]]]
for(const [ids,mine,his] of table)ok.deepEqual(won(mine,his),ids)
ok.deepEqual(won([0,30],[0,31.5],'poles'),['wonFar','polesWon']);ok.deepEqual(won([0,30],[0,31],'poles',2),[])
// Who is in front, called at the second fence, and once more only if it has changed.
{
 const gates=[1,2,3,4,5,6],his=new Map(gates.map(g=>[g,g*5])),m=(mine:(g:number)=>number)=>{const q=new Match(gates,his,()=>0);return gates.map(g=>q.over(g,mine(g),mine(g)+.6)?.id)}
 ok.deepEqual(m(g=>g*5-.4),[undefined,'ahead',undefined,undefined,'last',undefined]);ok.deepEqual(m(g=>g*5+1.4),[undefined,'adrift',undefined,undefined,undefined,undefined])
 ok.deepEqual(m(g=>g<4?g*5+.4:g*5-.7),[undefined,'behind',undefined,'took',undefined,undefined])
 const q=new Match(gates,his,()=>0);ok.equal(q.wood(false,4,9)?.id,'theirs');ok.equal(q.wood(false,8,14),undefined);ok.equal(q.over(5,24,24.6)?.id,'calm');ok.equal(q.wood(true,4,26)?.id,'each')
}
console.log('duel ok')
