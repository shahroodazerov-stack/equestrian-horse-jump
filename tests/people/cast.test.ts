// The people of the story: where they stand, what they are made of, and that all they do
// follows from the ride at one tick.
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {schooling} from '../../content/courses'
import {coursesAt,stops,visit} from '../../content/circuit'
import {flank,floorAt,inside} from '../../content/small'
import {calendar} from '../../content/season-plan'
import {Happens,St,stateSize} from '../../content/ride-events'
import {atTheOwnersRail,atWork} from '../../web/people/crowd-jobs'
import {bearing,natures} from '../../web/people/crowd-acting'
import type {Guest} from '../../web/people/crowd-parties'
import {feel,sitsUp,type Told} from '../../web/people/crowd-mood'
import {climb,isStar,play,present} from '../../web/people/cast'
import {behindFlag,ways,wayOf} from '../../web/people/cast-gate'
import {moodsOfFace,unpackCast} from '../../web/people/cast-pack'
import {entryOf} from '../../web/arena/entry'
import {floorOf} from '../../content/small'

const file='public/crowd/cast.bin',raw=readFileSync(file);assert(statSync(file).size<10*1024*1024,'cast.bin is heavier than ten megabytes')
const packs=await unpackCast(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length) as ArrayBuffer);assert.deepEqual(packs.map(p=>p.who),['tomek','hanneke','philippa'])
for(const p of packs){
 assert(p.full.length/3>=6000&&p.full.length/3<=25500,`${p.who}: ${p.full.length/3} triangles`);assert(p.lite.length/3<(p.who==='philippa'?4200:3200),`${p.who}: the light level has ${p.lite.length/3}`)
 let low=1e9,high=-1e9;for(let i=0;i<p.points;i++){const y=p.position[i*4+1]/12000;low=Math.min(low,y);high=Math.max(high,y);let sum=0;for(let k=4;k<7;k++)sum+=p.skin[i*8+k];assert.equal(sum,255)}
 for(const l of [p.full,p.lite])for(const i of l)assert(i<p.points)
 console.log(p.who,'is',(high-low).toFixed(2),'m,',p.full.length/3,'and',p.lite.length/3,'triangles');assert(Math.abs(high-low-({tomek:1.70,hanneke:1.62,philippa:1.76}[p.who]!))<.05)
}
// At the gate: off the way of the horse, nobody inside another, and not the same as last week. Down the rail
// Hanneke stands 22 to 31 m ahead of the first stride: at 20 m the start sign covered her in the follow camera,
// and nearer still she left the picture within two seconds.
assert.equal(wayOf.length,stops.length);let beside=0
for(let s=0;s<stops.length;s++){
 const c=visit(coursesAt(s).includes(schooling)?schooling:coursesAt(s)[0],s,0,stops[s].sand),f=floorOf(c),behind=(g:{x:number,z:number})=>f.outline?-inside(f,g.x,g.z):Math.abs(g.x)-f.half-1,l=atWork(c).filter(g=>isStar(g.job)||g.job==='groom'||g.job==='vet'),gate=entryOf(c)
 for(const who of ['tomek','hanneke'])assert(l.some(g=>g.job===who),`${stops[s].name}: ${who} has not come`)
 for(const g of l){const down=g.job==='hanneke'&&g.z<58;assert(down?behind(g)>.6&&behind(g)<1.2&&-c.spawn[1]-g.z>=22&&-c.spawn[1]-g.z<=31&&Math.sign(g.x)===Math.sign(c.spawn[0]):Math.abs(g.x-gate)>=2.28&&g.z>60.4,`${stops[s].name}: ${g.job} is in the way`);if(down)beside++;for(const o of l)assert(o===g||Math.hypot(o.x-g.x,o.z-g.z)>.8,`${stops[s].name}: ${o.job} stands in ${g.job}`)}
 assert(s===0||wayOf[s]!==wayOf[s-1],'Two stops that follow each other look the same')
}
assert.equal(new Set(wayOf).size,ways.length);assert(ways.filter(w=>w.some(p=>p.job==='hanneke'&&p.rail)).length>=3&&ways.every(w=>w.some(p=>p.job==='tomek'&&!p.rail)),'Hanneke is seen at the start in three of five, Tomek is at the gate')
// No flag of the start line stands before her in the first picture of a ride, whatever the course.
for(const k of stops.keys())for(const q of coursesAt(k)){const c=visit(q,k,0,stops[k].sand);if(c.mode!==0&&c.mode!==3||c.land)continue;const h=atWork(c).find(g=>g.job==='hanneke');if(h&&h.z<58)assert(!behindFlag(c,h.x,-h.z),`${stops[k].name} ${c.id}: she stands behind a flag of the start line`)}
console.log('Hanneke stands beside the first strides at',beside,'of',stops.length,'stops');assert(beside>=stops.length*.5)
// Whoever has not come is not there.
const c=visit(schooling,1,0,false);present({hanneke:'cold'});assert.deepEqual(atWork(c).filter(g=>isStar(g.job)).map(g=>g.job),['hanneke']);present()

const names=['watch','clapA'],list=[...names];for(const p of packs)p.names.forEach(n=>list.push(p.who+' '+n))
const all=natures(atWork(c).filter(g=>isStar(g.job)),[],0),part=play(list),soul=feel(c),o=bearing(),tell:Told={events:[],version:24}
const at=(more:Record<number,number>,touchdown=Infinity,events:Told['events']=[])=>{
 const s=new Float32Array(stateSize);s[0]=6000;s[1]=-20;s[2]=-10;s[4]=6;s[19]=-1;s[24]=3;for(const [k,v] of Object.entries(more))s[+k]=v
 const m=soul.read(s,touchdown,{...tell,events});return Object.fromEntries(all.map(n=>{
  o.forth=9;part(n,s[0]/120,m,o);const w:Record<string,number>={};let sum=0;for(let i=0;i<o.count;i++){assert(list[o.pose[i]].startsWith(n.guest.job+' '),'A pose of somebody else');const k=list[o.pose[i]].split(' ')[1];w[k]=(w[k]??0)+o.weight[i];sum+=o.weight[i]}
  assert(Math.abs(sum-1)<1e-5);for(const f of o.face)assert(f>=0&&f<=1.001);return [n.guest.job!,{w,face:Object.fromEntries(moodsOfFace.map((k,i)=>[k,o.face[i]])),forth:o.forth,pitch:o.pitch}]}))}
// He goes down before the fence and up with the horse. In the approach both are still.
const g=c.g[3],before=(m:number)=>({1:g.p[0]-g.d[0]*m,2:g.p[1]-g.d[1]*m})
assert.deepEqual(at(before(3)),at(before(3)));const near=at(before(2.2)),up=at({...before(-1),19:.30})
assert(near.tomek.w.low>.6,'Tomek does not ride along');assert(up.tomek.w.toes>.8&&!((up.tomek.w.low??0)>.1),'Tomek stays down');for(const p of ['towel','other'])assert(!((at(before(12)).tomek.w[p]??0)>.15),'Tomek fidgets in the approach')
// One finger for each stride.
const beats=[.05,.12,.6,.9].map(k=>at({7:k}).hanneke.w.beat??0);assert(Math.max(...beats)>.6&&Math.min(...beats)<.05,'Hanneke does not count')
// A clear round: he lets go, she claps once, nods once and has it in her eyes.
const nods=Array.from({length:90},(_,i)=>at({24:c.g.length-1},i/10).hanneke),down=nods.map(n=>n.pitch<-.12);assert.equal(down.filter((d,i)=>d&&!down[i-1]).length,1,'She nods once');assert.equal(nods.filter((n,i)=>(n.w.clapB??0)>.5&&!((nods[i-1]?.w.clapB??0)>.5)).length,1,'Hanneke claps once, and no more');assert(nods[40].face.warm>.8)
assert(at({24:c.g.length-1},.9).tomek.w.raise_>.8&&at({24:c.g.length-1},2).tomek.face.joy>.9)
// A fall: over the rail long before the rider sits up, and nobody claps.
const fall=(t:number)=>at({[St.Down]:t,[St.DownSide]:1},Infinity,[{type:Happens.RiderFall,tick:6000-t*120,index:-1,value:1,limb:-1,plane:-1,u:0,v:0}])
assert(fall(.8).tomek.w.mount>.5&&fall(1.4).tomek.w.over>.6);assert(climb.there<sitsUp&&fall(2.2).tomek.forth>.9);for(const t of [.5,1.2,2,3,5,8]){const q=fall(t);assert(!q.tomek.w.clapA&&!q.hanneke.w.clapA)}assert(fall(1.4).hanneke.w.ready>.7&&fall(1.4).hanneke.face.hurt>.5)
// Philippa comes only when she is named. Then she stands at the rail by herself, between two posts,
// on the other side of the ring from the one the ride begins on, and nobody is close to her.
const own=floorOf(c),row=(z:number,k:number):Guest=>({x:flank(own,k%2?1:-1,z+k*.6,.7)??(k%2?1:-1)*45.7,y:0,z:z+k*.6,yaw:Math.PI,size:1,phase:k,shade:1,sheet:'standing',cloth:0,mirror:false,tilt:0,packed:.8,sky:1}),stand=[-50,0].flatMap(z=>Array.from({length:80},(_,k)=>row(z,k)))
present();assert.equal(atTheOwnersRail(c,stand),undefined);present({philippa:'rest'});const seat=atTheOwnersRail(c,stand)!
assert(Math.abs((own.outline?-inside(own,seat.her.x,seat.her.z):Math.abs(seat.her.x)-own.half-1)-.72)<.01&&seat.her.x*c.spawn![0]<=0&&Math.abs(seat.her.z)<54,'She does not stand at the rail across from the start');{const q=(seat.her.z+60)/(120/44);assert(Math.abs(q-Math.round(q))>.24,'A post of the rail is in front of her')}
assert(seat.list.length<stand.length&&seat.list.every(q=>Math.hypot(q.x-seat.her.x,q.z-seat.her.z)>1.5),'Somebody stands close to her')
const sits=natures([seat.her],[],0)[0];for(const down of [0,1,4]){const s=new Float32Array(stateSize);s[0]=6000;s[4]=6;s[19]=-1;s[24]=3;if(down)s[64+2]=s[0]-120*down;part(sits,50,soul.read(s,Infinity,tell),o);let read=0;for(let i=0;i<o.count;i++)if(list[o.pose[i]]==='philippa list')read+=o.weight[i];if(down===1)assert(read>.4&&o.pitch<-.1,'She does not look down at the list')}
// The day shows in the face.
present({tomek:'worry',hanneke:'warm'});const day=at({});assert(day.tomek.face.worry>.5&&day.hanneke.face.warm>.5);present()
// Two shows in a row: how many look the same at the gate.
const site=(place:string)=>stops.findIndex(s=>s.place===place),shows=calendar(1).map(s=>site(s.place)).filter(s=>s>=0),same=shows.filter((s,i)=>i&&s!==shows[i-1]&&wayOf[s]===wayOf[shows[i-1]]).length
console.log(shows.length,'shows of the calendar,',same,'like the one before');assert(same<=shows.length*.06)
