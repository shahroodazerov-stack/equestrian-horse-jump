// In a race for two, a half leaves the other pair out when neither he nor his shadow can be
// seen. Whoever is in the picture must stay in it, up to its very edge.
import assert from 'node:assert/strict'
import * as T from 'three'
import {inSight} from '../../web/view/side-by-side'
const eye=new T.PerspectiveCamera(47,960/1080,.04,1800)
eye.position.set(0,2.4,0);eye.lookAt(0,1.6,-10);eye.updateMatrixWorld()
const sun=(x:number,y:number,z:number)=>{const l=new T.DirectionalLight();l.position.set(x,y,z).normalize().multiplyScalar(200);l.updateMatrixWorld();l.target.updateMatrixWorld();return l}
const high=[sun(0,1,.05)],see=(x:number,z:number,suns=high)=>inSight(eye,new T.Vector3(x,0,z),suns)
assert.ok(see(0,-12),'straight ahead')
assert.ok(!see(0,12),'behind the camera')
assert.ok(!see(30,-10),'far to the side')
// Every point of a horse and rider that falls into the picture keeps the whole pair there.
const p=new T.Vector3();let inside=0,out=0
for(let x=-40;x<=40;x+=1)for(let z=-60;z<=20;z+=2){
 let hit=false
 for(let a=0;a<12&&!hit;a++)for(const h of [0,1.2,2.6]){p.set(x+1.3*Math.cos(a/6*Math.PI),h,z+1.3*Math.sin(a/6*Math.PI));const ahead=p.clone().applyMatrix4(eye.matrixWorldInverse).z<0;p.project(eye);if(ahead&&Math.abs(p.x)<=1&&Math.abs(p.y)<=1){hit=true;break}}
 if(hit){inside++;assert.ok(see(x,z),`the pair at ${x}, ${z} is in the picture`)}else if(!see(x,z))out++
}
assert.ok(inside>100&&out>1000,'both cases come up')
// A low sun lays the shadow into the picture, while the horse himself stands beside it.
const west=[sun(1,.3,0)],from=[7,8,9,10,11].filter(x=>!see(x,-12)&&see(x,-12,west))
assert.ok(from.length>1,'a long shadow is seen without its horse')
console.log('sight: ok')
