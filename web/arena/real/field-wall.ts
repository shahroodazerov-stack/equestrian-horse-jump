// The wall of field stones that stands in the grass of Falsterbo all year (0161 of the gallery): four metres of round grey and
// yellow stones out of the moraine, laid in lime and long since full of soil and moss. The surface is a scanned wall
// (tools/assets/field-wall.py); its depth is the shape of the mesh, so that the edge of each stone breaks the outline and throws a shadow.
import * as T from 'three'
import {picture} from '../../view/textures'
import type {Face} from '../joinery'
import {depth,high,wide} from './field-wall-form'

const {min,max,sin,PI}=Math
let look:T.MeshStandardMaterial|undefined
function surface(){
 if(look)return look
 const m=look=new T.MeshStandardMaterial({name:'Field stones',color:0x8d8371,roughness:.93,metalness:0});m.userData.kept=true
 if(typeof Image!=='undefined')void Promise.all([picture('arena/fieldwall',{srgb:true,anisotropy:8}),picture('arena/fieldwall-n',{anisotropy:4})]).then(([a,b])=>{m.map=a;m.normalMap=b;m.normalScale.setScalar(1.15);m.color.set(0xffffff);m.needsUpdate=true}).catch(e=>console.warn('fieldwall: '+e))
 return m
}
let form:Uint8Array|undefined
const deep=()=>form??=Uint8Array.from(atob(depth),c=>c.charCodeAt(0))
export function fieldWall(root:T.Object3D,f:Face,low:boolean,o:{half?:number,high?:number,thick?:number}={}){
 const W=o.half??2.02,H=o.high??.93,D=(o.thick??.52)/2,d=deep(),columns=low?46:wide,front=low?9:36,over=low?3:9,rich=.085
 // How far the stone at a point of the sheet stands out, -.5 to .5. x runs over four metres, y over two from the top.
 const at=(x:number,y:number)=>{const u=min(.9999,max(0,x/4))*(wide-1),v=min(.9999,max(0,y/2))*(high-1),i=Math.floor(u),j=Math.floor(v),s=u-i,t=v-j,q=(a:number,b:number)=>d[min(high-1,b)*wide+min(wide-1,a)];return ((q(i,j)*(1-s)+q(i+1,j)*s)*(1-t)+(q(i,j+1)*(1-s)+q(i+1,j+1)*s)*t)/255-.5}
 const line:{p:[number,number,number][],v:number,turned:boolean,twin?:boolean}[]=[]
 const lid=(u:number)=>H+.022*sin(u*2.3+1)+.014*sin(u*6.1)
 const face=(s:1|-1)=>{for(let j=0;j<=front;j++){
  const k=s>0?front-j:j,down=k/front,row=(s>0?0:1)+down*.96,p:[number,number,number][]=[]
  for(let i=0;i<columns;i++){const x=4*i/(columns-1),u=-W+2*W*i/(columns-1),q=at(s>0?x:4-x,row),y=lid(u)*(1-down)-.05*down,soft=min(1,down*7),stone=q*rich*(.35+.65*soft)
   p.push([u,y+(down<.12?(1-down/.12)*.05*at(x,s>0?.05:1.05):0),s*(D+.05*down+stone-.030*(1-soft)*(1-soft))])}
  line.push({p,v:row,turned:s<0})}}
 face(1)
 for(let j=0;j<=over;j++){const t=j/over,p:[number,number,number][]=[];for(let i=0;i<columns;i++){const x=4*i/(columns-1),u=-W+2*W*i/(columns-1),bell=sin(PI*t),a=line[front].p[i];p.push([u,(j===0?a[1]:lid(u)+.05*at(x,j===over?1.05:.05)*(1-bell)+bell*(.018+.05*at(x,1.3+.5*t))),D-.030-2*(D-.030)*t+(j===0?a[2]-(D-.030):0)])}line.push({p,v:1.3+.5*t,turned:false,twin:true})}
 face(-1)
 // The top begins and ends where the faces do.
 const join=front+1+over,b=line[join+1].p;line[join].p=b.map(q=>[...q] as [number,number,number])
 const rows=line.length,pos:number[]=[],uv:number[]=[],idx:number[]=[]
 for(const r of line)r.p.forEach((q,i)=>{const w=f.at(q[0],q[1],q[2]);pos.push(...w);uv.push(r.turned?1-i/(columns-1):i/(columns-1),1-r.v/2)})
 for(let j=0;j+1<rows;j++){if(j===front||j===join)continue;for(let i=0;i+1<columns;i++){const a=j*columns+i,e=a+columns;idx.push(a,a+1,e,a+1,e+1,e)}}
 // The two ends, behind the posts.
 for(const i of [0,columns-1]){const own=pos.length/3,n=rows;for(let j=0;j<n;j++){const a=3*(j*columns+i);pos.push(pos[a],pos[a+1],pos[a+2]);uv.push(.1+.12*line[j].p[i][2],1-(1-line[j].p[i][1])/2)}
  for(let j=1;j+1<n;j++)i?idx.push(own,own+j,own+j+1):idx.push(own,own+j+1,own+j)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 // Two rows lie in one place where the faces meet the top: one normal for both.
 const N=g.getAttribute('normal') as T.BufferAttribute,a=new T.Vector3(),c=new T.Vector3();for(const j of [front,join])for(let i=0;i<columns;i++){const p=j*columns+i,q=p+columns;a.fromBufferAttribute(N,p).add(c.fromBufferAttribute(N,q)).normalize();N.setXYZ(p,a.x,a.y,a.z);N.setXYZ(q,a.x,a.y,a.z)}
 const m=new T.Mesh(g,surface());m.name='Wall of field stones';m.castShadow=m.receiveShadow=true;const to=new T.Group();to.name=m.name;to.add(m);root.add(to)
 return m
}
