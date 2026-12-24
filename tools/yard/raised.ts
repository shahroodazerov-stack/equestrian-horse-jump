// Prints a save in which a youngster of the yard is three years old and waits for its
// first rider. For the browser tests: npx tsx tools/yard/raised.ts
import {fresh} from '../../web/vault'
import {matured,open,teach} from '../../web/yard/growth'
import {lessonsFor,nameFoal,now,shelfOf} from '../../web/yard/shelf'
import {foaled} from './foaled'

export function raised(seed=9,weeks=161){
 const c=foaled(seed),q=shelfOf(c.state!).young[0],at=now(c);nameFoal(c,q.id,'Small Hours')
 let l=q.life;const back=weeks-(at-l.born);l.born-=back;l.diary=l.diary.map(e=>[e[0]-back,...e.slice(1)] as typeof e)
 for(let w=l.born;w<at;w++){l=matured(l,w);const o=open(l,w)[0];if(o&&o.id!=='back')l=teach(l,o.id,.95,w).life}
 q.life=matured(l,at);q.since-=back;if(lessonsFor(q,at)[0]?.id!=='back')throw Error('Nobody waits for a rider')
 return c
}
if(process.argv[1]?.endsWith('raised.ts')){const c=raised();if(process.env.SAY)console.error(JSON.stringify(shelfOf(c.state!).young[0]).slice(0,900));process.stdout.write(JSON.stringify({...fresh(),career:c}))}
