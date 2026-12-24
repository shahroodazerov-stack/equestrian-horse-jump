// The last round at night, without a screen. A grown horse that lies has its
// bones where bones can be: none of them longer or shorter, none under the
// straw, no leg inside another, and on the way up nothing jumps. And what one
// finds in the box follows from the horse and not from a throw of the dice.
import assert from 'node:assert/strict'
import * as T from 'three'
import {landmarks} from '../../web/anatomy'
import {down,lay,lie,square} from '../../web/yard/barn/lying'
import {carriage} from '../../web/yard/loose'
import {rising} from '../../web/yard/barn/rest'
import {finds,trusts,visited,went} from '../../web/yard/lastround'
import {marksOf} from '../../web/yard/years'
import {lifeOf} from '../../web/yard/record'
import {moment,sound,tempers,type Life} from '../../web/yard/life'
import {sentence} from '../../content/yard/diary'
import {roundHint,roundName,roundWords} from '../../content/yard/lastround'

// --- The body
const own=[0,1,2,3].map(i=>{const p=landmarks(i);return [0,1,2,3].map(j=>p[j].distanceTo(p[j+1]))})
const bones=(p:ReturnType<typeof lie>,at:string)=>p.points.forEach((q,i)=>own[i].forEach((l,j)=>assert.ok(Math.abs(q[j].distanceTo(q[j+1])-l)<2e-3,`${at}: bone ${j} of leg ${i} has another length`)))
const rests=lie(down);bones(rests,'Lying');rests.points.forEach((q,i)=>q.forEach((v,j)=>assert.ok(v.y>.03,`Joint ${j} of leg ${i} lies ${v.y.toFixed(3)} m high`)))
// How near two pieces of leg come to each other. A cannon is 6 cm thick.
const near=(a:T.Vector3,b:T.Vector3,c:T.Vector3,d:T.Vector3)=>{let m=9;for(let i=0;i<=10;i++)for(let j=0;j<=10;j++)m=Math.min(m,a.clone().lerp(b,i/10).distanceTo(c.clone().lerp(d,j/10)));return m}
let least=9;for(let a=0;a<4;a++)for(let b=a+1;b<4;b++)for(let i=1;i<4;i++)for(let j=1;j<4;j++)least=Math.min(least,near(rests.points[a][i],rests.points[a][i+1],rests.points[b][j],rests.points[b][j+1]))
assert.ok(least>.09,'Two legs lie in each other: '+least)
// The knees are in front of the chest and the hind feet beside the belly.
for(const i of [1,3]){const [H,A,B,C]=rests.points[i];assert.ok(B.x>H.x+.05&&A.x<H.x&&C.x<A.x+.12&&B.y<.16,'The foreleg is not folded')}
assert.ok(rests.points[2][3].z>.4&&rests.points[2][3].x>-.5,'The upper hind foot comes out from under the belly');assert.ok(lay.roll<0)
// Getting up: in front first, and nothing jumps. A toe may press into the straw, which is six centimetres deep.
let was:ReturnType<typeof lie>|undefined,fast=0,where='',front=0,rear=0;const dt=1/60
for(let t=-.1;t<3;t+=dt){
 const r=rising(t),p=lie(r);bones(p,t.toFixed(2)+' s')
 if(r.front>.4&&!front)front=t;if(r.rear>.4&&!rear)rear=t
 p.points.forEach((q,i)=>q.forEach((v,j)=>{assert.ok(Number.isFinite(v.x+v.y+v.z)&&v.y>-.012,`Joint ${j} of leg ${i} at ${v.y} after ${t}`);if(was){const s=v.distanceTo(was.points[i][j])/dt;if(s>fast){fast=s;where=`${t.toFixed(2)} s, leg ${i}, joint ${j}`}}}));was=p
}
assert.ok(front&&rear>front+.4,'A horse gets up in front first');assert.ok(fast<6.5,'A joint jumps: '+fast.toFixed(1)+' m/s at '+where)
const up=lie(rising(4)),stands=carriage(4,{seed:3,lively:.4},square(new T.Vector3(),0));for(let i=0;i<4;i++)assert.ok(up.points[i][3].distanceTo(stands.points[i][3])<.03,'It does not stand as a horse stands, leg '+i)

// --- What one finds
const at=moment(2,30),life=(trust:number,more:Partial<Life>={}):Life=>({...structuredClone(lifeOf({seed:9},{id:4,name:'Paperboat',look:1,sex:0,age:8,grade:130,scope:140,rides:0,clear:0,fit:70} as never,at)),trust,sour:10,signs:[],...more})
const well=(l:Life)=>{l.body.legs=90;delete l.body.hurt;return l}
assert.equal(finds(well(life(30)),at),'watches');assert.equal(finds(well(life(60)),at),'dozes');assert.equal(finds(well(life(80)),at),'lies','The first night on which it may, it lies')
assert.equal(finds(well(life(80,{sour:50})),at),'dozes','A sour horse stays on its feet');assert.equal(finds(well(life(80,{signs:[['heat',at,1]]})),at),'dozes','So does one with a warm leg');assert.equal(finds(well(life(95,{sour:70})),at),'watches')
const often=(trust:number)=>{let n=0;for(let w=0;w<200;w++){const l=well(life(trust));l.diary=[[at-40,'lay']];if(finds(l,at+w)==='lies')n++}return n/200},some=often(76),many=often(90);assert.ok(some>.25&&some<.7&&many>some,'Not every night, and more often with more trust: '+some+' '+many)
// Flat on its side is rare, never the first time, and only with a calm horse that trusts you.
const flat=(trust:number,calm:number)=>{let n=0;for(let w=0;w<400;w++){const l=well(life(trust));l.nature[tempers.indexOf('calm')]=calm;l.drift[tempers.indexOf('calm')]=0;l.diary=[[at-40,'lay']];if(finds(l,at+w)==='sleeps')n++}return n/400}
const deep=flat(92,70);assert.ok(deep>.03&&deep<.16,'A few nights in a year: '+deep);assert.equal(flat(92,30),0);assert.equal(flat(85,70),0)
// --- What stays
const before=well(life(80)),v={found:'lies' as const,near:1,hand:true,up:false,seconds:30},o=visited(before,at,v)!
assert.ok(o.by>0&&o.by<1.5&&sound(o.life)&&went(o.life,at)&&!went(o.life,at+1));assert.equal(visited(o.life,at,v),undefined,'Once a week');assert.equal(before.did?.[1]??0,before.did?.[1]??0)
assert.equal(sentence(o.life.diary.at(-1)!),'Lay down and stayed.');const again=visited(o.life,at+1,v)!;assert.equal(again.life.diary.filter(e=>e[1]==='lay').length,1,'Only the first time is kept for good');assert.equal(sentence(again.life.diary.at(-1)!),'Lay down and stayed.')
assert.ok(marksOf({...o.life,born:at-300},at+5,'Paperboat').some(m=>m.line==='Lay down and stayed.'),'The years have a mark')
const slept=visited(before,at,{found:'sleeps',near:0,hand:false,up:false,seconds:20})!;assert.equal(sentence(slept.life.diary.at(-1)!),'Fast asleep on its side.');assert.ok(slept.by>0&&sound(slept.life))
const scared=visited(before,at,{...v,up:true})!;assert.equal(scared.by,0,'Nothing is lost');assert.equal(scared.life.trust,before.trust);assert.ok(!scared.life.diary.some(e=>e[1]==='lay'))
assert.equal(visited(before,at,{...v,seconds:1}),undefined,'A look through the door does not count')
let l=well(life(60));for(let w=0;w<60;w++)l=visited(l,at+w,{found:'dozes',near:1,hand:false,up:false,seconds:20})?.life??l;assert.ok(l.trust<=trusts.top,'Nights alone do not make a friend for life')
for(const f of Object.values(roundHint))assert.ok(f().split(' ').length<=8);assert.ok(roundName()&&roundWords.trust(81,.6).includes('0.6'))
console.log(`Last round: legs ${(least*100).toFixed(0)} cm apart, up in front after ${front.toFixed(2)} s and behind after ${rear.toFixed(2)} s, fastest joint ${fast.toFixed(1)} m/s; it lies on ${(some*100).toFixed(0)} % of the nights at trust 76 and on ${(many*100).toFixed(0)} % at 90`)
