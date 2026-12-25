// A race for two: sent off together, seconds for a rail, and no waiting for one who does not come.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {packAssists} from '../../content/ride-events'
import {presetAids} from '../../web/interface/aids'
import {behind,champion,counts,opens,Race,version} from '../../web/race/rules'
import {coreFile} from '../../web/riding-core'
import {empty,type Controls} from '../../web/sim'
import {Rider,skills} from '../../tools/riding/players'
const core=new WebAssembly.Module(readFileSync(new URL('../../public/'+coreFile(version),import.meta.url))),aids=presetAids.novice
const race=(horses:[number,number]=[0,1])=>new Race(core,{site:4,tall:100},horses,[aids,aids])
const man=(q:Race,side:0|1,seed:string)=>new Rider(q.riders[side].run.course,{...skills.good,line:false,help:aids} as never,seed)
const still=():[Controls,Controls]=>[empty(),empty()]
{// Nobody can go before the signal, and both go in the same moment.
 const r=race();for(let i=0;i<240;i++)r.step(still());assert(!r.going&&!r.counting&&r.clock===0,'It began before both were there')
 r.count();assert.equal(r.left,counts);const legs=():[Controls,Controls]=>[[0,0,0,0,0,0,packAssists(aids,version),0,1,1],[0,0,0,0,0,0,packAssists(aids,version),0,1,1]]
 for(let i=0;i<counts*120-1;i++)r.step(legs())
 assert(!r.going&&r.riders.every(q=>q.run.s[4]===0),'Away before the signal');assert.equal(r.left,1)
 for(let i=0;i<240;i++)r.step(legs())
 assert(r.going&&r.left===0);assert(r.riders.every(q=>q.run.s[4]>.5),'Not away on the signal')
 const [a,b]=r.riders.map(q=>q.run.s);assert(Math.abs(a[2]-b[2])<.01&&Math.abs(a[4]-b[4])<.01,'One horse can do more than the other')
}
let rode=0,rails=0
for(let seed=0;seed<6;seed++){
 const r=race([seed%3,(seed+1)%3]),men=[man(r,0,'a'+seed),man(r,1,'b'+seed)] as const;r.count();let told=0
 while(!r.over&&r.clock<130)r.step(r.going?[men[0].ride(r.riders[0].run.s),men[1].ride(r.riders[1].run.s)]:still(),(side,e,run)=>{assert.equal(run,r.riders[side].run);assert(e.type>=0);told++})
 assert(r.over,'It never ends');assert(told>100)
 const homes=r.riders.filter(q=>q.home!==undefined);if(homes.length){assert(r.winner>=0||homes.length===2&&r.by===0);rode++}
 for(const q of r.riders)if(q.home!==undefined){rails+=q.lost;assert(q.home>=q.lost+25&&q.home<r.clock+q.lost+.02);assert.equal(q.lost%4,0)}
 if(homes.length===2){const [a,b]=r.riders;assert.equal(r.winner,a.home===b.home?-1:a.home!<b.home!?0:1);assert(Math.abs(r.by!-Math.abs(a.home!-b.home!))<.006)}
 // After the end the clock stands, and the horses go on out of the way.
 const at=r.clock;for(let i=0;i<360;i++)r.step(still());assert.equal(r.clock,at,'The clock goes on')
}
assert(rode>=5,'Hardly anybody came home: '+rode)
{// One rides and the other one stands: so many seconds after the first is home it is over.
 const r=race(),one=man(r,1,'alone');r.count();let home=0
 while(!r.over&&r.clock<130){r.step(r.going?[empty(),one.ride(r.riders[1].run.s)]:still());if(!home&&r.riders[1].home!==undefined)home=r.clock}
 assert(home>0&&Math.abs(r.clock-home-behind)<.05,`Home after ${home}, over after ${r.clock}`);assert.equal(r.winner,1);assert.equal(r.by,undefined)
 assert.equal(r.done(1),1);assert(r.done(0)<.1)
}
{// A match that is won is over, however the next race begins.
 const first={site:1,tall:110},now={site:9,tall:130}
 assert.deepEqual(opens([3,1],now,first),{wins:[0,0],which:first,fresh:true});assert.deepEqual(opens([2,1],now,first),{wins:[2,1],which:now,fresh:false})}
assert.deepEqual([champion([2,2]),champion([3,1]),champion([0,3])],[undefined,0,1])
console.log(`${rode} of 6 races won, ${rails/4} rails and stops`)
