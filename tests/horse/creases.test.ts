// Skin folds where a joint closes. A horse that stands has none, one that works shows all
// of them, and the pictures of one tick are the same whatever was drawn before.
import assert from 'node:assert/strict'
import * as T from 'three'
import {at,count,creases,fold,folds,joints,smoothSkin,web} from '../../web/horse/creases'
import {follow} from '../../web/horse/life'
import {mare} from '../rig-canvas'
import {ridden} from '../../tools/shoot/scripted'
const {pair}=await import('../../web/pair')

const horse=await mare(false),skin=(horse.getObjectByName('Thalia') as T.SkinnedMesh)
const p=skin.geometry.attributes.position
for(const [j,x,y] of folds){let near=9;for(let i=0;i<p.count;i++)near=Math.min(near,Math.hypot(p.getX(i)-x,p.getY(i)-y));assert(near<.012,`the folds of the ${j} at ${x},${y} lie beside the horse`)}
// At rest, and on a skeleton without any of the joints.
assert(fold(skin.skeleton,smoothSkin()).every(v=>v===0));assert(fold(new T.Skeleton([]),smoothSkin()).every(v=>v===0))
// GLSL knows no number without a point.
for(const code of [creases,web])assert(!/[(,*]-?\d+[,)*]/.test(code.replace(/\[\d+\]/g,'')),'a whole number in the shader')

const w=smoothSkin(),most=smoothSkin();let quick=0,where=''
for(const [rider,last,step] of [['paces',3400,1],['good',4300,1]] as const){
 const run=ridden({rider,seed:1,ring:0,most:last+100,version:rider==='paces'?24:undefined}),actor=pair(await mare(true),0,0,true,run.course);let k:T.Skeleton|undefined
 actor.root.traverse(o=>{if(o.name==='Thalia'&&(o as T.SkinnedMesh).isSkinnedMesh)k=(o as T.SkinnedMesh).skeleton})
 const look=(tick:number)=>{run.seek(tick);follow(actor.way,{events:run.rec.events,c:run.course,version:22},run.s);actor.pose(run.s,run.s[0]/120,0,run.landingAt(),false,run.prepared,run.leanAt(),run.lookAt(),22,run.shoesAt());actor.root.updateMatrixWorld(true);return fold(k!,w)}
 let before:Float32Array|undefined
 for(let t=1;t<last;t+=step){look(t).forEach((v,i)=>{assert(v>=0&&v<=1);most[i]=Math.max(most[i],v);if(before&&Math.abs(v-before[i])>quick){quick=Math.abs(v-before[i]);where=`${joints[i>>1]} ${i%2?'right':'left'} at ${t} of ${rider}`}});before=w.slice()}
 if(rider==='paces'){
  // Halted, legs square: the skin of all four is smooth. On version 24 he stops square at this tick;
  // on 25 the same lesson stops him half a stride later, one foreleg behind the other.
  look(2243);for(const j of ['elbow','flank','web','hock','knee'] as const)for(const r of [false,true])assert(w[at(j,r)]<.12,`${j} folds while he stands: ${w[at(j,r)].toFixed(2)}`)
  // On a right circle only the right side of the neck is short.
  look(1150);assert(w[at('bend',true)]>.3&&w[at('bend',false)]===0)
  look(1700);assert(w[at('bend',false)]>.3&&w[at('bend',true)]===0)
 }
}
for(let i=0;i<count;i++)assert(most[i]>.5,`${joints[i>>1]} ${i%2?'right':'left'} never folds`)
if(process.env.SAY)console.log(quick,where)
console.log('creases ok')
