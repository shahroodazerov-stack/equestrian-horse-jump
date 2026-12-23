// The riding lesson: four short rounds that each add one skill. The first and
// the last are the practice courses the game has always had.
import {tr} from './text'
import {arc,gate,intro,length,line,schooling,type Course,type Gate,type P} from './courses'
const pi=Math.PI
function round(id:string,name:string,question:string,g:Gate[],route:P[],slack:number):Course{
 const l=length(route),[x,y]=route[0]
 return {id,name,mode:0,night:false,question,g,route,spawn:[x,y-7],yaw:0,len:l,limit:Math.ceil(l/slack)}
}
function turn(){
 const route:P[]=[[-20,-47]]
 line(route,[-20,16]);arc(route,-4,16,16,pi,0);line(route,[12,-34])
 return round('lesson2',tr`Fence, turn, fence`,tr`Turn early and come back to the middle of the second fence.`,[
  gate([-20,-47],[0,1]),gate([-20,-18],[0,1],1,.8,0,2),gate([12,-6],[0,-1],2,.85,0,3),gate([12,-34],[0,-1],3)],route,4.6)
}
function balance(){
 const route:P[]=[[24,-47]]
 line(route,[24,20]);arc(route,11,20,13,0,pi);line(route,[-2,-44])
 return round('lesson3',tr`Balance in the turn`,tr`Collect through the turn, then keep five even strides to the oxer.`,[
  gate([24,-47],[0,1]),gate([24,-18],[0,1],1,.85,0,4),gate([-2,4],[0,-1],2,.9,0,1),gate([-2,-18],[0,-1],3,.85,.7,5),gate([-2,-44],[0,-1],4)],route,4.6)
}
export const lessons=[intro,turn(),balance(),schooling]
