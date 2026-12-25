// Parallel jumping: two lanes in one ring, the one the mirror of the other. Two horses start
// together, up the outside, down beside each other, and up again to one line. It is ridden at
// real shows, because everybody in the stand sees who is ahead. Each rider has a course of his
// own, and the ring shows both.
import {stops} from './circuit'
import {arc,gate,length,line,type Course,type Gate,type P} from './courses'
export type Lane=0|1
// The three tracks of a lane, in metres from the middle of the ring, and where they turn.
const out=33,home=21,near=6,south=-40,north=22,back=-25,finish=29,pi=Math.PI
// Every rail down costs so many seconds, so that one number says who has won.
export const heights=[80,100,120,140]
// The halls of Paris and Geneva are too narrow for two lanes.
export const places=[4,3,1,17,31,21] as const
const lane=(side:Lane):{route:P[],g:Gate[]}=>{
 const way=side?1:-1,route:P[]=[[way*out,south]],g=[gate(route[0],[0,1])]
 const fence=(x:number,y:number,d:number,num:number,style:number,l=0)=>g.push(gate([way*x,y],[0,d],num,1,l,style))
 // Five strides, a wide turn, five strides beside the other one, a short turn, and five to the line.
 fence(out,-20,1,1,2);fence(out,2,1,2,3,.8)
 fence(near,9,-1,3,1);fence(near,-13,-1,4,5,.8)
 fence(home,-9,1,5,4);fence(home,13,1,6,0,.9)
 g.push(gate([way*home,finish],[0,1],7))
 // An arc counts from the right hand of the ring, the mirror of it from the left.
 const bend=(x:number,y:number,r:number,a:number,b:number)=>side?arc(route,x,y,r,a,b):arc(route,-x,y,r,pi-a,pi-b)
 line(route,[way*out,north-2]);bend((out+near)/2,north-2,(out-near)/2,0,pi)
 line(route,[way*near,back]);bend((home+near)/2,back,(home-near)/2,pi,2*pi)
 line(route,[way*home,finish])
 return {route,g}
}
const at=(site:number)=>({site,mount:0,sand:stops[site].sand})
const raised=(g:Gate[],tall:number)=>g.map(q=>q.k?{...q,h:(tall-(q.num%2?4:0))/100,l:q.l?+(q.l*(.6+.4*tall/110)).toFixed(2):0}:q)
export function laneOf(side:Lane,site:number,tall:number):Course{
 const {route,g}=lane(side),metres=length(route)
 return {id:'lane'+side+'x'+tall,name:stops[site].city,question:'',mode:3,night:false,circuit:at(site),route,g:raised(g,tall),spawn:[route[0][0],south-7],yaw:0,len:metres,limit:Math.ceil(metres/3)}
}
// What stands in the ring: the fences of the left lane and then those of the right one.
export function bothLanes(site:number,tall:number):Course{
 const [a,b]=[laneOf(0,site,tall),laneOf(1,site,tall)]
 return {...a,id:'lanes'+site+'x'+tall,route:[...a.route,...b.route],g:[...a.g,...b.g]}
}
