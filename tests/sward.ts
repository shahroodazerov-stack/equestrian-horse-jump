import assert from 'node:assert/strict'
import {sward,canopyStrength,grassLight} from '../web/sward'
import {coursesAt,stops,visit} from '../content/circuit'
const colours=new Set<string>()
let total=0
for(let site=0;site<10;site++){
 let worn=0,rest=0,land=0,beneath=0,marks=0,route=0,open=0,peak=0
 for(const course of coursesAt(site)){
  const c=visit(course,site,0,false),s=sward(c),again=sward(visit(course,site,5,false))
  colours.add([s.red,s.green,s.blue].join('/'))
  total++
  for(const [x,v] of c.route){
   const value=s.wear(x,-v)
   assert.equal(value,again.wear(x,-v))
   assert.ok(value>-.6&&value<4)
   worn+=value;route++
   peak=Math.max(peak,Math.abs(value-s.wear(x+.002,.002-v)))
  }
  for(let x=-34;x<=34;x+=2)for(let z=-50;z<=50;z+=2){
   rest+=s.wear(x,z);open++
  }
  for(const g of c.g){
   if(!g.k)continue
   const [x,v]=g.p,[a,b]=g.d
   const at=(t:number)=>s.wear(x+t*a,-v-t*b)
   land+=at(2.35+g.l)
   beneath+=at(.5*g.l)
   marks++
  }
  for(const [x,z] of [[45,60],[-45,-60],[46,-61],[-50,77]])assert.ok(Number.isFinite(s.wear(x,z)))
 }
 const lane=worn/route-rest/open,reception=(land-beneath)/marks
 console.log(site,marks,lane.toFixed(3),reception.toFixed(3),peak.toFixed(4))
 // In the small ring of Monaco everything lies closer to the way. There it is sand anyway.
 assert.ok(lane>.05&&lane<(stops[site].sand?.55:.4)&&reception>.45&&reception<1.5&&peak<.02)
}
assert.equal(colours.size,10)
console.log(total,'courses')

import {arenaLight} from '../web/arena-light'
let shaded=0,lit=0
for(const [site,venue] of stops.entries()){
 assert.equal(canopyStrength(site,true),0)
 const factor=canopyStrength(site,false)
 if(venue.scene==='hall'||venue.scene==='glass')assert.equal(factor,0)
 const light=arenaLight(site,false)
 for(let z=-60;z<=60;z++)for(let x=-45;x<=45;x++){
  // The shade of a roof is thrown by the roof itself since the rings have their real shape: nothing dark is painted on grass any more.
  if(factor>0){assert.equal(light(x,z),1);lit++}
 }
 // Where something stands in the sky all the same, a lawn loses red first and blue last.
 if(factor>0)for(let l=.3;l<=1;l+=.05){
  const [r,g,b]=grassLight(l,factor),weight=Math.min(1,(1-l)*factor)
  assert.ok(r>0&&b>0&&g>0)
  if(weight>1e-9){assert.ok(r<g&&g<b);shaded++}else assert.ok(r===1&&g===1&&b===1)
 }
}
console.log({shaded,lit})
assert.ok(shaded>400&&lit>40000)

// A left bend pushes the outside shoe to the rider's right (+x
// on an approach along +v). Reverse the heading to check the sign.
import {turnScuff} from '../web/sward'
import type {P} from '../content/courses'
assert.equal(turnScuff(0,0,1,1),0)
assert.equal(turnScuff(0,.35,0,.77),0)
assert.ok(turnScuff(0,.65,-.064,.65)>.8)
assert.ok(turnScuff(0,.65,.064,.65)<-.8)
assert.equal(turnScuff(0,1,-.019,1),0)
const bend=Array.from({length:41},(_,j):P=>{
 const a=(j-20)*.06
 return [8*(Math.cos(a)-1),8*Math.sin(a)]
})
const course=visit(coursesAt(0)[3],0,0,false)
const field=(route:P[])=>sward({...course,route,g:[]})
const left=field(bend),straight=field(bend.map((_,j)=>[0,(j-20)*.48]))
assert.ok(left.wear(.45,0)>straight.wear(.45,0)+.09)
assert.ok(left.wear(-1.5,0)<straight.wear(-1.5,0)+.04)

// The floodlight correction affects the two Athens grass materials.
// It must not alter wear, other venues, daylight or sand.
for(let site=0;site<10;site++){
 const day=visit(coursesAt(site)[3],site,3,false)
 const night={...day,night:true}
 const a=sward(day),b=sward(night),d=sward(night,true)
 const rgb=(f:typeof a)=>[f.red,f.green,f.blue]
 assert.deepEqual(rgb(sward(day,true)),rgb(a))
 assert.deepEqual(rgb(sward({...night,circuit:{...night.circuit!,sand:true}},true)),rgb(a))
 if(site===0){
  assert(d.green>a.green&&d.red>a.red&&b.blue<d.blue&&d.blue<a.blue)
 }else{
  assert.deepEqual(rgb(a),rgb(b))
  assert.deepEqual(rgb(b),rgb(d))
 }
 for(const [x,v] of day.route.slice(0,40)){
  assert.equal(b.wear(x,-v),a.wear(x,-v))
  assert.equal(d.wear(x,-v),a.wear(x,-v))
 }
}

// Reflected light from the stands belongs to one floodlit lawn only.
// Site, time, discipline and surface all have to match.
import {grassBanks} from '../web/sward'
for(let site=0;site<10;site++){
 const c=visit(coursesAt(site)[3],site,0,false)
 for(const mode of [0,1,2,3] as const)for(const night of [false,true])for(const sand of [false,true]){
  const lit=grassBanks({...c,mode,night,circuit:{...c.circuit!,sand}})
  assert.equal(lit,site===0&&night&&!sand&&(mode===0||mode===3))
 }
}
