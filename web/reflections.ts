import type {Course} from '../content/courses'
import {like,stops} from '../content/circuit'
import {atHome} from '../content/home'

// Approximate excess path lengths in metres from the boards, nearest
// occupied stand, roof or opposite terrace, and back wall. Effective
// paths for the mix, not acoustic measurements of the real venues.
const rings=[
 [11,19,34,51,.88,2900], // Athens
 [9,16,27,43,1.02,2600], // Aachen
 [13,24,36,56,.71,2490], // Calgary
 [12,17,31,46,.91,2370], // Dublin
 [15,26,42,62,.53,2180], // Rome
 [8,14,25,39,1.28,3940], // Paris
 [10,22,39,57,.65,3280], // Monaco
 [9,18,30,44,.97,3040], // Doha
 [7,13,21,33,1.41,3110], // Geneva
 [14,23,32,54,.72,2440]  // London
]
// The ring at home has a rail and no boards. What little comes back is from the long side
// of the barn and from the edge of the wood.
const yard=[29,64,118,205] as const
// Halls as they really are. Bercy is a bowl of concrete under a grid of steel, with cloth on the
// seats and twelve thousand people on them, built for concerts: it is dry for its size.
const bowls:Record<string,{ring:readonly [number,number,number,number,number,number],decay:number}>={
 palexpo:{ring:[9,27,46,58,.80,2000],decay:1.6},
 bercy:{ring:[7,19,37,64,.84,2200],decay:1.7}
}
export function acoustic(c:Course){
 if(atHome(c))return {taps:yard.map((metres,i)=>({time:metres/343,level:[.030,.034,.020,.010][i],pan:[-.55,-.3,.4,.1][i],cut:2100/(1+metres*.008)})),decay:0}
 const site=c.circuit?.site??0
 const hall=stops[site].hall?bowls[stops[site].hall!]:undefined,enclosed=!!hall||site===5||site===8
 const [a,b,d,e,wet,cut]=hall?.ring??rings[like(site)]
 const gain=c.mode===2?.042:c.mode===1?.48:wet
 const paths=[a,b,d,e]
 const early=enclosed?[.142,.127,.098,.069]:[.101,.079,.049,.029]
 const pan=[-.48,.44,-.23,.19]
 const taps=paths.map((metres,i)=>({
  time:metres/343,level:early[i]*gain,pan:pan[i],cut:cut/(1+metres*.018)
 }))
 // Glass, iron and stone let a sound go round for seconds. Paris is a nave of glass, 45 m
 // to the top of its dome. The hall of Geneva is as wide, but low and full of cloth.
 const decay=hall?.decay??(enclosed?(site===5?4.2:2.3):0)
 return {taps,decay}
}

// The room itself, once for each: noise that thins out, every pitch in a time of its own.
// High notes die first in the air. A tenth of a second passes before the far wall answers.
const rooms=new Map<string,AudioBuffer>()
export function roomOf(a:BaseAudioContext,decay:number){
 const id=decay+' '+a.sampleRate,known=rooms.get(id);if(known)return known
 const n=Math.round(a.sampleRate*Math.min(5,decay*1.1)),b=a.createBuffer(2,n,a.sampleRate),step=1/a.sampleRate
 let seed=1900
 for(let ear=0;ear<2;ear++){
  const d=b.getChannelData(ear),low=1-Math.exp(-2*Math.PI*320*step),high=1-Math.exp(-2*Math.PI*2200*step),thin=1-Math.exp(-2*Math.PI*90*step)
  const fall=[1.15,.86,.3].map(k=>Math.exp(-6.91*step/(decay*k))),e=[.8,1,.7]
  let p=0,q=0,r=0
  for(let i=Math.round((.041+.011*ear)*a.sampleRate);i<n;i++){
   seed=Math.imul(seed,1664525)+1013904223|0;const x=seed/2147483648
   p+=low*(x-p);q+=high*(x-q);r+=thin*(p-r)
   const rise=Math.min(1,(i*step-.04)/.09)
   d[i]=rise*((p-r)*2.2*e[0]+(q-p)*e[1]+(x-q)*e[2]*.5);for(let k=0;k<3;k++)e[k]*=fall[k]
  }
  // The end meets silence.
  for(let i=0,m=Math.round(.2*a.sampleRate);i<m;i++)d[n-1-i]*=i/m
 }
 let sum=0;for(let ear=0;ear<2;ear++)for(const x of b.getChannelData(ear))sum+=x*x
 const even=1/Math.sqrt(sum/2);for(let ear=0;ear<2;ear++){const d=b.getChannelData(ear);for(let i=0;i<n;i++)d[i]*=even}
 rooms.set(id,b);return b
}

export function reflections(a:BaseAudioContext,input:GainNode,out:AudioNode,c:Course){
 const {taps,decay}=acoustic(c)
 const entries:AudioNode[]=[],loops:GainNode[]=[]
 for(const [i,tap] of taps.entries()){
  const delay=a.createDelay(1),eq=a.createBiquadFilter(),gain=a.createGain(),side=a.createStereoPanner()
  delay.delayTime.value=tap.time;eq.frequency.value=tap.cut;eq.Q.value=-3
  gain.gain.value=tap.level;side.pan.value=tap.pan
  input.connect(delay).connect(eq).connect(gain).connect(side).connect(out)
  entries.push(delay)
 }
 // Beside the first echoes the whole hall. A seek or another course takes it away at once.
 if(decay){
  const hall=a.createConvolver(),wet=a.createGain();hall.normalize=false;hall.buffer=roomOf(a,decay);wet.gain.value=decay>3?.2:.17
  input.connect(hall).connect(wet).connect(out);entries.push(hall);loops.push(wet)
 }
 return ()=>{
  for(const node of entries){input.disconnect(node);node.disconnect()}
  for(const gain of loops)gain.disconnect()
 }
}
