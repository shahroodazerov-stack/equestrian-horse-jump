import * as T from 'three'
import {box,mesh,rod,V} from './mesh'

const nickel=0xa3a6a5,shadow=0x3b3f42
// The shallow shelf is open in the direction the top rail releases.
// The front lip follows the 51 mm radius up to the retaining edge.
export function cup(p:T.Group,side:number,w:number,y:number,z:number,low:boolean,row=0){
 const x=(w+.027)*side
 box(p,shadow,x,y-.061,z+.029,.071,.018,.052)
 box(p,nickel,side*(w+.071),y-.081,z+.03,.046,.024,.058)
 // Lower rails stagger towards the approach. Return their mounting
 // tab to the same socket line as the top rail.
 if(row)box(p,nickel,side*(w+.092),y-.081,z+.03-row*.0225,.012,.024,.032+.045*row)
 if(low){
  box(p,nickel,x,y-.051,z+.052,.071,.044,.014)
  return
 }
 const path=[]
 for(const r of [.052,.067])for(let i=0;i<=8;i++){
  const a=(r===.052?i:8-i)*.165
  path.push(new T.Vector2(-r*Math.cos(a),r*Math.sin(a)))
 }
 const shape=new T.Shape(path)
 const geo=new T.ExtrudeGeometry(shape,{depth:.074,bevelEnabled:false,steps:1})
 // Extrude along local X. Shape coordinates are Y and Z.
 geo.rotateZ(Math.PI/2);geo.rotateY(Math.PI/2)
 mesh(p,geo,nickel,x-.037,y,z)
 const pin=side*(w+.045)
 rod(p,0x63727f,V(pin,y-.088,z+.042),V(pin,y-.088,z+.01),.013,.013,8)
 rod(p,0xcfd5d7,V(pin,y-.088,z+.041),V(pin,y-.088,z+.048),.01,.01,8)
 // The pin that lets go under load: a spring round it, a ring to pull, and a cord to the
 // upright so that nobody has to look for it in the sand.
 for(let i=0;i<4;i++)rod(p,i%2?0xdfe3e2:0x55616a,V(pin,y-.088,z+.049+i*.006),V(pin,y-.088,z+.053+i*.006),.0125,.0125,6)
 rod(p,0x55616a,V(pin,y-.088,z+.07),V(pin,y-.088,z+.084),.006,.006,5)
 for(const [a,b] of [[-1,0],[0,1]] as const)rod(p,0xc9302a,V(pin+side*.017*a,y-.088-.017*(a?0:1),z+.080),V(pin+side*.017*b,y-.088-.017*(b?0:1),z+.080),.0035,.0035,4)
 const c0=V(pin,y-.106,z+.080),c1=V(side*(w+.075),y-.135,z+.062),c2=V(side*(w+.094),y-.100,z+.052);rod(p,0x2c3338,c0,c1,.0024,.0024,4);rod(p,0x2c3338,c1,c2,.0024,.0024,4)
}

// A plank or a gate hangs by a tongue at each end in a cup without a hollow: it lets go at
// the least knock. `y` is the middle of the board.
export function flatCup(p:T.Group,side:number,w:number,y:number,z:number,low:boolean){
 box(p,nickel,side*(w+.055),y-.012,z,.074,.010,.048);box(p,shadow,side*(w+.090),y-.020,z*.5+.016,.012,.036,z+.030)
 if(low)return
 box(p,nickel,side*(w+.055),y-.004,z+.026,.074,.020,.005);rod(p,0xcfd5d7,V(side*(w+.090),y-.020,z+.030),V(side*(w+.090),y-.020,z+.044),.010,.010,6)
}

// Symmetric paint layouts, with a single continuous round profile.
// Define half the pattern from the centre to one end, in fractions of
// half the length. Duplicate the paint boundary, never the end caps.
const patterns=[
 [.14,.42,.74,1],
 [.14,.19,.26,.59,.66,.72,.94,1],
 [.095,.29,.36,.63,.70,.9,1],
 [.205,.55,.81,1],
 [.075,.15,.44,.51,.79,.86,1],
 [.19,.26,.31,.64,.69,.76,1]
]
// A layout of one's own: where the fields end from the middle outwards, the colour of each, and how far
// the edge runs along the pole on its way round, for tape that was wound on.
export type Layout={at:readonly number[],c:readonly number[],twist?:number}
const rings=(n:number)=>{const wide=2/(n+(n-1)*.2),out=[wide/2];while(out[out.length-1]<1-1e-6){out.push(out[out.length-1]+wide*.2,out[out.length-1]+wide*1.2)}out[out.length-1]=1;return out}
export function pole(p:T.Group,length:number,y:number,z:number,style:number|Layout,low:boolean,paint:(i:number)=>number,finish?:T.Material,phase=0){
 const own=typeof style==='object'?style:undefined,kind=own?own.at.length:style as number
 if(own)paint=i=>own.c[Math.abs(i-4)%own.c.length]
 const uv:number[]=[],pos:number[]=[],normal:number[]=[],color:number[]=[],idx:number[]=[]
 const count=low?10:20,h=length/2,pigment=new T.Color()
 // Keep the original nine fields on the two-tone and night designs.
 // Below -100 a painter has measured: -109 is nine equal fields, -209 nine broad ones with a narrow ring between two of them.
 const breaks=own?own.at:kind<=-200?rings(-kind-200):kind<=-100?Array.from({length:(-kind-99)>>1},(_,i)=>(2*i+1)/(-kind-100)):kind<0?[1/9,3/9,5/9,7/9,1]:patterns[kind%patterns.length]
 const edges=[...breaks].reverse().map(t=>-t).concat(breaks)
 // Tape, a brush and a steady hand: where two colours meet the edge wanders a little.
 function ring(x:number,tint:number,shade:number,cap=0,edge=0){
  const base=pos.length/3
  // Split only the UV seam. The final corner shares the exact position
  // and normal of the first. No triangle interpolates across the wrap.
  const seam=!!finish&&!cap
  for(let i=0;i<count+Number(seam);i++){
   const a=2*Math.PI*(i%count)/count,c=Math.cos(a),s=Math.sin(a)
   const u=edge?Math.max(-h,Math.min(h,x+.0022*Math.sin(2*a+edge*1.9)+.0013*Math.sin(5*a+edge*4.3)+(own?.twist??0)*(i/count-.5))):x
   if(finish)uv.push(cap?.5+.012*c:u/length+.5,phase+(cap?.5+.17*s:i/count))
   pos.push(u,.051*c,.051*s)
   normal.push(cap,cap?0:c,cap?0:s)
   const grain=.976+.018*Math.cos(7*a+x)+.013*Math.sin(9*a-2*x)
   pigment.setHex(tint).multiplyScalar(shade*grain).toArray(color,color.length)
  }
  return base
 }
 for(let j=1;j<edges.length;j++){
  const u=edges[j-1],v=edges[j],tint=paint(4+j-breaks.length)
  // Each field was filled in on its own, some of them twice.
  const coat=.965+.055*((j*.618+(kind<-1?-kind:kind)*.31+1)%1)
  const left=ring(h*u,tint,u===-1?.49:coat,0,j-1)
  const right=ring(h*v,tint,v===1?.49:coat,0,j===edges.length-1?0:j)
  for(let i=0;i<count;i++){
   const next=finish?i+1:(i+1)%count
   idx.push(left+i,left+next,right+i,right+i,left+next,right+next)
  }
 }
 for(const sign of [-1,1]){
  // The finish draws the sawn wood; what is left at the rim is the paint of the last field.
  const base=ring(h*sign,paint(sign<0?5-breaks.length:4+edges.length-1-breaks.length),.94,sign)
  for(let i=1;i<count-1;i++){
   if(sign>0)idx.push(base,base+i,base+i+1)
   else idx.push(base,base+i+1,base+i)
  }
 }
 const g=new T.BufferGeometry()
 for(const [key,data] of Object.entries({position:pos,normal,color}))g.setAttribute(key,new T.Float32BufferAttribute(data,3))
 g.setIndex(idx);g.userData.preserveTint=true
 if(finish)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 mesh(p,g,finish??0xffffff,0,y,z)
}
