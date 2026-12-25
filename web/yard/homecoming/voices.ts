// The two voices of the night: he calls from the ramp, and somebody answers from inside the
// barn, farther away and through the wood. Both are recorded, from the pack of the show stand.
import {ears} from '../barn/sound'
import type {Lungs} from '../../sound/lungs'
type Audio=Parameters<typeof ears>[0]&{whose?:()=>Lungs|undefined}
export function voices(audio:Audio,share:()=>number){
 const near=ears(audio,share),on=new Set<AudioBufferSourceNode>();let foot=0
 const sound=(group:string,n:number,o:{level:number,pan?:number,rate?:number,dull?:number})=>{
  const a=audio.a,out=audio.fx,t=audio.packs?.take(group,n);if(!a||a.state!=='running'||!out||!t)return false
  const node=a.createBufferSource(),gain=a.createGain(),side=a.createStereoPanner(),soft=a.createBiquadFilter();node.buffer=t.buffer;node.playbackRate.value=o.rate??1;soft.type='lowpass';soft.frequency.value=o.dull??16000
  gain.gain.value=share()*10**((o.level-t.loud)/20);side.pan.value=Math.max(-1,Math.min(1,o.pan??0));node.connect(soft).connect(gain).connect(side).connect(out);on.add(node)
  node.onended=()=>{on.delete(node);for(const q of [node,soft,gain,side])q.disconnect()};node.start();return true
 }
 // Two sounds of the end that nobody has recorded for us, worked out: the switch in the
 // lamp, and the big door on its rail, wheels that roll over the joints and a board that swings with them.
 const made=(long:number,level:number,pan:number,fill:(x:Float32Array,rate:number,r:()=>number)=>void)=>{
  const a=audio.a,out=audio.fx;if(!a||a.state!=='running'||!out)return false
  const b=a.createBuffer(1,Math.round(a.sampleRate*long),a.sampleRate),node=a.createBufferSource(),gain=a.createGain(),side=a.createStereoPanner();let seed=2027
  fill(b.getChannelData(0),a.sampleRate,()=>(seed=(seed*16807)%2147483647)/2147483647);node.buffer=b;gain.gain.value=share()*level;side.pan.value=pan;node.connect(gain).connect(side).connect(out);on.add(node)
  node.onended=()=>{on.delete(node);for(const q of [node,gain,side])q.disconnect()};node.start();return true
 }
 return {
  ...near,
  click:(pan=-.2)=>made(.24,.20,pan,(x,rate,r)=>{
   // Down, and when the cord is let go the spring comes back, softer.
   for(const [at,k] of [[0,1],[.135,.38]] as const)for(let i=0,from=Math.round(at*rate);i<.035*rate&&from+i<x.length;i++){const t=i/rate;x[from+i]+=k*(.55*Math.sin(2*Math.PI*2350*t)*Math.exp(-t*420)+.35*Math.sin(2*Math.PI*910*t)*Math.exp(-t*190)+.5*(2*r()-1)*Math.exp(-t*900))*Math.min(1,i/6)}
  }),
  rolls:(long=1.15,pan=.35)=>made(long,.30,pan,(x,rate,r)=>{
   let low=0,deep=0;const joints=Array.from({length:7},(_,i)=>(.10+.13*i+.03*r())*long)
   for(let i=0;i<x.length;i++){const t=i/rate,u=t/long,runs=Math.min(1,u*5)*(1-.35*u)*Math.min(1,(1-u)*14);low+=(2*r()-1-low)*.055;deep+=(low-deep)*.012;let v=(low-deep)*1.5*(.75+.25*Math.sin(t*61)*Math.sin(t*23));for(const j of joints){const d=t-j;if(d>0&&d<.12)v+=.34*Math.sin(2*Math.PI*96*d)*Math.exp(-d*44)}x[i]=v*runs}
  }),
  // The lorry has come a long way, and its engine gets cold: a tick of the metal, then a longer
  // wait for the next.
  cools:(long=16,pan=.55)=>made(long,.06,pan,(x,rate,r)=>{
   for(let at=.3,gap=.34;at<long-.1;at+=gap*(.6+.9*r()),gap*=1.09){
    const pitch=2100+1900*r(),k=(.35+.65*r())*(1-.5*at/long);for(let i=0,from=Math.round(at*rate);i<.05*rate&&from+i<x.length;i++){const t=i/rate;x[from+i]+=k*(.7*Math.sin(2*Math.PI*pitch*t)*Math.exp(-t*190)+.3*Math.sin(2*Math.PI*pitch*2.76*t)*Math.exp(-t*420))*Math.min(1,i/4)}
   }
  }),
  // A dog of the next farm has heard him, far away.
  dog:()=>sound('bark',1,{level:-43,pan:.7,rate:.94,dull:1300}),
  // He calls in his own voice.
  call:(pan=0)=>sound('neigh',0,{level:-24,pan,rate:audio.whose?.()?.rate??1}),
  // Lower, later in the breath, and without the edge that the wood keeps back.
  answer:(loud=1,pan=-.5)=>sound('neigh',1,{level:-34+4*(loud-1),pan,rate:.93,dull:1500}),
  // Iron on wet stones, and iron on boards with the hollow of the lorry under them.
  hoof(kind:'stone'|'wood',level:number,pan=0){const n=foot++*7%16;return sound(kind==='wood'?'wood':'road',n,{level:(kind==='wood'?-27:-31)+8*(level-.6),pan,rate:.92+.05*(foot%3),dull:kind==='wood'?5200:6500})},
  // `softly`: the last of what one hears goes on into the next page and fades there.
  dispose(softly=false){if(!softly)for(const q of on)try{q.stop()}catch{}near.dispose(softly?1.1:undefined)}
 }
}
