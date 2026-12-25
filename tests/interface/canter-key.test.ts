// The key that is named to a horse that stands brings him to a canter, with the help of
// every preset and on every key it can be. Run: npx tsx tests/interface/canter-key.test.ts
import {strict as ok} from 'node:assert'
import {packAssists,presets,St} from '../../content/ride-events'
import {coursesAt,visit} from '../../content/circuit'
import {Input,defaults} from '../../web/controls'
import {canterKey} from '../../web/interface/aids'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {readFileSync} from 'node:fs'
const c=visit(coursesAt(0)[0],0,0,false)
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(newest(c.mode))))
let clock=0;performance.now=()=>clock*1000
const gaitWith=(name:keyof typeof presets,key?:'jump'|'up')=>{
 const version=newest(c.mode),help=packAssists(presets[name],version),run=new Run(wasm,c,0,help,0,0,undefined,{version}),s=run.s,input=new Input({...defaults},()=>{},()=>{}),named=key??canterKey(run,false)
 input.device='keys';input.ups=()=>Math.max(1,3-s[5]);input.halted=()=>s[St.Speed]<.3;input.reverses=()=>true;input.saddle=()=>({help:presets[name],target:s[5],air:s[St.Air]>=0,country:false,own:true})
 // Pressed for half a second, every second, for six seconds.
 let best=0;clock=0
 for(let i=0;i<720;i++){clock+=1/120;if(i%120===0)input.press(named,true);if(i%120===60)input.press(named,false);const q=input.read(0);q[6]=help;run.step(q);best=Math.max(best,s[5])}
 return best
}
for(const name of Object.keys(presets) as (keyof typeof presets)[])ok.equal(gaitWith(name),3,name+' never canters')
ok.ok(gaitWith('club','up')<3,'Forward alone is a walk for whoever has the leg')
console.log('The key that is named brings him to a canter')
