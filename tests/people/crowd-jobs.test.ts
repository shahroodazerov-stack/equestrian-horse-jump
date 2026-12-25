// People with a job around the ring. They stand where no horse goes, on every
// stop of the tour, and each trade answers the ride in its own way: at a fall the
// crew is on its feet, the groom has a hand at the mouth, and nobody claps.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {schooling} from '../../content/courses'
import {coursesAt,stops,visit} from '../../content/circuit'
import {St,stateSize} from '../../content/ride-events'
import {atWork,freeGround,trade} from '../../web/people/crowd-jobs'
import {isStar} from '../../web/people/cast'
import {bearing,natures} from '../../web/people/crowd-acting'
import {feel,sitsUp} from '../../web/people/crowd-mood'
import {unpack} from '../../web/people/crowd-pack'

for(let s=0;s<stops.length;s++){
 const c=visit(coursesAt(s).includes(schooling)?schooling:coursesAt(s)[0],s,0,stops[s].sand),l=atWork(c),free=freeGround(c);assert.deepEqual(atWork(c),l)
 // Who of the two is at the gate depends on the arena (cast-gate.ts), and one of them always is.
 assert(l.some(g=>g.job==='groom'||g.job==='vet'),`${stops[s].name}: nobody at the gate`)
 for(const job of ['crew','kneels','builder'])assert(l.some(g=>g.job===job),`${stops[s].name}: no ${job}`)
 for(const g of l)if(g.job!=='groom'&&g.job!=='vet'&&!isStar(g.job))assert(free(g.x,g.z)>3,`${stops[s].name}: the ${g.job} is in the way`)
}
const raw=readFileSync('public/crowd/near.bin'),{poses,people}=await unpack(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length) as ArrayBuffer)
// The people of the story have a test of their own: cast.test.ts.
const c=visit(schooling,1,0,false),l=atWork(c).filter(g=>!isStar(g.job)),all=natures(l,[],0),act=trade(poses),soul=feel(c),o=bearing()
for(const g of l)assert(people.has(g.figure!),'Nobody was built for '+g.figure)
const at=(seconds:number,down:boolean)=>{const s=new Float32Array(stateSize);s[0]=3000+seconds*120;s[1]=-20;s[2]=-10;s[4]=5;s[19]=-1;s[24]=3;if(down){s[St.Down]=seconds;s[St.DownSide]=1}const m=soul.read(s)
 return all.map(n=>{act(n,s[0]/120,m,o);const w:Record<string,number>={};let sum=0;for(let i=0;i<o.count;i++){w[poses[o.pose[i]]]=(w[poses[o.pose[i]]]??0)+o.weight[i];sum+=o.weight[i]}assert(Math.abs(sum-1)<1e-5);return {job:n.guest.job,w,dismay:o.dismay}})}
const before=at(0,false),fallen=at(1.7,true);assert.deepEqual(at(1.7,true),fallen)
for(const q of before)if(q.job==='crew')assert(q.w.stool>.9,'The crew does not sit')
for(const q of fallen){
 assert(((q.w.sclapA??0)+(q.w.sclapB??0))<.01,'The '+q.job+' claps at a fall')
 if(q.job==='crew')assert((q.w.stool??0)<.1&&q.w.ready>.5,'The crew stays on its stools')
 if(q.job==='groom')assert(q.w.smouth>.6&&q.dismay>.6,'The groom does not care')
 if(q.job==='vet'||q.job==='builder')assert(q.w.ready>.5,'The '+q.job+' looks away')
}
// A fall ends the round: the crew stays on its feet, but at ease.
for(const q of at(sitsUp+4,true))if(q.job==='crew')assert((q.w.stool??0)<.1&&(q.w.ready??0)<.1,'The crew still leans in when the rider is up')
console.log(l.map(g=>g.job).join(' '))
