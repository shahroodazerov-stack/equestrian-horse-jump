import {stops} from '../content/circuit'
import {surveyed} from '../content/grounds'
import {clip,V} from './mesh'

export function daylightAxis(site:number,dress=false){
 // Doha rides at night and has no sun at all.
 const place=!dress&&stops[site]?.scene!=='crescent'&&stops[site]?.place
 if(place){const [x,y,z]=surveyed(place).sun;return V(44*x,44*y,44*z)}
 return V([19,-14,26,-8,-27,12,21,0,0,-24][site],
  dress?21:[31,39,16,24,11,32,28,0,0,14][site],[-16,12,9,19,-9,-14,19,0,0,14][site])
}

// The last hour of sun. Late classes run from spring to autumn, so the sun may
// stand anywhere from south-west to north-west. Take the bearing from which it
// clears the stands best and leaves long light across the ring.
export const golden=15
const tops:Record<string,number>={soers:16,spruce:20,anglesea:23,iron:14.6,gradoni:9,terrace:3,canopy:13,canvas:12,timber:15}
export function eveningAxis(site:number){
 const stop=stops[site],{lat,bearing}=surveyed(stop.place!),rad=Math.PI/180,e=golden*rad
 let best=[1e9,0]
 for(let az=lat<0?300:240;az!==(lat<0?235:305);az+=lat<0?-5:5){
  const a=(az-bearing)*rad,x=Math.sin(a),z=-Math.cos(a)
  const side=(j:number)=>{const s=stop.sides?.[j]??{},top=tops[s.stand??s.roof??'']??(site===0&&j===3?17:s.open?2:8);return top}
  // Average over places along the ring of how far the shade reaches.
  let shade=0
  for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){
   const px=u*18,pz=v*24,tx=x?((x>0?50:-50)-px)/x:1e9,tz=z?((z>0?65:-65)-pz)/z:1e9,far=Math.min(tx,tz)
   shade+=clip(side(tx<tz?(x>0?3:1):(z>0?2:0))-far*Math.tan(e),0,4)
  }
  shade+=.02*Math.abs(az-(lat<0?255:285))
  if(shade<best[0])best=[shade,a]
 }
 const a=best[1];return V(44*Math.sin(a)*Math.cos(e),44*Math.sin(e),-44*Math.cos(a)*Math.cos(e))
}

export const bankPitch=.41,bankHeight=21
export function bankYaw(x:number,z:number){return Math.atan2(-x,-z)}

// Trace a ray against the pole and the tilted 6 by 3 lamp grid.
// Work in metres in the bank's own plane so spacing and gaps stay
// coherent at the very different sun angles in Rome and Aachen.
// Daylight venues with a photographed sky cast real shadows over the
// whole arena. The painted approximations then have to stay neutral.
let cast=false
export function castLight(on:boolean){cast=on}
export function castsLight(){return cast}
export function mastShade(site:number,night:boolean){
 if(cast)return ()=>0
 const sun=daylightAxis(site)
 if(night||site===5||site===8||site===7||sun.y<=0)return ()=>0
 const dx=-sun.x/sun.y,dz=-sun.z/sun.y
 const len=dx*dx+dz*dz
 const x=dx<0?50:-50,z=dz<0?57:-57
 const cx=x+bankHeight*dx,cz=z+bankHeight*dz
 const yaw=bankYaw(x,z),c=Math.cos(yaw),s=Math.sin(yaw)
 // A horizontal service platform projects as a translated rectangle,
 // whereas the tilted door of each housing foreshortens on the turf.
 const landingX=x+19.21*dx-1.17*s,landingZ=z+19.21*dz-1.17*c
 const px=Math.sin(bankPitch),py=Math.cos(bankPitch)
 const ux=c,uz=-s,vx=s*px+dx*py,vz=c*px+dz*py
 const det=ux*vz-uz*vx
 const edge=(d:number,w:number)=>{
  const k=clip(.5-d/w)
  return k*k*(3-2*k)
 }
 const strength=site===3?.42:.48
 return (u:number,v:number)=>{
  if((u-x)*dx<0||(v-z)*dz< -4*Math.abs(dz))return 0
  const a=u-x,b=v-z
  const h=(a*dx+b*dz)/len
  if(h<0||h>29)return 0
  const pole=Math.abs(a*dz-b*dx)/Math.sqrt(len)
  let shade=h<=19.48?edge(pole-(.295-.0063*h),.06+.012*h):0
  const rx=u-landingX,rz=v-landingZ
  if(Math.abs(rx)<3.1&&Math.abs(rz)<3.1){
   const across=edge(Math.abs(rx*c-rz*s)-2.76,.27)
   const depth=edge(Math.abs(rx*s+rz*c)-.465,.27)
   shade=Math.max(shade,across*depth)
  }
  const X=u-cx,Z=v-cz
  const i=(X*vz-Z*vx)/det,j=(Z*ux-X*uz)/det
  if(Math.abs(i)<3.15&&Math.abs(j)<1.81){
   const col=Math.max(-2.5,Math.min(2.5,Math.round(i/.935-.5)+.5))
   const row=Math.max(-1,Math.min(1,Math.round(j/.9)))
   const horizontal=Math.abs(i-col*.935),vertical=Math.abs(j-row*.9)
   const lamp=edge(horizontal-.395,.24)*edge(vertical-.33,.23)
   const rib=edge(vertical-.048,.15)*edge(Math.abs(i)-2.83,.19)
   const brace=edge(Math.abs(Math.abs(i)-1.54)-.063,.21)*edge(Math.abs(j)-1.26,.17)
   shade=Math.max(shade,lamp,rib*.64,brace*.7)
  }
  return strength*shade
 }
}
