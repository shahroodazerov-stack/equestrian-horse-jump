import {readFileSync} from 'node:fs'
import * as T from 'three'
import {trails} from '../content/country'
import {roster} from '../web/crowd'
import {landmarks} from '../web/nature/landmarks'
import {markLanes} from '../web/nature/lanes'
import {clearings,park} from '../web/nature/park'
import {growRooms} from '../web/nature/rooms'
import {buildRooms} from '../web/nature/rooms-build'
import {woods} from '../web/wild'
import {relief} from '../web/wild-relief'
import {Run} from '../web/run'
import {coreFile} from '../web/riding-core'
import {packAssists} from '../content/ride-events'
import {empty,followLine,nearest} from '../web/sim'
import {clearance,forgets,gap,peopleOf,solidOf,stands,trunksOf} from '../web/ride/solid'
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(33))),c=trails[+process.argv[2]]
const r=relief(c)!,root=new T.Group(),trees:any[]=[],open=clearings(r)
roster.length=0;landmarks(root,r,false);markLanes(root,r,false);park(root,r,[],[],trees as never,false);const grown=growRooms(r,[...open],[...open],false);buildRooms(root,r,{value:0},false)
const plan=[...woods(r,open,trees as never,false),...grown.plants]
const list=[...trunksOf(plan as never),...peopleOf(roster)]
// how near the way itself comes to them
let least=9,where='';for(const p of c.route)for(const s of list)if(Math.abs(s[0]-p[0])<3&&Math.abs(s[1]-p[1])<3){const g=gap(s,p[0],p[1]);if(g<least){least=g;where=p.map(x=>x.toFixed(0)).join()}}
console.log(c.land,'things',list.length,'people',roster.length,'nearest to the way',least.toFixed(2),where)
const help=packAssists({eye:2,takeOff:true,balance:true,seat:true})
for(const wander of [0,1,2]){
 forgets(c);stands(c,list)
 const run=new Run(wasm,c,0,help,0,0,undefined,{version:33}),s=run.s;run.follow=wander===0;let near=9,does=[0,0,0,0],n=0,t0=performance.now(),at='',bad=0,slow=0
 while(s[0]<120*200&&!run.finished){const k=empty();k[6]=help;const goal=wander===2?3:4;if(s[5]<goal&&s[0]%60===0)k[5]|=1;if(goal===4)k[1]=.5
  if(wander)k[0]=.45*Math.sin(s[0]/1000+wander*2)+.3*Math.sin(s[0]/370)
  run.step(k);n++;does[run.wary.does]++;const q=clearance(c,s);if(q<near&&s[19]<0){near=q;at=`${(s[0]/120).toFixed(0)} s v ${s[4].toFixed(1)}`}if(q<0)bad++;if(s[4]<.3)slow++}
 console.log(' ',['on the line','wanders at a gallop','wanders in canter'][wander],'nearest',near.toFixed(2),at,'ticks through',bad,'does',does.join('/'),'stood',(slow/120).toFixed(0),'end',s[29],(s[0]/120).toFixed(0),'s, us a tick',((performance.now()-t0)/n*1000).toFixed(0))
}
