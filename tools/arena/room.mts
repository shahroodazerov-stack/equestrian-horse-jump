// Where along the rail of a ring nobody ever rides: how far into the ring one may put something, over all courses of the venue
// with their jump-offs.
//   npx tsx tools/arena/room.mts 6            metres along the rail, place, metres free inside
import {coursesAt,stops} from '../../content/circuit'
import {dash,nightAt} from '../../content/drawn'
import {cut,shortened} from '../../content/jumpoff'
import {floorOf} from '../../content/small'
import {freeGround} from '../../web/people/crowd-jobs'
import {edge} from '../../web/arena/real/ringside'
for(const site of process.argv.slice(2).map(Number)){
 const all=[...coursesAt(site),...[dash(site),nightAt(site)].flatMap(c=>c??[])].filter(c=>c.mode===0||c.mode===3).map(c=>({...c,circuit:c.circuit??{site,mount:0,sand:stops[site].sand}})).flatMap(c=>shortened(c)?[c,cut(c)]:[c])
 const e=edge(floorOf(all[0])),free=all.map(c=>freeGround(c)),row:string[]=[]
 for(let d=0;d<e.long;d+=2){
  let deep=0;for(let b=.5;b<=8;b+=.5){const [x,z]=e.at(d,-b);if(free.some(f=>{const r=f(x,z,0);return r>=0?r<2.8:b>1.2}))break;deep=b}
  const [x,z]=e.at(d);if(deep>=1)row.push(`${d.toFixed(0).padStart(4)}: ${x.toFixed(1)},${z.toFixed(1)} ${deep}`)
 }
 console.log(`${stops[site].place} ${all.length} rides, rail ${e.long.toFixed(0)} m`);for(let i=0;i<row.length;i+=6)console.log(row.slice(i,i+6).map(r=>r.padEnd(26)).join(''))
}
