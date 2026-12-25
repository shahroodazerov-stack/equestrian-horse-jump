// Six horses, one course: what differs with the club's helps, and with none. Paris, the horses of the start page.
import {coursesAt,stops} from '../../content/circuit'
import {raised} from '../../content/classes'
import {horses} from '../../content/horses'
import {presets,St} from '../../content/ride-events'
import {round} from './round'
import {skills} from './players'
const n=+(process.env.N??16),tall=+(process.env.TALL??140)
for(const w of process.env.W!.split(','))for(const h of [0,1,2,3,4,5]){
 const m:any=(horses as any)[h];let c=0,f=0,t=0,ag=0,argued=0,heat=0,look=0,k=0,runs=0,want=0
 const [who,help]=w.split('/')
 for(let seed=1;seed<=n;seed++){let most=0,land=0,since=1e9,vs=0
  const r=round(raised(coursesAt(5)[2]!,tall),(skills as any)[who!],{seed,traits:m.traits??m,nature:+(process.env.NATURE??1) as 0|1,help:(presets as any)[help!],act:s=>{const a=s[St.Against]!;most=Math.max(most,a);heat+=s[St.Heat]!;k++;if(s[19]!>=0){since=0;vs=s[4]!}else{since++;if(since===96){runs+=s[4]!-vs;want++}}}})
  c+=+(r.status===1&&!r.faults);f+=r.faults;t+=r.time;ag=Math.max(ag,most);argued+=+(most>.25);look+=r.fences.filter(q=>q.look>.25).length}
 console.log(w,m.name,'clear',(c/n*100).toFixed(0),'faults',(f/n).toFixed(1),'time',(t/n).toFixed(1),'| argued',argued,'most',ag.toFixed(2),'heat',(heat/k).toFixed(2),'looks',(look/n).toFixed(1),'pace .8 s after landing',(runs/want).toFixed(2))}
