import * as T from 'three'
import type {P} from '../content/courses'
import {canvasTexture,clip} from './mesh'
import {chalk,pressed,strip,type Earth} from './pressed'

// The way to ride, for whoever still needs it: a strip of the ground itself, raked or trodden, that
// begins some metres ahead of the horse. With the high contrast it is pairs of white marks. The active section
// follows the planner's route index so a crossing never shows two lines.
// `ground` is the height of open country at a place. Out there one looks further ahead, and the
// strip is wider and lies on the grass and not in it.
type Ground=(x:number,v:number)=>number
export function lane(sc:T.Scene,ground?:Ground,earth:Earth=ground?'grass':'sand'){
 const own=trodden(sc,earth,ground),white=marks(sc,ground)
 return (p?:P[],j=0)=>{own(chalk.on?undefined:p,j);white(chalk.on?p:undefined,j)}
}
const across=4
function trodden(sc:T.Scene,earth:Earth,ground?:Ground){
 // Metres from one row to the next, how far one sees it, how broad it is, and after how many metres the canvas begins again.
 const step=ground?1.5:.7,far=ground?72:38,broad=ground?2.3:1.34,tile=2*broad,rows=Math.ceil((far+4)/step)+2,n=(across+1)*(rows+1)
 const g=new T.PlaneGeometry(1,1,across,rows),pos=g.attributes.position as T.BufferAttribute,uv=g.attributes.uv as T.BufferAttribute,fade=new T.BufferAttribute(new Float32Array(n),1);g.setAttribute('fade',fade)
 const map=strip(earth);map.wrapT=T.RepeatWrapping
 const mesh=new T.Mesh(g,pressed(map));mesh.name='The way';mesh.visible=false;mesh.frustumCulled=false;mesh.renderOrder=1;sc.add(mesh)
 let path:P[]|undefined,length:number[]=[]
 return (p?:P[],j=0)=>{
  mesh.visible=!!p;if(!p)return
  if(path!==p){path=p;length=[0];for(let i=1;i<p.length;i++)length.push(length[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))}
  const base=length[j]||0,end=length[length.length-1],first=Math.floor(base/step)*step;let i=Math.max(1,j),k=0
  for(let r=0;r<=rows;r++){
   const d=Math.min(end,Math.max(0,first+r*step));while(i<p.length-1&&length[i]<d)i++
   const a=p[i-1],b=p[i],l=length[i]-length[i-1]||1,t=(d-length[i-1])/l,x=a[0]+(b[0]-a[0])*t,v=a[1]+(b[1]-a[1])*t
   // The direction of a longer piece, so that no corner of the line folds the strip.
   const q=p[Math.max(0,i-3)],e=p[Math.min(p.length-1,i+2)],m=Math.hypot(e[0]-q[0],e[1]-q[1])||1,dx=(e[0]-q[0])/m,dv=(e[1]-q[1])/m
   // It comes in the distance, and is gone when he is on it.
   const seen=first+r*step>end?0:clip((base+far-d)/16)*clip((d-base-2.2)/3.4)
   for(let c=0;c<=across;c++,k++){const o=(c/across-.5)*broad,u=x+dv*o,w=v-dx*o;pos.setXYZ(k,u,ground?ground(u,w)+.07:.01,-w);uv.setXY(k,c/across,d/tile);fade.setX(k,seen)}
  }
  pos.needsUpdate=uv.needsUpdate=fade.needsUpdate=true
 }
}
function marks(sc:T.Scene,ground?:Ground){
 const step=ground?2.4:1.17,far=ground?72:35,big=ground?1.9:1,beside=ground?1.25:.96
 const stamp=canvasTexture(64,96,c=>{
  c.fillStyle='#fffad7'
  for(let n=0;n<5;n++){c.globalAlpha=.26;c.fillRect(4+n*3,5+n*4,56-n*6,86-n*8)}
 })
 const material=new T.MeshBasicMaterial({map:stamp,transparent:true,depthWrite:false,opacity:.81,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(.154,.37).rotateX(-Math.PI/2),material,92)
 mesh.name='Approach marks';mesh.visible=false;mesh.frustumCulled=false
 sc.add(mesh)
 let path:P[]|undefined,length:number[]=[]
 const mat=new T.Matrix4(),tone=new T.Color()
 return (p?:P[],j=0)=>{
  mesh.visible=!!p
  if(!p)return
  if(path!==p){
   path=p;length=[0]
   for(let i=1;i<p.length;i++)length.push(length[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))
  }
  const base=length[j]||0
  let i=Math.max(1,j),n=0
  while(i>1&&length[i-1]>base-5)i--
  for(let d=Math.max(0,Math.ceil((base-5)/step)*step);d<=base+far;d+=step){
   while(i<p.length&&length[i]<d)i++
   if(i>=p.length)break
   const a=p[i-1],b=p[i],l=length[i]-length[i-1]
   if(l<.001)continue
   const dx=(b[0]-a[0])/l,dv=(b[1]-a[1])/l,t=d-length[i-1],fade=clip((far-d+base)/12)*clip((d-base+5)/3)
   if(fade<=0)continue
   for(const side of [-beside,beside]){
    const x=a[0]+dx*t+side*dv,v=a[1]+dv*t-side*dx
    mat.makeRotationY(-Math.atan2(dx,dv)).scale(new T.Vector3(fade*big,1,fade*big))
    mesh.setMatrixAt(n,mat.setPosition(x,ground?ground(x,v)+.09:.008,-v))
    mesh.setColorAt(n++,tone.setScalar(.74+.26*fade))
   }
  }
  mesh.count=n;mesh.instanceMatrix.needsUpdate=true
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
 }
}
