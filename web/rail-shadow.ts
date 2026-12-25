import {entryOf} from './arena/entry'
import {stops} from '../content/circuit'
import {floorOf,sideOf} from '../content/small'
import {enclosure} from './perimeter'
import {arenaLight} from './arena-light'
import {castsLight} from './mast'
import {railOf} from './arena/rail-table'
import type {Course} from '../content/courses'
import type {Vector3} from 'three'

// Project what the rail of the place is made of (web/arena/rail-table.ts) onto the same ground map used by the pressed
// footing. Coordinates in metres, with the field on the positive Z
// side of each fence. A split run leaves the collecting gate open.
export function railShade(ctx:CanvasRenderingContext2D,c:Course,sun:Vector3){
 // The rails at home are few enough to throw their own shadow.
 if(c.home)return
 const site=c.circuit?.site??0
 const room=stops[site].scene
 if(castsLight()||c.night||room==='hall'||sun.y<=0)return
 const light=arenaLight(site,false),floor=floorOf(c)
 const dx=-sun.x/sun.y,dz=-sun.z/sun.y
 ctx.save()
 ctx.strokeStyle='#10181b'
 ctx.lineCap='butt'
 const stroke=(x:number,y:number,u:number,v:number,width:number,opacity:number)=>{
  ctx.lineWidth=width
  ctx.globalAlpha=opacity
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
 }
 for(let side=0;side<4;side++){
  const a=side*Math.PI/2,cs=Math.cos(a),sn=Math.sin(a)
  const across=cs*dx-sn*dz,inside=sn*dx+cs*dz
  if(inside<=0)continue
  const {d}=sideOf(floor,side)
  ctx.save()
  ctx.translate(-sn*d,-cs*d);ctx.rotate(-a)
  const {post,bars,solid,thin=1,pitch}=railOf(site)
  for(const {start,finish} of enclosure(side,entryOf(c),floor)){
   const span=finish-start,posts=Math.max(1,Math.round(span/pitch)),parts=Math.ceil(span/1.4),part=span/parts
   const dark=(x:number)=>.36*Math.max(.14,Math.min(1,(light(cs*x-sn*(d-.6),-sn*x-cs*(d-.6))-.48)*2))*(room==='glass'?.47:room==='iron'?.55:1)
   for(let j=0;j<=posts;j++){
    const x=start+j*span/posts,opacity=dark(x),h=post[1]-.02
    stroke(x,-.173,x+across*h,inside*h-.173,post[0]+.08,.27*opacity)
    stroke(x,-.173,x+across*h,inside*h-.173,post[0],.72*opacity)
   }
   for(let j=0;j<parts;j++){
    const x=start+j*part,opacity=dark(x)
    for(const [y,thick] of bars){
     const z=inside*y-.1,u=x+across*y,width=.02+.6*thick+thick*inside
     stroke(u,z,u+part,z,width+.064*y,.34*opacity)
     stroke(u,z,u+part,z,width,.70*opacity)
    }
    // A wall, a hedge or a row of palings: one broad band after the other, up to its edge.
    if(solid){
     const n=Math.max(1,Math.ceil(inside*(solid[1]-solid[0])/.24)),t=(solid[1]-solid[0])/n
     for(let i=0;i<n;i++){const y=solid[0]+(i+.5)*t,z=inside*y-.1,u=x+across*y;stroke(u,z,u+part,z,inside*t+.012,.78*thin*opacity)}
    }
   }
  }
  ctx.restore()
 }
 ctx.restore()
}
