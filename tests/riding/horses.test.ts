// The horses of the game: traits in range, nobody good at everything, and
// different enough that the same rider has a different day on each of them.
import {strict as ok} from 'node:assert'
import {mounts} from '../../content/circuit'
import {coats} from '../../content/coats'
import {horseNames} from '../../content/people'
import {horseNamed,horses,traitsOf} from '../../content/horses'
import {checkedMount,neutral,traitNames} from '../../content/horse'

ok.equal(horses.length,10)
mounts.forEach(([name],i)=>{ok.equal(horses[i].name,name,'The first six stand in the order of the mounts');ok.equal(horses[i].look,i);ok.equal(traitsOf(i),horses[i].traits)})
ok.equal(new Set(horses.map(h=>h.name)).size,horses.length)
for(const h of horses){
 const {trust,temper,stride,...skill}=h.traits,v=Object.values(skill)
 ok.ok(checkedMount({...neutral,...h.traits}),h.name+' has traits the simulation takes')
 ok.ok(h.look>=0&&h.look<mounts.length&&h.coat in coats,h.name+' has a body and a coat')
 ok.ok(h.says.length>20&&h.says.length<=90&&h.says.endsWith('.'),h.name+' has one line a rider would say')
 ok.ok(Math.min(...v)<=60,h.name+' has something to ride around')
 ok.ok(v.filter(x=>x>=85).length<=3&&v.reduce((a,b)=>a+b,0)<=375,h.name+' is not good at everything')
 ok.ok(!horseNames.includes(h.name),'No other horse in the career is called '+h.name)
 ok.equal(horseNamed(h.name),h)
 ok.equal(h.price===undefined,horses.indexOf(h)<6,'Only the later four are for sale')
}
// Contrasts that a player must feel.
const by=(k:typeof traitNames[number])=>[...horses].sort((a,b)=>a.traits[k]-b.traits[k])
for(const k of ['care','courage','temper','stride'] as const){const l=by(k);ok.ok(l.at(-2)!.traits[k]-l[1].traits[k]>=35,'Two horses at each end of '+k)}
ok.ok(horses.filter(h=>h.traits.care>=80&&h.traits.courage<60).length>=2,'Two careful ones')
ok.ok(horses.filter(h=>h.traits.courage>=75&&h.traits.care<50).length>=2,'Two brave ones')
ok.ok(horses.filter(h=>h.traits.temper>=80).length>=2&&horses.filter(h=>h.traits.temper<=20).length>=2,'Two hot, two cold')
ok.ok(traitNames.every(k=>neutral[k]===50))
console.log('Horses: '+horses.length+' of them, none good at everything')
