// A venue gets courses of its own while a career is running: what was ridden there before
// keeps the old ones, also in the middle of a weekend, and a new career never sees them.
import assert from 'node:assert/strict'
import {courseAt,coursesAt,groundsAt} from '../../content/circuit'
import {drawnAt} from '../../content/drawn'
import {calendar,places} from '../../content/season-plan'
import {found,type Career,type Visit} from '../../web/career'
import {laidFor,opens} from '../../web/career/laid'
import {levelOf} from '../../content/strength'
import {classes,courseOf,opened,sheets} from '../../web/contest'
import {checked,fresh} from '../../web/vault'
// Paris moved to another hall, so its courses changed more than once, and all of that at once for an old save.
const site=places.paris.site!,times=groundsAt(site).length-1,all=(...q:number[])=>Array(times).fill(q).flat() as number[]
const show=calendar(3).find(s=>s.place==='paris'&&s.level===5)!,list=classes(show),at=3*52+show.week;assert.ok(drawnAt(site)&&show)
const young=found({name:'A',team:'CAN',rider:0,look:0,horse:'B',hard:1,seed:7}),reopened=(c:Career)=>checked({...fresh(),career:JSON.parse(JSON.stringify(c))}).career!
const before=(week:number,more:object={}):Career=>{const c:Career=JSON.parse(JSON.stringify(young));delete c.state!.laid;c.season=3;c.state!.week=week;Object.assign(c.state!,more);return c}
const visit=(next:number,live?:object)=>({show:show.id,season:3,from:'home',horses:[1],line:young.state!.world.riders.slice(0,40).reduce((l,q)=>(l.riders.push(q.id),l),{riders:[] as number[],teams:[],foe:0}),done:list.map(()=>null),next,...(live?{live}:{})}) as unknown as Visit
// Which classes of this show go over the old courses.
const old=(c:Career,s=show,season=3)=>{opened.laid=()=>c.state!.laid;try{return classes(s).map(k=>{const q=courseOf(s,season,k);return /^[a-z]+3\d\d/.test(q.id)?0:1})}finally{opened.laid=undefined}}
const none=list.map(()=>0),every=list.map(()=>1)
assert.deepEqual(old(reopened(young)),none,'a new career has the new courses from its first day')
// A visit that is under way: the first two classes are over, the third is running.
const live=laidFor(before(show.week,{visit:visit(2,{i:2,horse:1,me:[]})})),half=laidFor(before(show.week,{visit:visit(2)}))
assert.deepEqual([live[site],half[site]],[all(at,2,0),all(at,2,0)])
const c=before(show.week);c.state!.laid=live
assert.deepEqual(old(c),list.map((_,i)=>+(i<2)),'what was ridden keeps its course, and the class that is about to begin has the new one')
assert.deepEqual(old(c,show,2),every,'the album keeps what stood there in the years before');assert.deepEqual(old(c,show,4),none)
c.state!.laid=half;assert.deepEqual(old(c),list.map((_,i)=>+(i<2)))
// A show that is just over, one that comes later this year, and one of last month.
assert.deepEqual(laidFor(before(show.week,{past:visit(list.length)}))[site],all(at+1,0,0));assert.deepEqual(laidFor(before(show.week+1,{past:visit(list.length)}))[site],all(at+1,0,0))
assert.deepEqual(laidFor(before(show.week-2))[site],all(at-2,0,0))
// Once it is written down it stays, whatever week it is.
const later=before(show.week+9);later.state!.laid=live;assert.deepEqual(reopened(later).state!.laid,live);assert.deepEqual(reopened(reopened(later)).state!.laid,live)
// The Grand Prix is under way. Before the first round the others get times on the new course,
// after it their first round stays and only the jump-off is ridden anew.
const i=list.length-1,k=list[i],line=visit(0).line;assert.ok(k.stages>1)
opened.laid=()=>({[site]:all(at+1,0,0)});const was=sheets(young.state!.world,show,3,k,i,line,7,0,levelOf(young.state!));opened.laid=undefined
const save=(me:number)=>before(show.week,{visit:visit(i,{i,horse:1,at:3,me:Array.from({length:me},()=>[0,60,0]),rows:[...was.rows].reverse(),falls:was.falls,carry:0,fee:0,v:26})})
const now=sheets(young.state!.world,show,3,k,i,line,7,0,levelOf(young.state!)),first=opens(save(0)).visit!.live!,second=opens(save(1)),off=second.visit!.live!
assert.deepEqual(first.rows.map(q=>q.id),was.rows.map(q=>q.id).reverse(),'the order of start is on the board');assert.deepEqual([...first.rows].reverse().map(q=>q.r),now.rows.map(q=>q.r));assert.deepEqual(first.falls,now.falls)
assert.deepEqual(off.rows.map(q=>q.r[0]),[...was.rows].reverse().map(q=>q.r[0]));assert.deepEqual(off.rows.map(q=>q.r.length),[...was.rows].reverse().map(q=>q.r.length),'the same ones are in the jump-off')
assert.ok(off.rows.some((q,j)=>q.r[1]&&q.r[1][1]!==[...was.rows].reverse()[j].r[1][1]))
opened.laid=()=>second.laid;assert.deepEqual([0,1].map(n=>/^[a-z]+3\d\d/.test(courseOf(show,3,k,n).id)),[false,true]);opened.laid=undefined
// Only once: the next time it is opened nothing moves.
assert.deepEqual(opens({...save(0),state:second}),second)
// Rome changed three times: first its courses began more kindly, then it got its own, and then others for the lawn in its
// real size. A career that has seen the first change keeps that day, gets the others now, and each weekend stays with
// what was ridden on it.
{
 const rome=4,show=[0,1,2,3].flatMap(s=>calendar(s).map(q=>({q,s}))).find(({q})=>places[q.place].site===rome)!,on=show.s*52+show.q.week,lists=groundsAt(rome),k=classes(show.q)[0]
 assert.equal(lists.length,4);assert.equal(lists[3],coursesAt(rome))
 const which=(laid:number[]|undefined)=>{opened.laid=()=>laid&&{[rome]:laid};try{const id=courseOf(show.q,show.s,k).id;return /^[a-z]+3\d\d/.test(id)?3:/^[a-z]+1\d\d/.test(id)?2:/^[a-z]+2\d\d/.test(id)?1:0}finally{opened.laid=undefined}}
 const z=[0,0,0]
 assert.deepEqual([undefined,[...z,...z,...z],[on+1,0,0,on+9,0,0,on+9,0,0],[on-9,0,0,on+1,0,0,on+1,0,0],[on-9,0,0,on,0,0,on+1,0,0],[on-9,0,0,on-5,0,0,on,0,0],[on-9,0,0,on,1,0,on+1,0,0],[on-9,0,0,on,0,1,on+1,0,0],[on-9,0,0,on-5,0,0,on,0,1]].map(which),[3,3,0,1,2,3,1,1,2])
 const c=before(20);c.state!.laid={...laidFor(c),[rome]:[7,0,0]};const next=opens(c);assert.deepEqual(next.laid![rome],[7,0,0,...Array(2).fill([c.season*52+20,0,0]).flat()]);assert.deepEqual(opens({...c,state:next}),next)
 assert.deepEqual(reopened({...c,state:next}).state!.laid![rome],next.laid![rome]);assert.equal(young.state!.laid![rome].length,9)
 for(const l of lists)for(const q of l)assert.ok(courseAt(rome,q.id),q.id+' is found again')
}
console.log('laid ok,',list.length,'classes in',show.id)
