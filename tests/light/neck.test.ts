// From the saddle, with the real pose of horse and rider and everything the horse feels: the
// lens never looks through his neck, not when he throws it up at a refusal either.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {mare} from '../rig-canvas'
import {act} from '../../tools/shoot/moments'
import {empty} from '../../web/sim'
import {coreFile,newest} from '../../web/riding-core'
import {cameraman,type Take} from '../../web/view/cameras'
// What the horse feels goes into the pose here, and it asks the page for the game.
;(document as any).getElementById??=()=>null
await import('../../web/horse/feature')
const {pair}=await import('../../web/pair')
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(newest(0)))),horse=await mare(true),poll=new T.Vector3(),show=process.argv[2]
for(const m of ['refuse','inside','halt','pole'] as const)for(const comfort of [false,true]){
 const {run,at}=act(wasm,m),actor=pair(horse,0,run.course.mode,true,run.course),crew=cameraman(new T.PerspectiveCamera(47,16/9,.05,2000),()=>({blur:1,shake:.6,speed:1,depth:1,side:0}))
 ;(actor as any).way.ride=run.rec;run.seek(Math.max(0,at-300));let least=9,when=0,step=0,jump=0,was:T.Vector3|undefined,before:T.Vector3|undefined
 while(run.s[0]<Math.min(run.rec.ticks,at+420)){
  run.step(empty());const s=run.s,down=run.sinceTouchdown(),turn=run.leanAt(),look=run.lookAt()
  actor.pose(s,s[0]/120,0,down,false,run.prepared,turn,look,run.rec.version,run.shoesAt(s))
  actor.root.position.set(s[1],s[33],-s[2]);actor.root.rotation.y=Math.PI/2-s[3];actor.root.updateMatrixWorld(true)
  const {pos}=crew.frame(run.course,actor,{s,dt:1/120,time:s[0]/120,cam:2,comfort,dist:6.1,fov:47,bottomInset:0,touchdown:down,hindLens:false,turn,look} as Take),lens=actor.root.worldToLocal(pos.clone())
  const apart=lens.distanceTo(poll.set(1.08,1.969,0).applyMatrix4(actor.head.matrix));if(apart<least){least=apart;when=s[0]-at}
  if(was&&before&&s[0]>at-290){const j=lens.clone().sub(was).sub(was.clone().sub(before)).length();if(j>step){step=j;jump=s[0]-at}};before=was;was=lens
  if(show===m&&!comfort&&(s[0]-at)%8===0)console.log(String(s[0]-at).padStart(4),'lens',lens.toArray().map(v=>v.toFixed(2)).join(' '),'poll',poll.toArray().map(v=>v.toFixed(2)).join(' '),'apart',apart.toFixed(2))
 }
 console.log(m.padEnd(7),comfort?'reduced motion':'              ','the poll comes to',least.toFixed(2),'m at',when,'largest change of a step',(1000*step).toFixed(1),'mm at',jump)
 assert(least>.37,m+': the lens keeps clear of the neck');assert(step<.012,m+': and without a jerk') // the head of the horse itself jumps by 45 mm in one tick there
}
console.log('neck: ok')
