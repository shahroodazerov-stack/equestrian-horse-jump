// The drawn ground of a ring: short grass or groomed sand.
import * as T from 'three'
import {kept} from '../engine/kept'
import {canvasTexture,rand} from '../mesh'
import {sin} from './kit'
// The ring is built from the same seeded pixels every time. Reuse the
// canvas only. Each surface still owns its sampler, tiling and GPU lifetime.
export let grassTile:HTMLCanvasElement|undefined
const tiles=new Map<string,HTMLCanvasElement>()
export function soil(sand:boolean,xc:boolean){
 const r=rand();let painted=false
 const grass=!sand&&!xc,kind=sand?'sand':xc?'track':'grass',old=tiles.get(kind)
 const tex=old?new T.CanvasTexture(old):canvasTexture(1024,1024,c=>{
  const all=kept('floor '+kind,()=>{paint(c);return c.getImageData(0,0,1024,1024).data});if(!painted){const d=c.createImageData(1024,1024);d.data.set(all);c.putImageData(d,0,0)}
 })
 function paint(c:CanvasRenderingContext2D){
  painted=true
  let d=c.createImageData(1024,1024)
  // Give the short grass a natural, tileable fleck. Randomise each
  // octave independently, with no sinusoidal checker at riding distance.
  function grain(n:number){
   const a=Float32Array.from({length:n*n},()=>r()-.5),mask=n-1
   return (x:number,y:number)=>{
    const u=x*n/1024,v=y*n/1024,i=u|0,j=v|0
    const left=i&mask,right=(i+1)&mask,top=(j&mask)*n,down=((j+1)&mask)*n
    const dx=u-i,dy=v-j
    return ((1-dx)*a[top+left]+dx*a[top+right])*(1-dy)+((1-dx)*a[down+left]+dx*a[down+right])*dy
   }
  }
  const clump=[grain(16),grain(64),grain(256)]
  for(let i=0;i<1024*1024;i++){
   let x=i%1024,y=i>>10,t=
    (r()-.5)*.46+.046*clump[0](x,y)+.109*clump[1](x,y)+.19*clump[2](x,y)
   if(sand){
    // 1.75 m repeat. Fine parallel teeth wander inside wider groomer passes.
    const a=.00613592315*x,b=.00613592315*y
    const phase=31*a+.41*sin(b)+.081*sin(9*b+3*a)
    t=.78*t+.022*sin(phase)+.009*sin(2*phase+.41)
   }
   const col=sand?[218,186,143]:xc?[162,145,84]:[111,139,65]
   for(let k=0;k<3;k++)d.data[4*i+k]=col[k]*(1+t)
   d.data[4*i+3]=255
  }
  c.putImageData(d,0,0)
  for(let i=0;i<50000;i++){
   let x=r()*1024,y=r()*1024
   c.fillStyle=r()>.52?'#f5db9635':'#2a301e32';c.fillRect(x,y,1.2,sand?1.5:2+r()*4)
  }
 }
 tiles.set(kind,tex.image)
 if(grass)grassTile=tex.image
 tex.colorSpace=T.SRGBColorSpace
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8;return tex
}
