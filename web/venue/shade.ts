import {liftOn} from '../wild-relief'
import * as T from 'three'
import {Course} from '../../content/courses'
import {arenaLight} from '../arena-light'
import {canvasTexture,clip} from '../mesh'
import {barrelLight,barrelShade,contactShade,soleLight,soleShade,soleSpan} from '../sun'
import {cos,field,pi,plane,sin} from './kit'

// The soft dark under the horse and under each hoof.
export function contactShadows(sc:T.Scene,c:Course,ring:boolean,court:boolean){
 const shoe=canvasTexture(64,64,ctx=>{let gradient=ctx.createRadialGradient(32,32,1,32,32,32);gradient.addColorStop(0,'#18100adc');gradient.addColorStop(.47,'#2e190d88');gradient.addColorStop(1,'#44291500');ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64)})
 const diffuse=ring?canvasTexture(96,128,ctx=>{
  const pixels=ctx.createImageData(96,128)
  for(let y=0;y<128;y++)for(let x=0;x<96;x++){
   const fraction=barrelShade((63.5-y)*5.8/128,(x-47.5)*4.4/96)
   pixels.data[4*(96*y+x)+3]=Math.round(255*fraction)
  }
  ctx.putImageData(pixels,0,0)
 }):undefined
 const soles=ring?[false,true].map(fore=>canvasTexture(96,112,ctx=>{
  const pixels=ctx.createImageData(96,112)
  for(let y=0;y<112;y++)for(let x=0;x<96;x++){
   const shade=soleShade(fore,(55.5-y)*soleSpan.length/112,(x-47.5)*soleSpan.width/96)
   pixels.data[4*(96*y+x)+3]=Math.round(255*shade)
  }
  ctx.putImageData(pixels,0,0)
 })):undefined
 const marks=[0,1,2,3,4].map(i=>{
  const body=i===4,sky=body&&diffuse
  const mat=new T.MeshBasicMaterial({map:sky||soles?.[i%2]||shoe,transparent:true,depthWrite:false})
  const o=plane(sc,mat,body?sky?4.4:2.3:soles?soleSpan.width:.321,body?sky?5.8:3.3:soles?soleSpan.length:.364,0,0,0)
  o.name=body?'Body shade':'Shoe shade '+i
  o.rotation.order='YXZ';o.rotation.x=-pi/2
  return o
 })
 const base=arenaLight(c.circuit?.site??0,c.night)
 return (s:Float32Array,shoes?:number[])=>{
  // Where the shader works it out from the bones, see web/light/contact.ts.
  if(sc.userData.contact){for(const o of marks)o.visible=false;return}
  const x=s[1],z=-s[2],dx=sin(s[3]),dz=cos(s[3])
  marks.forEach((o,i)=>{
   let a=i===4?0:s[48+i*4],b=i===4?0:s[50+i*4],u=x+dx*a+dz*b,v=z-dz*a+dx*b
   const height=field(c,u,v)+liftOn(c,u,-v)
   o.position.set(u,height+(c.mode===2?.062:.006),v)
   o.rotation.y=-s[3]
   let opacity=i===4?.27*(1-clip(s[17]/.65))**2:contactShade(s[33]+s[49+i*4]-height)
   if(i<4&&soles){
    const light=soleLight(i%2===1,s[33]+s[49+i*4]-height,s[51+i*4])
    const yaw=-s[3]+(shoes?.[i]??0)
    o.rotation.y=yaw
    o.position.set(u-sin(yaw)*light.offset,height+(court?.014:.006),v-cos(yaw)*light.offset)
    o.scale.set(light.across,light.along,1)
    opacity=light.opacity
   }
   if(i===4&&diffuse){
    const incident=(base(x,z)+base(x+.78*dx,z-.78*dz)+base(x-.78*dx,z+.78*dz))/3
    const light=barrelLight(s[16],incident)
    o.scale.set(light.scale,light.scale,1)
    if(court)o.position.y=.014
    opacity=light.opacity
   }
   ;(o.material as T.MeshBasicMaterial).opacity=opacity
   o.visible=opacity>0
  })
 }
}
