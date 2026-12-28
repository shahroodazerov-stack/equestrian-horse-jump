// What the stand lives through in one round of a Grand Prix: it greets the pair, grows quiet as
// the round stays clear, takes the last rail harder than the third, looks up at the time, stands
// longer than it would at a schooling round, and claps as one on the lap of honour. All of it
// from the state of the ride at one tick, and nobody jumps from one bearing to another.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {coursesAt,stops,visit} from '../../content/circuit'
import {schooling} from '../../content/courses'
import {Happens as H,stateSize} from '../../content/ride-events'
import {actor,bearing,natures,toBoard} from '../../web/people/crowd-acting'
import {feel,greets,prizes,stakeOf,told,type Scene,type Told} from '../../web/people/crowd-mood'
import {unpack} from '../../web/people/crowd-pack'
import {crush,invite} from '../../web/people/crowd-parties'
import {attendance} from '../../web/season'
import {reservation} from '../../web/seating'
import {rand} from '../../web/mesh'
import type {RideEvent} from '../../web/sim'
import type {Person} from '../../web/crowd'

const site=stops.findIndex(s=>s.scene==='glass'),course=visit(coursesAt(site)[0],site,0,true),small=visit(schooling,1,0,false)
const people:Person[]=[],r=rand(9)
for(let b=0;b<7;b++)for(const {row,col} of reservation(14,15,196,b+3))people.push({x:49.1+row*.84,y:1.59+row*.386,z:(b-3)*10.5-4.6+col*.614,yaw:-Math.PI/2+(r()-.5)*.3,size:1,phase:r()*6.283,shade:1})
const list=invite(people,course);crush(list)
const raw=readFileSync('public/crowd/near.bin'),{poses}=await unpack(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length) as ArrayBuffer)
const all=natures(list),act=actor(poses),o=bearing(),last=course.g.length-1,mood=feel(course)
const event=(type:number,tick:number,index=-1,value=1):RideEvent=>({type,tick,index,value,limb:-1,plane:-1,u:0,v:0})
// The pair canters towards fence `next`, so many metres away, and has cleared the one before.
const state=(now:number,next:number,metres=40)=>{const s=new Float32Array(stateSize),g=course.g[Math.min(next,last)];s[19]=-1;s[24]=next;s[4]=6;s[0]=now*120;s[1]=g.p[0]-g.d[0]*metres;s[2]=g.p[1]-g.d[1]*metres;return s}
type Look={claps:number,up:number,hands:number,cheer:number,dismay:number,w:Map<string,number>}
const see=(s:Float32Array,over=Infinity,ride?:Told,m=mood.read(s,over,ride)):Look[]=>all.map(n=>{
 act(n,s[0]/120,m,1,o);const w=new Map<string,number>();for(let i=0;i<o.count;i++)w.set(poses[o.pose[i]],(w.get(poses[o.pose[i]])??0)+o.weight[i])
 const of=(...names:string[])=>names.reduce((a,k)=>a+(w.get(k)??0),0)
 return {claps:of('clapA','clapB','sclapA','sclapB'),up:of('stand','sclapA','sclapB','raise_','pump','one','shout','highA','highB','hug','sphone'),hands:of('clasp','mouth','knees','smouth','sfold'),cheer:o.cheer,dismay:o.dismay,w}
}),share=(l:Look[],f:(q:Look)=>boolean)=>+(l.filter(f).length/l.length).toFixed(3)
const during=(scene:Scene|undefined,f:()=>void)=>{const was=told.scene;told.scene=()=>scene;try{f()}finally{told.scene=was}}
// The greeting. It is there when the round begins and gone before the first fence.
{
 const arrives=(age:number)=>{let v=0;during({what:'arrives',age},()=>{v=share(see(state(4+age,1)),q=>q.claps>.5)});return v}
 const row=[0,1,2,3,6].map(arrives),first=share(see(state(.05,1)),q=>q.claps>.5),later=share(see(state(greets+.1,1)),q=>q.claps>.01);console.log('Riding in:',row.join(' '),'then',first,'and',later)
 assert(row[0]===0&&row[4]>.2&&row[4]<.4&&row.every((v,i)=>!i||v>=row[i-1]));assert(Math.abs(first-row[4])<.03,'The applause breaks off when the round begins');assert(later===0,'They clap while he rides to the first fence')
 // In front of the jury the horse stands and the rider salutes. Nobody claps into that.
 during({what:'arrives',age:7},()=>{const s=state(11,1);s[4]=0;const m=mood.read(s);assert(m.claps===0&&m.hush>.6);assert(share(see(s),q=>q.claps>.02)===0,'They clap while he salutes')})
 const home=feel({...small,home:true});assert.equal(home.read(state(.05,1)).claps,0,'Applause at home')
}
// Whoever claps is glad: some laugh, most smile, couples look at each other, and a few hold up a telephone. After a
// fall they clap as well, and nobody laughs. Before a fence some lips part.
{
 const rows=[2,3.1,4.2,5.3,6.4].map(age=>{let l:{n:typeof all[number],cheer:number,look:number,yaw:number,claps:number,phone:number}[]=[];during({what:'arrives',age},()=>{const s=state(4+age,1),m=mood.read(s);l=all.map(n=>{act(n,s[0]/120,m,1,o);let claps=0,phone=0;for(let i=0;i<o.count;i++){const k=poses[o.pose[i]];if(/clap/.test(k))claps+=o.weight[i];if(/^s?phone$/.test(k))phone+=o.weight[i]}return {n,cheer:o.cheer,look:o.look,yaw:o.yaw,claps,phone}})});return l})
 const of=(f:(q:typeof rows[number][number])=>boolean,among=(q:typeof rows[number][number])=>q.claps>.8)=>rows.reduce((a,l)=>{const c=l.filter(among);return a+c.filter(f).length/c.length},0)/rows.length
 const laughs=of(q=>q.cheer>.62),smiles=of(q=>q.cheer>.32),aside=of(q=>q.look>.6&&q.yaw*q.n.side>.5),films=of(q=>q.phone>.7,()=>true)
 console.log('Applause: laugh',laughs.toFixed(2),'smile',smiles.toFixed(2),'look at each other',aside.toFixed(2),'film',films.toFixed(2))
 assert(laughs>.25&&laughs<.5&&smiles>.75,'They clap with the face of a passport');assert(aside>.03&&aside<.3);assert(films>.02&&films<.12)
 // Of two who look at each other, both do, or it is a look at somebody's ear.
 const pairs=new Map<number,number[]>();rows[1].forEach((q,i)=>{if(q.n.side&&q.look>.6&&q.claps>.8){const l=pairs.get(q.n.pair);if(l)l.push(i);else pairs.set(q.n.pair,[i])}});assert([...pairs.values()].filter(l=>l.length===2).length>pairs.size*.3,'Everybody looks at somebody who looks away')
 const parted=(next:number,metres:number)=>{const s=state(60,next,metres),m=mood.read(s);return all.filter(n=>{act(n,60,m,1,o);return o.parted>.1}).length/all.length},far=parted(3,60),close=parted(3,7);console.log('Lips part far from a fence and in front of it:',far.toFixed(2),close.toFixed(2));assert(far<.02&&close>.2&&close<.6)
}
// Every clear fence makes it quieter and the hands more restless. A rail takes that away.
{
 const between=(next:number,rail=-1)=>{const s=state(60,next,60);if(rail>=0)s[64+rail]=30*120;return {m:mood.read(s,Infinity),l:see(s)}},row=[2,Math.round(last*.55),Math.round(last*.8),last].map(k=>between(k)),nerve=row.map(q=>+q.m.nerve.toFixed(2)),hands=row.map(q=>share(q.l,p=>p.hands>.5))
 console.log('Nerve:',nerve.join(' '),' hands:',hands.join(' '));assert(nerve[0]===0&&nerve[3]>.7&&nerve.every((v,i)=>!i||v>nerve[i-1]));assert(hands[3]>hands[0]+.12)
 assert(row[3].m.hush>row[0].m.hush+.2);const spoilt=between(last,3).m;assert(spoilt.nerve<row[3].m.nerve*.45);const s=state(60,last,60);s[64+3]=s[64+5]=30*120;assert.equal(mood.read(s).nerve,0)
 assert(feel(small).read(state(60,schooling.g.length-1,60)).nerve<.45,'A schooling round is no Grand Prix')
}
// A rail in the first third, the last one of a clear round, and the third one of a bad one.
{
 const falls=(fence:number,before:number[]=[])=>{const s=state(60,fence+1,5);s[64+fence]=59*120;before.forEach((f,i)=>s[64+f]=(20+i)*120);const l=see(s);return l.reduce((a,q)=>a+q.dismay,0)/l.length},end=falls(last-1),third=falls(last-1,[1,3]);console.log('A rail, the first and the third:',end.toFixed(2),third.toFixed(2))
 const power=(fence:number,before:number[]=[])=>{const s=state(60,fence+1,5);s[64+fence]=59*120;before.forEach((f,i)=>s[64+f]=(20+i)*120);return mood.read(s).groan.power};assert(power(last-1)>power(2)+.15&&power(last-1,[1,3])<.6&&power(2)>=.85);assert(third<end*.7)
}
// The end of a clear round: who stands and for how long, and who looks at the board.
{
 const after=(t:number,m=mood,events:RideEvent[]=[])=>{const s=state(100+t,last);if(m!==mood)s[24]=small.g.length-1;return see(s,t,undefined,m.read(s,t,{events,version:26}))},grand=[1.5,4,7,9.5].map(t=>share(after(t),q=>q.up>.5)),school=[1.5,4,7,9.5].map(t=>share(after(t,feel(small)),q=>q.up>.5))
 console.log('On their feet:',grand.join(' '),' at a schooling round:',school.join(' '));assert(grand[1]>.75&&grand[2]>.7&&school[2]<grand[2]-.25&&school[1]>.4)
 const finish=event(H.Finish,102*120),board=(t:number)=>{const s=state(100+t,last),m=mood.read(s,t,{events:[finish],version:26});return share(all.map(n=>toBoard(m,n.guest)).map(v=>({claps:v} as Look)),q=>q.claps>.5)},looks=[1,2.2,4,6.8].map(board);console.log('Eyes on the board:',looks.join(' '));assert(looks[0]===0&&looks[2]>.6&&looks[2]<.95&&looks[3]===0)
 const rails=(n:number)=>{const s=state(102.6,last);for(let i=0;i<n;i++)s[64+2+i]=30*120;return share(see(s,2.6),q=>q.claps>.4)},hands=[1,2,4].map(rails);console.log('Applause with rails down:',hands.join(' '));assert(hands[0]>hands[1]&&hands[1]>hands[2]&&hands[2]>.3)
}
// The prizes: from their seats, up for the salute, and as one on the lap.
{
 const at=(age:number)=>{let l:Look[]=[];during({what:'prizes',age},()=>{l=see(state(200+age,last))});return l},names=at(4),salute=at(prizes.salute+3.4)
 const one=(age:number)=>{const close=(l:Look[])=>l.map(q=>q.claps>.5?((q.w.get('clapB')??0)+(q.w.get('sclapB')??0))/q.claps:-1).filter(v=>v>=0),v=close(at(age)),mean=v.reduce((a,b)=>a+b,0)/v.length;return mean}
 console.log('Prizes:',share(names,q=>q.claps>.5),share(names,q=>q.up>.5),share(salute,q=>q.claps>.5),share(salute,q=>q.up>.5));assert(share(names,q=>q.up>.5)<.15&&share(salute,q=>q.up>.5)>.6&&share(salute,q=>q.claps>.5)>.85)
 // On the lap most hands are together at once and apart at once. Before it they never are.
 const swing=(from:number)=>{const v=Array.from({length:24},(_,i)=>one(from+i*prizes.beat/12));return Math.max(...v)-Math.min(...v)},lap=swing(prizes.lap+4),before=swing(4);console.log('As one:',lap.toFixed(2),'before:',before.toFixed(2));assert(lap>.6&&before<.2)
 // Whoever hears them sees the hands meet on the clap and part between two, whatever the clock of the picture says, and
 // before the first clap there is no beat yet.
 const near=(claps:number,age=17.3)=>{let l:Look[]=[];during({what:'prizes',age,lap:4.3,claps},()=>{l=see(state(200+age,last))});const v=l.filter(q=>q.claps>.5).map(q=>((q.w.get('clapB')??0)+(q.w.get('sclapB')??0))/q.claps);return v.reduce((a,b)=>a+b,0)/v.length}
 const meet=near(12),part=near(12.5),later=near(12,19.1),none=Math.abs(near(-3)-near(-2.5));console.log('On the clap:',meet.toFixed(2),'between:',part.toFixed(2));assert(meet>.8&&part<.35&&Math.abs(meet-later)<.05&&none<.05)
}
// Nobody jumps. A fortieth of a second moves no weight by much, from the last fence to the board and through the prizes.
{
 const step=(at:(t:number)=>Look[],from:number,to:number)=>{let worst=0,when=0,what='',was=at(from);for(let t=from;t<to;t+=1/40){const now=at(t);now.forEach((q,i)=>{for(const k of ['claps','stand','rise','watch','clasp','knees','mouth','raise_']){const v=(q:Look)=>k==='claps'?q.claps:q.w.get(k)??0,d=Math.abs(v(q)-v(was[i]));if(d>worst){worst=d;when=t;what=k+' of '+i+' '+all[i].act}}});was=now}return [+worst.toFixed(2),+when.toFixed(2),what] as const}
 const finish=event(H.Finish,102*120),ride=step(t=>{const s=state(100+t,last);return see(s,t,undefined,mood.read(s,t,{events:[finish],version:26}))},.05,11),crowned=step(age=>{let l:Look[]=[];during({what:'prizes',age},()=>{l=see(state(200+age,last))});return l},.05,24)
 const cleared=step(t=>{const s=state(60+t,last-1,55-4*t),events=[event(H.Cleared,60*120,last-2),event(H.Landing,60.4*120,last-2)];return see(s,Infinity,undefined,mood.read(s,Infinity,{events:events.filter(e=>e.tick<=s[0]),version:26}))},.45,5);console.log('Largest step:',ride,crowned,cleared);assert(ride[0]<.45&&crowned[0]<.45&&cleared[0]<.45)
}
// A fence that counts stays up and they answer it: more hands late in a clear round than early, none between the
// parts of a combination, none after a rail, and quiet again before the next fence.
{
 const efforts=course.g.flatMap((q,i)=>q.k&&!q.alt?[i]:[]),lone=efforts.filter(i=>!course.g[i].part),parts=efforts.filter(i=>course.g[i].part)
 const answer=(fence:number,t:number,{metres=40,rails=[] as number[],stops=0}={})=>{const s=state(60+t,fence+1,metres),events=[event(H.Cleared,60*120,fence),event(H.Landing,60.35*120,fence)];for(const f of rails)s[64+f]=30*120;s[28]=stops;const m=mood.read(s,Infinity,{events:events.filter(e=>e.tick<=s[0]),version:26});return {m,claps:share(see(s,Infinity,undefined,m),q=>q.claps>.5),smiles:share(see(s,Infinity,undefined,m),q=>q.cheer>.2),hands:share(see(s,Infinity,undefined,m),q=>q.hands>.5)}}
 const early=answer(lone[0],1.1),late=answer(lone.at(-2)!,1.1),before=answer(lone.at(-2)!,3.9,{metres:9}),spoilt=answer(lone.at(-2)!,1.1,{rails:[lone[1]]}),refused=answer(lone.at(-2)!,1.1,{stops:1})
 console.log('Hands after a fence, early and late:',early.claps,late.claps,' smiles:',early.smiles,late.smiles,' folded hands then and before the next:',late.hands,before.hands)
 assert(early.m.stir.power===0&&early.claps<.02);assert(late.claps>.12&&late.claps<.5&&late.smiles>.5,'Nobody answers a late fence of a clear round');assert(before.claps<.02&&before.hands>late.hands+.15,'They still clap in front of the next fence')
 assert(spoilt.claps<.12&&refused.claps<.12,'They clap for a round that is spoilt')
 const first=parts.filter(i=>course.g[i].num===course.g[parts[0]].num),end=answer(first.at(-1)!,1.1);assert.equal(answer(first[0],1.1).m.stir.power,0,'They clap between two parts');assert(end.claps>.1,'Nobody claps for the first combination')
 assert.equal(answer(efforts.at(-1)!,1.1).m.stir.power,0,'The last fence has its own cheer')
 // Whoever sits closest to a fence twenty metres from the first row springs to their feet. The other end of the stand does not, and before the next
 // fence all of them sit again. Early in the round nobody gets up.
 const beside=(fence:number,t:number)=>{
  const s=state(60+t,fence+1),events=[event(H.Cleared,60*120,fence),event(H.Landing,60.35*120,fence)],m=mood.read(s,Infinity,{events:events.filter(e=>e.tick<=s[0]),version:26});m.stir.x=30;m.stir.z=0
  const l=see(s,Infinity,undefined,m)
  const up=(from:number,to:number)=>{const some=l.filter((_,i)=>{const d=Math.hypot(list[i].x-30,list[i].z);return d>=from&&d<to});return +(some.filter(q=>(q.w.get('stand')??0)+q.up>.5).length/some.length).toFixed(3)};return [up(0,24),up(44,99)]
 }
 const [near_,far_]=beside(lone.at(-2)!,1.2),[again]=beside(lone.at(-2)!,3.95),[soon]=beside(lone[0],1.2);console.log('On their feet beside a late fence:',near_,' far from it:',far_,' before the next:',again,' early:',soon)
 assert(near_>.2&&near_<.75&&far_<.03,'Nobody springs up beside the fence, or everybody everywhere');assert(again<.02,'They still stand in front of the next fence');assert(soon<.03)
 const quiet=feel(small).read(state(61.1,3),Infinity,{events:[event(H.Cleared,60*120,2)],version:26}).stir;assert(quiet.power<late.m.stir.power*.7,'A schooling round is no Grand Prix')
}
// In the first row there is a cloth in front of the knees. No hand goes through it.
{
 const front=all.filter(n=>n.seated&&!n.behind),reach=new Set(['knees','elbows','point']);assert(front.length>20)
 for(const next of [2,last-1,last])see(state(60,next,12)).forEach((q,i)=>{if(all[i].seated&&!all[i].behind)for(const [k,v] of q.w)assert(v<.01||!reach.has(k)&&!(k==='watch'&&all[i].act==='knees'),'Hands in the cloth: '+k)})
}
// The jump-off of the Grand Prix is ridden before a full house as well.
assert.equal(attendance({...course,id:course.id+'j'}),attendance(course));assert.equal(attendance({...course,id:course.id+'h160xj'}),attendance(course));assert(attendance(small)<attendance(course));assert(stakeOf(course)>.7&&stakeOf(small)<.4)
