import {entryOf} from './arena/entry'
import {stops} from '../content/circuit'
import {floorOf,sideOf} from '../content/small'
import {enclosure} from './perimeter'
import {arenaLight} from './arena-light'
import {castsLight} from './mast'
import {railOf} from './arena/rail-table'
import type {Course} from '../content/courses'
import type {Vector3} from 'three'

const sideCos=[1,0,-1,0],sideSin=[0,1,0,-1]

// Project what the rail of the place is made of (web/arena/rail-table.ts) onto the same ground map used by the pressed
// footing. Coordinates in metres, with the field on the positive Z
// side of each fence. A split run leaves the collecting gate open.
export function railShade(ctx:CanvasRenderingContext2D,c:Course,sun:Vector3){
 // The rails at home are few enough to throw their own shadow.
 if(c.home)return
 const site=c.circuit?.site??0
 const room=stops[site].scene
 if(castsLight()||c.night||room==='hall'||sun.y<=0)return
 const light=arenaLight(site,false),floor=floorOf(c),entry=entryOf(c)
 const dx=-sun.x/sun.y,dz=-sun.z/sun.y
 const roomFade=.36*(room==='glass'?.47:room==='iron'?.55:1)
 const {post,bars,solid,thin=1,pitch}=railOf(site)
 const postH=post[1]-.02,postW=post[0],postSoft=postW+.08
 ctx.save()
 ctx.strokeStyle='#10181b'
 ctx.lineCap='butt'
 const stroke=(x:number,y:number,u:number,v:number,width:number,opacity:number)=>{
  ctx.lineWidth=width
  ctx.globalAlpha=opacity
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
 }
 for(let side=0;side<4;side++){
  const a=side*Math.PI/2,cs=sideCos[side],sn=sideSin[side]
  const across=cs*dx-sn*dz,inside=sn*dx+cs*dz
  if(inside<=0)continue
  const {d}=sideOf(floor,side),dIn=d-.6
  const postDx=across*postH,postZ=inside*postH-.173
  const barInfo=bars.map(([y,thick])=>{const w=.02+.6*thick+thick*inside;return [across*y,inside*y-.1,w,w+.064*y] as const})
  const solidN=solid?Math.max(1,Math.ceil(inside*(solid[1]-solid[0])/.24)):0
  const solidT=solid?(solid[1]-solid[0])/solidN:0,solidW=inside*solidT+.012
  ctx.save()
  ctx.translate(-sn*d,-cs*d);ctx.rotate(-a)
  for(const {start,finish} of enclosure(side,entry,floor)){
   const span=finish-start,posts=Math.max(1,Math.round(span/pitch)),parts=Math.ceil(span/1.4),part=span/parts
   for(let j=0;j<=posts;j++){
    const x=start+j*span/posts
    const opacity=roomFade*Math.max(.14,Math.min(1,(light(cs*x-sn*dIn,-sn*x-cs*dIn)-.48)*2))
    stroke(x,-.173,x+postDx,postZ,postSoft,.27*opacity)
    stroke(x,-.173,x+postDx,postZ,postW,.72*opacity)
   }
   for(let j=0;j<parts;j++){
    const x=start+j*part
    const opacity=roomFade*Math.max(.14,Math.min(1,(light(cs*x-sn*dIn,-sn*x-cs*dIn)-.48)*2))
    for(let b=0;b<barInfo.length;b++){
     const [ax,z,w,wSoft]=barInfo[b],u=x+ax
     stroke(u,z,u+part,z,wSoft,.34*opacity)
     stroke(u,z,u+part,z,w,.70*opacity)
    }
    // A wall, a hedge or a row of palings: one broad band after the other, up to its edge.
    if(solid){
     const alpha=.78*thin*opacity
     for(let i=0;i<solidN;i++){const y=solid[0]+(i+.5)*solidT,z=inside*y-.1,u=x+across*y;stroke(u,z,u+part,z,solidW,alpha)}
    }
   }
  }
  ctx.restore()
 }
 ctx.restore()
}
