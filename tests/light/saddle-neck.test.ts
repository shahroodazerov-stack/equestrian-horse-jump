// From the saddle the neck opens towards the rider and is a wall in the middle of the picture, as in films from a helmet: 20 to 27 % of its
// width at the hands and 13 to 17 % behind the ears. Since 25 December the body has that neck itself, and nothing is drawn together
// for this picture any more (`slim` in web/saddle-view.ts is 1). Should it ever be less, only the width may change.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {mare} from '../rig-canvas'
import {act} from '../../tools/shoot/moments'
import {empty} from '../../web/sim'
import {coreFile,newest} from '../../web/riding-core'
import {draws} from '../../web/saddle-view'
import {cameraman,type Take} from '../../web/view/cameras'
;(document as any).getElementById??=()=>null
await import('../../web/horse/feature')
const {pair}=await import('../../web/pair')
const {run,at}=act(new WebAssembly.Module(readFileSync('public/'+coreFile(newest(0)))),'halt'),actor=pair(await mare(true),0,run.course.mode,true,run.course),eye=new T.PerspectiveCamera(47,16/9,.05,2000),crew=cameraman(eye,()=>({blur:1,shake:.6,speed:1,depth:1,side:0}))
actor.root.userData.eyes=true;(actor as any).way.ride=run.rec;run.seek(Math.max(0,at-200))
const rest=actor.horse.geometry.attributes.position,L=Math.hypot(.505,.509),v=new T.Vector3()
// Shares of the way from the root of the neck to the poll.
const bins={before:0,low:.2,middle:.5,high:.8,ears:.9},where=Object.fromEntries(Object.entries(bins).map(([k,t])=>{const list:number[]=[];for(let i=0;i<rest.count;i++){const x=rest.getX(i),y=rest.getY(i);if(y>.95&&Math.abs(((x-.575)*.505+(y-1.46)*.509)/L/L-t)<.03)list.push(i)}return [k,list]}))
let last:any;while(run.s[0]<at-60){run.step(empty());const s=run.s,down=run.sinceTouchdown(),turn=run.leanAt(),look=run.lookAt()
 actor.pose(s,s[0]/120,0,down,false,run.prepared,turn,look,run.rec.version,run.shoesAt(s));actor.root.position.set(s[1],s[33],-s[2]);actor.root.rotation.y=Math.PI/2-s[3];actor.root.updateMatrixWorld(true)
 last=crew.frame(run.course,actor,{s,dt:1/120,time:s[0]/120,cam:2,comfort:false,dist:6.1,fov:47,bottomInset:0,touchdown:down,hindLens:false,turn,look} as Take)}
eye.position.copy(last.pos);eye.lookAt(last.target);eye.fov=last.fov;eye.updateProjectionMatrix();eye.updateMatrixWorld()
// In pixels of a picture of 720 lines.
const widths=()=>{actor.root.updateMatrixWorld(true);actor.horse.skeleton.update();return Object.fromEntries(Object.entries(where).map(([k,l])=>{let a=9,b=-9;for(const i of l){const x=actor.horse.getVertexPosition(i,v).applyMatrix4(actor.horse.matrixWorld).project(eye).x;a=Math.min(a,x);b=Math.max(b,x)}return [k,640*(b-a)]}))}
const plain=widths(),bit=actor.head.matrix.clone();draws(actor.horse.skeleton,actor.head);const now=widths()
for(const [n,w] of [['the body',plain],['from the saddle',now]] as const)console.log(n.padEnd(16),Object.entries(w).map(([k,x])=>k+' '+x.toFixed(0)).join('  '))
assert(now.before>1.6*now.high,'it opens towards him');assert(now.low>.18*1280&&now.high>.125*1280&&now.high<.18*1280,'as wide as in a film from a helmet');assert(now.ears<=now.high+8&&now.middle<=now.low+3&&now.low<now.before,'and wider all the way down')
assert(Math.abs(now.before-plain.before)<2,'the root of the neck and the blades stay')
// Only the width: nothing goes up, down or forward, and the next pose begins from the body again.
const a=bit.elements,b=actor.head.matrix.elements;assert([0,1,2,4,5,6,12,13,14].every(i=>a[i]===b[i]))
const s=run.s;actor.pose(s,s[0]/120,0,run.sinceTouchdown(),false,run.prepared,run.leanAt(),run.lookAt(),run.rec.version,run.shoesAt(s));const again=widths();for(const k in plain)assert(Math.abs(again[k]-plain[k])<.5,'from outside he is as he was: '+k)
console.log('neck from the saddle: ok')
