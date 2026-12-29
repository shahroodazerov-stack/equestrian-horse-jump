// WHAT STANDS STILL COSTS NOTHING. Three.js puts every matrix of every object together anew in every picture, and
// for each of them a sphere to ask whether it can be seen, once more for each shadow map. In an arena nearly all of it stands where it was
// built. Here an object is worked out again only when it has moved, or when what it hangs on has.
//
// Nobody has to say that something stands still or that it moves: place, turn and size are compared with
// those of the last time. An object whose matrix is written by hand (matrixAutoUpdate=false) is worked out each time, as before,
// because nobody can tell from outside whether somebody wrote in it.
import * as T from 'three'
type Still=T.Object3D&{
 was_?:number[]      // place, turn and size of the last time
 turn_?:number       // number of the working out that its matrix in the world comes from. No two have the same
 hung_?:number       // and that of its parent, from which it was made. -2: it hung on nothing
 ball_?:Ball
 boundingSphere?:T.Sphere|null
 computeBoundingSphere?:()=>void
 geometry?:T.BufferGeometry
}
type Ball={turn:number,x:number,y:number,z:number,r:number,world:T.Sphere}
let turns=0
function moved(o:Still){
 const {position:p,scale:s}=o,q=o.quaternion as unknown as {_x:number,_y:number,_z:number,_w:number},w=o.was_
 if(w===undefined){o.was_=[p.x,p.y,p.z,q._x,q._y,q._z,q._w,s.x,s.y,s.z];return true}
 if(w[0]===p.x&&w[1]===p.y&&w[2]===p.z&&w[3]===q._x&&w[4]===q._y&&w[5]===q._z&&w[6]===q._w&&w[7]===s.x&&w[8]===s.y&&w[9]===s.z)return false
 keep(w,p,q,s);return true
}
function keep(w:number[],p:T.Vector3,q:{_x:number,_y:number,_z:number,_w:number},s:T.Vector3){w[0]=p.x;w[1]=p.y;w[2]=p.z;w[3]=q._x;w[4]=q._y;w[5]=q._z;w[6]=q._w;w[7]=s.x;w[8]=s.y;w[9]=s.z}
// True where what hangs on it cannot find out by itself: its matrix in the world is somebody else's.
function settle(o:Still,force:boolean){
 const parent=o.parent as Still|null,own=o.matrixAutoUpdate
 if(own&&moved(o))o.updateMatrix()
 if(!o.matrixWorldAutoUpdate){const told=own||o.matrixWorldNeedsUpdate||force;o.matrixWorldNeedsUpdate=false;return told}
 const from=parent===null?-2:parent.turn_??-1
 if(force||o.matrixWorldNeedsUpdate||(own?from!==o.hung_||from===-1:parent!==null)){
  if(parent===null)o.matrixWorld.copy(o.matrix);else o.matrixWorld.multiplyMatrices(parent.matrixWorld,o.matrix)
  o.hung_=from;o.turn_=++turns;o.matrixWorldNeedsUpdate=false
 }
 return force
}
const sphere=new T.Sphere()
const was={world:T.Object3D.prototype.updateMatrixWorld,up:T.Object3D.prototype.updateWorldMatrix,seen:T.Frustum.prototype.intersectsObject}
function world(this:Still,force?:boolean){
 const on=settle(this,force===true),list=this.children
 for(let i=0,n=list.length;i<n;i++)list[i].updateMatrixWorld(on)
}
function up(this:Still,parents:boolean,children:boolean){
 const parent=this.parent
 if(parents&&parent!==null&&parent.matrixWorldAutoUpdate)parent.updateWorldMatrix(true,false)
 // Whoever asks wrote perhaps by hand in this matrix, or in that of its parent in the world.
 const by=!this.matrixAutoUpdate||parent!==null&&!parent.matrixWorldAutoUpdate
 settle(this,by)
 if(children){const list=this.children;for(let i=0,n=list.length;i<n;i++)list[i].updateWorldMatrix(false,true)}
}
function seen(this:T.Frustum,o:Still){
 let s=o.boundingSphere
 if(s===undefined){const g=o.geometry!;if(g.boundingSphere===null)g.computeBoundingSphere();s=g.boundingSphere}
 else if(s===null){o.computeBoundingSphere!();s=o.boundingSphere}
 const {center:c,radius:r}=s!,turn=o.turn_
 if(turn===undefined||!o.matrixAutoUpdate||!o.matrixWorldAutoUpdate)return this.intersectsSphere(sphere.copy(s!).applyMatrix4(o.matrixWorld))
 const b=o.ball_??={turn:-1,x:0,y:0,z:0,r:0,world:new T.Sphere()}
 if(b.turn!==turn||b.r!==r||b.x!==c.x||b.y!==c.y||b.z!==c.z){b.world.copy(s!).applyMatrix4(o.matrixWorld);b.turn=turn;b.r=r;b.x=c.x;b.y=c.y;b.z=c.z}
 return this.intersectsSphere(b.world)
}
export function still(on=true){
 T.Object3D.prototype.updateMatrixWorld=on?world:was.world;T.Object3D.prototype.updateWorldMatrix=on?up:was.up
 T.Frustum.prototype.intersectsObject=on?seen as typeof was.seen:was.seen
}
still()
