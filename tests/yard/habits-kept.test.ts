// From the ring into the stable and back: his rounds make a habit, the yard shows it, a week of the right work takes
// some of it away, and what the trainer's ride has mended is not mended a second time.
import assert from 'node:assert/strict'
import {homeRide} from '../../content/exercises'
import {workOf,type Seven} from '../../content/yard/work'
import {atHome} from '../../tools/career/play'
import * as K from '../../web/career'
import {blank} from '../../web/career/facts'
import {checkedHand,learn,plain,type Felt,type Hand} from '../../web/career/hand/habit'
import {trained,type Drill} from '../../web/career/training'
import {checked,fresh} from '../../web/vault'
import {afterWeek} from '../../web/yard/calendar'
import {habitsOf,kept,mendedStore,shownOf,sideOf} from '../../web/yard/habits'
import {habitsIn,seedOf} from '../../web/yard/habits-kept'
import {hooks} from '../../web/yard/hooks'
import {moment} from '../../web/yard/life'
import {moodOf} from '../../web/yard/pages/stalls'
import {keep,lifeOf} from '../../web/yard/record'
import {lastDays,write7} from '../../web/yard/training'

const days=(...k:string[])=>k.map(workOf) as Seven,poles=days('field','poles','hack','poles','field','poles','field'),hacks=days('field','hack','flat','hack','field','hack','field'),boxed=days('box','box','box','box','box','box','box')
const cent=(x:number)=>Math.round(x*100)/100,copy=<T>(x:T):T=>JSON.parse(JSON.stringify(x))
// One horse of a career with this in its hand and this on the board, before the week begins.
function home(hand?:Partial<Hand>,plan:Seven=poles){
 const c=K.found({name:'Robin Sample',team:'BEL',rider:0,look:0,horse:'Paperboat',hard:1,seed:5}),y=c.state!,h=y.horses[0],at=moment(c.season,y.week);delete y.visit
 const [l,near]=write7(lifeOf(y,h,at),plan);h.plan=near;keep(y,h,l,at);if(hand)h.hand={...plain(),n:12,...hand}
 return {c,y,h,at,week(away:number[]=[]){afterWeek(y,c.season,away);return h.hand}}
}
// --- Learned and seen ----------------------------------------------------------------------------
{
 const {c,y,h,at}=home();kept.of=n=>habitsIn(c,n)
 assert.equal(habitsOf(h.id),undefined,'No round has said anything yet');assert.equal(habitsOf(h.id+77),undefined);assert.equal(habitsIn(undefined,h.id),undefined)
 h.hand=plain();assert.equal(shownOf(habitsOf(h.id)),undefined)
 // The same rider, round after round: too quick, too much in the hand, and only the inside rein.
 const felt:Felt={pace:.9,hand:-.9,turn:-.8},stirs:number[]=[],seed=moodOf(lifeOf(y,h,at),at).seed;h.hand=undefined
 for(let i=0;i<10;i++){h.hand=learn(h.hand,felt,h.age);const s=shownOf(habitsOf(h.id))!;stirs.push(s.stirs);assert.equal(Math.sign(s.falls),sideOf(seed),'Always over the same shoulder');assert.ok(s.heavy>0&&!s.light&&!s.deaf)}
 assert.ok(stirs.every((v,i)=>!i||v>stirs[i-1])&&stirs[0]<.1&&stirs[9]>.5,`${stirs}`);assert.equal(seedOf(lifeOf(y,h,at)),seed)
 // It is in the file of the career, and the yard sees the same thing after loading.
 const was=habitsOf(h.id),again=checked(copy({...fresh(),career:c})).career;assert.deepEqual(habitsIn(again,h.id),was);delete kept.of
}
// --- A week at home ------------------------------------------------------------------------------
{
 const right=home({pace:.6,turn:.4}),out=right.week()!;assert.deepEqual(lastDays(right.h.record!.life as never).slice(-7),poles,'He did what was on the board')
 assert.ok(out.pace<=.6-.12&&out.pace>.3,`Poles take the hurry out of him: ${out.pace}`);assert.equal(out.turn,.4,'What is good stays');assert.equal(out.n,12)
 const wrong=home({pace:.6},boxed).week()!;assert.equal(wrong.pace,.6,'A week in the box does nothing for him')
 const other=home({hand:-.6},poles).week()!;assert.equal(other.hand,cent(mendedStore({...plain(),hand:-.6},poles).hand));assert.ok(other.hand< -.5,'Poles are not for one who leans');assert.ok(home({hand:-.6},hacks).week()!.hand>=-.48,'And a long rein is')
 assert.equal(home({pace:.6}).week([1])!.pace,.6,'At a show nobody mends anything')
 // Nobody comes out on the other side, and Career still takes what is written.
 const came=[.05,-.31,.2,-.4];let q=home({pace:.05,leg:-.013,hand:-.02,turn:-.337,came});for(let i=0;i<4;i++){const v=q.week()!;assert.ok(checkedHand(v));assert.deepEqual(v.came,came);for(const k of ['pace','leg','hand','turn'] as const){assert.equal(v[k],Math.round(v[k]*100)/100);assert.ok(!Object.is(v[k],-0));assert.ok(k==='pace'?v[k]>=0:v[k]<=0)}q.y.week++}
 assert.equal(q.h.hand!.pace,0);assert.deepEqual(K.checkedState(copy(q.y)).horses[0].hand,q.h.hand)
}
// --- The trainer's ride in the same week -----------------------------------------------------------
{
 const ride=(o:ReturnType<typeof home>,k:Drill,well:boolean)=>trained(o.c,blank(),o.h.id,`${k}-${o.at}-${o.h.id}`,atHome(homeRide(k,Math.min(150,Math.max(100,Math.round(o.h.grade/5)*5))),()=>well))!
 const o=home({pace:.8,hand:-.6});assert.ok(ride(o,'calm',true).done);assert.equal(o.h.hand!.pace,.5);const only=mendedStore({...plain(),pace:.8,hand:-.6},poles),v=o.week()!
 assert.equal(v.pace,.5,'The ride has mended it, and the week does not do it again');assert.equal(v.hand,cent(only.hand),'What the ride left alone, the week still mends')
 // The week after that it is the week alone, and not the ride of long ago.
 o.y.week++;assert.ok(o.week()!.pace<=.5-.12)
 // A ride that did not come off has mended nothing, so the week does.
 const bad=home({pace:.8});assert.equal(ride(bad,'calm',false).done,false);assert.equal(bad.h.hand!.pace,.8);assert.ok(bad.week()!.pace<=.8-.12)
}
// --- Without a hand everything is as before ---------------------------------------------------------
{
 const none=home(),some=home({pace:.6});none.week();some.week();assert.ok(!('hand' in none.h));delete some.h.hand;const all=(c:K.Career)=>JSON.stringify(c).replace(/"started":\d+/,'') // The clock on the wall when it was founded.
 assert.ok(all(none.c)===all(some.c),'The habit touches nothing but itself')
 // And through the career itself, as the game does it.
 const o=home({pace:.6});hooks.week=(y,season,away)=>afterWeek(y as K.State,season,away);K.endWeek(o.c);delete hooks.week;assert.ok(o.h.hand!.pace<=.6-.12);checked(copy({...fresh(),career:o.c}))
}
console.log('Habits kept: learned in the ring, seen in the yard, mended once')
