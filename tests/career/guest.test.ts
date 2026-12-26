// Somebody whom you know gets off after the jump-off at home. Who it is, what they show, which
// seconds of it are seen, what they say, and that there is a place for it in every one of the rings.
import {busy} from '../cpu'
import test from 'node:test'
import assert from 'node:assert/strict'
import {duelRide,duels} from '../../content/home-duel'
import {goes} from '../../content/story/en/guest'
import {blank,type Fact,type Memory,type Ring} from '../../web/career/facts'
import {able,at,feels,lasts,turns,type Feels,type Lens} from '../../web/career/home/feels'
import {spotOf,lensOf} from '../../web/career/home/spot'
import {parting} from '../../web/career/home/voice'
import type {Duel,Outcome} from '../../web/career/home/weeks'
import {DOWN,LOOP} from '../../web/people/afoot'
import {reading} from '../../web/show/reading'
import {survey} from '../../web/show/ground'
import {outside} from '../../web/yard/barn/meadow-set'
import {Scene} from 'three'

const ids={luana:312,valentin:313},people={luana:'Luana Prates',valentin:'Valentin Thorau',other:'Marie Claes'}
type Who=keyof typeof people
const idOf=(w:Who)=>w==='other'?40:ids[w]
type End={won:0|1|2,mine:[number,number],theirs:[number,number]}
const ahead:End={won:1,mine:[0,31.5],theirs:[0,33.4]},close:End={won:1,mine:[0,31.5],theirs:[0,31.8]},behind:End={won:0,mine:[0,33.4],theirs:[0,31.5]},hair:End={won:0,mine:[4,31.8],theirs:[4,31.5]},rail:End={won:0,mine:[4,31.5],theirs:[0,31.7]},same:End={won:2,mine:[0,31.5],theirs:[0,31.5]},lost:End={won:0,mine:[99,0],theirs:[0,31.5]}
const duel=(who:Who,seed='a')=>({who:{id:idOf(who),n:people[who]},horse:'Farofa',h:{name:'Paperboat'},seed}) as unknown as Duel
const outcome=(e:End):Outcome=>({...e,sum:0,again:false,out:e.mine[0]===99,...(e.mine[0]===e.theirs[0]?{by:e.theirs[1]-e.mine[1]}:{})})
// A memory in which it went like this, one after the other. The last of them has just been ridden.
function after(who:Who,list:readonly End[],more:Fact[]=[]):{m:Memory,f:Feels|undefined,line:string}{
 const m:Memory={...blank(),ids:{...ids}},d=duel(who,'s'+list.length),o=outcome(list.at(-1)!)
 m.facts=[...more,...list.map((e,i)=>({k:'ring',what:'guest',at:i*5,who:idOf(who),horse:'Farofa',h:1,...e}) as Ring)]
 const line=parting(m,d,o);return {m,f:feels(m,d,o,line),line}
}
const last=(who:Who,...list:End[])=>after(who,list).f!
const loops=(f:Feels)=>JSON.stringify(f.cuts.map(c=>[c.from,c.lens]))

test('those who have a face get off, and a neighbour keeps the page as it was',()=>{
 for(const who of ['luana','valentin'] as const)for(const e of [ahead,behind,same,lost])assert.equal(last(who,e).name,people[who])
 for(const e of [ahead,behind,same,lost])assert.equal(after('other',[e]).f,undefined)
})
test('hurt when you were ahead, joy when they were, and worry when you did not get home',()=>{
 assert.deepEqual([ahead,rail,behind,same,lost].map(e=>last('luana',e).look),['hurt','joy','joy','warm','worry'])
})
test('what is said is the line that stands on the page after it',()=>{
 for(const who of ['luana','valentin'] as const)for(const e of [ahead,close,behind,hair,rail,same,lost]){const {f,line}=after(who,[e]);assert.equal(f!.line,line);assert.ok(line)}
 const m=blank();assert.equal(feels(m,duel('luana'),outcome(ahead),''),undefined,'nobody stands there without a word')
})
test('the first time you are ahead and the first time they are, one sees them get off, and never again',()=>{
 for(const [first,other] of [[ahead,behind],[behind,ahead]]){
  assert.ok(last('luana',first).first);assert.ok(last('luana',first).cuts[0].from<0)
  assert.ok(last('luana',other,same,lost,first).first,'what went before was another end')
  for(let n=2;n<12;n++){const f=last('luana',...Array.from({length:n},()=>first));assert.ok(!f.first&&f.cuts.every(c=>c.from>=0),n+'')}
 }
 assert.ok(after('luana',[ahead],[{k:'ring',what:'guest',at:0,who:ids.valentin,...ahead} as Ring]).f!.first,'Valentin is somebody else')
})
test('no two times running are the same seconds, nor the same seconds in the same light before the seventh',()=>{
 for(const [a,b] of [[ahead,close],[behind,hair],[same,same],[lost,lost]])for(const kind of [()=>a,()=>b,(i:number)=>i%2?a:b,(i:number)=>i%3?b:a]){
  const all=Array.from({length:10},(_,n)=>last('luana',...Array.from({length:n+1},(_,i)=>kind(i))))
  for(let i=1;i<all.length;i++)assert.notEqual(loops(all[i]),loops(all[i-1]),`${all[i].look}, time ${i+1}`)
  const seen=all.slice(0,6).map(f=>loops(f)+f.light);assert.equal(new Set(seen).size,6,all[0].look+': '+seen.join('\n'))
 }
})
test('after a close one they look at the board, and the lens is nearer',()=>{
 const board=(f:Feels)=>f.cuts.some(c=>c.from<=8&&c.to>=6&&f.look==='hurt'||c.from<=8&&c.to>9&&f.look==='joy')
 assert.ok(board(last('luana',ahead,ahead,close)));assert.ok(board(last('luana',behind,behind,hair)))
 assert.ok(last('luana',close).tight&&last('luana',hair).tight&&!last('luana',ahead).tight&&!last('luana',rail).tight)
 assert.deepEqual(turns([true,true,true,true],3,1),[1,2,1,0],'and not twice running');assert.deepEqual(turns([false,false,false,true],3,1),[0,1,2,1])
})
test('it is the same whenever it is asked',()=>{const a=after('luana',[ahead,behind,close,ahead]);assert.deepEqual(a.f,after('luana',[ahead,behind,close,ahead]).f)})

const longest=(['luana','valentin'] as const).flatMap(v=>Object.values(goes[v]).flat()).map(t=>t.replace('{horse}','Contendro II').replace('{mine}','Paperboat').replace('{gap}','12.34 s').replace('{f}','12'))
const every=()=>[ahead,behind,same,lost].flatMap(e=>[1,2,3,4].flatMap(n=>longest.map(line=>{const list=Array.from({length:n},()=>e),{m}=after('luana',list);return feels(m,duel('luana'),outcome(e),line)!})))
test('about eight seconds, and nobody has to read faster than they can',()=>{
 for(const f of every()){
  const long=lasts(f),cut=f.cuts.at(-1)!;assert.ok(long>=7&&long<=11,`${f.look} ${long.toFixed(1)} s: ${f.line}`)
  assert.ok(cut.from<=f.says.from&&cut.to-f.says.from>=Math.min(4,reading(f.line)),`${f.look}: ${(cut.to-f.says.from).toFixed(1)} s for ${f.line}`)
  assert.ok(f.says.from+f.says.seconds<cut.to+.3,'the mouth is still before the picture goes')
 }
})
// The scores of web/people/afoot.ts are its own. What is told here rests on where the eyes are,
// so it is measured on the figure: the head turned to the lens while it speaks.
test('they look at you when they say it, and at the board, down or at the horse before',async()=>{
 const {stage}=await import('../people/jolt-kit'),{loadRider}=await import('../../web/rider'),{afoot}=await import('../../web/people/afoot'),{Vector3}=await import('three')
 await loadRider(4);const {actor,show}=await stage(true,4);show({type:99,still:true},1);const you=new Vector3(4.05,1.55,-3.35),dir=new Vector3()
 const off=(f:Feels,loop:number)=>{
  afoot(actor,f.look,loop,{you:you.clone().applyMatrix4(actor.root.matrixWorld)});show({type:99,still:true},1)
  // From the middle of the head along its nose, against the way to the lens, on the level.
  dir.set(1,0,0).applyQuaternion(actor.face.quaternion);const p=actor.face.position,a=Math.atan2(dir.z,dir.x)-Math.atan2(you.z-p.z,you.x-p.x);return Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))
 }
 for(const e of [ahead,behind,same,lost])for(const n of [1,2,3,4]){
  const f=last('luana',...Array.from({length:n},()=>e))
  for(const t of [.4,1.2,2]){const a=off(f,f.says.from+t);assert.ok(a<.35,`${f.look} ${n}: ${a.toFixed(2)} beside the lens at ${t} s`)}
  // And somewhere else in the same picture: at the horse, at the board or at the ground.
  const rest=f.cuts.flatMap(c=>[0,.25,.5,.75,1].map(k=>c.from+(c.to-c.from)*k)).filter(t=>t>=0),most=Math.max(...rest.map(t=>off(f,t)));assert.ok(most>.35||f.look==='hurt',`${f.look} ${n} looks at you all the time: ${most.toFixed(2)}`)
 }
 afoot(actor);assert.ok(DOWN>2&&LOOP===24)
})
test('there is room for it in every ring at home, at any hour, with nothing before them',()=>{
 const sets:[Lens[],Feels['light']][]=[];for(const f of every()){const l=[...new Set(f.cuts.map(c=>c.lens))];if(!sets.some(s=>s[0].join()===l.join()&&s[1]===f.light))sets.push([l,f.light])}
 assert.ok(sets.length>7);let least=9,slow=0
 for(let p=0;p<duels;p++)for(const turned of [false,true]){
  const c=duelRide(p,turned,115);survey(c,new Scene())
  for(const [lenses,light] of sets)for(const sun of [undefined,...[7.6,12,18].map(h=>outside({at:h,wet:0},24).sun),outside({at:9,wet:0},50).sun]){
   const t=busy(),q=spotOf(c,lenses,light,sun);slow=Math.max(slow,busy()-t);least=Math.min(least,q.room)
   assert.ok(q.room>0,`course ${p} ${turned} ${lenses} ${light}: ${q.room.toFixed(2)}`)
   if(sun){
    // The sun is where the light was asked for: beside the lens, behind them or before them.
    const e=lensOf(q,lenses.at(-1)!,16/9,false),a=Math.atan2(e.at[0]-e.to[0],-(e.at[2]-e.to[2]))-Math.atan2(sun.x,-sun.z),off=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))*180/Math.PI
    assert.ok(light==='rim'?off>95&&off<140:light==='side'?off>30&&off<80:off<45,`${light}: ${off.toFixed(0)} degrees`)
   }
   for(const l of lenses)for(const aspect of [16/9,390/844,21/9]){const e=lensOf(q,l,aspect,true,1);assert.ok(Math.abs(e.at[0])<45&&Math.abs(e.at[2])<60&&e.fov>8&&e.fov<75,`${l} ${aspect.toFixed(2)}: ${e.fov.toFixed(0)} degrees`)}
  }
 }
 assert.ok(slow<400,slow.toFixed(0)+' ms for a place');if(process.env.SHOW)console.log('least room',least.toFixed(2),'m, slowest',slow.toFixed(0),'ms')
})
test('which cut is on after so many seconds',()=>{
 const f=last('luana',ahead);assert.equal(at(f,0).i,0);assert.equal(at(f,0).loop,f.cuts[0].from);assert.equal(at(f,lasts(f)-.01).i,f.cuts.length-1);assert.ok(Math.abs(at(f,99).loop-f.cuts.at(-1)!.to)<1e-9)
})
test('with less motion, on a weak machine and with nothing drawn the page comes as before',()=>{
 const good={reduced:false,software:false,low:false,scene:true}
 assert.ok(able(good));for(const bad of [{reduced:true},{software:true},{low:true},{scene:false}])assert.equal(able({...good,...bad}),false,JSON.stringify(bad))
})
