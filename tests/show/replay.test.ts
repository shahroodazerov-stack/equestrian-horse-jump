// The decisive fence, its words, its pace and the cut of a round, over whole
// classes of paper riders. FULL=1 rides twice as many, SAY=1 prints the words.
import {strict as assert} from 'node:assert'
import {stops} from '../../content/circuit'
import {analysis,cutAt,cuts,groups,least,calm,shows,plain,camAt} from '../../web/director'
import {chosen,decisive} from '../../web/show/replay/decisive'
import {lasts,pace,speedAt} from '../../web/show/replay/pace'
import {on,over,sight} from '../../web/show/replay/shots'
import {Stock} from '../../web/show/replay/stock'
import {largest,parts} from '../../web/show/replay/why'
import {PoseBuffer} from '../../web/pose'
import {again,klass} from './rides'

const kinds:Record<string,number>={},causes:Record<string,number>={},names:Record<string,number>={},texts=new Set<string>()
const each=process.env.FULL?24:12
let rounds=0,shots=0,poor=0,oneRail=0,lows=0,oxers=0,closeUps=0,fallen=0,onGround=0,touched=0
for(const [site,course] of [[0,0],[1,0],[5,0],[7,0],[8,0],[12,1],[17,0],[20,2],[24,0],[16,0]] as const)for(const rec of klass(site,course,each,site*7+3)){
 const kept=JSON.stringify(rec),film=new Stock(again(rec) as never),done=rec.result.status===1,c=rec.c
 rounds++
 assert.equal(film.ticks,rec.ticks)
 const d=decisive(film,done)
 // A ride of somebody who never reached a fence has none.
 if(!film.efforts.length){assert.equal(d,undefined);continue}
 assert.ok(d);kinds[d.kind]=(kinds[d.kind]??0)+1;causes[d.study.why]=(causes[d.study.why]??0)+1
 const {effort:e,take,apex,hoof}=d.study,s=again(rec)
 // --- The right fence.
 const rails=[...new Set(rec.events.filter(q=>q.type===6).map(q=>q.index))],stop=rec.events.filter(q=>q.type===7),touch=rec.events.filter(q=>q.type===5)
 if(done&&rails.length===1){oneRail++;assert.equal(d.gate,rails[0],'One rail: that rail');assert.equal(d.kind,'rail')}
 if(done&&rails.length>1){
  assert.ok(rails.includes(d.gate));assert.equal(d.kind,'rail')
  const clear=(i:number)=>Math.max(...film.efforts.filter(q=>q.gate===i&&q.jump?.down).map(q=>largest(q.jump!,c.g[i].w).clear))
  assert.ok(rails.every(i=>clear(i)<=clear(d.gate)+1e-9),'The clearest reason of them')
 }
 if(done&&!rails.length&&stop.length&&!rec.events.some(q=>q.type===8))assert.equal(d.kind,'stop')
 if(done&&!rails.length&&!stop.length&&touch.length&&!rec.events.some(q=>q.type===8)){
  assert.equal(d.kind,'touch');assert.equal(d.gate,touch.reduce((a,b)=>b.value>a.value?b:a).index)
 }
 if(!done&&film.efforts.at(-1)!.stop){assert.equal(d.kind,'out');assert.equal(d.gate,stop.at(-1)!.index)}
 assert.ok(d.from<=e.lift&&d.to>=e.down&&d.from>=0&&d.to<=rec.ticks)
 // --- True numbers. Every one is measured again on a ride of its own.
 const g=c.g[d.gate],near=(a:number,b:number,by:number,what:string)=>assert.ok(Math.abs(a-b)<=by,`${what}: ${a} and ${b}`)
 if(take&&e.jump){
  s.seek(e.lift)
  const lift=rec.events.find(q=>q.type===3&&q.tick===e.lift)!
  near(e.jump.speed,lift.approach![0],1e-4,'speed');near(e.jump.balance,lift.approach![1],1e-4,'balance')
  // Hind feet stand on the ground, behind the middle of the body.
  assert.ok(take.metres>lift.value&&take.metres<lift.value+1.6,`${take.metres} m for the hind feet, ${lift.value} for the body`)
  near(take.metres-take.best,take.off,1e-6,'off')
  near(over(g,take.ideal)[0]-over(g,take.at)[0],take.off*Math.cos(e.jump.angle*Math.PI/180),.01,'the place of the best spot')
  // The seven parts of the trouble add up to what the simulation took.
  if(g.k===1&&c.mode!==2)near(Math.min(.78,Object.values(parts(e.jump,g.w)).reduce((a,b)=>a+b,0)),e.jump.danger,.03,'danger')
  let top=e.lift,high=-9;for(let t=e.lift;t<=e.down;t++){s.seek(t);if(s.s[17]>high){high=s.s[17];top=t}}
  near(apex!.tick,top,1,'the top of the arc');near(apex!.past,(s.seek(top),over(g,[s.s[1],0,-s.s[2]])[0]-g.l/2),.07,'past the middle')
 }
 if(hoof?.touched){
  touched++
  const at=rec.events.filter(q=>q.type===5&&q.tick===hoof.tick&&q.limb===hoof.limb);assert.equal(at.length,1)
  near(-hoof.air,at[0].value,1e-6,'how low');assert.equal(hoof.down,d.kind==='rail')
  // The hoof really is at that rail in that tick.
  const [a,across]=over(g,hoof.at),line=hoof.plane?g.l:0
  assert.ok(a>=line-1e-3&&a<line+.2,`hoof ${a-line} m behind the rail`);assert.ok(Math.abs(across)<g.w/2)
  near(hoof.at[1],g.h-(!hoof.plane&&g.l>.01?.11:0)+.046+hoof.air,.06,'height of the hoof')
 }
 // --- The words. They name what happened and nothing else.
 const say=d.say.map(q=>q.text).join(' ');texts.add(d.study.why+' '+d.kind+': '+say)
 assert.ok(d.head.includes('Fence '+d.label)&&!/undefined|NaN|Infinity|\{|−-/.test(d.head+say),say)
 assert.equal(/fell\./.test(say),d.kind==='rail'||d.kind==='out'&&!!hoof?.down);assert.equal(/stayed up/.test(say),!!hoof?.touched&&!hoof.down)
 assert.equal(/too close|too far off/.test(say),!!take&&d.study.take!.call!=='right',say)
 // The curves of a drawn course turn by forty degrees between two fences.
 if(/after a turn of/.test(say))assert.ok(Math.abs(e.jump!.turn)>35&&e.jump!.radius<13,`${site} ${c.id} fence ${d.label}: ${say} ${e.jump!.turn} ${e.jump!.radius}`)
 if(/\bhind\b/.test(say))assert.ok(hoof!.limb%2===0);if(/back rail/.test(say))assert.ok(hoof!.plane===1&&g.l>.01)
 if(d.kind==='rail'||d.kind==='touch'){assert.ok(d.say.length>1,'A reason: '+say);if(/Distance right/.test(say))assert.ok(Math.abs(take!.off)<=.1)}
 // --- The pace: soft everywhere, slowest at the hoof, and not endless.
 const m=pace(d);let was=speedAt(m,d.from)
 assert.equal(was,1)
 for(let t=d.from+1;t<=d.to;t++){const v=speedAt(m,t);assert.ok(v/was<1.24&&was/v<1.24,`A jump in speed at ${t}: ${was} to ${v}`);assert.ok(v>.04&&v<=1);was=v}
 for(const [a,b] of m.map((q,i)=>[q[0],m[i+1]?.[0]??Infinity]))assert.ok(b>a,'The marks of the pace are in order')
 if(hoof){let low=1,at=0;for(let t=e.lift-20;t<=hoof.tick+8;t++){const v=speedAt(m,t);if(v<low){low=v;at=t}};assert.ok(Math.abs(at-hoof.tick)<=1,`slowest at ${at-e.lift}, hoof at ${hoof.tick-e.lift} of ${e.down-e.lift}, limb ${hoof.limb} ${d.kind}`)}
 const whole=lasts(m,d.from,d.to);assert.ok(whole>4&&whole<17,`${whole} s`)
 // --- The analysis shows the take-off from the side and the hoof from near by.
 const a=analysis(film,d),shot=(t:number)=>cutAt(a,t).shot!
 assert.equal(shot(e.lift).name,'side');if(!e.stop)assert.equal(shot(Math.max(e.down,(hoof?.tick??0)+16)).name,'side')
 for(let i=1;i<a.length;i++)assert.ok(a[i].from>a[i-1].from&&a[i].shot!.look!==a[i-1].shot!.look)
 if(hoof){
  const q=shot(hoof.tick);if(q.name==='close'){closeUps++;const at=q.eye!(film.body(hoof.tick),16/9,.2).at;assert.ok(sight(c,at,hoof.at,d.gate)>-.02,'Nothing before the hoof')}
 }
 // A rail that falls is seen on the ground, from the side of the ring where the take-off was seen.
 if(d.kind==='rail'&&a.some(q=>q.shot!.name==='close')){
  const at=shot(e.down+20).eye!(film.body(e.down+20),16/9,.2).at,first=shot(e.lift).eye!(film.body(e.lift),16/9,.2).at,pole=(hoof!.plane?g.l:0)+.7
  fallen++;if([-1.2,0,1.2].every(s=>sight(c,at,on(g,pole,s,.1),d.gate)>-.02)&&over(g,at)[1]*over(g,first)[1]>0)onGround++
 }
 // --- The cut of the round.
 const list=cuts(film);assert.equal(list[0].from,0);assert.equal(list[0].shot!.look,'wide')
 for(const [i,q] of list.entries()){
  const to=list[i+1]?.from??rec.ticks;names[q.shot!.name]=(names[q.shot!.name]??0)+1;shots++
  assert.ok(to-q.from>=(i<list.length-1?least:60)||rec.ticks<700,`${(to-q.from)/120} s of ${q.shot!.name}`)
  if(i)assert.notEqual(q.shot!.look,list[i-1].shot!.look)
  // No cut in the last three strides, in the air, or while the horse lands.
  if(i)for(const f of film.efforts)assert.ok(q.from<=f.lift-calm||q.from>=f.down+20,`A cut at ${q.from}, take-off at ${f.lift}`)
  if(shows(c,q.shot!,film,q.from,to)<.8)poor++
 }
 // The jump itself is seen in every one of them.
 for(const g of groups(film))for(const f of g.list)if(!f.stop){const q=cutAt(list,f.lift);assert.ok(shows(c,q.shot!,film,f.lift-20,f.down)>=.8,`${q.shot!.name} at ${f.gate}`)}
 const big=film.efforts.filter(q=>q.jump&&c.g[q.gate].k===1&&c.g[q.gate].l>.6).sort((a,b)=>c.g[b.gate].h+.45*c.g[b.gate].l-c.g[a.gate].h-.45*c.g[a.gate].l)[0]
 // In a line of its own no camera can see it alone, and where a post of the finish stands in the landing it would
 // stand before that lens.
 const post=!!big&&c.g.some(g=>!g.k&&[1,-1].some(k=>{const [a,b]=over(c.g[big.gate],on(g,0,k*g.w/2,0));return a>0&&a<7&&Math.abs(b)<3}))
 if(big&&!post&&groups(film).some(q=>q.list.length===1&&q.list[0]===big)){oxers++;if(cutAt(list,big.lift).shot!.look==='front')lows++}
 // A fence the player picks has its own words, and nothing changes the ride.
 for(const q of film.efforts.slice(0,3)){const own=chosen(film,q);assert.equal(own.gate,q.gate);assert.ok(own.head.startsWith('Fence '+own.label))}
 assert.deepEqual(decisive(film,done),d,'The same ride has the same fence')
 assert.equal(JSON.stringify(rec),kept,'A replay changes nothing')
 // The simple rule still stands for those who want little motion.
 const old=plain(rec);assert.ok(old.every((q,i)=>!i||q.from>old[i-1].from)&&camAt(old,0)===old[0].cam)
}
// --- Many more rounds, only for the fence: one rail is always that rail, several
// rails give one of them, and a finished clear round never gets the name of a fault.
{
 let all=0,one=0
 for(const [site,course] of [[0,0],[2,0],[6,0],[9,1],[14,0],[19,0],[22,0],[15,0],[30,2]] as const)for(const rec of klass(site,course,process.env.FULL?80:36,site*11+5)){
  const film=new Stock(again(rec) as never),d=decisive(film,rec.result.status===1),rails=new Set(rec.events.filter(q=>q.type===6).map(q=>q.index));all++
  if(rec.result.status!==1||!d)continue
  if(rails.size){assert.equal(d.kind,'rail');assert.ok(rails.has(d.gate));if(rails.size===1)one++}
  else assert.notEqual(d.kind,'rail')
 }
 console.log(`${all} more rounds, ${one} with one rail: always that one`);assert.ok(all>240&&one>30,`${one} of ${all} with one rail`)
}
// --- Slow motion does not stutter. The fence runs at 60 pictures a second as in
// the loop of the game: every picture is a new one, the horse and its hoof go on
// from picture to picture, and never by a jump.
{
 let still=0,jerk=0,pictures=0,low=1,far=0,snap=0
 for(const [site,number] of [[0,1],[5,3],[20,6]] as const){
  const rec=klass(site,0,8,site*7+3)[number],film=new Stock(again(rec) as never),d=decisive(film,rec.result.status===1)
  if(!d?.study.hoof)continue
  const run=again(rec),s=run.s,m=pace(d),pose=new PoseBuffer(),limb=d.study.hoof.limb,f=48+limb*4
  run.seek(d.from);let carry=0,was:number[]|undefined,gone=0,swung=0
  while(s[0]<d.to){
   const v=speedAt(m,s[0]);carry+=2*v
   while(carry>=1&&s[0]<d.to){if(carry<2)pose.previous.set(s);run.step({} as never,()=>{});carry--}
   const q=pose.sample(s,carry),a=Math.sin(q[3]),b=Math.cos(q[3]),at=[q[0],q[1],q[2],q[1]+q[f]*a+q[f+2]*b,q[2]+q[f]*b-q[f+2]*a,q[f+1]+q[33]+q[17]]
   if(was&&v<.3){
    const t=at[0]-was[0],step=Math.hypot(at[1]-was[1],at[2]-was[2]);pictures++;low=Math.min(low,v)
    if(t<1e-4)still++
    // Metres for each tick of the ride: the pace of the horse stays, whatever the pace of the picture.
    const now=step/t;if(gone&&Math.abs(now/gone-1)>.12)jerk++;gone=now
    const hoof=Math.hypot(at[3]-was[3],at[4]-was[4],at[5]-was[5])/t;far=Math.max(far,hoof);if(swung)snap=Math.max(snap,Math.abs(hoof-swung));swung=hoof
   }else gone=swung=0
   was=at
  }
 }
 console.log(`${pictures} pictures of slow motion, down to ${low.toFixed(3)}: ${still} stood, ${jerk} jumped, the hoof went at most ${(far*120).toFixed(1)} m/s and changed by ${(snap*120).toFixed(1)} from one picture to the next`)
 // A jump would show in one picture alone. The most is where the hind foot leaves
 // the ground 1.5 m behind the horse and has to catch up with him.
 assert.ok(far*120<22,'A hoof goes some 14 m/s, and 20 where it leaves the ground');assert.ok(snap*120<7,'A hoof jumps from one picture to the next');assert.ok(pictures>300);assert.equal(still,0);assert.equal(jerk,0)
}
if(process.env.SAY)console.log([...texts].sort().join('\n'))
console.log(`${rounds} rounds, ${oneRail} with one rail`,kinds,causes)
console.log(`${shots} shots`,names,`${poor} with a poor view, the biggest oxer from the front in ${lows} of ${oxers}, close to ${closeUps} hoofs, ${onGround} of ${fallen} rails seen on the ground`)
// Where a line or the boards leave no room behind the fence the camera stays in front of it. On the courses with
// a bend of 30 m that is so at one more in twenty: 55 of 69, before 59.
assert.ok(onGround>fallen*.75,`${onGround} of ${fallen}`)
// With exactly one rail there are few here, and 35 more in the 324 rounds above.
assert.ok(rounds>=100&&oneRail>=6&&touched>30);assert.ok(poor<shots*.02,'Shots that do not show the horse');assert.ok(lows>oxers*.7)
void stops
