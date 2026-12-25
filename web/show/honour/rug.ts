// The rug of the winner: a sheet over the loins and quarters, from behind the saddle to
// the root of the tail. It is cut on the horse that wears it. Every section is the
// outline of the body with its hollows spanned, falls straight down from the widest
// place, and goes with the pelvis, so the thigh moves under it and not through it.
import * as T from 'three'
import {canvasTexture,clip,mix} from '../../mesh'
const {sin,hypot,max,min,exp,floor}=Math
// Front edge behind the saddle cloth, back edge at the dock and on the side, hem.
const front=-.352,dock=-.765,back=-.885,hem=1.06
// Metres between cloth and coat.
const loose=.024
const every=.02,rows=16,columns=26
type Point=[z:number,y:number]
// The half of a section, from the back down to the hem, in equal steps.
function section(list:Point[]):Point[]|undefined{
 if(list.length<6)return
 // The outer hull of the points, seen from the inside of the horse.
 const top=max(...list.map(p=>p[1])),all=[[0,top] as Point,...list].sort((a,b)=>a[0]-b[0]||b[1]-a[1]),hull:Point[]=[]
 for(const p of all){
  while(hull.length>1){const [a,b]=hull.slice(-2);if((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>=0)hull.pop();else break}
  hull.push(p)
 }
 const wide=hull.at(-1)!,line:Point[]=[...hull,[wide[0]+.012,min(hem,wide[1]-.01)]].map(([z,y])=>[z,y]),long=[0]
 for(let i=1;i<line.length;i++)long[i]=long[i-1]+hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1])
 return Array.from({length:rows+1},(_,k)=>{
  const d=long.at(-1)!*k/rows;let i=1;while(i<line.length-1&&long[i]<d)i++
  const t=clip((d-long[i-1])/((long[i]-long[i-1])||1)),a=line[i-1],b=line[i],nz=-(b[1]-a[1]),ny=b[0]-a[0],n=hypot(nz,ny)||1
  return [mix(a[0],b[0],t)+nz/n*loose,mix(a[1],b[1],t)+ny/n*loose] as Point
 })
}
const dyes=['#14233f','#123527','#5b101b','#17181b']
// `ahead` is how far ahead it begins: the rug of a last show covers a back without a saddle.
export function rug(horse:T.SkinnedMesh,title:string,place:string,turn=0,ahead=front,paint?:(c:CanvasRenderingContext2D)=>void){
 const p=horse.geometry.getAttribute('position'),index=horse.geometry.getAttribute('skinIndex'),weight=horse.geometry.getAttribute('skinWeight'),n=Math.round((ahead-back)/every)+5,cuts:Point[][]=Array.from({length:n},()=>[]),ridge:{y:number,i:number}[]=Array.from({length:n},()=>({y:-1,i:0}))
 const from=ahead+2*every
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=Math.abs(p.getZ(i)),k=(from-x)/every;if(k<-1||k>n||y<hem-.02)continue
  for(const j of [floor(k),floor(k)+1])if(j>=0&&j<n){cuts[j].push([z,y]);if(z<.03&&y>ridge[j].y)ridge[j]={y,i}}
 }
 const raw=cuts.map(section),known=raw.map((_,i)=>raw[i]??raw.slice(0,i).reverse().find(Boolean)??raw.find(Boolean))
 if(!known[0])return
 // Cloth does not follow every muscle.
 const soft=known.map((_,j)=>Array.from({length:rows+1},(_,k)=>{let z=0,y=0,w=0;for(let d=-3;d<=3;d++){const q=known[min(n-1,max(0,j+d))]![k],f=exp(-d*d/4);z+=q[0]*f;y+=q[1]*f;w+=f}return [z/w,y/w] as Point}))
 const at:number[]=[],uv:number[]=[],si:number[]=[],sw:number[]=[],tri:number[]=[]
 for(const side of [-1,1]){
  const base=at.length/3
  for(let c=0;c<=columns;c++)for(let r=0;r<=rows;r++){
   const v=r/rows,u=c/columns,end=mix(dock,back,clip((v-.12)/.3)**2*(3-2*clip((v-.12)/.3))),x=mix(ahead,end,u),k=(from-x)/every,j=min(n-2,max(0,floor(k))),t=clip(k-j),a=soft[j][r],b=soft[j+1][r]
   // Small folds towards the hem.
   const fall=clip((v-.45)/.55),fold=.006*fall*sin(x*46+side)*sin(x*17)
   at.push(x-.010*fall*sin(x*31),mix(a[1],b[1],t),side*(mix(a[0],b[0],t)+fold+.004*fall))
   uv.push(side<0?u:1-u,1-v)
   const q=ridge[min(n-1,max(0,Math.round(k)))];for(let m=0;m<4;m++){si.push(index.getComponent(q.i,m));sw.push(weight.getComponent(q.i,m))}
   if(c<columns&&r<rows){const o=base+c*(rows+1)+r,w=o+rows+1;if(side<0)tri.push(o,w,o+1,o+1,w,w+1);else tri.push(o,o+1,w,o+1,w+1,w)}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));g.setIndex(tri);g.computeVertexNormals()
 // Both halves share the line along the back, and so the light on it.
 const N=g.getAttribute('normal');for(let c=0;c<=columns;c++){const a=c*(rows+1),b=(columns+1)*(rows+1)+a,x=(N.getX(a)+N.getX(b))/2,y=(N.getY(a)+N.getY(b))/2,l=hypot(x,y)||1;for(const i of [a,b])N.setXYZ(i,x/l,y/l,0)}
 const map=canvasTexture(paint?2048:1024,1024,c=>{
  if(paint){paint(c);return}
  c.fillStyle=dyes[turn%dyes.length];c.fillRect(0,0,1024,1024)
  // Binding along the edges, a cord inside it, and the words in thread.
  c.strokeStyle='#c39a3d';c.lineWidth=44;c.beginPath();c.moveTo(0,1002);c.lineTo(1024,1002);c.stroke();c.lineWidth=34;for(const x of [10,1014]){c.beginPath();c.moveTo(x,0);c.lineTo(x,1024);c.stroke()}
  c.strokeStyle='#e8dcb8';c.lineWidth=5;c.strokeRect(52,-40,920,1000)
  c.fillStyle='#e9d9a6';c.textAlign='center';c.textBaseline='middle'
  const fit=(text:string,y:number,size:number)=>{c.font=`600 ${size}px Georgia,serif`;const w=c.measureText(text).width;if(w>660)c.font=`600 ${size*660/w}px Georgia,serif`;c.fillText(text,512,y)}
  fit(title,600,120);fit(place,725,88)
 })
 map.anisotropy=8
 const m=new T.MeshPhysicalMaterial({map,roughness:.82,sheen:.6,sheenRoughness:.6,sheenColor:new T.Color(.35,.33,.30),side:T.DoubleSide}),o=new T.SkinnedMesh(g,m)
 o.name='Winner rug';o.bind(horse.skeleton,new T.Matrix4());o.frustumCulled=false;o.castShadow=o.receiveShadow=true
 return {root:o,columns,rows,drop(){o.removeFromParent();g.dispose();map.dispose();m.dispose()}}
}
