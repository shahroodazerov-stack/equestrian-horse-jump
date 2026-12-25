// A horse remembers the fence at which it went wrong, and a good rider takes it back.
import {strict as ok} from 'node:assert'
import {Happens} from '../../content/ride-events'
import {coursesAt,stops,visit} from '../../content/circuit'
import {checkedRecall,eased,knownOf,minds,recall,things,thingsAt,type Recall} from '../../web/career/recall/rules'
import {after,before,lines} from '../../web/career/recall/words'
import type {RideEvent} from '../../web/sim'

const courses=stops.flatMap((s,i)=>coursesAt(i).filter(c=>c.mode===0).map(c=>visit(c,i,0,s.sand)))
const e=(type:number,index:number)=>({tick:0,type,index,value:0,limb:-1,plane:-1,u:0,v:0}) as RideEvent
// A course with exactly one wall in it.
const at=courses.map(c=>({c,i:c.g.findIndex(g=>thingsAt(c,g).includes('wall'))})).find(q=>q.i>0&&q.c.g.filter(g=>thingsAt(q.c,g).includes('wall')).length===1&&thingsAt(q.c,q.c.g[q.i]).length===1)!
ok.ok(at,'Somewhere there is one wall');const {c,i}=at,o={at:62,place:'rome',age:10}
{ // Most fences are plain poles, but no course is without a thing he knows again.
 for(const c of courses){const n=c.g.filter(g=>g.k&&thingsAt(c,g).length).length;ok.ok(n>0,c.id)}
 const met=new Set(courses.flatMap(c=>c.g.flatMap(g=>thingsAt(c,g))));for(const k of things)ok.ok(met.has(k),'Nobody ever meets '+k)
}
const stop=recall(undefined,c,[e(Happens.Refusal,i)],o)!,mended=recall(undefined,c,[e(Happens.Refusal,i),e(Happens.TakeOff,i),e(Happens.Cleared,i)],o)!
ok.equal(stop.wall!.z,-.5);ok.deepEqual(stop.wall!.bad,{at:62,place:'rome',what:'stop'})
ok.equal(mended.wall!.z,-.25,'Who brings him over it in the same round keeps half of it')
{ // The saddle hears it at the wall and nowhere else, and half as much with every help.
 const all=knownOf(stop,c)!;ok.equal(all.length,c.g.length);ok.equal(all[i],-.5);ok.equal(all.filter(v=>v).length,1);ok.equal(knownOf(stop,c,true)![i],-.25);ok.equal(knownOf(undefined,c),undefined)
}
{ // Three good rounds, and it is over. A fourth and more, and he likes them.
 let r:Recall|undefined=stop,n=0;const good=[e(Happens.TakeOff,i),e(Happens.Cleared,i)]
 while(r?.wall&&r.wall.z<0&&n<9){const next=recall(r,c,good,o);ok.ok((next?.wall?.z??0)>r.wall.z);r=next;n++}
 ok.equal(n,2,'Rounds until he has forgotten a stop');for(let k=0;k<30;k++)r=recall(r,c,good,o);ok.equal(r!.wall!.z,1)
 // A pole on the ground takes a little of it, a stop nearly all.
 ok.ok(recall(r,c,[e(Happens.Rail,i),e(Happens.Cleared,i)],o)!.wall!.z<.4);ok.ok(recall(r,c,[e(Happens.Refusal,i)],o)!.wall!.z<=-.2)
 let worst:Recall|undefined;for(let k=0;k<9;k++)worst=recall(worst,c,[e(Happens.Refusal,i)],o);ok.equal(worst!.wall!.z,-1);ok.ok(checkedRecall(worst))
}
{ // He falls: the fence is the one he took off at, or stopped at.
 const r=recall(undefined,c,[e(Happens.TakeOff,i),e(Happens.RiderFall,-1)],o)!;ok.equal(r.wall!.bad!.what,'fall');ok.ok(r.wall!.z<stop.wall!.z)
}
{ // Work at home knows doubles and wide oxers.
 ok.ok(eased({double:{z:-.5}},'double')!.double!.z>-.25);ok.equal(eased({double:{z:-.3}},'double'),undefined);ok.deepEqual(eased(stop,'double'),stop)
}
{ // What is said names the place and the number of the fence of today.
 const q=minds(stop,c)!;ok.equal(q.num,c.g[i].num)
 const said=before(stop,c,'Paperboat');ok.ok(said.includes('Paperboat stopped at the wall in Rome.')&&said.includes(String(q.num)),said)
 ok.equal(before(undefined,c,'Paperboat'),'');ok.equal(before({wall:{z:.5}},c,'Paperboat'),'')
 ok.equal(after(stop,undefined,'Paperboat'),'Paperboat jumped the wall as if Rome had never happened.');ok.equal(after(stop,stop,'Paperboat'),'');ok.ok(after(stop,{wall:{z:-.3}},'Paperboat').includes('trusted you'))
 ok.ok(lines({...stop,planks:{z:.6}},'Paperboat').includes('glad to see the planks'))
}
for(const bad of [{moon:{z:0}},{wall:{z:2}},{wall:{z:-1,bad:{at:1,place:'<b>',what:'stop'}}},7])ok.ok(!checkedRecall(bad))
console.log('A stop at a wall stays, a good rider takes it back')
