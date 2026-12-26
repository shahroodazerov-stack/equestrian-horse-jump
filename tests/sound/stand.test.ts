// The stand and the horse: the murmur belongs to the time of the ride and never
// comes round again, a hush falls before the first and the last fence, the
// applause fits the result and ends person by person, and the horse breathes once
// in a stride.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Bed,bark,grain,join,layersOf,level,neigh} from '../../web/sound/bed'
import {ovation,verdict,type Clap,type Farewell} from '../../web/sound/ovation'
import {placeOf,talk} from '../../web/sound/place'
import {biggest} from '../../web/sound/answers'
import {layers} from '../../web/sound/layers'
import {Takes} from '../../web/sound/takes'
import {ArenaAudio} from '../../web/audio'
import {Impacts} from '../../web/impacts'
import {Reader} from '../../web/show/moments'
import {empty} from '../../web/sim'
import {coursesAt,stops,visit} from '../../content/circuit'
import {klass,again} from '../show/rides'

const stand=JSON.parse(readFileSync('public/sound/stand.json','utf8')).takes as Record<string,{len:number,loud:number}>
const sizeOf=(g:string)=>Object.keys(stand).filter(k=>k.slice(0,k.lastIndexOf('-'))===g).length
const course=(site:number,k=0)=>visit(coursesAt(site)[k],site,k,stops[site].sand)
const [arena,hall,small]=[1,8,10].map(site=>placeOf(course(site)))
assert.ok(arena.size>.9&&arena.mass===1&&!arena.near&&!arena.hall&&hall.hall&&small.near>.6&&small.mass<.1)

// Every piece fits into its recording, no recording follows itself, and the
// pieces of one side always overlap.
let pieces=0
for(const p of [arena,hall,small])layersOf(p).forEach((l,which)=>{
 assert.equal(l.takes,sizeOf(l.group),l.group)
 for(let k=0;k<400;k++,pieces++){
  const g=grain(l,which,k),next=grain(l,which,k+1),len=stand[l.group+'-'+g.take].len
  assert.ok(g.from>=0&&g.from+g.long*g.rate<=len+.01,`${l.group} ${k} runs out of its recording`)
  assert.notEqual(g.take,next.take);assert.ok(Math.abs(g.at+g.long-next.at-join)<1e-6)
  assert.deepEqual(grain(l,which,k),g)
 }
})
// Ten minutes: how much of the bed is the same recording, at the same place, as a
// moment before, for any distance between the two? A loop has all of it.
{
 const step=.1,n=6000
 let worst=0,at=0
 for(const p of [arena,hall,small]){
  const ls=layersOf(p).filter(l=>l.still===undefined),share=ls.map(l=>10**(l.db/10)),track=ls.map((l,w)=>Array.from({length:n},(_,i)=>{const t=i*step,g=grain(l,w,Math.floor(t/l.every-w*.37));return g.take*1000+(g.from+(t-g.at)*g.rate)}))
  for(let lag=20;lag<n/2;lag++){
   let same=0
   for(let w=0;w<ls.length;w++){let c=0;for(let i=0;i+lag<n;i+=5)if(Math.abs(track[w][i]-track[w][i+lag])<.05)c++;same+=share[w]*c/((n-lag)/5)}
   if(same>worst){worst=same;at=lag*step}
  }
 }
 console.log('Pieces of murmur',pieces,'most of the bed that comes back at one distance',worst.toFixed(3),'after',at.toFixed(1),'s')
 assert.ok(worst<.08)
}
// A dog where one can be heard, and not every minute on the minute.
{
 const dogs=Array.from({length:60},(_,k)=>bark(small,k)).filter(b=>!!b),gaps=dogs.slice(1).map((b,i)=>b!.at-dogs[i]!.at)
 assert.ok(dogs.length>8&&dogs.length<40&&Math.max(...gaps)>2*Math.min(...gaps))
 for(let k=0;k<60;k++)assert.ok(!bark(arena,k)&&!bark(hall,k))
 // A horse calls from outside now and then, nearer at a small show. Flags have
 // their own loudness, far below the murmur, and there are none under a roof.
 const calls=(p:typeof arena)=>Array.from({length:60},(_,k)=>neigh(p,k)).filter(b=>!!b)
 for(const p of [arena,hall,small]){const n=calls(p);assert.ok(n.length>5&&n.length<40&&n.every(b=>b!.take<sizeOf('neigh')&&b!.db<-40))}
 assert.ok(calls(hall).length<calls(small).length)
 for(const p of [arena,small])assert.ok(layersOf(p).filter(l=>l.still!==undefined).every(l=>l.group==='flag'&&l.still!<level(p,.6)))
 assert.ok(layersOf(hall).every(l=>l.still===undefined))
}

// The engine around it, without any sound: which pieces it starts, and where.
type Start={at:number,from:number,long?:number,buffer:any,rate:number}
const world=()=>{
 const starts:Start[]=[],stopped:number[]=[]
 const param=()=>({value:0,setTargetAtTime(){},setValueAtTime(){},exponentialRampToValueAtTime(){},setValueCurveAtTime(){},cancelScheduledValues(){}})
 const node=():any=>{const n:any={connect:(x:any)=>x,disconnect(){},getChannelData:()=>new Float32Array(8),copyToChannel(){}};for(const k of ['gain','pan','frequency','Q','delayTime','playbackRate','threshold','knee','ratio','attack','release'])n[k]=param();n.start=function(at:number,from=0,long?:number){starts.push({at,from,long,buffer:this.buffer,rate:this.playbackRate.value})};n.stop=(at:number)=>stopped.push(at);return n}
 const a:any=new Proxy({currentTime:10,sampleRate:8,state:'running',destination:node()} as any,{get:(t,k)=>k in t?t[k]:typeof k==='string'&&k.startsWith('create')?(_c:number,n:number)=>({...node(),getChannelData:()=>new Float32Array(n||8)}):undefined})
 const packs:any={count:sizeOf,take:(g:string,k:number)=>stand[g+'-'+k]&&{buffer:{id:g+'-'+k,duration:stand[g+'-'+k].len},loud:stand[g+'-'+k].loud}}
 return {a,node,packs,starts,stopped}
}
// Ride on from the start, or seek straight to second 60: the same voices speak,
// at the same place in their recordings.
{
 const c=course(1),s=new Float32Array(160),speaking=(starts:Start[],now:number)=>starts.filter(x=>x.at<=now&&x.at+x.long!/x.rate>now+.4).map(x=>x.buffer.id+' '+(x.from+(now-x.at)*x.rate).toFixed(2)).sort()
 s[4]=6
 const run=(from:number)=>{
  const w=world(),bed=new Bed(w.a,w.node(),w.packs)
  for(let t=from;t<=60.001;t+=1/60){s[0]=Math.round(t*120);w.a.currentTime=10+t-from;bed.ride(s,c)}
  return speaking(w.starts,w.a.currentTime)
 }
 const through=run(0),seek=run(60),near=run(57.3)
 assert.ok(through.length>=4);assert.deepEqual(seek,through);assert.deepEqual(near,through)
 // Nothing is left when the ride is left.
 const w=world(),bed=new Bed(w.a,w.node(),w.packs)
 for(let i=0;i<60;i++){s[0]=i*2;w.a.currentTime=10+i/60;bed.ride(s,c)}
 bed.clear();assert.equal(w.stopped.length,w.starts.length)
}

// Hush and return, on real rounds.
const faultless:number[]=[],spoilt:number[]=[],sighs:number[]=[]
let puffs=0,strides=0
for(const [site,seed] of [[1,1],[8,2],[10,1]] as const)for(const ride of klass(site,0,8,seed)){
 const run=again(ride),c=ride.c,s=run.s,p=placeOf(c),fx=new Impacts(),reader=new Reader(c),takes=new Takes(),mood:number[]=[],lead:number[]=[]
 const first=c.g.findIndex(g=>g.k)
 let jumped=0,fell=0,last=0,stopped=0,answers=0
 while(!run.finished&&s[0]<ride.ticks){
  const tick=s[0]+1
  run.step(empty(),e=>{
   fx.event(e,c,s);reader.event(e,s)
   if(e.type===3&&!jumped)jumped=e.tick
   if(e.type===3)last=e.tick
   if(e.type===7)stopped++
   if(e.type===5&&s[64+e.index]&&!fell)fell=e.tick
   if(e.type===1&&s[6]>=3&&e.limb===(s[8]>0?3:1))lead.push(e.tick)
  })
  reader.step(s);fx.step(c,s,run.rails);mood[tick]=talk(s,c)
  assert.ok(mood[tick]>=0&&mood[tick]<=1);assert.equal(talk(s,c),mood[tick])
  for(const a of fx.answers.list.splice(0))if(a.kind==='ooh')answers++
 }
 sighs.push(answers)
 assert.ok(first>=0)
 // One is out after two stops at the first fence: no take-off to be quiet for.
 if(!jumped){assert.ok(stopped>1);continue}
 // They talk until he turns to the first fence and are quiet when he takes off.
 assert.ok(Math.max(...mood.slice(1,200))>.6,'No murmur before the round')
 if(!stopped)assert.ok(mood[jumped-90]<.12,'No hush before the first fence')
 if(!s[27]&&s[29]===1){assert.equal(mood[last],0);faultless.push(mood[Math.round((jumped+last)/2)])}
 // After a rail they sit back.
 if(fell&&fell<ride.ticks-900&&!stopped&&mood[fell+40]!==undefined){assert.ok(mood[fell+40]>=mood[fell-2]);spoilt.push(mood[fell+40]-mood[fell-2])}
 // One breath in a stride at a canter, on the leading foreleg, from many takes.
 const breath=fx.hits.filter(h=>h.kind==='breath'),puff=breath.filter(h=>!h.how&&lead.includes(h.tick))
 assert.ok(puff.length>=.97*lead.length&&new Set(puff.map(h=>h.tick)).size===puff.length)
 for(let i=1;i<puff.length;i++)assert.ok(puff[i].tick-puff[i-1].tick>=30)
 puffs+=puff.length;strides+=lead.length
 const used=puff.map(h=>layers(h,takes)[0]);used.forEach((l,i)=>assert.ok(!i||l.take!==used[i-1].take));assert.ok(new Set(used.map(l=>l.take)).size>20)
 // He works harder at the end of a course than at its beginning.
 const work=(a:number,b:number)=>{const x=puff.slice(Math.floor(a*puff.length),Math.floor(b*puff.length));return x.reduce((n,h)=>n+h.work!,0)/x.length}
 assert.ok(work(.8,1)>work(.1,.3)+.05)
 // A snort for every refusal, a grunt now and then, never over a small fence.
 assert.equal(breath.filter(h=>h.how==='snort').length>=stopped,true)
 const grunts=breath.filter(h=>h.how==='grunt').length;assert.ok(grunts<=reader.jumps.length/2)
 assert.ok(p.size>0)
}
assert.ok(faultless.length>1&&spoilt.length>3&&spoilt.every(x=>x>=0)&&spoilt.some(x=>x>.2))
assert.ok(Math.max(...sighs)<=4&&sighs.reduce((a,b)=>a+b)>=sighs.length/3)
console.log({puffs,strides,'oohs in a round':sighs.join(' '),'clear rounds':faultless.length,'rails':spoilt.length})
// Every hush is far below the hooves, and even the full murmur stays under them.
// The loudest murmur stays 8 dB under a hoof (−28), and a hall lies above the open air.
assert.ok(level(hall,1)>level(arena,1)+2)
for(const p of [arena,hall,small]){assert.ok(level(p,1)<=(p.hall?-35.9:-37.9));assert.ok(level(p,.1)<level(p,1)-14&&level(p,.6)<level(p,1)-4)}

// The applause.
const total=(l:Clap[],from:number,to:number)=>10*Math.log10(l.reduce((n,c)=>n+10**(c.db/10)*Math.max(0,Math.min(to,c.at+c.long)-Math.max(from,c.at))/(to-from),1e-9))
const end=(l:Clap[])=>Math.max(...l.map(c=>c.at+c.long)),results:Record<string,Farewell>={clear:{clean:true,faults:0},four:{clean:false,faults:4},eight:{clean:false,faults:8},many:{clean:false,faults:16},out:{clean:false,faults:0,out:true}}
assert.deepEqual(Object.values(results).map(verdict),['clean','four','eight','many','out'])
assert.equal(verdict({clean:false,faults:1}),'four')
const table:Record<string,string>={}
for(const [name,p] of Object.entries({arena,hall,small}))for(let seed=1;seed<40;seed++){
 const l=Object.fromEntries(Object.entries(results).map(([k,o])=>[k,ovation(o,p,seed*977)])),loud=Object.fromEntries(Object.entries(l).map(([k,x])=>[k,total(x,1,5)]))
 assert.deepEqual(ovation(results.clear,p,seed*977),l.clear)
 assert.ok(loud.clear>loud.four+3&&loud.four>loud.eight+1&&loud.eight>loud.many+1&&loud.many>loud.out+1.5,JSON.stringify(loud))
 // A clear round is clapped as far as the gate, wherever there is a stand.
 assert.ok(p.size>.2?end(l.clear)>13&&end(l.clear)<16:end(l.clear)>=6&&end(l.clear)<=9,`${name} clear lasts ${end(l.clear)}`)
 for(const k of ['four','eight','many'])assert.ok(end(l[k])>=6&&end(l[k])<=9,`${name} ${k} lasts ${end(l[k])}`)
 assert.ok(end(l.out)<4.5&&l.out.every(c=>c.group==='one'))
 assert.ok(end(l.clear)>end(l.four)&&end(l.four)>end(l.many))
 // It dies one by one: the blocks have stopped, single hands go on, and no two of
 // the last ones stop together.
 for(const k of ['clear','four','many']){
  const ends=l[k].map(c=>c.at+c.long).sort((a,b)=>a-b),block=Math.max(...l[k].filter(c=>c.group==='clap').map(c=>c.at+c.long),0),alone=l[k].filter(c=>c.group==='one'&&c.at+c.long>block)
  assert.ok(alone.length>=2,`${name} ${k} ${alone.length}`);assert.ok(ends.at(-1)!-ends.at(-2)!>.02)
 }
 for(const x of l.clear){assert.ok(x.take<sizeOf(x.group)&&x.at>=0&&x.rise>0&&x.fall>0&&x.rise+x.fall<=x.long+.01&&Math.abs(x.pan)<=1)}
 // From one corner round: the first block is far on one side, the last on the other.
 const side=l.clear.filter(c=>c.group===(p.mass>.03?'clap':'some')).sort((a,b)=>a.at-b.at)
 assert.ok(Math.abs(side[0].pan)>.5)
 // A lead and a home rider only add. What sounds already is not touched.
 for(const more of [{lead:true},{home:true},{lead:true,home:true}]){
  const big=ovation({...results.clear,...more},p,seed*977);assert.deepEqual(big.slice(0,l.clear.length),l.clear)
  assert.ok(big.length>l.clear.length&&total(big,1,6)>total(l.clear,1,6)+.5&&end(big)<=Math.max(9.1,end(l.clear)))
 }
 table[name]=Object.entries(loud).map(([k,v])=>`${k} ${v.toFixed(0)} dB ${end(l[k]).toFixed(1)} s`).join(', ')
}
console.log(table)
// Only a big place has a mass, only a small one has people one can count.
assert.ok(!ovation(results.clear,arena,5).some(c=>c.group==='some'));assert.ok(ovation(results.clear,small,5).filter(c=>c.group==='one').length>12)

// The call from outside: works when the ride has stopped, adds what is new, does
// not begin twice, and stops softly.
{
 const w=world(),audio=new ArenaAudio();globalThis.fetch=()=>Promise.reject(Error('No network'))
 await audio.build(w.a)
 const groups=new Map<string,any[]>();for(const id of Object.keys(stand)){const cut=id.lastIndexOf('-'),g=id.slice(0,cut);if(!groups.has(g))groups.set(g,[]);groups.get(g)![+id.slice(cut+1)]=w.packs.take(g,+id.slice(cut+1))}
 Object.assign(audio.packs,{groups});const claps=()=>w.starts.filter(x=>/^(clap|some|one|roar)-/.test(x.buffer?.id??'')).length
 const s=new Float32Array(160);s[4]=6;audio.loop(false,s,false,course(1))
 w.starts.length=0;audio.farewell({clean:true,faults:0});const n=claps();assert.ok(n>20)
 w.a.currentTime+=.5;audio.farewell({clean:true,faults:0});assert.equal(claps(),n)
 audio.farewell({clean:true,faults:0,lead:true,home:true});const more=claps();assert.ok(more>n+8)
 // Three names in eight seconds are three applauses, and the second is not taken for the first said again.
 w.a.currentTime+=2.9;audio.farewell({clean:true,faults:0,lead:true,home:true,next:true});assert.ok(claps()>=more+n,'Nobody claps for the second name')
 const all=claps();
 audio.endRide();assert.equal(w.stopped.filter(x=>x<w.a.currentTime+.3).length,0,'The end of the ride cut the applause')
 w.stopped.length=0;audio.dismiss();assert.ok(w.stopped.length>=8&&w.stopped.every(x=>x>w.a.currentTime+1))
 audio.farewell({clean:false,faults:4});assert.ok(claps()>all)
}
assert.ok(biggest(course(1))>0)
console.log('A stand that listens')
