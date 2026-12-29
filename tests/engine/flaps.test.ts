// The skirts of the rider's coat through a round, by their own weight: engine/soft/flaps.h by way of web/people/ride-skirts.ts. They come up on
// the way down from a fence, clap down as he lands, lie still on a horse that stands, and never leap.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Engine,setEngine} from '../../web/engine/engine'
import {EngineFlaps} from '../../web/engine/flaps'
import {ridden} from '../../tools/shoot/scripted'
import {poseOf} from '../people/behind-kit'
import {mare} from '../rig-canvas'
import {lookOf} from '../../web/wardrobe'
setEngine(new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))))
const {pair}=await import('../../web/pair'),run=ridden({rider:'good'}),actor=pair(await mare(true),0,0,true,run.course,false,{...lookOf(0),who:0})
let now:number[]|undefined;const {step}=EngineFlaps.prototype;EngineFlaps.prototype.step=function(...a){step.apply(this,a);now=[...this.off,...this.side,this.claps]}
let was:number[]|undefined,leap=0,most=0,claps=0,canter=0,n=0;const up:number[]=[],down:number[]=[];let air=false,landed=-1,top=0,hops=0
for(let t=600;t<3000;t++){
 poseOf(actor,run,t);if(!now)continue
 const s=run.s,high=Math.max(now[0],now[1]);assert(now.every(Number.isFinite))
 if(was){const d=Math.max(Math.abs(now[0]-was[0]),Math.abs(now[1]-was[1]));if(d>leap)leap=d}
 if(s[19]>=0){if(!air){air=true;top=0}top=Math.max(top,high)}
 else{if(air){air=false;up.push(top);hops++;landed=t;claps=0}if(landed>0&&t-landed<30)claps=Math.max(claps,now[4]);if(t===landed+30)down.push(claps);if(landed<0||t-landed>60){canter+=high;n++}}
 most=Math.max(most,high);was=now.slice()
}
canter/=n
assert(hops>=3,'no fences');assert(Math.min(...up)>.45,`over a fence they come up by ${up.map(x=>x.toFixed(2))}`);assert(Math.min(...down)>.15,`they do not clap down: ${down.map(x=>x.toFixed(2))}`)
assert(canter>.05&&canter<.35,`in the canter they stand off ${canter.toFixed(2)}`);assert(most<1.4,`up his back, ${most.toFixed(2)}`);assert(leap<.20,`they leap ${leap.toFixed(3)} in a tick`)
console.log(`OK skirts by weight: ${hops} fences, up by ${Math.min(...up).toFixed(2)} to ${Math.max(...up).toFixed(2)}, in the canter ${canter.toFixed(2)}, at most ${leap.toFixed(3)} a tick`)
