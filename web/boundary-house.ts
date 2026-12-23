import * as T from 'three'
import {box,hoop,mesh,rod,V,rand} from './mesh'
import {pane} from './glazing'

const stone=0xd0c1a4,ivory=0xf2e9d3,iron=0x174533,slate=0x43515a,coal=0x272e35,brick=0xb06049
const wall=-21.92
function span(g:T.Group,col:number,x:number,y:number,u:number,v:number,z:number,h:number,d:number){
 box(g,col,(x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y),h,d).rotation.z=Math.atan2(v-y,u-x)
}

function pediment(g:T.Group,x:number,r:number){
 const eave=15.06,peak=eave+.413*r
 // Close the entire tympanum through to the roof behind the raking cornice.
 const geo=new T.BufferGeometry()
 const face=[-r,eave,0,r,eave,0,0,peak,0]
 geo.setAttribute('position',new T.Float32BufferAttribute([...face,...face.map((v,i)=>i%3===2?-5:v)],3))
 geo.setIndex([0,1,2,5,4,3,0,2,3,2,5,3,2,1,4,2,4,5,0,3,4,0,4,1])
 const flat=geo.toNonIndexed()
 flat.computeVertexNormals()
 mesh(g,flat,0xb2a487,x,0,-21.47)
 for(const side of [-1,1]){
  span(g,slate,x,peak+.12,x+side*(r+.34),eave,-25.45,.265,9.09)
  span(g,ivory,x,peak+.05,x+side*(r+.3),eave-.08,-21.03,.325,.65)
  span(g,stone,x,peak+.29,x+side*(r+.37),eave+.138,-21.03,.106,.81)
  span(g,0x847256,x,peak-.32,x+side*(r-.72),eave-.021,-21.3,.102,.28)
  for(let i=side===1?1:0;i<r/.41;i++){
   const a=.41*i
   box(g,ivory,x+a*side,eave+.413*(r-a)-.215,-21.084,.174,.189,.34)
  }
  box(g,stone,x+side*(r-.34),11.12,-21.708,.73,7.71,.514)
  box(g,ivory,x+side*(r-.34),14.71,-21.52,.97,.239,.73)
 }
 const radius=r*.126,cy=eave+.161*r
 rod(g,coal,V(x,cy,-21.57),V(x,cy,-21.34),radius,radius,28)
 hoop(g,ivory,x,cy,-21.29,radius,.139)
 hoop(g,stone,x,cy,-21.268,radius*.85,.052)
 for(let i=-3;i<=3;i++){
  const v=i*.208
  box(g,0x807562,x,cy+v*radius,-21.246,1.68*radius*Math.sqrt(1-v*v),.065,.109)
 }
}


// Cast brackets, a row of open spandrels and a separate return at each
// end. The front rafters land on the same line as the column capitals.
export function ironStand(g:T.Group,trim:number,gold:number){
 const zinc=0x5a7370,front=-3.53
 const roof=(z:number)=>13.32-.088*(z+1.5)
 box(g,0x325548,0,roof(-11.75),-11.75,120.58,.318,20.58).rotation.x=.088
 box(g,trim,0,13.24,-1.498,120.6,.574,.319)
 box(g,ivory,0,13.519,-1.449,120.73,.115,.468)
 box(g,gold,0,13.179,-1.322,120.62,.064,.05)
 box(g,trim,0,13.013,front,120.4,.279,.389)
 for(let i=0;i<7;i++){
  const z=-1.935-3.214*i
  box(g,zinc,0,roof(z)-.218,z,120.12,.174,.148)
 }
 for(let x=-60;x<=60;x+=6){
  rod(g,trim,V(x,.015,front),V(x,12.98,front),.167,.108,8)
  for(const [y,r,h] of [[2.5,.22,.16],[9.74,.19,.168],[10.04,.184,.079],[12.72,.188,.529],[12.98,.24,.165]]){
   rod(g,y===10.04||y===12.98?gold:iron,V(x,y-h/2,front),V(x,y+h/2,front),r,r,8)
  }
  box(g,trim,x,roof(-11.75)-.266,-11.75,.178,.257,20.51).rotation.x=.088
  box(g,trim,x,12.526,-12.285,.144,.217,17.65)
  // Seat the rear end of each truss on a stanchion with a bearing
  // plate and a pair of collars. Keep them clear of the downpipes.
  const back=-20.811
  box(g,trim,x,7.307,back,.204,14.614,.231)
  box(g,iron,x,12.354,back,.468,.142,.626)
  for(const y of [8.49,12.16,14.462])box(g,zinc,x,y,back,.284,.156,.336)
  rod(g,iron,V(x,11.07,back),V(x,12.52,back+1.673),.099,.099,6)
  for(let k=0;k<8;k++){
   const z=front-k*2.16
   const a=k%2?12.53:roof(z)-.26,b=k%2?roof(z-2.16)-.26:12.53
   rod(g,zinc,V(x,a,z),V(x,b,z-2.16),.067,.067,5)
  }
  hoop(g,gold,x,11.977,front+.127,.47,.059)
  for(const j of [-1,1])if(Math.abs(x+j)<60){
   span(g,trim,x,9.832,x+j*2.856,12.912,front,.146,.207)
   span(g,0x518471,x,10.42,x+j*1.54,12.747,front+.088,.069,.125)
  }
  if(x===60)continue
  for(let k=0;k<14;k++){
   const a=k*Math.PI/14,b=(k+1)*Math.PI/14
   const left=x+3+3*Math.cos(a),right=x+3+3*Math.cos(b)
   const h=10.481+2.44*Math.sin(a),v=10.481+2.44*Math.sin(b)
   span(g,trim,left,h,right,v,front,.226,.318)
   span(g,0x487a61,left,h-.09,right,v-.09,front+.146,.053,.085)
   if(k>0&&Math.abs(k-7)>2)
    box(g,iron,left,(h+13)/2,front,.056,13-h,.077)
  }
  for(let j=0;j<8;j++){
   const u=x+.375+.75*j
   span(g,ivory,u-.36,12.946,u,12.786,-1.56,.103,.083)
   span(g,ivory,u,12.786,u+.36,12.946,-1.56,.103,.083)
  }
 }
}
