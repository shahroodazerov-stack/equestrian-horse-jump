// What stands beside him never stands between the lens and the legs of the horse. A scripted rider rides each course as a
// person would, off the middle of the way where it bends; the lens follows on his own track, seven metres behind and as high
// as in the game. Every tenth of a second each leaf of web/nature/company.ts is asked whether the line from the lens to the
// legs goes through it. Half a second is the most that a picture may lose them.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {trails} from '../../content/country'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {packAssists} from '../../content/ride-events'
import {Rider,skills} from '../../tools/riding/players'
import {planOf,alsoOf} from '../../web/nature/moments/index'
import {companyOf} from '../../web/nature/company'
import {kinds} from '../../web/nature/company-shapes'
import {growRooms} from '../../web/nature/rooms'
import {loadCore,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {settle} from '../../web/wild-homes'
import {relief} from '../../web/wild-relief'
import {sampleGround} from '../../tools/riding/sample'

globalThis.fetch=(async(u:string)=>{const b=readFileSync('public/'+String(u).replace('./',''));return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),json:async()=>JSON.parse(b.toString())}}) as unknown as typeof fetch;console.warn=()=>{}
const only=process.argv[2]?.split(','),high=1.9,back=7.2,most=5
for(const c of trails){
 if(only&&!only.includes(c.land!))continue
 const r=relief(c)!,homes=settle(new T.Group(),r,new T.Vector3(.5,.6,.5).normalize(),false),before=homes.keep.length;for(const o of [planOf(c.land),...alsoOf(c.land)])o?.claim?.(r,homes.keep,homes.trees,false)
 growRooms(r,[...homes.solid.map(o=>({x:o.x,v:-o.z,r:o.w+1})),...homes.keep.slice(before),...homes.keep.filter(k=>k.field)],homes.keep,false)
 const cells=new Map<string,{x:number,v:number,w:number,t:number,kind:string,m:number}[]>(),key=(x:number,v:number)=>Math.floor(x/4)+','+Math.floor(v/4)
 for(const f of companyOf(r,false)){if(f.over)continue;const k=key(f.x,f.v),o={x:f.x,v:f.v,w:kinds[f.kind].wide*f.s*.8,t:f.tall,kind:f.kind,m:f.m},l=cells.get(k);if(l)l.push(o);else cells.set(k,[o])}
 const version=newest(c.mode),k=skills.prompted,run=new Run(await loadCore(version),c,0,packAssists(k.help),0,3,undefined,{version,mount:{...neutral,...traitsOf(0)},ground:sampleGround(c)}),rider=new Rider(c,k,'1'),line:[number,number][]=[];let lost=0,longest=0,where='',all=0
 while(!run.finished&&run.s[0]<42000){
  run.step(rider.ride(run.s));if(run.s[0]%12)continue
  const x=run.s[1],v=run.s[2];line.push([x,v]);if(run.s[4]<3){lost=0;continue}let j=line.length-1;while(j>0&&Math.hypot(line[j][0]-x,line[j][1]-v)<back)j--
  const [a,b]=line[j];let hid='';for(let u=.30;u<.96&&!hid;u+=.05){const px=a+(x-a)*u,pv=b+(v-b)*u,h=high+(.45-high)*u;for(let i=-1;i<=1&&!hid;i++)for(let e=-1;e<=1&&!hid;e++)for(const o of cells.get(key(px+4*i,pv+4*e))??[])if(o.t>h&&Math.hypot(o.x-px,o.v-pv)<o.w){hid=`${o.kind} at metre ${o.m.toFixed(0)}`;break}}
  if(hid){lost++;all++;if(lost>longest){longest=lost;where=hid}}else lost=0}
 console.log(`${c.land}: ${line.length} looks over ${(run.s[0]/120).toFixed(0)} s, ${all} of them through a leaf, the longest ${(longest/10).toFixed(1)} s${where?', '+where:''}`)
 assert.ok(line.length>60&&longest<=most,`${c.name}: the legs are out of sight for ${longest/10} s behind ${where}`)
}
