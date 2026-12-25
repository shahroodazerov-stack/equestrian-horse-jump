// The band of the first of the world. In the sport whoever leads the ranking wears it on
// the left arm at every show until somebody else does (Horse & Hound on its first wearer:
// "Number 1", green and gold, on the left arm). Ours is white with a red edge, like the
// board of a fence. It is cut on the sleeve that it is worn on, so it sits on any figure.
//
//   wear(actor,on)   puts it on the rider of a pair, or takes it off. As often as you like
//   leads(c,id)      whether this rider is the first of the world. You are 0
import * as T from 'three'
import {canvasTexture} from '../mesh'
import {rankOf,ranks,type Career} from '../career'
const {atan2,cos,sin,max,min,PI}=Math
type Worn={person:{root:T.Object3D,skeleton:T.Skeleton,fit:unknown}}
const mark='Number one'
// Around the arm, along it, and how far from the shoulder to the elbow it lies.
const round=36,rows=6,from=.41,to=.68
const W=2048,H=440
const cloth=()=>{const t=canvasTexture(W,H,c=>{
 c.fillStyle='#f3f1ea';c.fillRect(0,0,W,H);c.fillStyle='#b8142a';c.fillRect(0,0,W,40);c.fillRect(0,H-40,W,40)
 // The rib of the elastic.
 for(let x=0;x<W;x+=8){c.fillStyle=`rgba(20,20,24,${x%16?.04:.08})`;c.fillRect(x,0,3,H)}
 c.fillStyle='#15171a';c.textAlign='center';c.textBaseline='middle';c.font='700 350px "Barlow Condensed",sans-serif';c.fillText('1',W/2,H/2+18)
 c.font='600 96px "Barlow Condensed",sans-serif';c.textAlign='right';c.fillText('WORLD',W/2-90,H/2+6);c.textAlign='left';c.fillText('RANKING',W/2+90,H/2+6)
});t.anisotropy=8;return t}
function band({person}:Worn):T.SkinnedMesh|undefined{
 const suit=person.root.getObjectByName('Rider suit') as T.SkinnedMesh|undefined,bone=person.skeleton.bones.findIndex(b=>b.name==='ArmL'),fit=person.fit as Record<string,[number,number,number]>;if(!suit||bone<0)return
 const sh=new T.Vector3(...fit.shoulderL),el=new T.Vector3(...fit.elbowL),long=el.distanceTo(sh),d=el.clone().sub(sh).divideScalar(long)
 // Outwards is away from the other shoulder, and there the number is.
 const out=sh.clone().sub(new T.Vector3(...fit.shoulderR));out.addScaledVector(d,-out.dot(d)).normalize();const side=new T.Vector3().crossVectors(d,out)
 // How far the sleeve stands from the bone, all the way round. It is measured on the suit.
 const p=suit.geometry.getAttribute('position'),skin=suit.geometry.getAttribute('skinIndex'),weight=suit.geometry.getAttribute('skinWeight'),bins=24,far=Array.from({length:rows+1},()=>new Array<number>(bins).fill(0)),v=new T.Vector3()
 // Only on what he wears today: the suit holds the sleeves of all his clothes.
 const worn=new Set(suit.geometry.index?.array??p.array.keys())
 for(const i of worn){
  let w=0;for(let k=0;k<4;k++)if(skin.getComponent(i,k)===bone)w+=weight.getComponent(i,k);if(w<.35)continue
  v.fromBufferAttribute(p,i).sub(sh);const t=v.dot(d)/long;if(t<from-.08||t>to+.08)continue
  v.addScaledVector(d,-t*long);const r=v.length();if(r>.11)continue
  const a=(atan2(v.dot(side),v.dot(out))/(2*PI)+1)%1,k=Math.floor(a*bins)%bins,row=(t-from)/(to-from)*rows
  for(const j of [Math.floor(row),Math.floor(row)+1])if(j>=0&&j<=rows)far[j][k]=max(far[j][k],r)
 }
 const all=far.flat().filter(Boolean).sort((a,b)=>a-b);if(all.length<bins)return
 const mean=all[all.length>>1],soft=far.map(q=>{const f=q.map(r=>r?min(mean*1.3,max(mean*.75,r)):mean);return f.map((_,k)=>max(f[k],(f[(k+bins-1)%bins]+2*f[k]+f[(k+1)%bins])/4))})
 const at:number[]=[],uv:number[]=[],si:number[]=[],sw:number[]=[],tri:number[]=[]
 for(let i=0;i<=round;i++)for(let j=0;j<=rows;j++){
  const a=(i/round+.5)%1,b=a*bins-.5,k=Math.floor(b+bins)%bins,t=b-Math.floor(b),r=soft[j][k]*(1-t)+soft[j][(k+1)%bins]*t+(j===0||j===rows?.0035:.0058),x=sh.clone().addScaledVector(d,(from+(to-from)*j/rows)*long).addScaledVector(out,r*cos(a*2*PI)).addScaledVector(side,r*sin(a*2*PI))
  at.push(x.x,x.y,x.z);uv.push(1-i/round,1-j/rows);si.push(bone,0,0,0);sw.push(1,0,0,0)
  if(i<round&&j<rows){const o=i*(rows+1)+j,n=o+rows+1;tri.push(o,o+1,n,n,o+1,n+1)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));g.setIndex(tri);g.computeVertexNormals()
 const m=new T.SkinnedMesh(g,new T.MeshStandardMaterial({map:cloth(),roughness:.85,side:T.DoubleSide}));m.name=mark;m.bind(person.skeleton,new T.Matrix4());m.frustumCulled=false;m.castShadow=false;m.receiveShadow=true;return m
}
export const leads=(c:Career|undefined,id=0)=>!!c?.state&&(id?ranks(c).find(q=>q.place===1)?.id===id:rankOf(c)===1)
export function wear(actor:unknown,on:boolean){
 const a=actor as Partial<Worn>|undefined;if(!a?.person?.root)return
 const had=a.person.root.getObjectByName(mark) as T.SkinnedMesh|undefined
 if(had&&!on){had.removeFromParent();had.geometry.dispose();const m=had.material as T.MeshStandardMaterial;m.map?.dispose();m.dispose()}
 else if(!had&&on){const m=band(a as Worn);if(m)a.person.root.add(m)}
}
