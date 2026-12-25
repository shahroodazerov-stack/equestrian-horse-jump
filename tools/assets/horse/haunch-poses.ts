// npx tsx tools/assets/horse/haunch-poses.ts OUT.json
// How the hind legs really stand in the game: rides a round over fences, one across country and
// the four gaits, and writes for every look where hip, thigh, stifle and shin are against the
// pelvis, both legs as left ones. haunch.py finds the shape of the skin for these.
import {writeFileSync} from 'node:fs'
import * as T from 'three'
import {mare} from '../../../tests/rig-canvas'
import {ridden} from '../../shoot/scripted'
import {follow} from '../../../web/horse/life'
import {pair} from '../../../web/pair'
import {styles} from '../../../web/horse/style-table'
const names=['Pelvis','LHHip','LHUpper','LHStifle','LHLower','LHHock','LHCannon'],out:number[][][]=[],about:number[][]=[]
const model=await mare(false),flip=new T.Matrix4().makeScale(1,1,-1)
for(const [k,ask] of ([{rider:'good',seed:1,ring:0},{rider:'near',seed:2,ring:3},{rider:'good',seed:3,land:203},{rider:'paces'}] as object[]).entries()){
 let live:ReturnType<typeof ridden>;try{live=ridden(ask as never)}catch(e){console.log('no ride',ask,e);continue}
 const course=live.course,actor=pair(model,0,course.mode,true,course);actor.way.manner=styles[k%4];const sk=actor.horse.skeleton,end=(live as any).rec.ticks??(live as any).rec.length??5000
 const id=(n:string)=>sk.bones.findIndex(b=>b.name===n),step=k===2?37:11
 for(let t=60;t<Math.min(end,k===2?9000:5200);t+=step){
  live.seek(t);const s=live.s.slice();follow(actor.way,{events:live.rec.events,c:course,version:live.rec.version,steps:live.rec.steps,start:live.rec.start} as never,s)
  actor.pose(s,s[0]/120,0,live.landingAt(),false,live.prepared,live.leanAt(),live.lookAt(),live.rec.version,live.shoesAt());actor.root.position.set(0,0,0);actor.root.rotation.set(0,0,0);actor.root.updateMatrixWorld(true)
  const at=(n:string)=>new T.Matrix4().multiplyMatrices(sk.bones[id(n)].matrixWorld,sk.boneInverses[id(n)]),home=at('Pelvis').invert()
  for(const right of [false,true]){
   out.push(names.map(n=>{const m=home.clone().multiply(at(right&&n!=='Pelvis'?'R'+n.slice(1):n));if(right)m.premultiply(flip).multiply(flip);return m.transpose().elements.slice(0,12)}));about.push([k,t,+right,s[19],s[4]])
  }
 }
 console.log(k,out.length)
}
writeFileSync(process.argv[2],JSON.stringify({names,poses:out.map(p=>p.map(m=>m.map(v=>+v.toFixed(6)))),about}))
process.exit()
