// The boards of the cross-country courses: nineteen riders who stay, in the order of the sport,
// and a save that keeps the best ride. Full gallop with the line followed may not win one.
import assert from 'node:assert/strict'
import {byEase,trails} from '../../content/country'
import {trailsBefore} from '../../content/country-before'
import {Happens} from '../../content/ride-events'
import {rideOn} from '../../tools/career/trails'
import {waiting} from '../../web/contest'
import {apart,bestOf,board,keep,lastTrail,markOf,nextTo,order,placeIn,reach,slow,type Kept} from '../../web/interface/wild'
import {splitsIn,splitsOf} from '../../web/interface/splits'
import {checked,fresh,rescued,type Disk,type Ride} from '../../web/vault'
const of=(land:string)=>trails.find(c=>c.land===land)!,course=of('autumn')
// Somebody a second ahead yesterday is a second ahead today. Whoever changes the riders, `afield`
// or a course moves these: measure with tools/career/trails.ts and look at `from` in wild.ts first.
const leaders:Record<string,string>={alps:'Jo Vale 330.92',jungle:'Max Winter 336.21',shore:'Noah Delcourt 221.81',autumn:'Nora Holm 333.64',blossom:'Jo Vale 342.22',lavender:'Alix Asteri 340.60',heather:'Lucas Haddad 329.96',bluegrass:'Clara Heller 348.36'}
const now=Object.fromEntries(trails.map(c=>[c.land!,`${board(c)[0].name} ${board(c)[0].time.toFixed(2)}`]))
assert.deepEqual(now,leaders)
for(const c of trails){
 const rows=board(c),home=rows.filter(q=>!q.out),at=(i:number)=>apart(c,rows[i].time)
 assert.equal(board({...c}),rows,'One board for a course, in any weather')
 assert.equal(rows.length,19);assert.equal(new Set(rows.map(q=>q.name)).size,19);assert.equal(home.length,18);assert.ok(rows[18].out,'Whoever gets home is in front of somebody')
 assert.ok(home.every((q,i)=>!i||order(c,[home[i-1].faults,home[i-1].time],[q.faults,q.time])<=0),'In order')
 // Late costs, so whoever has no penalties was not late.
 assert.ok(home.every(q=>q.time>c.limit?q.faults>=Math.round(4*Math.ceil(q.time-c.limit))/10-1e-6:q.faults%20<1e-6),c.id)
 const clear=home.filter(q=>!q.faults).length;assert.ok(clear>10&&clear<14,`${c.id}: ${clear} clear`)
 for(let i=1;i<8;i++)assert.ok(at(i)-at(i-1)<2.4&&at(i)>at(i-1),`${c.id}: the next one is within reach`)
 // The next one of a ride is right in front of it, and the first ride goes against the leader.
 assert.equal(nextTo(c,rows),rows[0]);assert.equal(nextTo(c,rows,[0,c.limit]),undefined);assert.equal(placeIn(c,rows,[0,c.limit]),1)
 for(let i=1;i<18;i++)assert.equal(nextTo(c,rows,[rows[i].faults,rows[i].time]),rows[i-1])
 assert.equal(placeIn(c,rows,[400,c.limit*2]),19)
 // Full gallop: clear, and 25 seconds or more too early.
 assert.ok(placeIn(c,rows,[0,c.limit-25])>10,c.id+': full gallop belongs in the lower half')
 assert.ok(placeIn(c,rows,[0,c.limit-5])>3&&placeIn(c,rows,[0,c.limit-5])<9,c.id+': five seconds early is a good ride')
 // After a stop there is somebody who had one too.
 assert.ok(reach(rows,20)!.faults>=20);assert.equal(reach(rows,0),rows[0]);assert.equal(reach(rows,900),undefined)
}
// Rides of the scripted riders. The way of a rival on the course is that of a real one.
const flat=rideOn(course,'flat 6',2),good=rideOn(course,'good, clock',2),far=rideOn(course,'beginner',3),out={...good,result:{...good.result,status:5}},rows=board(course),place=(r:Ride)=>placeIn(course,rows,markOf(r)!)
console.log('Burghley: flat out',place(flat)+', a good one',place(good)+', a beginner',place(far),'| board',rows.map(q=>q.out?'out':`${q.faults}/${(course.limit-q.time).toFixed(1)}`).join(' '))
assert.ok(flat.result.status===1&&!flat.result.score&&flat.result.time<good.result.time-20,'The quicker one is home long before')
assert.ok(place(flat)>10);assert.ok(place(good)>2&&place(good)<9);assert.ok(place(far)<19)
assert.equal(markOf(out),undefined,'Whoever did not get home has no result')
const mine=splitsIn(good),his=splitsOf(course,{name:'x',time:good.result.time});for(const p of mine)assert.ok(Math.abs(p.at-his.find(q=>q.gate===p.gate)!.at)<5,`At ${p.num} the way of a rival is off by ${(p.at-his.find(q=>q.gate===p.gate)!.at).toFixed(1)} s`)
// Waiting for the clock behind the last fence costs what it costs in the career.
const waits=rideOn(of('shore'),'flat, waits',1);assert.ok(slow(waits)&&!slow(good));assert.equal(markOf(waits)![0],Math.round(10*(waits.result.score+waiting))/10);assert.ok(placeIn(of('shore'),board(of('shore')),markOf(waits)!)>10)

// The best one stays, whatever comes after it, and the save takes it back.
const d=fresh();keep(d,flat);assert.deepEqual(d.trails![course.id],markOf(flat));keep(d,good);assert.deepEqual(bestOf(d,course),markOf(good));keep(d,flat);keep(d,out)
assert.deepEqual(bestOf(d,course),markOf(good),'Closer to the time beats faster');keep(d,waits);assert.equal(lastTrail(d),trails.indexOf(of('shore')));assert.equal(lastTrail(fresh()),byEase[0])
const back=checked(JSON.parse(JSON.stringify(d)));assert.deepEqual(back.trails,d.trails)
// A save from before the boards opens, and the rides in it count.
const old=JSON.parse(JSON.stringify({...fresh(),rides:[good],best:{[course.id+'-a3-0']:good.result.time}})) as Disk,read=checked(old);assert.equal(read.trails,undefined);assert.deepEqual(bestOf(read,course),markOf(good));assert.equal(lastTrail(read),trails.indexOf(course))
// A ride of the career over the same ground does not.
assert.equal(bestOf({rides:[{...good,c:{...course,entry:{mount:0,rider:0,name:'A',team:'GER',horse:'B'}}} as Ride]},course),undefined)
// What is broken is dropped, and the rest stays.
const fine:Kept=[0,330.5],bad={'brave-autumn':fine,'brave-shore':[0,null],'brave-alps':[-1,300],'brave-heather':[0,300,1],'nowhere':[0,300],[trailsBefore().find(c=>c.land==='autumn')!.id]:[0,300],'brave-jungle':'x'}
assert.deepEqual(checked({...fresh(),trails:bad as never}).trails,{'brave-autumn':fine})
for(const x of [null,7,'x',[],{}])assert.equal(checked({...fresh(),trails:x as never}).trails,undefined)
assert.deepEqual(rescued({...fresh(),trails:bad as never}).disk.trails,{'brave-autumn':fine})
assert.ok(good.events.some(e=>e.type===Happens.Finish))
console.log('The boards of the country: '+Object.values(now).join(', '))
