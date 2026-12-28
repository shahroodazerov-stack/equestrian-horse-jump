// The arrival at a show, judged without a picture: in every arena and every landscape the
// real Stage plays its three shots for a view that only takes notes. The lenses stand
// inside the walls and over the ground, nothing solid is between lens and horse, the gate
// and the horse are in the frame, the horse walks and stands like the simulation has it.
// And over whole careers: who is shown, why, and how many words that takes.
// Run: npx tsx tests/career/arrival.test.ts
import {strict as ok} from 'node:assert'
import {readFileSync} from 'node:fs'
import {Vector3,type PerspectiveCamera} from 'three'
import {coursesAt,stops,visit} from '../../content/circuit'
import {trails} from '../../content/country'
import {floorOf,inside} from '../../content/small'
import type {Course} from '../../content/courses'
import {plant} from '../show/planted'
import {entryOf} from '../../web/arena/entry'
import {heightOn} from '../../web/wild-relief'
import {blank as calm,type Mood} from '../../web/horse/reactions'
import {free} from '../../web/show/ground'
import {on,sight} from '../../web/show/replay/shots'
import type {At} from '../../web/show/replay/stock'
import * as K from '../../web/career'
import {places} from '../../content/season-plan'
import {classes} from '../../web/contest'
import {ratedVersion} from '../../web/riding-core'
import {moodOf,type Does} from '../../web/career/arrival/look'
import {past,standOf} from '../../web/career/arrival/board'
import {clear,signs,wayTo} from '../../web/career/arrival/shots'
import {Stage,type Cut,type Scene} from '../../web/career/arrival/stage'
import {arrivalOf,count,most,type Arrival} from '../../web/career/arrival/what'
import {photograph} from '../../web/career/arrival/still'
import {play} from '../../tools/career/play'

const core=(f:string)=>new WebAssembly.Module(readFileSync(new URL('../../public/'+f,import.meta.url))),wasm=core('ride.wasm')
const long:Cut[]=[{kind:'place',seconds:3.4},{kind:'ring',seconds:4.2},{kind:'head',seconds:3.8}],short:Cut[]=[{kind:'ring',seconds:2.1},{kind:'head',seconds:2.9}]
const all:Does[]=['walks','looks','blows','fence']

// --- A view that takes notes ---------------------------------------------------------------
type Seen={eye:PerspectiveCamera,s:Float32Array,mood:Readonly<Mood>,focus:number}
function film(c:Course,scene:Scene,aspect:number,each:(q:Seen,stage:Stage)=>void,rate=1/30){
 let last:Partial<Seen>={}
 const way:{mood:Readonly<Mood>,follow?:(s:Float32Array,revision:number,clock:number)=>void}={mood:calm()}
 const view={scene:{children:[],add(){}},actor:{way,root:{userData:{} as {moment?:{name:string,t:number}}}},reset(){},lend(eye?:PerspectiveCamera,shot?:{focus:number}){if(eye)last={eye,focus:shot!.focus}},draw(s:Float32Array){way.mood=calm();way.follow?.(s,21,s[0]/120);last.s=s;last.mood=way.mood}}
 const stage=new Stage(view as never,c,{wasm,horse:0,version:21},scene)
 while(stage.at<stage.seconds-1e-6){stage.draw(rate,{calm:false,depth:1,aspect});each(last as Seen,stage);stage.step(rate)}
 stage.end();ok.equal(way.follow,undefined,'The mind of the horse is given back')
 ok.equal(view.actor.root.userData.moment,undefined,'And the rider is given back as well')
}
const put=new Vector3()
// Where a point stands in the frame: -1 to 1 from left to right and from below to above.
const inFrame=(eye:PerspectiveCamera,p:At)=>{put.set(...p).project(eye);return {x:put.x,y:put.y,ahead:put.z<1}}
const wild=(c:Course)=>c.mode===2,ground=(c:Course,x:number,z:number)=>wild(c)?heightOn(c,x,-z):0

// --- Every place ------------------------------------------------------------------------------
// The board of names is looked at where a class is not against the clock.
const untimed=(i:number,k:number)=>{const l=coursesAt(i).filter(c=>c.mode===0);return l[k%l.length]}
const places_:{name:string,c:Course}[]=[
 ...stops.map((s,i)=>({name:s.city,c:visit(coursesAt(i)[i%coursesAt(i).length],i,0,s.sand)})),
 ...stops.map((s,i)=>({name:s.city+', another day',c:visit(untimed(i,i+3),i,0,s.sand)})),
 ...trails.map(c=>({name:c.land!,c}))
].filter(q=>q.c.mode!==1)
let shots=0,near=9,hidden=0,worst='',fenced=0
places_.forEach(({name,c},n)=>{
 if(!wild(c))plant(c)
 const floor_=floorOf(c),does=all[n%4],like=c.g.findIndex((g,i)=>g.k&&!g.alt&&wayTo(c,i)),fence=does==='fence'&&like>=0?like:undefined,side=n%3?1:-1
 if(fence!==undefined)fenced++
 for(const aspect of [16/9,9/19.5]){
  let kind='',was:At|undefined,at:At|undefined,met=0,blocked=0,frames=0,gate=false,hoof=0
  const where=(s='')=>`${name}, ${does}, ${kind}, ${aspect.toFixed(1)}: ${s}`
  film(c,{does,...(fence===undefined?{}:{fence}),side,turn:n,cuts:n%5===4?short:long},aspect,({eye,s,mood},stage)=>{
   const p=eye.position.toArray() as At,horse:At=[s[1],s[33],-s[2]],now=stage.part.kind
   if(now!==kind){kind=now;was=undefined;at=undefined;shots++;gate=false}
   // --- The lens ---
   const floor=ground(c,p[0],p[2])
   ok.ok(p[1]>floor+1.2,where(`${(p[1]-floor).toFixed(1)} m over the ground`))
   if(!wild(c)){
    ok.ok((floor_.outline?inside(floor_,p[0],p[2])>.5:Math.abs(p[0])<43.5&&Math.abs(p[2])<59.5)&&p[1]<16,where('the lens is outside at '+p.map(v=>v.toFixed(1))))
    if(kind!=='place')ok.ok(free(c,p[0],-p[2])>.35,where('it stands in something'))
   }
   // A rail, a dolly or a tripod: less than a metre a second.
   if(at)ok.ok(Math.hypot(p[0]-at[0],p[1]-at[1],p[2]-at[2])<.034,where('the lens flies'));at=[...p]
   ok.ok(eye.fov>4&&eye.fov<76,where('a lens of '+eye.fov.toFixed(0)))
   if(kind==='place')return
   // --- The horse ---
   if(was){const d=Math.hypot(horse[0]-was[0],horse[2]-was[2]);ok.ok(d<.075,where(`he jumps ${d.toFixed(2)} m`))}
   was=horse;met++;frames++
   const chest:At=[horse[0],horse[1]+1.5,horse[2]],poll:At=[horse[0]+1.15*Math.sin(s[3]),horse[1]+1.95,horse[2]-1.15*Math.cos(s[3])]
   const q=inFrame(eye,kind==='ring'?chest:poll);ok.ok(q.ahead&&Math.abs(q.x)<.86&&Math.abs(q.y)<.86,where(`the horse is at ${q.x.toFixed(2)}, ${q.y.toFixed(2)}`))
   const ears=inFrame(eye,[poll[0],poll[1]+.28,poll[2]]);ok.ok(ears.y<.97,where('the ears are cut off'))
   if(kind==='ring'){
    const feet=inFrame(eye,horse);if(feet.y>-1)hoof++
    // The posts of the gate stand 5.4 m apart. Between them is the way in.
    if(!wild(c)&&aspect>1){const g=inFrame(eye,[entryOf(c),2.2,60]);if(Math.abs(g.x)<1&&Math.abs(g.y)<1)gate=true}
   }
   // The posts of the start, 14 m on, are beside the lens or behind it.
   if(wild(c))for(const e of [1,-1]){const [x,,z]=on(c.g[0],0,e*c.g[0].w/2,0),g=inFrame(eye,[x,p[1],z]);ok.ok(Math.hypot(x-p[0],z-p[2])>.9&&!(g.ahead&&Math.abs(g.x)<1),where('a post of the start before the lens'))}
   const own=kind==='head'&&does==='fence'&&fence!==undefined
   const room=wild(c)?Math.min(sight(c,p,chest),...[.25,.5,.75].map(t=>{const x=p[0]+(chest[0]-p[0])*t,z=p[2]+(chest[2]-p[2])*t;return p[1]+(chest[1]-p[1])*t-ground(c,x,z)-.2})):own?sight(c,p,chest):clear(c,p,[chest])
   if(room<0)blocked++;if(room<near){near=room;worst=where(room.toFixed(2))}
   if(kind==='ring'&&!wild(c)&&aspect>1&&frames>20)ok.ok(gate,where('no gate in the picture'))
   // --- What he shows ---
   for(const v of Object.values(mood).flat())ok.ok(Number.isFinite(v as number)&&Math.abs(v as number)<1.2,where('a pose of '+v))
   if(kind==='head'&&stage.at>stage.seconds-.2){
    const {still}=stage.part.walk
    if(does==='blows'||own)ok.ok(still>1.2,where(`he has stood for ${still.toFixed(1)} s`))
    if(does==='walks'){ok.ok(still<0&&s[4]>1.1&&s[4]<2.2,where(`he walks at ${s[4].toFixed(1)} m/s`))}
    if(own){const g=c.g[fence],d=(g.p[0]-s[1])*g.d[0]+(g.p[1]-s[2])*g.d[1];ok.ok(d>2.6&&d<7,where(`he stands ${d.toFixed(1)} m before the fence`));ok.ok(inFrame(eye,[g.p[0],ground(c,g.p[0],-g.p[1])+g.h*.7,-g.p[1]]).ahead)}
   }
  })
  ok.ok(met>30,where('no horse'));if(blocked>frames*.1){hidden++;console.log('hidden:',where(`${blocked} of ${frames}`))}
  ok.ok(hoof>10,where('no feet in the whole of the ring'))
 }
})
ok.ok(places_.length>=60&&fenced>8,`${places_.length} places, ${fenced} at a fence`);ok.ok(hidden<=2,`${hidden} arrivals have something before the horse`)

// --- The board of winners beside the gate ----------------------------------------------------
// In every ring there is room for it. Its first and its last name are in the frame, nothing is
// between it and the lens, and the horse that comes in is seen beside it for most of the shot.
// After a win the pair stands beside it, on ground of its own.
const rows=Array.from({length:16},(_,i)=>({year:2026-i,...(i?{name:'Robin Sample',team:'BEL',horse:'Paperboat'}:{})}));let boards=0
for(const {name,c} of places_){
 if(wild(c)){ok.ok(!standOf(c),name);continue}
 if(c.mode!==0)continue
 plant(c);const stand=standOf(c);ok.ok(stand,name+' has no room for the board');boards++
 ok.ok(free(c,stand!.x,-stand!.z)>.5&&free(c,stand!.pair.x,-stand!.pair.z)>.7,name+': something stands where the board or the horse does')
 const d:[number,number]=[Math.sin(stand!.yaw),Math.cos(stand!.yaw)],corner=(k:number,y:number):At=>[stand!.x+k*d[1],y,stand!.z-k*d[0]]
 for(const yours of [false,true])for(const aspect of [16/9,9/19.5]){
  let at:At|undefined,met=0,frames=0;const where=(s:string)=>`${name}, ${yours?'yours':'read'}, ${aspect.toFixed(1)}: ${s}`
  film(c,{does:'looks',side:1,turn:0,cuts:yours?[{kind:'wall',seconds:6.5}]:long.map(q=>q.kind==='ring'?{...q,kind:'wall'}:q),board:{rows,yours}},aspect,({eye,s,focus},stage)=>{
   if(stage.part.kind!=='wall'){at=undefined;return}
   const p=eye.position.toArray() as At;frames++
   ok.ok(p[1]>1.2&&Math.abs(p[0])<43.5&&Math.abs(p[2])<59.5&&free(c,p[0],-p[2])>.35,where('the lens stands in something'))
   if(at)ok.ok(Math.hypot(p[0]-at[0],p[1]-at[1],p[2]-at[2])<.034,where('the lens flies'));at=[...p]
   for(const q of [corner(-1.1,2.3),corner(1.1,2.3)]){const f=inFrame(eye,q);ok.ok(f.ahead&&Math.abs(f.x)<1&&Math.abs(f.y)<1,where(`the name on top is at ${f.x.toFixed(2)}, ${f.y.toFixed(2)}`));ok.ok(clear(c,p,[q])>0,where('something is before the board'))}
   // He reads it down to the oldest. Whoever has won looks at the new one.
   if(!yours)for(const q of [corner(-1.1,.8),corner(1.1,.8)]){const f=inFrame(eye,q);ok.ok(Math.abs(f.x)<1&&Math.abs(f.y)<1,where('the oldest name is cut off'))}
   ok.ok(Math.abs(focus-Math.hypot(stand!.x-p[0],stand!.z-p[2]))<.01,where('the names are not sharp'))
   const f=inFrame(eye,[s[1],1.5,-s[2]]);if(f.ahead&&Math.abs(f.x)<.98&&Math.abs(f.y)<1&&past(stand!,[s[1],-s[2]])>1.35)met++
   // He takes the last steps up to it and stands there.
   if(yours&&stage.at>3){const d=Math.hypot(s[1]-stand!.pair.x,-s[2]-stand!.pair.z);ok.ok(s[4]<.05&&d<.8,where(`he does not stand at the board: ${d.toFixed(2)} m, ${s[4].toFixed(2)} m/s`))}
  })
  if(aspect>1)ok.ok(met>frames*(yours?.99:.5),where(`the horse is seen in ${met} of ${frames}`))
 }
}
ok.ok(boards>=50,`${boards} rings with a board`)

// --- One picture for whoever wants no movement ------------------------------------------------
ok.equal(photograph({does:'looks',side:1,turn:0,cuts:long}).cuts.length,1)

// --- What a horse shows, second by second -----------------------------------------------------
for(const does of all)for(const side of [1,-1]){
 let was=moodOf(does,0,-3,side)
 for(let t=1/60;t<8;t+=1/60){
  const m=moodOf(does,t,t-3,side)
  // The nose and the breath may be quick. Neck and body are heavy.
  for(const k of ['neck','bend','face','pitch','sink','tuck'] as const)ok.ok(Math.abs(m[k]-was[k])<.02,`${does}: ${k} jumps by ${(m[k]-was[k]).toFixed(3)} at ${t.toFixed(2)} s`)
  was=m
 }
}
ok.ok(moodOf('walks',4,-1,1).neck<-.05&&moodOf('blows',5,2,1).neck>.15,'Low where it is at home, high where it is not')

// --- Whole careers ----------------------------------------------------------------------------
let arrivals=0,few=0,same=0,rides=0;const behaves=new Map<Does,number>(),lines=new Set<string>()
for(const [level,seed,seasons] of [['weak',4,3],['fair',9,3],['strong',2,2],['weak',7,3]] as const){
 let a:Arrival|undefined,visits=new Map<string,number>(),lastTurn=-1,lastLog=-1
 play({level,seed,seasons,on:{
  arrive(at,show){
   a=arrivalOf(at.career,at.memory,show,undefined,'en');const n=visits.get(show.place)??0;visits.set(show.place,n+1)
   const de=arrivalOf(at.career,at.memory,show,undefined,'de');ok.equal(!!a,!!de)
   if(!a){few++;return}
   arrivals++;behaves.set(a.scene.does,(behaves.get(a.scene.does)??0)+1)
   for(const q of [a,de!]){
    ok.ok(count(q.says,q.goal)<=most,`${count(q.says,q.goal)} words: ${q.says} ${q.goal}`);ok.ok(!/undefined|NaN|!|\?|—|–|\.\.\.|…|\.$/.test(q.says),q.says)
    ok.equal(q.says.split(': ').length,2,q.says);ok.ok(q.city&&q.name&&q.days&&!/undefined/.test(q.days))
   }
   // The horse is one that came along, and the line is true.
   const y=at.career.state!,h=y.horses.find(q=>q.id===a!.horse)!,mine=at.memory.facts.filter(f=>f.k==='round'&&f.h===h.id&&f.at<K.now(at.career)),here=mine.filter(f=>f.k==='round'&&f.place===show.place),fact=a.says.slice(h.name.length+2)
   ok.ok(a.says.startsWith(h.name+': ')&&y.visit!.horses.includes(h.id),a.says);lines.add(fact.replace(/\d+/g,'#'))
   if(/^first show$/.test(fact))ok.equal(mine.length,0,a.says)
   const been=(so:(p:(typeof places)[string])=>boolean)=>mine.some(f=>f.k==='round'&&so(places[f.place])),new_:Record<string,()=>boolean>={'first time indoors':()=>been(p=>!!p.indoor),'first show outdoors':()=>been(p=>!p.indoor),'first show on grass':()=>been(p=>!p.land&&!p.sand),'first show on sand':()=>been(p=>!p.land&&!!p.sand),'first time across country':()=>been(p=>!!p.land)}
   if(new_[fact])ok.ok(!new_[fact](),a.says)
   if(/^won here/.test(fact))ok.ok(at.memory.facts.some(f=>f.k==='result'&&f.h===h.id&&f.place===show.place&&f.pos===1),a.says)
   if(/first time here/.test(fact))ok.equal(here.length,0,a.says)
   if(/^stopped at fence \d+ here/.test(fact))ok.ok(here.some(f=>f.k==='round'&&f.stops?.some(s=>s.n===+fact.match(/\d+/)![0])),a.says)
   if(/^fall/.test(fact))ok.ok(here.some(f=>f.k==='round'&&f.fell),a.says)
   if(/^(clear|\d+ faults?) here/.test(fact))ok.ok(here.length>0,a.says)
   if(a.scene.does==='fence')ok.ok(a.course.g[a.scene.fence!]?.k&&/stopped|fall/.test(fact),a.says)
   if(/stopped|fall/.test(fact))ok.ok(a.scene.does!=='walks','Nobody forgets a stop: '+a.says)
   // Eight to twelve seconds, five for whoever has been here three times, never the same view twice running.
   ok.ok(a.scene.cuts.length<=3);ok.ok(n>3?a.seconds===5:a.seconds>=5&&a.seconds<=12,`${n} visits, ${a.seconds} s`)
   // He is seen from the same place again only if he went home from the last show without a round.
   const ridden=y.log.length;ok.ok(a.scene.turn!==lastTurn||ridden===lastLog,'Another place to stand each time');lastTurn=a.scene.turn;lastLog=ridden
  },
  gate(at,t){
   // The ride finds the ring that the arrival has built.
   if(!a||t.stage||t.horse.id!==a.horse||t.cls!==classes(t.show)[0]&&at.career.state!.visit!.done.some(q=>q))return
   rides++;if(JSON.stringify(K.rideOf(at.career,t))===JSON.stringify(a.course))same++;a=undefined
  }
 }})
}
console.log({arrivals,without:few,rides,same,places:places_.length,shots,near:+near.toFixed(2)},Object.fromEntries(behaves),[...lines])
ok.ok(arrivals>60&&few<arrivals*.1,`${few} shows without an arrival`);ok.ok(same>=rides*.95&&rides>20,`${same} of ${rides} first rides find their ring standing`)
// The one that remembers a fence needs a stop there before. On the kinder courses that is one
// arrival in forty, where it was one in thirty.
ok.ok(all.every(q=>(behaves.get(q)??0)>=arrivals*.02),'Each kind of horse is seen')
ok.ok(lines.size>8)
