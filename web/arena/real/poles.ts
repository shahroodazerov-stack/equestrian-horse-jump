// Flags of the nations on slim white poles. In the wind of a summer afternoon they stand out and fall again, each in
// its own time.
import {drawn,flag} from '../../flags'
import type {Body,P3} from '../body'
import type {Print} from '../parts'
import {paint} from '../surfaces'

const {cos,sin}=Math
const nations=['FRA','GBR','GER','USA','NED','SWE','IRL','BEL','SUI','ITA','ESP','BRA','MEX','JPN','AUS','POL','AUT','NOR','DEN','CAN','POR','FIN','NZL','UAE','CHN','GRE','ARG','KSA']
// h is how high the pole stands, w how wide the cloth is. turn is where the wind blows to, 0 is +x.
export function flagpoles(b:Body,print:Print,at:readonly P3[],o:{low:boolean,r:()=>number,h?:number,w?:number,turn?:number,first?:number,teams?:readonly string[],foot?:number}){
 const {low,r}=o,pole=paint('steel',0xe6e7e4),teams=(o.teams??nations).filter(drawn),h=o.h??4.2,w=o.w??1.5,tall=w*2/3
 at.forEach(([x,y,z],i)=>{
  const team=teams[((o.first??0)+i)%teams.length],f=print.face('flag'+team,96,64,c=>{c.save();c.scale(96/60,64/40);flag(c,team);c.restore()}),n=low?2:5,turn=(o.turn??0)-.35+.35*r(),dx=cos(turn),dz=sin(turn),drop=.25+.35*r(),ph=6*r(),lean=.03*(r()-.5)
  b.pipe(pole,[[x,y-(o.foot??.6),z],[x+lean*h,y+h,z]],h>6?.045:.035,low?3:5,h>6?.026:undefined)
  const P=(u:number,v:number):P3=>{const s=.11*w*sin(u*6+ph)*u;return [x+lean*h+dx*w*u*(1-.2*drop)-dz*s,y+h-.1-(1-v)*tall-drop*w*.66*u*u,z+dz*w*u+dx*s]}
  for(let k=0;k<n;k++){const a=k/n,c=(k+1)/n;print.quad(P(a,0),P(c,0),P(c,1),P(a,1),f,[a,c]);print.quad(P(c,0),P(a,0),P(a,1),P(c,1),f,[c,a])}
 })
}
