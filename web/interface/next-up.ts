// The next fence, at the top in the middle, over the place a rider looks at anyway: its number in
// the colour of the rider, what it is and how high, which way it goes there, and the strides that
// are left, as a rider counts them. In a dressage test it is the next letter and the movement.
import './next-up.css'
import {say,tr} from '../../content/text'
import {len,type Course,type P} from '../../content/courses'
import type {Judge} from '../dressage'
import type {Approach} from '../stride'
import {el} from '../ui'
import {kindOf,nameOf,partsOf,signOf,tallOf} from './ahead'
import {stands} from './course-map'

export const nextHtml=`<div id="nextup" hidden aria-hidden="true"><b class="no"></b><span class="what"><strong></strong><small></small></span><span class="far"><b></b><small></small></span></div>`
// The line of the course, in metres, and where on it each gate stands.
type Line={route:P[],at:number[],along:number[]}
let line:Line|undefined,shown='',index=-1,left=Infinity
const lineOf=(c:Course,route:P[])=>{
 if(line?.route===route)return line
 const along=[0];for(let i=1;i<route.length;i++)along.push(along[i-1]+len(route[i-1],route[i]))
 return line={route,at:stands(c,route),along}
}
// How far the line still turns from `from` to `to`, in degrees, to the right above 0. Over nine
// metres: a single corner of the line says nothing.
export function turnOf(route:readonly P[],from:number,to:number){
 const a=Math.max(0,from),b=Math.min(route.length-1,to);let sum=0,was:number|undefined
 for(let i=a;i<b;i+=3){
  const j=Math.min(b,i+3),p=route[i],q=route[j],d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<.4)continue
  const h=Math.atan2(q[0]-p[0],q[1]-p[1]);if(was!==undefined)sum+=Math.atan2(Math.sin(h-was),Math.cos(h-was));was=h
 }
 return sum*180/Math.PI
}
const high_=(s:string)=>s&&s[0].toUpperCase()+s.slice(1)
const way=(turn:number)=>Math.abs(turn)<22?tr`straight on`:turn>0?Math.abs(turn)>105?tr`round to the right`:tr`to the right`:Math.abs(turn)>105?tr`round to the left`:tr`to the left`
const write=(no:string,strong:string,small:string,far:string,unit:string)=>{
 const is=[no,strong,small,far,unit].join('|');if(is===shown)return
 shown=is;const e=el('nextup'),[a,b,c]=[...e.children] as HTMLElement[]
 a.textContent=no;a.classList.toggle('long',no.length>2);b.children[0].innerHTML=strong;b.children[1].textContent=small;c.children[0].textContent=far;c.children[1].textContent=unit
}
export function forgetNext(){shown='';index=-1;left=Infinity}
// `j` is where on the line the horse is.
export function nextUp(c:Course,route:P[],j:number,s:Float32Array,i:number,wide:boolean,near?:Approach){
 const e=el('nextup'),g=c.g[i];if(!e)return
 e.hidden=!g;if(!g)return
 const l=lineOf(c,route),goal=l.at[i],metres=Math.max(0,l.along[goal]-l.along[Math.min(j,goal)]),parts=partsOf(c,i,wide),tall=tallOf(g)
 // He counts from the canter on. Further away than eighteen strides nobody counts, there it is metres.
 let far='',unit=''
 if(s[19]<0&&s[6]>=3&&g.k){
  const n=near&&near.index===i&&near.last?Math.max(0,Math.ceil(near.strides-.35)):Math.max(1,Math.round((metres-2)/(Math.min(9,Math.max(5,s[4]))*.6)))
  // A stride that is a little longer does not give one back.
  if(index!==i||Math.abs(n-left)>1||n<left)left=n
  index=i
  if(left<=18){far=String(left);unit=left===1?tr`stride`:tr`strides`}
 }
 if(!far&&metres>4&&s[19]<0){far=String(metres<40?Math.round(metres):Math.round(metres/10)*10);unit=tr`metres`}
 const kind=g.k?kindOf(g)+(parts.length>2&&parts[0]===i?', '+tr`treble`:parts.length>1&&parts[0]===i?', '+tr`double`:''):nameOf(g)
 write(g.k?nameOf(g):'',signOf(g)+kind,high_([tall&&!tall.endsWith('m')?tall+' m':tall,way(turnOf(route,j,goal))].filter(Boolean).join(', ')),far,unit)
}
// A dressage test: the letter it goes to, the movement.
export function nextMove(j:Judge,letter:string){
 const e=el('nextup');if(!e)return
 e.hidden=false;write(letter,say((j.m?.name||tr`Salute`).replace(/^.* · /,'')),'','','')
}
