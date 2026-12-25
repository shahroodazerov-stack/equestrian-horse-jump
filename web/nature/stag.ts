// A red deer as an artist builds it from what the river leaves on the bank: some two
// hundred bleached boughs, each laid the way the muscle under it runs, over a dark
// hollow that shows between them. Or the same body cast in bronze for the piers of a
// gate. It looks towards the fence (against x), z runs towards the rider, metres.
import {L,type C,type Kit,type P} from '../wild-houses'
import {along,loft} from './carvings'
import {H} from './crafted'
import {limb,mix3,tone} from './place-kit'

const {sin,cos,PI,hypot}=Math,tau=2*PI
type Row=readonly [number,number,number,number]
type Part={rows:readonly Row[],z?:number,boughs:number,thick:number,span:number,ends?:number}
// [x, y, half height, half width] from the tail to the nose and from the hip to the hoof.
const body=(proud:boolean):Part[]=>{
 const legs:Part[]=[]
 for(const s of [-1,1]){
  const step=.05*s
  legs.push({rows:[[.70,1.44,.20,.10],[.66,1.18,.21,.125],[.60,.98,.15,.095],[.74,.76,.072,.058],[.86,.60,.060,.046],[.82+step,.36,.038,.034],[.80+step,.14,.042,.038],[.76+step,.02,.058,.050],[.74+step,-.10,.055,.050]],z:.155*s,boughs:24,thick:.0175,span:.50,ends:.02})
  legs.push({rows:[[-.62,1.46,.17,.09],[-.60,1.20,.17,.115],[-.53,.98,.095,.080],[-.57+step,.74,.062,.052],[-.57+step*2,.58,.056,.050],[-.56+step*2,.36,.036,.033],[-.57+step*2,.14,.041,.037],[-.62+step*2,.02,.058,.050],[-.63+step*2,-.10,.055,.050]],z:.145*s,boughs:22,thick:.0165,span:.50,ends:.02})
 }
 const mane=proud?1:.86
 return [
  {rows:[[1.03,1.47,.03,.03],[.98,1.45,.15,.12],[.84,1.41,.255,.215],[.55,1.38,.290,.260],[.15,1.33,.290,.290],[-.25,1.31,.330,.285],[-.55,1.36,.340,.250],[-.78,1.44,.255,.195],[-.92,1.50,.12,.10]],boughs:190,thick:.0235,span:.40},
  {rows:[[-.50,1.44,.30*mane,.20*mane],[-.72,1.66,.265*mane,.185*mane],[-.86,1.90,.205*mane,.150*mane],[-.93,2.10,.145,.112],[-.98,2.24,.100,.088]],boughs:proud?112:84,thick:.0195,span:.50},
  {rows:[[-.83,2.235,.050,.050],[-.90,2.245,.108,.098],[-1.02,2.195,.112,.088],[-1.16,2.115,.082,.064],[-1.29,2.035,.062,.052],[-1.36,1.990,.052,.047],[-1.385,1.975,.012,.012]],boughs:44,thick:.0105,span:.5},
  ...legs]
}
const on=(p:Part,u:number,a:number,o:number):P=>{const r=p.rows,x=along(r,u,0),y=along(r,u,1),h=Math.max(.004,along(r,u,2))+o,w=Math.max(.004,along(r,u,3))+o,dx=along(r,Math.min(1,u+.02),0)-along(r,Math.max(0,u-.02),0),dy=along(r,Math.min(1,u+.02),1)-along(r,Math.max(0,u-.02),1),m=hypot(dx,dy)||1;return [x-dy/m*h*cos(a),y+dx/m*h*cos(a),(p.z??0)+w*sin(a)]}
// The antlers of a royal: a beam that sweeps back, out and up again, brow, bay and tray in front, a cup on top.
const antlers=(k:Kit,low:boolean,horn:C)=>{
 const n=low?4:7
 for(const s of [-1,1]){
  const at=(p:readonly (readonly [number,number,number])[])=>p.map(([x,y,z])=>[x,y,z*s] as P),b=(p:readonly (readonly [number,number,number])[],r0:number,r1:number,l=1)=>limb(k,at(p),r0,r1,n,tone(horn,l),.10,H.wood)
  b([[-.90,2.32,.055],[-.80,2.44,.13],[-.66,2.62,.25],[-.575,2.84,.345],[-.60,3.05,.385],[-.68,3.20,.375]],.036,.022)
  b([[-.885,2.36,.07],[-1.02,2.42,.12],[-1.15,2.53,.145],[-1.20,2.66,.14]],.024,.004,1.12)
  b([[-.80,2.45,.14],[-.94,2.54,.21],[-1.05,2.67,.245],[-1.08,2.78,.24]],.021,.004,1.1)
  b([[-.60,2.76,.32],[-.72,2.83,.39],[-.81,2.94,.41],[-.83,3.06,.39]],.021,.004,1.12)
  b([[-.67,3.18,.376],[-.78,3.30,.35],[-.88,3.45,.36]],.021,.004,1.15);b([[-.67,3.18,.376],[-.66,3.33,.42],[-.72,3.50,.47]],.020,.004,1.15);b([[-.66,3.16,.38],[-.57,3.27,.36],[-.52,3.41,.37]],.018,.004,1.15)
 }
}
export function deer(k:Kit,q:()=>number,low:boolean,wood:C,{antlered=true,cast=false,horn}:{antlered?:boolean,cast?:boolean,horn?:C}={}){
 const parts=body(antlered)
 for(const p of parts){
  const slim=p.boughs<30
  // What one sees between the boughs is the dark of the hollow. Cast in bronze it is the skin itself.
  if(cast)loft(k,low?10:slim?12:24,low?p.rows.length:p.rows.length*2,p.rows,L.plain,(a,v)=>tone(wood,.82+.30*cos(a+PI)+.12*sin(v*31+a*2)),undefined,p.z??0)
  else loft(k,low?6:10,p.rows.length,p.rows.map(([x,y,h,w])=>[x,y,h*.84,w*.82] as const),L.plain,tone(wood,.07),undefined,p.z??0)
  if(cast)continue
  const n=Math.round(p.boughs*(low?.55:1))
  for(let i=0;i<n;i++){
   const span=p.span*(.75+.55*q()),mid=slim&&p.span>.4&&p.z!==undefined?(i%3+.5)/3+.10*(q()-.5):(i*.75488+.10*q())%1,u0=Math.max(p.ends??0,mid-span/2),u1=Math.min(1-(p.ends??0),mid+span/2)
   // Two steps that never fall into one spiral, so that the boughs cover the body evenly.
   const a0=(i*.56984*tau+.35*(q()-.5))%tau,drift=(q()-.5)*(slim?.8:1.5),thick=p.thick*(low?1.45:1)*(.60+.75*q()**1.4),out=thick*(.1+1.5*q()**2),bend=(q()-.5)*.35,m=low?3:5,l:P[]=[]
   for(let j=0;j<=m;j++){const v=j/m;l.push(on(p,u0+(u1-u0)*v,a0+drift*(v-.5)+bend*sin(v*PI),out*(j===0||j===m?.45:1)))}
   if(q()<.5)l.reverse()
   // Some still wear the brown of the bark, most are bleached, here and there one is nearly silver.
   const age=q(),c=age<.16?tone(wood,.26+.16*q()):age<.40?tone(wood,.55+.25*q()):age<.84?tone(mix3(wood,[.40,.355,.29],.30+.35*q()),.74+.44*q()):mix3(wood,[.54,.50,.44],.8)
   limb(k,l,thick,thick*(.34+.4*q()),low?3:thick>.022?6:5,c,.16,L.timber)
  }
 }
 // Ears like two leaves, turned to whoever comes; an eye; a short tail.
 for(const s of [-1,1]){
  // The ear is a hollow leaf: root to tip along `u`, across along `w`, dark inside.
  const wide=[.018,.062,.058,.030,0],e=(j:number,w:number,z:number):P=>{const u=j/4*.27,h=wide[j]*w;return [-.865+.40*u+h*.86,2.315+.72*u+h*.30,s*(.078+.62*u+z+.022*w*w*sin(j/4*PI))]},t=tone(wood,cast?.95:.72)
  for(let j=0;j<4;j++)for(const w of [-1,0])for(const z of [0,.012]){const q=[e(j,w,z),e(j,w+1,z),e(j+1,w+1,z),e(j+1,w,z)] as const,c=tone(t,z?1:.45);k.face(...q,L.timber,c,.8+.25*(w+1))}
  loft(k,low?5:8,low?3:5,[[-1.055,2.215,0,0],[-1.045,2.217,.018,.014],[-1.03,2.22,.024,.018],[-1.012,2.222,.018,.014],[-1.0,2.224,0,0]],L.plain,[.012,.010,.008],undefined,s*.082)
 }
 limb(k,[[1.00,1.50,0],[1.10,1.44,.01],[1.13,1.30,0]],.045,.012,low?4:6,tone(wood,.7),.2,L.timber)
 if(antlered)antlers(k,low,horn??(cast?tone(wood,1.25):[.50,.42,.30]))
}
