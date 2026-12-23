// Writes rounds of the scripted riders as saved rides, for everyone who needs
// the events of a real round: npx tsx tools/riding/record.ts OUT_DIR
import {mkdirSync,writeFileSync} from 'node:fs'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {Happens,packAssists} from '../../content/ride-events'
import {Run} from '../../web/run'
import {tracks} from '../../content/circuit'
import {Rider,skills} from './players'
import {wasm} from './round'
const [out='/tmp/rounds']=process.argv.slice(2),name=Object.fromEntries(Object.entries(Happens).map(([k,v])=>[v,k]))
mkdirSync(out,{recursive:true})
for(const [file,who,ring,mount,seed] of [['clear','near',3,0,1],['rails','good',3,1,1],['hot','good',4,2,3],['stops','beginner',4,5,2],['wild','pace',4,4,4]] as const){
 const c=tracks[ring],skill=skills[who],run=new Run(wasm(),c,mount%3,packAssists(skill.help),0,3,undefined,{version:22,mount:{...neutral,...traitsOf(mount)!}}),rider=new Rider(c,skill,seed)
 while(!run.finished&&run.s[0]<120*c.limit*1.8)run.step(rider.ride(run.s))
 const ride=run.finish(run.finished?0:6),count:Record<string,number>={}
 for(const e of ride.events)count[name[e.type]]=(count[name[e.type]]??0)+1
 writeFileSync(out+'/'+file+'.json',JSON.stringify(ride))
 console.log(file,ride.result,Object.entries(count).map(q=>q.join(' ')).join(', '))
}
