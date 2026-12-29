// The horse in the country: gallop, hill, water, ditch and a landing below the take-off, on
// the guided gallop over Burghley park with and without web/horse/field-form.ts.
import assert from 'node:assert/strict'
import {country,dropOf,evenGround,galloping,slope,underBody,wade} from '../../web/horse/field-form'
import {standOn} from '../../web/wild-relief'
import {study} from '../../web/horse/pace-change'
import {blank,type Mood} from '../../web/horse/reactions'
import {Happens as H} from '../../content/ride-events'
import {schooling,xc} from '../../content/courses'
import {trails} from '../../content/country'
import {tracer} from '../../tools/shoot/trace'
import {ridden} from '../../tools/shoot/scripted'

const run=ridden({rider:'guided',land:203,before:true}),{course:c,s}=run,land=run.rec.events.filter(e=>e.type===H.Landing)
const smooth=(t:number)=>{const x=Math.min(1,Math.max(0,t));return x*x*(3-2*x)}
const feel=(tick:number,course=c)=>{
 run.seek(tick);const l=land.filter(e=>e.tick<=tick).at(-1),landed=l?(tick-l.tick)/120:9,m=blank()
 country(m,s,s[19]>=0?1-smooth(s[19]/.23):smooth(landed/.42),{c:course,landed});return m
}
// Nothing of it in an arena, and nothing in a collected canter on level ground.
assert.deepEqual(feel(2200,schooling),blank());assert.equal(galloping(6.4),0);assert.equal(galloping(9.75),1)
// One movement, tick by tick: over fences 7 (into water) and 13 (the deepest drop), up and
// down the steepest hill of the track.
const most={neck:.035,head:.03,pitch:.006,tuck:.017,sink:.005,up:.004,chest:.004,arch:.003,step:.06,flag:.05} as const
for(const [from,to] of [[10560,11300],[21100,21600],[23100,23700]]){
 let last:Mood|undefined
 for(let t=from;t<=to;t++){const m=feel(t);if(last)for(const [k,limit] of Object.entries(most) as [keyof typeof most,number][])assert(Math.abs(m[k]-last[k])<limit,`${k} jumps by ${(m[k]-last[k]).toFixed(3)} at tick ${t}`);last=m}
}
const gate=c.g[13],flat=c.g[10]
assert(dropOf(c,gate)>.3&&Math.abs(dropOf(c,flat))<.05)
run.seek(21360);assert(slope(c,s[1],s[2],s[3]).up>.9&&!slope(c,s[1],s[2],s[3]).down)
run.seek(23560);assert(slope(c,s[1],s[2],s[3]).down>.8);run.seek(10960);assert(wade(c,s[1],s[2])>.03)

const ways:Record<string,ReturnType<Awaited<ReturnType<typeof tracer>>>[]>[]=[],parts:[string,number,number][]=[['up',21320,21400],['down',23530,23580],['level',1900,1965],['water',10700,10990],['drop',23280,23500]]
for(const off of [false,true]){study.off=off;const at=await tracer(run);ways.push(Object.fromEntries(parts.map(([n,from,to])=>{const r=[];for(let t=from;t<=to;t++)r.push(at(t));return [n,r]})))}
study.off=false
const [now,was]=ways,mean=(r:{[k:string]:unknown}[],k:string)=>r.reduce((a,x)=>a+(x[k] as number),0)/r.length,by=(n:string,k:string,from=0,to=1e9)=>mean(now[n].slice(from,to),k)-mean(was[n].slice(from,to),k)
for(const [n] of parts){
 const top=(w:typeof now,k:'slide'|'socket'|'turn')=>w[n].reduce((m,x)=>Math.max(m,x[k]),0)
 assert(top(now,'slide')<top(was,'slide')+.01,n+': a hoof slides')
 assert(top(now,'socket')<top(was,'socket')+3.5,`${n}: a leg is pulled ${top(now,'socket')} cm out of the body, it was ${top(was,'socket')}`)
 assert(top(now,'turn')<13.9,`${n}: a joint turns by ${top(now,'turn')}° in one tick`)
}
// Numbers in degrees and centimetres against the horse of before.
const range=(r:{neck:number,pelvis:number}[],k:'neck'|'pelvis')=>Math.max(...r.map(x=>x[k]))-Math.min(...r.map(x=>x[k]))
assert(by('level','neck')<-8&&by('level','head')>4,'neck and nose are not longer at a gallop')
assert(range(now.level,'neck')>range(was.level,'neck')+3,'the neck does not pump');assert(range(now.level,'pelvis')>range(was.level,'pelvis')+6,'the loin does not fold')
assert(by('up','neck')<by('level','neck')-4&&by('down','neck')>by('level','neck')+4,'uphill and downhill he carries his neck alike')
assert(by('down','croup')<by('level','croup')-3,'he does not sit downhill')
assert(by('water','neck',70,140)>4,'he does not come up in front of the water')
assert(by('drop','neck',95,118)>8,'he lands below his take-off without lifting his neck')
// A ditch: he looks down into it, and then he stretches.
{const g=xc.g.find(g=>g.k===6)!,i=xc.g.indexOf(g),q=new Float32Array(192),look=(d:number,air=-1)=>{q[1]=g.p[0]-g.d[0]*d;q[2]=g.p[1]-g.d[1]*d;q[3]=Math.atan2(g.d[0],g.d[1]);q[4]=9;q[7]=.4;q[19]=air;q[24]=i;q[46]=i;const m=blank();country(m,q,air<0?1:1-smooth(air/.23),{c:xc});return m.neck}
 assert(look(6)<look(20)-.1);assert(look(0,.5)<-.12)}
// Onto a bank: he rounds his back, sits down and lets the neck go, and stands up again within half a second.
{const c=trails.find(t=>t.land==='heather')!,i=c.g.findIndex(g=>g.k&&dropOf(c,g)<-.4),g=c.g[i],q=new Float32Array(192);assert(i>0)
 const at=(d:number,air:number,landed=9)=>{q[1]=g.p[0]+g.d[0]*d;q[2]=g.p[1]+g.d[1]*d;q[3]=Math.atan2(...g.d);q[4]=6;q[7]=.4;q[19]=air;q[43]=.4;q[24]=i;q[46]=i;const m=blank();country(m,q,1,{c,landed,flies:i});return m}
 const off=at(-1,0),up=at(1.2,-1,.1),on=at(4,-1,.6);assert(up.tuck>off.tuck+.2&&up.arch>.02&&up.neck<off.neck-.1,`a board on the bank: ${JSON.stringify(up)}`);assert(Math.abs(on.tuck)<.05)}
// His trunk passes an edge in one bow, wherever the ticks fall, and takes an even slope as it is. It trembled in every other tick.
for(const step of [.041,.05,.0667,.083])for(let first=0;first<.1;first+=.017){
 const edge=(x:number)=>x<3?0:.66,lines=(f:(x:number)=>number)=>(x:number)=>{const i=Math.floor(x*10),p=x*10-i;return f(i*.1)*(1-p)+f((i+1)*.1)*p},even=lines(edge),h=Array.from({length:Math.ceil(5/step)},(_,n)=>underBody(d=>even(first+n*step+d))),most=Math.max(...h.slice(2).map((y,n)=>Math.abs(y-2*h[n+1]+h[n])))
 assert(most<.022,`${(1000*most).toFixed(1)} mm in one tick`);assert(h[0]===0&&Math.abs(h.at(-1)!-.66)<1e-9)
 assert(Math.abs(underBody(d=>.1*(first+d))-.1*first)<.0011)
}
// And it is the same slope when he turns by a hair. Far from the middle of the map crossfall and neck went up and down by one and a half degrees in a tick.
{
 const c=trails[0],even=evenGround(c);let most=0
 for(let n=0;n<4000;n++){const [x,v]=c.route[n%c.route.length],a=n*.7,u=Math.sin(a),w=Math.cos(a),at=(a:number)=>{const u=Math.sin(a),w=Math.cos(a);return underBody(d=>even(x+u*d,v+w*d))};most=Math.max(most,Math.abs(at(a+2e-4)-at(a)));assert(Math.abs(even(x+u*.3,v+w*.3)-standOn(c,x+u*.3,v+w*.3))<.35)}
 assert(most<.001,`${(1000*most).toFixed(1)} mm for a hair`)
}
console.log('Long and pumping at the gallop, low uphill, sitting downhill, up in front of water, down from a drop with the neck up')
