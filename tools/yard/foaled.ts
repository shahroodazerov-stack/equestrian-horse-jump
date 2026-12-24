// Prints a save in which a mare of the career has foaled this week and the foal
// has no name yet. For the browser tests: npx tsx tools/yard/foaled.ts [seed]
import * as K from '../../web/career'
import {fresh} from '../../web/vault'
import {coverMare,night,now,passShelf,shelfOf,suitors} from '../../web/yard/shelf'

export function foaled(seed=9){
 const c=K.found({name:'Robin Sample',team:'BEL',rider:1,look:2,horse:'Paperboat',hard:1,seed},60000),y=c.state!,m=y.horses[0];m.sex=0;y.week=12
 const why=coverMare(c,m.id,suitors(c)[1].key);if(why)throw Error('She is not covered: '+why)
 // Eleven months later. The rules of the stud do the rest.
 const d=shelfOf(y).due[0];d.end=['foal',now(c),''];d.seen=1;d.c.at-=48;passShelf(y,c.season);y.week++
 return c
}
if(process.argv[1]?.endsWith('foaled.ts')){const c=foaled(Number(process.argv[2]||9));if(process.env.SAY)console.error(night(shelfOf(c.state!).young[0]));process.stdout.write(JSON.stringify({...fresh(),career:c}))}
