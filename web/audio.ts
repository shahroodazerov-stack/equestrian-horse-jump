import {readyEcho,reflections} from './reflections'
import {competitionBell} from './bell'
import {Freestyle,type Figure} from './music/freestyle'
import {Programme} from './music/programme'
import {Course} from '../content/courses'
import {atHome} from '../content/home'
import {RideEvent} from './sim'
import {fieldAudio} from './fieldAudio'
import {Impacts,RideClock,Hit} from './impacts'
import {voice,rate} from './voices'
import {SlowClock,slowed} from './sound/slow'
import type {Settings} from './controls'
import {Packs,type PackName} from './sound/pack'
import {Takes,mix} from './sound/takes'
import {layers,chorus,type Layer} from './sound/layers'
import type {Answer} from './sound/answers'
import {Bed} from './sound/bed'
import {Nature} from './sound/nature'
import {Along,brush,closeOf,free,shelter,type Place} from './sound/rooms'
import {Walls} from './sound/walls'
import {worldOf} from './sound/world'
import type {Sight} from './sound/sights'
import type {Flock} from './sound/flight'
import {Sounding,awake} from './sound/sounding'
import {ovation,burst,wave,stir,together,relief,verdict,Ovation,type Farewell} from './sound/ovation'
import {together as wellJumped} from './sound/ear'
import {touches,rest,other,type Touch} from './sound/touch'
import {placeOf,sitsUp} from './sound/place'
import type {Lungs} from './sound/lungs'
import {plain,treads,type Tread} from './sound/tread'
import {St} from '../content/ride-events'
export type {Farewell}
type Bus='ground'|'horse'|'space'|'bell'|'cue'
import {measure} from './score'
// While stride.wav is loading (or unavailable), match the level and
// duration of the recorded takes. Process each cached voice just once.
// A late download takes effect at the next contact, never mid-strike.
function fallback(h:Hit){
 const pcm=voice(h.kind,h.sample)
 // Smoothing amount, decay time in milliseconds and level are
 // fitted to the mean attack and energy of each recorded group.
 let amount:number,ms:number,gain:number
 switch(h.kind){
  case 'grass':amount=.08;ms=21;gain=h.light?1.4:1.48;break
  case 'sand':amount=.093;ms=54;gain=h.light?1.05:1.11;break
  case 'earth':amount=.67;ms=44;gain=h.light?.95:1;break
  case 'scuff':amount=.255;ms=h.turf?37:138;gain=h.turf?.25:.28;break
  case 'leather':amount=.109;ms=0;gain=.53;break
  case 'buckle':amount=.58;ms=24;gain=.22;break
  case 'breath':amount=.14;ms=237;gain=h.sample<4?6.1:7.9;break
  default:return pcm
 }
 const span=ms*rate/1000
 let lo=0,air=0
 for(let i=0;i<pcm.length;i++){
  lo+=amount*(pcm[i]-lo)
  const u=span?i/span:0
  // A breath swells gradually, while a hoof or buckle decays.
  let value=lo/(1+u*u)
  if(h.kind==='breath'){
   air+=amount*(lo-air)
   value=air*Math.min(1,u**1.7)
  }
  pcm[i]=gain*value*Math.min(1,(pcm.length-1-i)/128)
 }
 return pcm
}
// How much the ring is raised before the compressor. The clicks of the menu and
// the calls to the rider get half of it.
const lifted=3.5
// Who sits on him hears him before anybody else: his feet, his breath and the leather lie above the two at the
// microphone, and the hall is around him and not on top of him. That is so behind him and more so from the saddle.
// Somebody who only watches a round hears it as it is broadcast.
export type Ear='stand'|'mounted'|'saddle'
export const heardFrom:Record<Ear,Record<Bus|'voice',number>>={
 stand:{ground:1,horse:1,space:1,bell:1,cue:1,voice:1},
 mounted:{ground:1.22,horse:1.6,space:.8,bell:.9,cue:1,voice:.6},
 saddle:{ground:1.36,horse:1.95,space:.55,bell:.8,cue:1,voice:.55}}
// Half a ton under the seat: what the ground gives back below 160 Hz, in dB more.
export const weight:Record<Ear,number>={stand:0,mounted:3.5,saddle:5}
// Where the consonants are he leaves room while somebody speaks, and keeps his whole weight. In dB.
const clearing=-7
// The last thing before the loudspeaker. Below .7 nothing changes. Above it the
// tips of a falling pole are rounded, so that none ever reaches the edge.
const rounding=Float32Array.from({length:4097},(_,i)=>{const x=i/2048-1,a=Math.abs(x);return a<.7?x:Math.sign(x)*(.7+.23*Math.tanh((a-.7)/.23))})
// The rider's own sounds and those of the ground have a slider each. The stand
// has its own bus and is not in `ground`, however loud the rail was.
export const busOf=(kind:Hit['kind']):Bus=>kind==='breath'||kind==='leather'||kind==='buckle'?'horse':'ground'
type Struck=Pick<Hit,'level'|'rate'|'pan'|'yielding'|'cut'>&{kind?:Hit['kind']}
type Part={h:Struck,buffer:AudioBuffer,after:number,name:string,db:number}
// One line for every sound as it is scheduled, for tools/sound/round.mjs.
export type Heard={at:number,sound:string,bus:Bus,db:number,pan:number,rate:number}
export class ArenaAudio{
 a?:AudioContext;fx?:GainNode;music?:GainNode;amb?:GainNode;noise?:AudioBuffer;beat=-1;barBeat=-1;next=0;cue=-1
 impacts=new Impacts()
 // The voice of the horse that is ridden now, for every breath that does not say whose it is.
 whose:()=>Lungs|undefined=()=>undefined
 // And his feet.
 tread:()=>Tread|undefined=()=>undefined
 private bank?:ReturnType<typeof fieldAudio>
 async loadField(url='./sound/stride.wav'){
  const response=await fetch(url)
  if(!response.ok)throw Error('Missing stride audio')
  this.bank=fieldAudio(await response.arrayBuffer())
  this.samples.clear()
 }
 packs=new Packs()
 takes=new Takes()
 heard?:(h:Heard)=>void
 // The game's own music, see web/music.
 songs?:Programme
 free?:Freestyle
 // Which part of the freestyle he rides, and how long it still takes him.
 figure:()=>Figure=()=>({part:0,left:Infinity})

 private nature?:Nature
 // What stands beside the way across the country, see web/sound/rooms.ts.
 places?:(c:Course)=>readonly Place[]|undefined
 private walls?:Walls
 private along=new Along()
 // Where the big moment of a course across the country is, from the picture of it.
 sight?:()=>Sight|undefined
 // Birds at rest beside the way, see web/sound/flight.ts.
 flocks?:()=>readonly Flock[]|undefined
 // Horses that run beside him besides.
 band?:()=>Sight|undefined
 private active?:Sounding
 private samples=new Map<string,AudioBuffer>()
 private channels={} as Record<Bus,GainNode>
 // In the saddle the horse is under you and the ground right below. The stand is
 // far away, and the wind of your own pace is in your ears.
 private settings?:Settings
 private ear:Ear='stand'
 private deep?:BiquadFilterNode
 private gap?:BiquadFilterNode
 // The commentators. They are mixed already and pass the ring by.
 voice?:GainNode
 // The loudspeakers of the ground (web/show/ring): four horns around the ring, each
 // further away, later and duller than the one before.
 horns?:GainNode
 private aside?:GainNode
 // What a very good jump takes away: the hall, for as long as he is in the air.
 private hold:AudioParam[]=[]
 private loud:GainNode[]=[]
 // Somebody speaks for so many seconds, and everything behind it steps back.
 under(seconds:number,db:number){
  const g=this.aside?.gain,now=this.a?.currentTime??0;if(!g)return
  g.cancelScheduledValues(now);g.setTargetAtTime(10**(-db/20),now,.07);g.setTargetAtTime(1,now+Math.max(.1,seconds-.1),.35);this.songs?.under(seconds)
  if(this.ear!=='stand')this.yields(clearing,.05);const f=this.gap?.gain;f?.setTargetAtTime(0,now+Math.max(.1,seconds-.05),.12)
 }
 // And stops in the middle of it.
 over(){const g=this.aside?.gain,now=this.a?.currentTime??0;if(g){g.cancelScheduledValues(now);g.setTargetAtTime(1,now,.3)}this.yields(0,.12)}
 private yields(db:number,slow:number){const f=this.gap?.gain,now=this.a?.currentTime??0;if(f){f.cancelScheduledValues(now);f.setTargetAtTime(db,now,slow)}}
 from(ear:Ear,slow=.12){if(ear===this.ear)return;this.ear=ear;if(this.settings)this.mix(this.settings,slow)}
 private compressor?:DynamicsCompressorNode
 private edge?:WaveShaperNode
 private send?:GainNode
 private stand?:GainNode
 private bed?:Bed
 private ovation?:Ovation
 // What the stand clapped at in the middle of the round.
 private cheers:Ovation[]=[]
 // The rider fell. Nobody claps after that.
 private fallen=false
 // The course of the last ride, and what its end was given so far.
 private course?:Course
 private parting?:{at:number,seed:number,o:Farewell}
 private clock=new RideClock(true)
 private slow=new SlowClock();private was=1
 private room?:Course
 private detach?:()=>void
 private closeRoom(){this.walls?.close();this.walls=undefined;this.detach?.();this.detach=undefined;this.room=undefined}
 private correction=0
 // Keep the wind bed alive. Stop scheduled one-shots, including notes that
 // have not yet started. Never re-use the audio epoch across a seek.
 // The stand goes on: the applause plays to its end, and the room it rings in stays.
 // Behind the finish the ring opens up again round a rider in the saddle.
 endRide(){this.from('stand',.5);if(!this.applauding)this.closeRoom();this.nature?.clear();if(this.a)this.amb?.gain.setTargetAtTime(.002,this.a.currentTime,.15)}
 // The page of a result lies over a ring that is still full: the people go on talking behind it.
 linger(s:Float32Array,c:Course){
  if(this.a?.state!=='running'||atHome(c))return
  this.nature?.ride(s,c);if(!placeOf(c).alone&&c.mode!==2)this.bed?.ride(s,c,.55,.8)
 }
 clear(){
  this.songs?.clear();this.free?.clear();this.nature?.clear();this.bed?.clear();this.dismiss(.1);this.fallen=false
  this.impacts.clear()
  this.barBeat=this.beat=-1;this.clock.reset();this.closeRoom()
  this.active?.end(0)
  if(this.a){this.amb?.gain.setTargetAtTime(.002,this.a.currentTime,.017);this.send?.gain.setTargetAtTime(0,this.a.currentTime,.01)}
 }
 // The mix as it leaves the game, for a clip of a replay.
 private out?:MediaStreamAudioDestinationNode
 tap(){
  if(!this.a||!this.edge)return
  if(!this.out){this.out=this.a.createMediaStreamDestination();this.edge.connect(this.out)}
  return this.out.stream
 }
 private offline=false
 private menuWarmed=false
 private bellsReady=false
 private warmed=new WeakSet<Course>()
 async unlock(){
  try{
   if(!this.a)this.build(new AudioContext())
   if(this.a!.state==='suspended')await this.a!.resume()
   if(!this.offline&&!this.menuWarmed&&typeof requestAnimationFrame==='function'){
    this.menuWarmed=true
    requestAnimationFrame(()=>{if(!this.offline)this.packs.queue(['menu'],'./sound/','now')})
   }
  }catch{}
 }
 // The whole desk, on the sound card or on an OfflineAudioContext. The promise
 // is for the second: it holds once every recording is there or has failed.
 build(a:AudioContext){
  this.a=a
  this.offline='startRendering' in a
  const out=this.compressor=a.createDynamicsCompressor(),edge=this.edge=a.createWaveShaper()
  edge.curve=rounding;out.connect(edge).connect(a.destination)
  out.threshold.value=-8;out.knee.value=8;out.ratio.value=5;out.attack.value=.003;out.release.value=.22
  this.fx=a.createGain();this.music=a.createGain();this.amb=a.createGain()
  this.fx.gain.value=0;this.music.gain.value=0
  // The ring is mixed with room for the loudest fall of a pole. The lift brings
  // a round to the level of a broadcast, and the compressor holds the falls.
  const lift=a.createGain();lift.gain.value=lifted;this.fx.connect(lift).connect(out)
  this.music.connect(out);for(const key of ['ground','horse','bell','cue'] as const)this.channels[key]=a.createGain()
  const deep=this.deep=a.createBiquadFilter(),gap=this.gap=a.createBiquadFilter();deep.type='lowshelf';deep.frequency.value=160;deep.gain.value=0;gap.type='peaking';gap.frequency.value=2300;gap.Q.value=.6;gap.gain.value=0
  this.channels.ground.connect(deep).connect(gap).connect(this.fx);this.channels.horse.connect(gap);this.channels.bell.connect(this.fx);this.channels.cue.connect(this.fx)
  // The stand makes room for the two at the microphone, and the horse does not: one
  // rides by what he says.
  this.aside=a.createGain();this.channels.space=a.createGain();const hold=a.createGain();this.channels.space.connect(hold).connect(this.aside).connect(this.fx)
  this.voice=a.createGain();this.voice.gain.value=0;this.voice.connect(out)
  this.horns=a.createGain();this.horns.gain.value=0
  const thin=a.createBiquadFilter();thin.type='highpass';thin.frequency.value=230;this.horns.connect(thin)
  this.loud=[[0,.6,5200],[.058,.34,3900],[.124,.22,3000],[.207,.13,2300]].map(([late,gain,top])=>{
   const d=a.createDelay(.3),f=a.createBiquadFilter(),g=a.createGain();d.delayTime.value=late;f.type='lowpass';f.frequency.value=top;g.gain.value=gain;thin.connect(d).connect(f).connect(g).connect(out);return g
  })
  // Offline renders wait for every recording; live play keeps procedural fallback instant and streams packs lazily after frame 1.
  const ready=this.offline?Promise.all([this.loadField().catch(()=>{}),this.packs.load()]):Promise.resolve()
  this.songs=new Programme(a,this.music);this.free=new Freestyle(a,this.songs.desk)
  this.nature=new Nature(a,this.channels.space,this.packs,(b,at)=>this.heard?.({at,sound:b.sound+' '+b.take,bus:'space',db:b.db,pan:b.pan,rate:1}),this.send=a.createGain())
  this.nature.sight=()=>this.sight?.();this.nature.band=()=>this.band?.();this.nature.flocks=()=>this.flocks?.()
  this.amb.connect(this.channels.space)
  const send=this.send!;send.gain.value=0
  this.channels.horse.connect(send);this.channels.ground.connect(send);this.channels.bell.connect(send)
  for(const g of this.loud)g.connect(send)
  // The stand is part of the room. A little of it comes back from the walls.
  this.stand=a.createGain();this.stand.connect(this.channels.space)
  const back=a.createGain(),less=a.createGain();back.gain.value=.35;this.stand.connect(back).connect(less).connect(send);this.hold=[hold.gain,less.gain]
  this.active=new Sounding(a);this.bed=new Bed(a,this.stand,this.packs);this.ovation=new Ovation(a,this.stand,this.packs)
  let buf=this.noise=a.createBuffer(1,a.sampleRate*3,a.sampleRate),b=buf.getChannelData(0),rng=0x9e3779b9
  for(let i=0;i<b.length;i++){rng^=rng<<13;rng^=rng>>>17;rng^=rng<<5;b[i]=(rng>>>0)/2147483648-1}
  let wind=a.createBufferSource(),filter=a.createBiquadFilter();wind.buffer=buf;wind.loop=true;filter.type='lowpass';filter.frequency.value=700;wind.connect(filter).connect(this.amb);wind.start()
  this.amb.gain.value=.02
  if(this.coming)readyEcho(a,this.coming)
  return ready
 }
 set(c:Settings){
  this.settings=c
  if(!this.a||!this.compressor)return
  const now=this.a.currentTime
  const change=(node:GainNode,v:number)=>node.gain.setTargetAtTime(v,now,.018)
  change(this.fx!,c.mute?0:c.master*c.fx*.86);change(this.music!,c.mute?0:c.master*c.music*.56)
  this.mix(c)
  this.compressor.threshold.setTargetAtTime(c.quiet?-24:-8,now,.02)
  this.compressor.ratio.setTargetAtTime(c.quiet?9:5,now,.02)
  this.correction=c.offsetMs/1000
 }
 private mix(c:Settings,slow=.018){
  if(!this.a)return
  for(const key of Object.keys(this.channels) as Bus[])
   this.channels[key].gain.setTargetAtTime(c[`${key}Mix`]*(key==='cue'?.58:1)*heardFrom[this.ear][key],this.a.currentTime,slow)
  this.deep?.gain.setTargetAtTime(weight[this.ear],this.a.currentTime,slow)
  this.voice?.gain.setTargetAtTime(c.mute?0:c.master*c.voiceMix*heardFrom[this.ear].voice,this.a.currentTime,slow)
  this.horns?.gain.setTargetAtTime(c.mute?0:c.master*c.voiceMix*1.2,this.a.currentTime,slow)
 }
 buffer(a:BaseAudioContext,h:Hit){
  const step=h.kind==='grass'||h.kind==='sand'||h.kind==='earth'
  const soft=h.light&&(step||h.kind==='scuff')
  const fore=this.bank&&step&&h.limb%2===1
  const id=h.kind+h.sample+(soft?'L':'')+(h.turf?'T':'')+(fore?'F':'')+(this.bank&&h.rolling?'R':'')+(h.grassMix?'G'+h.grassMix:'')
  let b=this.samples.get(id)
  if(!b){
   const pcm=this.bank?this.bank(h):fallback(h)
   b=a.createBuffer(1,pcm.length,rate);b.getChannelData(0).set(pcm);this.samples.set(id,b)
  }
  return b
 }
 strike(a:BaseAudioContext,h:Struck,b:AudioBuffer,at:number,dest:AudioNode){
  // What was due before the sound card began is heard as it begins: a time below nought is an error.
  at=Math.max(0,at)
  const src=a.createBufferSource(),env=a.createGain(),pan=a.createStereoPanner()
  src.buffer=b;src.playbackRate.value=h.rate;env.gain.value=h.level;pan.pan.value=h.pan
  if(h.yielding){
   // At a walk or trot the sole takes weight as the heel sinks.
   // Ease into the existing brush without triggering another sound.
   const lift=h.level*h.yielding
   env.gain.value=h.level-.82*lift
   const turf=h.kind!=='sand'
   env.gain.setTargetAtTime(h.level+(turf?1.16:.79)*lift,at,.03/h.rate)
   env.gain.setTargetAtTime(h.level,at+(turf?.045:.037)/h.rate,.014/h.rate)
  }
  let out:AudioNode=src.connect(env)
  if(h.cut){const dull=a.createBiquadFilter();dull.type='lowpass';dull.frequency.value=h.cut;dull.Q.value=-3;out=out.connect(dull)}
  out.connect(pan).connect(dest)
  this.active?.keep(src,env,pan);src.start(at)
 }
 private part(h:Struck,l:Layer):Part[]{
  const take=this.packs.take(l.group,l.take)
  if(!take)return []
  return [{h:{...h,level:h.level*10**((l.level-take.loud)/20),rate:l.rate,pan:l.pan??h.pan,cut:l.cut},buffer:take.buffer,after:l.after,
   name:l.group+' '+l.take,db:l.level+20*Math.log10(h.level)}]
 }
 // A hit in recorded takes if they are there, otherwise as it is computed.
 private parts(a:BaseAudioContext,h:Hit):Part[]{
  const found=layers(h.kind==='breath'&&!h.lungs?{...h,lungs:this.whose()}:h,this.takes).flatMap(l=>this.part(h,treads(h,l,h.tread??this.tread()??plain))),late=h.limb<0?0:h.late??0
  return found.length?late?found.map(p=>({...p,after:p.after+late})):found:[{h,buffer:this.buffer(a,h),after:late,name:h.kind+' '+h.sample,db:20*Math.log10(h.level)}]
 }
 private sound(a:BaseAudioContext,parts:Part[],at:number,dest:AudioNode,bus:Bus){
  for(const p of parts){
   this.strike(a,p.h,p.buffer,at+p.after,dest)
   this.heard?.({at:at+p.after,sound:p.name,bus,db:p.db,pan:p.h.pan,rate:p.h.rate})
  }
 }
 // Every hit of a list at its own time. The buffers come first: computing one can
 // take long enough for the clock to move on. The game asks its clock for the
 // times, the renderer of whole rounds knows them beforehand.
 // `pace` is below 1 in slow motion.
 schedule(list:Hit[],when:()=>number[],pace=1){
  const a=this.a!,all=list.map(h=>this.tape(this.parts(a,h),pace)),times=when()
  list.forEach((h,i)=>{const bus=busOf(h.kind);this.sound(a,all[i],times[i],this.channels[bus],bus)})
 }
 private tape(list:Part[],pace:number):Part[]{return pace<1?list.map(p=>({...p,h:slowed(p.h,pace),after:p.after/pace})):list}
 respond(list:Answer[],when:()=>number[],pace=1){
  const all=list.map(x=>this.tape(chorus(x,this.takes).flatMap(l=>this.part({level:1,rate:1,pan:0},l)),pace)),times=when()
  all.forEach((parts,i)=>this.sound(this.a!,parts,times[i],this.stand!,'space'))
  for(const [i,x] of list.entries())if((x.kind==='cheer'||x.kind==='stir')&&this.course){
   const o=new Ovation(this.a!,this.stand!,this.packs)
   o.play(x.kind==='stir'?stir(x.force,placeOf(this.course),mix(x.tick)):x.force?burst(x.force===1,placeOf(this.course),mix(x.tick)):relief(placeOf(this.course),mix(x.tick)),times[i],(c,at)=>this.told(c,at))
   this.cheers=[...this.cheers.slice(-3),o]
  }
 }
 private told(x:{group:string,take:number,db:number,pan:number,rate:number},at:number){this.heard?.({at,sound:x.group+' '+x.take,bus:'space',db:x.db,pan:x.pan,rate:x.rate})}
 // Somebody comes to this place: the one sound that it is known by, see web/sound/world.ts.
 arrive(c:Course){if(this.a?.state==='running'&&this.fx){this.enter(c);this.nature?.arrive(c)}}
 // Behind the loading screen: what the first hoof at this place needs.
 ready(c:Course){this.coming=c;if(this.a)readyEcho(this.a,c)}
 // Whoever has not touched anything by then has no sound card yet.
 private coming?:Course
 // Schedules critical riding SFX (hooves/rail/horse) first, then only the ambient packs
 // needed by this specific venue — strictly after the first rendered frame so Ride->ring adds 0 ms.
 private warmCourse(c:Course){
  if(this.offline||this.warmed.has(c)||typeof requestAnimationFrame!=='function')return
  this.warmed.add(c)
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(!this.a||this.offline)return
   const p=placeOf(c)
   const fast:PackName[]=c.mode===1?['hooves','horse']:['hooves','rail','horse']
   const idle:PackName[]=['moments']
   if(!p.alone)idle.push('crowd','stand')
   if(!p.hall||(c.conditions?.rain??0)>.02)idle.push('nature')
   if(worldOf(c)||c.night&&!p.hall&&!atHome(c))idle.push('world')
   if(c.land)idle.push('sights','flight')
   this.packs.queue(fast,'./sound/','now')
   this.packs.queue(idle,'./sound/','idle')
   if(!p.alone&&!this.bellsReady){
    this.bellsReady=true
    const a=this.a,warmBell=()=>{if(this.a===a){this.bell(a,false);this.bell(a,true)}}
    const ric=(globalThis as {requestIdleCallback?:(cb:()=>void,opts?:{timeout:number})=>number}).requestIdleCallback
    if(typeof ric==='function')ric(warmBell,{timeout:1500});else setTimeout(warmBell,300)
   }
  }))
 }
 // The echo of this place.
 enter(c:Course){
  this.course=c
  this.warmCourse(c)
  if(this.room===c)return
  this.closeRoom()
  this.room=c
  if(this.fx)this.detach=reflections(this.a!,this.send!,this.fx,c)
  this.send!.gain.setTargetAtTime(1,this.a!.currentTime,.04)
 }
 flush(tick:number,c:Course,pace=1){
  // Taken out first: should a sound card refuse one of them, the next frame does not try it again.
  const a=this.a,hits=this.impacts.hits,answers=this.impacts.answers.list
  if(!a||a.state!=='running'){hits.length=0;answers.length=0;return}
  const list=hits.length?hits.splice(0):undefined,crowd=answers.length?answers.splice(0):undefined
  this.enter(c)
  if(pace!==this.was){if(pace===1)this.clock.reset();else if(this.was===1)this.slow.reset();this.was=pace}
  if(list)this.schedule(list,()=>pace<1?this.slow.times(list,tick,a.currentTime,pace):this.clock.times(list,tick,a.currentTime),pace)
  if(crowd&&!atHome(c))this.respond(crowd,()=>crowd.map(x=>a.currentTime+Math.max(.003,.024+(x.tick-tick)/120/pace)),pace)
 }
 // The clock of the sound card while it runs.
 get now(){return this.a?.state==='running'?this.a.currentTime:undefined}
 // What was struck since tick `from`, all of it at its time after `at`, seconds before it is due.
 strikeAhead(c:Course,from:number,at:number){
  const hits=this.impacts.hits;this.impacts.answers.list.length=0
  if(this.now===undefined){hits.length=0;return}
  const list=hits.length?hits.splice(0):undefined
  this.enter(c);if(list)this.schedule(list,()=>list.map(h=>at+(h.tick-from)/120))
 }
 note(freq:number,gain:number,dur:number,delay=0,noise=false,pan=0,music=false,bus:Bus='cue'){
  const a=this.a;if(!a||a.state!=='running')return
  let t=a.currentTime+delay,source:AudioScheduledSourceNode,filter=a.createBiquadFilter()
  filter.type='lowpass';filter.frequency.value=freq*(noise?1:2.5)
  if(noise){let b=a.createBufferSource();b.buffer=this.noise!;b.playbackRate.value=.91+Math.random()*.21;source=b}
  else{let o=a.createOscillator();o.type=music?'triangle':'sine';o.frequency.setValueAtTime(freq,t);if(!music)o.frequency.exponentialRampToValueAtTime(freq*.62,t+dur*.84);source=o}
  let env=a.createGain();env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(gain,t+(music&&dur>.2?.145:noise&&dur>.38?.08:.004))
  env.gain.exponentialRampToValueAtTime(.0001,t+dur)
  let stereo=a.createStereoPanner();stereo.pan.value=pan
  source.connect(filter).connect(env).connect(stereo).connect(music?this.music!:this.channels[bus])
  this.active?.keep(source,filter,env,stereo);source.start(t);source.stop(t+dur+.01)
 }
 // One sound of the menus, now. It is not stopped by a change of the page: it is
 // the sound of that change.
 private touched=new Map<Touch,{take:number,at:number}>()
 touch(kind:Touch){
  const a=this.a,count=this.packs.count(kind),was=this.touched.get(kind)
  if(!count&&a&&!this.offline&&typeof requestAnimationFrame==='function'){this.menuWarmed=true;this.packs.queue(['menu'],'./sound/','now')}
  if(!a||a.state!=='running'||!count||was&&a.currentTime-was.at<rest)return
  const n=other(was?.take??-1,count,Math.random()),take=this.packs.take(kind,n)
  if(!take)return
  this.touched.set(kind,{take:n,at:a.currentTime})
  const src=a.createBufferSource(),env=a.createGain()
  src.buffer=take.buffer;env.gain.value=10**((touches[kind]-take.loud)/20)
  src.connect(env).connect(this.channels.cue);src.onended=()=>{src.disconnect();env.disconnect()}
  src.start();this.heard?.({at:a.currentTime,sound:kind+' '+n,bus:'cue',db:touches[kind],pan:0,rate:1})
 }
 // The hall goes quiet when he leaves the ground in a jump that has come together, and
 // comes back when he is down. If the landing never comes, it comes back by itself.
 leap(e:RideEvent,s:Float32Array){
  const a=this.a,good=wellJumped(s);if(!a||e.type!==3&&e.type!==12||e.type===3&&good<.45)return
  const now=a.currentTime
  for(const g of this.hold){
   g.cancelScheduledValues(now)
   if(e.type===3){g.setTargetAtTime(1-.85*Math.min(1,(good-.35)/.5),now,.045);g.setTargetAtTime(1,now+1.4,.3)}else g.setTargetAtTime(1,now+.05,.28)
  }
 }
 play(e:RideEvent,c:Course,s:Float32Array,horse=0){
  if(!this.a||this.a.state!=='running')return
  this.impacts.event(e,c,s,horse)
  this.leap(e,s);this.signal(e,c,s)
 }
 // Struck before it is needed: worked out at the start line it held the first strides of the round.
 private bell(a:BaseAudioContext,last:boolean){
  const key='bell'+(last?9:2);let buffer=this.samples.get(key)
  if(!buffer){
   const pcm=competitionBell(a.sampleRate,last)
   buffer=a.createBuffer(1,pcm.length,a.sampleRate)
   buffer.copyToChannel(pcm,0)
   this.samples.set(key,buffer)
  }
  return buffer
 }
 private toll(last:boolean){
  const a=this.a;if(!a)return
  const source=a.createBufferSource()
  source.buffer=this.bell(a,last)
  source.connect(this.channels.bell)
  this.active?.keep(source);source.start()
 }
 // In a great class the bell comes when the rider has saluted, and not at the start line.
 rung=false
 ring(){if(this.rung)return;this.rung=true;this.quiet=undefined;this.toll(false)}
 // The rider stands still and bows: they stop talking, and as he takes up the reins there
 // are a few hands. Call it when he halts.
 private quiet?:number
 bow(seed:number){
  const a=this.a,c=this.course??undefined;if(!a||!awake(a))return
  const until=this.quiet=a.currentTime+1.7;if(!c||placeOf(c).alone||!this.packs.count('clap'))return
  setTimeout(()=>{if(this.quiet===until)this.greet(c,false,seed)},1650)
 }
 // The bell and what follows it, at this moment.
 signal(e:RideEvent,c:Course,s:Float32Array){
  if(e.type===2){this.takes.start(e.tick);this.fallen=false}
  // At home nobody rings a bell and nobody claps. He stretches his neck and that is all.
  if(placeOf(c).alone){if(e.type===9){this.course=c;this.blow(mix(e.tick))}return}
  if(e.type===2&&this.rung){this.rung=false;return}
  if(e.type===2||e.type===9)this.toll(e.type===9)
  // The stand judges what it has seen. The game may know more and say it in farewell().
  if(e.type===9||e.type===11||e.type===17){
   this.course=c
   // A rider or a horse on the ground: the hush stays, and they wait.
   if(e.type!==9&&(s[29]===8||s[29]===5||s[St.Down]>0)){
    // Unless he has sat up again, and they are clapping for that.
    const up=s[St.Down]>=sitsUp;this.fallen=true;if(!up)for(const x of this.cheers.splice(0))x.stop(.4)
    this.bed?.coast(14,up?.45:0);return
   }
   const o={clean:e.type===9&&!s[27],faults:s[27],out:e.type!==9}
   if(this.packs.count('clap'))this.applaud(o,mix(e.tick))
   // Without the recordings a finish still has its hands.
   else if(e.type===9&&c.mode!==2)this.patter(80,1600)
  }
 }
 private patter(count:number,wide:number){for(let i=0;i<count;i++)this.note(1900+Math.random()*wide,.03,.13,.3+Math.random()*1.9,true,Math.random()*2-1,false,'space')}
 private get applauding(){return !!this.a&&!!this.ovation&&this.ovation.ends>this.a.currentTime}
 // Applause for the end of a ride. It is put on the clock of the sound card at once
 // and needs no simulation any more. `seed` belongs to the ride: the same finish
 // gets the same applause.
 private applaud(o:Farewell,seed:number){
  const a=this.a,c=this.course
  if(!a||!awake(a)||!this.ovation||!c||placeOf(c).alone||this.fallen||!this.packs.count('clap'))return
  // Said a moment later with more in it: only what is new is added.
  const p=this.parting,same=p&&this.applauding&&a.currentTime-p.at<4&&verdict(p.o)===verdict(o)
  const now=same?p:this.parting={at:a.currentTime,seed,o}
  now.o=o
  this.ovation.play(ovation(o,placeOf(c),now.seed),now.at,(x,at)=>this.told(x,at))
  if(same)return
  this.bed?.coast(this.ovation.ends-a.currentTime+16)
  if(c.mode!==1&&!o.next)this.blow(seed)
 }
 // The horse stretches his neck and blows, twice or three times.
 private blow(seed:number){
  const a=this.a!
  for(const [i,after] of [1.5,3.7,6.3].entries()){
   const take=this.packs.take('blow',(seed+i*5)%6)
   if(take)this.sound(a,[{h:{level:10**((-33-2.5*i-take.loud)/20),rate:.95+.1*((seed>>>i)%8)/8,pan:0},buffer:take.buffer,after:0,name:'blow '+(seed+i*5)%6,db:-33-2.5*i}],a.currentTime+after+.4*((seed>>>i+3)%8)/8,this.channels.horse,'horse')
  }
 }
 // The end of a ride, for whoever shows it. Call it once when the result is known:
 // it plays for 6 to 9 seconds with the simulation at rest, through any change of
 // page that does not call clear(). The finish itself has already started what it
 // can know, so a call within four seconds only adds the lead and the home rider.
 // Later than that it is another moment, and no two of them are cheered alike: at the prize-giving
 // the third, the second and the winner each have their own.
 // Whoever is called up to the prizes (`next`) has an applause of their own, also when the one before is still being
 // clapped for. That one runs out under it.
 farewell(o:Farewell){
  if(o.next&&this.a&&this.applauding){const was=this.ovation!;was.stop(1.6);this.cheers=[...this.cheers.slice(-3),was];this.ovation=new Ovation(this.a,this.stand!,this.packs);this.parting=undefined}
  const p=this.parting,now=this.a?.currentTime??0;this.applaud(o,p&&now-p.at<4?p.seed:mix(Math.round(now*120)))
 }
 // Somebody rides in: a few hands, and all of them for one of their own.
 greet(c:Course,home:boolean,seed:number){
  const a=this.a;if(!a||!awake(a)||placeOf(c).alone||!this.packs.count('clap'))return
  const o=new Ovation(a,this.stand!,this.packs);o.play(burst(home,placeOf(c),seed),a.currentTime+.05,(x,at)=>this.told(x,at));this.cheers=[...this.cheers.slice(-3),o]
 }
 // The rider on the lap of honour greets the stand, for the `nth` time.
 wave(c:Course,nth:number,seed:number){
  const a=this.a;if(!a||!awake(a)||placeOf(c).alone||!this.packs.count('clap'))return
  const o=new Ovation(a,this.stand!,this.packs);o.play(wave(nth,placeOf(c),seed),a.currentTime+.05,(x,at)=>this.told(x,at));this.cheers=[...this.cheers.slice(-3),o]
 }
 // They stay quiet for so many seconds, as they do when the winner is honoured.
 still(seconds:number){if(this.a)this.quiet=this.a.currentTime+seconds}
 // The whole stand claps as one, a clap every `beat` seconds, from now on or from `when`
 // on the clock of the desk. What comes back lets them stop earlier.
 private measure?:{from:number,beat:number}
 inTime(c:Course,beat:number,count:number,seed:number,when=0):(()=>void)|undefined{
  const a=this.a;if(!a||!awake(a)||placeOf(c).alone||!this.packs.count('clap'))return
  const {claps,pulse}=together(placeOf(c),beat,count,seed),gate=a.createGain(),g=gate.gain,t=Math.max(a.currentTime+.03,when);gate.connect(this.stand!);g.setValueAtTime(.8,a.currentTime)
  for(const {at,low} of pulse){g.setTargetAtTime(1.25,t+at,.006);g.setTargetAtTime(low,t+at+.035,.045)}
  g.setTargetAtTime(0,t+beat*count,.12)
  const mine=this.measure={from:t,beat},o=new Ovation(a,gate,this.packs);o.play(claps,t);this.cheers=[...this.cheers.slice(-3),o]
  return ()=>{if(this.measure===mine)this.measure=undefined;const n=a.currentTime;g.cancelScheduledValues(n);g.setTargetAtTime(.8,n,.1);o.stop(2.5)}
 }
 // How many of those claps one has heard by now, less than nothing before the first. It is for the eye.
 get claps(){const m=this.measure,a=this.a;return m&&a?.state==='running'?(a.currentTime-this.advance()-m.from)/m.beat:undefined}
 // Outside the gate the stand is far and dull, and it opens round him as he goes through.
 // From 0 behind the wall to 1 inside, where nothing is changed any more.
 private wall?:{tone:BiquadFilterNode,level:GainNode}
 door(open:number){
  const a=this.a;if(!a||!this.aside||!this.fx||!this.wall&&open>=1)return
  if(!this.wall){
   const tone=a.createBiquadFilter(),level=a.createGain();tone.type='lowpass';tone.Q.value=0;tone.frequency.value=380;level.gain.value=.5;this.wall={tone,level}
   this.aside.disconnect();this.aside.connect(tone).connect(level).connect(this.fx)
  }
  this.wall.tone.frequency.setTargetAtTime(Math.min(a.sampleRate*.48,380*56**open),a.currentTime,.06);this.wall.level.gain.setTargetAtTime(.5+.5*open,a.currentTime,.06)
 }
 // And softly off again, in `seconds`.
 dismiss(seconds=1.2){this.ovation?.stop(seconds);for(const o of this.cheers.splice(0))o.stop(seconds);this.parting=undefined}
 closing(place:number,c:Course){
  this.course=c
  if(this.packs.count('clap'))this.farewell({clean:place<=3,faults:place<=3?0:4,lead:place===1})
  else this.patter(64,1350)
 }
 advance(){
  const a=this.a
  return a?Math.min(.23,(a.baseLatency||0)+(a.outputLatency||0)+this.correction):0
 }
 loop(home:boolean,s:Float32Array|undefined,freestyle=false,course?:Course){
  let a=this.a;if(!a)return
  const now=a.currentTime
  // Real people make a place. With them there the wind only fills the gaps, and a
  // hush can be heard as one.
  const crowd=this.packs.count('open')>0
  let background=home?.021:course?.mode===1?.016:(course?.night?.052:.041)*(crowd?.2:1)
  let proximity=0,past=0
  if(s&&course?.mode===2){
   let pan=0
   for(const gate of course.g){
    const du=gate.p[0]-s[1],dv=gate.p[1]-s[2]
    const range=(course.fords??[11,26]).includes(gate.num)||gate.k===0?62:25
    const dist=Math.hypot(du,dv)
    if(1-dist/range>proximity){
     proximity=1-dist/range
     pan=(du*Math.cos(s[3])-dv*Math.sin(s[3]))/Math.max(1,dist)
    }
   }
   background=(.0035+.00074*s[4])*(1+1.3*this.impacts.open)+.026*proximity*proximity
   if(!crowd&&now>this.next&&proximity>.31){
    this.next=now+.48+Math.random()*.84
    this.note(1450+Math.random()*680,.029*proximity,.78,0,true,pan,false,'space')
   }
  }
  if(home)this.nature?.clear();else this.songs?.ride()
  if(!home&&course&&s){
   this.course=course
   const beside=course.land?this.places?.(course):undefined,near=beside?closeOf(beside,this.along.at(course,s[1],s[2])):free
   if(beside&&this.room===course)(this.walls??=new Walls(a,this.send!,this.fx!)).ride(near)
   // Inside it is still, and whatever goes by close to him takes the wind with it for a moment.
   if(beside){past=.011*brush(near,s[4]);background*=10**(shelter(near)/20)}
   this.nature?.ride(s,course,near)
   // Across country people stand at the fences. Between them there is nobody, and none at home.
   if(!placeOf(course).alone&&(course.mode!==2||proximity>.02))this.bed?.ride(s,course,course.mode===2?1.6*proximity**1.5:1,this.quiet&&now<this.quiet?.05:undefined)
   else this.bed?.clear(.3)
  }
  if(!home&&s&&this.ear==='saddle')background+=.0009*s[4]**1.7
  this.amb!.gain.setTargetAtTime(background+past,now,past?.07:.28)
  if(freestyle&&s){
   const music=s[26]/.625
   const latency=this.advance()
   if(this.free?.ride(s[26]+latency,this.figure())){this.barBeat=-1;return}
   if(this.barBeat>music+1||this.barBeat<music-1.3)this.barBeat=Math.floor(music)-1
   while(this.barBeat+1<=music+(.19+latency)/.625){
    this.barBeat++
    measure(this.barBeat,this.note.bind(this),Math.max(0,(this.barBeat-music)*.625-latency),this.figure().part)
   }
   return
  }
  this.barBeat=-1;this.free?.leave()
  // The last chord of a freestyle rings over the page with the marks.
  if(!home||this.free?.playing!==undefined||this.songs?.menu())return
  const beat=Math.floor(now/.83333)
  if(beat===this.beat)return
  this.beat=beat
  const root=[50,46,53,48,50,46,45,45][Math.floor(beat/8)%8],tone=(key:number)=>440*2**((key-69)/12)
  if(beat%4===0)for(let n of [0,7,12])this.note(tone(root+n),.041,3.75,0,false,-.2,true)
  this.note(tone(root+[12,19,24,27,26,24,19,15][beat%8]),.038,1.53,0,false,.22,true)
 }
}
