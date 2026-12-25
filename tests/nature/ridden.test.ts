// Between the lens and the rider stands no trunk. He leaves the middle of the way out of the start box and round two
// turns; web/nature/rooms.ts knows that line (`ridden`, `swung`), and here a scripted rider rides it.
import {sampleGround} from '../../tools/riding/sample'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {trails} from '../../content/country'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {packAssists} from '../../content/ride-events'
import {Rider,skills} from '../../tools/riding/players'
import {planOf,alsoOf} from '../../web/nature/moments/index'
import {wayOf} from '../../web/nature/progress'
import {growRooms} from '../../web/nature/rooms'
import {loadCore,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {woods} from '../../web/wild'
import {settle} from '../../web/wild-homes'
import {relief} from '../../web/wild-relief'

globalThis.fetch=(async(u:string)=>{const b=readFileSync('public/'+String(u).replace('./',''));return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),json:async()=>JSON.parse(b.toString())}}) as unknown as typeof fetch
for(const c of trails){
 // The two lands with a sharp turn are ridden as far as that turn, the others out of the start box.
 const until=c.land==='blossom'?31600:c.land==='bluegrass'?30800:900
 const r=relief(c)!,homes=settle(new T.Group(),r,new T.Vector3(.5,.6,.5).normalize(),false),before=homes.keep.length;for(const o of [planOf(c.land),...alsoOf(c.land)])o?.claim?.(r,homes.keep,homes.trees,false)
 const g=growRooms(r,[...homes.solid.map(o=>({x:o.x,v:-o.z,r:o.w+1})),...homes.keep.slice(before),...homes.keep.filter(k=>k.field)],homes.keep,false),trees=[...woods(r,homes.keep,homes.trees,false),...g.plants].filter(o=>o.kind!=='scrub'&&o.h>4)
 const version=newest(c.mode),k=skills.prompted,run=new Run(await loadCore(version),c,0,packAssists(k.help),0,3,undefined,{version,mount:{...neutral,...traitsOf(0)},ground:sampleGround(c)}),rider=new Rider(c,k,'1'),way=wayOf(r),line:[number,number][]=[]
 while(!run.finished&&run.s[0]<until){
  run.step(rider.ride(run.s));if(run.s[0]%12)continue
  const x=run.s[1],v=run.s[2];line.push([x,v]);way.follow(run.s);let j=line.length-1;while(j>0&&Math.hypot(line[j][0]-x,line[j][1]-v)<7.2)j--
  const [a,b]=line[j],l=Math.hypot(x-a,v-b)||1
  for(const t of trees){const u=Math.max(0,Math.min(1,((t.x-a)*(x-a)+(-t.z-b)*(v-b))/(l*l))),d=Math.hypot(t.x-a-u*(x-a),-t.z-b-u*(v-b));assert.ok(d>.05*t.h+.35,`${c.land}, metre ${way.at.toFixed(0)}: ${t.name}, ${t.h.toFixed(0)} m tall, stands ${d.toFixed(1)} m from the line between the lens and the rider`)}}
 assert.ok(line.length>60,c.land+' was not ridden')
}
