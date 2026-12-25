// What one hears in the barn: a bolt, a brush, a nose, a horse at its hay, and
// the wind in the boards. All of it is recorded, quiet and close. There is no
// music here. If the file is missing or the sound is off, nothing happens.
import {clip} from '../../mesh'
import type {Day,Where} from '../../sound/barn'
import {Yard} from '../../sound/barn-play'

export type Cue='bolt1'|'bolt2'|'blow'|'sniff1'|'sniff2'|'sniff3'|'sniff4'
export type Bed='dandy'|'body'|'chew'|'wind'|'rain'
// Where each lies in public/stable/yard.mp3, in seconds: from and how long.
// tools/assets/yard/sounds.py writes this table.
const lies:Record<Cue|Exclude<Bed,'rain'>,[number,number]>={
 bolt1:[0.120,0.800],bolt2:[1.040,0.830],blow:[1.990,1.370],sniff1:[3.480,0.840],sniff2:[4.440,0.720],sniff3:[5.280,0.680],sniff4:[6.080,0.740],
 dandy:[6.940,3.600],body:[10.910,3.200],chew:[14.480,12.000],wind:[26.850,16.000]
}
// How loud each is at its loudest, and how fast it comes and goes, in seconds.
const loud:Record<Cue|Bed,number>={bolt1:.20,bolt2:.24,blow:.20,sniff1:.46,sniff2:.46,sniff3:.46,sniff4:.46,dandy:1.05,body:.95,chew:.95,wind:.42,rain:.30},swell:Record<Bed,[number,number]>={dandy:[.020,.055],body:[.030,.080],chew:[.25,.30],wind:[1.6,.5],rain:[1.8,.6]}
// Rain on old tiles, worked out once: a soft rush far up, and on top of it drops
// that each hit a tile of their own. The end runs into the beginning.
let shower:AudioBuffer|undefined
function rain(a:AudioContext){
 if(shower)return shower
 const rate=a.sampleRate,n=Math.round(rate*7),b=a.createBuffer(1,n,rate),x=b.getChannelData(0);let seed=4711,low=0,high=0,sum=0
 const r=()=>(seed=(seed*16807)%2147483647)/2147483647,k1=1-Math.exp(-2*Math.PI*2400/rate),k2=1-Math.exp(-2*Math.PI*420/rate)
 for(let i=-rate;i<n;i++){const w=2*r()-1;low+=(w-low)*k1;high+=(low-high)*k2;if(i>=0){const f=Math.min(1,(n-i)/rate*2);x[i]+=(low-high)*.20*f;if(i<rate/2)x[(n-Math.round(rate/2)+i)%n]+=(low-high)*.20*(i/rate*2)}}
 for(let d=0;d<7*210;d++){
  const at=Math.floor(r()*n),pitch=380+1500*r()**2,long=(.004+.016*r())*rate,loud=.05*Math.exp(1.5*(r()+r()-1)),turn=2*Math.PI*pitch/rate,count=Math.round(long*5)
  for(let i=0;i<count;i++)x[(at+i)%n]+=loud*Math.exp(-i/long)*(.6*Math.sin(turn*i)+.4*(2*r()-1)*Math.exp(-i/(long*.3)))
 }
 for(let i=0;i<n;i++)sum+=x[i]*x[i];const k=.06/Math.sqrt(sum/n);for(let i=0;i<n;i++)x[i]*=k
 return shower=b
}
let data:AudioBuffer|undefined,pending:Promise<void>|undefined
// Decoded once for the whole game. Under three megabytes in memory.
export const fetchSound=()=>load()
function load(){
 return pending??=fetch('./stable/yard.mp3').then(r=>{if(!r.ok)throw Error('No sound of the yard');return r.arrayBuffer()}).then(b=>new OfflineAudioContext(1,1,32000).decodeAudioData(b)).then(b=>{data=b}).catch(()=>{})
}
export type Ears=ReturnType<typeof ears>
type Takes={count(g:string):number,take(g:string,n:number):{buffer:AudioBuffer,loud:number}|undefined}
export function ears(audio:{a?:AudioContext,fx?:GainNode,packs?:Takes},share:()=>number){
 type Running={node:AudioBufferSourceNode,gain:GainNode,level:number,rate:number}
 const beds=new Map<Bed,Running>(),once=new Set<AudioBufferSourceNode>(),played:string[]=[],when=new Map<Cue,number>();let out:GainNode|undefined,over=false,nth=0,life:Yard|undefined
 const ready=()=>!over&&!!data&&audio.a?.state==='running'&&!!audio.fx
 const door=()=>{const a=audio.a!;if(!out){out=a.createGain();out.connect(audio.fx!)}out.gain.value=share();return out}
 void load()
 return {
  // A sound that happens once. It reports whether it could.
  play(cue:Cue,level=1,pan=0,rate=1){
   if(!ready())return false
   const a=audio.a!,node=a.createBufferSource(),gain=a.createGain(),side=a.createStereoPanner(),[from,long]=lies[cue]
   node.buffer=data!;node.playbackRate.value=rate;gain.gain.value=loud[cue]*level;side.pan.value=clip(pan,-1,1);node.connect(gain).connect(side).connect(door())
   once.add(node);node.onended=()=>{once.delete(node);node.disconnect();gain.disconnect();side.disconnect()};node.start(0,from,long);when.set(cue,a.currentTime);played.push(cue);if(played.length>20)played.shift();return true
  },
  // Something with a weight comes down in deep straw: a soft blow, low, and
  // the stalks that give way. Worked out, not recorded.
  thud(level=1,pan=0){
   if(!ready())return false
   const a=audio.a!,t=a.currentTime,side=a.createStereoPanner(),low=a.createOscillator(),body=a.createGain(),b=a.createBuffer(1,Math.round(a.sampleRate*.5),a.sampleRate),x=b.getChannelData(0),rush=a.createBufferSource(),dull=a.createBiquadFilter(),dry=a.createGain();let seed=991
   for(let i=0;i<x.length;i++){seed=(seed*16807)%2147483647;const u=i/x.length;x[i]=(2*seed/2147483647-1)*Math.exp(-7*u)*(.6+.4*Math.sin(u*90))}
   low.frequency.setValueAtTime(82,t);low.frequency.exponentialRampToValueAtTime(38,t+.16);body.gain.setValueAtTime(0,t);body.gain.linearRampToValueAtTime(.30*level,t+.012);body.gain.exponentialRampToValueAtTime(.001,t+.30)
   rush.buffer=b;dull.type='bandpass';dull.frequency.value=1500;dull.Q.value=.5;dry.gain.value=.16*level;side.pan.value=clip(pan,-1,1)
   low.connect(body).connect(side);rush.connect(dull).connect(dry).connect(side);side.connect(door());low.start(t);low.stop(t+.34);rush.start(t);rush.onended=()=>{for(const n of [low,body,rush,dull,dry,side])n.disconnect()};played.push('thud');if(played.length>20)played.shift();return true
  },
  // Wood on wood: a round pole that is knocked rings in two tones, low and dry.
  // A light touch is higher and shorter. A pole that falls comes down in sand.
  // Worked out, not recorded.
  knock(level=1,pan=0,light=0){
   if(!ready())return false
   const a=audio.a!,n=Math.round(a.sampleRate*.34),b=a.createBuffer(1,n,a.sampleRate),x=b.getChannelData(0),node=a.createBufferSource(),gain=a.createGain(),side=a.createStereoPanner();let seed=733+nth++*17
   const up=1+.22*light,tones=[[232,17,.55],[611,26,.42],[1130,44,.26],[2050,80,.12]]
   for(let i=0;i<n;i++){seed=(seed*16807)%2147483647;const t=i/a.sampleRate;let v=(2*seed/2147483647-1)*Math.exp(-t*240)*.7;for(const [f,d,k] of tones)v+=k*Math.sin(2*Math.PI*f*up*t)*Math.exp(-t*d*(1+.7*light));x[i]=v*Math.min(1,i/24)}
   node.buffer=b;gain.gain.value=.26*level;side.pan.value=clip(pan,-1,1);node.connect(gain).connect(side).connect(door());node.start();node.onended=()=>{for(const q of [node,gain,side])q.disconnect()};played.push('knock');if(played.length>20)played.shift();return true
  },
  // A click of the tongue: what one says to a horse that should go on.
  cluck(level=1){
   if(!ready())return false
   const real=audio.packs?.take('cluck',nth%6)
   if(real){const a=audio.a!,node=a.createBufferSource(),gain=a.createGain();node.buffer=real.buffer;node.playbackRate.value=.96+.08*((nth++*.618)%1);gain.gain.value=level*10**((-29-real.loud)/20);node.connect(gain).connect(door());node.start();node.onended=()=>{node.disconnect();gain.disconnect()};played.push('cluck');if(played.length>20)played.shift();return true}
   const a=audio.a!,n=Math.round(a.sampleRate*.05),b=a.createBuffer(1,n,a.sampleRate),x=b.getChannelData(0),node=a.createBufferSource(),gain=a.createGain();let seed=97+nth++*31
   const f=1180+140*((nth*.618)%1);for(let i=0;i<n;i++){seed=(seed*16807)%2147483647;const t=i/a.sampleRate;x[i]=(Math.sin(2*Math.PI*(f-3800*t)*t)*Math.exp(-t*130)+(2*seed/2147483647-1)*.5*Math.exp(-t*420))*Math.min(1,i/12)}
   node.buffer=b;gain.gain.value=.10*level;node.connect(gain).connect(door());node.start();node.onended=()=>{node.disconnect();gain.disconnect()};played.push('cluck');if(played.length>20)played.shift();return true
  },
  // A broom on concrete, one stroke of it. The recordings of the sound department have
  // three in a row, and these are the places where one begins and where it ends.
  broom(level=1,pan=0,n=nth++){
   if(!ready())return false
   const [which,from,long]=([[1,0,.56],[1,.86,.62],[1,1.82,.62],[0,.06,.42],[0,.66,.46]] as const)[n%5],take=audio.packs?.take('sweep',which);if(!take)return false
   const a=audio.a!,node=a.createBufferSource(),gain=a.createGain(),side=a.createStereoPanner(),now=a.currentTime,loud=level*10**((-33-take.loud)/20);node.buffer=take.buffer;node.playbackRate.value=.94+.1*((n*.618)%1);gain.gain.setValueAtTime(loud,now);gain.gain.setTargetAtTime(0,now+long*.8,.05);side.pan.value=clip(pan,-1,1)
   node.connect(gain).connect(side).connect(door());node.start(now,from,long+.12);node.onended=()=>{for(const q of [node,gain,side])q.disconnect()};played.push('broom');if(played.length>20)played.shift();return true
  },
  // A boot in deep straw: the heel goes in, the sole follows, and dry stalks break
  // one by one. Worked out, not recorded.
  rustle(level=1,pan=0){
   if(!ready())return false
   const a=audio.a!,rate=a.sampleRate,n=Math.round(rate*.46),b=a.createBuffer(1,n,rate),x=b.getChannelData(0),node=a.createBufferSource(),gain=a.createGain(),side=a.createStereoPanner();let seed=1409+nth++*53,low=0,high=0
   const r=()=>(seed=(seed*16807)%2147483647)/2147483647,swells=(t:number)=>Math.exp(-(((t-.07)/.045)**2))+.75*Math.exp(-(((t-.21)/.07)**2))
   for(let i=0;i<n;i++){const w=2*r()-1;low+=(w-low)*.34;high+=(low-high)*.10;x[i]=(low-high)*.30*swells(i/rate)}
   for(let k=0;k<70;k++){
    const t=(k%3?.07+.05*(r()+r()-1):.22+.09*(r()+r()-1)),at=Math.max(0,Math.floor(t*rate)),turn=2*Math.PI*(1500+3400*r()*r())/rate,long=(.0006+.0022*r())*rate,loud=.05+.30*r()**4,count=Math.round(long*6)
    for(let i=0;i<count&&at+i<n;i++)x[at+i]+=loud*Math.exp(-i/long)*(.55*Math.sin(turn*i)+.45*(2*r()-1))
   }
   node.buffer=b;gain.gain.value=.17*level;side.pan.value=clip(pan,-1,1);node.connect(gain).connect(side).connect(door());node.start();node.onended=()=>{for(const q of [node,gain,side])q.disconnect()};played.push('rustle');if(played.length>20)played.shift();return true
  },
  // Whether it has sounded in the last quarter of a minute.
  lately:(cue:Cue)=>when.has(cue)&&(audio.a?.currentTime??0)-when.get(cue)!<15,
  sniff(level=1,pan=0){return this.play(('sniff'+(1+nth++%4)) as Cue,level,pan,.95+.1*((nth*.618)%1))},
  // A sound that lasts, as loud as whatever makes it is busy. Ask every picture.
  bed(name:Bed,level:number,rate=1){
   if(!ready())return
   const a=audio.a!,now=a.currentTime;let b=beds.get(name)
   if(!b){
    if(level<=.001)return
    const node=a.createBufferSource(),gain=a.createGain(),[from,long]=name==='rain'?[-.1,7]:lies[name];node.buffer=name==='rain'?rain(a):data!;node.loop=true;node.loopStart=from+.1;node.loopEnd=from+.1+long;gain.gain.value=0;node.connect(gain).connect(door());node.start(0,from+.1+(nth++*.37%1)*(long-.2));beds.set(name,b={node,gain,level:0,rate:1})
   }
   if(Math.abs(b.level-level)>.003){b.gain.gain.setTargetAtTime(level*loud[name],now,swell[name][level>b.level?0:1]);b.level=level}
   if(Math.abs(b.rate-rate)>.01){b.node.playbackRate.setTargetAtTime(rate,now,.05);b.rate=rate}
  },
  // Everything else that lives here, and the wind: ask every picture. `wind` is how much
  // of it comes in, as with bed().
  air(where:Where,day:Day,wind:number){
   if(!ready())return
   // With so much else to hear the wind may step back.
   this.bed('wind',(where==='field'?.42:.55)*wind);this.bed('rain',where==='field'||where==='yard'?0:.5*day.wet)
   if(!audio.packs)return
   const [from,long]=lies.chew;life??=new Yard(audio.a!,door(),audio.packs,{hay:()=>data&&{buffer:data,from:from+.1,long},stamp:(level,pan)=>{this.thud(level,pan)},told(s){played.push(s);if(played.length>20)played.shift()}})
   life.be(where,day)
  },
  // The hands go down. Only the wind and the rain stay.
  still(){for(const k of beds.keys())if(k!=='wind'&&k!=='rain')this.bed(k,0)},
  get running(){return {beds:[...beds].map(([k,b])=>[k,b.level]),once:once.size,played:[...played],ready:ready()}},
  // `fade` is how slowly the lasting ones go, in seconds.
  dispose(fade=.12){
   over=true;const now=audio.a?.currentTime??0;life?.clear(.3+fade*3);life=undefined
   for(const b of beds.values()){b.gain.gain.setTargetAtTime(0,now,fade);b.node.onended=()=>{b.node.disconnect();b.gain.disconnect()};b.node.stop(now+.8+fade*3)}
   beds.clear();const o=out;out=undefined;if(o)setTimeout(()=>o.disconnect(),2500+fade*3000)
  }
 }
}
