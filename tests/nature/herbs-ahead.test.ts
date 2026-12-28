// The last form of the herbs is written down for a metre and a half around the lens, and the shader leaves out what has a finer
// form, shrinks what stands at the end and thins out what is far (web/flora.ts). What it makes of the lists is worked out here as
// the shader does it: the same plants in the same size as when all of them are written down for every place of the lens.
import {backlot} from '../rig-canvas'
import assert from 'node:assert/strict'
import * as T from 'three'
import {trails} from '../../content/country'
import {loadWilds} from '../../web/flora'
import {ground,herbsAtOnce} from '../../web/wild'
import {relief} from '../../web/wild-relief'
import type {Ring} from '../../web/flora'
await backlot();await loadWilds()
let rows=0,sent=0,once=0,odd=0,least=1
for(const c of trails.filter((c,i)=>trails.findIndex(q=>q.land===c.land)===i))for(const low of [false,true]){
 const r=relief(c)!,make=()=>{const sc=new T.Scene(),plants=ground(sc,r,()=>.3,[],low);return plants&&{all:sc.children as T.InstancedMesh[],plants}},a=make(),b=make();if(!a||!b)continue
 const s=new Float32Array(128),lens=new T.PerspectiveCamera(46,16/9,.04,1800),versions=(m:T.InstancedMesh)=>m.instanceMatrix.version
 const drawn=(all:T.InstancedMesh[])=>{
  const out=new Map<string,number>()
  for(const m of all){
   const [p,q,e]=m.userData.ring as Ring,M=m.instanceMatrix.array,S=m.geometry.attributes.season.array
   for(let i=0;i<m.count;i++){
    const o=16*i,x=M[o+12],y=M[o+13],z=M[o+14];let k=1
    if(S[3*i]<0){
     const d=(x-p.x)**2+(y-p.y)**2+(z-p.z)**2,r2=(x-q.x)**2+(z-q.y)**2,g=Math.max(0,Math.min(1,(q.w-r2)/(q.w-q.z))),thin=d>e.x;k=g*g*(3-2*g)*(thin?e.y:1);if(d<p.w||k<.03||thin&&S[3*i+1]<0)continue
    }
    out.set(`${m.name} ${x.toFixed(3)} ${z.toFixed(3)} ${Math.abs(S[3*i+2]).toFixed(4)}`,k*Math.hypot(M[o],M[o+1],M[o+2]))
   }
  }
  return out
 }
 // A canter: the lens has moved a quarter of a metre and a little more whenever it is asked again.
 for(let k=0,j=20,t=0;k<900&&j+1<c.route.length;k++){
  const p=c.route[j],q=c.route[j+1],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,x=p[0]+(q[0]-p[0])*t/l,v=p[1]+(q[1]-p[1])*t/l;t+=.27;while(t>=l&&j+1<c.route.length){t-=l;j++;break}
  lens.fov=k%200>180?14:46;lens.updateProjectionMatrix();s[1]=x;s[2]=v;lens.position.set(x-3,r.height(x,v)+2.4,-v)
  const was=[a,b].map(o=>o.all.map(versions))
  herbsAtOnce.on=false;a.plants.update(s);a.plants.select(lens);herbsAtOnce.on=true;b.plants.update(s);b.plants.select(lens)
  ;[a,b].forEach((o,i)=>o.all.forEach((m,j)=>{if(versions(m)!==was[i][j]){if(i)once+=m.count;else sent+=m.count}}))
  if(k%23)continue
  const A=drawn(a.all),B=drawn(b.all);rows+=B.size
  for(const [w,n] of B){const got=A.get(w);if(got===undefined||Math.abs(got-n)>1e-4)odd++}
  for(const w of A.keys())if(!B.has(w))odd++
 }
}
herbsAtOnce.on=false;least=sent/once
console.log(`${rows} herbs compared, ${odd} stand on the edge of a form and took the other one. ${(100*least).toFixed(0)} % of the rows go to the card`)
assert.ok(rows>1e5&&odd<rows*1e-4);assert.ok(least<.42)
