// Somebody who has gone past the lessons and never steers: with the line that is lent to him he
// gets home in the ring and across the country. Without it nobody did in the country, and he rode
// out of the ring. Run: npx tsx tests/interface/lent-line.test.ts
import {strict as ok} from 'node:assert'
import {readFileSync} from 'node:fs'
import {packAssists,unpackAssists} from '../../content/ride-events'
import {coursesAt} from '../../content/circuit'
import {trails} from '../../content/country'
import {lessons} from '../../content/lessons'
import {nightAids} from '../../web/interface/first-class'
import {led} from '../../web/interface/lesson-book'
import {groundOf} from '../../web/ride/ground'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {approach} from '../../web/stride'
import {checked,fresh,type Ride} from '../../web/vault'
import {Beginner} from './beginner'
const ring=coursesAt(1)[1],land=trails.find(c=>c.land==='shore')!
for(const c of [ring,land])for(let k=1;k<=2;k++){
 const version=newest(c.mode),wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(version))),help=packAssists(nightAids,version)
 const run=new Run(wasm,c,0,help,0,0,undefined,{version,ground:groundOf(c,version)}),b=new Beginner(100+k,1,true),s=run.s;run.follow=run.rec.follow=true
 b.input.ups=()=>Math.max(1,3-s[5]);b.input.halted=()=>s[4]<.3;b.input.reverses=()=>true;b.input.saddle=()=>({help:unpackAssists(help),target:s[5],air:s[19]>=0,country:c.mode===2,own:true})
 while(!run.finished&&s[0]<120*400){
  b.look(s[0]/120,{line:'',near:approach(c,s),target:s[25]<0?0:s[24],alone:true},c,s)
  const cmd=b.input.read(0);cmd[6]=help;if(s[0]%120===60&&s[5]<3)cmd[5]=1;run.step(cmd)
 }
 const q=run.finished?run.finish().result:undefined;ok.equal(q?.status,1,c.id+' '+k);console.log(c.id,q!.score,q!.time)
}
// Until when: he has steered himself for some seconds, or ridden lesson 2, or come home alone.
const none={best:{},rides:[]};ok.equal(led(none),true);ok.equal(led({...none,reins:1}),false)
ok.equal(led({...none,best:{[lessons[1].id+'-1-0']:50}}),false)
ok.equal(led({...none,rides:[{follow:false,c:ring,result:{status:1}} as unknown as Ride]}),false)
ok.equal(checked({...fresh(),reins:1}).reins,1,'The save keeps it');ok.equal(checked(fresh()).reins,undefined)
console.log('Whoever never steers gets home, and whoever steers is let go')
