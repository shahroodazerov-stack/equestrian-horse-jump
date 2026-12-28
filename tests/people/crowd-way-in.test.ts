// The two who talk in the lane behind the gate: nobody is in the way of a horse or of the lens
// behind it, they walk like people, and what the stand does follows from what it has seen.
import assert from 'node:assert/strict'
import {coursesAt,stops,visit} from '../../content/circuit'
import {entryOf} from '../../web/arena/entry'
import type {Round} from '../../web/people/crowd-crew'
import {getsUp,hails,hurrah,notices,seatedAgain} from '../../web/people/crowd-acting'
import {feel,told,type Scene} from '../../web/people/crowd-mood'
import {alike,applauds} from '../../web/people/crowd-rest'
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
{const first=mood({what:'arrives',age:2,sees:2,named:0}).claps,known=mood({what:'arrives',age:4,sees:4,named:2}).claps;assert(first>.15&&first<.25&&known>first+.1&&known<.36,'His name brings more applause')
 s[4]=0;assert(!mood({what:'arrives',age:6,sees:6,bows:1.2}).claps,'Quiet at the salute');const few=mood({what:'arrives',age:7,sees:7,bows:2}).claps;s[4]=3;assert(few>.1&&few<first,'A few hands as he takes up the reins')
 // The ride begins where that ended, and it is quiet before the first fence.
 const start=(t:number,saluted:boolean)=>{const q=new Float32Array(stateSize);q[0]=t*120;q[19]=-1;q[24]=1;return soul.read(q,Infinity,{events:[],saluted}).claps};assert(Math.abs(start(0,true)-few)<.02&&start(1,true)<few&&start(2.2,true)===0);assert(start(0,false)>.25&&start(0,false)<.36)}
// The hymn: on their feet, and no hand moves. On the lap those near him wave back.
{const m=mood({what:'prizes',age:20,quiet:true});assert(m.stands>.5&&m.claps<.01&&!m.beat&&stand.every(g=>!hails(m,g)))}
// The winner. While the names are called the stand gets up, a few at first, and with the name all of them are
// on their feet, arms in the air. However long he talks, nobody sits down before the lap, nor at the hymn.
{
 const all=Array.from({length:2000},(_,i)=>i*2.399%6.283),b=(p:number)=>p*5.31%1,at=(age:number,more:Partial<Scene>={})=>mood({what:'prizes',age,lap:-1,wins:[7,11],...more})
 const up=(m:ReturnType<typeof mood>)=>all.filter(p=>getsUp(m,b(p))*seatedAgain(m,p)>.5).length/all.length,arms=(m:ReturnType<typeof mood>)=>all.filter(p=>hurrah(m,p)>.5).length/all.length
 const steps=[.8,3,5.5,7,9,12,18].map(t=>up(at(t)));console.log('On their feet while the names are called:',steps.map(x=>Math.round(100*x)+' %').join(', '))
 assert(steps[0]===0&&steps[1]>.02&&steps[1]<.25&&steps[2]>.25&&steps[2]<.7&&steps[4]>.85&&steps[5]===steps[4]&&steps[6]===steps[4],steps.join())
 assert(!at(18).beat&&at(18).sits<0,'Nobody claps in time before the lap');assert(up(at(26,{quiet:true}))===steps[4],'They sit at the hymn')
 const cheer=[10,12,13,17].map(t=>arms(at(t)));assert(cheer[0]===0&&cheer[1]>.85&&cheer[2]>.4&&cheer[3]===0,cheer.join());assert.equal(arms(at(12,{quiet:true})),0)
 // One who is called alone, and a winner whom nobody calls.
 assert(up(at(.9,{wins:[.35,4.2]}))===0&&up(at(4.2,{wins:[.35,4.2]}))>.85);assert(up(at(5,{wins:undefined}))===0&&up(at(12,{wins:undefined}))>.85)
 // The card of an even one with the hands together is that of somebody else, who has them so.
 for(const [who,like] of Object.entries(alike))assert(+who%2===0&&like%2===1&&(like<28||like>30&&like<41)&&applauds(+who))
}
// The lap of honour. The rows get up just before he comes past and sit down behind him. When he greets
// them it runs along the stand from him, everybody in sight is up with the arms in the air, and it is over
// before he may greet again.
{
 const long=Array.from({length:3000},(_,i)=>({x:-26-(i%10)*1.1,z:60-(i/10|0)*.4,phase:i*2.399%6.283})),at=(v:number,greeted?:number)=>{s[1]=-17;s[2]=v;s[3]=0;const m=mood({what:'prizes',age:30,lap:9,greeted});s[1]=s[2]=0;return m}
 // `z` metres in front of him, as a share of those between so and so.
 const share=(m:ReturnType<typeof at>,v:number,from:number,to:number,of:(h:number)=>boolean)=>{const l=long.filter(g=>{const f=-g.z-v;return f>=from&&f<to});return l.filter(g=>of(hails(m,g))).length/l.length},up=(h:number)=>h>.25,arms=(h:number)=>h>.75
 for(const v of [-30,-10,15]){const m=at(v);assert(share(m,v,-2,5,up)>.8);assert(share(m,v,20,60,up)===0&&share(m,v,-40,-12,up)===0,'It does not go along with him');assert(share(m,v,-60,60,arms)===0)}
 // A person near the ring: on their feet once, for a few seconds, and never in one jump.
 const g=long[1003];let was=hails(at(-45),g),n=0,turns=0;for(let v=-45;v<45;v+=5.7/60){const h=hails(at(v),g);assert(Math.abs(h-was)<.08);if(h>.25!==was>.25)turns++;if(h>.25)n+=1/60;was=h}assert(turns===2&&n>1.5&&n<4.5,'Up for '+n)
 const wave=[.3,.8,1.4,2.4,3.9].map(t=>[0,15,30,45].map(f=>share(at(0,t),0,f,f+8,arms)));console.log('Arms up beside him and 15, 30 and 45 m ahead, after .3, .8, 1.4, 2.4 and 3.9 s:',wave.map(l=>l.map(x=>x.toFixed(2)).join(' ')).join(' | '))
 assert(wave[1][0]>.9&&wave[0][2]===0&&wave[1][2]<.5&&wave[3][1]>.95&&wave[3][2]>.5&&wave[4].every(x=>x===0));assert(share(at(0,2.4),0,-60,-20,up)===0,'They are up behind him as well')
 assert.equal(hails(at(0,9),long[1500]),hails(at(0),long[1500]));assert.equal(hails(at(0,2),{...long[1500],gear:2}),0,'With an umbrella')
 // Before that they sit down again, one after the other, and three in ten stay as they are. In Aachen all do.
 const down=[0,1,3].map(lap=>{const m=mood({what:'prizes',age:20,lap});return long.filter(p=>seatedAgain(m,p.phase)>.5).length/long.length});assert(down[0]===1&&down[1]<1&&down[1]>down[2]&&down[2]>.2&&down[2]<.4,down.join())
}
console.log('They look at the gate after 1, 1.4 and 1.9 s:',seen.map(x=>Math.round(100*x)+' %').join(', '))
