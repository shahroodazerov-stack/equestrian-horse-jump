// What rain and the horses before him do to a round, now that every hoof meets
// the ground of its own place. npx tsx tools/riding/physics/wet.ts [rounds] [height]
import {round,rounds,entitled,topHorse,clear} from '../round'
import {skills} from '../players'
import {Core,neutral,quiet,row,head} from './lib'
import {readFileSync} from 'node:fs'
import {trails} from '../../../content/country'
import {conditionsOf,footingOf} from '../../../web/light/conditions'
void conditionsOf;void footingOf
const n=+(process.argv[2]??66),tall=+(process.argv[3]??110)
console.log(head('ground, '+tall/100+' m','rider','clear','rails a round','stops','falls','home'))
for(const [name,ground] of [['one ground, grip 1',undefined],['dry, first to go',{grip:1,deep:0,wet:0,passes:1}],['dry, after 40',{grip:1,deep:0,wet:0,passes:40}],['damp .35, after 10',{grip:1,deep:0,wet:.35,passes:10}],['rain .7, after 10',{grip:1,deep:0,wet:.7,passes:10}],['flooded 1, after 40',{grip:1,deep:0,wet:1,passes:40}],['one ground, flooded',{grip:.88,deep:.3}]] as const)for(const who of ['beginner','good','near'] as const){
 let ok=0,rails=0,stops=0,falls=0,home=0
 for(const e of rounds(tall,n)){const r=round(e.course,skills[who],{seed:e.seed,traits:who==='near'?topHorse:entitled(tall),ground});ok+=+clear(r);rails+=r.rails;stops+=r.stops;falls+=r.falls;home+=+(r.status===1)}
 console.log(row(name,who,(100*ok/n).toFixed(0)+' %',rails/n,stops/n,falls/n,(100*home/n).toFixed(0)+' %'))
}
const wasm=new WebAssembly.Module(readFileSync(process.env.RIDE22??'public/ride24.wasm'))
for(const ground of [undefined,{grip:1,deep:0,wet:.6,passes:20}])for(const [name,c] of [['arena',rounds(110,1)[0].course],['country',trails[0]]] as const){
 const core=new Core(wasm,c,{traits:neutral,ground}),k=quiet(),from=process.hrtime.bigint();let t=0
 for(let i=0;i<60;i++){core.load();while(!core.state[29]&&core.state[0]<2500){core.step(k,()=>{});t++}}
 console.log(name,ground?'ground by place':'one ground',(Number(process.hrtime.bigint()-from)/1000/t).toFixed(2),'microseconds a step')
}
