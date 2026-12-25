// What grows in the pots of Saint-Tropez. Bougainvillea is all long canes: thorny wood inside, small leaves
// along it, the paper flowers in bunches at the ends. Pittosporum is a dense dark bush with cream umbels.
import {M,type P3} from './fences-craft'
import {C} from './isles-a-kit'
import {thicket} from './isles-b-ground'
import type {G} from './planters'
const {PI,sin,cos,round,floor,min}=Math
const dyes=[[0xc02a72,0xd2437f,0xa92263],[0xcf3f86,0xe06a9e,0xb63076],[0xb8306a,0xc94a55,0xd8617a]].map(q=>q.map(C)),wood=M('bark',0x6d5a47,{wear:0}),green=[0x8fa565,0xa9bb78,0x7b9258].map(C)
export const bougain=({k,l,r}:G,x:number,y:number,z:number,s:number,o:{canes?:number,dye?:number,fall?:number,up?:number}={})=>{
 const n=round((o.canes??11)*(l.low?.55:1)),dye=dyes[(o.dye??0)%3],R=.58*s,was=l.casts
 for(let i=0;i<n;i++){
  const a=i*2.39996+.5*(r()-.5),e=r(),up=(.55+.65*e)*(o.up??1),L=R*(.70+.55*r()),fall=(o.fall??.45)*(1.25-e)*(.6+.8*r()),at=(t:number):P3=>{const q=L*(.12+.88*t**.85),h=R*up*(1.55*t-1.15*t*t)*1.55-R*fall*t**2.6;return [x+q*cos(a+.35*t*sin(i*5)),y+h,z+q*sin(a+.35*t*sin(i*5))]}
  if(!k.low)for(let j=0;j<4;j++)k.rod(wood,at(j/4),at((j+1)/4),.010*s*(1-j*.19),.010*s*(1-(j+1)*.19),4)
  const m=l.low?3:7;for(let j=0;j<m;j++){const p=at(.10+.74*(j+r()*.8)/m),v=(l.low?.20:.125)*(.8+.5*r())*min(1.2,s**.5);l.card('vine',p[0]+.05*s*(r()-.5),p[1]+.05*s*(r()-.4),p[2]+.05*s*(r()-.5),v,v,{yaw:r()*6.3,pitch:-.9+1.3*r(),roll:r()*6.3,ao:.45+.5*j/m,sway:.15,tint:green[floor(r()*3)],n:[cos(a)*.5,.7,sin(a)*.5]})}
  l.casts=false;const f=l.low?4:e<.12?2:9;for(let j=0;j<f;j++){const t=.52+.48*(j+.5*r())/f,p=at(t),g=.055*s*(1.2-t*.5),v=(l.low?.19:.118)*(.75+.5*r())*min(1.2,s**.5);l.card('bracts',p[0]+g*2*(r()-.5),p[1]+g*2*(r()-.35),p[2]+g*2*(r()-.5),v,v,{yaw:r()*6.3,pitch:-1.1+1.6*r(),roll:r()*6.3,bloom:true,ao:.70+.30*r(),sway:.25,tint:dye[floor(r()*3)],n:[cos(a)*.6,.6,sin(a)*.6]})}l.casts=was
 }
}
// A shrub that was planted at the foot of something and has crept away from it.
export const bougainvillea=(w:number,h:number)=>(g:G)=>{for(const [i,[x,z,s]] of ([[-.52,-.05,1.0],[.10,.08,1.25],[.62,-.10,.85]] as const).entries())bougain(g,x*w/1.5,.03,z,s*h*1.25,{canes:10+3*i%5,dye:0,up:1.25,fall:.85})}
const jar=({k}:G,s:number,c:number)=>{k.turn(M('clay',c,{rough:.8,wear:.7}),[[.15,0],[.20,.03],[.30,.26],[.325,.44],[.28,.60],[.205,.69],[.20,.72],[.245,.75],[.25,.775],[.21,.785],[.18,.70]].map(([a,b])=>[a*s,b*s]),0,0,0,{n:k.low?10:22});k.turn(M('soil',0x3c3026,{rough:1,wear:0}),[[.19*s,.725*s],[0,.74*s]],0,0,0,{n:k.low?6:12})}
export const pittosporum=(g:G)=>{jar(g,.98,0xb98a62);thicket(g,0,0,[[-.06,1.24,.0,.46,.42,.44],[.24,1.02,.16,.30,.27,.30],[-.28,1.50,-.10,.27,.24,.26]],'rhodo','parsley',[0xe9e3c6,0xded6b4],{y:0,size:.19,head:.105,leaf:34,bloom:4.5,shade:.4,stems:1,tint:0xb5c98c})}
// A roof of reed on four crooked poles. The plant has gone up one corner and lies over the front.
export const bower=(w:number)=>(g:G)=>{
 const {k}=g,pole=M('oak',0xb7a380,{rough:.9,wear:.7}),reed=[0xb89c66,0xa88c58,0xc4a974].map(c=>M('reed',c,{rough:.95,wear:.3})),X=w/2,H=2.42
 for(const [x,z,q] of [[-X,-.56,.03],[X,-.54,-.04],[-X,.56,-.02],[X,.58,.05]])k.rod(pole,[x,0,z],[x+q,H+.02*q*20,z-q],.052,.043,k.low?5:8)
 for(const z of [-.56,.57])k.rod(pole,[-X-.32,H+.02,z],[X+.30,H-.02,z],.040,.036,k.low?5:7);for(let i=0;i<4;i++)k.rod(pole,[-X+.05+i*(w-.1)/3,H+.06,-.82],[-X+.08+i*(w-.1)/3,H+.05,.84],.026,.022,5)
 for(let i=0,n=k.low?6:34;i<n;i++){if(i%11===7)continue;const x=-X-.25+(i+.5)*(w+.5)/n;k.box(reed[i%3],x,H+.095+.012*(i%2),.02*Math.sin(i*7),(w+.5)/n*.82,.022,1.56+.16*Math.sin(i*3),{b:0,ry:.02*Math.sin(i*5)})}
 for(const [x,z,q] of [[-X-.05,.64,.05],[-X+.05,.47,-.06]] as const)if(!k.low)for(let j=0;j<5;j++)k.rod(wood,[x+q*sin(j*1.7),j*.5,z+.05*cos(j*2)],[x+q*sin(j*1.7+1.7),(j+1)*.5,z+.05*cos(j*2+2)],.024-.003*j,.021-.003*j,5)
 bougain(g,-X,1.55,.62,.62,{canes:6,dye:0,fall:.9});for(const [i,[x,z,s]] of ([[-X+.02,.66,1.05],[-X+.75,.72,.92],[-X+1.45,.62,.70],[-X-.05,-.1,.80]] as const).entries())bougain(g,x,H+.06,z,s,{canes:9-i,dye:0,fall:1.35,up:.75})
}
