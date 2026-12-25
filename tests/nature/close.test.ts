// Speed is felt by what goes past at arm's length. Every course is built as the game builds it, and then every metre is
// asked whether something taller than a knee stands within seven and a half metres (web/nature/close.ts).
// `GAPS=12 node_modules/.bin/tsx tests/nature/close.test.ts alps,shore` prints the longest empty stretches.
import * as T from 'three'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {trails} from '../../content/country'
import {relief} from '../../web/wild-relief'
import {settle} from '../../web/wild-homes'
import {woods} from '../../web/wild'
import {dressFences} from '../../web/fence-dress'
import {wayOf} from '../../web/nature/progress'
import {wayside} from '../../web/nature/wayside'
import {growRooms} from '../../web/nature/rooms'
import {buildRooms} from '../../web/nature/rooms-build'
import {propsOf} from '../../web/nature/props'
import {passages} from '../../web/nature/beside'
import {closeBy,knee,views} from '../../web/nature/close'
import {audience} from '../../web/banks'

// `BARE=1` leaves out what beside.ts sets between the rooms.
if(process.env.BARE)for(const id of Object.keys(passages))delete (passages as Record<string,unknown>)[id]
const show=Number(process.env.GAPS??0),only=process.argv[2]?.split(','),sun=new T.Vector3(.5,.6,.5).normalize();console.warn=()=>{}
const farm=existsSync(new URL('../../web/nature/paddocks.ts',import.meta.url))?await import('../../web/nature/paddocks'):undefined
// The longest stretch that a course may leave empty outside its great views, in metres: nine seconds.
const most=100
for(const c of trails){
 if(only&&!only.includes(c.land!))continue
 const r=relief(c)!,way=wayOf(r),root=new T.Group(),see=closeBy(r),homes=settle(root,r,sun,false),grown=growRooms(r,[...homes.solid.map(o=>({x:o.x,v:-o.z,r:o.w+1})),...homes.keep.filter(k=>(k as {field?:unknown}).field)],homes.keep,false),near=wayside(root,r,false)
 const plan=[...woods(r,homes.keep,[...homes.trees,...near.pines.map(o=>({...o,near:true}))],false),...grown.plants]
 buildRooms(root,r,{value:0},false);dressFences(root,r,false)
 if(farm&&c.land==='bluegrass')for(const p of farm.planFarm(r,homes.keep))see.mark(p.x+p.dx/2,p.v+p.dv/2)
 for(const p of plan)if(p.h>knee)see.mark(p.x,-p.z)
 for(const k of grown.culms)see.mark(k.x,k.v)
 for(const p of propsOf(root)){const e=p.m.elements;if(p.size>.6)see.mark(e[12],-e[14],Math.min(1.5,p.size*.4))}
 for(const o of audience(c) as {x?:number,z?:number}[])if(o.x!==undefined)see.mark(o.x,-(o.z??0))
 see.scan(root)
 const gaps=see.gaps(show?20:40),whole=see.near.length,filled=see.near.reduce((n,v)=>n+v,0)
 if(show)console.log(`${c.land} ${c.name}: ${Math.round(filled/whole*100)} of 100 metres have something close; longest empty: ${gaps.slice(0,show).map(([a,b])=>`${a}-${b} (${b-a})`).join(', ')}`)
 else for(const [a,b] of gaps){const seen=(views[c.land!]??[]).reduce((n,[from,to])=>n+Math.max(0,Math.min(b,to)-Math.max(a,from)),0);assert.ok(b-a-seen<=most,`${c.name}: nothing close from metre ${a} to ${b}`)}
}
if(!show)console.log('Close beside the way')
