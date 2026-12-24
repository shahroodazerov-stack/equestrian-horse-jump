// Woods that grew: trees of several ages, in groups with room between them, an
// edge of shrubs and saplings, some that have died, and nothing solid where a
// horse goes. Counted in the woods as the game plants them.
import assert from 'node:assert/strict'
import * as T from 'three'
import {trails} from '../../content/country'
import {relief} from '../../web/wild-relief'
import {woods} from '../../web/wild'
import {clearings} from '../../web/nature/park'
import {deadwood,heldBack,relics} from '../../web/nature/deadwood'
import {aged,dyeOf,habitOf,habits} from '../../web/nature/stand'

const middle=(a:number[],k:number)=>a.sort((p,q)=>p-q)[Math.floor(a.length*k)]
for(const c of trails){
 const r=relief(c)!,plan=woods(r,clearings(r),[],false),tall=plan.filter(p=>p.kind!=='scrub'),dead=deadwood.get(r)!,near=tall.filter(p=>r.near(p.x,-p.z)<130)
 assert.ok(habits[c.land!],c.land+' says how its woods grow')
 // Heights of one kind differ by half: a tenth is less than half as high as the tallest tenth.
 const heights=near.map(p=>p.h),low=middle(heights,.1),high=middle(heights,.9);assert.ok(low<high*.52,`${c.land}: heights ${low.toFixed(1)} to ${high.toFixed(1)} m`)
 // In a plantation the nearest neighbour is always equally far. Where trees draw together its distance varies, and a tenth stand alone.
 const gaps=near.filter(p=>r.near(p.x,-p.z)>20).map(p=>near.reduce((m,o)=>o===p?m:Math.min(m,Math.hypot(o.x-p.x,o.z-p.z)),1e9)).filter(d=>d<40),mean=gaps.reduce((m,d)=>m+d,0)/gaps.length,spread=Math.sqrt(gaps.reduce((m,d)=>m+(d-mean)**2,0)/gaps.length)/mean
 assert.ok(spread>(c.land==='jungle'?.36:.42),`${c.land}: the distance to the next tree varies by ${(100*spread).toFixed(0)} %`)
 // Nothing solid nearer than six metres to the ride or the longer ways, and a trunk that lies there keeps its whole length off.
 for(const p of plan)assert.ok(r.near(p.x,-p.z)>6,`${c.land}: ${p.name??p.kind} ${r.near(p.x,-p.z).toFixed(1)} m from the ride`)
 for(const d of dead){const l=d.kind===2?8.2*d.size:0;for(let s=0;s<=l;s+=1){const x=d.x+s*Math.cos(d.yaw),v=d.v+s*Math.sin(d.yaw);assert.ok(r.near(x,v)>7,`${c.land}: dead wood ${r.near(x,v).toFixed(1)} m from the ride`);if(s%4===0)assert.ok(Math.abs(d.y-s*Math.sin(d.lean)-r.height(x,v))<1.6,c.land+': a trunk that lies on the ground')}}
 assert.ok(dead.length>8&&dead.length<tall.length*.1,`${c.land}: ${dead.length} dead`)
 // No two trees beside each other have one colour.
 // The dyes of Kentucky brighten, all three numbers are above one, and a hex number stops at one: compared at half their strength.
 const inks=new Set(near.slice(0,200).map(p=>dyeOf(c.land!,p).multiplyScalar(.5).getHexString()));assert.ok(inks.size>20,c.land+': shades '+inks.size)
 console.log(`${c.land}: ${tall.length} trees, ${plan.length-tall.length} shrubs, heights ${low.toFixed(1)} to ${high.toFixed(1)} m, next tree at ${mean.toFixed(1)} m give or take ${(100*spread).toFixed(0)} %, ${dead.length} dead`)
}
// Every age occurs, and gaps are full of young ones.
{let seed=1;const q=()=>(seed=seed*16807%2147483647)/2147483647,h=habitOf('autumn'),count=(gap:number)=>{const n={old:0,grown:0,young:0};for(let i=0;i<4000;i++)n[aged(h,q,1,gap,.5).age]++;return n},shut=count(0),open=count(1);assert.ok(shut.old>250&&shut.young>400&&shut.grown>2200);assert.ok(open.young>1.8*shut.young)}
// Dead wood is one draw of a few thousand triangles.
for(const low of [false,true]){const g=relics(low),faces=g.index!.count/3,{most}=heldBack(low),p=g.getAttribute('position') as T.BufferAttribute;for(const v of p.array as Float32Array)assert.ok(Number.isFinite(v));assert.ok(faces*most<(low?4000:20000),`dead wood: ${faces} triangles, ${most} at once`);if(!low)console.log(`Dead wood: ${faces} triangles each, at most ${most}`)}
