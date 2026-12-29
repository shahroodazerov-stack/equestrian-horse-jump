// How he is ridden shows in the horse (web/horse/aids.ts): nothing on rides from before 25, every
// aid a movement without a jump, hooves where the core has them, two or three of them together
// with a neck that stays whole, and an answer within four ticks of the hand or the leg.
import assert from 'node:assert/strict'
import {Aid,answer,heard,neckAfter,pulls,ridden as aided,since} from '../../web/horse/aids'
import {follow} from '../../web/horse/life'
import {blank,bounded,calm,type Mood,type Way} from '../../web/horse/reactions'
import {styles} from '../../web/horse/style-table'
import {empty} from '../../web/sim'
import {ridden} from '../../tools/shoot/scripted'
import {tracer} from '../../tools/shoot/trace'

const state=(o:Partial<Record<keyof typeof Aid,number>>={})=>{const s=new Float32Array(192);s[4]=5.8;s[6]=3;s[7]=.3;s[19]=-1;s[Aid.ReinL]=s[Aid.ReinR]=.5;s[Aid.Frame]=.47;for(const k in o)s[Aid[k as keyof typeof Aid]]=o[k as keyof typeof Aid]!;return s}
const flat=(m:Mood)=>Object.values(m).flat() as number[],size=(m:Mood)=>Math.max(...flat(m).map(Math.abs))
const of=(o:Parameters<typeof state>[0],version=since,free=1)=>{const m=blank(),s=state(o);if(!free)s[19]=.5;aided(m,s,version,free,3.1);return m}
// An older ride has other things in these places, or nothing.
assert.equal(size(of({Frame:1,Against:1,Hang:1,Flow:1},since-1)),0)
// Nobody asks for anything: the horse as he is.
assert(size(of({}))<1e-6)
// A hint at .3, plain at .8, and the more the more.
for(const k of ['Forehand','Hang','Against','Flow'] as const){const [a,b]=[.3,.8].map(x=>size(bounded(of({[k]:x}))));assert(a>.01&&a<.42*b,`${k}: ${a} at .3, ${b} at .8`)}
assert(of({Hang:-.8}).bank<0&&of({Hang:.8}).bank>0,'he leans on the side that hangs')
assert(of({ReinL:1}).face>.1&&of({ReinR:1}).face<-.1,'the poll gives to the rein')
// In a turn to the right the left rein is the outside one: it holds the shoulder and does not bend him.
// The right one alone pulls the neck round.
{const turning=(o:Parameters<typeof state>[0])=>{const m=blank(),s=state(o);s[32]=.6;aided(m,s,since,1,3.1);return m.bend};assert(Math.abs(turning({ReinL:.9}))<.12&&turning({ReinR:.9,ReinL:.45})<-.3,'the outside rein bends him')}
// From behind (docs/gaits.md): what each of them does to croup and tail, and nobody else.
{const at=(o:Parameters<typeof state>[0],phase:number)=>{const m=blank(),s=state(o);s[7]=phase;aided(m,s,since,1,3.1+phase*.6);return bounded(m)},round=(o:Parameters<typeof state>[0],k:'sink'|'swish'|'flag'|'pitch')=>{const v=Array.from({length:24},(_,i)=>at(o,i/24)[k]);return [Math.min(...v),Math.max(...v)]}
 assert(round({Frame:.8},'sink')[0]>.06&&round({Frame:.8},'flag')[0]>.5&&round({Frame:.8},'swish')[1]===0,'collected: low behind, a quiet high tail')
 assert(round({Forehand:.8},'sink')[1]<0&&round({Forehand:.8},'pitch')[1]-round({Forehand:.8},'pitch')[0]>.02,'heavy: the croup is high and rocks')
 assert(round({Flow:.8},'swish')[1]>.5&&round({Flow:.8},'swish')[0]<-.5&&round({Flow:.8},'flag')[0]>.3,'flow: a tail that swings to both sides')
 assert(at({Frame:.1},.3).clamp>.3&&at({Frame:.1},.3).step<-.15,'strung out: a dead tail and feet that are not picked up');assert(at({Against:.8},.3).neck>.3,'against: the head above the hand')}
// The hand jumps, his neck follows: he pulls at 200 and lets go at 300. No more than a tenth of the way in one tick,
// never past it, nearly all of it there after three eighths of a second, and backwards the same as forwards. Where the game
// holds the reins, or nobody kept the controls, what stands in the state counts.
{const play=[{tick:0,input:[0,0,0,0,0,0,0,0]},{tick:200,input:[0,0,-1,.4,0,0,0,0]},{tick:300,input:[0,0,0,0,0,0,0,0]}],at=(t:number)=>{const s=state();s[0]=t;return neckAfter(play,s,since,0).one}
 let most=0;const line:number[]=[];for(let t=180;t<380;t++){line.push(at(t));if(t>180)most=Math.max(most,Math.abs(line.at(-1)!-line.at(-2)!))}
 assert(line[20]===0&&most>.01&&most<.10,`${most} in a tick`);assert(at(246)>.95*at(299)&&at(299)>.75&&line.every(x=>x>=0&&x<=1),`${at(246)} and ${at(299)}`);assert(at(360)<.02&&at(210)<.35*at(299))
 for(let t=379;t>=180;t-=7)assert.equal(at(t),line[t-180])
 const s=state({ReinR:.95});s[0]=250;const game=play.map(q=>({...q,input:q.input.map((x,i)=>i===6?6:x)}));for(const p of [neckAfter(game,s,since),neckAfter(undefined,s,since),neckAfter(play,s,since-1)])assert.deepEqual(p,pulls(s))
 assert(neckAfter(game,s,since).one<-.9)
 // In a left turn from the outside rein over to the inside one: the neck swings round and does not snap round.
 const over=[play[0],{tick:100,input:[-.5,0,1,.4,0,0,0,0]},{tick:200,input:[-.5,0,-1,.4,0,0,0,0]}],bent=(t:number)=>{const q=state();q[0]=t;return neckAfter(over,q,since,-.5).one};for(let t=190;t<260;t++)assert(Math.abs(bent(t+1)-bent(t))<.06);assert(Math.abs(bent(199))<.15&&bent(260)>.75)}
// Over the fence only the mouth counts, and only if he is held.
assert(size(of({Frame:1,Forehand:1,Flow:1,ReinL:.5,ReinR:.4},since,0))<1e-6);assert(of({ReinL:.9,ReinR:.9},since,0).tuck<-.05)

// At once: nothing before the aid, an ear and a jaw or a flank within four ticks, the same after a seek.
const none=[0,0,0,0,0,0,0,0],steps=[{tick:0,input:none},{tick:100,input:[0,0,0,0,0,1,0,0]},{tick:101,input:none},{tick:400,input:[-.6,0,0,0,0,0,0,0]}]
const shows=(tick:number)=>{const m=blank(),s=state();s[0]=tick;answer(m,s,23,steps,1,4);return m}
assert.equal(size(shows(99)),0);const hears=(q:typeof steps,tick:number,version=23,o={})=>{const s=state(o);s[0]=tick;s[10]=1.7;return heard(q,s,version)}
assert.equal(hears(steps,99).leg.length,0);assert.equal(hears(steps,103).leg[0].t,3/120)
assert(shows(104).twitch>.5&&shows(105).ears[0]<-.35,'the leg is heard');assert.equal(size(shows(399)),0)
assert(shows(404).jaw>.1&&shows(405).ears[0]<-.3,'the hand is heard')
assert.deepEqual(shows(104),shows(104));assert(size(shows(260))===0,'and it is over again')
// The controls of 25: a leg that is timed, two reins of his own in the third and fourth. Where the
// game times the leg for him nobody kicked the horse, and no rein is held by a longer stride.
const taps=(help:number)=>[0,100,130,300].map((tick,i)=>({tick,input:[0,0,i===3?-.8:0,i===3?.4:0,0,i%3?8:0,help,0]})).flatMap((q,i)=>i%3?[q,{tick:q.tick+1,input:[0,0,0,0,0,0,help,0]}]:[q])
assert.equal(hears(taps(0),140,since,{Beat:.2}).leg[0].beat,Math.fround(.2));assert(hears(taps(0),140,since,{Beat:.2}).leg[1].beat!<=1)
assert.equal(hears(taps(3),140,since).leg[0].beat,undefined);assert.deepEqual([hears(taps(0),303,since).left.length,hears(taps(0),303,since).right.length],[1,0])
assert.deepEqual([hears(taps(6),303,since).left.length,hears(taps(6),303,since).right.length],[1,1])
const beat=(b:number)=>{const m=blank(),s=state({Beat:b,Leg:.6});s[0]=124;answer(m,s,since,taps(0),1,4);return m}
assert(beat(1).puff>.1&&beat(1).swish===0);assert(Math.abs(beat(.06).swish)>.2&&beat(.06).puff===0)
// The core gives .06 at the least on the ground and nought in the air: that leg is not a kick.
assert(beat(0).swish===0&&beat(0).clamp===0)
// A horse that fights the hand is what the core calls strung out. He is hollow with his head up.
assert(of({Frame:0,Against:1}).neck>.15&&of({Frame:0,Against:1}).head>.15)

// In a real ride: walk, trot, canter, both hands.
const run=ridden({rider:'paces'}),kinds:[string,Parameters<typeof state>[0]][]=[['nothing',{}],['frame',{Frame:1}],['strung out',{Frame:0,ReinL:0,ReinR:0}],['forehand',{Forehand:1}],['hang',{Hang:-1,Against:.4}],
 ['against',{Against:1,ReinL:1,ReinR:1}],['as the core has it',{Against:1,Frame:0,ReinL:1,ReinR:1,Forehand:.45,Hang:-.4}],['frame and against',{Frame:.95,Against:.8,Hang:.6}],['flow in a frame',{Flow:1,Frame:.9}],['everything',{Frame:1,Forehand:1,Hang:1,Against:1,Flow:1,ReinL:1}]]
for(const [name,o] of kinds){
 const f=await tracer(run,{version:since,lay:s=>{for(const [k,v] of Object.entries({ReinL:.5,ReinR:.5,Frame:.47,...o}))s[Aid[k as keyof typeof Aid]]=v}})
 let turn=0,slide=0,socket=0,where='',low=99,high=-99,open=-99
 for(const from of [230,560,840,1180])for(let t=from;t<from+80;t++){const q=f(t);if(q.turn>turn){turn=q.turn;where=q.where+' at '+t}slide=Math.max(slide,q.slide);socket=Math.max(socket,q.socket);low=Math.min(low,q.neck);high=Math.max(high,q.neck);open=Math.max(open,Math.abs(q.head-q.neck))}
 console.log(name.padEnd(18),'neck',low.toFixed(0),'to',high.toFixed(0),' poll',open.toFixed(0),' turn',turn.toFixed(1),where,' slide',slide.toFixed(1),' socket',socket.toFixed(1))
 // At a walk a hoof runs into its print over the first three ticks, by up to nine millimetres. It stopped dead there before.
 assert(turn<17,`${name}: ${where} turns ${turn}° in a tick`);assert(slide<1,`${name}: a hoof slides ${slide} cm`);assert(low>-48&&high<40&&open<48,`${name}: neck ${low} to ${high}, poll ${open}`)
 // The blade glides on the ribs, and 14 cm of the horse as he goes are that.
 assert(socket<19,`${name}: a leg is pulled out by ${socket} cm`)
}

// A whole round in Paris. The good rider touches both reins in every other stride, and up to here the horse laid both ears back for it and stood
// with his mouth open for a quarter of the round. On the ground he keeps his lips shut now, and one ear stays on the next fence.
const faces=Object.fromEntries(['good','beginner'].map(rider=>{
 let n=0,open=0,flat=0,heard=0
 // Three days, because one alone can be an odd one.
 for(const seed of ['1','2','3']){const round=ridden({site:5,rider,seed,horse:0}),way:Way={form:styles[0],manner:styles[0],mood:calm,back:{rise:0,push:0,roll:0,side:0,turn:0,across:0,tilt:0}}
 for(let t=1;t<Math.min(8000,round.rec.ticks);t++){
  round.step(empty());if(t%12)continue;follow(way,{events:round.rec.events,c:round.course,version:round.rec.version,steps:round.rec.steps,start:round.rec.start} as never,round.s,t/120,round.leanAt());if(round.s[19]>=0||round.s[4]<2)continue
  n++;if(way.mood.jaw>.3)open++;if(Math.max(...way.mood.ears)<-.5)flat++;if(Math.min(...way.mood.ears)<-.5)heard++}}
 return [rider,{open:open/n,flat:flat/n,heard:heard/n}]}))
assert(faces.good.open<.02&&faces.good.flat<.03,`ridden well he stands with his mouth open in ${(100*faces.good.open).toFixed(0)} % of the round and with both ears back in ${(100*faces.good.flat).toFixed(0)} %`)
assert(faces.good.heard>.10,'he does not listen to the hand any more');assert(faces.good.flat<=faces.beginner.flat,'the good rider has the angrier horse')
console.log('Ridden and heard:',JSON.stringify(faces,(_,v)=>typeof v==='number'?+v.toFixed(3):v))
