// How many beginners come home on the first weekend of a career. Every class that the first horse
// may enter, ridden by the artificial beginners of tests/interface/beginner.ts: on the first day
// along the line that is lent to them, from the second day on they steer as Novices, and read
// before a wide fence what the page says there (web/interface/before-wide.ts), unless QUIET is set.
//   node_modules/.bin/tsx tools/interface/first-weekend.ts [BEGINNERS] [novice|club|guided]
import {readFileSync} from 'node:fs'
import {packAssists,unpackAssists} from '../../content/ride-events'
import {calendar,opening} from '../../content/season-plan'
import * as K from '../../web/career'
import {classes} from '../../web/contest'
import {presetAids} from '../../web/interface/aids'
import {nightAids} from '../../web/interface/first-class'
import {groundOf} from '../../web/ride/ground'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {BeforeWide,takeBack} from '../../web/interface/before-wide'
import {approach} from '../../web/stride'
import {Beginner} from '../../tests/interface/beginner'
const many=Number(process.argv[2]??10),own=presetAids[(process.argv[3]??'novice') as 'novice'],version=newest(0),wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(version)))
const c=K.found({name:'Robin Sample',team:'GRE',rider:1,look:2,horse:'Paperboat',hard:1,seed:3});K.arrive(c,calendar(1).find(s=>s.week===opening&&!s.level)!.id,[1])
const list=classes(K.visiting(c)!),names=['Friday','Saturday','Sunday'];let first=0
while(c.state!.visit&&c.state!.visit.next<list.length){
 const k=list[c.state!.visit.next],horse=K.eligible(c.state!,k)[0]
 if(!horse||K.enter(c,horse.id)){K.skip(c);continue}
 const {course}=K.ticket(c)!,line=(first||=k.day)===k.day,help=packAssists(line?nightAids:own,version),ends:string[]=[]
 let home=0,clear=0
 for(let seed=1;seed<=many;seed++){
  const run=new Run(wasm,course,0,help,0,0,undefined,{version,ground:groundOf(course,version),mount:K.bodyOf(c.state!,horse)}),s=run.s,b=new Beginner(100+seed,1,true);if(line)run.follow=run.rec.follow=true
  // The quiet hand of the help for the turns, as steer() in web/interface/aids.ts sets it.
  else run.steadies=!!own.turn
  const wide=new BeforeWide,told=!line&&own===presetAids.novice&&!process.env.QUIET
  b.input.ups=()=>Math.max(1,3-s[5]);b.input.halted=()=>s[4]<.3;b.input.reverses=()=>true;b.input.saddle=()=>({help:unpackAssists(help),target:s[5],air:s[19]>=0,country:false,own:true})
  while(!run.finished&&s[0]<120*400){
   b.look(s[0]/120,{line:told&&wide.look(course,s,true)?takeBack():'',near:approach(course,s),target:s[25]<0?0:s[24],...(line?{alone:true}:{path:run.path,j:run.j})},course,s)
   const cmd=b.input.read(0);cmd[6]=help;if(s[0]%120===60&&s[5]<3)cmd[5]=1;run.step(cmd)
  }
  const at=course.g[s[24]]?.num??'finish',q=run.finish(run.finished?0:6).result;if(q.status===1){home++;if(!q.score)clear++;ends.push(q.score+'/'+q.time.toFixed(1))}else ends.push('out at '+at+' ('+(s[0]/120).toFixed(0)+' s)')
 }
 console.log(names[k.day-first],k.name,k.tall,line?'line lent':'steers','home',home,'of',many,'clear',clear,'|',ends.join(', '))
 K.ridden(c,{status:1,score:4,time:course.limit-5,tired:.05});if(c.state!.visit?.live)break
}
