// Behind every gate in the open stands the forecourt of the place. The way of the
// horses through it stays free, wherever the gate is, and nothing hides the view.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {backlot} from '../rig-canvas'
await backlot()
const {village}=await import('../../web/village'),{height,within}=await import('../../web/estate'),{roster}=await import('../../web/crowd'),{sown}=await import('../../web/flora'),{clearance,fairs,openSides}=await import('../../web/fairs'),{stops}=await import('../../content/circuit'),{courted}=await import('../../web/arena/forecourt'),{gated}=await import('../../web/arena/gates')
let built=0
for(const [site,stop] of stops.entries()){
 // What was built after the real place has the way in that is there.
 if(stop.hall||stop.place==='doha')continue
 // Behind the gate of a real ring stands what its own place builds there.
 const indoor=stop.scene==='hall'||stop.scene==='glass';assert.equal(courted(site),!indoor,stop.name+' has no forecourt');assert(gated(site),stop.name+' has no gate')
 if(indoor||!stop.place)continue
 const d=JSON.parse(readFileSync('public/places/'+stop.place+'.json','utf8'))
 for(const entry of [-30,site%2?0:30]){
  roster.length=sown.length=0
  const sc=new T.Scene(),root=new T.Group();sc.add(root);sc.userData.gateAt=entry;sc.userData.gateSite=site
  const made=village(sc,root,d,{trim:0x2c4a6b,...fairs[stop.place],open:openSides(site),clear:clearance(site)},{height:(x,z)=>height(d,x,z),wet:()=>-999,paved:()=>0,inside:within},{sun:new T.Vector3(1,1,0).normalize(),night:false,evening:false,low:true,white:1});made.finish()
  sc.updateMatrixWorld(true)
  for(const p of roster)assert(!(Math.abs(p.x-entry)<2.8&&p.z>60&&p.z<87),`${stop.name}: someone stands in the way at ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`)
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();let faces=0
  root.traverse(o=>{
   let of:T.Object3D|null=o;while(of&&!/^Forecourt/.test(of.name))of=of.parent
   if(!of||!(o instanceof T.Mesh))return
   const g=o.geometry as T.BufferGeometry,p=g.attributes.position,i=g.index,count=i?.count??p.count
   for(let k=0;k<count;k+=3){
    const [u,v,w]=[a,b,c].map((q,j)=>q.fromBufferAttribute(p,i?i.getX(k+j):k+j).applyMatrix4(o.matrixWorld));faces++
    // A frond may hang over the way above a rider's hat.
    if(Math.min(u.z,v.z,w.z)>87||Math.min(u.y,v.y,w.y)>(of.name==='Forecourt green'?3.3:4.6))continue
    assert(!(Math.min(u.x,v.x,w.x)<entry+2.9&&Math.max(u.x,v.x,w.x)>entry-2.9),`${stop.name}: ${of.name} reaches into the way at ${u.toArray().map(q=>q.toFixed(1))}`)
    if(of.name==='Forecourt')assert(Math.max(u.y,v.y,w.y)<8.5,stop.name+' hides its view')
   }
  })
  assert(faces>1500,stop.name+' has an empty forecourt');built++
 }
}
console.log('forecourts',built)
