import assert from 'node:assert/strict'
import {wristTravel} from '../web/back'

// Sample the entire displayed interval, including a nearly exhausted
// last airborne step. A rewind uses the same fractional time.
for(const over of [0,.1,.49,.71,.98,.999]){
 const flight=(112-over)/120
 const travel=(u:number)=>{
  const seconds=(u>=0?u:u< -1?u+over:u*(1-over))/120
  return wristTravel(800+u,flight,seconds)??{x:0,y:0}
 }
 for(let i=-6;i<=5;i++){
  const a=travel(i),b=travel(i+1)
  if(Math.abs(i)>=5)assert(Math.hypot(a.x,a.y)<1e-12)
  for(let k=0;k<100;k++){
   const q=k/100,w=travel(i+q)
   assert(Math.hypot(w.x,w.y)<.020)
   for(const axis of ['x','y'] as const)assert(Math.abs(w[axis]-(a[axis]*(1-q)+b[axis]*q))<1e-10,JSON.stringify({i,q,w,a,b,over}))
  }
 }
}
