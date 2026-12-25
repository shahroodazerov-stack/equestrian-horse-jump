// The two voices of the night: he calls from the ramp, and somebody answers from inside the
// barn, farther away and through the wood. Both are recorded, from the pack of the show stand.
import {ears} from '../barn/sound'
type Audio=Parameters<typeof ears>[0]
export function voices(audio:Audio,share:()=>number){
 const near=ears(audio,share),on=new Set<AudioBufferSourceNode>();let foot=0
 const sound=(group:string,n:number,o:{level:number,pan?:number,rate?:number,dull?:number})=>{
  const a=audio.a,out=audio.fx,t=audio.packs?.take(group,n);if(!a||a.state!=='running'||!out||!t)return false
  const node=a.createBufferSource(),gain=a.createGain(),side=a.createStereoPanner(),soft=a.createBiquadFilter();node.buffer=t.buffer;node.playbackRate.value=o.rate??1;soft.type='lowpass';soft.frequency.value=o.dull??16000
  gain.gain.value=share()*10**((o.level-t.loud)/20);side.pan.value=Math.max(-1,Math.min(1,o.pan??0));node.connect(soft).connect(gain).connect(side).connect(out);on.add(node)
  node.onended=()=>{on.delete(node);for(const q of [node,soft,gain,side])q.disconnect()};node.start();return true
 }
 return {
  ...near,
  call:(pan=0)=>sound('neigh',0,{level:-24,pan}),
  // Lower, later in the breath, and without the edge that the wood keeps back.
  answer:(loud=1,pan=-.5)=>sound('neigh',1,{level:-34+4*(loud-1),pan,rate:.93,dull:1500}),
  // Iron on wet stones, and iron on boards with the hollow of the lorry under them.
  hoof(kind:'stone'|'wood',level:number,pan=0){const n=foot++*7%16;return sound(kind==='wood'?'wood':'road',n,{level:(kind==='wood'?-27:-31)+8*(level-.6),pan,rate:.92+.05*(foot%3),dull:kind==='wood'?5200:6500})},
  dispose(){for(const q of on)try{q.stop()}catch{}near.dispose()}
 }
}
