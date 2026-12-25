// The two who talk in the lane behind the gate: nobody is in the way of a horse or of the lens
// behind it, they walk like people, and what the stand does follows from what it has seen.
import assert from 'node:assert/strict'
import {coursesAt,stops,visit} from '../../content/circuit'
import {entryOf} from '../../web/arena/entry'
import type {Round} from '../../web/people/crowd-crew'
import {hails,notices} from '../../web/people/crowd-acting'
import {feel,told,type Scene} from '../../web/people/crowd-mood'
import {inTheWay,lane} from '../../web/people/crowd-way-in'
import {goes,scene} from '../../web/show/scene'
import {stateSize} from '../../content/ride-events'

const pace=3.1/60
for(let site=0;site<stops.length;site++){
 const c=visit(coursesAt(site).at(-1)!,site,0,stops[site].sand),name=stops[site].name,round:Round={over:-1,down:()=>false,pair:90},two=inTheWay(c,round),gate=entryOf(c);assert.equal(two.length,2,name)
 const at=(z:number)=>{round.pair=z;return two.map(g=>{g.walk!(0);return {x:g.x-gate,z:g.z,yaw:g.yaw,sees:g.sees!,going:g.going!,glad:g.glad!}})}
 // They talk in the middle of the way, close enough for a word, each turned to the other.
 const [a,b]=at(95);assert(Math.abs(a.x)<.8&&Math.abs(b.x)<.8&&Math.hypot(a.x-b.x,a.z-b.z)>.8&&Math.hypot(a.x-b.x,a.z-b.z)<1.5,name)
 assert(Math.sin(a.yaw)*(b.x-a.x)+Math.cos(a.yaw)*(b.z-a.z)>.8&&!a.sees&&!a.glad,name)
 let last=at(95)
 for(let z=95;z>40;z-=pace){
  const now=at(z);now.forEach((p,i)=>{
   const q=last[i],v=Math.hypot(p.x-q.x,p.z-q.z)*60;assert(v<2.6,`${name}: ${v.toFixed(1)} m/s to the side`)
   assert(Math.abs(Math.atan2(Math.sin(p.yaw-q.yaw),Math.cos(p.yaw-q.yaw)))*60<7,name+': somebody spins');assert(p.sees>=q.sees-1e-9&&(p.sees>.9||!p.going),name+': goes before he has seen anybody')
   // Two metres on either side, as soon as the horse is three metres away, and for as long as it is in the ring.
   if(z-p.z<3)assert(Math.abs(p.x)>lane.aside-.01,`${name}: ${Math.abs(p.x).toFixed(2)} m from the middle`)
  });last=now
 }
 assert(at(66).some(p=>p.glad>.3)&&at(40).every(p=>!p.glad&&!p.going),name)
 // The same place, the same people, and back again when he has gone home.
 assert.deepEqual(at(74),at(74));assert.deepEqual(at(95),[a,b])
 // Whoever stands about there is not stood upon.
 const crowded=inTheWay(c,round,[{x:gate+2.3,z:lane.at,r:.5}]);round.pair=60;assert(crowded.every(g=>{g.walk!(0);return Math.hypot(g.x-gate-2.3,g.z-lane.at)>.8}),name)
}
// The clock of the show: he is seen from the moment he leaves the lane, whatever comes then.
goes(undefined);assert.equal(scene.seen,Infinity);goes('lane',1);goes('lane',6);assert.equal(scene.seen,0);goes('enters',7);goes('named',8.5);assert.equal(scene.seen,2.5);assert.equal(scene.age,0);goes('bows',10);assert.equal(scene.seen,4);assert(scene.saluted);goes('lane',.5);assert.equal(scene.seen,0);goes(undefined);assert(!scene.saluted);goes('bows',2);goes(undefined);assert(scene.saluted,'He has saluted, and rides');goes('named',3);assert(!scene.saluted);goes('named',4);assert.equal(scene.seen,1);goes(undefined)

const site=stops.findIndex(s=>s.scene==='glass'),paris=visit(coursesAt(site).at(-1)!,site,0,true),soul=feel(paris),s=new Float32Array(stateSize).fill(0);s[1]=-13;s[2]=-58;s[4]=3;s[19]=-1
const mood=(q:Scene)=>{const was=told.scene;told.scene=()=>q;try{return soul.read(s)}finally{told.scene=was}}
const stand=Array.from({length:400},(_,i)=>({x:i%2?28:-28,z:55-i*.2,phase:i*2.399%6.283})),looking=(t:number)=>{const m=mood({what:'arrives',age:t,sees:t});return stand.filter(g=>notices(m,g)>.5).length/400}
// Nobody looks while he is in the lane, not all at once then, and everybody soon.
assert.equal(looking(0),0);const seen=[1,1.4,1.9].map(looking);assert(seen[0]>.05&&seen[0]<.5&&seen[1]>seen[0]&&seen[2]>seen[1]&&looking(3)===1,seen.join())
{const m=mood({what:'arrives',age:0,sees:0});assert(!m.claps&&m.hush<.2,'They talk while they wait')}
{const first=mood({what:'arrives',age:2,sees:2,named:0}).claps,known=mood({what:'arrives',age:4,sees:4,named:2}).claps;assert(first>.2&&known>first+.2,'His name brings more applause')
 s[4]=0;assert(!mood({what:'arrives',age:6,sees:6,bows:1.2}).claps,'Quiet at the salute');const few=mood({what:'arrives',age:7,sees:7,bows:2}).claps;s[4]=3;assert(few>.1&&few<first,'A few hands as he takes up the reins')
 // The ride begins where that ended, and it is quiet before the first fence.
 const start=(t:number,saluted:boolean)=>{const q=new Float32Array(stateSize);q[0]=t*120;q[19]=-1;q[24]=1;return soul.read(q,Infinity,{events:[],saluted}).claps};assert(Math.abs(start(0,true)-few)<.02&&start(1,true)<few&&start(2.2,true)===0);assert(start(0,false)>.6)}
// The hymn: on their feet, and no hand moves. On the lap those near him wave back.
{const m=mood({what:'prizes',age:20,quiet:true});assert(m.stands>.5&&m.claps<.01&&!m.beat&&stand.every(g=>!hails(m,g)))}
{const near={x:-24,z:58,phase:1},far={x:28,z:-30,phase:1},calm=mood({what:'prizes',age:30,lap:9}),waved=mood({what:'prizes',age:30,lap:9,greeted:1.6}),side={x:-28,z:40,phase:1}
 assert(hails(calm,near)>.3&&hails(calm,far)<.01&&hails(waved,side)>hails(calm,side)+.2&&hails(waved,far)<.1);assert.equal(hails(mood({what:'prizes',age:30,lap:9,greeted:9}),side),hails(calm,side))}
console.log('They look at the gate after 1, 1.4 and 1.9 s:',seen.map(x=>Math.round(100*x)+' %').join(', '))
