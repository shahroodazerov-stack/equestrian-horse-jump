// A jump, seen by the camera behind the horse, with the real pose of the pair: how high he
// stands in the picture from the last stride to a second after the landing, where he is
// against the horizon, and what the lens passes. With a place, a height and a name of a fence
// it prints that jump: npx tsx tests/light/jump.test.ts 5 160 3 6
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {mare} from '../rig-canvas'
import {coursesAt,visit,stops} from '../../content/circuit'
import {raised} from '../../content/classes'
import {packAssists} from '../../content/ride-events'
import {neutral} from '../../content/horse'
import {empty} from '../../web/sim'
import {Run} from '../../web/run'
import {coreFile,newest} from '../../web/riding-core'
import {setWorld} from '../../web/physics/module'
import {Rider,skills} from '../../tools/riding/players'
import {cameraman,type Take} from '../../web/view/cameras'
;(document as any).getElementById??=()=>null
await import('../../web/horse/feature')
const {pair}=await import('../../web/pair')
// The lens was set to these rounds as they are ridden on riding 32.
const riding=Math.min(32,newest(0)),wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(riding))),horse=await mare(true)
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')))
// Points on the skin and the clothes of the pair, a few hundred of each piece.
function skin(root:T.Object3D){
 const list:{o:T.Mesh,at:number[]}[]=[]
 root.traverse(o=>{if(o instanceof T.Mesh&&o.visible&&/Thalia|^Rider/i.test(o.name)){const n=o.geometry.attributes.position.count,by=Math.max(1,Math.floor(n/400));list.push({o,at:Array.from({length:Math.ceil(n/by)},(_,i)=>i*by).filter(i=>i<n)})}})
 return list
}
export type Row={t:number,j:number,horse:number,ahead:number,up:number,back:number,h:number,size:number,top:number,foot:number,left:number,near:number,sky:number,pitch:number,fov:number,pos:T.Vector3,who:string}
export function film(site:number,track:number,tall:number,seed=7,every=6,comfort=false,shake=.6){
 const c=visit(tall?raised(coursesAt(site)[track],tall):coursesAt(site)[track],site,0,stops[site].sand,false,false),skill=skills.near,version=riding
 const run=new Run(wasm,c,0,packAssists(skill.help),0,3,undefined,{version,mount:{...neutral,power:90,scope:90,care:85}}),man=new Rider(c,skill,seed)
 const actor=pair(horse,0,0,true,c),eye=new T.PerspectiveCamera(47,16/9,.05,2000),crew=cameraman(eye,()=>({blur:1,shake,speed:1,depth:1,side:0})),p=new T.Vector3(),q=new T.Vector3(),rows:Row[]=[]
 ;(actor as any).way.ride=run.rec;const points=skin(actor.root)
 let air=-1,off=-1e9,down=-1e9
 const offs:number[]=[],lands:number[]=[],which:number[]=[]
 while(!run.finished&&run.s[0]<120*c.limit*1.8){
  run.step(man.ride(run.s));const s=run.s
  if(s[19]>=0&&air<0){offs.push(s[0]);which.push(s[24])}if(s[19]<0&&air>=0)lands.push(s[0]);air=s[19]
  const touchdown=run.sinceTouchdown(),turn=run.leanAt(),look=run.lookAt()
  const {pos,target,fov,lens}=crew.frame(c,actor,{s,dt:1/120,time:s[0]/120,cam:0,comfort,dist:6.1,fov:47,bottomInset:0,touchdown,hindLens:false,turn,look,rails:run.rails} as Take)
  if(s[0]%every)continue
  actor.pose(s,s[0]/120,0,touchdown,false,run.prepared,turn,look,run.rec.version,run.shoesAt(s))
  actor.root.position.set(s[1],s[33],-s[2]);actor.root.rotation.y=Math.PI/2-s[3];actor.root.updateMatrixWorld(true)
  const e=eye.clone();e.position.copy(pos);e.lookAt(target);e.rotateZ(lens.roll);e.fov=fov;e.updateProjectionMatrix();e.updateMatrixWorld()
  let top=9,foot=-9,left=9,right=-9,who=''
  for(const {o,at} of points)for(const i of at){o.getVertexPosition(i,p).applyMatrix4(o.matrixWorld).project(e);if(p.y>1.5||p.z>1)continue;if(.5-.5*p.y<top)who=o.name;top=Math.min(top,.5-.5*p.y);foot=Math.max(foot,.5-.5*p.y);left=Math.min(left,.5+.5*p.x);right=Math.max(right,.5+.5*p.x)}
  // How large a metre of him is in the picture, whatever he does with his legs and his back.
  const middle=p.set(s[1],s[33]+s[17]+1.25,-s[2]).applyMatrix4(e.matrixWorldInverse),near=1/(-2*middle.z*Math.tan(fov*Math.PI/360))
  const d=Math.sin(s[3]),k=Math.cos(s[3]);p.set(pos.x+900*d,pos.y,pos.z-900*k).project(e)
  rows.push({t:s[0],j:s[24],horse:0,ahead:0,up:pos.y-s[33],back:Math.hypot(pos.x-s[1],pos.z+s[2]),h:s[17],size:foot-top,top,foot,left:(left+right)/2,near,sky:.5-.5*p.y,pitch:Math.atan2(pos.y-target.y,Math.hypot(target.x-pos.x,target.z-pos.z))*57.3,fov,pos:pos.clone(),who})
 }
 // Metres past the front rail, for the horse and for the lens.
 const past=(i:number,x:number,v:number)=>{const g=c.g[i];return (x-g.p[0])*g.d[0]+(v-g.p[1])*g.d[1]}
 return {c,run,rows,offs,lands,which,past,points}
}
const [,,site,tall,track='1',seed='7',fence='']=process.argv
if(site){
 const f=film(+site,+track,+tall,+seed)
 console.log(f.points.map(p=>p.o.name+' '+p.at.length).join(', '))
 console.log(f.run.rec.events.filter(e=>[5,6,7].includes(e.type)).map(e=>e.type+'@'+e.tick+' f'+e.index).join(', '),'finished',f.run.finished,f.run.score)
 f.which.forEach((g,n)=>{
  const q=f.c.g[g],off=f.offs[n],land=f.lands[n];if(!q||!land)return
  const mean=(a:Row[])=>a.reduce((x,y)=>x+y.size,0)/a.length,last=mean(f.rows.filter(r=>r.t<=off&&r.t>off-54))
  const at=(t:number)=>f.rows.reduce((a,r)=>Math.abs(r.t-t)<Math.abs(a.t-t)?r:a),air=f.rows.filter(r=>r.t>=off&&r.t<=land),apex=air.reduce((a,r)=>r.h>a.h?r:a),after=f.rows.filter(r=>r.t>=off&&r.t<=land+120),least=after.reduce((a,r)=>r.size<a.size?r:a)
  const over=f.rows.filter(r=>r.t>off).find(r=>f.past(g,r.pos.x,-r.pos.z)>=0)!,most=after.reduce((a,r)=>r.up>a.up?r:a)
  const pc=(x:number)=>(100*x).toFixed(0)
  console.log(String(g).padStart(2),(q.num+'.'+q.part).padEnd(5),q.k===2?'water':q.l?'oxer '+q.l.toFixed(2):'upright',q.h.toFixed(2),'| h',apex.h.toFixed(2),'| size last',pc(last),'off',pc(at(off).size/last),'top',pc(apex.size/last),'land',pc(at(land).size/last),'+1s',pc(at(land+120).size/last),'least',pc(least.size/last),'at',((least.t-land)/120).toFixed(2),'| helmet',pc(apex.top),'least',pc(Math.min(...after.map(r=>r.top))),'horizon',pc(apex.sky),'| lens before',at(off-54).up.toFixed(2),'off',at(off).up.toFixed(2),'top',apex.up.toFixed(2),'most',most.up.toFixed(2),'at',((most.t-land)/120).toFixed(2),'over the rail',(over.up-q.h).toFixed(2),'at',((over.t-land)/120).toFixed(2),'back',at(off-54).back.toFixed(2),apex.back.toFixed(2),Math.max(...after.map(r=>r.back)).toFixed(2))
  if(fence&&+fence===g)for(const r of f.rows.filter(r=>r.t>off-90&&r.t<land+190&&r.t%12===0))console.log('   ',String(r.t-off).padStart(4),r.t>off&&r.t<land?'air':'   ','lens past',f.past(g,r.pos.x,-r.pos.z).toFixed(2).padStart(6),'up',r.up.toFixed(2),'back',r.back.toFixed(2),'h',r.h.toFixed(2),'size',pc(r.size),'top',pc(r.top),'foot',pc(r.foot),'mid',pc(r.left),'sky',pc(r.sky),'pitch',r.pitch.toFixed(1),'fov',r.fov.toFixed(1),r.who)
 })
 process.exit()
}
// In Paris at 1.60 m, in Aachen at 1.30, in Doha at 1.10 and 1.60: uprights, oxers, a double
// and a treble, an open water. The game has no triple bar.
let fences=0
for(const [site,tall,track] of ([[5,160,0],[1,130,0],[7,110,0],[7,160,0]] as const).filter((_,i)=>!process.env.ONLY||+process.env.ONLY===i)){
 const f=film(site,track,tall),name=stops[site].city+' '+tall/100,worst={off:9,top:9,land:9,later:9,least:9,fold:9,near:9,metre:9,air:9,feet:0,rise:9,sky:9,high:0,back:0,over:9,wing:9,held:0}
 f.which.forEach((g,n)=>{
  const q=f.c.g[g],off=f.offs[n],land=f.lands[n];if(!q||!land||f.lands[n]-off<60)return
  const at=(t:number)=>f.rows.reduce((a,r)=>Math.abs(r.t-t)<Math.abs(a.t-t)?r:a),last=f.rows.filter(r=>r.t<=off&&r.t>off-54),size=last.reduce((x,y)=>x+y.size,0)/last.length
  const gone=f.run.rec.events.some(e=>e.type===6&&e.index===g&&e.tick>off&&e.tick<land+60),air=f.rows.filter(r=>r.t>=off&&r.t<=land),apex=air.reduce((a,r)=>r.h>a.h?r:a),after=f.rows.filter(r=>r.t>=off&&r.t<=land+120)
  const over=f.rows.filter(r=>r.t>off).find(r=>f.past(g,r.pos.x,-r.pos.z)>=0)!,back=f.rows.filter(r=>r.t>off).find(r=>f.past(g,r.pos.x,-r.pos.z)>=q.l)!,w=worst;fences++
  // Where a rail goes the lens stays behind to show it, sometimes already before he lands, and he may be small.
  if(gone){w.held=Math.max(w.held,...f.rows.filter(r=>r.t>land&&r.t<land+200).map(r=>r.back));return}
  w.off=Math.min(w.off,at(off).size/size);w.top=Math.min(w.top,apex.size/size);w.land=Math.min(w.land,at(land).size/size)
  w.air=Math.min(w.air,...after.map(r=>r.top));w.feet=Math.max(w.feet,at(land+4).foot,at(land+24).foot)
  // He goes up through the horizon: so much more of the pair stands above it at the highest point than before the fence.
  const above=(r:Row)=>(r.sky-r.top)/r.size;w.rise=Math.min(w.rise,above(apex)-above(last[0]));w.sky=Math.min(w.sky,above(apex))
  if(q.k===1){for(const r of [over,back]){w.over=Math.min(w.over,r.up-q.h);w.high=Math.max(w.high,r.up-Math.max(q.h,1.3))}w.wing=Math.min(w.wing,q.w/2-Math.abs((over.pos.x-q.p[0])*q.d[1]+(over.pos.z+q.p[1])*q.d[0]))}
  // In a combination it may still wait for the rail of the fence before: two and a half seconds after the touch it is back.
  const waits=(t:number)=>f.run.rec.events.some(e=>e.type===6&&e.tick<t&&e.tick>t-300)
  w.later=Math.min(w.later,at(land+120).size/size);w.least=Math.min(w.least,...after.map(r=>r.size/size))
  // Where the outline is lowest in the half second in which he folds: how large a metre of him is there. And the least that a metre ever is.
  const metre=last.reduce((x,y)=>x+y.near,0)/last.length,small=after.reduce((a,r)=>r.size<a.size?r:a);if(small.size/size<.93&&!waits(small.t)&&small.t<land+60)w.fold=Math.min(w.fold,small.near/metre);w.near=Math.min(w.near,at(off).near/metre,at(land).near/metre);w.metre=Math.min(w.metre,...after.filter(r=>!waits(r.t)).map(r=>r.near/metre));w.back=Math.max(w.back,...after.filter(r=>!waits(r.t)).map(r=>r.back)/*metres*/)
 })
 console.log(name.padEnd(10),Object.entries(worst).map(([k,v])=>k+' '+v.toFixed(2)).join(', '))
 // Until 25 December the lens was asked to keep him equally large from the last stride to a second after the landing, and that
 // was the same back for ninety seconds. Now it tells the jump: close and low before the fence, it stays below while he goes up,
 // and lets go of him behind it, so that the way to the next fence lies open. It is held from both sides: he shrinks where he
 // lands, so that one sees that he has landed, but by no more than a sixth, and by no more than a quarter while he folds
 // over his front legs and gallops off. The lens itself never lets go of him by more than a fifth: a metre of him is as large as that.
 assert(worst.off>.95&&worst.top>.96,name+': he is as large at the take-off and at the top as in the last stride')
 assert(worst.land>.84&&worst.later>.76&&worst.least>.74,name+': behind the fence the lens breathes out and does not lose him')
 assert(worst.near>.82&&worst.fold>.84&&worst.metre>.80,name+': and it is the lens that asks for this, not only his fold: '+[worst.near,worst.fold,worst.metre].map(v=>v.toFixed(3)))
 assert(worst.air>.035,name+': his helmet keeps its distance from the edge');assert(worst.feet<1.04,name+': he lands with his feet in the picture')
 // At the top his head and shoulders stand in the sky. It was more while the lens rose later (a third of him), and then the
 // rail that he had jumped lay across the picture for a second after each fence. In the last stride all of him is above a low lens.
 assert(worst.sky>.15,name+': at the top his head and his shoulders stand above the horizon');assert(worst.back<5.1,name+': the lens stays close')
 // A metre over the rail and not half of one: at .58 the rail he had jumped lay across the lower quarter of the picture.
 assert(worst.over>.7&&worst.high<1.35,name+': the lens passes over the rail and leaves it below the picture')
 // In the narrow ring of Paris the poles are shorter and he turns to them later: a metre is still well clear.
 // In the new Grand Prix of Doha it is 87 cm at one fence, because he turns to it on a line that is not even.
 assert(worst.wing>.85,name+': and between the wings')
 // Where a rail goes it waits, but not so long that he is lost.
 assert(!worst.held||worst.held>6&&worst.held<8.5,name+': it waits for a rail that goes')
}
console.log('jump: ok,',fences,'fences')
