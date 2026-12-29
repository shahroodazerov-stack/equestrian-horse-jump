// What hangs on the masts of Port Hercule since the lamps are LED (photographs 0059 and 0062): no rows of round floods but a short beam of
// truss across the top of the tower, and on it four flat boards of light as large as a table top, each on a bent arm, nearly level. Under
// the beam moving lamps in their rain covers. The boards look down on the sand, so from the saddle one sees a bright slip and not a disc.
import {Face} from '../joinery'
import {lot} from '../lived'
import type {P3} from '../body'
import type {Work} from '../parts'
import {paint} from '../surfaces'
import {truss,type Lens} from './truss'

const {sin,cos,hypot}=Math
export type Head={yaw:number,seed:number,
 // How long the beam is and how many boards lie on it. With `beam` false they stand on a truss that is there already.
 w?:number,n?:number,beam?:boolean,covers?:number,
 // How far a board leans out of the level, in radians.
 lean?:number}
export function ledHead(k:Work,lens:Lens[],x:number,y:number,z:number,o:Head){
 const {b,low}=k,{yaw,seed,w=3.3,n=4,beam=true,covers=beam?3:0,lean=.36}=o,f=new Face(b,x,y,z,yaw),m=paint('zinc',0xc6cacb),C=paint('zinc',0x8b9093),r=(i:number,j:number)=>lot([seed+i,j,231])-.5
 if(beam)truss(k,f.at(-w/2,.21,0),f.at(w/2,.21,0),.42)
 const turned=(a:P3,c:P3,d:P3,e:P3,out:P3,q=C)=>{const u=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],s=(u[1]*v[2]-u[2]*v[1])*out[0]+(u[2]*v[0]-u[0]*v[2])*out[1]+(u[0]*v[1]-u[1]*v[0])*out[2];s>0?b.quad(q,a,c,d,e):b.quad(q,e,d,c,a)}
 for(let i=0;i<n;i++){
  // Two on each side of the tower, with a gap over it. Whoever clamped them on did not measure.
  const side=(i+.5)/n*2-1,u=side*(w/2-.22)+(n>2?Math.sign(side)*.07:0)+.10*r(i,1),way=yaw+.80*r(i,2)-side*.18,dip=lean+.30*r(i,3),D:P3=[sin(way)*sin(dip),-cos(dip),cos(way)*sin(dip)]
  const R:P3=[cos(way),0,-sin(way)],U:P3=[sin(way)*cos(dip),sin(dip),cos(way)*cos(dip)],c=f.at(u,.80+.16*r(i,4),.50+.16*r(i,5)),W=.325,S=.25,at=(a:number,e:number,g:number):P3=>[c[0]+R[0]*a+U[0]*e+D[0]*g,c[1]+U[1]*e+D[1]*g,c[2]+R[2]*a+U[2]*e+D[2]*g]
  const back=[[-W,-S],[W,-S],[W,S],[-W,S]] as const,neg=(v:P3):P3=>[-v[0],-v[1],-v[2]]
  turned(at(-W,-S,-.05),at(W,-S,-.05),at(W,S,-.05),at(-W,S,-.05),neg(D))
  for(let e=0;e<4;e++){const [p,q]=back[e],[s,t]=back[(e+1)%4],out:P3=e===0?neg(U):e===2?U:e===1?R:neg(R);turned(at(p,q,-.05),at(s,t,-.05),at(s,t,.02),at(p,q,.02),out)}
  if(!low){
   // Ribs that take the heat, the box with the gear, and the bent arm down to the beam.
   for(let e=0;e<8;e++){const a=W*.86*(e/3.5-1);turned(at(a,-S*.8,-.05),at(a,S*.8,-.05),at(a,S*.8,-.10),at(a,-S*.8,-.10),R);turned(at(a+.008,-S*.8,-.05),at(a+.008,S*.8,-.05),at(a+.008,S*.8,-.10),at(a+.008,-S*.8,-.10),neg(R))}
   for(const e of [-.16,.16])b.pipe(m,[f.at(u+e,.42,.02),f.at(u+e,.66,.10),at(e,-S*.4,-.06)],.022,4)
  }else b.bar(m,f.at(u,.42,.02),at(0,-S*.4,-.05),.04,.04,false)
  lens.push({at:at(0,0,.024),to:D,size:S*1.86,wide:W/S})
 }
 // Moving lamps in bags of clear foil, gone milky, tied with tape: no two hang alike. And a pair of loudspeakers for the ring.
 for(let i=0;i<covers;i++){const u=(i/(max1(covers-1))*2-1)*(w/2-.35)+.2*r(i,7),p=f.at(u,-.02,.04*r(i,8)),h=.40+.14*r(i,9),g=.16+.05*r(i,10),t=p[1];b.turn(paint('canvas',i%2?0x9aa4bb:0xb4bac6),p[0],p[2],[[0,t-h],[g*.72,t-h+.03],[g*1.12,t-h*.62],[g*.86,t-h*.28],[g*1.05,t-.05],[g*.6,t],[0,t]],low?5:9)}
 if(beam&&!low)for(const e of [-1,1]){const g=f.turned(e*(w/2-.72),0,.12,e*.35);g.box(paint('steel',0x26282b),-.13,.13,-.62,-.04,-.14,.14,'');}
 return hypot(w,1)
}
const max1=(v:number)=>Math.max(1,v)
