// The gaits of the dressage horse in a Grand Prix Special that is ridden with reins, legs and weight alone, beside what was
// measured on real ones (docs/gaits.md). Until now a horse in the piaffe stood up straight and trod from foot to foot,
// because everything that gathers him hung on his pace, and in the extended canter his nose was behind the plumb line.
import assert from 'node:assert/strict'
import {measured,type Row} from '../../tools/gait/court'

// The middle one of three horses: one test of one horse goes this way or that by a stride.
const three=[await measured({most:5}),await measured({most:5,horse:1}),await measured({most:5,horse:2})]
const all=Object.fromEntries(Object.keys(three[0]).map(k=>{const of=three.map(t=>t[k]).filter(r=>r);return [k,Object.fromEntries(Object.keys(of[0]).map(f=>[f,of.map(r=>r[f as keyof Row] as number).sort((a,b)=>a-b)[of.length>>1]]))]})) as Record<string,Row>,{piaffe,passage,pirouette}=all
const within=(name:string,x:number,a:number,b:number)=>assert(x>=a&&x<=b,`${name}: ${x.toFixed(1)}, should be ${a} to ${b}`)
// The trunk goes up and down by 6.9 cm, 11.1 and 7.7 on the average of three horses, give or take 2.
within('piaffe, trunk up and down, cm',piaffe.trunk,4.8,9);within('passage, trunk up and down, cm',passage.trunk,9,12.8);within('collected trot, trunk up and down, cm',all['collected trot'].trunk,6.2,9.2)
// He sits: of all the figures the croup is lowest in the piaffe, and he goes uphill the most.
for(const k of ['collected trot','passage','collected canter','extended trot'])assert(piaffe.sits>all[k].sits+1&&piaffe.uphill>all[k].uphill,`${k}: he sits as much as in the piaffe`)
assert(pirouette.sits>all['collected canter'].sits+1,'in the pirouette he sits no more than in any collected canter')
assert(piaffe.rolls>2,'the back stands still in the piaffe')
// The middle of the other cannon is 36 cm up: so high the forefoot comes, and the hind foot to the fetlock.
within('piaffe, forefoot, cm',piaffe.fore,33,43);within('piaffe, hind foot, cm',piaffe.hind,22,31)
// The nose stays in front of the plumb line, in every gait, and the neck goes out in the extensions.
for(const [k,r] of Object.entries(all))within(k+', nose ahead of the plumb line',r.nose,4,22)
assert(all['extended canter'].neck<all['collected canter'].neck-8&&all['extended trot'].neck<all['collected trot'].neck-4,'he does not grow longer in the extensions')
assert(all['working trot'].neck>28,'the neck hangs in the working trot')
for(const [k,r] of Object.entries(all))within(k+', croup up and down, cm',r.croup,3,14)
console.log(`Eleven figures of the Special: trunk ${piaffe.trunk.toFixed(1)} cm in the piaffe, ${passage.trunk.toFixed(1)} in the passage, croup ${piaffe.sits.toFixed(0)} cm down, nose never behind the plumb line`)
