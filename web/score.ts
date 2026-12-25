// What the freestyle plays if its recorded music is missing: a computed score, 4/4 at 96 bpm, in
// the same parts. `from` is the movement of the test with which a part begins.
import {tr} from '../content/text'
type Section={from:number,roots:number[],line:number[],minor:boolean,energy:number,title:string}
export const parts:Section[]=[
 {from:0,roots:[50,46,48,45],line:[0,-1,7,12,10,-1,7,3],minor:true,energy:.38,title:tr`Entry`},
 {from:2,roots:[53,48,50,46],line:[4,7,12,11,7,4,2,0],minor:false,energy:.56,title:tr`Across the diagonal`},
 {from:8,roots:[43,46,50,45],line:[12,7,3,7,10,7,5,2],minor:true,energy:.92,title:tr`Canter`},
 {from:12,roots:[50,48,46,45],line:[3,-1,5,7,12,-1,10,7],minor:true,energy:.51,title:tr`Passage`},
 {from:16,roots:[53,48,46,50],line:[12,9,7,4,2,4,7,9],minor:false,energy:.91,title:tr`Changes`},
 {from:18,roots:[53,48,50,46],line:[4,7,12,11,7,4,2,0],minor:false,energy:.52,title:tr`Trot`},
 {from:19,roots:[46,53,48,45],line:[0,-1,4,-1,7,-1,2,0],minor:false,energy:.32,title:tr`Walk`},
 {from:21,roots:[50,43,46,45],line:[0,3,7,5,10,7,12,10],minor:true,energy:.59,title:tr`Centre line`},
 {from:26,roots:[50,53,48,45],line:[12,10,7,10,12,14,15,14],minor:true,energy:.95,title:tr`Return`},
 {from:30,roots:[46,53,48,45],line:[0,-1,4,-1,7,-1,2,0],minor:false,energy:.3,title:tr`Walk`},
 {from:31,roots:[46,48,53,50],line:[7,9,12,7,4,7,2,0],minor:false,energy:.66,title:tr`Final diagonal`},
 {from:34,roots:[43,45,50,50],line:[12,-1,7,5,3,-1,2,0],minor:true,energy:.4,title:tr`Salute`}
]
export const partOf=(movement:number)=>parts.filter(p=>p.from<=movement).length-1
const hz=(n:number)=>440*2**((n-69)/12)
export function phrase(beat:number,n:number){
 const part=parts[n],bar=Math.floor(beat/4),root=part.roots[(bar%4+4)%4],pulse=(beat%4+4)%4,third=part.minor?3:4
 return {part,root,pulse,third,note:part.line[(beat%8+8)%8]}
}
type Play=(freq:number,gain:number,duration:number,delay:number,noise:boolean,pan:number,music:boolean)=>void
export function measure(beat:number,play:Play,wait:number,n=0){
 const {part,root,pulse,third,note}=phrase(beat,n),a=part.energy
 const voice=(n:number,v:number,t:number,pan:number,delay=0)=>play(hz(n),v*(.45+.55*a),t,wait+delay,false,pan,true)
 if(pulse===0){
  voice(root-12,.074,2.44,-.12);voice(root+third,.041,2.64,.29);voice(root+7,.034,2.47,-.35)
 }
 if(note>=0)voice(root+12+note,.063,pulse===3?1.2:.93,.16)
 if(a>.5){
  voice(root+[0,third,7,12][pulse],.046,.57,-.38,.03)
  voice(root+[7,12,7,third][pulse],.032,.43,-.24,.313)
 }
 if(a>.72){
  voice(root-12,.043,.52,.16)
  play(2900,.016,.096,wait+.312,true,.32,true)
 }
}
