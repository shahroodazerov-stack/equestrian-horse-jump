// Prints one ride for tools/sound/round.mjs: the first of a class that has what
// is asked for, or one of public/rounds.json. npx tsx tools/sound/ride.ts '{"site":1}'
import {readFileSync} from 'node:fs'
import {klass,again,describe} from '../../tests/show/rides'
import {read} from '../../web/show/moments'
import {empty} from '../../web/sim'
const o={site:1,course:0,seed:1,count:40,rubs:1,rails:1,round:'',...JSON.parse(process.argv[2]??'{}')}
const list=o.round?JSON.parse(readFileSync('public/rounds.json','utf8')).filter((r:{id:string})=>r.id===o.round):klass(o.site,o.course,o.count,o.seed)
const told=(r:never)=>read(again(r) as never,empty).moments
const pick=o.round?list[0]:list.find(r=>{
 const m=told(r as never),n=(k:string)=>m.filter(x=>x.kind===k).length
 return r.result.status===1&&n('rub')>=o.rubs&&n('knock')>=o.rails&&n('knock')<=o.rails+1&&n('stop')===0
})
if(!pick)throw Error('No such ride in this class. Try another seed.')
console.error(o.round||describe(pick))
console.log(JSON.stringify({ride:pick,site:o.round?-1:o.site,course:o.course}))
