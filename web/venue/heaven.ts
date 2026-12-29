// The sky above a place, its horizon and the glare around the sun.
import * as T from 'three'
import {stops} from '../../content/circuit'
import {Course} from '../../content/courses'
import {photographed} from '../daylit'
import {horizon} from '../land'
import {spotFor} from '../light/places'
import {canvasTexture,group} from '../mesh'
import {atmosphere} from '../weather'
import {illumination} from './illumination'
export function heaven(sc:T.Scene,c:Course,performanceMode:boolean,photo:ReturnType<typeof photographed>){
 const xc=c.mode===2
 // Atmosphere is fixed to the camera horizontally. Ridges are independently shaded strips.
 const sky=group(sc)
 const night=c.night,light=illumination(c),axis=light.sun.clone().normalize()
 const surveyed=!!photo&&horizon(sky,c,photo.plate,photo.rig,light.sun,performanceMode)
 // Out of a hall built as it is nobody sees a hill or a cloud: neither is made.
 const sealed=!c.home&&!!stops[c.circuit?.site??0]?.hall
 // At six in summer nobody has switched the lamps on yet.
 sc.userData.dusk=!!spotFor(c)?.lamps
 if(sealed)sky.userData.horizon=true
 else atmosphere(sky,c.circuit?.site??0,night,light,performanceMode,photo,!surveyed&&!c.land&&c.circuit?.site!==5)
 // Continue the field haze up the three hills behind the new tree line.
 // Keep the solar disc and the cloud layer clear of terrain fog.
 if(xc)for(const part of sky.children)if(part instanceof T.Mesh&&(part.name.startsWith('Distant ridge ')||part.name==='Lower mountain woodland'))part.material.fog=true
 if(!photo&&!night&&!light.soft&&!sealed){
  const haze=canvasTexture(256,256,ctx=>{
   const glow=ctx.createRadialGradient(128,128,0,128,128,128)
   for(const [q,col] of [[0,'#ffffff'],[.048,'#fffce3'],[.061,'#ffeed497'],[.22,'#ffe6bf54'],[1,'#ffbb8200']] as const)glow.addColorStop(q,col)
   ctx.fillStyle=glow;ctx.fillRect(0,0,256,256)
  })
  const flare=new T.Sprite(new T.SpriteMaterial({map:haze,fog:false,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  flare.position.copy(axis).multiplyScalar(1080);flare.scale.setScalar(470);sky.add(flare)
 }
 sky.renderOrder=20
 return {sky,light,night,axis}
}
