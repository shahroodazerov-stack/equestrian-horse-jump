// Prints one ride for tools/sound/round.mjs: the first of a class that has what
// is asked for, round number `round`, a stored one from tests/traces or from a
// file with a ride in it. npx tsx tools/sound/ride.ts '{"site":1}'
// "hand" is a ride in the riding of today: "good" keeps him together and meets his
// fences, "idle" only steers, "rush" lets him run. "rider":"good" or "near" is a whole round in the newest riding.
import {readFileSync} from 'node:fs'
import {klass,again,describe} from '../../tests/show/rides'
import {read} from '../../web/show/moments'
import {empty} from '../../web/sim'
import {lessons} from '../../content/lessons'
import {ridden,round,today} from './today'
const o={site:1,course:0,seed:1,count:40,rubs:1,rails:1,round:-1,home:-1,trace:'',rider:'',file:'',...JSON.parse(process.argv[2]??'{}')}
const stored=o.file||o.trace&&`tests/traces/${o.trace}.json`,list=o.rider||o.hand||o.home>=0?[]:stored?[JSON.parse(readFileSync(stored,'utf8'))]:klass(o.site,o.course,o.count,o.seed)
const told=(r:never)=>read(again(r) as never,empty).moments
const pick=o.home>=0?ridden(lessons[o.home],o.hand||'good',o.seed):o.rider?round(o.site,o.course,o.rider,o.seed):o.hand?today(o.site,o.course,o.hand,o.seed):stored?list[0]:o.round>=0?list[o.round]:list.find(r=>{
 const m=told(r as never),n=(k:string)=>m.filter(x=>x.kind===k).length
 return r.result.status===1&&n('rub')>=o.rubs&&n('knock')>=o.rails&&n('knock')<=o.rails+1&&n('stop')===0
})
if(!pick)throw Error('No such ride in this class. Try another seed.')
console.error(stored||(o.home>=0?lessons[o.home].name:'')||(o.hand?o.hand+', ':'')+describe(pick))
console.log(JSON.stringify({ride:pick,site:stored||o.home>=0?-1:o.site,course:o.course}))
