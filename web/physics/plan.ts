// What a fence is made of, as weights and measures.
import type {Course,Gate} from '../../content/courses'
import {polesAt,type Poles} from '../arena/fence-style'
export type RailPlan={y:number,z:number,half:number,mass:number,cup:number,plane:0|1,flat?:boolean,tall?:number,thick?:number,loose?:0|1|2,ends?:[P3,P3]}
type P3=[number,number,number]
export type FencePlan={rails:RailPlan[],width:number,top:number,wall:number,wallZ:number,wallDeep:number,depth:number,bounce:number,rub:number,roll:number,bodyZ?:number,bodyDeep?:number,hard?:number}
// A pole of 3.6 m weighs 12 to 15 kg.
const perMetre=3.85
// FEI, article 210: 18 mm at most under the back pole of a spread, 20 mm elsewhere.
const cups={back:.018,front:.020}
const grounds={turf:{bounce:.24,rub:.5,roll:.009},sand:{bounce:.14,rub:.62,roll:.02}}
export function planOf(c:Course,g:Gate,{front,back,room,hung=[]}:Poles=polesAt(c,g),floor?:readonly number[]):FencePlan{
 const half=g.w/2+.081,rails:RailPlan[]=[]
 for(let j=0;j<(g.l?2:1);j++)for(let b=0;b<(j?back:front);b++)rails.push({y:g.h-(g.l&&!j?.11:0)-b*.305,z:j*g.l-.045*b,half,mass:2*half*perMetre,cup:j?cups.back:cups.front,plane:j as 0|1})
 // Boards come after all poles.
 hung.slice(0,3).forEach((d,b)=>{if(rails.length<8)rails.push({y:d.y,z:-.045*(b+front),half,mass:d.mass,cup:.012,plane:0,flat:true,tall:d.height,thick:d.thick})})
 // Then the poles that lie on the ground or are crossed there: over.h builds the same.
 if(floor)for(let k=3;k+5<floor.length&&rails.length<8;k+=6){
  const [a,b,p,d,e,q]=floor.slice(k,k+6),half=Math.hypot(d-a,e-b,q-p)/2;rails.push({y:(b+e)/2,z:(p+q)/2,half,mass:2*half*perMetre,cup:cups.front,plane:0,loose:b>.15?2:1,ends:[[a,b,p],[d,e,q]]})
 }
 return {rails,...(floor?{bodyZ:floor[0],bodyDeep:floor[1],hard:floor[2]}:{}),width:g.w,top:Math.max(1.55,g.h+.44),wall:room,wallZ:.02,wallDeep:.17,depth:g.l,...grounds[c.circuit?.sand?'sand':'turf']}
}
