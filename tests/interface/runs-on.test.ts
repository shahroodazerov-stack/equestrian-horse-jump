// The bars for the leg on a horse that runs on by himself: then they ask for nothing, and whoever
// does what they say knocks down fewer rails than one who squeezes on every beat.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {coursesAt,stops,visit} from '../../content/circuit'
import {raised} from '../../content/classes'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {packAssists,St} from '../../content/ride-events'
import {Rider,skills} from '../../tools/riding/players'
import {presetAids} from '../../web/interface/aids'
import {Beat} from '../../web/interface/beat'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
const version=newest(0),core=new WebAssembly.Module(readFileSync(new URL('../../public/'+coreFile(version),import.meta.url))),aids=presetAids.club,help=packAssists(aids,version)
function rounds(horse:number,listens:boolean,many=14){
 const c=visit(raised(coursesAt(5)[1],120),5,horse,stops[5].sand);let faults=0,runs=0,all=0,times=0
 for(let seed=0;seed<many;seed++){
  const run=new Run(core,c,horse,help,0,0,undefined,{version,mount:{...neutral,...traitsOf(horse)}}),man=new Rider(c,{...skills.good,line:false,help:aids} as never,'p'+seed),beat=new Beat(version,false);run.steadies=true;let was=false
  while(!run.finished&&run.s[0]<120*130){
   const s=run.s,m=man.ride(s),bars=beat.look(s),on=!!bars?.runs
   if(bars){all++;if(on){runs++;assert(!bars.hit,'It says yes to a horse that runs away');assert(!(s[St.Left]>=0&&s[St.Left]<1.3),'The leg for the jump is not asked for')}}
   if(on&&!was)times++;was=on
   if(s[6]>=3&&s[19]<0){const q=s[7]%1;m[8]=m[9]=q>.45&&q<.62&&!(listens&&on)?1:0}
   run.step(m)
  }
  const r=run.finish(run.finished?0:6).result;faults+=r.status===1?r.score:20
 }
 return {faults,share:runs/all,times:times/many}
}
const heard=rounds(2,true),deaf=rounds(2,false),lazy=rounds(3,true,4),calm=rounds(0,true,6)
console.log('Sienna',heard,'and squeezed all the same',deaf,'Selene',lazy,'Thalia',calm)
assert(heard.share>.1&&heard.share<.7,'A hot horse runs on for a part of the round')
assert(heard.faults<.75*deaf.faults,'It is no help')
assert.equal(lazy.share,0,'Nobody runs on with Selene');assert(calm.share<heard.share/2)
