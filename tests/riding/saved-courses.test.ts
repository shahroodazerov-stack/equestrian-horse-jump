// A saved ride is found again by the name of its course, and then every fence has to stand where it
// stood. tests/riding/saved-courses.json knows the courses that players may have rides on. A course
// that was changed needs a new name, or its old plan in content/drawn-before.ts or country-before.ts.
//   WRITE=1 npx tsx tests/riding/saved-courses.test.ts   adds what is new, and never takes anything away
import {strict as assert} from 'node:assert'
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {courseBefore} from '../../content/before'
import {courseAt,coursesAt,stops} from '../../content/circuit'
import {hasSunday,sunday} from '../../content/sunday'
import {trails} from '../../content/country'
import {trailsBefore} from '../../content/country-before'
import type {Course} from '../../content/courses'
import {dash,nightAt} from '../../content/drawn'
import {shortened} from '../../content/jumpoff'
import {hash} from '../../web/sim'
const file='tests/riding/saved-courses.json',known:Record<string,number[]>=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{}
if(process.env.WRITE){
 const add=(k:string,c?:Course)=>{if(c&&!(known[k]??=[]).includes(hash(c)))known[k].push(hash(c))}
 for(const c of trails)add('trail '+c.id,c)
 stops.forEach((_,i)=>{for(const c of [...coursesAt(i),dash(i),nightAt(i)])if(c){
  add(i+' '+c.id,courseAt(i,c.id))
  // As careers and shows write them out: two heights, the jump-off, and Sunday's.
  for(const id of [c.id+'h120',c.id+'h145',...(shortened(c)?[c.id+'jh140']:[]),...(hasSunday(c)&&sunday(c)?[c.id+'sh120']:[])])add(i+' '+id,courseAt(i,id))
 }})
 writeFileSync(file,'{\n'+Object.entries(known).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n}\n')
}
const lost:string[]=[];let n=0
for(const [key,hashes] of Object.entries(known)){
 const [where,id]=key.split(' '),now=where==='trail'?[...trails,...trailsBefore()].filter(c=>c.id===id):[courseAt(+where,id),courseBefore(+where,id)]
 for(const h of hashes){n++;if(!now.some(c=>c&&hash(c)===h))lost.push(key)}
}
assert.deepEqual(lost,[],'Saved rides on these courses are lost')
assert.ok(n>700,'Only '+n+' courses')
console.log('Rides on',n,'courses are found again')
