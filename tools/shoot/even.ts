// How even horse and rider move in what the player sees: at 240 pictures a second, half way between two steps of the ride as well.
// Places of the skin and of the rider, and how far each is from a smooth line through the pictures round it, 20 ms to either side.
//   npx tsx tools/shoot/even.ts '{"rider":"good","seed":3,"from":300,"to":2300}'
import {Vector3,type SkinnedMesh} from 'three'
import {mare} from '../../tests/rig-canvas'
import {rested,haunch,hinds} from '../../web/horse/haunch'
import {follow} from '../../web/horse/life'
import {PoseBuffer} from '../../web/pose'
import {ridden} from './scripted'
import type {Run} from '../../web/run'
import {readFileSync,writeFileSync} from 'node:fs'
import {Engine,setEngine} from '../../web/engine/engine'
if(!process.env.NOENGINE)setEngine(new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))))
const {pair}=await import('../../web/pair')
export type Shown={when:number[],names:string[],rows:Float32Array[],what:string[]}
// Every picture from one tick to another, per to a tick, places in the world in metres.
export async function pictures(run:Run,from:number,to:number,per=2):Promise<Shown>{
 const actor=pair(await mare(true),0,run.course.mode,true,run.course),skin=actor.horse as SkinnedMesh,P=skin.geometry.attributes.position,now=hinds(),buffer=new PoseBuffer()
 // Places far from one another, so that every part of him has some.
 const at:number[]=[],v=new Vector3(),w=new Vector3();{const d=new Float32Array(P.count).fill(9);let k=0;for(let n=0;n<90;n++){at.push(k);v.fromBufferAttribute(P,k);let most=-1,next=0;for(let i=0;i<P.count;i++){d[i]=Math.min(d[i],v.distanceTo(w.fromBufferAttribute(P,i)));if(d[i]>most){most=d[i];next=i}}k=next}}
 const part=(i:number)=>{const x=P.getX(i),y=P.getY(i),z=P.getZ(i),s=z<-.02?' L':z>.02?' R':'';return (x>1.05?'head':x>.45&&y>1.5?'neck':y<.13?(x>0?'fore hoof':'hind hoof'):y<.5?(x>0?'fore cannon':'hind cannon'):y<.95?(x>.3?'fore arm':x<-.3?'gaskin':'belly'):x>.45?'breast':x<-.4?'croup':'trunk')+s}
 // Two loose points of the model hang on his poll and lie at the middle of the ground when he stands: they show how the head turns, five times as large.
 const names=at.map(i=>Math.abs(P.getZ(i))<.001&&P.getY(i)<.2?'lever on the head':part(i)),rider:[string,Vector3][]=[['r torso',actor.torso.position],['r face',actor.face.position],...actor.limbs.flatMap((l,i)=>(['arm','sleeve','thigh','shin','shoe'] as const).map(k=>['r '+k+(i?' R':' L'),l[k].position] as [string,Vector3])),...actor.limbs.map((l,i)=>['r wrist'+(i?' R':' L'),l.wrist] as [string,Vector3])]
 names.push(...rider.map(r=>r[0]));const N=names.length,rows:Float32Array[]=[],when:number[]=[],what:string[]=[]
 run.seek(from-1);buffer.previous.set(run.s)
 for(let t=from;t<=to;t++){
  run.seek(t);const s=run.s
  for(let k=0;k<per;k++){
   const pose=buffer.sample(s,k/per,run.rec.version),lean=run.leanAt(pose)
   follow(actor.way,{events:run.rec.events,c:run.course,version:run.rec.version,steps:run.rec.steps,start:run.rec.start},pose,pose[0]/120,lean)
   actor.pose(pose,pose[0]/120,0,run.sinceTouchdown(pose),false,run.prepared,lean,run.lookAt(pose),run.rec.version,run.shoesAt(pose))
   actor.root.updateMatrixWorld(true);haunch(skin.skeleton,skin.geometry,now)
   const r=new Float32Array(3*N);at.forEach((i,j)=>skin.applyBoneTransform(i,rested(skin.geometry,now,i,v)).applyMatrix4(skin.matrixWorld).toArray(r,3*j));rider.forEach(([,p],j)=>v.copy(p).applyMatrix4(actor.root.matrixWorld).toArray(r,3*(at.length+j)))
   rows.push(r);when.push(t-1+k/per);what.push(`gait ${s[6]} v ${s[4].toFixed(1)} arc ${s[19].toFixed(2)} ph ${s[7].toFixed(2)}`)
  }
  buffer.previous.set(s)
 }
 return {when,names,rows,what}
}
// How far each picture is from a smooth line through the four before and after it, in millimetres, for each place.
const C=[-21,14,39,54,59,54,39,14,-21].map(c=>c/231)
export function uneven({names,rows}:Shown){
 const off:Float32Array[]=[],N=names.length
 for(let i=4;i<rows.length-4;i++){const o=new Float32Array(N);for(let j=0;j<N;j++){let e=0;for(let k=0;k<3;k++){let m=0;for(let h=-4;h<=4;h++)m+=C[h+4]*rows[i+h][3*j+k];e+=(rows[i][3*j+k]-m)**2}o[j]=1000*Math.sqrt(e)}off.push(o)}
 return off
}
if(process.argv[1]?.endsWith('even.ts'))await main(JSON.parse(process.argv[2]??'{}'))
async function main(q:Record<string,any>){
 const run=ridden({rider:'good',...q}),from=q.from??300,to=Math.min(q.to??2300,run.rec.ticks-2),shown=await pictures(run,from,to,q.per??2),{when,names,rows,what}=shown,off=uneven(shown)
 const by=new Map<string,number[]>();names.forEach((n,j)=>{const l=by.get(n)??[];for(const o of off)l.push(o[j]);by.set(n,l)})
 console.log(`riding ${run.rec.version}, ${rows.length} pictures`);console.log('place'.padEnd(16),'usual   1 in 100   worst mm')
 for(const [n,l] of [...by].sort()){l.sort((a,b)=>a-b);console.log(n.padEnd(16),l[l.length>>1].toFixed(2).padStart(6),l[Math.floor(l.length*.99)].toFixed(2).padStart(8),l.at(-1)!.toFixed(2).padStart(9))}
 const taken=new Uint8Array(off.length),list:[number,number][]=off.map((o,i)=>[i,Math.max(...o)]);console.log('worst moments');for(let n=0;n<(q.list??25);n++){let b=-1,m=0;for(const [i,x] of list)if(!taken[i]&&x>m){m=x;b=i}if(b<0)break;for(let i=Math.max(0,b-12);i<Math.min(off.length,b+13);i++)taken[i]=1;const o=off[b],top=[...o.keys()].sort((a,c)=>o[c]-o[a]).slice(0,5);console.log(when[b+4].toFixed(1).padStart(7),m.toFixed(1).padStart(6),what[b+4],'|',top.map(j=>names[j]+' '+o[j].toFixed(1)).join(', '))}
 if(q.save)writeFileSync(q.save,JSON.stringify({when,names,rows:rows.map(r=>[...r].map(x=>+x.toFixed(5)))}))
}
