// The list of the grass in view holds for some pictures. Whatever a lens sees in between is in it: a ride through every
// landscape, with the camera swaying and turning, against a list written for each picture.
import {backlot} from '../rig-canvas'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {trails} from '../../content/country'
import {Engine} from '../../web/engine/engine'
import {grassRoots} from '../../web/engine/stage'
import {Ahead,endsOf,growths,inSight,pattern,rings,room} from '../../web/nature/grass-tufts'
import {relief,step} from '../../web/wild-relief'
await backlot()
const e=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))),see=new T.Matrix4(),lens=new T.PerspectiveCamera(58,16/9,.05,1500),p=lens.position,view=new T.Frustum(),at=new T.Vector3()
const smooth=(a:number,b:number,x:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
const told=new Map<string,{writes:number,pictures:number,more:number,exact:number}>();let checked=0
for(const [w,c] of trails.filter((c,i)=>trails.findIndex(q=>q.land===c.land)===i).entries()){
 const r=relief(c)!,script=w===0
 for(const [k,ring] of rings(false,growths[c.land!]).entries()){
  const cells=pattern(ring,5101+k),most=room(ring),quick=grassRoots(e,cells,endsOf(ring,cells),r,step,most),now=new Float32Array(4*most),held=now.slice(),ahead=new Ahead(ring);let n=0,has=new Set<number>()
  const t=told.get(ring.name)??{writes:0,pictures:0,more:0,exact:0};told.set(ring.name,t)
  const key=(d:Float32Array,o:number)=>Math.round(d[o]*50)*1e6+Math.round(d[o+1]*50)
  for(let i=0;i<150;i++){
   const s=(w*170+300+i*.16)%(c.route.length-30),j=Math.floor(s),f=s-j,[x0,v0]=c.route[j],[x1,v1]=c.route[j+1],[u,q]=c.route[j+12],x=x0+(x1-x0)*f,v=v0+(v1-v0)*f,l=Math.hypot(u-x,q-v)||1,dx=(u-x)/l,dv=(q-v)/l
   const X=x-6*dx,V=v-6*dv;p.set(X,r.height(X,V)+2.4+.1*Math.sin(i*.4),-V);lens.fov=58+3*Math.sin(i*.05);lens.updateProjectionMatrix();lens.lookAt(x+8*dx,r.height(x,v)+1.2,-(v+8*dv));lens.rotateY(.3*Math.sin(i*.07));lens.updateMatrixWorld()
   if(!ahead.holds(lens)){n=ahead.write(lens,cells,r,held,script&&k<2?undefined:quick);has=new Set();for(let o=0;o<4*n;o+=4)for(const a of [0,1e6,-1e6])for(const b of [0,1,-1])has.add(key(held,o)+a+b);t.writes++;assert.ok(n<most)}
   t.pictures++;t.more+=n
   if(i%7)continue
   see.multiplyMatrices(lens.projectionMatrix,lens.matrixWorldInverse);const m=inSight(ring,cells,r,see,p.x,p.z,now,quick);t.exact+=m*7
   view.setFromProjectionMatrix(see)
   for(let o=0;o<4*m;o+=4){
    // Only what the shader lets grow, and stands in the picture up to a hand's breadth beside it.
    const X=now[o],Z=now[o+1],d=Math.hypot(X-p.x,p.y-p.y,Z-p.z),keep=Math.min(1,(ring.full/Math.max(d,.1))**1.35)*(1-smooth(ring.reach*.7,ring.reach,d));if(keep*1.18<=now[o+2])continue
    at.set(X,r.height(X,-Z),Z);if(view.planes.some(s=>s.distanceToPoint(at)<-.4))continue
    checked++;assert.ok(has.has(key(now,o)),`${c.land}, ${ring.name}: a tuft ${d.toFixed(1)} m away is missing in picture ${i}`)
   }
  }
  quick.free()
 }
}
for(const [name,t] of told){console.log(`${name}: written in ${(100*t.writes/t.pictures).toFixed(0)} of 100 pictures, ${(100*t.more/t.exact-100).toFixed(0)} % more roots, ${Math.round(t.more/t.pictures)}`);assert.ok(t.writes<t.pictures*.5)}
console.log(`${checked} tufts in view, all there`)
// Two lenses in turns, the camera and the relay screen: each gets its own list, exactly as wide as it needs.
{
 const c=trails[0],r=relief(c)!,ring=rings(false,growths[c.land!])[1],cells=pattern(ring,5),data=new Float32Array(4*room(ring)),same=data.slice(),ahead=new Ahead(ring),other=lens.clone();other.position.x+=40;other.updateMatrixWorld()
 for(let i=0;i<4;i++){const l=i%2?other:lens;assert.ok(!ahead.holds(l));const n=ahead.write(l,cells,r,data);see.multiplyMatrices(l.projectionMatrix,l.matrixWorldInverse);assert.equal(n,inSight(ring,cells,r,see,l.position.x,l.position.z,same));assert.deepEqual(data.subarray(0,4*n),same.subarray(0,4*n))}
}
