import type {Group,Vector3} from 'three'
import {clip} from './mesh'
import {imprint} from './fence-light'

const width=576,stride=4

const cached=new WeakMap<Group,{key:string,grid:Float32Array}>()

// Sample each cell at 4 by 4 points so even the thinnest cables
// and glazing bars survive the filter. Write opaque members last.
// A longer throw or hazy glass calls for a wider penumbra.
export function roofShadow(frame:Group,sun:Vector3,passes=3,fabric?:{mesh:Group,opacity:number},extraRows=0){
 const key=`${sun.x},${sun.y},${sun.z},${passes},${fabric?.opacity??-1},${extraRows},${frame.children.length}`
 const prev=cached.get(frame)
 if(prev&&prev.key===key&&!fabric)return prev.grid
 const height=768+extraRows
 const full=width*stride
 const mask=new Uint8Array(full*height*stride)
 if(fabric)imprint(mask,full,sun,fabric.mesh,false,Math.round(fabric.opacity*255))
 imprint(mask,full,sun,frame)
 const n=width*height,a=new Float32Array(n),b=new Float32Array(n)
 const inv=1/(stride*stride*255)
 for(let j=0;j<height;j++){
  const rowOut=j*width,rowMask=j*stride*full
  for(let i=0;i<width;i++){
   let covered=0,off=rowMask+i*stride
   for(let k=0;k<stride;k++,off+=full){
    covered+=mask[off]+mask[off+1]+mask[off+2]+mask[off+3]
   }
   a[rowOut+i]=covered*inv
  }
 }
 for(let pass=0;pass<passes;pass++){
  for(let j=0;j<height;j++){
   const row=j*width,end=row+width-1
   b[row]=(a[row]+a[row]+a[row+1])/3
   for(let i=row+1;i<end;i++)b[i]=(a[i-1]+a[i]+a[i+1])/3
   b[end]=(a[end-1]+a[end]+a[end])/3
  }
  const lastRow=n-width
  for(let i=0;i<width;i++)a[i]=(b[i]+b[i]+b[i+width])/3
  for(let i=width;i<lastRow;i++)a[i]=(b[i-width]+b[i]+b[i+width])/3
  for(let i=lastRow;i<n;i++)a[i]=(b[i-width]+b[i]+b[i])/3
 }
 if(!fabric)cached.set(frame,{key,grid:a})
 return a
}

export function sampleRoof(grid:Float32Array,x:number,z:number){
 const height=grid.length/width
 const u=clip((x+45)*width/90-.5,0,width-1),v=clip((z+60)*width/90-.5,0,height-1)
 const i=Math.min(width-2,Math.floor(u)),j=Math.min(height-2,Math.floor(v))
 const k=j*width+i,s=u-i,t=v-j
 const v0=grid[k]+s*(grid[k+1]-grid[k])
 const v1=grid[k+width]+s*(grid[k+width+1]-grid[k+width])
 return v0+t*(v1-v0)
}
