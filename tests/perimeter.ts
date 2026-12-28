import assert from 'node:assert/strict'
import {enclosure,cloth,flagUV} from '../web/perimeter'
import {response} from '../web/terrace'
import {schooling,intro,ring} from '../content/courses'

for(const course of [intro,schooling,...ring]){
 const entry=course.g[0].p[0]
 let length=0
 for(let side=0;side<4;side++){
  const runs=enclosure(side,entry)
  assert.equal(runs.length,side===2?2:1)
  for(const s of runs){
   assert.ok(s.finish>s.start&&s.pitch>0)
   assert.ok(Math.abs(s.pitch*s.count-(s.finish-s.start))<1e-8)
   length+=s.finish-s.start
   if(side===2){
    assert.ok(s.finish<=-entry-2.8||s.start>=-entry+2.8,'Gate covered')
    for(const x of [s.start,s.finish])assert.ok(Math.abs(-x-entry)>=2.8-1e-6)
   }
  }
 }
 assert.ok(Math.abs(length-414.4)<1e-6)
}
let deflection=0
for(let t=0;t<1080;t++){
 const sec=t/120,phase=3.81
 for(const u of [0,1])for(const v of [0,1]){
  const pin=cloth(u,v,phase,sec)
  assert.equal(Math.abs(pin.sag)+Math.abs(pin.z),0)
 }
 for(let i=0;i<=10;i++)for(let j=0;j<=4;j++){
  const pos=cloth(i/10,j/4,phase,sec)
  deflection=Math.max(deflection,Math.abs(pos.z))
  assert.ok(pos.z>-.025&&pos.z<.14,'Fabric passed through backing or rail')
  assert.ok(pos.sag>=0&&pos.sag<.09)
 }
}
assert.ok(deflection>.068)
const first=(d:number)=>Array.from({length:240},(_,t)=>response(t/120,d,0)).findIndex(a=>a>0)
assert.ok(first(18)>0&&first(18)<first(40)&&first(40)<first(62))
assert.equal(response(-1,4,1),0)
assert.equal(response(6,20,1),0)
assert.equal(response(Infinity,Infinity,1),0)
console.log('Perimeter 414.4 m plus 5.6 m open gate, fixed corners, wind, cloth depth, rail reaction onset at ticks',first(18),first(40),first(62),'max cloth depth (m)',deflection.toFixed(4))

for(let k=0;k<18;k++){
 for(const u of [0,.5,1])for(const v of [0,.5,1]){
  const [x,y]=flagUV(k,u,v)
  assert.ok(Math.abs(x*768-128*(k%6)-16-96*u)<1e-6)
  assert.ok(Math.abs((1-y)*384-128*Math.floor(k/6)-16-96*(1-v))<1e-6)
 }
}

import {railParties,hangingFold} from '../web/perimeter'
// Header fixed, front face beyond the bar, hem above the advertising.
let maxLift=0,minHem=3,maxMotion=0
for(const [side,x,band,width] of railParties){
 assert.ok(side===1||side===3)
 assert.ok(band>=0&&band<16)
 const bay=Math.round(x/10.5)
 assert.ok(Math.abs(bay)<=3&&Math.abs(x-bay*10.5)+width/2<4.9)
 for(const [other,z,,w] of railParties)if(side===other&&z!==x)
  assert.ok(Math.abs(x-z)>(width+w)*.5+.05)
 const phase=x*2.42
 for(let i=0;i<=24;i++){
  const u=i/24
  for(const v of [-2,-1,0])assert.deepEqual(hangingFold(u,v,phase,0),hangingFold(u,v,phase,74))
  for(let j=1;j<=6;j++){
   let last=hangingFold(u,j/6,phase,0)
   for(let frame=1;frame<=96;frame++){
    const a=hangingFold(u,j/6,phase,frame/24)
    maxMotion=Math.max(maxMotion,Math.hypot(a.z-last.z,a.y-last.y))
    minHem=Math.min(a.y,minHem)
    maxLift=Math.max(a.z+3.189,maxLift)
    assert.ok(a.z>=-3.189&&a.z< -3.04)
    last=a
   }
  }
 }
}
assert.ok(minHem>1.75&&maxLift>.09&&maxMotion>.003&&maxMotion<.007)
console.log('Front rail flags, height, lift and step',railParties.length,minHem,maxLift,maxMotion)

// The upper rail leaves the roof before the ground directly below.
import {railBoard,railOcclusion} from '../web/perimeter'
import {daylightAxis} from '../web/mast'
import {pavilionShadow} from '../web/arena-light'
const axis=daylightAxis(0)
const {start,end,along}=pavilionShadow
const cuts=[start,end].flatMap(z=>[-along,0,along].map(d=>Math.round((z+d)*1000)))
for(const level of [.312,.696,1.08,1.675]){
 const board=railBoard(120,.094,.088,level)
 const p=board.attributes.position
 const stops=new Set<number>()
 for(let i=0;i<p.count;i++){
  const z=p.getX(i),y=p.getY(i)+level
  const floor=z-y*axis.z/axis.y
  if(Math.abs(z)>59){
   assert.equal(Math.abs(z),60)
   assert.equal(railOcclusion(45,y,z),0)
  }else{
   const d=Math.min(floor-start,end-floor)
   stops.add(Math.round(floor*1000))
   const amount=railOcclusion(45,y,z)
   assert(Math.abs(amount-(d< -along/2?0:d>along/2?1:.5))<.0001)
   assert.equal(railOcclusion(-45,y,z),0)
  }
 }
 assert.deepEqual(stops,new Set(cuts))
 assert.equal(railOcclusion(45,level,0),1)
}

// The tube follows the same shifted roof edge, with the same projected
// dimensions used by railShade. The stepped socket overlaps both ends.
import {fieldTube,fieldPost,fitting} from '../web/perimeter'
for(const low of [true,false]){
 const {shaft,lip,cap}=fieldPost(low)
 for(const part of [shaft,lip,cap]){
  part.computeBoundingBox()
  assert.equal(part.userData.preserveTint,true)
 }
 assert(shaft.boundingBox!.min.y+fitting.shaft<-.005)
 assert(shaft.boundingBox!.max.y+fitting.shaft>lip.boundingBox!.min.y+fitting.lip)
 assert(lip.boundingBox!.max.y+fitting.lip>cap.boundingBox!.min.y+fitting.cap)
 assert(cap.boundingBox!.max.y+fitting.cap<1.42)
 for(const level of [.312,.696,1.08])for(const shade of [false,true]){
  const span=shade?120:36.2
  const tube=fieldTube(span,level,shade,low)
  const {position:p,color}=tube.attributes
  const stops=new Set<number>()
  tube.computeBoundingBox()
  const box=tube.boundingBox!
  assert(Math.abs(box.max.y-box.min.y-.094)<1e-6)
  assert(Math.abs(box.max.z-box.min.z-.088)<1e-6)
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),h=p.getY(i)
   if(h>.046)assert(color.getX(i)>.94)
   if(h<-.046)assert(color.getX(i)<.45)
   if(Math.abs(Math.abs(x)-span/2)<1e-5)continue
   assert(shade)
   const intercept=Math.round((x-(h+level)*axis.z/axis.y)*1000)
   stops.add(intercept)
  }
  assert.deepEqual(stops,new Set(shade?cuts:[]))
 }
}
