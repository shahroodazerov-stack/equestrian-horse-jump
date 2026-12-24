// The dressage arena from above, 20 by 60 metres, with its letters where they
// stand at every show: from A one looks up the centre line to C.
import {tr} from '../../content/text'
const left='KVESH',right='FPBRM',middle='DLXIG'
let once=''
export function manege(){
 if(once)return once
 const k=5,x0=38,y0=26,w=20*k,h=60*k,y=(m:number)=>y0+h-m*k,parts:string[]=[]
 parts.push(`<rect x="${x0}" y="${y0}" width="${w}" height="${h}"/><path class="gateway" d="M${x0+w/2} ${y0+h}V${y0}"/>`)
 const at=[6,18,30,42,54],text=(t:string,x:number,v:number,soft='')=>parts.push(`<text class="${soft}" x="${x}" y="${v+4.7}">${t}</text>`)
 at.forEach((m,i)=>{
  text(left[i],x0-14,y(m));text(right[i],x0+w+14,y(m));text(middle[i],x0+w/2,y(m),'soft')
  parts.push(`<path d="M${x0-4} ${y(m)}h4M${x0+w} ${y(m)}h4"/>`)
 })
 text('A',x0+w/2,y0+h+15);text('C',x0+w/2,y0-13)
 return once=`<svg class="courseplan manege" style="--shape:${((w+2*x0)/(h+2*y0)).toFixed(4)}" viewBox="0 0 ${w+2*x0} ${h+2*y0}" role="img" aria-label="${tr`Plan of the dressage arena`}">${parts.join('')}</svg>`
}
