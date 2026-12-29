// What goes wrong in a ride of revision 22 can be heard: every event has its
// sound on its tick, once, louder the worse it is, and older rides have none of
// it. After a fall the stand draws one breath and is quiet. And the sounds of the
// menus: never the same twice, never late, never without a gesture.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {ArenaAudio} from '../../web/audio'
import {Impacts,type Hit,type How} from '../../web/impacts'
import {layers} from '../../web/sound/layers'
import {Takes} from '../../web/sound/takes'
import {burst,ovation,together,wave} from '../../web/sound/ovation'
import {placeOf,sitsUp,talk} from '../../web/sound/place'
import {level} from '../../web/sound/bed'
import {touches,other,type Touch} from '../../web/sound/touch'
import {Run} from '../../web/run'
import {empty,followLine} from '../../web/sim'
import {approach} from '../../web/stride'
import {neutral} from '../../content/horse'
import {Happens as H,St,stateSize} from '../../content/ride-events'
import {coursesAt,stops,visit} from '../../content/circuit'
import {again,dice,klass} from '../show/rides'
import type {Ride} from '../../web/vault'

const index=(k:string)=>JSON.parse(readFileSync(`public/sound/${k}.json`,'utf8')).takes as Record<string,{len:number,loud:number,hit:number}>
const files=Object.assign({},...['rail','hooves','crowd','stand','horse','moments'].map(index)) as ReturnType<typeof index>
const at=(site:number,k=0)=>visit(coursesAt(site)[k],site,0,stops[site].sand)
const turf=at(1),sand=at(8)

// What each event has to bring, and what it is made of.
const wanted:[number,How[],string[]][]=[
 [H.Look,['huff'],['huff']],[H.Spook,['snort','scrape','heave'],['snort','scrape','heave']],[H.Chip,['grunt'],['grunt']],[H.RunOut,['scrape','heave'],['scrape','heave']],
 [H.Stumble,['stagger','scrape','grunt','swing'],['thud','scrape','grunt','swing']],[H.Slip,['skid'],['skid']],[H.StirrupLost,['swing'],['swing']],[H.StirrupFound,['heave'],['heave']],
 [H.Unseated,['heave','swing'],['heave','swing']],[H.RiderFall,['heave','swing'],['heave','swing']],[H.Buck,['grunt','heave'],['grunt','heave']]
]
const state=(more:Record<number,number>={})=>{const s=new Float32Array(stateSize);s[0]=900;s[4]=6;s[6]=3;s[15]=15;s[19]=-1;s[20]=s[24]=2;s[21]=30;s[St.Tank]=.8;for(const [k,v] of Object.entries(more))s[+k]=v;return s}
const loud=(h:Hit)=>{const l=layers(h,new Takes())[0];return 20*Math.log10(h.level)+l.level}
for(const c of [turf,sand])for(const [type,hows,groups] of wanted){
 const at=(value:number,side=1)=>{const fx=new Impacts(),s=state();fx.event({tick:900,type,index:2,value,limb:type===H.Stumble?3:-1,plane:-1,u:0,v:0,side},c,s);return fx.hits}
 const weak=at(.25),hard=at(.9)
 assert.deepEqual(weak.map(h=>h.how).filter(Boolean),hows,`event ${type}`);assert.ok(weak.every(h=>h.tick===900))
 const heard=weak.flatMap(h=>layers(h,new Takes()).map(l=>l.group.replace(/sand$/,'')))
 for(const g of groups)assert.ok(heard.includes(g),`${type} without ${g}: ${heard}`)
 for(const h of hard)for(const l of layers(h,new Takes()))assert.ok(files[l.group+'-'+l.take],l.group+' '+l.take)
 // On sand it is sand.
 if(hows.includes('scrape')||hows.includes('skid'))assert.ok(weak.flatMap(h=>layers(h,new Takes())).some(l=>/^(scrape|skid)/.test(l.group)&&l.group.endsWith('sand')===(c===sand)))
 // Louder with value, where there is one.
 if(![H.RunOut,H.StirrupLost,H.StirrupFound,H.RiderFall].includes(type as never))assert.ok(loud(hard[0])>loud(weak[0])+2,`event ${type} ${loud(weak[0])} ${loud(hard[0])}`)
 // From the side on which it happens.
 if([H.Spook,H.RunOut,H.Slip,H.StirrupLost,H.Unseated].includes(type as never)){const pan=(side:number)=>at(.6,side).find(h=>h.how===hows.find(x=>x!=='snort'))!.pan;assert.ok(pan(1)>.2&&pan(-1)<-.2)}
}
// A refusal: from a walk only the snort, at speed one long scrape that falls off and ends with a thud when he stands.
for(const c of [turf,sand]){
 const g=c.g[2],at=(speed:number,side?:number,far=2)=>{const fx=new Impacts();fx.event({tick:900,type:7,index:2,value:0,limb:-1,plane:-1,u:0,v:0,side},c,state({1:g.p[0]-far*g.d[0],2:g.p[1]-far*g.d[1],4:speed}));return fx.hits}
 assert.deepEqual(at(2).map(h=>h.how),['snort']);assert.deepEqual(at(6,1).map(h=>h.how),['snort']);assert.deepEqual(at(6,undefined,-1.5).map(h=>h.how),['snort']);assert.deepEqual(at(6).map(h=>h.how),['snort','plough','brace'])
 const hit=at(6)[1],l=layers(hit,new Takes()),drag=l.filter(x=>/^(skid|scrape)/.test(x.group)),down=l.find(x=>x.group==='thud')!
 assert.ok(drag.length>1&&drag.every((x,i)=>x.group.endsWith('sand')===(c===sand)&&(!i||x.after>drag[i-1].after&&x.level<drag[i-1].level&&x.rate<drag[i-1].rate)))
 assert.ok(down.after===hit.late&&drag.every(x=>x.after<down.after));for(const x of l)assert.ok(files[x.group+'-'+x.take],x.group+' '+x.take)
 assert.ok(at(7)[1].late!>0&&at(3.2)[1].level<hit.level)
}
// A stumble that costs an iron and nearly the seat, in one tick: the iron rings once.
{
 const fx=new Impacts(),s=state()
 for(const [type,value] of [[H.Stumble,.9],[H.Unseated,.7],[H.StirrupLost,1]])fx.event({tick:900,type,index:-1,value,limb:1,plane:-1,u:0,v:0,side:-1},turf,s)
 for(const how of ['swing','heave','stagger','scrape','grunt'])assert.equal(fx.hits.filter(h=>h.how===how).length,1,how)
}
// The rail from 22 on. Two feet are one blow, what comes after the fall of the rail
// is a tap or nothing, and the force follows the depth.
{
 const blow=(list:[number,number,number][],t:number)=>{const fx=new Impacts();for(const [tick,limb,value] of list){const s=state({0:tick,[64+3]:tick<Math.abs(t)?0:t});fx.event({tick,type:5,index:3,value,limb,plane:0,u:0,v:0},turf,s)}return fx.hits}
 const names=(l:Hit[])=>l.map(h=>h.kind+(h.how??''))
 assert.deepEqual(names(blow([[900,1,.05],[900,3,.05]],-900)),['wood','cup'])
 assert.deepEqual(names(blow([[900,1,.05],[905,3,.09]],-900)),['wood','cup','woodtap'])
 assert.deepEqual(names(blow([[900,1,.05],[933,0,.3],[934,2,.4]],-900)),['wood','cup'])
 assert.deepEqual(names(blow([[900,1,.02],[901,3,.02]],0)),['wood']);assert.deepEqual(names(blow([[900,1,.2]],0)),['woodrap'])
 // The first foot only rubs and the second one, a tick later, throws the rail.
 assert.deepEqual(names(blow([[899,2,.003],[900,0,.06]],-900)),['wood','wood','cup'])
 const f=(v:number)=>blow([[900,1,v]],-900)[0].force!
 assert.ok(f(.034)<.1&&f(.06)>.2&&f(.06)<.4&&f(.13)>.6&&f(.13)<.8&&f(.3)>.9&&f(1.2)<=1)
}

// A rider with an unsteady hand, on the riding of today and on the one before it, on
// which he fell off far more often.
const cores=[22,23].map(v=>new WebAssembly.Module(readFileSync(new URL(`../../public/ride${v}.wasm`,import.meta.url))))
function rough(i:number,version:number){
 const site=[1,8,10,5][i%4],c=at(site,i%3),r=dice(i*77+3),bell=()=>(r()+r()+r()+r()-2)*1.2,wild=.1+.25*(i%5)/4,weak=Object.fromEntries(Object.keys(neutral).map(k=>[k,22])) as unknown as typeof neutral
 const run=new Run(cores[version-22],c,i%3,0,0,0,undefined,{version,mount:i>>1&1?weak:neutral})
 let w=0,aimed=-1,early=0,rush=0
 while(!run.finished&&run.s[0]<20000){
  const m=empty(),s=run.s;if(s[5]<3&&s[0]%8===0)m[5]=1
  w+=-.02*w+wild*bell()*.12;m[0]=Math.max(-1,Math.min(1,followLine(s,run.path,run.j)+w));m[1]=Math.max(-1,Math.min(1,.4+rush))
  const a=approach(c,s);if(a&&s[19]<0){if(a.index!==aimed){aimed=a.index;early=wild*bell();rush=wild*3*bell()}if(a.left/Math.max(1,s[4])<.2+early&&s[23]<=0)m[5]|=8}
  run.step(m)
 }
 run.finish(run.finished?0:6);return run.rec
}
const count:Record<string,number>={}
let swings=0,strides=0,falls=0
for(const [i,version] of [[2,22],[1,22],[73,22],[8,22],[13,22],[21,22],[33,22],[26,23],[41,23],[56,23],[61,23]]){
 const ride=rough(i,version),run=new Run(cores[version-22],ride.c,ride.horse,ride.help,ride.fatigue,ride.start,ride),s=run.s,c=ride.c,fx=new Impacts(),takes=new Takes(),said:typeof fx.answers.list=[]
 const events:{tick:number,type:number,value:number}[]=[],lost=new Set<number>(),mood:number[]=[];let down=0
 const step=(to:number,sink:typeof said)=>{while(!run.finished&&s[0]<to){run.step(empty(),e=>{fx.event(e,c,s);if(sink===said)events.push({tick:e.tick,type:e.type,value:e.value});if(sink===said&&e.type===H.RiderFall)down=e.tick;if(e.type===1&&e.limb===3&&(s[St.Irons]||s[St.Down]))lost.add(e.tick)});fx.step(c,s,run.rails);sink.push(...fx.answers.list.splice(0));mood[s[0]]=talk(s,c)}}
 step(ride.ticks,said)
 const hits=fx.hits.slice(),plays=(l:Hit[])=>l.filter(h=>h.how).map(h=>[h.tick,h.kind,h.how,h.level.toFixed(4),...layers(h,takes).map(x=>x.group+x.take)].join(' '))
 // At least one sound for each event on its tick, and none of them twice.
 for(const e of events){
  const want=wanted.find(w=>w[0]===e.type);if(!want)continue
  count[want[0]]=(count[want[0]]??0)+1
  for(const how of want[1])assert.equal(hits.filter(h=>h.tick===e.tick&&h.how===how).length,1,`${how} of event ${e.type} at ${e.tick}`)
 }
 // No take sounds twice in one moment: that would only be louder.
 const twice=new Set<string>();for(const h of hits)for(const l of layers(h,takes)){const id=h.tick+l.group+l.take;assert.ok(!twice.has(id),`${l.group} ${l.take} twice at ${h.tick}`);twice.add(id)}
 // The empty iron: once or twice a stride, never on the beat, and only while it is lost.
 const own=hits.filter(h=>h.how==='swing'&&!events.some(e=>e.tick===h.tick&&[H.Stumble,H.Unseated,H.StirrupLost,H.RiderFall].includes(e.type as never)))
 swings+=own.length;strides+=lost.size
 let open=0;for(const h of own){const was=events.filter(e=>e.tick<=h.tick&&[H.StirrupLost,H.StirrupFound,H.RiderFall].includes(e.type as never));open=was.reduce((n,e)=>e.type===H.StirrupFound?n-1:e.type===H.RiderFall?9:n+1,0);assert.ok(open>0,`An iron rings at ${h.tick} and none is lost`)}
 if(down){
  falls++
  const body=hits.filter(h=>h.how==='body');assert.equal(body.length,1);const after=body[0].tick-down+120*(body[0].late??0);assert.ok(after>=55&&after<=66,`He is on the ground after ${after} ticks`)
  // One breath, and then nothing at all, until he sits up: then warm hands, and low voices.
  const words=said.filter(x=>x.tick>=down);assert.deepEqual(words.map(x=>x.kind+x.force),['gasp1','cheer0']);assert.ok(Math.abs(words[1].tick-down-120*sitsUp)<3);for(let t=down+1;t<down+300;t++)assert.equal(mood[t],0);assert.ok(mood[ride.ticks-1]<.5)
 }
 // Back by six seconds and on again: the same sounds with the same takes. What a
 // stride before the jump in time began is the one thing that is missing.
 const first=plays(hits),from=Math.max(1,ride.ticks-720)
 fx.clear();fx.hits.length=0;run.seek(from);step(ride.ticks,[])
 const late=(l:string[])=>l.filter(x=>+x.split(' ')[0]>from+75);assert.deepEqual(late(plays(fx.hits)),late(first))
}

assert.ok(falls>=2&&swings>10&&swings/strides>.9&&swings/strides<2,`${swings} swings in ${strides} strides`)
assert.ok([H.Look,H.Spook,H.Chip,H.Stumble,H.Slip,H.StirrupLost,H.StirrupFound,H.Unseated,H.RiderFall].every(t=>count[t]>0),JSON.stringify(count))
console.log('Events that are heard',count,'an empty iron',(swings/strides).toFixed(2),'times a stride')

// Rides before 22 know nothing of it. And the stand claps twice before the
// finish at most: at the first combination that stays up, and after the last fence
// of a clear round, never after a mistake there.
let ends=0,doubles=0
for(const [site,seed] of [[1,1],[8,2]] as const)for(const ride of klass(site,0,8,seed)){
 const run=again(ride as Ride),s=run.s,c=ride.c,fx=new Impacts(),said:typeof fx.answers.list=[]
 while(!run.finished&&s[0]<ride.ticks){run.step(empty(),e=>fx.event(e,c,s));fx.step(c,s,run.rails);said.push(...fx.answers.list.splice(0))}
 // A refusal is heard in every ride, however old it is.
 assert.ok(fx.hits.every(h=>!h.how||['snort','grunt','push','land','plough','brace'].includes(h.how)))
 const cheers=said.filter(x=>x.kind==='cheer'),last=cheers.filter(x=>x.force===1)
 assert.ok(cheers.length-last.length<=1);doubles+=cheers.length-last.length
 if(ride.result.status===1){assert.equal(last.length,ride.result.score===0||!ride.events.some(e=>[5,7].includes(e.type)&&s[27]>0)?1:0);ends+=last.length;for(const x of last)assert.ok(x.tick<ride.ticks)}
}
assert.ok(ends>1&&doubles>3);console.log({'last fences':ends,'first doubles':doubles})
for(const c of [turf,sand,at(10)]){
 const p=placeOf(c),end=(l:ReturnType<typeof burst>)=>Math.max(...l.map(x=>x.at+x.long)),sum=(l:ReturnType<typeof burst>)=>10*Math.log10(l.reduce((n,x)=>n+10**(x.db/10),0))
 for(let seed=1;seed<30;seed++){
  const small=burst(false,p,seed*977),big=burst(true,p,seed*977),all=ovation({clean:true,faults:0},p,seed*977)
  assert.deepEqual(burst(true,p,seed*977),big);
  // The answer on the lap stands above the hands that clap in time, begins in front of him and is over before he may greet again.
  {const one=wave(1,p,seed*977),four=wave(4,p,seed*977),hands=together(p,.6,40,seed).claps.filter(x=>x.at<1),over=p.near>.5?0:1;assert.ok(sum(one)>sum(hands)+over&&sum(one)>sum(big)+1.9&&sum(four)>sum(one)+2,`${sum(one)} ${sum(hands)} ${sum(big)}`);assert.ok(end(one)<5.2&&one.every(x=>x.at>.2)&&one[0].pan===0)}
  assert.ok(sum(big)>sum(small)+2&&sum(all)>sum(big)+2);assert.ok(end(small)<3.6&&end(big)<5)
  for(const x of [...small,...big])assert.ok(files[x.group+'-'+x.take]&&x.rise+x.fall<=x.long+.01&&x.at>=0)
 }
 assert.ok(level(p,1)-level(p,.02)>=19)
}

// The desk around it, without any sound.
const world=async()=>{
 const starts:{at:number,id:string}[]=[],param=()=>({value:0,setTargetAtTime(){},setValueAtTime(){},exponentialRampToValueAtTime(){},setValueCurveAtTime(){},cancelScheduledValues(){}})
 const node=():any=>{const n:any={connect:(x:any)=>x,disconnect(){},getChannelData:()=>new Float32Array(8),copyToChannel(){}};for(const k of ['gain','pan','frequency','Q','delayTime','playbackRate','threshold','knee','ratio','attack','release'])n[k]=param();n.start=function(at=0){starts.push({at,id:this.buffer?.id??''})};n.stop=()=>{};return n}
 const a:any=new Proxy({currentTime:10,sampleRate:8,state:'running',destination:node()} as any,{get:(t,k)=>k in t?t[k]:typeof k==='string'&&k.startsWith('create')?(_c:number,n:number)=>({...node(),getChannelData:()=>new Float32Array(n||8)}):undefined})
 globalThis.fetch=()=>Promise.reject(Error('No network'));const audio=new ArenaAudio();await audio.build(a)
 const groups=new Map<string,any[]>(),all={...files,...index('menu')}
 for(const [id,t] of Object.entries(all)){const k=id.lastIndexOf('-'),g=id.slice(0,k);if(!groups.has(g))groups.set(g,[]);groups.get(g)![+id.slice(k+1)]={buffer:{id,duration:t.len},loud:t.loud}}
 Object.assign(audio.packs,{groups});return {a,audio,starts}
}
{
 const {a,audio,starts}=await world(),s=state({29:8});starts.length=0
 audio.loop(false,s,false,turf);const before=starts.filter(x=>/^(clap|some|one|roar|blow)-/.test(x.id)).length
 // The ride of a rider who fell ends without a hand, whatever the page says.
 audio.signal({tick:900,type:11,index:0,value:0,limb:-1,plane:-1,u:0,v:0},turf,s);audio.farewell({clean:false,faults:4,out:true})
 assert.equal(starts.filter(x=>/^(clap|some|one|roar|blow)-/.test(x.id)).length,before)
 audio.clear();audio.farewell({clean:true,faults:0});assert.ok(starts.filter(x=>x.id.startsWith('clap')).length>5)
}
// The eye can ask how many claps in time the ear has had: from the start of the music, late by what the
// loudspeaker takes, and no more once they have stopped.
{
 const {a,audio}=await world();assert.equal(audio.claps,undefined);a.baseLatency=.05
 const beat=.4,stop=audio.inTime(turf,beat,40,3,a.currentTime+1)!;assert.ok(audio.claps!<-2)
 a.currentTime+=1+4*beat;assert.ok(Math.abs(audio.claps!-(4-audio.advance()/beat))<1e-6&&audio.advance()>=.05)
 stop();assert.equal(audio.claps,undefined)
}
{
 const {a,audio,starts}=await world(),menu=index('menu'),limit:Record<Touch,number>={slide:.21,press:.1,page:.19,paper:.221,back:.19}
 for(const kind of Object.keys(touches) as Touch[]){
  const own=Object.keys(menu).filter(k=>k.startsWith(kind+'-'));assert.ok(own.length>=4,kind);assert.ok(own.every(k=>menu[k].len<=limit[kind]),`${kind} is too long`)
  // Its first tenth of a second is where one hears it: the sound is there at once.
  starts.length=0;let was=''
  for(let k=0;k<60;k++){a.currentTime+=.2;audio.touch(kind);const x=starts.at(-1)!;assert.equal(starts.length,k+1);assert.ok(x.at-a.currentTime<.03&&x.id.startsWith(kind+'-'));assert.notEqual(x.id,was);was=x.id}
  assert.equal(new Set(starts.map(x=>x.id)).size,own.length)
  audio.touch(kind);assert.equal(starts.length,60,'Two at once')
  a.currentTime+=1;a.state='suspended';audio.touch(kind);assert.equal(starts.length,60,'A sound before the first gesture');a.state='running'
 }
 new ArenaAudio().touch('press')
 for(let n=2;n<8;n++)for(let k=0;k<n;k++)for(let d=0;d<1;d+=.09)assert.ok(other(k,n,d)!==k&&other(k,n,d)<n)
}
console.log('Quiet after a fall, and the menus')
