// A venue gets courses of its own while a career is running: what was ridden there before
// keeps the old ones, also in the middle of a weekend, and a new career never sees them.
import assert from 'node:assert/strict'
import {coursesAt,formerly} from '../../content/circuit'
import {drawnAt} from '../../content/drawn'
import {calendar} from '../../content/season-plan'
import {found,type Career,type Visit} from '../../web/career'
import {laidFor} from '../../web/career/laid'
import {classes,courseOf,opened,sheets} from '../../web/contest'
import {checked,fresh} from '../../web/vault'
const site=5,show=calendar(3).find(s=>s.place==='paris'&&s.level===5)!,list=classes(show),at=3*52+show.week;assert.ok(drawnAt(site)&&show)
const young=found({name:'A',team:'CAN',rider:0,look:0,horse:'B',hard:1,seed:7}),reopened=(c:Career)=>checked({...fresh(),career:JSON.parse(JSON.stringify(c))}).career!
const before=(week:number,more:object={}):Career=>{const c:Career=JSON.parse(JSON.stringify(young));delete c.state!.laid;c.season=3;c.state!.week=week;Object.assign(c.state!,more);return c}
const visit=(next:number,live?:object)=>({show:show.id,season:3,from:'home',horses:[1],line:young.state!.world.riders.slice(0,40).reduce((l,q)=>(l.riders.push(q.id),l),{riders:[] as number[],teams:[],foe:0}),done:list.map(()=>null),next,...(live?{live}:{})}) as unknown as Visit
// Which classes of this show go over the old courses.
const old=(c:Career,s=show,season=3)=>{opened.laid=()=>c.state!.laid;try{return classes(s).map(k=>{const q=courseOf(s,season,k);return /^[a-z]+1\d\d/.test(q.id)?0:1})}finally{opened.laid=undefined}}
const none=list.map(()=>0),every=list.map(()=>1)
assert.deepEqual(old(reopened(young)),none,'a new career has the new courses from its first day')
// A visit that is under way: the first two classes are over, the third is running.
const live=laidFor(before(show.week,{visit:visit(2,{i:2,horse:1})})),half=laidFor(before(show.week,{visit:visit(2)}))
assert.deepEqual([live[site],half[site]],[[at,3],[at,2]])
const c=before(show.week);c.state!.laid=live
assert.deepEqual(old(c),list.map((_,i)=>+(i<3)),'the class that is running ends as it began, and the next one has the new course')
assert.deepEqual(old(c,show,2),every,'the album keeps what stood there in the years before');assert.deepEqual(old(c,show,4),none)
c.state!.laid=half;assert.deepEqual(old(c),list.map((_,i)=>+(i<2)))
// A show that is just over, one that comes later this year, and one of last month.
assert.deepEqual(laidFor(before(show.week,{past:visit(list.length)}))[site],[at+1,0]);assert.deepEqual(laidFor(before(show.week+1,{past:visit(list.length)}))[site],[at+1,0])
assert.deepEqual(laidFor(before(show.week-2))[site],[at-2,0])
// Once it is written down it stays, whatever week it is.
const later=before(show.week+9);later.state!.laid=live;assert.deepEqual(reopened(later).state!.laid,live);assert.deepEqual(reopened(reopened(later)).state!.laid,live)
// The others had their times on the old course, and get the same ones again from it.
opened.laid=()=>live
const k=list[2],line=visit(0).line,again=()=>sheets(young.state!.world,show,3,k,2,line,7).rows,was=again();assert.deepEqual(again(),was)
opened.laid=undefined;assert.notDeepEqual(again(),was);assert.equal(courseOf(show,3,k).id.startsWith(coursesAt(site)[k.kind==='speed'?1:2].id)||k.kind==='grandprix'||k.kind==='bars',true)
console.log('laid ok,',list.length,'classes in',show.id)
