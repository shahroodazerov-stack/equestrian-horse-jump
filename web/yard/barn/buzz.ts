// The motor of the clippers. It hums twice for each turn of the mains, rattles in its
// steel head, and goes down and dull when the blades are in thick hair. Under it one hears
// the hair itself. Worked out, not recorded.
import {clip} from '../../mesh'

export type Buzz=ReturnType<typeof buzz>
let motor:AudioBuffer|undefined,hairs:AudioBuffer|undefined
function make(a:AudioContext){
 if(motor&&hairs)return
 const rate=a.sampleRate,n=Math.round(rate*2),m=a.createBuffer(1,n,rate),h=a.createBuffer(1,n,rate),x=m.getChannelData(0),y=h.getChannelData(0);let seed=2027,low=0,high=0,sum=0
 const r=()=>(seed=(seed*16807)%2147483647)/2147483647,parts=Array.from({length:34},(_,k)=>{const f=k+1;return [f*100,(f===1?.55:f===2?1:f===3?.62:1/f**.92)*(.45+.9*r())*(f>9&&f<22?1.5:1),2*Math.PI*r()] as const})
 for(let i=0;i<n;i++){
  const t=i/rate,turn=(t*100)%1;let v=0;for(const [f,k,p] of parts)v+=k*Math.sin(2*Math.PI*f*t+p)
  // Steel on steel, twice a turn, and no two strokes alike.
  const w=2*r()-1;low+=(w-low)*.52;high+=(low-high)*.16;v+=(low-high)*2.3*(Math.exp(-turn*9)+.6*Math.exp(-((turn+.5)%1)*11));x[i]=v*(1+.05*Math.sin(2*Math.PI*3*t)+.03*Math.sin(2*Math.PI*7.5*t));sum+=x[i]*x[i]
 }
 let k=.10/Math.sqrt(sum/n);for(let i=0;i<n;i++)x[i]*=k
 // Hair that is cut: thousands of small dry snaps that run into a hiss.
 for(let i=0;i<n;i++)y[i]=(2*r()-1)*.10
 for(let d=0;d<5200;d++){const at=Math.floor(r()*n),long=(.0003+.0011*r())*rate,loud=.5*r()**3,c=Math.round(long*5);for(let i=0;i<c;i++)y[(at+i)%n]+=loud*(2*r()-1)*Math.exp(-i/long)}
 sum=0;for(let i=0;i<n;i++)sum+=y[i]*y[i];k=.09/Math.sqrt(sum/n);for(let i=0;i<n;i++)y[i]*=k
 motor=m;hairs=h
}
export function buzz(audio:{a?:AudioContext,fx?:GainNode},share:()=>number){
 let live:{run:AudioBufferSourceNode,cut:AudioBufferSourceNode,dull:BiquadFilterNode,loud:GainNode,snap:GainNode,out:GainNode}|undefined
 const start=()=>{
  const a=audio.a!;make(a);const run=a.createBufferSource(),cut=a.createBufferSource(),dull=a.createBiquadFilter(),band=a.createBiquadFilter(),loud=a.createGain(),snap=a.createGain(),out=a.createGain()
  run.buffer=motor!;cut.buffer=hairs!;run.loop=cut.loop=true;dull.type='lowpass';dull.frequency.value=5200;dull.Q.value=.6;band.type='bandpass';band.frequency.value=2300;band.Q.value=.55;loud.gain.value=snap.gain.value=0;out.gain.value=share()
  run.connect(dull).connect(loud).connect(out);cut.connect(band).connect(snap).connect(out);out.connect(audio.fx!);run.start();cut.start();live={run,cut,dull,loud,snap,out}
 }
 return {
  // on: is the switch on. press: do the blades lie on the horse. load: how much hair is in them.
  // skate: they slide over the hair and cut nothing, so the motor runs free and bright.
  step(on:boolean,press:number,load:number,skate=0){
   if(audio.a?.state!=='running'||!audio.fx)return
   if(!live){if(!on)return;start()}
   const t=audio.a.currentTime,q=live!,l=clip(load);q.out.gain.value=share()
   q.loud.gain.setTargetAtTime(on?.30+.10*l:0,t,on?.07:.05);q.run.playbackRate.setTargetAtTime(on?1-.03*press*(1-skate)-.17*l+.035*skate:.35,t,on?.045:.12);q.dull.frequency.setTargetAtTime(5200-2300*press*(1-skate)-1900*l+1600*skate,t,.05);q.snap.gain.setTargetAtTime(on?.75*l:0,t,.03)
  },
  get on(){return !!live},
  dispose(){const q=live;live=undefined;if(!q||!audio.a)return;const t=audio.a.currentTime;q.loud.gain.setTargetAtTime(0,t,.05);q.snap.gain.setTargetAtTime(0,t,.03);q.run.playbackRate.setTargetAtTime(.3,t,.12);q.run.stop(t+.5);q.cut.stop(t+.5);q.run.onended=()=>q.out.disconnect()}
 }
}
