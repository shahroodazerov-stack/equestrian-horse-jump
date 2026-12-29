// The mirror in the puddles: a point of the ground finds in it what a look
// that is thrown back there would meet, and nothing of the scene is left hidden.
import assert from 'node:assert/strict'
import * as T from 'three'
import {puddles,shows} from '../../web/light/puddles'
import {glassOf,soakWith} from '../../web/light/soak'
const sc=new T.Scene(),floor=new T.Mesh(new T.PlaneGeometry(90,120),new T.MeshStandardMaterial()),rail=new T.Mesh(new T.BoxGeometry(3,.1,.1)),blades=new T.Mesh(new T.BoxGeometry(1,1,1))
floor.name='Competition surface';blades.name='Standing blades';rail.position.set(1,1.3,-10);sc.add(floor,rail,blades);sc.updateMatrixWorld(true)
const lens=new T.PerspectiveCamera(42,16/9,.1,2000);lens.position.set(.4,2.7,6);lens.lookAt(.2,1,-4);lens.updateMatrixWorld()
let drawn=0,seen:T.PerspectiveCamera|undefined
const r={shadowMap:{autoUpdate:true},autoClear:false,state:{buffers:{depth:{setMask(){}}}},getRenderTarget:()=>null,getClearAlpha:()=>0,getClearColor:(c:T.Color)=>c,setClearColor(){},setRenderTarget(){},getDrawingBufferSize:(v:T.Vector2)=>v.set(1280,720),
 render(world:T.Scene,eye:T.PerspectiveCamera){drawn++;assert.equal(world,sc);assert.equal(floor.visible,false);assert.equal(blades.visible,false);assert.equal(rail.visible,true);seen=eye}} as unknown as T.WebGLRenderer
// One picture, as three.js goes through it.
const part=puddles(sc,floor),look=()=>{sc.onBeforeRender(r,sc,lens,undefined as unknown as T.WebGLRenderTarget);floor.onBeforeRender(r,sc,lens,floor.geometry,floor.material,undefined as unknown as T.Group)}
soakWith({rain:0,wet:.1,cloud:0,mist:0,wind:0,heading:0,gust:0},0);look();assert.equal(drawn,0,'dry sand has no mirror')
soakWith({rain:0,wet:.34,cloud:0,mist:0,wind:0,heading:0,gust:0},0);look();assert.equal(drawn,0,'damp sand neither, as in London')
// The thickest film that the ground can have at that wetness is still too thin for the shader to look into the mirror.
{const step=(a:number,b:number,x:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};assert.ok(.90*step(.30,.95,shows)<=.05&&.90*step(.30,.95,shows+.01)>.05)}
soakWith({rain:0,wet:.9,cloud:0,mist:0,wind:0,heading:0,gust:0},0);look();assert.equal(drawn,1)
assert.ok(floor.visible&&blades.visible&&r.shadowMap.autoUpdate&&!r.autoClear)
const glass=glassOf(null as unknown as T.Texture)
for(const p of [rail.position,new T.Vector3(-6,4,-30),new T.Vector3(2,.4,-3)]){
 // Where the look from the lens to the point under the ground passes the ground.
 const under=p.clone().setY(-p.y),k=lens.position.y/(lens.position.y+p.y),on=lens.position.clone().lerp(under,k),a=new T.Vector4(on.x,0,on.z,1).applyMatrix4(glass.at.value),b=new T.Vector4(p.x,p.y,p.z,1).applyMatrix4(seen!.matrixWorldInverse).applyMatrix4(seen!.projectionMatrix)
 assert.ok(Math.abs(a.x/a.w-b.x/b.w)<1e-5&&Math.abs(a.y/a.w-b.y/b.w)<1e-5,'the picture lies where the ground looks for it')
 assert.ok(b.z/b.w>-1&&b.z/b.w<1,'it is not cut away')
}
// What lies under the ground is cut away.
{const b=new T.Vector4(1,-.3,-10,1).applyMatrix4(seen!.matrixWorldInverse).applyMatrix4(seen!.projectionMatrix);assert.ok(b.z/b.w<-1)}
// From the second picture on it is drawn before the picture and not in the middle of it.
sc.onBeforeRender(r,sc,lens,undefined as unknown as T.WebGLRenderTarget);assert.equal(drawn,2);floor.onBeforeRender(r,sc,lens,floor.geometry,floor.material,undefined as unknown as T.Group);assert.equal(drawn,2)
part.dispose();look();assert.equal(drawn,2)
console.log('Puddles: the mirror fits the ground, and the scene is as it was')
