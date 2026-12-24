// Every name the two can need: riders by first name and family name, so that all
// pairs are covered, horses, places and classes. Plain JSON for lexicon.py.
//   npx --no-install tsx tools/voice/names.ts OUT.json
import {writeFileSync} from 'node:fs'
import {nations,horseNames} from '../../content/people'
import {coursesAt,mounts,stops} from '../../content/circuit'
import {horses} from '../../content/horses'
import {en} from '../../web/show/lines/en'
import {grandPrix} from '../../tests/show/gp'
const people=new Set<string>(),beasts=new Set<string>([...horseNames,...horses.map(h=>h.name),...mounts.map(m=>m[0])])
for(const n of Object.values(nations))for(const p of [...n.first.split(' '),...n.last.split(' ')])people.add(p)
// Some riders and horses are written by hand and come with the world list.
for(const site of [0,1])for(const seed of [1,2,3])for(const r of grandPrix(en,{site,seed}).rounds){for(const p of r.sit.rider.name.split(' '))people.add(p);beasts.add(r.sit.horse.name)}
writeFileSync(process.argv[2],JSON.stringify({people:[...people],horses:[...beasts],places:[...new Set(stops.flatMap(s=>[s.name,s.city]))],classes:[...new Set(stops.flatMap((_,i)=>coursesAt(i).map(c=>c.name)))]}))
