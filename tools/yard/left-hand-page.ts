// Reads the left hand off the horse as he stands in the game: how far its palm and the pads of
// its five fingers are from the skin that is drawn, and how much of it is in the picture.
import * as T from 'three'
import type {groom} from '../../web/yard/barn/groom'
import {fingers} from '../../web/people/hand-own-shapes'

type Groom=ReturnType<typeof groom>
export type Seen={shown:boolean,part:number,inside:number,palm:number,tips:number[],strap:boolean,on:number,at:[number,number],free:boolean,low:number,from:number}
const P=new T.Vector3(),Q=new T.Vector3(),M=new T.Matrix4()
let known:{mesh:T.SkinnedMesh,pads:number[],palm:number[],all:number[]}|undefined
// The pad of a finger is the lowest corner of its last joint about in the middle of it.
function parts(root:T.Object3D){
 let mesh:T.SkinnedMesh|undefined;root.traverse(o=>{if(!mesh&&o instanceof T.SkinnedMesh)mesh=o});if(!mesh)return
 if(known?.mesh===mesh)return known
 const g=mesh.geometry,I=g.attributes.skinIndex,W=g.attributes.skinWeight,at=g.attributes.position,names=mesh.skeleton.bones.map(b=>b.name),of=(v:number)=>{let k=0;for(let j=1;j<4;j++)if(W.getComponent(v,j)>W.getComponent(v,k))k=j;return I.getComponent(v,k)}
 const pads=fingers.map(f=>{const b=names.indexOf(f+'3'),inv=mesh!.skeleton.boneInverses[b],own:[number,T.Vector3][]=[];for(let v=0;v<at.count;v++)if(of(v)===b)own.push([v,new T.Vector3().fromBufferAttribute(at,v).applyMatrix4(inv)]);const far=Math.max(...own.map(o=>o[1].x));return own.filter(o=>o[1].x>.45*far&&o[1].x<.75*far).sort((a,b)=>a[1].y-b[1].y)[0][0]})
 // The heel of the hand and the two balls of the palm: what rests on him first.
 const hand=[...at.array].length?Array.from({length:at.count},(_,v)=>v).filter(v=>at.getX(v)>.01&&at.getX(v)<.085&&Math.abs(at.getZ(v))<.032&&g.attributes.normal.getY(v)<-.5):[]
 const palm=[.024,.052,.078].flatMap(x=>[-.02,.012].map(z=>hand.reduce((a,b)=>Math.hypot(at.getX(b)-x,at.getZ(b)-z)<Math.hypot(at.getX(a)-x,at.getZ(a)-z)?b:a)))
 return known={mesh,pads,palm,all:Array.from({length:Math.floor(at.count/11)},(_,i)=>i*11).filter(v=>at.getX(v)>-.05)}
}
const skins=new WeakMap<T.Mesh,Uint32Array>()
export function reads(g:Groom,camera:T.PerspectiveCamera,horse:T.SkinnedMesh):Seen{
 const arm=g.hand.left,o=g.hand.other,none:Seen={shown:false,part:0,inside:0,palm:9,tips:[],strap:!!o.holds,on:o.on,at:[0,0],free:g.state.frees,low:g.state.answer.low,from:0}
 if(!arm.group.visible||!g.hand.right)return none
 arm.group.updateWorldMatrix(true,true);const k=parts(arm.hand.root);if(!k)return none
 const place=(v:number,out:T.Vector3)=>{k.mesh.getVertexPosition(v,out);return out.applyMatrix4(k.mesh.matrixWorld)}
 let part=0;for(const v of k.all){place(v,P).project(camera);if(Math.abs(P.x)<1&&Math.abs(P.y)<1&&P.z<1)part++}
 part/=k.all.length;place(k.palm[2],P).project(camera);const at:[number,number]=[P.x,P.y]
 // The skin near it, as it is drawn.
 {let r:T.Object3D=horse;while(r.parent&&!(r.parent as T.Scene).isScene)r=r.parent;r.updateWorldMatrix(true,false);r.updateMatrixWorld(true)}const mid=place(k.palm[2],new T.Vector3()),near:number[]=[],pos=horse.geometry.attributes.position,index=horse.geometry.index!,n=pos.count
 let sure=skins.get(horse);if(!sure){sure=new Uint32Array(n);skins.set(horse,sure)}
 const now=new Float32Array(3*n),close=new Uint8Array(n),bones=horse.skeleton.bones.map((b,i)=>M.clone().multiplyMatrices(b.matrixWorld,horse.skeleton.boneInverses[i]).elements.slice()),S=horse.geometry.attributes.skinIndex,W=horse.geometry.attributes.skinWeight;void near
 for(let i=0;i<n;i++){P.fromBufferAttribute(pos,i).applyMatrix4(horse.bindMatrix);let x=0,y=0,z=0;for(let j=0;j<4;j++){const w=W.getComponent(i,j);if(!w)continue;const e=bones[S.getComponent(i,j)];x+=w*(e[0]*P.x+e[4]*P.y+e[8]*P.z+e[12]);y+=w*(e[1]*P.x+e[5]*P.y+e[9]*P.z+e[13]);z+=w*(e[2]*P.x+e[6]*P.y+e[10]*P.z+e[14])}now[3*i]=x;now[3*i+1]=y;now[3*i+2]=z;close[i]=Math.hypot(x-mid.x,y-mid.y,z-mid.z)<.19?1:0}
 const faces:T.Triangle[]=[];for(let f=0;f<index.count;f+=3){const a=index.getX(f),b=index.getX(f+1),c=index.getX(f+2);if(close[a]&&close[b]&&close[c])faces.push(new T.Triangle(new T.Vector3().fromArray(now,3*a),new T.Vector3().fromArray(now,3*b),new T.Vector3().fromArray(now,3*c)))}
 // Millimetres from the skin, minus where it is in him.
 const gap=(p:T.Vector3)=>{let best=9,sign=1;for(const t of faces){t.closestPointToPoint(p,Q);const d=Q.distanceTo(p);if(d<best-1e-6){best=d;sign=t.getNormal(P).dot(Q.sub(p))>0?-1:1}}return best*sign*1e3}
 const palms=k.palm.map(v=>gap(place(v,new T.Vector3()))),tips=k.pads.map(v=>gap(place(v,new T.Vector3())))
 return {...none,shown:true,part,palm:Math.min(...palms.map(x=>Math.abs(x)).sort((a,b)=>a-b).slice(0,3).slice(-1)),tips,at,inside:Math.min(...palms,...tips),from:faces.length}
}
