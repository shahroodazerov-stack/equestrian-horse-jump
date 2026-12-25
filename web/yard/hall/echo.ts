// What one hears in an empty hall two hundred metres long: his feet in the sand, a blow
// through the nose, a broom somewhere, a switch, and after each of them the hall itself.
// The echo is worked out: iron, glass and stone, four seconds, and dull at the end.
import {clip} from '../../mesh'
import {ears} from '../barn/sound'

type Audio=Parameters<typeof ears>[0]
const room={seconds:4.2,late:.045,wet:.55,glass:3100}
let kept:{rate:number,buffer:AudioBuffer}|undefined
function hall(a:BaseAudioContext){
 if(kept?.rate===a.sampleRate)return kept.buffer
 const rate=a.sampleRate,n=Math.round(rate*room.seconds),b=a.createBuffer(2,n,rate)
 for(let c=0;c<2;c++){
  const x=b.getChannelData(c);let seed=9001+c*77,low=0;const r=()=>(seed=(seed*16807)%2147483647)/2147483647
  // The first answers come from the stands, the vault and the far window.
  for(const [at,k] of [[.061,.5],[.083,.38],[.131,.30],[.196,.22],[.44,.16]] as const)x[Math.round((at+.004*c)*rate)]+=k
  for(let i=Math.round(room.late*rate);i<n;i++){const t=i/rate,dull=1-Math.exp(-2*Math.PI*mixed(5200,700,t/2.4)/rate);low+=((2*r()-1)-low)*dull;x[i]+=low*Math.exp(-t*1.75)*.34*Math.min(1,(t-room.late)*14)}
 }
 kept={rate,buffer:b};return b
}
const mixed=(a:number,b:number,u:number)=>a+(b-a)*clip(u)
export type Echo=ReturnType<typeof echo>
export function echo(audio:Audio,share:()=>number){
 let bus:GainNode|undefined,wet:GainNode|undefined,over=false,foot=0
 const nodes:AudioNode[]=[]
 // Everything the yard can play goes through here, straight and by way of the hall.
 const into:Audio={get a(){return audio.a},get packs(){return audio.packs},get fx(){
  if(bus||!audio.a||!audio.fx||over)return bus??audio.fx
  const a=audio.a,room_=a.createConvolver(),soft=a.createBiquadFilter();bus=a.createGain();wet=a.createGain();room_.normalize=false;room_.buffer=hall(a);soft.type='lowpass';soft.frequency.value=room.glass;wet.gain.value=room.wet
  bus.connect(audio.fx);bus.connect(soft).connect(room_).connect(wet).connect(audio.fx);nodes.push(bus,soft,room_,wet);return bus
 }}
 const near=ears(into,share)
 return {
  ...near,
  // One hoof in deep sand, soft and close.
  step(level=1,pan=0){
   const a=audio.a,out=into.fx,n=foot++*7%10,take=a?.state==='running'&&out?audio.packs?.take('sand',n):undefined;if(!a||!out||!take)return false
   const node=a.createBufferSource(),gain=a.createGain(),side=a.createStereoPanner(),dull=a.createBiquadFilter();node.buffer=take.buffer;node.playbackRate.value=.80+.05*(n%4);dull.type='lowpass';dull.frequency.value=1500;gain.gain.value=share()*level*10**((-30-take.loud)/20);side.pan.value=clip(pan,-1,1)
   node.connect(dull).connect(gain).connect(side).connect(out);node.start();node.onended=()=>{for(const q of [node,dull,gain,side])q.disconnect()};return true
  },
  // A row goes out: the switch in its iron box, far away and heard twice.
  switch_(level=1,pan=0){near.knock(.55*level,pan,.9);return near.thud(.35*level,pan)},
  dispose(){over=true;near.dispose();setTimeout(()=>{for(const n of nodes)n.disconnect()},5200)}
 }
}
