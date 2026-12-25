// Six horses, told apart by their canter alone, and that from behind: there the camera of the game is, and neck, nose and
// knee are hidden by the rider. Each goes a ride of his own on the riding of today. On riding 26 the trunk rocked,
// and the hips tipped and rolled, by the same amount in all six, because at the canter they hang on the feet.
import assert from 'node:assert/strict'
import {horses} from '../../content/horses'
import {apart,behind,canter,type Sight} from '../../tools/gait/six'

const rows=await Promise.all([0,1,2,3,4,5].map(i=>canter(i))),of=(k:keyof Sight)=>rows.map(r=>r[k])
let near=Infinity,who=''
for(let i=0;i<6;i++)for(let j=0;j<i;j++){
 const d=apart(rows[i],rows[j],behind),all=Math.hypot(...d.map(x=>x[1])),clear=d.filter(x=>x[1]>=1).length,name=`${horses[j].name} and ${horses[i].name}`
 if(all<near){near=all;who=name}
 assert(clear>=2&&all>2.3,`${name} canter alike from behind (${d.map(([k,x])=>k+' '+x.toFixed(1)).join(', ')})`)
}
// Each is known for something, and stays a horse with it: no trunk rocks by more than 13 degrees and no hip tips by more than 22.
const [thalia,orion,sienna,selene,mistral,vesper]=[0,1,2,3,4,5]
const most=(k:keyof Sight,i:number)=>assert(of(k)[i]===Math.max(...of(k)),`${horses[i].name} is not the one with the most ${k}`),least=(k:keyof Sight,i:number)=>assert(of(k)[i]===Math.min(...of(k)),`${horses[i].name} is not the one with the least ${k}`)
least('rocks',orion);most('rocks',selene);most('sits',selene);most('rolls',mistral);most('tail',vesper);most('crook',vesper);least('crook',sienna)
assert(Math.max(...of('rocks'))<13&&Math.max(...of('tips'))<22&&Math.max(...of('rolls'))<16&&Math.abs(rows[thalia].crook)<2)
console.log(`Six horses, six canters, from behind as well; the nearest two are ${who}, ${near.toFixed(1)} times what a person sees`)
