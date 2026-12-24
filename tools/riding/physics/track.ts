import {gate,line,type Course,type P,type Step} from '../../../content/courses'
// Fences and steps along one line, in metres from the start. h of a step is what changes.
export type Piece={at:number,log?:number,step?:number,flat?:number}
export function track(pieces:Piece[]):Course{
 const v0=40,steps:Step[]=[],g=[gate([0,v0],[0,1])]
 for(const [i,q] of pieces.entries()){
  const l=q.log?.35:.15
  g.push(gate([0,v0+q.at],[0,1],i+1,q.log??Math.max(0,q.step??0),l,0,0,q.log?3:7,5))
  if(q.step)steps.push({p:[0,v0+q.at+(q.log?l:0)],d:[0,1],w:9,h:q.step,l:.15,flat:q.flat??14,back:12})
 }
 const end=v0+pieces.at(-1)!.at+34;g.push(gate([0,end],[0,1],pieces.length+1))
 const route:P[]=[[0,v0-8]];line(route,[0,end+6])
 return {id:'steps',name:'',mode:2,land:'test',fords:[],night:false,question:'',g,route,spawn:[0,v0-7],yaw:0,len:end-v0,limit:200,steps}
}
