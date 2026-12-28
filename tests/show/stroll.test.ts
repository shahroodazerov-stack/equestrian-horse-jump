// Behind the page with the result the pair walks on for as long as somebody reads: in every city,
// a minute long, also when the page came at once, and after a round that ended at a fence. He keeps
// away from every fence and from the boards, he never stops on the way, and the stored ride stays.
import assert from 'node:assert/strict'
import {stops,visit} from '../../content/circuit'
import {fieldCourses} from '../field-courses'
import {Run} from '../../web/run'
import {empty,followLine} from '../../web/sim'
import {approach} from '../../web/stride'
import {Stroll} from '../../web/show/finish/stroll'
import {free} from '../../web/show/ground'
import {RideOut,seconds} from '../../web/show/way-out'
import {plant} from './planted'
import {again,klass,wasm} from './rides'

let least=9,rides=0,slowest=0
// `calm` is the second from which he walks and has to have left what he stood at.
const walk=(run:Run,name:string,long:number,calm:number)=>{
 const s=run.s,c=run.course,kept=[s[26],s[27]],goes=new Stroll(run);let room=9,at=0,stood=0
 for(let k=0;k<long*120;k++){
  const n=run.line!.length,t=performance.now();goes.tick(()=>{});if(run.line!.length>n)slowest=Math.max(slowest,performance.now()-t)
  if(k<calm*120)continue
  const f=free(c,s[1],s[2]);if(f<room){room=f;at=k/120}
  if(s[4]<.3)stood++
 }
 assert.ok(room>.75,`${name}: ${room.toFixed(2)} m from something after ${at.toFixed(0)} s`);assert.ok(stood<60,`${name}: stands for ${(stood/120).toFixed(1)} s`)
 assert.deepEqual([s[26],s[27],s[29]],[...kept,1]);least=Math.min(least,room);rides++
}
for(const site of stops.keys())for(const rec of klass(site,0,1,site+3)){
 const run=again(rec);while(run.replaying&&!run.finished&&run.s[0]<run.rec.ticks)run.step(empty())
 if(run.s[29]!==1)continue
 plant(run.course);const stored=JSON.stringify(run.rec),{rec:own}=run,soon=site%4===0,out=new RideOut(run,run.course);while(out.at<(soon?.8:seconds))out.tick(()=>{})
 walk(run,run.course.name+(soon?', at once':''),60,0);assert.equal(JSON.stringify(own),stored)
}
assert.ok(rides>=28,`${rides} rides`)
// Two refusals at the first fence: he stands before it, steps back, turns away and walks.
for(const site of [1,5,12,20,27]){
 const c=visit(fieldCourses(site)[0],site,0,stops[site].sand),run=new Run(wasm,c,0,1),s=run.s;plant(c)
 while(!run.finished&&s[0]<20000){
  const m=empty(),near=approach(c,s)?.index??0,stops=near>=1&&s[19]<0,g=c.g[near];m[6]=1;m[0]=Math.max(-1,Math.min(1,followLine(s,run.path,run.j)))
  if(s[5]<3&&!stops&&s[0]%8===0)m[5]=1
  if(stops&&g&&Math.hypot(g.p[0]-s[1],g.p[1]-s[2])<15&&s[5]>0){m[1]=-1;if(s[0]%30===0)m[5]=2}
  run.step(m)
 }
 assert.equal(s[29],2,c.name);run.finish(0);run.replaying=false;run.follow=true;const x=s[1],v=s[2]
 walk(run,c.name+', refused',45,10);assert.ok(Math.hypot(s[1]-x,s[2]-v)>5,`${c.name}: he stays at the fence`)
}
console.log(`stroll ok, ${rides} rides, never nearer than ${least.toFixed(2)} m, the longest search ${slowest.toFixed(0)} ms`)
