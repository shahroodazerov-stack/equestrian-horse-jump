// The standing grass: its share of the picture in every landscape and quality,
// short on the mown aprons, none in the water, and the fallen leaves under and
// downwind of the trees that dropped them. It reads the numbers the shader reads.
import assert from 'node:assert/strict'
import * as T from 'three'
import {trails,inWater} from '../../content/country'
import {relief,survey} from '../../web/wild-relief'
import {landSun,woods} from '../../web/wild'
import {setWind,breath} from '../../web/nature/wind'
import {growths,rings,pattern,shape,room,inSight,sunk,mown,shoreline,drifts,litter} from '../../web/nature/grass-tufts'

const limits={high:[700_000,8],low:[175_000,8]} as const,smooth=(a:number,b:number,x:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
// Mown grass stays under the fetlock, the longest blade of the longest bunch included.
const tallest=(mown.low+mown.more)*mown.bunch[1]*mown.long
assert.ok(tallest<.15,'a mown blade of '+tallest.toFixed(3)+' m');assert.ok(mown.low*mown.bunch[0]*.34>.01,'no mown blade vanishes')
assert.ok(shoreline>.05&&shoreline<.4)

const lens=new T.PerspectiveCamera(58,16/9,.05,1500),see=new T.Matrix4()
let highest=0,lowest=0
for(const c of trails){
 const g=growths[c.land!];assert.ok(g,c.land+' has its own grass')
 const r=relief(c)!;let wettest=0
 // A tuft of the bitten turf is lower than one beside the ride, and that lower than the rough.
 assert.ok(g.line<g.side&&g.side<g.rough,c.land+' grows taller away from the ride')
 for(const low of [false,true]){
  const list=rings(low,g),[most,calls]=limits[low?'low':'high'];assert.ok(list.length<=calls,`${c.land}: ${list.length} draw calls`)
  const sown=list.map((ring,k)=>({ring,cells:pattern(ring,5101+k),data:new Float32Array(4*room(ring)),faces:shape(ring).index!.count/3}))
  // No ring may run full: the last tufts would end at a line in the middle of the field.
  let worst=0,where=''
  for(let i=0;i<c.route.length-20;i+=60){
   const [x,v]=c.route[i],[u,w]=c.route[i+12],l=Math.hypot(u-x,w-v)||1,dx=(u-x)/l,dv=(w-v)/l
   // The follow camera: six metres behind the horse and two and a half above the ground.
   const X=x-6*dx,V=v-6*dv;lens.position.set(X,Math.max(r.height(X,V),r.height(x,v))+2.5,-V);lens.lookAt(x+8*dx,r.height(x,v)+1.2,-(v+8*dv));lens.updateMatrixWorld();lens.updateProjectionMatrix();see.multiplyMatrices(lens.projectionMatrix,lens.matrixWorldInverse)
   let n=0
   for(const {ring,cells,data,faces} of sown){
    const k=inSight(ring,cells,r,see,lens.position.x,lens.position.z,data);n+=k*faces;assert.ok(k<room(ring)*.999,`${c.land} ${ring.name} is cut off at ${k}`)
    if(i%600===0)for(let j=0;j<k;j+=7)assert.ok(Number.isFinite(data[4*j]+data[4*j+1]))
   }
   if(n>worst){worst=n;where=c.route[i].join()}
  }
  assert.ok(worst<=most,`${c.land} ${low?'performance':'cinematic'}: ${Math.round(worst/1000)} k triangles at ${where}`)
  if(low)lowest=Math.max(lowest,worst);else highest=Math.max(highest,worst)
  // Deep water: not one root.
  if(!low){
   const {ring}=sown[2];let wet=0,dry=0
   for(let i=0;i<c.route.length;i+=9){const [x,v]=c.route[i];for(const o of [-22,-11,0,11,22]){const X=x+o,Z=-v+o*.4;if(sunk(r,X,Z,ring.cell)){wet++;assert.ok(r.height(X,-Z)<r.level.reduce((m,l)=>Math.max(m,l),-99),'under water')}else if(!inWater(c,X,-Z))dry++}}
   wettest=wet;assert.ok(dry>200,c.land+' keeps its fields')
  }
 }
 void wettest
}
// Burghley's leaves. The wind blows, so the place downwind of a tree has more than the place upwind of it.
{
 const c=trails.find(t=>t.land==='autumn')!,r=relief(c)!,plan=woods(r,[],[],false);setWind('autumn');survey(r,plan.map(p=>({x:p.x,z:p.z,w:p.w,h:p.h})),landSun('autumn').normalize())
 const cover=(x:number,z:number)=>{const i=Math.min(r.cx-1,Math.max(0,Math.round((x-r.box.x)/r.box.z*r.cx-.5))),j=Math.min(r.cz-1,Math.max(0,Math.round((z-r.box.y)/r.box.w*r.cz-.5)));return r.chart[4*(j*r.cx+i)+1]/255}
 const w=breath.value,fall=(x:number,z:number)=>smooth(litter[0],litter[1],drifts.reduce((m,[far,share])=>Math.max(m,share*cover(x-w.x*far,z-w.y*far)),0))
 let under=0,un=0,open=0,on=0,lee=0,luff=0,ln=0
 for(let z=r.box.y+30;z<r.box.y+r.box.w-30;z+=7)for(let x=r.box.x+30;x<r.box.x+r.box.z-30;x+=7){
  if(r.near(x,-z)<8)continue
  const here=cover(x,z),f=fall(x,z);if(here>.5){under+=f;un++}else if(here<.02){open+=f;on++;const up=cover(x-w.x*9,z-w.y*9),down=cover(x+w.x*9,z+w.y*9);if(up>.4&&down<.05){lee+=f;ln++}if(down>.4&&up<.05)luff+=f}
 }
 under/=un;open/=on;assert.ok(under>.75,'leaves under the trees '+under);assert.ok(open<.16,'leaves in the open '+open);assert.ok(under>5*open,'most leaves lie under trees');assert.ok(ln>20&&lee>3*luff,`leaves drift with the wind: ${lee} ${luff}`)
 console.log(`leaves: ${under.toFixed(2)} under crowns, ${open.toFixed(2)} in the open`)
}
console.log(`grass: at most ${Math.round(highest/1000)} k triangles, ${Math.round(lowest/1000)} k on Performance`)
