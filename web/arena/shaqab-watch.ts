import {arc,M,type Craft,type P2} from './fences-craft'
import {plate,print} from './real/forms'

const {PI}=Math,alloy=M('iron',0xaab0b8,{rough:.26,metal:.85,wear:.12})
// A watch without its strap: a rim of brushed steel, four lugs that bend back, a crown, a white face behind it.
export function watch(k:Craft,site:number,x:number,y:number,z:number,R:number,low:boolean){
 const n=low?14:32,w=print(site,'watch');k.in(x,y,z,()=>{
  // Turned on its side: y runs out of the board.
  k.turn(alloy,[[R*1.0,0],[R*1.05,.02],[R*1.05,.055],[R*.98,.080],[R*.90,.076],[R*.885,.060]],0,0,0,{n,rx:PI/2})
  plate(k,w,arc(0,0,R*.89,R*.89,0,2*PI-2*PI/n,n-1),.061,false)
  for(const [a,b] of [[-1,1],[1,1],[-1,-1],[1,-1]])k.cut(alloy,([[.26,.94],[.56,.80],[.60,1.16],[.52,1.30],[.36,1.30],[.27,1.12]] as P2[]).map(([p,q])=>[a*p*R,b*q*R] as P2),.034,.045,{b:.010})
  k.rod(alloy,[R*1.03,0,.036],[R*1.16,0,.036],.024,.028,low?6:12)
 })
}
