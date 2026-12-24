// One figure of the story without a crowd around it. The pose, the face and the glance are
// those of the game; `hold` and `look` take the last two over for a portrait.
import * as T from 'three'
import {figures as company,loadFigures} from '../../web/people/crowd-figures'
import type {Body} from '../../web/people/cast-body'
import type {Guest} from '../../web/people/crowd-parties'
import type {Mood} from '../../web/people/crowd-mood'
export const loadCrowdFigures=()=>loadFigures()
export function figures(world:T.Scene,g:Guest,low:boolean){
 const live={nearTo:{value:new T.Vector4()},nearEdge:{value:new T.Vector2()},grain:{value:0},seatGlow:{value:new T.Vector3(.35,.33,.30)},ringGlow:{value:new T.Vector3(.30,.24,.16)},beamed:{value:0},ringed:{value:0}}
 const made=company(world,[],live as never,low?0:200,undefined,[g])!,body=made.mesh.userData.stars[0] as Body,set=body.face.set.bind(body.face),watch=body.watch;let kept:number[]|undefined,at:[number,number,number]|undefined
 body.face.set=((v:ArrayLike<number>)=>set(kept??v)) as never;body.watch=(x,y,z,k)=>watch(...(at??[x,y,z]),at?1:k)
 const D=()=>made.stage.value.image.data as unknown as Float32Array
 return {mesh:made.mesh,feel:(s:Float32Array,m:Mood)=>made.feel(s,m),
  settle(cam:T.Camera,r:T.WebGLRenderer){world.updateMatrixWorld();for(const o of world.children)if((o as T.Mesh).isMesh&&o.name===''&&(o as T.Mesh).onBeforeRender)(o.onBeforeRender as (...a:unknown[])=>void)(r,world,cam);r.render(world,cam)},
  // Between the eyes, in the world.
  head(){const d=D(),h=62*4,s=Math.sin(g.yaw),c=Math.cos(g.yaw),n=5*8,q=new T.Quaternion(d[n],d[n+1],d[n+2],d[n+3]),up=new T.Vector3(.078,-.045,0).applyQuaternion(q),x=d[h]+up.x,y=d[h+1]+up.y,z=d[h+2]+up.z;return new T.Vector3(g.x+s*x-c*z,g.y+y,g.z+c*x+s*z)},
  hold(v?:number[]){kept=v;if(v)set(v)},look(x:number,y:number,z:number){at=[x,y,z];watch(x,y,z,1)}}
}
