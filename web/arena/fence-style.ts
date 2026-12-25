// Which fence stands where, and how many poles it has. No drawing here, so that the
// physics of the poles (web/physics) can ask the same question.
import type {Course,Gate} from '../../content/courses'
import {risingHere,risingPoles} from '../../content/home-fence'
import {identities,identity} from './identity'

// `num` tells a place that has more than three wings which one this fence wears.
export type Design={site:number,v:number,name:string,rails:number,room:number,num?:number}
// Every ring has three designs of one family: the signature for the first
// fence, a framed panel, and a low wall that carries the flowers of the place.
// All parts of a combination wear the same one, so that it reads as one question.
// `room` is the height of what stands under the poles, `rails` how many poles
// hang over it.
export function design(c:Course,g:Gate):Design|undefined{
 if(g.k!==1||c.mode===2)return
 const site=c.circuit?.site??0
 if(!site&&g!==c.g.find(a=>a.k===1))return
 const v=!site||g.num===1||g.num%5===0?0:1+g.num%2,room=space(g.h,g.l,v)
 return {site,v,name:identity(site).fence+(v?'-'+v:''),...room,num:g.num}
}
// The same from its name, for callers that only know the style of a wing.
const named=new Map(identities.map((d,i)=>[d.fence,i]))
export function designOf(style:string,g:Gate):Design|undefined{const [fence,v]=style.split(/-(?=\d$)/),site=named.get(fence);return site===undefined?undefined:{site,v:Number(v??0),name:style,...space(g.h,g.l,Number(v??0))}}
export const space=(h:number,l:number,v:number)=>{const level=h-(l?.11:0),rails=level>=1.24||v===1?3:2;return {rails,room:v===1?0:v===2?Math.min(.34,Math.max(.14,level-(rails===3?.685:.415))):Math.max(.14,Math.min(.62,level-(rails===3?.685:.415)))}}
// Only Athens wears these: it was built first and has a design for almost every
// fence. The other rings have three of their own each, see arena/fences.ts.
function standard(c:Course,g:Gate){
 if(g.k!==1||c.mode===2||c.circuit?.site)return ''
 if(c.id==='school'&&g.num===2&&g.l)return 'anthemion'
 if(g.part&&g.num!==1&&c.id!=='school'&&g.num===c.g.find(a=>a.part===1&&a.num!==1&&a.k===1)?.num)return 'ionic'
 if(g.num===11&&!g.part&&!g.l&&g.h>=1.15)return 'courtyard'
 if(g.num===8&&!g.part&&!g.l&&g.h>=1.29&&g.style===3)return 'aqueduct'
 if(g.num===9&&!g.part&&g.h>=1.12)return 'meander'
 if(g.style===6&&!g.part&&g.num===c.g.find(a=>a.k===1&&a.style===6&&!a.part&&a.h>=1.1&&a.num>2&&a.num!==9)?.num)return 'pegasus'
 if(g.style===4&&g.l>=1&&!g.part&&g.num>=6&&
    !c.g.some(a=>a.k===1&&a.style===4&&a.l>=1&&!a.part&&a.num>g.num))return 'span'
 if(g.style===5&&!g.part&&!g.l&&g.h>=1.1&&g.num>1&&
    g.num===c.g.find(a=>a.k===1&&a.style===5&&!a.part&&!a.l&&a.h>=1.1&&a.num>1&&a.num!==9&&a.num!==11)?.num)return 'caique'
 if(g.style===0)return 'drachma'
 if(g.style===2)return 'lattice'
 return g.style===1?'athens':''
}

// Use the last undecorated tall vertical in these two colour families.
// Keep original combination wings and the earlier named designs.
export function wingStyle(c:Course,g:Gate){
 const own=design(c,g);if(own)return own.name
 const style=standard(c,g)
 if(style||c.mode===2||c.circuit?.site)return style
 if(g.k===1&&g.num>1&&!g.part&&g.l>=1&&g.h>=1.05)return 'pergola'
 const single=(a:Gate)=>a.k===1&&a.num>1&&!a.l&&!a.part&&a.h>=1.1&&(a.style===3||a.style===6)
 return single(g)&&!c.g.some(a=>a.num>g.num&&single(a)&&!standard(c,a))?'island':''
}

// A plank or a gate that hangs in flat cups under the poles of the front plane and falls
// like them. `y` is its middle; metres and kilograms. Oak of 25 mm and 20 cm height weighs
// about 12 kg on 3.6 m, a gate of 60 cm about 20.
export type Hung={y:number,height:number,thick:number,mass:number}
export type Poles={front:number,back:number,room:number,hung?:Hung[]}
// How many poles hang over each other in each of the two planes, the top one
// included. `room` is the height of what stands on the ground below them.
export function polesAt(c:Course,g:Gate):Poles{
 if(risingHere(c,g))return risingPoles(g.h)
 const own=design(c,g);if(own)return {front:own.rails,back:g.l?1:0,room:own.room}
 const style=wingStyle(c,g);if(style==='aqueduct')return {front:1,back:0,room:Math.max(0,g.h-.16)}
 const wave=(style==='athens'||style==='ionic')&&g.h-(g.l?.11:0)>.9
 const count=(j:number)=>[0,1,2].filter(b=>!(b&&(style==='anthemion'&&(j||b===2)||style==='courtyard'||style==='caique')||!j&&b===2&&(wave||style==='lattice'||style==='meander'))).length
 return {front:count(0),back:g.l?count(1):0,room:0}
}
