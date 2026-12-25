// A horse that leans on a held rein is named, and nobody asks for a leg against it. Whoever takes and gives hears nothing.
import assert from 'node:assert/strict'
import {St} from '../../content/ride-events'
import {Beat} from '../../web/interface/beat'
// A canter in which the rein is held from one second to another. Holding makes him lean, giving ends it.
function ride(holds:(t:number)=>boolean){
 const beat=new Beat(33,false),s=new Float32Array(200),said:string[]=[];let from=-1,to=-1
 for(let i=0;i<120*8;i++){
  const t=i/120,rein=holds(t);s[0]=i;s[4]=5;s[5]=s[6]=3;s[7]=i/70;s[19]=-1;s[St.Left]=-1
  s[St.Against]=Math.max(0,Math.min(1,s[St.Against]+(rein?.9:-1.25)/120))
  const b=beat.look(s,rein?1:0),what=b?.pulls?'pulls':b?.runs?'runs':'bars'
  if(what!==said.at(-1))said.push(what)
  if(b?.pulls){if(from<0)from=t;to=t}
 }
 return {said,from,to}
}
const long=ride(t=>t>2&&t<5)
console.log(long);assert.deepEqual(long.said,['bars','pulls','bars'],'one sentence, and it is not the other one')
assert(long.from>2.4&&long.from<3.2&&long.to-5<.4,'said soon, and over when the rein is given')
assert.deepEqual(ride(t=>t%1<.5).said,['bars'],'take and give is riding');assert.deepEqual(ride(()=>false).said,['bars'])
console.log('A pull is told, and a half-halt is not.')
