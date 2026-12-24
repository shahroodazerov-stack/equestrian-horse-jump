// What a fence is made of, as weights and measures.
import type {Course,Gate} from '../../content/courses'
import {polesAt,type Poles} from '../arena/fence-style'
export type RailPlan={y:number,z:number,half:number,mass:number,cup:number,plane:0|1,flat?:boolean,tall?:number,thick?:number}
export type FencePlan={rails:RailPlan[],width:number,top:number,wall:number,wallZ:number,wallDeep:number,depth:number,bounce:number,rub:number,roll:number}
// A pole of 3.6 m weighs 12 to 15 kg.
const perMetre=3.85
// FEI, article 210: 18 mm at most under the back pole of a spread, 20 mm elsewhere.
const cups={back:.018,front:.020}
const grounds={turf:{bounce:.24,rub:.5,roll:.009},sand:{bounce:.14,rub:.62,roll:.02}}
export function planOf(c:Course,g:Gate,{front,back,room,hung=[]}:Poles=polesAt(c,g)):FencePlan{
 const half=g.w/2+.081,rails:RailPlan[]=[]
 for(let j=0;j<(g.l?2:1);j++)for(let b=0;b<(j?back:front);b++)rails.push({y:g.h-(g.l&&!j?.11:0)-b*.305,z:j*g.l-.045*b,half,mass:2*half*perMetre,cup:j?cups.back:cups.front,plane:j as 0|1})
 // Boards come after all poles.
 hung.slice(0,3).forEach((d,b)=>{if(rails.length<8)rails.push({y:d.y,z:-.045*(b+front),half,mass:d.mass,cup:.012,plane:0,flat:true,tall:d.height,thick:d.thick})})
 return {rails,width:g.w,top:Math.max(1.55,g.h+.44),wall:room,wallZ:.02,wallDeep:.17,depth:g.l,...grounds[c.circuit?.sand?'sand':'turf']}
}
