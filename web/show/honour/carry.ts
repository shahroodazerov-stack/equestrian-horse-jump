// The crew at work, behind the title of the ceremony: takes the fences and flowers of crew.ts
// out of the picture. What it gives back brings them all again, for the replay of the round.
import {Mesh,Vector3,type BufferAttribute,type MeshStandardMaterial,type Scene,type Texture} from 'three'
import type {Gate} from '../../../content/courses'
import type {Emptied} from './crew'
const {abs,ceil,floor,hypot,max,min,round,PI}=Math
// Metres by which the wings with their feet and signs reach past the poles, and the leaves of a plant past its pot.
const wings=2.3,deep=1.15,leaves=.45,below=60
const over=(g:Gate,x:number,v:number,wide:number,far:number)=>{const a=x-g.p[0],b=v-g.p[1],along=a*g.d[0]+b*g.d[1];return abs(a*g.d[1]-b*g.d[0])<g.w/2+wide&&along>-far&&along<g.l+far}
export function carry(sc:Scene,{gone,stuff}:Pick<Emptied,'gone'|'stuff'>):()=>void{
 const back:(()=>void)[]=[],p=new Vector3()
 sc.updateMatrixWorld(true)
 // A pole is a bone of the one mesh of all poles, so a fence goes by getting no size.
 for(const o of sc.children)if(o.userData.fence&&gone.some(g=>hypot(g.p[0]-o.position.x,g.p[1]+o.position.z)<.1)){
  const was=o.scale.clone();o.scale.setScalar(1e-7);o.updateMatrixWorld(true)
  back.push(()=>{o.scale.copy(was);o.updateMatrixWorld(true)})
 }
 // Everything that grows in the ring is two meshes, with the wings of the place and the numbers
 // in them, and for Performance the poles are one more. What stands on these places goes under
 // the ground.
 const takes=(x:number,v:number)=>gone.some(g=>over(g,x,v,wings,deep))||stuff.some(t=>hypot(t.x-x,t.z+v)<t.r+leaves)
 sc.traverse(o=>{
  if(!(o instanceof Mesh)||!['Planters','Greens','Fences'].includes(o.name||(o.material as MeshStandardMaterial).name))return
  const at=o.geometry.getAttribute('position') as BufferAttribute,sunk:number[]=[]
  for(let i=0;i<at.count;i++){p.fromBufferAttribute(at,i).applyMatrix4(o.matrixWorld);if(takes(p.x,-p.z)){at.setY(i,at.getY(i)-below);sunk.push(i)}}
  if(!sunk.length)return
  at.needsUpdate=true;back.push(()=>{for(const i of sunk)at.setY(i,at.getY(i)+below);at.needsUpdate=true})
 })
 // Their flags are cloth of its own, and each knows where its pole stands.
 const cloth=(sc.getObjectByName('Jump flags') as Mesh|undefined)?.geometry.getAttribute('pole') as BufferAttribute|undefined
 if(cloth){const down:number[]=[];for(let i=0;i<cloth.count;i++)if(gone.some(g=>over(g,cloth.getX(i),-cloth.getZ(i),wings,deep)))down.push(i);const hoist=(by:number)=>{for(const i of down)cloth.setY(i,cloth.getY(i)+by);cloth.needsUpdate=true};if(down.length){hoist(-below);back.push(()=>hoist(below))}}
 const map=((sc.getObjectByName('Competition surface') as Mesh|undefined)?.material as MeshStandardMaterial|undefined)?.map
 if(map?.image instanceof HTMLCanvasElement)back.push(rake(map,map.image,gone))
 return ()=>{for(const f of back)f()}
}
// The shade at its feet is painted on the ground of the whole ring, 90 by 120 metres. Raked over
// with the ground from a few steps before it, soft at the edges.
function rake(map:Texture,page:HTMLCanvasElement,gone:readonly Gate[]){
 const ctx=page.getContext('2d')!,k=page.width/90,kept:[ImageData,number,number][]=[],piece=document.createElement('canvas'),brush=piece.getContext('2d')!
 for(const g of gone){
  const wide=(g.w/2+wings+.6)*k,far=(g.l/2+deep+.9)*k,x=(g.p[0]+g.d[0]*g.l/2+45)*k,y=(60-g.p[1]-g.d[1]*g.l/2)*k,reach=ceil(hypot(wide,far)),x0=max(0,floor(x-reach)),y0=max(0,floor(y-reach)),w=min(page.width-x0,2*reach),h=min(page.height-y0,2*reach);if(w<1||h<1)continue
  kept.push([ctx.getImageData(x0,y0,w,h),x0,y0])
  // The nearer side of the fence is the one from which nobody has jumped off yet: half a stride past it.
  const step=2*far+.4*k,ux=g.d[0]*step,uy=-g.d[1]*step,turn=Math.atan2(-g.d[1],g.d[0])
  piece.width=piece.height=2*reach
  brush.drawImage(page,x+ux-reach,y+uy-reach,2*reach,2*reach,0,0,2*reach,2*reach)
  brush.globalCompositeOperation='destination-in';brush.translate(reach,reach);brush.rotate(turn)
  const soft=(half:number)=>{const q=brush.createLinearGradient(-half,0,half,0),e=min(.45,.7*k/half/2);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(e,'#000');q.addColorStop(1-e,'#000');q.addColorStop(1,'rgba(0,0,0,0)');return q}
  brush.fillStyle=soft(far);brush.fillRect(-far,-reach*2,2*far,reach*4);brush.rotate(PI/2);brush.fillStyle=soft(wide);brush.fillRect(-wide,-reach*2,2*wide,reach*4)
  brush.setTransform(1,0,0,1,0,0);brush.globalCompositeOperation='source-over'
  ctx.drawImage(piece,round(x-reach),round(y-reach))
 }
 map.needsUpdate=true
 return ()=>{for(const [d,x,y] of kept.reverse())ctx.putImageData(d,x,y);map.needsUpdate=true}
}
