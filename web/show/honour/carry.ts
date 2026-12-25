// The crew at work, behind the title of the ceremony: takes the fences and flowers of crew.ts
// out of the picture. What it gives back brings them all again, for the replay of the round.
import {Mesh,Vector3,type BufferAttribute,type MeshStandardMaterial,type Scene,type Texture} from 'three'
import type {Gate} from '../../../content/courses'
import {floorOf} from '../../../content/small'
import {repaint} from '../../arena/repaint'
import type {Disc} from '../../arena/ring-plan'
import {rakedOver} from '../../nature/arena-sand'
import type {Emptied} from './crew'
const {abs,ceil,floor,hypot,max,min,round,PI}=Math
// Metres by which the wings with their feet and signs reach past the poles, and the leaves of a plant past its pot.
const wings=2.3,deep=1.15,leaves=.45,below=60
const over=(g:Gate,x:number,v:number,wide:number,far:number)=>{const a=x-g.p[0],b=v-g.p[1],along=a*g.d[0]+b*g.d[1];return abs(a*g.d[1]-b*g.d[0])<g.w/2+wide&&along>-far&&along<g.l+far}
export function carry(sc:Scene,{course,gone,stuff}:Pick<Emptied,'course'|'gone'|'stuff'>):()=>void{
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
 const near=(t:Disc,x:number,v:number)=>hypot(t.x-x,t.z+v)<t.r+leaves,takes=(x:number,v:number)=>gone.some(g=>over(g,x,v,wings,deep))||stuff.some(t=>!t.foot&&near(t,x,v))
 sc.traverse(o=>{
  // The plants at the wings go one by one, see arena/fence-plants.ts.
  const lift=o.userData.lift as ((takes:(x:number,v:number)=>boolean)=>()=>void)|undefined;if(lift)back.push(lift((x,v)=>takes(x,v)||stuff.some(t=>near(t,x,v))))
  if(!(o instanceof Mesh)||!['Planters','Greens','Fences'].includes(o.name||(o.material as MeshStandardMaterial).name))return
  const at=o.geometry.getAttribute('position') as BufferAttribute,sunk:number[]=[]
  for(let i=0;i<at.count;i++){p.fromBufferAttribute(at,i).applyMatrix4(o.matrixWorld);if(takes(p.x,-p.z)){at.setY(i,at.getY(i)-below);sunk.push(i)}}
  if(!sunk.length)return
  // All of it, said in so many words: a wing that still rocks from the last touch sends its own
  // few corners in the same picture, and then the card would get those alone.
  const send=()=>{at.clearUpdateRanges();at.addUpdateRange(0,at.array.length);at.needsUpdate=true}
  send();back.push(()=>{for(const i of sunk)at.setY(i,at.getY(i)+below);send()})
 })
 // Their flags are cloth of its own, and each knows where its pole stands.
 const cloth=(sc.getObjectByName('Jump flags') as Mesh|undefined)?.geometry.getAttribute('pole') as BufferAttribute|undefined
 if(cloth){const down:number[]=[];for(let i=0;i<cloth.count;i++)if(gone.some(g=>over(g,cloth.getX(i),-cloth.getZ(i),wings,deep)))down.push(i);const hoist=(by:number)=>{for(const i of down)cloth.setY(i,cloth.getY(i)+by);cloth.needsUpdate=true};if(down.length){hoist(-below);back.push(()=>hoist(below))}}
 const sand=(sc.getObjectByName('Competition surface') as Mesh|undefined)?.material as MeshStandardMaterial|undefined,map=sand?.map
 if(map?.image instanceof HTMLCanvasElement)back.push(rake(map,map.image,gone,stuff.filter(t=>!t.foot),floorOf(course),course.g))
 if(sand){rakedOver(sand,gone);back.push(()=>rakedOver(sand,[]))}
 repaint(sc)
 return ()=>{for(const f of back)f();repaint(sc)}
}
// A piece of ground: its middle, the way it lies, and half of it along that way and across.
export type Bed={x:number,v:number,d:readonly [number,number],far:number,wide:number}
type Floor={half:number,north:number,south:number}
export const bedOf=(g:Gate):Bed=>({x:g.p[0]+g.d[0]*g.l/2,v:g.p[1]+g.d[1]*g.l/2,d:g.d,far:g.l/2+deep+.9,wide:g.w/2+wings+.6})
const potOf=(t:Disc):Bed=>({x:t.x,v:-t.z,d:[0,1],far:t.r+.75,wide:t.r+.75})
const inside=(b:Bed,x:number,v:number)=>{const a=x-b.x,c=v-b.v;return abs(a*b.d[0]+c*b.d[1])<b.far&&abs(a*b.d[1]-c*b.d[0])<b.wide}
// The nearest ground of the same size on which nothing stands and nothing stood, so that no other
// fence lends its shade: half a stride before it or behind it, beside it, or a little further off.
export function fresh(b:Bed,taken:readonly Bed[],f:Floor):[number,number]{
 let best:[number,number]=[0,0],price=Infinity
 for(const m of [1,1.35,1.75,2.2])for(const [a,c] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
  const s=(2*b.far+.4)*a*m,t=(2*b.wide+.4)*c*m,dx=b.d[0]*s+b.d[1]*t,dv=b.d[1]*s-b.d[0]*t;let bad=0
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
   const x=b.x+dx+(b.d[0]*b.far*i+b.d[1]*b.wide*j)/3,v=b.v+dv+(b.d[1]*b.far*i-b.d[0]*b.wide*j)/3
   if(abs(x)>f.half-.8||v>f.north-.8||v<.8-f.south)bad+=3;else if(taken.some(q=>q!==b&&inside(q,x,v)))bad++
  }
  const value=bad+.02*hypot(dx,dv);if(value<price){price=value;best=[dx,dv]}
 }
 return best
}
// The shade at its feet is painted on the ground of the whole ring, 90 by 120 metres. Raked over
// with fresh ground, soft at the edges.
function rake(map:Texture,page:HTMLCanvasElement,gone:readonly Gate[],stuff:readonly Disc[],sand:Floor,stays:readonly Gate[]){
 const ctx=page.getContext('2d')!,k=page.width/90,kept:[ImageData,number,number][]=[],piece=document.createElement('canvas'),brush=piece.getContext('2d')!
 const fences=gone.map(bedOf),pots=stuff.map(potOf).filter(p=>!fences.some(b=>inside({...b,far:b.far-p.far,wide:b.wide-p.wide},p.x,p.v))),beds=[...fences,...pots],taken=[...beds,...stays.map(bedOf)]
 for(const b of beds){
  const wide=b.wide*k,far=b.far*k,x=(b.x+45)*k,y=(60-b.v)*k,reach=ceil(hypot(wide,far)),x0=max(0,floor(x-reach)),y0=max(0,floor(y-reach)),w=min(page.width-x0,2*reach),h=min(page.height-y0,2*reach);if(w<1||h<1)continue
  kept.push([ctx.getImageData(x0,y0,w,h),x0,y0])
  const [dx,dv]=fresh(b,taken,sand),ux=dx*k,uy=-dv*k,turn=Math.atan2(-b.d[1],b.d[0])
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
