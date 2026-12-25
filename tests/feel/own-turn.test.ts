// The first turns without the help for them, ridden against the clock. Who gives no inside leg is
// told which one it is in every turn, and on the right side. Who gives it is left in peace after
// three turns. And it is worth it: a practised rider is quicker without that help.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {packAssists,presets} from '../../content/ride-events'
import {Rider,skills} from '../../tools/riding/players'
import {clockCourse,places,total} from '../../web/interface/clock'
import {OwnTurn} from '../../web/interface/own-turn'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {followLine} from '../../web/sim'
const v=newest(0),core=new WebAssembly.Module(readFileSync('public/'+coreFile(v)))
function ride(turn:boolean,knows:boolean,site:number,seed:number,seen=new OwnTurn){
 const help={...presets.club,turn},c=clockCourse(0,site),run=new Run(core,c,0,packAssists(help,v),0,0,undefined,{version:v,mount:{...neutral,...traitsOf(0)}}),s=run.s
 const man=new Rider(c,{...skills.near,help:{...help,turn:turn||!knows}},String(seed),1.4);run.steadies=turn
 let told=0,wrong=0,last=0;seen.begin()
 while(!run.finished&&s[0]!<120*90&&!s[28]&&!run.round){
  const m=[...man.ride(s)];while(m.length<10)m.push(0);m[6]=packAssists(help,v);run.step(m)
  if(s[0]!%15||s[19]!>=0||s[6]!<3)continue
  const way=followLine(s,run.path,run.j),ask=seen.look(way,m[8]!,m[9]!,.125)
  if(ask&&!last)told++;if(ask&&Math.abs(way)>.12&&ask!==Math.sign(way))wrong++;last=ask
 }
 return {told,wrong,run}
}
const none=new OwnTurn,off=places.slice(0,4).map((p,i)=>ride(false,false,p.site,i,none))
assert.ok(off.every(q=>q.told>=1&&!q.wrong),'Told, and never to the other side');assert.ok(!none.learned)
const one=new OwnTurn,own=places.map((p,i)=>ride(false,true,p.site,i,one)),helped=places.map((p,i)=>ride(true,true,p.site,i))
assert.ok(own.every(q=>!q.wrong));assert.ok(one.learned);assert.equal(own.slice(3).reduce((n,q)=>n+q.told,0),0,'Silent once he can do it')
const time=(all:typeof own)=>{const t=all.filter(q=>q.run.finished&&q.run.s[29]===1).map(q=>total(q.run.finish(0)));assert.ok(t.length>=6,`${t.length} of 8 home`);return t.sort((a,b)=>a-b)[t.length>>1]!}
const [a,b]=[time(own),time(helped)];console.log(`Own turns ${a.toFixed(1)} s, helped ${b.toFixed(1)} s. Told ${off.map(q=>q.told)} without the leg, ${own.map(q=>q.told)} with it`)
assert.ok(a<b,'His own turns are the quicker ones')
