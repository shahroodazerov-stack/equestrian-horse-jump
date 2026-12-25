// Where nose, chin and poll of a horse with a habit are at the door, in metres of the box (0 is the door, above nought is
// the yard), without a picture: npx tsx tools/yard/habit-door.ts
import * as T from 'three'
import {carriage} from '../../web/yard/loose'
import {greeting} from '../../web/yard/barn/door'
import {showsHabits} from '../../web/yard/habits'
const bearing=236*Math.PI/180,out=new T.Vector3(Math.cos(bearing),0,Math.sin(bearing)),root=new T.Group();root.position.set(.25,0,-.35);root.rotation.y=Math.atan2(out.x,out.z);root.updateMatrixWorld(true)
const b={out,heading:-bearing,at:(x:number,y:number,z:number)=>root.localToWorld(new T.Vector3(x,y,z))} as never
const m={door:'comes',lively:.5,greed:.6,seat:0} as never,you=(b as any).at(-.95,1.64,2.42),P=(c:any,x:number,y:number,z:number)=>root.worldToLocal(new T.Vector3(x,y,z).applyMatrix4(c.face).applyMatrix4(c.root)).toArray().map((v:number)=>+v.toFixed(2)).join()
for(const h of [{leg:-1},{leg:-.8},{leg:-.5},{leg:-.3},{leg:-.15},{hand:.8},{hand:.3},{pace:.8},{turn:.8},{turn:-.8}])for(const t of [8,9.5]){
 const c=carriage(t,{seed:3,lively:.5},greeting(b,m,you,t,0,h,3));console.log(JSON.stringify(h),t,'poll',P(c,1.08,2.05,0),'lips',P(c,1.405,1.455,0),'chin',P(c,1.30,1.42,0),'cheek',P(c,1.10,1.62,0))}
