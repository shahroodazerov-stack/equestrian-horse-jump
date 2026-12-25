// Breastplate, martingale, girth and boots lie on the skin of every body, none in it. In the prize-giving of
// December the strap down the breast of a chestnut stood in the picture as six dashes.
import '../rig-canvas'
import assert from 'node:assert/strict'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {buildOf,builds,shaped,type Build} from '../../web/horse/build'
import {recordOf} from '../../content/horse'
import {mare} from '../rig-canvas'

const skin=((await mare(false)).getObjectByName('Thalia') as T.SkinnedMesh).geometry
const tack=(await new GLTFLoader().loadAsync('./horse/tack.glb')).scene,parts:[string,T.BufferGeometry][]=[]
tack.traverse(o=>{const m=o as T.Mesh;if(m.isMesh)parts.push([(m.material as T.Material).name,m.geometry])})
const career=(strength:number,condition:number)=>{const r=recordOf({id:7,name:'x',look:1,sex:1,age:9});return buildOf({...r,training:{...r.training,strength},health:{condition,soundness:100,feet:100}})}
const all:[string,Readonly<Build>][]=[...builds.map((b,i)=>['mount '+i,b] as [string,Readonly<Build>]),['years of work',career(100,60)],['thin',career(20,0)]]
// Which strap, where, and how far its outer face may lie under the skin, in metres.
const where:[string,string,(x:number,y:number)=>boolean][]=[['breastplate and martingale','leather',(x,y)=>x>.50&&x<.92&&y<1.70],['their rings and buckles','metal',(x,y)=>x>.50&&x<.92&&y>.95&&y<1.70],['girth','leather',(x,y)=>x>.08&&x<.42&&y<1.05],['boots','boot',(_,y)=>y<.6]]
const size=.024,key=(x:number,y:number,z:number)=>Math.floor(x/size)*1000003+Math.floor(y/size)*1009+Math.floor(z/size)
const worst:Record<string,string>={}
for(const [name,b] of all){
 const g=shaped(skin,b),P=g.attributes.position,N=g.attributes.normal,cells=new Map<number,number[]>()
 for(let i=0;i<P.count;i++){const k=key(P.getX(i),P.getY(i),P.getZ(i)),c=cells.get(k);if(c)c.push(i);else cells.set(k,[i])}
 for(const [what,part,on] of where){
  const [,flat]=parts.find(p=>p[0]===part)!,q=shaped(flat,b,part==='leather'),p=q.attributes.position,n=q.attributes.normal;let low=1,at='',seen=0,sunk=0
  for(let i=0;i<p.count;i++){
   if(!on(flat.attributes.position.getX(i),flat.attributes.position.getY(i)))continue
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);let best=.0009,v=-1
   for(let a=-1;a<2;a++)for(let c=-1;c<2;c++)for(let e=-1;e<2;e++)for(const j of cells.get(key(x+a*size,y+c*size,z+e*size))??[]){const d=(P.getX(j)-x)**2+(P.getY(j)-y)**2+(P.getZ(j)-z)**2;if(d<best){best=d;v=j}}
   if(v<0)continue
   const nx=N.getX(v),ny=N.getY(v),nz=N.getZ(v);if(nx*n.getX(i)+ny*n.getY(i)+nz*n.getZ(i)<.7)continue
   const high=(x-P.getX(v))*nx+(y-P.getY(v))*ny+(z-P.getZ(v))*nz;seen++;if(high<-.001)sunk++;if(high<low){low=high;at=[x,y,z].map(c=>c.toFixed(2)).join(' ')}
  }
  assert.ok(seen>100,`${name}: ${what} was not found`)
  worst[what]=`${worst[what]??''} ${(1e3*low).toFixed(1)}`
  assert.ok(sunk<=seen*.002,`${name}: ${sunk} of ${seen} points of ${what} lie deeper than 1 mm in the skin, the deepest ${(-1e3*low).toFixed(1)} mm at ${at}`)
 }
}
for(const k in worst)console.log(k.padEnd(28),'least height over the skin in mm, body by body:',worst[k])
