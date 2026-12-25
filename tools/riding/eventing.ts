// The cross-country of the three-day event, by hand on every riding: pace, stops and falls, beside the field of web/competition.ts.
import {presets} from '../../content/ride-events'
import {xc} from '../../content/courses'
import {round,entitled} from './round'
import {skills} from './players'
const c=xc,n=+(process.env.N??8)
for(const w of process.env.W!.split(',')){const sk=(skills as any)[w];let home=0,stops=0,falls=0;const pace:number[]=[],times:number[]=[]
 for(let seed=1;seed<=n;seed++){const r=round(c,sk,{seed,traits:entitled(120)});if(r.status===1){home++;pace.push(c.len/r.time);times.push(r.time)}stops+=r.stops;falls+=r.falls}
 pace.sort((a,b)=>a-b);console.log(process.env.RIDE22?.slice(-7,-5),c.id,'len',c.len.toFixed(0),'limit',c.limit,w,'home',home,'/',n,'stops',stops,'falls',falls,'pace',pace.map(x=>x.toFixed(2)).join(' '))}
