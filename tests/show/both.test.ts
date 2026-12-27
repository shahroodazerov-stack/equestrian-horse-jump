// The replay with both horses after a jump-off that the clock has decided. The stretch is one on
// which the quicker one really was quicker, both take off together, every camera has the two of them
// in its picture with nothing before them, the gap ends on the difference between the two rides, and nobody
// rides through anybody. The leader's round is one that was looked for, like in the game.
// Run: npx tsx tests/show/both.test.ts
import {strict as ok} from 'node:assert'
import {readFileSync} from 'node:fs'
import {PerspectiveCamera} from 'three'
import {coursesAt,stops,visit} from '../../content/circuit'
import type {Mount} from '../../content/horse'
import {Rider,skills} from '../../tools/riding/players'
import {budget,find} from '../../web/career/watch/find'
import {jumpOffOf} from '../../web/interface/first-class'
import {splitsIn,splitsTo} from '../../web/interface/splits'
import {groundOf} from '../../web/ride/ground'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {field,ranked,twoRounds} from '../../web/show'
import {again} from '../../web/show/lines/en/again'
import {lensOf} from '../../web/show/both/lens'
import {choose} from '../../web/show/foreground'
let ways=0,crewed=0
import {beats,behind,both,head,lasts,ofHis,ofMine,places,words,type Round} from '../../web/show/both/where'
import {open} from '../../web/show/ground'
import type {Leg} from '../../web/show/replay/against'
import {decisive} from '../../web/show/replay/decisive'
import {posted,sight,type Eye} from '../../web/show/replay/shots'
import {Stock,type At} from '../../web/show/replay/stock'
import {plant} from './planted'
const version=newest(0),core=new WebAssembly.Module(readFileSync('public/'+coreFile(version))),lens=new PerspectiveCamera()
const mount:Mount={power:86,scope:88,care:84,courage:80,temper:50,stamina:84,stride:50,strength:84,suppleness:84,rideability:80,technique:84,trust:86}
// Whether a horse and its rider are in the picture, from the hoofs to the helmet.
const inside=(e:Eye,p:At,aspect:number,half=0)=>{
 lens.fov=e.fov;lens.aspect=aspect;lens.position.set(...e.at);lens.lookAt(...e.to);lens.updateMatrixWorld();lens.updateProjectionMatrix()
 return [.05,2.6].every(up=>[-half,half].every(side=>{const v=lens.position.clone().set(p[0],up,p[2]).applyMatrix4(lens.matrixWorldInverse);v.x+=side;v.applyMatrix4(lens.projectionMatrix);return Math.abs(v.x)<=1.001&&Math.abs(v.y)<=1.001&&v.z<1}))
}
let shown=0,won=0,lost=0,seconds=[99,0];const why=new Set<string>()
for(const site of [5,1,8,11,20]){
 const list=coursesAt(site),c=visit(list.find(q=>twoRounds(visit(q,site,0,stops[site].sand)))!,site,0,stops[site].sand),off=jumpOffOf(c),where=stops[site].city;plant(off)
 const best=ranked(field(c,0,1,off))[0].off!,ground=groundOf(off,version),lead=find(off,{faults:0,time:best.time,status:0},mount,undefined,'both/'+site,budget,{core,version,ground})!;ok.ok(lead,where+': nobody rode the time of the leader')
 const posts=splitsTo(lead.ride,lead.stretch,best.time);ok.equal(posts.at(-1)!.at,best.time);ok.ok(posts.every((p,i)=>!i||p.at>posts[i-1].at))
 const r=lead.ride,his:Round={film:new Stock(new Run(core,r.c,r.horse,r.help,r.fatigue,r.start,r) as never),stretch:lead.stretch}
 for(const [who,seed] of [['near',2],['near',9],['good',4],['good',8],['good',12]] as const){
  const run=new Run(core,off,0,0,0,0,undefined,{version,mount,ground}),man=new Rider(off,skills[who],seed),film=new Stock(run as never,off,true)
  while(!run.finished&&run.s[0]<20000){run.step(man.ride(run.s),e=>film.event(e,run as never));film.step(run.s)}
  const {result}=run.finish(0);if(result.status!==1||result.score)continue
  // Where the two are not shown beside each other, the fence with the most time before it is, and nothing
  // is praised that has cost time.
  const legs=splitsIn(run.rec).flatMap((p,i,all):[number,Leg][]=>i&&p.num!==Infinity?[[p.gate,{from:String(all[i-1].num),mine:p.section,his:posts[i].section}]]:[]),worst=legs.reduce((a,b)=>b[1].mine-b[1].his>a[1].mine-a[1].his?b:a),by=worst[1].mine-worst[1].his
  const d=decisive(film,true,{name:'CASTRO',legs:new Map(legs)})!,cost=legs.find(l=>l[0]===d.gate)
  if(by>=.3){lost++;ok.equal(d.kind,'lost');ok.equal(d.gate,worst[0]);ok.ok(d.head.includes(by.toFixed(2)),d.head);ok.ok(d.say.length===1&&d.say[0].text.includes('CASTRO')&&!/undefined|NaN/.test(d.say[0].text),d.say[0].text)}
  else if(d.kind==='turn'||d.kind==='bold')ok.ok(!cost||cost[1].mine<cost[1].his,d.head)
  const mine:Round={film,stretch:1},first=result.time<best.time,b=both(off,mine,his,first);if(!b)continue
  const at=`${where}, ${head(off,b)}`,m=(b.mine[1].lift-b.mine[0].lift)/120,h=(b.his[1].lift-b.his[0].lift)*lead.stretch/120
  shown++;if(first)won++;why.add(b.why)
  // The stretch: from one take-off to a later one of the same two fences, and quicker for the one who is before the other.
  ok.ok(first===m<h&&Math.abs(Math.abs(m-h)-b.by)<1e-6&&b.by>.2,at);ok.equal(off.g[b.mine[1].gate],off.g[b.his[1].gate]);ok.ok(b.gates[1]>b.gates[0])
  ok.ok(Math.abs(ofMine(b,0)-b.mine[0].lift)<1e-6&&Math.abs(ofHis(b,0)-b.his[0].lift)<1e-6)
  const long=b.parts.reduce((s,p)=>s+lasts(p),0);ok.equal(long,b.seconds);ok.ok(long>4.5&&long<13.5,`${at} lasts ${long.toFixed(1)} s`);seconds=[Math.min(seconds[0],long),Math.max(seconds[1],long)]
  ok.ok(b.parts.every((p,i)=>p.to>p.from&&(!i||p.from>=b.parts[i-1].to)),at+': the pictures go back in time')
  // Who needed a stride less is told in strides, and one can count them on the sand.
  if(b.why==='stride')ok.ok(b.strides[0]<b.strides[1]);if(b.why==='short')ok.ok(b.metres[0]<b.metres[1]);if(b.why==='quick')ok.ok(b.pace[0]>b.pace[1])
  ok.ok(Math.abs(beats(film,b.mine[0].lift,b.mine[1].lift).length-b.mine[1].jump!.strides)<=1,at+': bars on the sand')
  ok.ok(!/undefined|NaN/.test(words(b,'CASTRO'))&&words(b,'CASTRO').includes('CASTRO'),words(b,'CASTRO'))
  // The gap begins with nothing and ends on what it was, without a jump on the way. It is looked up between two ticks, and
  // on riding 33 one ends .00003 s beside it: what is shown has two places.
  const gap=behind(off,film,his.film,b),end=Math.max(m,h)*120;let last=0;ok.equal(gap(0),0);ok.ok(Math.abs(gap(end)-b.by)<1e-4,`${at}: ends ${gap(end)-b.by} s beside it`)
  for(let k=0;k<=end;k+=5){const g=gap(k);ok.ok(Math.abs(g-last)<.3&&g<=b.by*1.16,`${at}: ${last.toFixed(2)} and then ${g.toFixed(2)}`);last=g}
  // Beside each other, never in each other, and each of them over the rails.
  const p=places(off,b,film,his.film)
  for(let k=b.parts[0].from;k<=b.parts.at(-1)!.to;k+=4){
   const a=p.mine(k),z=p.his(k),yaw=film.yaw(ofMine(b,k)),x=z[0]-a[0],y=a[2]-z[2],on=x*Math.sin(yaw)+y*Math.cos(yaw),side=x*Math.cos(yaw)-y*Math.sin(yaw)
   ok.ok(Math.abs(on)>1.9||Math.abs(side)>.72,`${at}: at ${k} they are ${Math.abs(side).toFixed(2)} m from each other`)
  }
  for(const part of b.parts){
   const l=lensOf(off,b,mine,his,part)
   // Two of the course crew with their backs to the lens, where the crane shot has room for them.
   if(part.what==='way'){
    ways++;const two=choose(off,Array.from({length:9},(_,i)=>{const k=part.from+(part.to-part.from)*i/8,q=[p.mine(k),p.his(k)];return {eye:l.eye(k,q[0],q[1],16/9),keep:q.flatMap((a):[number,number,number][]=>[[a[0],.05,a[2]],[a[0],1.3,a[2]],[a[0],2.5,a[2]]])}}),16/9)
    if(two)crewed++
   }
   ok.ok(l.room>=0,`${at}, ${part.what}: something stands before them`)
   for(let k=part.from;k<=part.to;k+=6){
    const a=p.mine(k),z=p.his(k)
    for(const aspect of [16/9,9/19.5]){
     const e=l.eye(k,a,z,aspect),text=`${at}, ${part.what}, ${aspect.toFixed(1)}, tick ${k}`;ok.ok([...e.at,...e.to,e.fov].every(Number.isFinite),text)
     // At the second fence the one who comes first is seen until he has landed, and the other when he takes off.
     if(part.what!=='over')ok.ok([a,z].every(q=>inside(e,q,aspect,part.what==='way'?.8:.5)),text)
     else{
      const [k1,k2]=[Math.min(m,h)*120,Math.max(m,h)*120],[one,two]=first?[a,z]:[z,a]
      if(k>=k1&&k<=k1+60)ok.ok(inside(e,one,aspect),text+' one');if(k>=k2-6&&k<=k2+60)ok.ok(inside(e,two,aspect),text+' two '+[k1,k2,e.fov,a,z,e.to].map(String).join(' / '))
     }
    }
    if(part.what==='way'){const e=l.eye(k,a,z,16/9);for(const q of [film.body(ofMine(b,k)),his.film.body(ofHis(b,k))]){const to:At=[q[0],1.2,q[2]];ok.ok(sight(off,e.at,to)>-.25&&open(off,e.at,to)>-.3,`${at}: hidden at ${k}`)}}
   }
  }
 }
}
ok.ok(shown>=10&&lost>=5&&won>0&&won<shown&&why.size>1,`${shown} shown, ${won} won, ${[...why]}`)
// What is said over it can be meant of either of the two.
const said=again.filter(l=>[l.when.look].flat().some(q=>q==='short'||q==='quick'));ok.ok(said.length>=2&&said.every(l=>!/[{}]/.test(l.text)),'a name or a "he" in it')
console.log(`${shown} jump-offs with both horses, ${won} of them won, ${lost} with a way that was too slow, ${seconds.map(s=>s.toFixed(1)).join(' to ')} s long, told by ${[...why].join(', ')}`)
console.log(`${crewed} of ${ways} crane shots have two of the course crew at their edge`);ok.ok(crewed>=ways*.75)
