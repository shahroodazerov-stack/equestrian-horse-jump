import assert from 'node:assert/strict'
import * as T from 'three'
import {roofShadow} from '../web/roof-shadow'
import {barrelFrame,palaceLight} from '../web/glass-roof'
import {forge,roofIron} from '../web/arena/palais-iron'
import {cross,dome,groin,mouth,nave,start} from '../web/arena/palais-form'
import {V,rand} from '../web/mesh'
import {daylightAxis} from '../web/mast'
import {coverMap} from '../web/cover'

// Independently intersect rays with the local boxes of the displayed
// frame, including the slender glazing bars, deck ribs and diagonals.
const frame=new T.Group(),panes=new T.Group(),key=daylightAxis(5)
barrelFrame(frame,panes)
// One skin over the whole hall: nave, side barrels and dome meet without a gap
// and without lying over each other. Every ray straight up leaves through
// exactly one sheet, wherever it does not run along the seam itself.
panes.updateMatrixWorld(true)
{
 const up=new T.Raycaster(),sky=rand(9071);let through=0
 for(const o of panes.children)((o as T.Mesh).material as T.Material).side=T.DoubleSide
 for(let i=0;i<900;i++){
  const x=2*(nave.half*Math.cos(start)-1)*(sky()-.5),z=(nave.length-2)*(sky()-.5),R=Math.hypot(x,z)
  // The seam of a side barrel runs where its circle meets the height of the nave over x.
  const y=nave.spring+nave.rise*Math.sqrt(1-(x/nave.half)**2)
  if(Math.abs(R-dome.radius)<.35||Math.abs(x)>groin-1&&y<nave.spring+cross.radius+.5&&Math.abs(Math.abs(z)-mouth(Math.min(y,nave.spring+cross.radius)))<.6)continue
  up.set(V(x,nave.spring,nave.z+z),V(0,1,0))
  const hits=up.intersectObjects(panes.children,false).map(h=>h.distance).filter((d,j,l)=>!j||d-l[j-1]>1e-6)
  assert.equal(hits.length,1,`${hits.length} sheets of glass over ${x.toFixed(2)},${(nave.z+z).toFixed(2)}`)
  through++
 }
 assert(through>800);console.log('Sheets of glass overhead',through)
}
frame.updateMatrixWorld(true)
// What throws the shadow is what the camera sees, bar for bar.
assert.equal(frame.children.length,roofIron().length)
const plate=new T.Box3(V(-.5,-.5,-.5),V(.5,.5,.5))
const point=V(),ray=new T.Ray()
const members=frame.children.map(o=>{
 const bounds=new T.Box2(),p=new T.Vector2()
 for(const x of [-.5,.5])for(const y of [-.5,.5])for(const z of [-.5,.5]){
  point.set(x,y,z).applyMatrix4(o.matrixWorld)
  bounds.expandByPoint(p.set(point.x-point.y*key.x/key.y,point.z-point.y*key.z/key.y))
 }
 return {bounds,inverse:o.matrixWorld.clone().invert()}
})
const grid=roofShadow(frame,key)
const w=576,h=768,step=90/w,random=rand(50197)
const light=palaceLight(),cover=coverMap(5,false)
assert.equal(grid.length,w*h)
{
 const seen=new T.Group(),iron=new T.Mesh(forge(roofIron()));iron.castShadow=true;seen.add(iron)
 const same=roofShadow(seen,key);let off=0;for(let i=0;i<grid.length;i++)off=Math.max(off,Math.abs(grid[i]-same[i]))
 assert(off<.02,'The displayed iron throws another shadow: '+off)
}
let min=1,max=0,total=0,checks=0,worst=0
// The distribution of three independent 3-tap box filters.
const k=[1,3,6,7,6,3,1]
for(let i=0;i<96;i++){
 const u=5+Math.floor((w-10)*random()),v=5+Math.floor((h-10)*random())
 const x=step*(u+.5)-45,z=step*(v+.5)-60
 const relevant=members.filter(a=>a.bounds.distanceToPoint(new T.Vector2(x,z))<1)
 let expected=0
 for(let j=-3;j<=3;j++)for(let l=-3;l<=3;l++){
  for(let s=0;s<4;s++)for(let t=0;t<4;t++){
   const a=x+(j+(s-1.5)/4)*step,b=z+(l+(t-1.5)/4)*step
   const hit=relevant.some(({inverse})=>{
    ray.origin.set(a,0,b).applyMatrix4(inverse)
    ray.direction.copy(key).transformDirection(inverse)
    return ray.intersectsBox(plate)
   })
   checks++
   if(hit)expected+=k[j+3]*k[l+3]/(16*729)
  }
 }
 const shade=grid[u+w*v]
 worst=Math.max(worst,Math.abs(shade-expected))
 assert(Math.abs(shade-expected)<.004)
 assert(Math.abs(cover.pixels[u+w*v]/255-1.94*(1-light(x,z)))<=.5/255+1e-6)
 min=Math.min(min,shade);max=Math.max(max,shade);total+=shade
}
assert(min<.01&&max>.5)
console.log({checks,members:members.length,min,max,mean:total/96,worst})
