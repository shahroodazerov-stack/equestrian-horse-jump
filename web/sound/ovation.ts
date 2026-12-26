import {mix} from './takes'
import type {Packs} from './pack'
import type {Place} from './place'
import {Sounding} from './sounding'
// The applause at the end of a ride, as a list of sounds with their times. A clear
// round in a full arena begins in one corner, runs round, swells to a roar and
// falls apart into single people. The more faults, the shorter and the kinder.
export type Farewell={clean:boolean,faults:number,lead?:boolean,home?:boolean,out?:boolean,next?:boolean}
export type Clap={group:'clap'|'some'|'one'|'roar',take:number,at:number,from:number,long:number,rise:number,fall:number,db:number,rate:number,pan:number}
const takes={clap:7,some:7,one:12,roar:6},lengths={clap:4.75,some:3.1,one:3,roar:6.6}
// Loudness of the whole stand in dB before the bus, and the second in which the
// last hands stop. The loudest hoof of a round has about −26.
const results={clean:[-25.5,8.4],four:[-30,7.4],eight:[-33,6.8],many:[-36,6.2],out:[-50,3.4]} as const
export const verdict=(o:Farewell):keyof typeof results=>o.out?'out':o.clean?'clean':o.faults<=4?'four':o.faults<=8?'eight':'many'
export function ovation(o:Farewell,p:Place,seed:number):Clap[]{
 const kind=verdict(o),[loud,until]=results[kind],out:Clap[]=[]
 let n=0
 const r=()=>mix(seed*131+n++*7919)/4294967296,last:Record<string,number>={}
 const add=(group:Clap['group'],at:number,long:number,rise:number,fall:number,db:number,pan:number,from=0,rate=.95+.1*r())=>{
  let take=Math.floor(r()*takes[group])
  if(take===last[group])take=(take+1)%takes[group]
  last[group]=take
  out.push({group,take,at,from,long,rise,fall,db,rate,pan:Math.max(-.95,Math.min(.95,pan))})
 }
 // A block of seats claps from `a` to `b`: pieces that overlap, each from another
 // place in another recording. `fall` is how long the block takes to stop.
 const block=(group:'clap'|'some',a:number,b:number,fall:number,db:number,pan:number)=>{
  const join=.8,count=Math.max(1,Math.ceil((b-a-join)/(group==='clap'?3.4:2))),step=(b-a-join)/count
  for(let i=0;i<count;i++)add(group,a+i*step,step+join,i?join:Math.min(.6*step,.5+.5*p.mass),i<count-1?join:Math.min(fall,step),db,pan+.1*(r()-.5),r()*.2)
 }
 // A roof gives every clap back, so that fewer are needed.
 const full=loud+15*Math.log10(p.size)-(p.hall?1.5:0),corner=r()<.5?-1:1,round=(p.hall?1.1:.5+1.7*p.size)
 // From the corner round to the other end.
 const seats=(count:number,k:number)=>corner*(-.88+1.76*(count>1?k/(count-1):.5))
 if(kind==='out'){
  // Three or four people who feel for the pair.
  for(let k=0;k<4;k++)add('one',.7+.5*r()+.3*k,2.4,.02,.5,loud+3*r()+p.near,1.4*r()-.7)
  return out.sort((x,y)=>x.at-y.at)
 }
 const zones=p.size>.7?7:p.size>.45?5:4,each=full-10*Math.log10(zones)
 // Where few people sit it is hands, where many sit it is rain.
 for(let k=0;k<zones;k++){
  const a=.18+round*k/(zones-1)*(.9+.2*r()),b=until-2.7+1.5*r()
  if(p.mass>.03)block('clap',a,b,1.7,each+10*Math.log10(p.mass),seats(zones,k))
  if(p.mass<.97&&k<4)block('some',a+.1,b+.5,1.1,full-6-4*p.mass,seats(Math.min(4,zones),k))
 }
 if(kind==='clean'&&p.size>.2)for(let k=0,m=p.size>.7?4:p.size>.45?3:2;k<m;k++)add('roar',.12+round*.62*k/(m-1)+.15*r(),6.4,.25,1.6,full+1.5-10*Math.log10(m)-(p.near>.5?5:0),seats(m,k)*.8)
 // Person by person. The last of them stops on `until`.
 const singles=Math.round(7+9*p.size)
 for(let k=0;k<singles;k++){
  const u=(k+1)/singles,long=2+.9*r(),end=until-2.4*(1-u)**1.5
  add('one',end-long,long,.02,.35,full-11-6*(1-u)-4*r()-5*p.mass,1.7*r()-.85)
 }
 // In a small place the same people are there from the first clap.
 if(p.near>.3)for(let k=0;k<6;k++)for(let t=.25+.5*r()+.2*k;t<until-3;t+=2.1+.3*r())add('one',t,2.6,.02,.3,full-12-5*r(),1.5*(k/5)-.75)
 // A clear round is clapped out of the ring: when he takes the reins in one hand they cheer once more, and
 // the hands go with him to the gate and get fewer behind his back.
 if(kind==='clean'&&p.size>.2){
  const m=Math.min(4,zones),away=until+6.2
  for(let k=0;k<m;k++){
   const pan=seats(m,k)
   if(p.mass>.03)block('clap',until-3+.3*k,until+2.4+.9*k,2.2,each+10*Math.log10(p.mass)-3.5-.8*k,pan)
   if(p.mass<.97)block('some',until-2.6+.3*k,until+3+.8*k,1.4,full-10-4*p.mass-.8*k,pan)
  }
  for(let k=0;k<2;k++)add('roar',until-1.7+.5*k+.2*r(),5.4,.7,2.4,full-4.5-(p.near>.5?5:0),(k-.5)*corner)
  for(let k=0;k<6;k++)add('one',away-3.6+.32*k,2.4-.1*k,.03,.35,full-15-3*r()-2*p.mass,corner*(1.3*r()-.3))
 }
 // What is added comes last, so that the rest stays as it was: the game knows of a
 // lead or a home rider a moment after the finish.
 if(o.lead){
  for(let k=0;k<3;k++)add('roar',.55+1.15*k+.3*r(),6.4-.3*k,.5,1.9,full-2.5+(k===1?1:0)-(p.near>.5?4:0),(k-1)*.7*corner)
  for(let k=0;k<4;k++)block('clap',2.2+.25*k,until+.4-.6*r(),1.8,full-6-6*p.near,-seats(4,k))
  for(let k=0;k<5;k++)add('one',until-3.1+.35*k,2.3,.02,.35,full-14-4*r(),1.6*r()-.8)
 }
 if(o.home){
  if(kind!=='many')add('roar',.5+.3*r(),6.2,.4,1.8,full+(kind==='clean'?-3:-3.5)-(p.near>.5?4:0),.35*corner)
  for(let k=0;k<3;k++)block(p.mass>.3?'clap':'some',1.1+.3*k,until-.6+.6*r(),1.5,full-6,.8*(k-1))
  for(let k=0;k<4;k++)add('one',until-2.9+.35*k,2.2,.02,.35,full-14-4*r(),1.6*r()-.8)
 }
 return out
}
// An answer in the middle of a round. After the first combination that stays up it
// is a few hands and gone before the next line. After the last fence of a clear
// round it is everybody, and it runs into the finish.
export function burst(last:boolean,p:Place,seed:number):Clap[]{
 const out:Clap[]=[],loud=(last?-29:-34)+15*Math.log10(p.size),until=last?4.2:2.7
 let n=0,was=-1
 const r=()=>mix(seed*197+n++*6151)/4294967296
 const add=(group:Clap['group'],at:number,long:number,rise:number,fall:number,db:number,pan:number)=>{
  let take=Math.floor(r()*takes[group])
  if(take===was)take=(take+1)%takes[group]
  was=take;out.push({group,take,at,from:.15*r(),long,rise,fall,db,rate:.95+.1*r(),pan})
 }
 const sides=p.size>.6?4:3,hands=p.mass>.3?'clap' as const:'some' as const,most=hands==='clap'?4.3:2.7
 for(let k=0;k<sides;k++){
  const at=.05+.4*r(),long=Math.min(most,until-at-.5*r())
  add(hands,at,long,last?.25:.4,last?1.6:1.1,loud-10*Math.log10(sides),-.8+1.6*k/(sides-1))
 }
 if(p.size>.2)for(let k=0;k<(last?3:1);k++)add('roar',.02+.12*k,last?3.6:1.9,.14,last?2.2:1.2,loud-(last?2.5:6)-(p.near>.5?4:0),last?-.5+.5*k:.2)
 // The last hands are single ones.
 for(let k=0;k<4+3*p.near;k++)add('one',until-1.9+.6*r(),1.3+.5*r(),.05,.3,loud-10-5*r(),1.6*r()-.8)
 return out
}
// One fence nearer to a clear round. `force` grows from 0 to 1 towards the last fence: first
// a murmur that swells for a second, then voices from all sides, and hands that stop at once
// because the next fence is there.
export function stir(force:number,p:Place,seed:number):Clap[]{
 const out:Clap[]=[],loud=-39.5+9*force+15*Math.log10(p.size),voices=1+Math.round(2*force),long=1.35+.45*force
 let n=0
 const r=()=>mix(seed*223+n++*6151)/4294967296
 for(let k=0;k<voices;k++)out.push({group:'roar',take:(mix(seed)+k*2)%6,at:.03+.11*k+.05*r(),from:.25*r(),long,rise:.22,fall:.85,db:loud-10*Math.log10(voices)-(p.near>.5?4:0),rate:.93+.06*r()+.05*force,pan:voices>1?-.7+1.4*k/(voices-1):.4*r()-.2})
 for(let k=0,m=Math.round(2+5*force);k<m;k++)out.push({group:'one',take:Math.floor(r()*12),at:.25+.5*r(),from:.1*r(),long:.75+.5*r(),rise:.03,fall:.25,db:loud-7-5*r()+3*p.near,rate:.95+.1*r(),pan:1.7*r()-.85})
 return out
}
// On the lap of honour he greets them. Those he looks at shout first, and it runs on to both ends
// of the stand, over the music and over the hands that clap in time. `nth`: every time a little
// more of them, up to the fourth. At a small show it is the same people, with their hands.
export function wave(nth:number,p:Place,seed:number):Clap[]{
 const out:Clap[]=[],loud=-22.3+Math.min(3,nth-1)+15*Math.log10(p.size)-(p.hall?1:0),most=p.size>.6?5:p.size>.3?4:3,hands=p.mass>.3?'clap' as const:'some' as const
 let n=0
 const r=()=>mix(seed*241+n++*6151)/4294967296,first=mix(seed)
 for(let k=0;k<most;k++){
  // The middle, then left and right of it, further out each time.
  const far=Math.ceil(k/2)/Math.floor(most/2),side=k%2?1:-1
  out.push({group:'roar',take:(first+k)%6,at:.22+.62*far+.08*r(),from:.2*r(),long:4.1-.5*far,rise:.2+.12*far,fall:2,db:loud-10*Math.log10(most)-1.5*far-(p.near>.5?5:0),rate:.96+.09*r(),pan:.85*far*side})
  out.push({group:hands,take:(first+k*2)%7,at:.45+.5*far+.1*r(),from:.2*r(),long:hands==='clap'?3.6:2.7,rise:.3,fall:1.4,db:loud-5-10*Math.log10(most)+5*p.near,rate:.98+.08*r(),pan:-.85*far*side})
 }
 for(let k=0;k<4+Math.round(3*p.near);k++)out.push({group:'one',take:(first+k*5)%12,at:1.7+1.6*r(),from:.1*r(),long:1.2+.5*r(),rise:.05,fall:.3,db:loud-13-4*r()+2*p.near,rate:.95+.1*r(),pan:1.6*r()-.8})
 return out
}
// The rider who fell sits up. Warm and even, from all sides at once, and nobody shouts.
export function relief(p:Place,seed:number):Clap[]{
 const all=ovation({clean:false,faults:8},p,seed)
 return all.map(c=>({...c,at:c.at*.62+.1,long:c.long*(c.group==='one'?1:.72),fall:c.fall*.8,db:c.db-1.5}))
}
// A stand that claps in time, `count` claps `beat` seconds apart. It begins as rain and
// comes together over the first few, as people do who hear each other.
export function together(p:Place,beat:number,count:number,seed:number):{claps:Clap[],pulse:{at:number,low:number}[]}{
 const long=beat*count,claps:Clap[]=[],loud=-26+15*Math.log10(p.size)-(p.hall?1.5:0),group=p.mass>.3?'clap' as const:'some' as const,piece=group==='clap'?4.2:2.7,sides=p.size>.6?4:3
 for(let k=0;k<sides;k++)for(let at=0,i=0;at<long;at+=piece-.8,i++){
  const h=mix(seed*211+k*7919+i*6151)
  claps.push({group,take:(h+i)%7,at:at+.09*k,from:.2*((h>>>8)%256)/256,long:piece,rise:.8,fall:.8,db:loud-10*Math.log10(sides),rate:.96+.08*((h>>>16)%256)/256,pan:-.8+1.6*k/(sides-1)})
 }
 return {claps,pulse:Array.from({length:count},(_,k)=>({at:k*beat,low:Math.max(.1,.85-.75*Math.min(1,k*beat/1.7))}))}
}
const amp=(v:number)=>10**(v/20)
// Plays what has not been played yet of a farewell that began at `start`.
export class Ovation{
 private given=new Set<string>()
 private nodes:Sounding
 private bus?:GainNode
 start=-Infinity
 ends=-Infinity
 constructor(private a:AudioContext,private out:AudioNode,private packs:Packs){this.nodes=new Sounding(a)}
 play(list:Clap[],start:number,heard?:(c:Clap,at:number)=>void){
  const {a}=this,now=a.currentTime
  if(this.start!==start){this.stop(.3);this.start=start;this.given.clear();this.bus=undefined}
  if(!this.bus){this.bus=a.createGain();this.bus.connect(this.out)}
  for(const c of list){
   const key=c.group+c.take+c.at.toFixed(3)+c.pan.toFixed(3),take=this.packs.take(c.group,c.take)
   if(this.given.has(key)||!take)continue
   this.given.add(key)
   const at=start+c.at,late=Math.max(0,now+.01-at),long=Math.min(c.long,(take.buffer.duration-c.from)/c.rate)-late
   if(long<.2)continue
   const src=a.createBufferSource(),env=a.createGain(),pan=a.createStereoPanner(),top=amp(c.db-take.loud),from=at+late,rise=late?.12:Math.min(c.rise,long*.4),fall=Math.min(c.fall,long-rise)
   src.buffer=take.buffer;src.playbackRate.value=c.rate;pan.pan.value=c.pan
   // Equal in power where two pieces meet, and a stop that people make.
   const curve=(down:boolean)=>Float32Array.from({length:24},(_,i)=>top*Math.sin(Math.PI/2*(down?23-i:i)/23))
   env.gain.setValueAtTime(0,now);env.gain.setValueCurveAtTime(curve(false),from,rise);env.gain.setValueCurveAtTime(curve(true),from+long-fall+.001,fall)
   src.connect(env).connect(pan).connect(this.bus)
   this.nodes.keep(src,env,pan)
   src.start(from,c.from+late*c.rate);src.stop(from+long+.02)
   this.ends=Math.max(this.ends,from+long);heard?.(c,from)
  }
 }
 // Softly: the stand sits down again.
 stop(seconds:number){
  const now=this.a.currentTime,{bus}=this
  if(bus){bus.gain.setValueAtTime(bus.gain.value,now);bus.gain.setTargetAtTime(0,now,Math.max(.005,seconds/4))}
  if(bus||this.nodes.size)this.nodes.end(seconds*1.5+.02,()=>bus?.disconnect())
  this.bus=undefined;this.start=this.ends=-Infinity;this.given.clear()
 }
}
