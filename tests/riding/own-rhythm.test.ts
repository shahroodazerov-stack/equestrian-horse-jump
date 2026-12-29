// Every horse canters in his own rhythm from riding 38 on (sim/world/horse.h, 7). The first horse of the game goes as on 37, step for
// step. At the same speed a long horse takes fewer and longer strides than a short one.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {coursesAt} from '../../content/circuit'
import {neutral} from '../../content/horse'
import {horses,traitsOf} from '../../content/horses'
import {packAssists} from '../../content/ride-events'
import {presetAids} from '../../web/interface/aids'
import {groundOf} from '../../web/ride/ground'
import {coreFile} from '../../web/riding-core'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
const c=coursesAt(1)[0]
function canter(h:number,v:number){
 const help=packAssists({...presetAids.club},v),run=new Run(new WebAssembly.Module(readFileSync('public/'+coreFile(v))),c,h,help,0,0,undefined,{version:v,mount:{...neutral,...traitsOf(h)},ground:groundOf(c,v)}),s=run.s
 let beats=0,n=0,all=7
 for(let t=0;t<120*14;t++){const m=[...empty(),0,0] as ReturnType<typeof empty>
  m[6]=help;m[0]=.45;m[8]=m[9]=s[7]>.42&&s[7]<.6?.6:0;if(t%60===30&&s[5]<3)m[5]=1
  run.step(m);if(t>720&&s[6]>=3){beats+=s[10];n++}
  for(let i=1;i<48;i++)all=Math.imul(all,31)+Math.round(s[i]*1000)|0}
 return {rate:beats/n,n,all}
}
assert.equal(canter(0,38).all,canter(0,37).all,'the first horse goes differently')
const rates=horses.map((h,i)=>{const now=canter(i,38);assert.ok(now.n>300,h.name+' hardly canters');return now.rate}),named=(n:string)=>rates[horses.findIndex(h=>h.name===n)]
console.log(horses.map((h,i)=>`${h.name} ${rates[i].toFixed(2)}`).join(', '))
for(const r of rates)assert.ok(r>1.48&&r<1.92,'no horse canters like that: '+r)
assert.ok(named('Sienna')-named('Thalia')>.08,'the short one is not quicker');assert.ok(named('Thalia')-named('Mistral')>.11,'the long one is not slower')
assert.ok(Math.max(...rates)-Math.min(...rates)>.22,'they all go to one drum')
