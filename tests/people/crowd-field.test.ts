// The public on every cross-country course: somebody at each fence, a crowd at
// the famous ones, and nobody where a horse gallops, takes off or lands.
import assert from 'node:assert/strict'
import {trails,inWater,riverOf} from '../../content/country'
import {schooling,xc} from '../../content/courses'
import {Happens,stateSize} from '../../content/ride-events'
import {feel,told} from '../../web/people/crowd-mood'
import {across,famous,fences,opening,fieldPeople,onTheLine,track} from '../../web/people/crowd-field'
import {swings} from '../../web/people/crowd-acting'
import {dry} from '../../web/people/crowd-ground'
import {ropeOffset} from '../../web/banks'
import {heightOn} from '../../web/wild-relief'
import {twoSteps} from '../../web/people/crowd-walk'

for(const c of [xc,...trails]){
 const t0=performance.now(),field=fieldPeople(c),ms=performance.now()-t0,near=track(c),name=c.land??'attica'
 const again=fieldPeople(c);assert.deepEqual([again.people,again.things],[field.people,field.things],`${name}: a second visit found other people`)
 let closest=99
 for(const p of [...field.people,...field.things]){
  const v=-p.z,d=near(p.x,v);closest=Math.min(closest,d)
  assert(d>5.6,`${name}: somebody stands ${d.toFixed(1)} m from the track`)
  assert(!inWater(c,p.x,v),`${name}: somebody stands in the water`)
  // The waves run up the beach. Whoever watches there stands above the wet sand.
  if(riverOf(c)?.l.strand)assert(dry(c,p.x,v),`${name}: somebody stands where the waves reach`)
  // Nobody and nothing in front of a fence or behind it, between the ropes.
  for(const g of c.g){const [x,z]=across(g,p.x,v);assert(!(z<26&&z>-21&&Math.abs(x)<(g.k?ropeOffset(c,g):6)),`${name}: somebody stands in the way at fence ${g.num}: ${x.toFixed(1)}, ${z.toFixed(1)}`)}
 }
 for(const p of field.people)assert(p.y-heightOn(c,p.x,-p.z)>-.01&&p.y-heightOn(c,p.x,-p.z)<1.5,`${name}: feet off the ground`)
 // Those who walk do it behind the rope as well, never faster than a person walks, and always the same at the same time.
 let going=0,slip=0;for(const g of field.walkers){let was:number[]|undefined;for(let t=0;t<c.limit+60;t+=.5){g.walk!(t);const v=-g.z;if(near(g.x,v)<5.6||onTheLine(c,g.x,v)||inWater(c,g.x,v))assert.fail(`${name}: somebody walks where a horse gallops`);if(was){const d=Math.hypot(g.x-was[0],g.z-was[1]);assert(d<.95,`${name}: ${d} m in half a second`);if(g.going!>.99){going++;slip=Math.max(slip,Math.abs(d-(g.step!-was[2])/2/Math.PI*twoSteps(g.phase,g.brisk)*g.size))}}was=[g.x,g.z,g.step!]}g.walk!(33);const a=[g.x,g.z,g.yaw];g.walk!(200);g.walk!(33);assert.deepEqual([g.x,g.z,g.yaw],a)}
 assert(field.walkers.length>8&&going>100,`${name}: only ${field.walkers.length} on their way`);assert(slip<.12,`${name}: feet slide ${slip} m`)
 // Shoulders are the only place where two may be in one.
 const cells=new Map<string,number[][]>();let tight=0
 for(const p of field.people){const k=Math.floor(p.x)+','+Math.floor(p.z);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const q of cells.get((Math.floor(p.x)+a)+','+(Math.floor(p.z)+b))??[])if(Math.abs(q[1]-p.y)<.4&&Math.hypot(q[0]-p.x,q[2]-p.z)<.36)tight++;const l=cells.get(k);if(l)l.push([p.x,p.y,p.z]);else cells.set(k,[[p.x,p.y,p.z]])}
 assert(tight<field.people.length*.01,`${name}: ${tight} people stand in each other`)
 const counts=fences(c).map(g=>({g,n:field.people.filter(p=>{const [x,z]=across(g,p.x,-p.z);return Math.abs(x)<ropeOffset(c,g)+9&&z<30&&z>-26}).length}))
 for(const {g,n} of counts){assert(n>=12,`${name}: only ${n} at fence ${g.num}`)}
 const early=(g:{num:number})=>!!c.land&&g.num<=opening,mean=(f:boolean)=>{const l=counts.filter(q=>famous(c,q.g)===f&&(f||!early(q.g)));return l.reduce((a,q)=>a+q.n,0)/l.length}
 assert(mean(true)>mean(false)*1.2,`${name}: no more at the water and the last fence than elsewhere`)
 // From the box to the third fence he rides through a lane of people, some of them on chairs they brought.
 if(c.land){
  const [sx,sv]=c.spawn,box=field.people.filter(p=>Math.hypot(p.x-sx,-p.z-sv)<17).length,rows=counts.filter(q=>early(q.g)&&!q.g.part).map(q=>q.n)
  assert(box>=45,`${name}: only ${box} at the start box`);for(const n of rows)assert(n>=95,`${name}: only ${n} at one of the first fences`)
  console.log('           at the box',box,'at the first fences',rows.join(' '))
 }
 const way=field.people.filter(p=>c.g.every(g=>Math.hypot(g.p[0]-p.x,g.p[1]+p.z)>26)).length
 assert(way>40,`${name}: nobody between the fences`)
 assert(!field.people.some(p=>onTheLine(c,p.x,-p.z)))
 const kinds=field.things.reduce((a,t)=>(a[t.kind]=(a[t.kind]??0)+1,a),{} as Record<string,number>)
 // Norfolk is a third shorter than the others and has not every dog.
 for(const k of ['dog','sits','terrier','chair','stick','rug','pram','bale'])if(k!=='terrier'||c.land!=='shore')assert(kinds[k]>0,`${name}: no ${k}`)
 console.log(name.padEnd(10),field.people.length,'people, a fence',mean(false).toFixed(0),'the famous',mean(true).toFixed(0),'fewest',Math.min(...counts.map(q=>q.n)),'on the way',way,'walking',field.walkers.length,'slip',slip.toFixed(2),'closest',closest.toFixed(1),'m',JSON.stringify(kinds),Math.round(ms)+' ms')
}
// They clap when the fence is behind him, at that fence and only there. In the ring they wait for the finish.
{
 const event={type:Happens.Landing,tick:6000,index:5,value:0,limb:-1,plane:-1,u:0,v:0},s=new Float32Array(stateSize);s[0]=6000+150;s[4]=9;s[19]=-1;s[24]=6
 const of=told.of;told.of=()=>({events:[event as never]})
 const c=trails[3],m=feel(c).read(s);assert(Math.abs(m.clap.age-1.25)<1e-6);assert.deepEqual([m.clap.x,m.clap.z],[c.g[5].p[0],-c.g[5].p[1]])
 assert(feel(schooling).read(s).clap.age<0);s[0]=5990;assert(feel(c).read(s).clap.age<0,'Applause before the fence');s[0]=6000+8*120;assert(feel(c).read(s).clap.age<0,'Applause without an end');told.of=of
}
// At the rope they turn after the horse as it gallops past: towards it, one further than the other, in one smooth
// movement, not for a horse far away and not for one behind their backs.
{
 const passing=(phase:number)=>Array.from({length:241},(_,i)=>{const x=(i-120)/2;return swings(Math.atan2(x,7),Math.hypot(x,7),phase)}),rows=[.3,1.4,2.6,4.1,5.7].map(passing)
 for(const row of rows)row.forEach((v,i)=>{const x=(i-120)/2;assert(v*x>=0,'They turn away from the horse');assert(Math.abs(v)<1.24);assert(!i||Math.abs(v-row[i-1])<.08,'Somebody jumps round')})
 const most=rows.map(row=>Math.max(...row));assert(Math.min(...most)>.4&&Math.max(...most)-Math.min(...most)>.15,'All turn alike');assert(swings(1,75,1)===0&&swings(3,10,1)===0)
}
