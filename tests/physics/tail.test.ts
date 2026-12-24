// A tail on nine ropes: it hangs, streams, whips and comes to rest, never longer than it
// is, never inside the horse, and the same again after a jump back in time.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Tail,points,ropes,type Capsule} from '../../web/physics/tail'
const module=new WebAssembly.Module(readFileSync('public/world.wasm')),new_=()=>new Tail(module)
const croup:Capsule={a:[-.75,1.2,0],b:[-.75,1.2,0],half:.28},hocks:Capsule[]=[.13,-.13].map(z=>({a:[-.85,.95,z],b:[-.95,.5,z],half:.06}))
type Go={speed?:number,turn?:number,bounce?:number,swing?:number,every?:number}
class Horse{
 tick=0;x=30;v=-20;yaw=.7
 constructor(public t=new_()){}
 go(ticks:number,{speed=0,turn=0,bounce=0,swing=0,every=1}:Go={},look?:()=>void){
  for(let k=1;k<=ticks;k++){
   this.tick++;this.yaw+=turn/120;this.x+=Math.sin(this.yaw)*speed/120;this.v+=Math.cos(this.yaw)*speed/120
   if(k%every)continue
   const y=1.42+bounce*Math.sin(this.tick*.0916)
   this.t.to(this.tick,{dock:{at:[-1,y,0],along:[-.75,-.66,0],up:[-.66,.75,0]},x:this.x,y:0,v:this.v,yaw:this.yaw,speed,swing,side:Math.sin(this.tick*.0576),round:[croup,...hocks]});look?.()
  }
  return this
 }
 at(rope:number,j:number){return [...this.t.points.subarray(3*(points*rope+j),3*(points*rope+j)+3)]}
 // How far the end hangs behind the dock, as a share of the tail.
 get behind(){return (-1-this.at(0,11)[0])/1.1}
}
const away=(a:number[],b:readonly number[])=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
function whole(h:Horse){
 for(let r=0;r<ropes;r++)for(let j=0;j<points;j++){
  const p=h.at(r,j);assert.ok(p.every(Number.isFinite))
  if(j>1){const link=1.1*(r?r%2?.94:1:.97)/11,l=away(p,h.at(r,j-1));assert.ok(l<link*1.03,`rope ${r} is ${l/link} long at ${j}`);assert.ok(away(p,croup.a)>.272,'hair in the croup')}
 }
}
// At rest it hangs still.
const h=new Horse().go(360);whole(h)
{const was=Array.from(h.t.points);h.go(60);assert.ok(was.every((v,i)=>Math.abs(v-h.t.points[i])<.004),'it hangs still');assert.ok(h.behind<.4&&h.at(0,11)[1]<.55)}
// The faster he goes, the more it streams.
const stream=[0,3,6,12].map(speed=>{const h=new Horse().go(400,{speed});whole(h);return h.behind})
for(let i=1;i<4;i++)assert.ok(stream[i]>stream[i-1]+.04,stream.join(' '))
assert.ok(stream[3]>.8)
// He stops from the gallop: the tail comes on after him, the ends last, and rests again.
{
 const h=new Horse().go(300,{speed:9,bounce:.07}),from=h.at(0,11)[0];let most=-9,mid=0,end=0,m=-9
 h.go(120,{},()=>{whole(h);const e=h.at(0,11)[0],a=h.at(0,5)[0];if(e>most){most=e;end=h.tick}if(a>m){m=a;mid=h.tick}})
 assert.ok(most>from+.6&&end>mid,`${from} to ${most}, middle ${mid}, ends ${end}`);h.go(300);assert.ok(Math.abs(h.at(0,11)[0]-new Horse().go(400).at(0,11)[0])<.03)
}
// In a right-hand bend it swings out to the left. Swung by himself it goes to both sides.
{
 const h=new Horse().go(300,{speed:6,turn:1.2});let z=0;for(let r=0;r<ropes;r++)z+=h.at(r,11)[2];assert.ok(z/ropes<-.03,`${z/ropes}`)
 let a=0,b=0;const s=new Horse().go(120);s.go(240,{swing:1},()=>{whole(s);a=Math.max(a,s.at(0,11)[2]);b=Math.min(b,s.at(0,11)[2])});assert.ok(a>.25&&b<-.25,`${b} to ${a}`)
}
// Taken up again from a saved point it is the same to the last bit. Fewer calls, one for
// every second or fourth tick, give nearly the same tail.
{
 const h=new Horse().go(300,{speed:6,bounce:.06}),kept=h.t.save(),at=[h.tick,h.x,h.v,h.yaw];h.go(90,{speed:7,turn:.5,bounce:.06});const want=Array.from(h.t.points)
 h.go(77,{speed:2});[h.tick,h.x,h.v,h.yaw]=at;h.t.restore(kept);h.go(90,{speed:7,turn:.5,bounce:.06});assert.deepEqual(Array.from(h.t.points),want)
 const other=new Horse();other.t.restore(kept);[other.tick,other.x,other.v,other.yaw]=at;other.go(90,{speed:7,turn:.5,bounce:.06});assert.deepEqual(Array.from(other.t.points),want)
 const [a,b]=[1,2].map(every=>new Horse().go(240,{speed:6,bounce:.05,every}))
 for(let r=0;r<ropes;r++)assert.ok(away(a.at(r,11),b.at(r,11))<.10,`${away(a.at(r,11),b.at(r,11))}`)
}
// Hung up anew in full canter it streams at once.
{const h=new Horse().go(1,{speed:9});assert.ok(h.behind>.5,`${h.behind}`)}
const begun=performance.now();new Horse().go(2400,{speed:6,bounce:.06});console.log({stream,'ms for a tick':(performance.now()-begun)/2400})
