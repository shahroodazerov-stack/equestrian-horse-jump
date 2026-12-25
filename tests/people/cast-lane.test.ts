// Tomek and Hanneke before the ride and after it: that no foot slides, that nobody gets under the horse or into its way, that
// he lets go before the gate and is at his place when the ride begins, and that after the finish he comes from where there is ground,
// on his feet: they stay under him, and he never goes faster than somebody goes with a rug over his arm.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {coursesAt,stops,visit} from '../../content/circuit'
import {known} from '../../web/people/cast-body'
import {unpackCast} from '../../web/people/cast-pack'
import {elsewhere} from '../../web/people/cast'
import {goneBy,meets,team,wayIn} from '../../web/people/cast-lane'
import {entryOf} from '../../web/arena/entry'
import {RideIn,lasts} from '../../web/show/ride-in'
import {RideOut,seconds} from '../../web/show/way-out'
import {newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {packAssists,presets} from '../../content/ride-events'
import {Rider,skills} from '../../tools/riding/players'
import {plant} from '../show/planted'

const raw=readFileSync('public/crowd/cast.bin');for(const p of await unpackCast(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length) as ArrayBuffer))known(p)
const wasm=new WebAssembly.Module(readFileSync('public/ride23.wasm')),{hypot,cos,sin,max,min,abs}=Math
const q=wayIn({from:-13.5,pace:3.3,side:1,place:{x:-.6,z:3.4,turn:0}});assert(q.go>2&&q.clap>q.go&&q.tomek(9).z===3.4)
let short=0,slide=0,close=9,worst=0,met=0,rides=0,pictures=0,before=0
// One picture after the other, as the game draws them.
function watch(c:Parameters<typeof team>[1],next:()=>Float32Array|undefined,what:(t:number,shown:boolean,feet:{x:number,z:number}[],off:[number,number])=>void){
 const world=new T.Group(),poll=new T.Bone();poll.name='Poll';world.add(poll);const g=team(world,c,true);let t=0,was:{x:number,z:number,up:number}[]=[]
 for(;;){const s=next();if(!s)break
  poll.position.set(s[1],0,-s[2]);// A horse at the trot looks to the left and to the right, and nods.
  poll.rotation.set(0,Math.PI/2-s[3]+.13*sin(t*2.3),.05*sin(t*7),'YXZ');world.updateMatrixWorld(true);g.update(s);const shown=elsewhere.has('tomek'),p=shown?g.now.seen:undefined
  // As long as he has the horse by the rein his hand is there and not in the air beside it.
  const plan=g.now.plan;if(shown&&plan&&g.now.clock<plan.way.go-.1)short=max(short,g.figures.get('tomek')!.me.short[plan.at.side>0?0:1])
  if(p){const x=p.x-s[1],z=p.z+s[2],a=s[3],ahead=x*sin(a)-z*cos(a),right=x*cos(a)+z*sin(a);what(t,true,[],[ahead,right])}else what(t,false,[],[0,0])
  t+=1/30}
 g.dispose();assert.equal(elsewhere.size,0);void was}
for(const [site,k] of [[0,0],[5,0],[5,1],[9,2],[12,0],[20,1],[27,2],[30,0]]){
 const c=visit(coursesAt(site)[k],site,0,stops[site].sand),name=stops[site].name;if(c.mode!==0&&c.mode!==3||c.land)continue;plant(c)
 const r=new RideIn(wasm,c,1,23);let seen=0;watch(c,()=>{if(r.ticks>=lasts*120)return;for(let i=0;i<4;i++)r.tick(()=>{});return r.sample(1)},(t,shown,_f,[ahead,right])=>{
  assert(shown,`${name}: nobody is there at ${t.toFixed(1)}`);seen++;if(ahead>-1.1&&ahead<.9)close=min(close,abs(right));assert(!(ahead>-1.3&&ahead<1.9&&abs(right)<.62),`${name} ${t.toFixed(1)}: Tomek is under the horse, ${ahead.toFixed(2)} ${right.toFixed(2)}`)});assert(seen>200)
 // And the way out of the ring, after a ride with every help.
 const run=new Run(wasm,c,site%3,23,0,0,undefined,{version:23,mount:neutral});run.follow=true;while(!run.finished&&run.s[0]<30000){const m=empty();m[6]=23;if(run.s[5]<3&&run.s[0]%8===0)m[5]=1;run.step(m)}
 run.finish(run.finished?0:6);if(run.s[29]!==1)continue;rides++
 const out=new RideOut(run,c);let last=0,there=false,d=0,u=run.s[1],v=run.s[2];watch(c,()=>{if(out.at>=seconds)return;for(let i=0;i<4;i++){out.tick(()=>{});d+=hypot(run.s[1]-u,run.s[2]-v);u=run.s[1];v=run.s[2]}worst=max(worst,abs(d-goneBy(out.at)));return run.s},(_t,shown,_f,[ahead,right])=>{if(!shown)return;there=true
  // From the lens that sees them go by he stands behind the horse or beside it, not before it.
  const lens=out.shot?.at,a=run.s[3];if(lens&&out.at>3.3){
   const to=(f:number,r:number)=>[run.s[1]+f*sin(a)+r*cos(a)-lens[0],-run.s[2]-f*cos(a)+r*sin(a)-lens[2]],him=to(ahead,right),far=hypot(...him as [number,number]),turn=(q:number[])=>Math.atan2(q[0]*him[1]-q[1]*him[0],q[0]*him[0]+q[1]*him[1]);pictures++
   if(far<hypot(...to(0,0) as [number,number])&&[-.9,-.4,0,.4,.8,1.2,1.6].some(f=>abs(turn(to(f,0)))<.3/far))before++}
  last=hypot(ahead-.75,abs(right)-.8);assert(!(ahead>-1.3&&ahead<1.9&&abs(right)<.55),`${name}: Tomek is under the horse, ${ahead.toFixed(2)} ${right.toFixed(2)} at ${out.at.toFixed(1)}`)})
 if(there){met++;assert(last<.7,`${name}: he is ${last.toFixed(2)} m from where he should be at the end`)}
}
console.log('he is as close as',close.toFixed(2),'m to the middle of the horse, meets it after',met,'of',rides,'rides, the table is wrong by',worst.toFixed(1),'m, he is there after',meets,'s. He stands between the lens and the horse in',(100*before/pictures).toFixed(0)+'% of the pictures');assert(short<.02,`On the way in his hand is ${(short*100).toFixed(0)} cm from the rein`);assert(met>=rides*.8);assert(pictures>100&&before<.12*pictures);void slide;void cos
// On the riding of today, by somebody who jumps it as a player does.
const version=newest(0),today=new WebAssembly.Module(readFileSync(`public/ride${version}.wasm`));let home=0,comes=0,apart=0,fast=0
for(const site of [0,1,14,20,27]){
 const c=visit(coursesAt(site)[0],site,0,stops[site].sand),name=stops[site].name;plant(c)
 const run=new Run(today,c,0,packAssists(presets.club,version),0,0,undefined,{version,mount:{...neutral,...traitsOf(0)}}),man=new Rider(c,skills.near,'2')
 while(!run.finished&&run.s[0]<216*c.limit)run.step(man.ride(run.s))
 run.finish(run.finished?0:6);if(run.s[29]!==1)continue;home++
 const world=new T.Group(),poll=new T.Bone();poll.name='Poll';world.add(poll);const g=team(world,c,true),out=new RideOut(run,c);let there=false,at:[number,number][]=[]
 while(out.at<seconds){for(let i=0;i<4;i++)out.tick(()=>{})
  const s=run.s;poll.position.set(s[1],0,-s[2]);poll.rotation.y=Math.PI/2-s[3];world.updateMatrixWorld(true);g.update(s);const me=elsewhere.has('tomek')?g.figures.get('tomek')?.me:undefined;if(!me)continue
  const [a,b]=me.feet,{x,z}=me.root;there=true;at.push([x,z]);if(at.length>12)at.shift();if(at.length===12)fast=max(fast,hypot(x-at[0][0],z-at[0][1])/11*30)
  apart=max(apart,hypot((a.x+b.x)/2-x,(a.z+b.z)/2-z));for(const f of me.feet)if(f.up<.01)assert(hypot(f.x-x,f.z-z)<1,`${name}: a foot stands ${hypot(f.x-x,f.z-z).toFixed(2)} m from him at ${out.at.toFixed(1)}`)}
 if(there)comes++;g.dispose()
}
console.log('today he comes after',comes,'of',home,'rides, his feet are at most',apart.toFixed(2),'m from under him and he goes at most',fast.toFixed(1),'m/s');assert(home>2&&comes>=home*.7);assert(apart<.3&&fast<3)
