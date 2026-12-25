// The rug of a last show: one cloth from the withers to the tail with the name of the horse
// on both sides. It lies folded over the withers first and is drawn back over the quarters.
import * as T from 'three'
import {rug} from '../../show/honour/rug'
import {clip} from './body'
export type Words={name:string,place:string,years:string}
export const dyes=['#14233f','#123527','#5b101b','#1c1d21']
export function cloth(horse:T.SkinnedMesh,w:Words,turn=0){
 const made=rug(horse,w.name,w.place,turn,.40,c=>{
  // Dark wool, one band and one cord. The name as large as it goes.
  c.fillStyle=dyes[turn%dyes.length];c.fillRect(0,0,2048,1024)
  c.fillStyle='#e6e0d0';c.fillRect(0,972,2048,52);c.fillRect(0,0,34,1024);c.fillRect(2014,0,34,1024)
  c.strokeStyle='#e6e0d0';c.lineWidth=5;c.strokeRect(66,-60,1916,1006)
  c.fillStyle='#f1ecdf';c.textAlign='center';c.textBaseline='middle'
  const fit=(t:string,y:number,size:number,wide:number,space:number,font:string)=>{c.letterSpacing=space+'px';c.font=font.replace('#',String(size));const k=c.measureText(t).width;if(k>wide)c.font=font.replace('#',String(size*wide/k));c.fillText(t,1100,y)}
  fit(w.name.toLocaleUpperCase(),560,290,1500,14,'600 #px "Besley",Georgia,serif')
  fit(w.place,770,92,1400,4,'500 #px "Archivo Variable",Arial,sans-serif');fit(w.years,868,66,1400,4,'500 #px "Archivo Variable",Arial,sans-serif')
 });if(!made)return
 // The other side of it is plain wool, and that is what one sees where it lies folded.
 // The triangles look inwards, see rug.ts.
 const m=made.root.material as T.MeshPhysicalMaterial;m.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nif(gl_FrontFacing)diffuseColor.rgb=vec3(.30,.27,.21);')};m.customProgramCacheKey=()=>'last-rug'
 const {root,columns,rows}=made,g=root.geometry,p=g.getAttribute('position') as T.BufferAttribute,full=(p.array as Float32Array).slice(),back=full.slice(),index=g.index!,half=index.count/2
 // Column by column on both sides at once, so that a part of the list is a part of the rug.
 const list=new (index.array.constructor as Uint32ArrayConstructor)(index.count),per=rows*6;for(let c=0;c<columns;c++)for(let k=0;k<per;k++){list[2*c*per+k]=index.getX(c*per+k);list[(2*c+1)*per+k]=index.getX(half+c*per+k)}
 g.setIndex(new T.BufferAttribute(list,1))
 const at=(side:number,c:number,r:number)=>side*(columns+1)*(rows+1)+c*(rows+1)+r
 // The part that is not drawn back yet lies in folds over the edge.
 function spread(k:number){
  const edge=clip(k)*columns,left=columns-edge
  for(const side of [0,1])for(let c=0;c<=columns;c++)for(let r=0;r<=rows;r++){
   const o=at(side,c,r)*3;if(c<=edge){back.set(full.subarray(o,o+3),o);continue}
   // Turned back over what lies there already, and over and over again as long as that is short.
   const over=c-edge,lay=Math.max(1,Math.min(edge+.5,left)),turn=over/lay,n=Math.floor(turn),f=turn-n,e=edge-(n%2?1-f:f)*lay,q=clip(e,0,columns),i=Math.floor(Math.min(columns-1,q)),u=q-i,a=at(side,i,r)*3,b=at(side,i+1,r)*3,up=.013*(n+1)*Math.min(1,left/3)+.012*Math.sin(Math.PI*f)
   const y=full[a+1]+(full[b+1]-full[a+1])*u,z=full[a+2]+(full[b+2]-full[a+2])*u,v=r/rows
   back[o]=full[a]+(full[b]-full[a])*u;back[o+1]=y+up*(1-v);back[o+2]=z+Math.sign(z||(side?1:-1))*up*(.3+.9*v)
  }
  p.array.set(back);p.needsUpdate=true;g.computeVertexNormals()
 }
 return {root,spread,drop:made.drop}
}
// The same cloth folded, as it is carried over two arms.
export function parcel(turn=0){
 const wide=.56,deep=.40,layers=4,g=new T.BufferGeometry(),at:number[]=[],tri:number[]=[],n=14
 // One long strip, over and back, a little out of line at every fold.
 const line:[number,number][]=[];for(let l=0;l<layers;l++)for(let i=0;i<=n;i++){const t=i/n,u=l%2?1-t:t,bend=Math.sin(Math.PI*t);line.push([(u-.5)*deep*(1-.02*l),l*.030+.004*bend])}
 for(const [x,y] of line)for(let k=0;k<=6;k++){const z=(k/6-.5)*wide,hang=-.055*Math.abs(k/3-1)**2.4;at.push(x,y+hang+.004*Math.sin(k*2.1+x*20),z)}
 for(let i=0;i<line.length-1;i++)for(let k=0;k<6;k++){const a=i*7+k,b=a+7;tri.push(a,a+1,b,b,a+1,b+1)}
 g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setIndex(tri);g.computeVertexNormals()
 const m=new T.MeshPhysicalMaterial({color:dyes[turn%dyes.length],roughness:.85,sheen:.6,sheenRoughness:.6,sheenColor:new T.Color(.35,.33,.30),side:T.DoubleSide}),o=new T.Mesh(g,m)
 o.name='Folded rug';o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false
 return {root:o,drop(){o.removeFromParent();g.dispose();m.dispose()}}
}
