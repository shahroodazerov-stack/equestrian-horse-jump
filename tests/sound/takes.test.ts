// The recorded takes: which one plays, on which bus, and that a class of whole
// rounds has every sound once. The files themselves are checked in a browser by
// tests/sound/packs.mjs.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {ArenaAudio,busOf,type Heard} from '../../web/audio'
import {Impacts,timbres,type Hit} from '../../web/impacts'
import {Takes,mix} from '../../web/sound/takes'
import {layers,chorus} from '../../web/sound/layers'
import {Answers,people} from '../../web/sound/answers'
import {Reader} from '../../web/show/moments'
import {empty} from '../../web/sim'
import {klass,again} from '../show/rides'
import {coursesAt,stops,visit} from '../../content/circuit'
import {schooling,xc} from '../../content/courses'
import {setWorld} from '../../web/physics/module'
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')))

// Never the same take twice in a row, in whatever order the moments are visited,
// and always the same take for the same moment.
{
 let n=0
 for(const [count,first] of [[12,0],[5,0],[5,11],[10,0],[6,0]]){
  const t=new Takes(),ticks=Array.from({length:400},(_,i)=>mix(i*31+count)%90000).filter((x,i,a)=>a.indexOf(x)===i)
  const got=new Map(ticks.map(tick=>[tick,t.pick('rub',tick,count,first)]))
  const inOrder=[...ticks].sort((a,b)=>a-b).map(tick=>got.get(tick)!)
  inOrder.forEach((x,i)=>{assert.ok(x>=first&&x<first+count);assert.notEqual(x,inOrder[i-1]);n++})
  for(const tick of ticks)assert.equal(t.pick('rub',tick,count,first),got.get(tick))
  assert.equal(new Set(inOrder).size,count)
  // The same ride again from the same start keeps them, another one starts afresh.
  t.start(-1);assert.equal(t.pick('rub',ticks[0],count,first),got.get(ticks[0]))
  t.start(240);t.start(240)
 }
 console.log('Takes without a repeat',n)
}

const files=Object.assign({},...['rail','hooves','crowd','stand','horse','moments'].map(k=>JSON.parse(readFileSync(`public/sound/${k}.json`,'utf8')).takes)) as Record<string,{loud:number}>
const has=(g:string,k:number)=>assert.ok(files[g+'-'+k],`No take ${g} ${k}`)
const feet=['grass','sand','earth','water']
let onWall=0,rounds=0,refusals=0,rubs=0,knocks=0,falls=0,answers=0,contacts=0
const heavy:number[]=[],light:number[]=[]
for(const [site,seed] of [[2,2],[8,2],[3,2]] as const)for(const ride of klass(site,0,10,seed)){
 const run=again(ride),c=ride.c,s=run.s,fx=new Impacts(),reader=new Reader(c),takes=new Takes()
 const events:{type:number,tick:number,index:number,plane:number,limb:number,down:boolean}[]=[],due:typeof fx.answers.list=[]
 while(!run.finished&&s[0]<ride.ticks){
  run.step(empty(),e=>{
   fx.event(e,c,s);reader.event(e,s)
   if(e.type===1||e.type===5)events.push({type:e.type,tick:e.tick,index:e.index,plane:e.plane,limb:e.limb,down:e.type===5&&s[64+e.index]===(e.plane?e.tick:-e.tick)})
  })
  reader.step(s);fx.step(c,s,run.rails);due.push(...fx.answers.list.splice(0))
 }
 rounds++
 const list=fx.hits.map(h=>({h,l:layers(h,takes)})),of=(g:string)=>list.filter(x=>x.l.some(l=>l.group===g))
 for(const {h,l} of list)for(const p of l){
  has(p.group,p.take)
  assert.ok(p.after>=0&&p.after<.1+(h.late??0)&&p.rate>.68&&p.rate<1.4&&Number.isFinite(p.level)&&h.level>=0)
 }
 // One blow for every touch, on its tick: a knock and a cup if the rail comes
 // down, a rub and a rattle if it stays.
 const touch=events.filter(e=>e.type===5),down=touch.filter(e=>e.down),up=touch.filter(e=>!e.down)
 assert.deepEqual(of('knock').map(x=>x.h.tick),down.map(e=>e.tick));assert.deepEqual(of('loose').map(x=>x.h.tick),down.map(e=>e.tick))
 assert.deepEqual(of('rub').map(x=>x.h.tick),up.map(e=>e.tick));assert.deepEqual(of('rattle').map(x=>x.h.tick),up.map(e=>e.tick))
 // Every fallen rail lands once, bounces as its motion says and rolls out once.
 const ground=c.circuit!.sand?'sand':'grass',at=(g:string)=>of(g).map(x=>x.h.tick).sort((a,b)=>a-b)
 // One that slips out of its cups and stays on the wall below it counts as down as well, and never meets the ground.
 const fell=down.map(e=>({e,m:run.rails.get(e.plane?e.tick:-e.tick)!})),lies=fell.filter(({m})=>!m.sounds.length)
 for(const {e,m} of lies){const g=c.g[e.index],at=run.rails.at(e.index,0,e.tick+m.duration*120)!;assert.ok(g.style===4&&at.y>g.h-.1&&at.y<g.h-.03&&Math.abs(at.z)<.12,`fence ${e.index}: a pole hangs in the air`)}
 onWall+=lies.length
 const motion=fell.filter(({e,m})=>m.sounds.length&&e.tick+m.sounds.at(-1)!.age<=ride.ticks)
 const planned=(pick:(n:{age:number}[])=>{age:number}[])=>motion.flatMap(({e,m})=>pick(m.sounds).map(x=>e.tick+x.age)).sort((a,b)=>a-b)
 // A plank lies flat at once: a slap on the ground each time, and it never rolls.
 const pole=(n:{age:number,flat?:boolean}[])=>n.filter(x=>!x.flat)
 assert.deepEqual(at('fall'+ground),planned(n=>pole(n.slice(0,1))));assert.deepEqual(at('hop'+ground),planned(n=>n.filter((x,k)=>k||(x as {flat?:boolean}).flat)));assert.deepEqual(at('roll'+ground),planned(n=>pole(n.slice(-1))))
 for(const other of ground==='sand'?['fallgrass','hopgrass','rollgrass']:['fallsand','hopsand','rollsand'])assert.equal(of(other).length,0)
 // One foot for every contact.
 const steps=list.filter(x=>feet.includes(x.h.kind)&&x.h.how!=='slap')
 assert.deepEqual(steps.map(x=>[x.h.tick,x.h.limb]),events.filter(e=>e.type===1).map(e=>[e.tick,e.limb]))
 for(const x of steps)assert.equal(x.l.length,1)
 assert.ok(steps.every(x=>x.l[0].group===(x.h.kind==='water'?'water':ground==='sand'?'sand':'turf')))
 // No group ever repeats itself.
 const last=new Map<string,number>()
 for(const {l} of list)for(const p of l){assert.notEqual(last.get(p.group),p.take,p.group);last.set(p.group,p.take)}
 // The stand: a quarter to six tenths of a second later, one voice at a time.
 const told=reader.moments.filter(m=>['rub','knock','clear','stop'].includes(m.kind)),oohs=due.filter(x=>x.kind==='ooh'),bad=(k:string)=>k==='knock'||k==='stop'
 due.forEach((x,i)=>{
  assert.ok(told.some(m=>(x.kind==='groan')===bad(m.kind)&&(x.kind!=='ooh'&&x.kind!=='stir'||m.kind==='clear')&&x.tick-m.tick>=30&&x.tick-m.tick<=72),`Nothing to ${x.kind} at`)
  assert.ok(!i||x.tick-due[i-1].tick>=20)
  if(i&&x.kind===due[i-1].kind)assert.ok(x.tick-due[i-1].tick>=80)
  for(const v of chorus(x,takes))has(v.group,v.take)
 })
 // For what was brave and went well, and never at one fence after another.
 assert.ok(oohs.length<=4);oohs.forEach((x,i)=>assert.ok(!i||x.tick-oohs[i-1].tick>420))
 for(const m of told.filter(m=>bad(m.kind)&&(m.kind==='stop'||m.tick+66<ride.ticks)))assert.ok(due.some(x=>x.kind==='groan'&&Math.abs(x.tick-m.tick)<180),'A rail or a refusal without an answer')
 // Back to the middle and on again: the same sounds, the same takes.
 const blow=touch.at(-1)
 if(blow){
  const from=Math.max(1,blow.tick-300),then=list.filter(x=>x.h.tick>from+60&&!['breath','leather','buckle','scuff'].includes(x.h.kind)&&x.h.tick<blow.tick+200)
  fx.clear();run.seek(from)
  while(!run.finished&&s[0]<Math.min(ride.ticks,blow.tick+199)){run.step(empty(),e=>fx.event(e,c,s));fx.step(c,s,run.rails)}
  const now=fx.hits.filter(h=>h.tick>from+60&&!['breath','leather','buckle','scuff'].includes(h.kind)).map(h=>({h,l:layers(h,takes)}))
  assert.deepEqual(now.map(x=>[x.h.tick,x.h.kind,x.h.nth,x.l]),then.map(x=>[x.h.tick,x.h.kind,x.h.nth,x.l]))
 }
 for(const e of touch)((e.down?heavy:light)).push(list.find(x=>x.h.kind==='wood'&&x.h.tick===e.tick)!.h.force!)
 refusals+=told.filter(m=>m.kind==='stop').length;rubs+=up.length;knocks+=down.length;falls+=motion.length;answers+=due.length;contacts+=steps.length
}
assert.ok(rubs>10&&knocks>10&&falls>8&&answers>12&&refusals>3)
assert.ok(onWall<=knocks/20,`${onWall} poles stay on their wall`)
console.log({rounds,contacts,rubs,knocks,falls,refusals,answers})

// A harder blow is louder and comes from the heavier end of the group.
{
 const blow=(force:number):Hit=>({kind:'wood',tick:4000,level:.09+.19*force,sample:0,pan:0,limb:1,rate:1,force,down:true})
 const [soft]=layers(blow(.05),new Takes()),[hard]=layers(blow(1),new Takes())
 assert.ok(hard.take>soft.take&&hard.cut!>soft.cut!)
}
// Wet ground lies over the dry step, further the wetter. A bridge and a road
// have their own takes as soon as a course says where they are.
{
 const foot=(o:Partial<Hit>):Hit=>({kind:'grass',tick:900,level:.2,sample:3,pan:0,limb:2,rate:1,...o}),groups=(o:Partial<Hit>)=>layers(foot(o),new Takes()).map(l=>l.group)
 assert.deepEqual(groups({}),['turf']);assert.deepEqual(groups({wet:.5}),['turf','wet']);assert.deepEqual(groups({kind:'sand',wet:1}),['sand','wet'])
 assert.deepEqual(groups({kind:'earth',grassMix:.25}),['turf','sand']);assert.deepEqual(groups({kind:'water'}),['water'])
 assert.deepEqual(groups({base:'bridge'}),['wood']);assert.deepEqual(groups({base:'road'}),['road'])
 const wet=(w:number)=>layers(foot({wet:w}),new Takes()).find(l=>l.group==='wet')!.level
 assert.ok(wet(.3)<wet(.6)&&wet(.6)<wet(1))
 const fx=new Impacts(),s=new Float32Array(160);s[15]=15;s[4]=6;s[19]=-1;s[0]=100
 const e={tick:100,type:1,index:0,value:6,limb:1,plane:0,u:0,v:0}
 // The practice round is ridden at home, on sand.
 fx.event(e,schooling,s);fx.wetness=.7;fx.event(e,schooling,s)
 const [dry,damp]=fx.hits.filter(h=>h.kind==='sand');assert.equal(dry.wet,undefined);assert.equal(damp.wet,.7)
}
// A stadium and a hall are full, a field is not.
{
 const size=(site:number)=>people(visit(coursesAt(site)[0],site,0,stops[site].sand))
 assert.ok(size(5)===1&&size(8)===1&&size(1)>.7&&size(20)<.5&&people(xc)<size(20)&&people(schooling)===0)
 assert.ok(stops.every((_,i)=>size(i)>0&&size(i)<=1))
}
// Each kind of sound on its own bus, with the packs and without them.
{
 const node=()=>{
  const param={value:0,setTargetAtTime(){},setValueAtTime(){},exponentialRampToValueAtTime(){}}
  const n:any={to:undefined,connect(x:any){n.to??=x;return x},disconnect(){},start(){},stop(){},getChannelData:()=>new Float32Array(8),copyToChannel(){}}
  for(const k of ['gain','pan','frequency','Q','delayTime','playbackRate','threshold','knee','ratio','attack','release'])n[k]={...param}
  return n
 }
 const context=()=>new Proxy({currentTime:1,sampleRate:8,state:'running',destination:node()} as any,{get:(t,k)=>k in t?t[k]:typeof k==='string'&&k.startsWith('create')?(_c:number,n:number)=>({...node(),getChannelData:()=>new Float32Array(n||8)}):undefined})
 globalThis.fetch=()=>Promise.reject(Error('No network'))
 for(const packs of [false,true]){
  const audio=new ArenaAudio(),heard:Heard[]=[]
  await audio.build(context())
  if(packs){
   const groups=new Map<string,{buffer:unknown,loud:number}[]>()
   for(const [id,t] of Object.entries(files)){const [g,k]=id.split('-');if(!groups.has(g))groups.set(g,[]);groups.get(g)![+k]={buffer:{id},loud:t.loud}}
   Object.assign(audio.packs,{groups})
  }
  audio.heard=h=>heard.push(h)
  const own=(audio as unknown as {channels:Record<string,unknown>}).channels,reached:unknown[]=[],strike=audio.strike
  audio.strike=function(a,h,b,at,dest){reached.push(dest);strike.call(this,a,h,b,at,dest)}
  for(const kind of timbres){
   heard.length=reached.length=0
   audio.schedule([{kind,tick:700,level:.2,sample:1,pan:.1,limb:1,rate:1,nth:0,on:'grass',last:true}],()=>[2])
   assert.ok(heard.length)
   for(let i=0;i<heard.length;i++){assert.equal(heard[i].bus,busOf(kind));assert.equal(reached[i],own[busOf(kind)]);assert.ok(heard[i].at>=2)}
   const recorded=packs
   assert.equal(heard.some(h=>h.sound.startsWith(kind+' 1')),!recorded,kind)
  }
  for(const kind of ['breath','leather','buckle'] as const)assert.equal(busOf(kind),'horse')
  heard.length=0
  audio.respond([{tick:900,kind:'groan',size:.9,force:1,again:false}],()=>[3])
  // No computed crowd: without the pack the stand is as quiet as it was.
  assert.equal(heard.length,packs?4:0)
  assert.ok(heard.every(h=>h.bus==='space'));assert.equal(new Set(heard.map(h=>h.sound)).size,heard.length)
 }
}
// A rider on the ground takes the breath of a stand that was about to groan.
{
 const a=new Answers(),c=visit(coursesAt(1)[0],1,0,stops[1].sand),s=new Float32Array(128),said:string[]=[]
 const at=(tick:number,...kinds:string[])=>{(a as any).reader={c,event(){},step(){},take:()=>kinds.splice(0).map(kind=>({kind,tick,value:0}))};s[0]=tick;a.step(c,s);said.push(...a.list.splice(0).map(x=>x.kind+x.force))}
 at(1000,'stop');for(let i=1001;i<1020;i++)at(i);at(1020,'fall');for(let i=1021;i<1200;i++)at(i)
 assert.deepEqual(said,['gasp1'])
}
console.log('Buses, wet ground, full and empty stands')
