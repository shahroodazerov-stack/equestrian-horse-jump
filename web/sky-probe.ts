import * as T from 'three'

const WIDTH=256,HEIGHT=WIDTH/2
const elY=new Float32Array(HEIGHT),elR=new Float32Array(HEIGHT),elTan=new Float32Array(HEIGHT)
for(let j=0;j<HEIGHT;j++){
 const el=((j+.5)/HEIGHT-.5)*Math.PI
 elY[j]=Math.sin(el);elR[j]=Math.cos(el);elTan[j]=elY[j]/elR[j]
}
const srgbToLinear=new Float32Array(256)
{
 const tmp=new T.Color()
 for(let i=0;i<256;i++){tmp.setRGB(i/255,0,0,T.SRGBColorSpace);srgbToLinear[i]=tmp.r}
}
const probeCache=new Map<string,Uint16Array>()

// Reuse the exact dome and the outermost row of each mountain strip.
// The upper half follows Three's longitude convention, which runs in
// the opposite direction from SphereGeometry's horizontal texture axis.
export function terrainLight(sky:T.Group,court:boolean,sun:T.Vector3){
 const width=WIDTH,height=HEIGHT
 const dome=sky.getObjectByName('Cloud layer') as T.Mesh<T.BufferGeometry,T.MeshBasicMaterial>
 const image=dome.material.map!.image as {data:Uint8Array,width:number,height:number}
 const slopes=sky.children.filter(o=>o.name.startsWith('Distant ridge ')).map(o=>{
  const geo=(o as T.Mesh).geometry
  return {p:geo.attributes.position,c:geo.attributes.color,count:o.userData.meridian/6+1}
 })
 const key=sun.clone().normalize()
 const cacheKey=`${court?1:0}:${key.x.toFixed(4)},${key.y.toFixed(4)},${key.z.toFixed(4)}:${image.width}x${image.height}:${slopes.length}:${dome.material.map!.uuid}`
 let out=probeCache.get(cacheKey)
 if(!out){
  out=new Uint16Array(4*width*height)
  const half=T.DataUtils.toHalfFloat,hill=new T.Color()
  const direct=new T.Color(0xfff1d8),floor=new T.Color(court?0xe2c599:0xab975f)
  const grass=new T.Color(0x6f783c)
  const halfOne=half(1),pData=image.data,imgW=image.width,imgH=image.height
  const kx=key.x,ky=key.y,kz=key.z
  const fr=floor.r,fg=floor.g,fb=floor.b,gr=grass.r,gg=grass.g,gb=grass.b
  const dr=direct.r,dg=direct.g,db=direct.b
  for(let i=0;i<width;i++){
   const u=(i+.5)/width,a=(u-.5)*2*Math.PI,x=Math.cos(a),z=Math.sin(a)
   const ix=Math.floor((1-u)*imgW)
   const t=(Math.atan2(x,z)/(2*Math.PI)+1)%1
   let edge=0
   for(let s=0;s<slopes.length;s++){
    const {p,c,count}=slopes[s]
    const j=Math.round(t*(p.count/count-1))*count+count-1
    const h=(p.getY(j)-1.7)/Math.hypot(p.getX(j),p.getZ(j))
    if(h>edge){edge=h;hill.fromBufferAttribute(c,j)}
   }
   const hr=hill.r,hg=hill.g,hb=hill.b
   const stand=Math.min(20/Math.abs(x),40/Math.abs(z))
   const standLimit=x<0?7.1:4.5
   const gap=stand*Math.abs(x)<10&&z>0
   const standShade=gap?.78:.42+.18*Math.cos(32*a)
   const grassCos=Math.cos(6*a)
   for(let j=0;j<height;j++){
    const y=elY[j],r=elR[j],angle=elTan[j],k=4*(j*width+i)
    let rr:number,rg:number,rb:number
    if(y<0){
     rr=fr;rg=fg;rb=fb
     if(!court){const mix=.19+.17*grassCos*r;rr+=(gr-rr)*mix;rg+=(gg-rg)*mix;rb+=(gb-rb)*mix}
     const s=.31+.21*(-y);rr*=s;rg*=s;rb*=s
    }else if(court&&1.7+angle*stand<standLimit){
     // Shaded seating behind pale railings. Keep the short end open.
     rr=hr*standShade;rg=hg*standShade;rb=hb*standShade
    }else if(angle<edge){
     rr=hr*.72;rg=hg*.72;rb=hb*.72
    }else{
     const iy=Math.floor((j+.5-height/2)*imgH/(height/2))
     const n=(iy*imgW+ix)*4
     // The directional key already supplies the sun. Limit the probe
     // to skylight and a soft aureole around it.
     const alignment=Math.max(0,kx*r*x+ky*y+kz*r*z)
     const glow=alignment>0?2.8*alignment**84:0
     rr=srgbToLinear[pData[n]]*1.08+dr*glow
     rg=srgbToLinear[pData[n+1]]*1.08+dg*glow
     rb=srgbToLinear[pData[n+2]]*1.08+db*glow
    }
    out[k]=half(rr);out[k+1]=half(rg);out[k+2]=half(rb);out[k+3]=halfOne
   }
  }
  if(probeCache.size>=2){const first=probeCache.keys().next().value;if(first!==undefined)probeCache.delete(first)}
  probeCache.set(cacheKey,out)
 }
 const tex=new T.DataTexture(out,width,height,T.RGBAFormat,T.HalfFloatType)
 tex.mapping=T.EquirectangularReflectionMapping
 tex.minFilter=tex.magFilter=T.LinearFilter
 tex.colorSpace=T.LinearSRGBColorSpace
 tex.name=court?'Dressage sky':'Attica sky'
 tex.needsUpdate=true
 return tex
}
