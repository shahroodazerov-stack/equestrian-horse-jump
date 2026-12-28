// Where forty horses have gone before: the map that the ground and the blades of a ring read.
import {busy} from '../cpu'
import assert from 'node:assert/strict'
import {coursesAt,stops,visit} from '../../content/circuit'
import {lanes,treads} from '../../web/nature/treads'
import {turfAt,turfUniforms} from '../../web/nature/show-turf'
import {floorOf,sheetOf} from '../../content/small'
import * as T from 'three'

for(const site of [0,1,10]){
 const c=visit(coursesAt(site)[0],site,0,!!stops[site].sand),t=busy(),map=treads(c,7),ms=busy()-t,d=map.image.data as unknown as Uint8Array,{x:left,z:far}=sheetOf(floorOf(c)),{width:w,height:h}=map.image
 assert.equal(d.length,w*h*4);assert.deepEqual(d,treads(c,7).image.data,'Not the same twice')
 const at=(x:number,z:number,k:number)=>d[4*(Math.min(h-1,Math.max(0,Math.floor((z+far)*4)))*w+Math.min(w-1,Math.max(0,Math.floor((x+left)*4))))+k]/255
 // The line is ridden, and in the direction of the course. The rest of the ring is not.
 let on=0,right=0,n=0,all=0
 for(let i=8;i<c.route.length-8;i++){
  const [x,v]=c.route[i],[a,b]=c.route[i+1],l=Math.hypot(a-x,b-v);if(l<1e-4||c.g.some(g=>Math.hypot(x-g.p[0],v-g.p[1])<6))continue
  n++;on+=at(x,-v,0);const dx=at(x,-v,1)*2-1,dz=at(x,-v,2)*2-1;if((dx*(a-x)-dz*(b-v))/l>.3)right++
 }
 for(let k=0;k<w*h;k++)all+=d[4*k]/255
 assert.ok(on/n>.45,`the line is hardly ridden: ${on/n}`);assert.ok(right/n>.8,`leaves lie the wrong way: ${right/n}`)
 assert.ok(all/(w*h)<.25,`the whole ring is trodden: ${all/(w*h)}`)
 // They take off and land beside a fence, and nobody treads under its poles.
 for(const g of c.g)if(g.k){
  // The hardest place in a stretch of the ground, half a metre to both sides: no two take off from the same spot.
  const cut=(from:number,to:number)=>{let top=0;for(let s=from;s<=to;s+=.25)for(const t of [-.5,-.25,0,.25,.5])top=Math.max(top,at(g.p[0]+g.d[0]*s+g.d[1]*t,-g.p[1]-g.d[1]*s+g.d[0]*t,3));return top}
  assert.ok(cut(-2.6,-1.2)>.45&&cut(g.l+1.2,g.l+3.2)>.38,`fence ${g.num} has no take-off or landing`);assert.ok(cut(g.l/2,g.l/2)<.2,`fence ${g.num} is trodden under its poles`)
 }
 const sand=lanes(c,7);for(const [i,j] of [[0,0],[w,h],[180,240]])assert.ok(sand(i,j)>=0&&sand(i,j)<=1)
 assert.ok(ms<900,`${Math.round(ms)} ms`)
 console.log(stops[site].city,{line:+(on/n).toFixed(2),ring:+(all/(w*h)).toFixed(3),ms:Math.round(ms)})
}
// A lawn without such a map still has every number that its shader asks for.
assert.ok('turfTread' in turfUniforms(turfAt('athens'),new T.Vector4(),new T.Vector3(0,1,0)))
