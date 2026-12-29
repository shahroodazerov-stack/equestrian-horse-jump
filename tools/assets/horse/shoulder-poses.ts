// npx tsx tools/assets/horse/shoulder-poses.ts OUT.json
// How the forelegs really stand in the game, as haunch-poses.ts does for the hind legs: where blade, arm, elbow and
// forearm are against the breast, both legs as left ones, and which joints carry each point of the skin once
// web/jump/elbow.ts has given it its shares. shoulder.py finds the shape of the skin for these.
import {writeFileSync} from 'node:fs'
import * as T from 'three'
import {mare} from '../../../tests/rig-canvas'
import {ridden} from '../../shoot/scripted'
import {follow} from '../../../web/horse/life'
import {pair} from '../../../web/pair'
import {styles} from '../../../web/horse/style-table'
const names=['Chest','LFBlade','LFUpper','LFElbow','LFLower','LFCarpus','LFCannon','Spine','NeckRoot'],body_=new Set(['Chest','Spine','NeckRoot']),out:number[][][]=[],about:number[][]=[]
const model=await mare(false),flip=new T.Matrix4().makeScale(1,1,-1)
for(const [k,ask] of ([{rider:'good',seed:1,ring:0},{rider:'near',seed:2,ring:3},{rider:'good',seed:3,land:203},{rider:'paces'}] as object[]).entries()){
 let live:ReturnType<typeof ridden>;try{live=ridden(ask as never)}catch(e){console.log('no ride',ask,e);continue}
 const course=live.course,actor=pair(model,0,course.mode,true,course);actor.way.manner=styles[k%4];const sk=actor.horse.skeleton,end=(live as any).rec.ticks??(live as any).rec.length??5000
 const id=(n:string)=>sk.bones.findIndex(b=>b.name===n),step=k===2?37:11
 for(let t=60;t<Math.min(end,k===2?9000:5200);t+=step){
  live.seek(t);const s=live.s.slice();follow(actor.way,{events:live.rec.events,c:course,version:live.rec.version,steps:live.rec.steps,start:live.rec.start} as never,s)
  actor.pose(s,s[0]/120,0,live.landingAt(),false,live.prepared,live.leanAt(),live.lookAt(),live.rec.version,live.shoesAt());actor.root.position.set(0,0,0);actor.root.rotation.set(0,0,0);actor.root.updateMatrixWorld(true)
  const at=(n:string)=>new T.Matrix4().multiplyMatrices(sk.bones[id(n)].matrixWorld,sk.boneInverses[id(n)]),home=at('Chest').invert()
  for(const right of [false,true]){
   out.push(names.map(n=>{const m=home.clone().multiply(at(right&&!body_.has(n)?'R'+n.slice(1):n));if(right)m.premultiply(flip).multiply(flip);return m.transpose().elements.slice(0,12)}));about.push([k,t,+right,s[19],s[4]])
  }
 }
 console.log(k,out.length)
}
const shares=(g:T.BufferGeometry)=>{
 const J=g.attributes.skinIndex,W=g.attributes.skinWeight,joints:number[]=[],shares:number[]=[]
 for(let i=0;i<J.count;i++)for(let k=0;k<4;k++){joints.push(J.getComponent(i,k));shares.push(+W.getComponent(i,k).toFixed(5))}
 return {joints,shares}
}
const horse=pair(model,0,0,true).horse,light=pair(await mare(true),0,0,true).horse
writeFileSync(process.argv[2],JSON.stringify({names,bones:horse.skeleton.bones.map(b=>b.name),...shares(horse.geometry),light:shares(light.geometry),poses:out.map(p=>p.map(m=>m.map(v=>+v.toFixed(6)))),about}))
process.exit()
