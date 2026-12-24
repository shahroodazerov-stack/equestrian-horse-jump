// Prints a save from the eleven months, for the browser tests: the mare is in
// the week that is asked for, a youngster that was sold has written, and a foal
// was born while nobody looked. npx tsx tools/yard/waited.ts [weeks] [seed]
import * as K from '../../web/career'
import {fresh} from '../../web/vault'
import {coverMare,now,passShelf,post,shelfOf,suitors} from '../../web/yard/shelf'

export function waited(weeks=2,seed=9){
 const c=K.found({name:'Robin Sample',team:'BEL',rider:1,look:2,horse:'Paperboat',hard:1,seed},60000),y=c.state!,m=y.horses[0],s=shelfOf(y);m.sex=0;y.week=12
 const cover=()=>{const why=coverMare(c,m.id,suitors(c)[1].key);if(why)throw Error('She is not covered: '+why);return s.due[s.due.length-1]}
 // A foal of last year that somebody bought, and a letter about it.
 s.sold=[{id:900,name:'Swiftlet',sex:0,born:now(c)-70,at:now(c)-61,seed:seed*31,of:[142,60,55,50,70,60],sent:0}];post(s,now(c))
 // A foal of this week. She did it by herself, and it has no name yet.
 const d=cover();d.end=['foal',now(c),''];d.seen=1;d.by='alone';d.c.at-=48;passShelf(y,c.season);y.week++
 const last=s.young.at(-1);if(last)last.miss=1
 // And the next one is on its way.
 const next={...d,c:{...d.c,at:now(c)-weeks,seed:seed*77},end:['foal',now(c)-weeks+48,''] as typeof d.end};delete next.by;delete next.saw;if(weeks<4)delete (next as {seen?:unknown}).seen;s.due=[next]
 return c
}
if(process.argv[1]?.endsWith('waited.ts')){const c=waited(Number(process.argv[2]||2),Number(process.argv[3]||9));process.stdout.write(JSON.stringify({...fresh(),career:c}))}
