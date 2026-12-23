// The word and the prompt beside the horse, seen through the game's own
// cameras during a real round, in five windows. They never lie on the horse or
// on the next fence, and they do not jump about.
import assert from 'node:assert/strict'
import {PerspectiveCamera,Quaternion,Vector3} from 'three'
import {coursesAt,visit} from '../../content/circuit'
import {trails} from '../../content/country'
import {cameraman} from '../../web/view/cameras'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {boxOf,choose,fenceBox,follower,numberBox,pairBox,place,touches,type Box,type Size} from '../../web/interface/beside'
import {ride,wasm} from './rider'
const windows:Size[]=[{w:1280,h:720},{w:1280,h:800},{w:3440,h:1440},{w:1024,h:768}]
const names=['Follow','Tactical','Rider','Trackside','Overhead','Portrait','','Grandstand']
const rounds=[visit(coursesAt(1)[2],1,1,false),visit(coursesAt(8)[0],8,0,true),trails[0]].map(c=>({c,r:ride(c,c.circuit?.mount??0,{help:c.mode===2?0:1,stop:c.mode===2?120*70:undefined})}))
const actor={face:{position:new Vector3(.3,2.35,0)},root:{quaternion:new Quaternion(),position:new Vector3()}} as never
let looks=0,fixed=0,moves=0,seen=0
const poor:Record<string,number>={}
for(const win of windows){
 Object.assign(globalThis,{innerWidth:win.w,innerHeight:win.h})
 const k=win.h/720,strap:Box={l:.026*win.w,t:win.h-.16*win.h,r:.026*win.w+370*k,b:win.h}
 const word:Size={w:150*k,h:48*k},cue:Size={w:140*k,h:34*k}
 for(const cam of [0,1,2,3,4,5,7])for(const {c,r} of rounds){
  const eye=new PerspectiveCamera(47,win.w/win.h,.04,1800),crew=cameraman(eye,()=>({blur:1,shake:.6,speed:1,depth:1,side:0}))
  const run=new Run(wasm,c,r.horse,r.help,r.fatigue,r.start,r),s=run.s,say=follower(1),ask=follower(-1)
  let was:{x:number,y:number,side:number}|undefined,tick=0
  while(s[0]<r.ticks&&!run.finished){
   run.step(empty());if(++tick%5)continue
   const {pos,target,fov}=crew.frame(c,actor,{s,dt:1/24,time:s[0]/120,cam,comfort:false,dist:6.1,fov:47,bottomInset:0,touchdown:run.sinceTouchdown(),hindLens:false,turn:0,look:{head:0,eye:0}})
   eye.near=cam===2?.27:.04;eye.fov=fov;eye.position.copy(pos);eye.lookAt(target);eye.updateProjectionMatrix();eye.updateMatrixWorld()
   if(s[25]<0)continue
   const horse=pairBox(s,eye,win),next=fenceBox(c,s[24],eye,win),number=numberBox(c,s[24],eye,win)
   const a=say.move(horse,[next,number,strap],word,win,1/24),b=ask.move(horse,[next,number,strap,{l:a.x,t:a.y,r:a.x+word.w,b:a.y+word.h}],cue,win,1/24)
   const wordBox=place({...say.spot!,x:a.x,y:a.y},word),cueBox=place({...ask.spot!,x:b.x,y:b.y},cue)
   looks++
   if(say.spot!.fixed)fixed++
   else assert.ok(!touches(wordBox,horse),`${names[cam]} at ${win.w}: the word lies on the horse at tick ${s[0]}`)
   if(!ask.spot!.fixed)assert.ok(!touches(cueBox,horse),`${names[cam]} at ${win.w}: the prompt lies on the horse at tick ${s[0]}`)
   for(const q of [wordBox,cueBox])assert.ok(q.l>=-1&&q.t>=-1&&q.r<=win.w+1&&q.b<=win.h+1,`${names[cam]} at ${win.w}: out of the window`)
   if(cam===0||cam===1){
    // What counts most: the follow view, in the second after a landing.
    if(run.sinceTouchdown()<1.4&&s[19]<0){seen++;if(touches(wordBox,next)||touches(wordBox,number))poor[names[cam]]=(poor[names[cam]]??0)+1}
    if(was&&run.sinceTouchdown()<1.4&&run.sinceTouchdown()>.06&&s[19]<0&&(a.side!==was.side||Math.hypot(a.x-was.x,a.y-was.y)>.06*win.w))moves++
   }
   was=a
  }
 }
}
console.log(`${looks} looks, ${(100*fixed/looks).toFixed(1)}% at the fixed place. After a landing ${seen} looks: on the next fence ${JSON.stringify(poor)}, jumps ${moves}`)
assert.ok(Object.values(poor).reduce((n,q)=>n+q,0)<.03*seen,'The word lies on the next fence')
assert.ok(moves<.012*seen,'The word jumps about')
// By hand: a free right side is taken, a blocked one gives way, and a place
// that is still free is kept although another would now be a little better.
const win={w:1280,h:720},size={w:150,h:48},horse={l:560,t:200,r:720,b:620}
const a=choose(horse,[],size,win);assert.equal(a.side,1);assert.ok(!touches(place(a,size),horse))
const b=choose(horse,[{l:720,t:0,r:1280,b:720}],size,win);assert.equal(b.side,-1)
const c=choose(horse,[],size,win,1,b);assert.equal(c.side,-1,'It stays while it can')
assert.equal(choose(undefined,[],size,win).fixed,true)
assert.equal(choose({l:0,t:0,r:1280,b:720},[],size,win).fixed,true)
const eye=new PerspectiveCamera(47,16/9,.04,100);eye.position.set(0,2,0);eye.lookAt(0,1,-5);eye.updateMatrixWorld()
assert.equal(boxOf([[0,0,5]],eye,win),undefined,'Behind the lens')
const middle=boxOf([[0,1,-5]],eye,win)!;assert.ok(Math.abs(middle.l-640)<1&&Math.abs(middle.t-360)<1)
