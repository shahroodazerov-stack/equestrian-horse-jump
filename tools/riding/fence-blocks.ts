// What of a cross-country fence stops a leg, taken from what is drawn: content/fence-blocks.json. Run it again when a fence is built
// in another way:
//   bash engine/build.sh native; node_modules/.bin/tsx tools/riding/fence-blocks.ts
// For each course one row for each fence, five whole numbers for each block, in centimetres in the space of the fence: the middle
// (x to the right of him who comes, z towards him), half its breadth and depth, and how high it stands over the ground at the fence.
// Green is not in it, for it gives way.
import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import * as T from 'three'
import {trails} from '../../content/country'
import {groundAt,type Course,type Gate} from '../../content/courses'
import {countryJump,skins} from '../../web/country-fence'
import {nameOf} from '../../web/nature/fence-names'
const word=(...n:number[])=>Buffer.from(Int32Array.of(...n).buffer),real=(n:readonly number[])=>Buffer.from(Float32Array.from(n).buffer)
// The triangles of a fence as it is built near by, in its own space.
export function drawn(c:Course,g:Gate,skin=skins()){
 const node=new T.Group(),p=new T.Vector3(),at:number[]=[],y0=groundAt(c,...g.p);node.position.y=y0;countryJump(node,g,false,skin,c);node.updateMatrixWorld(true)
 node.traverse(o=>{
  if(!(o instanceof T.Mesh)||o.name.startsWith('Jump flags')||o.name.startsWith('Ditch'))return
  for(let u:T.Object3D=o;u.parent;u=u.parent)if(u.parent instanceof T.LOD&&u.parent.levels[1].object===u)return
  const q=o.geometry.getAttribute('position'),index=o.geometry.index
  for(let i=0,n=index?.count??q.count;i<n;i++){p.fromBufferAttribute(q,index?index.getX(i):i).applyMatrix4(o.matrixWorld);at.push(p.x,p.y-y0,p.z)}
 })
 return at
}
if(process.argv[1]?.endsWith('fence-blocks.ts')){
 const out:Record<string,number[][]>={},say:string[]=[]
 for(const c of trails){
  const skin=skins(),list=c.g.map(g=>g.k>=3&&g.k!==6&&g.k!==7?drawn(c,g,skin):[])
  const told=execFileSync('engine/out/native/eq_physics_blocks',{input:Buffer.concat(list.flatMap((t,i)=>{const g=c.g[i];return [word(t.length/9),real([-g.w/2-.5,-g.l-.8,g.w/2+.5,.8]),real(t)]})),maxBuffer:1<<26})
  let at=0;out[c.land!]=list.map((t,i)=>{
   const n=told.readInt32LE(at);at+=4;const row=Array.from({length:5*n},(_,k)=>Math.round(100*told.readFloatLE(at+4*k)));at+=20*n;const wrong=told.readFloatLE(at);at+=4
   if(t.length)say.push(`${(100*wrong).toFixed(1).padStart(5)} % ${String(n).padStart(2)} blocks  ${c.land} ${c.g[i].num}${c.g[i].alt?' outside':''} ${nameOf(c,c.g[i])??''}`);return row
  })
 }
 writeFileSync('content/fence-blocks.json',JSON.stringify(out)+'\n');console.log(say.sort().reverse().slice(0,25).join('\n'));console.log(say.length,'fences,',JSON.stringify(out).length,'bytes')
}
