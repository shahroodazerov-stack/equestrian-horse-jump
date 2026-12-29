// How he comes down behind a fence of 1.50 m in Paris (web/jump/landing.ts), measured at the joints of the drawn horse:
// the forelegs reach out before they touch, the hooves are set down and do not slide, the first and
// the second come down one after the other and stand apart like an A, both knees are straight, and the trunk sinks only when he
// stands. Nothing twitches, not even when he chooses the other lead in the air.
import assert from 'node:assert/strict'
import {Happens} from '../../content/ride-events'
import {angle,skeleton,type Joints} from '../../tools/jump/joints'
import {ridden} from '../../tools/shoot/scripted'
import {rollOver} from '../../web/horse/gait-limb'
import {loads,low,sways,AFTER,apart,holds,late,leads,props,reaches} from '../../web/jump/landing'
// ---- By themselves --------------------------------------------------------------
for(const speed of [3,6,9])for(const lead of [0,.5,1]){
 assert.equal(reaches(-.5,speed,lead),0);assert.equal(reaches(.7,speed,lead),0)
 let last=reaches(-.5,speed,lead);for(let t=-.5;t<.7;t+=1/120){const now=reaches(t,speed,lead);assert(now>=0&&Math.abs(now-last)<.075,'a jerk in the reach');last=now}
}
assert(reaches(0,6,0)<.001,'the first foot stands where the core put it');assert(reaches(-.10,6,0)>.2)
assert.equal(leads(false,1,1,-.1),1);assert.equal(leads(false,1,-1,.1),0);assert.equal(leads(true,1,-1,.14),1);assert.equal(leads(true,1,1,0),.5)
assert(props(.07,0,1)===1&&props(.07,.2,1)===0&&props(.35,0,1)===0);assert(holds(.045,1)>.1&&holds(-.16,1)===0&&holds(-.07,1)>.03&&holds(.3,1)===0)
// Where the core itself puts the second forefoot far in front of the first one, the picture does not add its own twenty centimetres to that.
for(const [far,most] of [[.21,.42],[.30,.51],[.445,.58],[.60,.64]]){const stands=apart(.699+far-7*.1,7,.1);assert(Math.abs(stands-far)<1e-9);assert(far+reaches(.1,7,1,0,stands)<most&&far+reaches(.1,7,1,0,stands)>.40,`${far} m in front of the first one it stands at ${(far+reaches(.1,7,1,0,stands)).toFixed(2)}`)}
// The knee opens before the leading hoof is lifted, and that is later in a slow landing. It still was locked then, and flew forward by 11 cm.
for(const [speed,lift] of [[5.5,.19],[7,.15]])assert(props(lift-.05,0,1,speed)>.95&&props(lift,0,1,speed)<.75&&props(lift+.05,0,1,speed)===0)
// As the leading foreleg leaves the ground the hoof rolls on over its toe into the curl of the core. It tipped back by 15 degrees between the two, and fetlock and
// knee went backwards and were whipped forward. Metres ahead, metres up and the curl of the core, from the last tick on the ground on.
{const core=[[.046,0,0],[.024,.034,.02],[.028,.068,.15],[.069,.101,.29],[.152,.136,.45],[.263,.164,.60],[.392,.186,.72],[.536,.200,.78]],tips=core.map(([x,y,flex])=>flex+rollOver(true,x,y,flex,4.9,0,true))
 for(let i=1;i<tips.length;i++)assert(tips[i]>tips[i-1]-.12&&tips[i]>tips[0]-.05&&tips[i]<1.1,`the hoof tips back: ${tips.map(x=>x.toFixed(2))}`)
 // On the ground he begins to roll over the toe four centimetres sooner than the older rides do. The hoof was still flat when it had to leave, and flew up in a tick.
 const sooner=rollOver(true,.046,0,0,4.9,0,true)-rollOver(true,.046,0,0,4.9);assert(sooner>0&&sooner<.1,`rolled over by ${sooner.toFixed(3)} more`);assert(rollOver(true,.60,0,0,4.9,0,true)===0,'and stands flat under his shoulder')}
// The second forefoot comes down later than in the core and never lower than there.
for(const seconds of [.55,.70,.85]){assert(late(0,.10,seconds,1)>.01&&late(AFTER,0,seconds,1)===0&&late(0,.10,seconds,0)===0&&late(-.2,.5,seconds,1)===0);for(let t=-.2;t<.1;t+=.01)assert(late(t,.12,seconds,1)>=0)}
// The chest goes down between the forelegs once and comes up again before the first stride, more over a bigger fence and not at all without one. Ribs and hips sway to
// the side of the foot that carries, first the trailing one. Nothing of it is there at the touch, and nothing is left after a second.
assert(loads(0,1)===0&&loads(.12,1)>.8&&loads(.30,1)===0&&loads(.12,.4)<.5&&loads(.12,0)===0)
for(const t of [0,1])assert(Object.values(sways(t,1)).every(x=>Math.abs(x)<1e-9)&&low(t,1)===0)
assert(sways(.05,1).ribs<-.03&&sways(.13,1).ribs>.03&&sways(.24,1).hips<-.03&&sways(.35,1).hips>.03);assert(low(.53,1)>.04)
// ---- On the horse ---------------------------------------------------------------
// Rounds until he has changed his lead over a fence: that comes once or twice in a round, and not in every one.
let ride:ReturnType<typeof ridden>,lands:typeof ride.rec.events,changes:typeof lands,seed=1
do{const run=ride=ridden({rider:'near',seed,site:5,tall:150,most:14000});lands=run.rec.events.filter(e=>e.type===Happens.Landing)
 changes=lands.filter(e=>{run.seek(e.tick-1);const before=run.s[8];run.seek(e.tick);return run.s[8]!==before})}while(!changes.length&&++seed<5)
const run=ride,bodies=await skeleton(run)
console.log(lands.length+' landings, '+changes.length+' on another lead than he took off');assert(lands.length>4&&changes.length)
for(const e of [lands[0],lands[1],changes[0]]){
 const rows:{j:Joints,x:number}[]=[];let way=0
 for(let i=-40;i<=40;i++){const x=run.s[1],y=run.s[2],j=bodies.at(e.tick+i,i/120);if(rows.length)way+=Math.hypot(run.s[1]-x,run.s[2]-y);rows.push({j,x:way})}
 const feet=[1,3].map(i=>{
  const down=rows.findIndex(r=>r.j.t>=0&&r.j.mask>>i&1&&r.j.legs[i][5].y<.005),flat=rows.filter((r,q)=>q>=down&&q<down+25&&r.j.mask>>i&1&&r.j.legs[i][5].y<.005),on=flat.map(r=>r.j.legs[i][5].x+r.x)
  const knees=flat.map(r=>angle(r.j.legs[i][1],r.j.legs[i][2],r.j.legs[i][3])),before=rows.slice(down-24,down).map(r=>r.j.legs[i][5].x+r.x)
  // The last three pictures before it stands, in metres a second over the ground.
  const drags=Math.max(...[1,2].map(k=>120*Math.abs(before[23-k+1]-before[23-k])))
  return {t:rows[down].j.t,at:on[0],slides:Math.max(...on)-Math.min(...on),knee:Math.min(...knees),out:Math.max(...rows.slice(down-24,down).map(r=>r.j.legs[i][5].x-r.j.legs[i][1].x)),drags}
 }).sort((a,b)=>a.t-b.t)
 const apart=feet[1].at-feet[0].at,up=(t:number)=>rows.find(r=>r.j.t>=t-1e-6)!.j.withers.y
 let jerk=0,what='';const names=['blade','elbow','knee','fetlock'];for(let q=2;q<rows.length;q++)for(const i of [1,3])for(let p=0;p<4;p++){const [a,b,c]=[2,1,0].map(k=>rows[q-k].j.legs[i][p]),d=120*Math.hypot(a.x-2*b.x+c.x,a.y-2*b.y+c.y);if(d>jerk){jerk=d;what=names[p]+' at '+rows[q].j.t.toFixed(2)}}
 console.log(`apart ${(apart*100).toFixed(0)} cm and ${((feet[1].t-feet[0].t)*1000).toFixed(0)} ms, knees ${feet.map(f=>f.knee.toFixed(0)+'°').join(' ')}, slides ${feet.map(f=>(f.slides*1000).toFixed(0)).join(' ')} mm, ahead of the elbow ${feet.map(f=>(f.out*100).toFixed(0)).join(' ')} cm, over the ground ${feet.map(f=>f.drags.toFixed(1)).join(' ')} m/s, withers ${[0,.075,.2].map(t=>up(t).toFixed(2)).join(' ')} m, largest change ${jerk.toFixed(1)} m/s, ${what}`)
 assert(apart>.34&&apart<.60&&feet[1].t-feet[0].t>.04,'he lands on both forefeet at once');assert(feet.every(f=>f.knee>163),'a knee gives way');assert(feet.every(f=>f.slides<.012),'a hoof slides')
 assert(feet[1].out>.28,'the leading foreleg does not reach');assert(feet.every(f=>f.drags<3));assert(up(0)>1.74&&up(0)-up(.075)>.05&&up(0)-up(.075)<.22,'he drops through his forelegs');assert(jerk<9,'a joint twitches')
 // Half a ton: the withers go down by a hand and a half and more after the first hoof stands, lower than at the top of a stride (1.68 m), where they stopped before,
 // and he does not go to his knees.
 const deep=Math.min(...rows.filter(r=>r.j.t>=0&&r.j.t<=.22).map(r=>r.j.withers.y));assert(deep<1.60&&deep>1.47&&up(0)-deep>.15,`the withers go down to ${deep.toFixed(2)} m from ${up(0).toFixed(2)}`)
}
// ---- No jolt --------------------------------------------------------------------
// He touches between two ticks. In the first one on the ground the croup fell by 25 mm after 9 in each one before, and behind
// a water it stopped dead. Millimetres that a tick may go farther or less far than the one before, over all fences of a round, one of them a water.
// It rides the plan of before, on which these limits were measured: in other arenas the poll goes up to 16 mm, then as now.
{
 const run=ridden({rider:'near',seed:1,site:1,tall:150,most:9000,before:'drawn'}),bodies=await skeleton(run),most={croup:6,withers:6,seat:6,poll:13},worst={croup:0,withers:0,seat:0,poll:0};let waters=0
 for(const e of run.rec.events.filter(e=>e.type===Happens.Landing)){
  waters+=Number(run.course.g[e.index!].k===2);const rows:Joints[]=[];for(let i=-60;i<10;i++){const j=bodies.at(e.tick+i,i/120);if(i>=-6)rows.push(j)}
  for(const n of ['croup','withers','seat','poll'] as const)for(let q=2;q<rows.length;q++){const d=1000*Math.abs(rows[q][n].y-2*rows[q-1][n].y+rows[q-2][n].y);worst[n]=Math.max(worst[n],d);assert(d<most[n],`${n} jolts by ${d.toFixed(0)} mm at fence ${e.index!+1}`)}
 }
 console.log('the largest step from tick to tick, in mm: '+Object.entries(worst).map(([n,d])=>n+' '+d.toFixed(1)).join(', '));assert(waters)
}
// ---- Down over the hind feet --------------------------------------------------------
// The croup was held up out of a big jump for a fifth of a second and then let go: it fell by 13 mm more than the tick before. Millimetres
// that it may fall faster from one tick to the next in the first stride. Up it may go harder, for there the hind feet touch.
// On the plan of before as well: in arena 9 he goes down to 1.35 m, then as now.
{
 const run=ridden({rider:'good',seed:2,site:14,tall:160,most:5000,before:true}),bodies=await skeleton(run),lands=run.rec.events.filter(e=>e.type===Happens.Landing&&e.tick<4900);let worst=0,low=9
 for(const e of lands){
  const rows:number[]=[];for(let i=-60;i<50;i++){const y=bodies.at(e.tick+i,i/120).croup.y;if(i>=4)rows.push(y)}
  for(let q=2;q<rows.length;q++)worst=Math.max(worst,-1000*(rows[q]-2*rows[q-1]+rows[q-2]));low=Math.min(low,...rows)
 }
 console.log(`behind ${lands.length} fences the croup falls faster by ${worst.toFixed(1)} mm a tick at most, down to ${low.toFixed(2)} m`);assert(lands.length>4);assert(worst<7,'the croup is let go');assert(low>1.38,'he sits down behind the fence')
}
// ---- Down in the middle of a fence --------------------------------------------------
// Who comes down inside an oxer has cleared nothing, and the core names no fence then. The croup went up by 18 cm in the last four ticks.
{
 const run=ridden({rider:'near',seed:1,site:5,tall:150,most:1500}),bodies=await skeleton(run),e=run.rec.events.find(e=>e.type===Happens.Landing)!,rows:number[]=[]
 for(let i=-60;i<12;i++){bodies.at(e.tick+i);const s=run.s;s[46]=0;bodies.actor.pose(s,s[0]/120,0,run.sinceTouchdown(run.s),false,run.prepared,run.leanAt(),run.lookAt(),run.rec.version,run.shoesAt());if(i>=-20)rows.push(bodies.read(0,s).croup.y)}
 const worst=1000*Math.max(...rows.slice(2).map((y,q)=>Math.abs(y-2*rows[q+1]+rows[q])));console.log(`and in the middle of a fence, where none is named, by ${worst.toFixed(1)} mm`);assert(worst<14,'the croup flies up before he lands in a fence')
}
// ---- Low fences ---------------------------------------------------------------------
// The first ones that a new player jumps take .7 s and not .85, and what was told in shares of the flight went too fast there: a tenth of
// a second before the landing the croup was thrown up by 20 cm, as high as over 1.50 m, and the head fell. Centimetres that the croup may still
// come up over the last quarter of a second in the air, and millimetres from tick to tick as above.
{
 const run=ridden({rider:'beginner',seed:1,site:5,tall:90,most:3700}),bodies=await skeleton(run),lands=run.rec.events.filter(e=>e.type===Happens.Landing&&e.tick<3650);let thrown=0,worst=0,low=0
 for(const e of lands){
  const rows:Joints[]=[];for(let i=-90;i<14;i++){const j=bodies.at(e.tick+i,i/120);if(i>=-30)rows.push(j)}
  if(run.s[43]>.75)continue;low++
  thrown=Math.max(thrown,100*(Math.max(...rows.map(r=>r.croup.y))-rows[0].croup.y));for(const n of ['croup','withers','seat','poll'] as const)for(let q=2;q<rows.length;q++)worst=Math.max(worst,1000*Math.abs(rows[q][n].y-2*rows[q-1][n].y+rows[q-2][n].y))
 }
 console.log(`over ${low} fences of 90 cm the croup comes up by ${thrown.toFixed(0)} cm before the landing, the largest step ${worst.toFixed(1)} mm`);assert(low>4);assert(thrown<12,'the croup is thrown up');assert(worst<10,'he jerks before the landing')
}
