// What his riders have made of him is seen in the yard, small at .3 and plain at .8, and the right work takes it away.
import assert from 'node:assert/strict'
import * as T from 'three'
import {boards,kinds,workOf} from '../../content/yard/work'
import {carriage} from '../../web/yard/loose'
import {greeting,type Box} from '../../web/yard/barn/door'
import type {Manner} from '../../web/yard/hands'
import {atDoor,atLiberty,ends,fromStore,habitsOf,kept,led,mended,mendedStore,mends,mendsWeek,muscle,onRope,plain,showsHabits,sideOf,shownOf,spoils,type Habits} from '../../web/yard/habits'

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),near=(a:number,b:number,e=1e-9)=>Math.abs(a-b)<=e
// --- Without a number nothing changes, and there is none until Career gives one.
assert.equal(shownOf(undefined),undefined);assert.equal(shownOf(plain),undefined);assert.equal(habitsOf(3),undefined);assert.equal(habitsOf(undefined),undefined)
kept.of=h=>h===3?{...plain,pace:.8}:undefined;assert.equal(habitsOf(3)!.pace,.8);assert.equal(habitsOf(4),undefined);delete kept.of
{const w={level:.1,near:.4};assert.equal(atDoor(w,undefined,{t:1,seed:1,you:V()}),w);assert.equal(led(w,undefined,{t:1,seed:1,going:1,you:V()}),w)
 assert.deepEqual(onRope(undefined),{pace:1,ahead:0,pull:0,slack:0,slow:0});assert.equal(atLiberty(undefined).nerve,1)}
// --- Small at .3, plain at .8, each end by itself, and never more than all of it.
const all:[Partial<Habits>,keyof ReturnType<typeof showsHabits>,number][]=[[{pace:1},'stirs',1],[{pace:-1},'waits',1],[{leg:1},'starts',1],[{leg:-1},'deaf',1],[{hand:1},'heavy',1],[{hand:-1},'light',1],[{turn:1},'falls',1],[{turn:-1},'falls',-1]]
for(const [h,k,to] of all){
 const [key,v]=Object.entries(h)[0] as [keyof Habits,number],at=(x:number)=>showsHabits({[key]:v*x})
 assert.ok(near(at(1)[k],to)&&near(at(5)[k],to),k);const s=Math.abs(at(.3)[k]),p=Math.abs(at(.8)[k]);assert.ok(s>.1&&s<.35&&p>.75&&p<1,`${k} ${s} ${p}`)
 for(const [other,x] of Object.entries(at(.8)))if(other!==k)assert.ok(x===0,`${k} also shows ${other}`)
}
// --- At the door. The same box as in the barn, without a screen.
const bearing=236*Math.PI/180,out=V(Math.cos(bearing),0,Math.sin(bearing)),root=new T.Group();root.position.set(.25,0,-.35);root.rotation.y=Math.atan2(out.x,out.z);root.updateMatrixWorld(true)
const b={out,heading:-bearing,at:(x:number,y:number,z:number)=>root.localToWorld(V(x,y,z))} as unknown as Box,you=b.at(-.95,1.64,2.42)
const m=(door:Manner['door'])=>({itch:'withers',tickle:'belly',door,lively:.5,greed:.6,pull:.5,ease:.5,seat:0,startles:[]}) as Manner
const pose=(h:Partial<Habits>,t:number,door:Manner['door']='comes')=>{const c=carriage(t,{seed:3,lively:.5},greeting(b,m(door),you,t,0,h,3)),p=(x:number,y:number,z:number)=>root.worldToLocal(V(x,y,z).applyMatrix4(c.face).applyMatrix4(c.root));return {c,poll:p(1.08,2.05,0),lips:p(1.405,1.455,0),parts:[p(1.405,1.455,0),p(1.30,1.42,0),p(1.10,1.62,0),p(1.08,2.05,0),p(1.22,1.70,0)]}}
const times=Array.from({length:60},(_,i)=>5+i*.31),span=(h:Partial<Habits>,of:(q:ReturnType<typeof pose>)=>number)=>{const v=times.map(t=>of(pose(h,t)));return [Math.min(...v),Math.max(...v),v.reduce((a,c)=>a+c,0)/v.length]}
// No head goes through the boards of the door, whatever he is and however he stands.
for(const h of [...all.flatMap(q=>[.15,.3,.5,.55,.8,1].map(x=>Object.fromEntries(Object.entries(q[0]).map(([k,v])=>[k,v*x])))),{pace:.8,hand:.8},{leg:-.8,hand:.8},{pace:1,turn:1},{leg:-1,turn:-1},{pace:.6,leg:.6,hand:.6,turn:.6}])for(const door of ['comes','looks'] as const)for(const t of times)for(const p of pose(h,t,door).parts)assert.ok(p.y>1.215||Math.abs(p.z)>.04,`${JSON.stringify(h)} ${door} at ${t.toFixed(1)}: ${p.toArray().map(v=>v.toFixed(2))}`)
const lipsX=(q:ReturnType<typeof pose>)=>q.lips.x,lipsY=(q:ReturnType<typeof pose>)=>q.lips.y,pollY=(q:ReturnType<typeof pose>)=>q.poll.y,wide=(v:number[])=>v[1]-v[0]
// Who rushes goes from side to side, a little at .3 and an arm's length at .8.
{const none=wide(span({},lipsX)),some=wide(span({pace:.3},lipsX)),plain_=wide(span({pace:.8},lipsX));assert.ok(none<.16&&some>none+.04&&some<.35&&plain_>.40&&plain_<.95,`${none} ${some} ${plain_}`)}
// Who is numb does not look up, who is heavy hangs, who is light carries himself.
// The numb one stands behind the door and looks elsewhere, and one sees a whole head and not only ears.
{const inside=(q:ReturnType<typeof pose>)=>Math.max(...q.parts.map(p=>p.z)),low=(q:ReturnType<typeof pose>)=>Math.min(...q.parts.map(p=>p.y)),x=(q:ReturnType<typeof pose>)=>Math.max(...q.parts.map(p=>Math.abs(p.x)));assert.ok(span({leg:-.8},inside)[1]<-.05,'He does not come over the door');assert.ok(span({leg:-.8},low)[0]>1.24,`His lips are above the door ${span({leg:-.8},low)}`);assert.ok(span({leg:-.8},x)[1]<.62,`He is seen in the open half ${span({leg:-.8},x)}`)}
assert.ok(span({hand:.8},lipsY)[2]<span({},lipsY)[2]-.12);assert.ok(span({hand:-.8},pollY)[2]>=span({},pollY)[2])
// Who falls to one side has his head over that corner, always, and it is the same corner whoever sees him.
{const l=span({turn:-.8},lipsX),r=span({turn:.8},lipsX),n=span({},lipsX);assert.ok(l[0]>n[2]+.08&&r[1]<n[2]-.08,`${l} ${n} ${r}`);const l3=span({turn:-.3},lipsX)[2];assert.ok(l3>n[2]&&l3<l[2])}
// The feet of the one who weaves: never both fore feet in the air, and what he stands on does not slide.
for(const t of times){const f=pose({pace:1},t).c.soles.map(q=>new T.Vector3().setFromMatrixPosition(q).y);assert.ok(Math.min(f[1],f[3])<.03,'He stands on one of them')}
// A hand at the flank of a sharp one: he goes away from it, on either side, and is back within a second.
{const w=greeting(b,m('comes'),you,8),at=(side:number,f:number)=>atDoor(w,shownOf({leg:.8}),{t:8,seed:3,you,flinched:f,side}).give?.[0]??0
 assert.ok(at(-1,.15)>.04&&at(1,.15)<-.04&&Math.abs(at(1,1.2))<.002);assert.equal(atDoor(w,shownOf({leg:.8}),{t:8,seed:3,you}).hark![1],undefined)}
// A numb one has to be woken, and comes then.
{const w=greeting(b,m('comes'),you,8),z=(rouse:number)=>b.at(0,0,0).distanceTo(atDoor(w,shownOf({leg:-.9}),{t:8,seed:3,you,rouse}).place!);assert.ok(z(0)>z(1)+.4)}
// --- On the rope.
assert.ok(onRope(shownOf({pace:.8})).ahead>.25&&onRope(shownOf({pace:-.8})).ahead<-.2&&onRope(shownOf({hand:.8})).pull>.7&&onRope(shownOf({leg:-.8})).slow>.4&&onRope(shownOf({pace:.3})).ahead<.15)
// --- One neck is thicker than the other, by a finger and not by a hand, and left is the mirror of right.
for(const [x,y] of [[.75,1.5],[.42,1.32],[.60,1.40],[-.52,1.27]]){const a=muscle(x,y,.2,1),c=muscle(x,y,-.2,1);assert.ok(a>.003&&a<.045&&c>0&&c<a,'One side stands out, the other is hollow');assert.ok(near(a,-muscle(x,y,-.2,-1)))}
assert.ok(muscle(1.2,1.7,.1,1)<1e-6&&Math.abs(muscle(.7,.3,.15,1))<1e-6&&muscle(.7,1.5,.2,0)===0)
// --- What mends it.
for(const k of kinds)for(let d=0;d<7;d++)for(const [e,v] of Object.entries(mends(k.key,d+1)))assert.ok(v>0&&v>(mends(k.key,d)[e as never]??0),'Another day is worth something, and less than the one before')
assert.deepEqual(mends('box',7),{});assert.deepEqual(mends(workOf('poles'),2),mends('poles',2));assert.deepEqual(mends('nothing',3),{})
const best=(d:string[])=>d.map(k=>mends(k,3));{const [p,f,h,l,w]=best(['poles','flat','hack','lunge','field']);assert.ok(p.rushes&&f.numb&&h.leans&&l.falls&&w.sharp)}
// Every week on the board that is there to build gives back at least what one show can spoil, over all the habits he has, and
// for each end alone there is a week that does it with a day in the field in it and two hard days at the most.
for(const q of boards.filter(q=>q.for==='build'))assert.ok(Object.values(mendsWeek(q.days)).reduce((x,y)=>x+y,0)>=spoils,`${q.key} ${JSON.stringify(mendsWeek(q.days))}`)
const good=(days:number[])=>days.includes(workOf('field'))&&!days.includes(workOf('box'))&&days.filter(k=>kinds[k].limb>=1.5).length<=2,able=new Set<string>()
// No plan mends all four at once. All 11440 weeks of seven days out of ten kinds of work.
{let n=0,most=0,three=0
 const go=(from:number,days:number[])=>{if(days.length===7){n++;const s=mendsWeek(days);if(good(days))for(const e of ends)if(s[e]>=spoils)able.add(e);const four=[Math.max(s.rushes,s.waits),Math.max(s.numb,s.sharp),s.leans,s.falls];most=Math.max(most,Math.min(...four));three+=Number(four.filter(v=>v>=spoils).length>=3);return}for(let k=from;k<kinds.length;k++)go(k,[...days,k])}
 go(0,[]);assert.equal(n,11440);assert.ok(most<spoils,`A week mends all four by ${most}`);assert.deepEqual([...able].sort(),[...ends].sort(),'Each end can be mended in a good week');assert.ok(three<n*.02,`Three at once in ${three} weeks`)}
// And he does not come out on the other side of it.
{const h={pace:.05,leg:-.5,hand:-.6,turn:-.3},q=mended(h,[4,4,2,2,2,7,0]);assert.equal(q.pace,0);assert.ok(q.leg>h.leg&&q.leg<0&&q.turn>h.turn&&q.turn<0);assert.equal(q.hand,h.hand,'Light in the hand is no fault')}
// --- The numbers as Career keeps them. Leaning is below nought there, straight is above it, and the side comes from the seed.
{const h=fromStore({pace:.4,leg:-.6,hand:-.8,turn:-.5},3);assert.deepEqual([h.pace,h.leg,h.hand,Math.abs(h.turn)],[.4,-.6,.8,.5]);assert.equal(fromStore({turn:.9},3).turn,0);assert.equal(fromStore({leg:.8},3).leg,.4);assert.equal(shownOf(fromStore({},3)),undefined)
 const sides=Array.from({length:60},(_,i)=>sideOf(i));assert.ok(sides.filter(x=>x>0).length>15&&sides.filter(x=>x<0).length>15,'Some fall to the left and some to the right');assert.equal(sideOf(9),sideOf(9))
 const k={pace:-.3,leg:.5,hand:-.6,turn:-.4},week=[4,4,2,2,2,7,0],q=mendedStore(k,week),own=mended({pace:-.3,leg:0,hand:.6,turn:.4},week);assert.ok(near(q.pace,own.pace)&&near(q.hand,-own.hand)&&near(q.turn,-own.turn)&&q.leg===.5);assert.equal(mendedStore({...k,turn:.7},week).turn,.7)}
console.log('Habits: seen at the door, on the rope and loose, and mended by work')
